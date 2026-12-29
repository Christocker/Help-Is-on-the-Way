"use client";

import { useState, type FormEvent } from "react";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function UpdatePasswordForm({ action }: { action: (formData: FormData) => Promise<void> }) {
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    const data = new FormData(e.currentTarget);
    const password = String(data.get("password") ?? "");
    const next: typeof errors = {};
    if (password.length < 8) next.password = "Password must be at least 8 characters.";
    else if (password !== data.get("confirmPassword")) next.confirm = "Passwords do not match.";
    setErrors(next);
    if (next.password || next.confirm) e.preventDefault();
  }

  return (
    <form action={action} onSubmit={handleSubmit} className="space-y-4" noValidate>
      <PasswordInput
        id="password"
        name="password"
        label="New Password"
        placeholder="At least 8 characters"
        autoComplete="new-password"
        error={errors.password}
      />
      <PasswordInput
        id="confirmPassword"
        name="confirmPassword"
        label="Confirm New Password"
        placeholder="Re-enter your new password"
        autoComplete="new-password"
        error={errors.confirm}
      />
      <SubmitButton size="lg" className="w-full">
        Update Password
      </SubmitButton>
    </form>
  );
}
