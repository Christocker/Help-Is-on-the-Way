import type { Metadata } from "next";
import Link from "next/link";
import { resetPassword } from "@/app/auth/actions";
import { AuthShell } from "@/components/layout/AuthShell";
import { Notice } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";

export const metadata: Metadata = { title: "Forgot Password" };

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; success?: string }>;
}) {
  const { error, success } = await searchParams;

  return (
    <AuthShell
      icon={success ? "mail" : "key"}
      title={success ? "Check your email" : "Forgot your password?"}
      subtitle={
        success
          ? "If that address has an account, a reset link is on its way. Open it in this same browser."
          : "Enter your email and we'll send you a reset link."
      }
      footer={
        <Link href="/login" className="font-semibold text-primary">
          Back to Sign In
        </Link>
      }
    >
      {error && (
        <Notice type="error" className="mb-5">
          {error}
        </Notice>
      )}
      {!success && (
        <form action={resetPassword} className="space-y-4">
          <Input
            id="email"
            name="email"
            type="email"
            label="Email address"
            placeholder="you@example.com"
            required
            autoComplete="email"
          />
          <SubmitButton size="lg" className="w-full">
            Send Reset Link
          </SubmitButton>
        </form>
      )}
    </AuthShell>
  );
}
