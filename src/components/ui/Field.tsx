import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface FieldExtras {
  id: string;
  label?: ReactNode;
  error?: string;
  hint?: string;
}

function describedBy({ id, error, hint }: FieldExtras) {
  return error ? `${id}-error` : hint ? `${id}-hint` : undefined;
}

export function FieldShell({ id, label, error, hint, children }: FieldExtras & { children: ReactNode }) {
  return (
    <div className="w-full min-w-0">
      {label && (
        <label htmlFor={id} className="mb-1.5 ml-1 block text-sm font-semibold text-foreground">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} className="ml-1 mt-1.5 text-[13px] font-medium text-destructive">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="ml-1 mt-1.5 text-[13px] text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export function Input({
  id,
  label,
  error,
  hint,
  className,
  ...props
}: FieldExtras & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <input
        id={id}
        className={cn("field", className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy({ id, error, hint })}
        {...props}
      />
    </FieldShell>
  );
}

export function Textarea({
  id,
  label,
  error,
  hint,
  className,
  ...props
}: FieldExtras & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <textarea
        id={id}
        className={cn("field resize-y leading-relaxed", className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy({ id, error, hint })}
        {...props}
      />
    </FieldShell>
  );
}

export function Select({
  id,
  label,
  error,
  hint,
  className,
  ...props
}: FieldExtras & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <select
        id={id}
        className={cn("field", className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy({ id, error, hint })}
        {...props}
      />
    </FieldShell>
  );
}
