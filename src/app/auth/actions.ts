"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isDatabaseConfigured } from "@/lib/supabase/config";
import { createServiceClient } from "@/lib/supabase/service";
import { clearFailedAttempts, recordFailedAttempt, tooManyAttempts } from "@/lib/sign-in-limit";
import { safePath, siteUrl } from "@/lib/site";
import { isValidPhilippineMobile, normalizePhoneNumber, uppercaseName } from "@/lib/utils";

export type FormError = { error: string; emailTaken?: string } | null;

function redirectNotConfigured(backTo: string): never {
  redirect(
    `${backTo}?error=${encodeURIComponent(
      "The app isn't connected to its database yet. Please try again later."
    )}`
  );
}

export async function resendVerificationEmail(email: string) {
  if (!isDatabaseConfigured) {
    return { ok: false as const, error: "Email service is not configured." };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: {
      emailRedirectTo: `${siteUrl()}/auth/callback`,
    },
  });

  if (error) {
    const msg = error.message.toLowerCase();

    // The account is already verified — nothing to resend.
    if (msg.includes("already") || msg.includes("verified")) {
      return {
        ok: false as const,
        error: "Your email is already verified. You can sign in now.",
        code: "already_verified" as const,
      };
    }

    // Rate-limited by the auth provider. Report a friendly wait time.
    const waitMatch = msg.match(/after\s+(\d+)\s*seconds?/);
    if (waitMatch) {
      return {
        ok: false as const,
        error: `Please wait ${waitMatch[1]} seconds before requesting another email.`,
        code: "rate_limited" as const,
        retryAfter: parseInt(waitMatch[1], 10),
      };
    }

    return { ok: false as const, error: error.message };
  }

  return { ok: true as const };
}

export async function signUp(_prev: FormError, formData: FormData): Promise<FormError> {
  if (!isDatabaseConfigured) {
    redirectNotConfigured("/signup");
  }

  const supabase = await createClient();

  const text = (key: string) => String(formData.get(key) ?? "").trim();
  // Sign-in stores emails in lowercase, so the profile has to match.
  const email = text("email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  const first_name = uppercaseName(text("first_name"));
  const middle_name = uppercaseName(text("middle_name"));
  const last_name = uppercaseName(text("last_name"));
  const contact_number = normalizePhoneNumber(text("contact_number_full"));

  // The form checks these too, but a request can skip the form.
  if (!first_name || !last_name || !email) return { error: "Please fill in your name and email address." };
  if (contact_number && !isValidPhilippineMobile(contact_number)) {
    return { error: "Enter a 10-digit mobile number starting with 9, or leave it blank." };
  }

  const full_name = [first_name, middle_name, last_name].filter(Boolean).join(" ");

  const { data: signUpData, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name,
        first_name,
        middle_name: middle_name || null,
        last_name,
        contact_number: contact_number || null,
        role: "client",
      },
      emailRedirectTo: `${siteUrl()}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  // For an address with a confirmed account, the sign-in service sends nothing
  // and reports success with a made-up user that has no identities.
  if (signUpData.user && !signUpData.user.identities?.length) {
    return { error: "This email already has an account.", emailTaken: email };
  }

  // Ensure the profile row has the correct contact number (and name).
  // The auth trigger creates the profile, but on some projects it may be
  // stale; update it directly via the service-role SDK (bypasses RLS).
  if (signUpData?.user?.id) {
    try {
      const service = createServiceClient();
      if (service) {
        const { error: upsertError } = await service.from("profiles").upsert(
          {
            id: signUpData.user.id,
            full_name,
            email,
            contact_number: contact_number || null,
            role: "client",
          },
          { onConflict: "id" }
        );
        if (upsertError) {
          console.error("Profile upsert after signup failed:", upsertError.message);
        }
      }
    } catch (profileErr) {
      // Non-fatal: the trigger may have handled it. Log for debugging.
      console.error("Profile upsert after signup failed:", profileErr);
    }
  }

  revalidatePath("/", "layout");
  redirect(`/signup?success=1&email=${encodeURIComponent(email)}`);
}

export async function signIn(_prev: FormError, formData: FormData): Promise<FormError> {
  if (!isDatabaseConfigured) {
    redirectNotConfigured("/login");
  }

  const supabase = await createClient();

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = safePath(formData.get("redirect"));

  if (tooManyAttempts(email)) {
    return { error: "Too many attempts. Please wait 15 minutes, or reset your password." };
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // Unverified account: go to the verification page with the email filled in
    // so they can resend, in place of a raw error.
    const msg = error.message.toLowerCase();
    if (msg.includes("not confirmed") || msg.includes("email not verified")) {
      redirect(`/auth/verify?email=${encodeURIComponent(email)}`);
    }
    // The sign-in service being down is not a wrong password.
    if (!error.status || error.status >= 500) {
      console.error("Sign-in failed:", error.message);
      return { error: "We can't sign you in right now. Please try again in a few minutes." };
    }
    recordFailedAttempt(email);
    // Shown in place: a redirect would reload the form and clear it.
    return { error: error.message };
  }

  clearFailedAttempts(email);

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

  revalidatePath("/", "layout");
  redirect(next ?? (profile?.role === "admin" ? "/admin" : "/dashboard"));
}

export async function signOut() {
  const supabase = await createClient();

  await supabase.auth.signOut();

  revalidatePath("/", "layout");
  redirect("/login");
}

export async function resetPassword(formData: FormData) {
  if (!isDatabaseConfigured) {
    redirectNotConfigured("/forgot-password");
  }

  const supabase = await createClient();

  const email = String(formData.get("email") ?? "").trim();

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl()}/auth/callback?next=/update-password`,
  });

  if (error) {
    redirect(`/forgot-password?error=${encodeURIComponent(error.message)}`);
  }

  redirect(
    "/forgot-password?success=" +
      encodeURIComponent("Check your email for the reset link")
  );
}

export async function updatePassword(formData: FormData) {
  if (!isDatabaseConfigured) {
    redirectNotConfigured("/update-password");
  }

  const supabase = await createClient();

  const password = String(formData.get("password") ?? "");

  const { data, error } = await supabase.auth.updateUser({
    password,
  });

  if (error) {
    redirect(`/update-password?error=${encodeURIComponent(error.message)}`);
  }
  if (data.user?.email) clearFailedAttempts(data.user.email);

  revalidatePath("/", "layout");
  // Sign out everywhere, so the message below is true and any other device
  // that was signed in has to use the new password.
  await supabase.auth.signOut();
  redirect("/login?message=" + encodeURIComponent("Password updated successfully. Please sign in."));
}
