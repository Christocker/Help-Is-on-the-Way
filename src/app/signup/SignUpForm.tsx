"use client";

import Link from "next/link";
import { useActionState, useState, type ChangeEvent, type FormEvent } from "react";
import { signUp } from "@/app/auth/actions";
import { Notice } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/Field";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { PhoneInput } from "@/components/ui/PhoneInput";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { isValidPhilippineMobile, uppercaseName } from "@/lib/utils";

type Errors = Partial<
  Record<"first_name" | "last_name" | "email" | "contact_number" | "password" | "confirmPassword", string>
>;

export function SignUpForm() {
  const [failure, action] = useActionState(signUp, null);
  const [errors, setErrors] = useState<Errors>({});
  // Kept in state so a rejected sign-up doesn't clear what was typed.
  const [values, setValues] = useState({ first_name: "", middle_name: "", last_name: "", email: "" });
  const [contactNumber, setContactNumber] = useState("");

  const bindName = (key: "first_name" | "middle_name" | "last_name") => ({
    id: key,
    name: key,
    value: values[key],
    onChange: (e: ChangeEvent<HTMLInputElement>) =>
      setValues((v) => ({ ...v, [key]: uppercaseName(e.target.value) })),
  });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    const data = new FormData(e.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "");
    const next: Errors = {};

    if (!text("first_name").trim()) next.first_name = "First name is required.";
    if (!text("last_name").trim()) next.last_name = "Last name is required.";
    if (!text("email").trim()) next.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text("email").trim()))
      next.email = "Please enter a valid email address.";
    if (contactNumber && !isValidPhilippineMobile(contactNumber))
      next.contact_number = "Enter a 10-digit mobile number starting with 9, or leave it blank.";
    if (!text("password")) next.password = "Password is required.";
    else if (text("password").length < 8) next.password = "Password must be at least 8 characters.";
    if (!text("confirmPassword")) next.confirmPassword = "Please confirm your password.";
    else if (text("confirmPassword") !== text("password")) next.confirmPassword = "Passwords do not match.";

    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      e.preventDefault();
      document.getElementById(first)?.focus();
    }
  }

  return (
    <form action={action} onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input {...bindName("first_name")} label="First Name" placeholder="Juan" autoComplete="given-name" error={errors.first_name} />
        <Input
          {...bindName("middle_name")}
          label={
            <>
              Middle Name <span className="font-normal text-muted">(optional)</span>
            </>
          }
          placeholder="Dela Cruz"
          autoComplete="additional-name"
        />
      </div>
      <Input {...bindName("last_name")} label="Last Name" placeholder="Santos" autoComplete="family-name" error={errors.last_name} />
      <Input
        id="email"
        name="email"
        type="email"
        label="Email address"
        placeholder="you@example.com"
        autoComplete="email"
        value={values.email}
        onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
        error={errors.email ?? (failure?.emailTaken === values.email.trim().toLowerCase() ? "This email is already used." : undefined)}
        hint="We'll send a confirmation link to this address."
      />
      <PhoneInput
        id="contact_number"
        label="Contact Number"
        value={contactNumber}
        onChange={setContactNumber}
        error={errors.contact_number}
        hint="Your Philippine mobile number. Optional."
      />
      <input type="hidden" name="contact_number_full" value={contactNumber} />
      <PasswordInput
        id="password"
        name="password"
        label="Password"
        placeholder="At least 8 characters"
        autoComplete="new-password"
        error={errors.password}
      />
      <PasswordInput
        id="confirmPassword"
        name="confirmPassword"
        label="Confirm Password"
        placeholder="Re-enter your password"
        autoComplete="new-password"
        error={errors.confirmPassword}
      />
      {failure && (
        <Notice type="error">
          {failure.error}
          {failure.emailTaken && (
            <>
              {" "}
              <Link href="/login" className="tap font-semibold underline">
                Sign in
              </Link>{" "}
              or{" "}
              <Link href="/forgot-password" className="tap font-semibold underline">
                reset your password
              </Link>
              .
            </>
          )}
        </Notice>
      )}
      <SubmitButton size="lg" className="w-full">
        Create Account
      </SubmitButton>
    </form>
  );
}
