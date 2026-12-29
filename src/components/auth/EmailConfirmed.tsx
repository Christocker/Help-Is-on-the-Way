"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthShell } from "@/components/layout/AuthShell";
import { buttonStyles } from "@/components/ui/Button";

export function EmailConfirmed({ email, dashboardHref }: { email: string; dashboardHref: string }) {
  const router = useRouter();
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (countdown <= 0) {
      router.push(dashboardHref);
      return;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, router, dashboardHref]);

  return (
    <AuthShell
      icon="check"
      tone="green"
      title="Your account is confirmed"
      subtitle={
        <>
          You&apos;re all set, <span className="font-semibold text-foreground">{email}</span>.
        </>
      }
    >
      <Link href={dashboardHref} className={buttonStyles({ size: "lg", className: "w-full" })}>
        Go to Dashboard
      </Link>
      <p className="mt-4 text-center text-sm text-muted">
        Taking you there in {countdown} second{countdown !== 1 ? "s" : ""}…
      </p>
    </AuthShell>
  );
}
