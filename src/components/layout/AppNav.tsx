"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { signOut } from "@/app/auth/actions";
import { Logo, Mark } from "@/components/layout/Logo";
import { SupportSection } from "@/components/layout/SupportSection";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Sheet, type SheetHandle } from "@/components/ui/Sheet";
import { cn, getInitials } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  /** Shorter label for the phone tab bar. */
  tab?: string;
  icon: IconName;
  /** Raised button in the middle of the tab bar. */
  action?: boolean;
  /** Reached from the phone header, so left out of the tab bar. */
  headerOnly?: boolean;
}

const CLIENT_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", tab: "Home", icon: "home" },
  { href: "/appointments", label: "Appointments", tab: "Sessions", icon: "calendar" },
  { href: "/book", label: "Book a Session", icon: "plus", action: true },
  { href: "/instructions", label: "Instructions", tab: "Guide", icon: "info" },
  { href: "/profile", label: "Profile", icon: "user" },
  { href: "/notifications", label: "Notifications", icon: "bell", headerOnly: true },
];

const ADMIN_ITEMS: NavItem[] = [
  { href: "/admin", label: "Dashboard", tab: "Home", icon: "grid" },
  { href: "/admin/appointments", label: "Appointments", tab: "Requests", icon: "calendar" },
  { href: "/admin/clients", label: "Clients", icon: "users" },
  { href: "/admin/categories", label: "Categories", icon: "tag" },
  { href: "/admin/events", label: "Events", icon: "ticket" },
];

const ROW = 48;

