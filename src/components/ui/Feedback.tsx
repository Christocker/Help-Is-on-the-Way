import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import { GlassIcon, Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

export type Message = { type: "success" | "error"; text: string };

/** Inline success / error banner. */
export function Notice({
  type,
  children,
  className,
}: {
  type: "success" | "error" | "info";
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={cn(
        "rise flex items-start gap-2.5 rounded-2xl px-4 py-3 text-[15px] font-medium",
        type === "success" && "bg-accent/[0.1] text-accent",
        type === "error" && "bg-destructive/[0.08] text-destructive",
        type === "info" && "bg-primary/[0.08] text-primary",
        className
      )}
    >
      <Icon
        name={type === "success" ? "checkCircle" : type === "error" ? "warning" : "info"}
        className="mt-px size-5 shrink-0"
      />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon: IconName;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <Card className="flex flex-col items-center py-12 text-center">
      <GlassIcon name={icon} className="pop !size-14" />
      <h2 className="mt-4 text-lg font-bold">{title}</h2>
      {children && <p className="mt-1 max-w-sm text-[15px] text-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
}

/** iOS large title. */
export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[32px] font-bold leading-tight tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-[15px] text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
