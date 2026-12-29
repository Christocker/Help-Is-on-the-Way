import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const PADDINGS = { none: "", sm: "p-4", md: "p-5 sm:p-6", lg: "p-6 sm:p-8" };

export function Card({
  className,
  padding = "md",
  ...props
}: HTMLAttributes<HTMLDivElement> & { padding?: keyof typeof PADDINGS }) {
  return <div className={cn("glass", PADDINGS[padding], className)} {...props} />;
}
