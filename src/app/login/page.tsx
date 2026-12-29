import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/layout/AuthShell";
import { Notice } from "@/components/ui/Feedback";
import { safePath } from "@/lib/site";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign In" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string; redirect?: string }>;
}) {
  const { error, message, redirect } = await searchParams;
  const next = safePath(redirect);

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to see your appointments and book new sessions."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            href={next ? `/signup?redirect=${encodeURIComponent(next)}` : "/signup"}
            className="font-semibold text-primary"
          >
            Sign Up
          </Link>
        </>
      }
    >
      {message && (
        <Notice type="info" className="mb-5">
          {message}
        </Notice>
      )}
      {error && (
        <Notice type="error" className="mb-5">
          {error}
        </Notice>
      )}
      <LoginForm redirectTo={next} />
    </AuthShell>
  );
}
