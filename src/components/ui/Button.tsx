import type { ButtonHTMLAttributes, Ref } from "react";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/Loading";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "destructive" | "white";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary: "btn-primary",
  secondary: "bg-primary/[0.1] text-primary",
  outline: "bg-white/80 text-foreground shadow-[inset_0_0_0_0.5px_var(--line),0_1px_2px_rgb(60_25_120/0.06)]",
  ghost: "text-primary",
  destructive: "btn-destructive",
  white: "bg-white text-primary shadow-[0_8px_20px_-10px_rgb(30_10_70/0.6)]",
};

const SIZES: Record<Size, string> = {
  sm: "min-h-10 gap-1.5 px-4 text-sm",
  md: "min-h-11 gap-2 px-5 text-[15px]",
  lg: "min-h-[50px] gap-2 px-7 text-base",
};

/** Same look for <Link> and <a>, without nesting a button inside a link. */
export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(
    "press inline-flex items-center justify-center rounded-full text-center font-semibold leading-tight",
    "disabled:cursor-not-allowed disabled:opacity-50",
    VARIANTS[variant],
    SIZES[size],
    className
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  isLoading?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function Button({
  className,
  variant,
  size,
  isLoading,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={buttonStyles({ variant, size, className })}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...props}
    >
      {isLoading && <Spinner className="size-4 text-current" />}
      {children}
    </button>
  );
}
