"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createClient as createBrowserSdk } from "@supabase/supabase-js";
import { safePath, siteUrl } from "@/lib/site";
import { normalizePhoneNumber, uppercaseName } from "@/lib/utils";

export type FormError = { error: string } | null;

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

function redirectNotConfigured(backTo: string): never {
  redirect(
    `${backTo}?error=${encodeURIComponent(
      "The app isn't connected to its database yet. Please try again later."
    )}`
  );
}

export async function resendVerificationEmail(email: string) {
  if (!isSupabaseConfigured()) {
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
  if (!isSupabaseConfigured()) {
    redirectNotConfigured("/signup");
  }

  const supabase = await createClient();

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const first_name = uppercaseName(formData.get("first_name") as string);
  const middle_name = uppercaseName(formData.get("middle_name") as string);
  const last_name = uppercaseName(formData.get("last_name") as string);
  const contact_number = normalizePhoneNumber(
    (formData.get("contact_number_full") as string) ||
      (formData.get("contact_number") as string) ||
      ""
  );

  const full_name = [first_name.trim(), middle_name?.trim(), last_name.trim()]
    .filter(Boolean)
    .join(" ");

  const { data: signUpData, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name,
        first_name: first_name.trim(),
        middle_name: middle_name?.trim() || null,
        last_name: last_name.trim(),
        contact_number: contact_number || null,
        role: "client",
      },
      emailRedirectTo: `${siteUrl()}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  // Ensure the profile row has the correct contact number (and name).
  // The auth trigger creates the profile, but on some projects it may be
  // stale; update it directly via the service-role SDK (bypasses RLS).
  if (signUpData?.user?.id) {
    try {
      const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (serviceKey) {
        const service = createBrowserSdk(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          serviceKey,
          { auth: { persistSession: false } }
        );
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
  if (!isSupabaseConfigured()) {
    redirectNotConfigured("/login");
  }

  const supabase = await createClient();

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = safePath(formData.get("redirect"));

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // Unverified account: go to the verification page with the email filled in
    // so they can resend, in place of a raw error.
    const msg = error.message.toLowerCase();
    if (msg.includes("not confirmed") || msg.includes("email not verified")) {
      redirect(`/auth/verify?email=${encodeURIComponent(email)}`);
    }
    // Shown in place: a redirect would reload the form and clear it.
    return { error: error.message };
  }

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
  if (!isSupabaseConfigured()) {
    redirectNotConfigured("/forgot-password");
  }

  const supabase = await createClient();

  const email = formData.get("email") as string;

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
  if (!isSupabaseConfigured()) {
    redirectNotConfigured("/update-password");
  }

  const supabase = await createClient();

  const password = formData.get("password") as string;

  const { error } = await supabase.auth.updateUser({
    password,
  });

  if (error) {
    redirect(`/update-password?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/", "layout");
  // Sign out everywhere, so the message below is true and any other device
  // that was signed in has to use the new password.
  await supabase.auth.signOut();
  redirect("/login?message=" + encodeURIComponent("Password updated successfully. Please sign in."));
}
