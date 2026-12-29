import type { Metadata } from "next";
import Link from "next/link";
import { ConfirmedFromLink } from "@/components/auth/ConfirmedFromLink";
import { ResendVerification } from "@/components/auth/ResendVerification";
import { AuthShell } from "@/components/layout/AuthShell";
import { buttonStyles } from "@/components/ui/Button";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Verify Your Email" };

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; email?: string }>;
}) {
  const { status, email } = await searchParams;
  const { user } = await getSession();

  if (user?.email_confirmed_at) {
    return (
      <AuthShell
        icon="check"
        tone="green"
        title="Your account is already verified"
        subtitle="You're all set. Continue to your dashboard."
      >
        <Link href="/dashboard" className={buttonStyles({ size: "lg", className: "w-full" })}>
          Continue to Dashboard
        </Link>
      </AuthShell>
    );
  }

  if (status === "expired" || status === "invalid") {
    return (
      <AuthShell
        icon="info"
        title="Your account may already be confirmed"
        subtitle="This link has expired or was already used. That often happens when an email app previews it, which confirms the account in the process. Try signing in first."
      >
        <ConfirmedFromLink />
        <Link href="/login" className={buttonStyles({ size: "lg", className: "w-full" })}>
          Try Signing In
        </Link>
        <div className="mt-6 border-t border-border pt-5">
          <p className="mb-3 text-center text-sm text-muted">Didn&apos;t work? Request a new email.</p>
          <ResendVerification email={email} />
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      icon="mail"
      title="Verify your email"
      subtitle="Please verify your email to unlock booking. You can do it anytime, and nothing will be deleted while your account is pending."
    >
      <ResendVerification email={email} />
    </AuthShell>
  );
}
