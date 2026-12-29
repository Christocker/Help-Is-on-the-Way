"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { Logo } from "@/components/layout/Logo";
import { buttonStyles } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Sheet, type SheetHandle } from "@/components/ui/Sheet";
import { cn } from "@/lib/utils";

const NAV_LINKS: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/how-it-works", label: "How It Works", icon: "sparkle" },
  { href: "/about", label: "About", icon: "heart" },
  { href: "/faq", label: "FAQ", icon: "chat" },
  { href: "/resources", label: "Resources", icon: "phone" },
];

export function PublicHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const sheet = useRef<SheetHandle>(null);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-[max(12px,env(safe-area-inset-top))]">
      <div className="chrome pointer-events-auto mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-3 rounded-full pl-4 pr-2.5">
        <Link href="/" className="press shrink-0" aria-label="Project Kandili home">
          <Logo />
        </Link>

        <nav className="hidden items-center lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                "press rounded-full px-4 py-2.5 text-[15px] font-medium",
                isActive(link.href) ? "bg-primary/[0.1] text-primary" : "text-muted hover:text-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <Link
            href="/admin"
            className={buttonStyles({ variant: "ghost", size: "sm", className: "hidden px-3 text-muted lg:inline-flex" })}
          >
            Admin
          </Link>
          <Link
            href="/login"
            className={buttonStyles({ variant: "ghost", size: "sm", className: "hidden sm:inline-flex" })}
          >
            Sign In
          </Link>
          <Link href="/book" className={buttonStyles({ className: "px-4 sm:px-5" })}>
            <span>
              Book<span className="hidden sm:inline"> a Session</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="press flex size-11 items-center justify-center rounded-full text-foreground lg:hidden"
          >
            <Icon name="menu" className="size-6" strokeWidth={2} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="pointer-events-auto">
          <Sheet ref={sheet} title="Menu" onClose={() => setMenuOpen(false)}>
            <nav className="glass rows overflow-hidden" aria-label="Mobile navigation">
              {[...NAV_LINKS, { href: "/contact", label: "Contact", icon: "mail" as const }].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => sheet.current?.close()}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className="press-row flex min-h-[54px] items-center gap-3.5 px-4 text-[17px] font-medium aria-[current]:text-primary"
                >
                  <Icon name={link.icon} className="size-[22px] text-primary" />
                  {link.label}
                  <Icon name="right" className="ml-auto size-4 text-muted-light" strokeWidth={2.4} />
                </Link>
              ))}
            </nav>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link href="/login" className={buttonStyles({ variant: "secondary", size: "lg" })}>
                Sign In
              </Link>
              <Link href="/admin" className={buttonStyles({ variant: "outline", size: "lg" })}>
                Admin
              </Link>
            </div>
          </Sheet>
        </div>
      )}
    </header>
  );
}
