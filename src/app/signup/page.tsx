import type { Metadata } from "next";
import Link from "next/link";
import { ResendVerification } from "@/components/auth/ResendVerification";
import { AuthShell } from "@/components/layout/AuthShell";
import { buttonStyles } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Feedback";
import { safePath } from "@/lib/site";
import { SignUpForm } from "./SignUpForm";

export const metadata: Metadata = { title: "Create Account" };

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; success?: string; email?: string; redirect?: string }>;
}) {
  const { error, success, email, redirect } = await searchParams;
  const next = safePath(redirect);

  if (success) {
    return (
      <AuthShell
        icon="mail"
        title="Check your email"
        subtitle="We've sent you a confirmation link. Open it to activate your account and get started."
      >
        <div className="space-y-4">
          <p className="text-center text-sm leading-relaxed text-muted">
            If you don&apos;t see it, check your spam or junk folder. You can verify anytime. Your
            account stays pending until then, and nothing will be deleted. If this address already has an
            account, no email is sent, so please sign in instead.
          </p>
          <ResendVerification email={email} />
          <Link href="/login" className={buttonStyles({ variant: "secondary", size: "lg", className: "w-full" })}>
            Go to Sign In
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="It takes a minute. After that, you can book your first consultation."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href={next ? `/login?redirect=${encodeURIComponent(next)}` : "/login"}
            className="font-semibold text-primary"
          >
            Sign In
          </Link>
        </>
      }
    >
      {error && (
        <Notice type="error" className="mb-5">
          {error}
        </Notice>
      )}
      <SignUpForm />
      <p className="mt-5 text-center text-[13px] leading-relaxed text-muted">
        By creating an account you agree to receive a confirmation link by email. Your information is
        kept confidential and secure.
      </p>
    </AuthShell>
  );
}
