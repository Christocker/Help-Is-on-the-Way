"use client";

import { useState, type InputHTMLAttributes } from "react";
import { FieldShell } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";

export function PasswordInput({
  id,
  label,
  error,
  hint,
  ...props
}: { id: string; label: string; error?: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const [visible, setVisible] = useState(false);
  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          className="field pr-12"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="press absolute right-0.5 top-0.5 flex size-11 items-center justify-center text-muted"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-controls={id}
        >
          <Icon name={visible ? "eyeOff" : "eye"} />
        </button>
      </div>
    </FieldShell>
  );
}
