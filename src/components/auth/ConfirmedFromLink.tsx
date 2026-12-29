"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Links from "Resend Verification Email" confirm the account at Supabase, then
 * arrive with the result after the # in the address, which servers never see.
 * Treat that as success and ask the person to sign in. The tokens themselves
 * are ignored on purpose, so a link can't sign anyone in to another account.
 */
export function ConfirmedFromLink() {
  const router = useRouter();
  useEffect(() => {
    const result = new URLSearchParams(window.location.hash.slice(1));
    if (!result.has("access_token")) return;
    window.history.replaceState(null, "", window.location.pathname);
    router.replace(`/login?message=${encodeURIComponent("Your email is confirmed. Sign in to continue.")}`);
  }, [router]);
  return null;
}