export function AppNav({
  area,
  user,
  unread = 0,
  isAdmin = false,
}: {
  area: "client" | "admin";
  user: { full_name: string; email: string };
  unread?: number;
  isAdmin?: boolean;
}) {
  const pathname = usePathname();
  const items = area === "admin" ? ADMIN_ITEMS : CLIENT_ITEMS;
  const tabs = items.filter((item) => !item.headerOnly);
  const [menuOpen, setMenuOpen] = useState(false);
  const sheet = useRef<SheetHandle>(null);

  // Move the highlight on tap, before the page has loaded.
  const [target, setTarget] = useState<{ from: string; href: string } | null>(null);
  const current = target?.from === pathname ? target.href : pathname;
  const isActive = (item: NavItem) =>
    item.href === "/admin" ? current === "/admin" : current === item.href || current.startsWith(`${item.href}/`);
  const go = (href: string) => () => setTarget({ from: pathname, href });

  const sideIndex = items.findIndex(isActive);
  const tabIndex = tabs.findIndex((item) => isActive(item) && !item.action);

  const account = (
    <div className="flex min-w-0 items-center gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#a678ff] to-[#6329b8] text-sm font-semibold text-white">
        {getInitials(user.full_name)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold">{user.full_name}</p>
        <p className="truncate text-[13px] text-muted">{user.email}</p>
      </div>
    </div>
  );

  const swap =
    area === "admin"
      ? { href: "/dashboard", label: "Switch to Client View" }
      : isAdmin
        ? { href: "/admin", label: "Switch to Admin Panel" }
        : null;

  const accountActions = (
    <>
      {swap && (
        <Link href={swap.href} className="press-row flex min-h-12 items-center gap-3 rounded-2xl px-3.5 text-[15px] font-medium">
          <Icon name="swap" className="size-5 text-primary" />
          {swap.label}
        </Link>
      )}
      <form action={signOut}>
        <button
          type="submit"
          className="press-row flex min-h-12 w-full items-center gap-3 rounded-2xl px-3.5 text-[15px] font-medium text-destructive"
        >
          <Icon name="signout" className="size-5" />
          Sign Out
        </button>
      </form>
    </>
  );

  return (
    <>
      {/* Desktop: floating glass sidebar */}
      <aside className="chrome fixed bottom-4 left-4 top-4 z-40 hidden w-[264px] flex-col rounded-[30px] p-4 lg:flex">
        <Link href={items[0].href} onClick={go(items[0].href)} className="press px-2 py-1.5">
          <Logo />
        </Link>
        {area === "admin" && <p className="mt-2 px-3.5 text-[13px] font-semibold text-muted">Admin panel</p>}

        <nav className="relative mt-3" aria-label="Main navigation">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-12 rounded-2xl bg-primary/[0.11] transition-[transform,opacity] duration-[450ms] ease-ios"
            style={{ transform: `translateY(${Math.max(0, sideIndex) * ROW}px)`, opacity: sideIndex < 0 ? 0 : 1 }}
          />
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={go(item.href)}
              aria-current={isActive(item) ? "page" : undefined}
              className={cn(
                "press relative flex h-12 items-center gap-3 rounded-2xl px-3.5 text-[15px] font-medium",
                isActive(item) ? "text-primary" : "text-muted hover:text-foreground"
              )}
            >
              <Icon name={item.icon} className="size-[22px]" />
              {item.label}
              {item.href === "/notifications" && <UnreadCount count={unread} className="ml-auto" />}
            </Link>
          ))}
        </nav>

        <div className="mt-auto space-y-3">
          {area === "client" && (
            <div className="px-3.5">
              <SupportSection />
            </div>
          )}
          <div className="border-t border-border pt-3">
            <div className="px-2 pb-1">{account}</div>
            {accountActions}
          </div>
        </div>
      </aside>

      {/* Phone and tablet: header */}
      <header className="flex items-center justify-between px-[1.125rem] pt-[max(12px,env(safe-area-inset-top))] sm:px-7 lg:hidden">
        <Link href={items[0].href} onClick={go(items[0].href)} className="press flex min-h-11 items-center gap-2.5">
          <Mark className="size-9" />
          <span className="text-[17px] font-bold tracking-tight">
            Kandili{area === "admin" && <span className="font-medium text-muted"> Admin</span>}
          </span>
        </Link>
        <div className="flex items-center gap-2">
          {area === "client" && (
            <Link
              href="/notifications"
              onClick={go("/notifications")}
              aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
              className="press glass relative flex size-11 items-center justify-center !rounded-full text-primary"
            >
              <Icon name="bell" className="size-[22px]" />
              <UnreadCount count={unread} className="absolute -right-0.5 -top-0.5" />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Account menu"
            className="press flex size-11 items-center justify-center rounded-full bg-gradient-to-b from-[#a678ff] to-[#6329b8] text-sm font-semibold text-white"
          >
            {getInitials(user.full_name)}
          </button>
        </div>
      </header>

      {/* Phone and tablet: floating glass tab bar */}
      <nav
        aria-label="Main navigation"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3.5 pb-[max(14px,env(safe-area-inset-bottom))] lg:hidden"
      >
        <div className="chrome pointer-events-auto w-full max-w-[440px] rounded-full p-1.5">
          <div className="relative grid grid-cols-5">
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-1/5 rounded-full bg-primary/[0.11] transition-[transform,opacity] duration-[450ms] ease-ios"
              style={{ transform: `translateX(${Math.max(0, tabIndex) * 100}%)`, opacity: tabIndex < 0 ? 0 : 1 }}
            />
            {tabs.map((item) =>
              item.action ? (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={go(item.href)}
                  aria-label={item.label}
                  className="press flex items-center justify-center"
                >
                  <span className="btn-primary flex size-[50px] items-center justify-center rounded-full">
                    <Icon name={item.icon} className="size-6" strokeWidth={2.4} />
                  </span>
                </Link>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={go(item.href)}
                  aria-current={isActive(item) ? "page" : undefined}
                  className={cn(
                    "press relative flex h-[54px] min-w-0 flex-col items-center justify-center gap-0.5",
                    isActive(item) ? "text-primary" : "text-muted"
                  )}
                >
                  <Icon name={item.icon} className="size-6" strokeWidth={isActive(item) ? 2.1 : 1.7} />
                  <span className="max-w-full truncate text-[11px] font-semibold">{item.tab ?? item.label}</span>
                </Link>
              )
            )}
          </div>
        </div>
      </nav>

      {menuOpen && (
        <Sheet ref={sheet} title="Account" onClose={() => setMenuOpen(false)}>
          <div className="glass p-4">{account}</div>
          <div className="glass mt-3 p-1.5" onClick={(e) => (e.target as Element).closest("a") && sheet.current?.close()}>
            {accountActions}
          </div>
          <div className="mt-5 px-2">
            <SupportSection />
          </div>
        </Sheet>
      )}
    </>
  );
}

function UnreadCount({ count, className }: { count: number; className?: string }) {
  if (count < 1) return null;
  return (
    <span
      className={cn(
        "pop flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[11px] font-bold leading-none text-white",
        className
      )}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

/** Page column beside the sidebar and above the tab bar. */
export function AppMain({ children }: { children: React.ReactNode }) {
  return (
    <main className="lg:pl-[280px]">
      <div className="container-page max-w-[1080px] pb-[calc(110px+env(safe-area-inset-bottom))] pt-6 lg:pb-12 lg:pt-10">
        {children}
      </div>
    </main>
  );
}
