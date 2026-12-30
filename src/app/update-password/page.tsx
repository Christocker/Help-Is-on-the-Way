import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { updatePassword } from "@/app/auth/actions";
import { AuthShell } from "@/components/layout/AuthShell";
import { Notice } from "@/components/ui/Feedback";
import { getSession } from "@/lib/session";
import { UpdatePasswordForm } from "./UpdatePasswordForm";

export const metadata: Metadata = { title: "Update Password" };

export default async function UpdatePasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  // The recovery link creates a session on the way here. Without one there is
  // no account to update.
  const { user } = await getSession();
  if (!user) {
    redirect(
      "/forgot-password?error=" +
        encodeURIComponent("That link has expired or was already used. Please request a new password reset link.")
    );
  }

  return (
    <AuthShell
      icon="lock"
      title="Choose a new password"
      subtitle="You'll sign in again with it afterwards."
      footer={
        <Link href="/dashboard" className="font-semibold text-primary">
          Keep my current password
        </Link>
      }
    >
      {error && (
        <Notice type="error" className="mb-5">
          {error}
        </Notice>
      )}
      <UpdatePasswordForm action={updatePassword} />
    </AuthShell>
  );
}
