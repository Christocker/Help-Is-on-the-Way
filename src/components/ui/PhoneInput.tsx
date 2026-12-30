"use client";

import { FieldShell } from "@/components/ui/Field";

export function PhoneInput({
  id,
  name,
  label,
  value,
  onChange,
  hint,
  error,
}: {
  id: string;
  name?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  error?: string;
}) {
  // Show only the local digits after the fixed +63 prefix. Pasted numbers may
  // carry a leading 63 or 0.
  const local = (raw: string) => {
    const digits = raw.replace(/\D/g, "");
    return (digits.length > 10 ? digits.replace(/^(63)?0?/, "") : digits).slice(0, 10);
  };
  const shown = value.startsWith("+63") ? value.slice(3).replace(/\D/g, "").slice(0, 10) : local(value);

  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <div className="field flex items-center gap-3 !py-0" aria-invalid={error ? true : undefined}>
        <span className="select-none font-semibold text-muted" aria-hidden="true">
          +63
        </span>
        <input
          id={id}
          name={name}
          type="tel"
          inputMode="numeric"
          value={shown}
          onChange={(e) => {
            const next = local(e.target.value);
            onChange(next ? `+63${next}` : "");
          }}
          placeholder="917 123 4567"
          autoComplete="tel-national"
          aria-label={`${label} (without country code)`}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className="h-12 w-full min-w-0 bg-transparent outline-none placeholder:text-muted-light"
        />
      </div>
    </FieldShell>
  );
}
