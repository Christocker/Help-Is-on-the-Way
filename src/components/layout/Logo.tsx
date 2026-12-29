import Image from "next/image";
import { cn } from "@/lib/utils";

/** The Kandili mark: two hands reaching around each other. */
export function Mark({ className, alt = "" }: { className?: string; alt?: string }) {
  return (
    <Image src="/brand/mark.svg" alt={alt} width={96} height={96} unoptimized loading="eager" className={cn("size-9", className)} />
  );
}

export function Logo({ stacked = false, className }: { stacked?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center", stacked ? "flex-col gap-3" : "gap-2.5", className)}>
      <Mark className={stacked ? "size-20" : "size-10"} />
      <Image
        src="/brand/wordmark.webp"
        alt="Project Kandili"
        width={420}
        height={213}
        unoptimized
        loading="eager"
        className={stacked ? "h-14 w-auto" : "h-9 w-auto"}
      />
    </span>
  );
}
