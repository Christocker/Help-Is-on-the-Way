"use client";

import { cn } from "@/lib/utils";

/** iOS switch. */
export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="-m-1.5 shrink-0 rounded-full p-1.5"
    >
      <span
        className={cn(
          "block h-[31px] w-[51px] rounded-full p-0.5 transition-colors duration-300",
          checked ? "bg-accent-light" : "bg-foreground/15"
        )}
      >
        <span
          className={cn(
            "block size-[27px] rounded-full bg-white shadow-[0_2px_6px_rgb(0_0_0/0.2)] transition-transform duration-[400ms] ease-ios",
            checked && "translate-x-5"
          )}
        />
      </span>
    </button>
  );
}
