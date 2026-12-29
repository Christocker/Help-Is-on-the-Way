import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/layout/Logo";
import { GlassIcon, type IconName, type Tone } from "@/components/ui/Icon";

export function AuthShell({
  title,
  subtitle,
  icon,
  tone,
  children,
  footer,
}: {
  title: string;
  subtitle?: ReactNode;
  icon?: IconName;
  tone?: Tone;
  children?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-[max(2.5rem,env(safe-area-inset-top))]">
      <div className="stagger w-full max-w-[440px]">
        <Link href="/" className="press mx-auto mb-7 flex w-fit" aria-label="Project Kandili home">
          <Logo stacked />
        </Link>
        <div className="glass !rounded-[30px] p-6 sm:p-8">
          <div className="mb-6 text-center">
            {icon && <GlassIcon name={icon} tone={tone} className="pop mb-4 !size-14" />}
            <h1 className="text-[26px] font-bold leading-tight tracking-tight">{title}</h1>
            {subtitle && <p className="mt-2 text-[15px] leading-relaxed text-muted">{subtitle}</p>}
          </div>
          {children}
        </div>
        {footer && <div className="mt-6 text-center text-[15px] text-muted">{footer}</div>}
      </div>
    </main>
  );
}
