"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { signIn } from "@/app/auth/actions";
import { Notice } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/Field";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function LoginForm({ redirectTo }: { redirectTo: string | null }) {
  const [failure, action] = useActionState(signIn, null);
  // Kept in state so a failed attempt doesn't clear it.
  const [email, setEmail] = useState("");

  return (
    <form action={action} className="space-y-4">
      {redirectTo && <input type="hidden" name="redirect" value={redirectTo} />}
      <Input
        id="email"
        name="email"
        type="email"
        label="Email address"
        placeholder="you@example.com"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <PasswordInput
        id="password"
        name="password"
        label="Password"
        placeholder="Enter your password"
        required
        autoComplete="current-password"
      />
      <div className="flex justify-end">
        <Link href="/forgot-password" className="tap -my-2 text-[15px] font-semibold text-primary">
          Forgot Password?
        </Link>
      </div>
      {failure && <Notice type="error">{failure.error}</Notice>}
      <SubmitButton size="lg" className="w-full">
        Sign In
      </SubmitButton>
    </form>
  );
}
