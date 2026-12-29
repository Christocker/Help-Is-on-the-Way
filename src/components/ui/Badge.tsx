import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant = "default" | "success" | "warning" | "error" | "info";

const VARIANTS: Record<BadgeVariant, string> = {
  default: "bg-foreground/[0.07] text-muted",
  success: "bg-accent/[0.12] text-accent",
  warning: "bg-warning/[0.13] text-warning",
  error: "bg-destructive/[0.1] text-destructive",
  info: "bg-primary-light/[0.16] text-primary-700",
};

export function Badge({
  variant = "default",
  children,
  className,
  dot = false,
}: {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold leading-none",
        VARIANTS[variant],
        className
      )}
    >
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
}
