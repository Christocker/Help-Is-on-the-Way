import Link from "next/link";
import type { ReactNode } from "react";
import { buttonStyles } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export function PublicHero({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="container-page pb-10 pt-28 sm:pb-14 sm:pt-40">
      <div className="stagger mx-auto max-w-3xl text-center">
        {eyebrow && (
          <p className="mx-auto w-fit rounded-full bg-primary/[0.09] px-4 py-1.5 text-sm font-semibold text-primary">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-5 text-[40px] font-bold leading-[1.06] tracking-[-0.03em] sm:text-6xl">{title}</h1>
        {subtitle && (
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted text-pretty">{subtitle}</p>
        )}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}

/** Closing call to action shared by the public pages. */
export function CallToAction({
  title,
  children,
  secondary = { href: "/contact", label: "Contact Us" },
}: {
  title: string;
  children: ReactNode;
  secondary?: { href: string; label: string };
}) {
  return (
    <section className="container-page py-14 sm:py-20">
      <div className="panel-brand reveal px-6 py-14 text-center sm:px-12 sm:py-16">
        <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight sm:text-[40px] sm:leading-tight">{title}</h2>
        <p className="mx-auto mt-4 max-w-xl text-[17px] leading-relaxed text-white/85 text-pretty">{children}</p>
        <div className="mt-8 mx-auto grid max-w-[300px] gap-3 sm:flex sm:max-w-none sm:flex-wrap sm:justify-center">
          <Link href="/book" className={buttonStyles({ variant: "white", size: "lg" })}>
            Book a Session
            <Icon name="arrow" className="size-[18px]" strokeWidth={2.2} />
          </Link>
          <Link
            href={secondary.href}
            className={buttonStyles({ size: "lg", variant: "ghost", className: "bg-white/[0.16] text-white" })}
          >
            {secondary.label}
          </Link>
        </div>
      </div>
    </section>
  );
}

export function SectionHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="reveal mx-auto max-w-2xl text-center">
      <h2 className="text-3xl font-bold tracking-tight sm:text-[40px] sm:leading-tight">{title}</h2>
      {children && <p className="mt-3 text-[17px] leading-relaxed text-muted text-pretty">{children}</p>}
    </div>
  );
}
