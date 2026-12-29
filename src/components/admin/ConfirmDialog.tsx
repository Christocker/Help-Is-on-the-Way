"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { GlassIcon } from "@/components/ui/Icon";
import { useDialog } from "@/components/ui/Sheet";

interface ConfirmDialogProps {
  title: string;
  description: React.ReactNode;
  confirmLabel?: string;
  confirmVariant?: "primary" | "destructive";
  requireText?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ open, ...props }: ConfirmDialogProps & { open: boolean }) {
  return open ? <ConfirmAlert {...props} /> : null;
}

function ConfirmAlert({
  title,
  description,
  confirmLabel = "Delete",
  confirmVariant = "destructive",
  requireText,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { el, close } = useDialog(onCancel);
  const [typed, setTyped] = useState("");
  const canConfirm = !requireText || typed.trim().toLowerCase() === requireText.trim().toLowerCase();

  return (
    <dialog
      ref={el}
      className="alert"
      role="alertdialog"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        if (!loading) close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) close();
      }}
    >
      <form
        className="p-6 text-center"
        onSubmit={(e) => {
          e.preventDefault();
          if (canConfirm && !loading) onConfirm();
        }}
      >
        <GlassIcon
          name={confirmVariant === "destructive" ? "trash" : "info"}
          tone={confirmVariant === "destructive" ? "red" : "purple"}
        />
        <h2 className="mt-3 text-lg font-bold leading-tight">{title}</h2>
        <div className="mt-1.5 text-[15px] leading-relaxed text-muted">{description}</div>

        {requireText && (
          <div className="mt-4 text-left">
            <Input
              id="confirm-typing"
              label={
                <>
                  Type <span className="text-primary">{requireText}</span> to confirm
                </>
              }
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              placeholder={requireText}
              autoComplete="off"
              autoFocus
            />
          </div>
        )}

        <div className="mt-5 grid gap-2.5">
          <Button type="submit" variant={confirmVariant} disabled={!canConfirm} isLoading={loading}>
            {confirmLabel}
          </Button>
          <Button type="button" variant="secondary" onClick={close} disabled={loading}>
            Cancel
          </Button>
        </div>
      </form>
    </dialog>
  );
}
