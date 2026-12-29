import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/layout/AuthShell";
import { buttonStyles } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Page Not Found" };

export default function NotFound() {
  return (
    <AuthShell icon="search" title="We can't find that page" subtitle="The link may be old, or the page may have moved.">
      <Link href="/" className={buttonStyles({ size: "lg", className: "w-full" })}>
        Go to the home page
      </Link>
    </AuthShell>
  );
}
