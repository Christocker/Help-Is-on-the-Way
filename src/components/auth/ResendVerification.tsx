"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { resendVerificationEmail } from "@/app/auth/actions";
import { Button } from "@/components/ui/Button";
import { Notice, type Message } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/Field";

const COOLDOWN_SECONDS = 60;

export function ResendVerification({ email: initialEmail = "" }: { email?: string }) {
  const [email, setEmail] = useState(initialEmail);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);
  const [alreadyVerified, setAlreadyVerified] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function handleResend() {
    const trimmed = email.trim();
    if (!trimmed) {
      setMessage({ type: "error", text: "Please enter your email address first." });
      return;
    }
    setSending(true);
    setMessage(null);
    setAlreadyVerified(false);
    try {
      const result = await resendVerificationEmail(trimmed);
      if (result.ok) {
        setMessage({ type: "success", text: "Verification email sent. Please check your inbox and spam folder." });
        setCooldown(COOLDOWN_SECONDS);
      } else {
        setMessage({ type: "error", text: result.error ?? "Could not resend the email. Please try again." });
        setAlreadyVerified(result.code === "already_verified");
        if (result.retryAfter) setCooldown(Math.min(result.retryAfter, COOLDOWN_SECONDS));
      }
    } catch {
      setMessage({ type: "error", text: "Could not reach the server. Please try again." });
    }
    setSending(false);
  }

  return (
    <div className="space-y-3">
      {!initialEmail && (
        <Input
          id="resend-email"
          type="email"
          label="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
        />
      )}
      <Button size="lg" className="w-full" type="button" isLoading={sending} disabled={cooldown > 0} onClick={handleResend}>
        {cooldown > 0 ? `Send again in ${cooldown}s` : "Resend Verification Email"}
      </Button>
      {message && (
        <Notice type={message.type}>
          {message.text}
          {alreadyVerified && (
            <Link href="/login" className="mt-1 block font-semibold text-primary">
              Go to Sign In
            </Link>
          )}
        </Notice>
      )}
    </div>
  );
}
