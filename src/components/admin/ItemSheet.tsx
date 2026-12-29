"use client";

import { useRef, useState, useTransition } from "react";
import { deleteItem, saveItem } from "@/app/admin/actions";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { PhotoField, shrinkPhoto } from "@/components/admin/PhotoField";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Feedback";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { Sheet, type SheetHandle } from "@/components/ui/Sheet";
import type { Category, Event } from "@/lib/types";

/** Add or edit a category or event. */
export function ItemSheet({
  table,
  item,
  categories = [],
  defaultCategoryId,
  onDone,
  onClose,
}: {
  table: "categories" | "events";
  item: Category | Event | null;
  categories?: Category[];
  defaultCategoryId?: string;
  onDone: (message: string) => void;
  onClose: () => void;
}) {
  const sheet = useRef<SheetHandle>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [isSaving, startSaving] = useTransition();
  const [isDeleting, startDeleting] = useTransition();

  const noun = table === "events" ? "event" : "category";
  const event = table === "events" ? (item as Event | null) : null;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setError(null);
    startSaving(async () => {
      try {
        const photo = data.get("photo");
        if (photo instanceof File && photo.size > 0) data.set("photo", await shrinkPhoto(photo));
        const result = await saveItem(table, data);
        if (!result.ok) return setError(result.error);
        onDone(result.message);
        sheet.current?.close();
      } catch {
        setError("Could not save. Check your connection, and try a smaller photo if you added one.");
      }
    });
  }

  function handleDelete() {
    if (!item) return;
    startDeleting(async () => {
      try {
        const result = await deleteItem(table, item.id);
        setConfirming(false);
        if (!result.ok) return setError(result.error);
        onDone(result.message);
        sheet.current?.close();
      } catch {
        setConfirming(false);
        setError("Could not delete. Check your connection and try again.");
      }
    });
  }

  return (
    <Sheet ref={sheet} title={item ? `Edit ${noun}` : `New ${noun}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="hidden" name="id" value={item?.id ?? ""} />
        <PhotoField current={item?.image_url ?? null} />
        {table === "events" && (
          <Select
            id="category_id"
            name="category_id"
            label="Category"
            required
            defaultValue={event?.category_id ?? defaultCategoryId ?? ""}
          >
            <option value="" disabled>
              Select a category
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        )}
        <Input id="name" name="name" label="Name" required maxLength={150} defaultValue={item?.name} />
        <Textarea
          id="description"
          name="description"
          label="Description"
          required
          rows={4}
          maxLength={2000}
          defaultValue={item?.description}
        />
        {table === "events" && (
          <Input
            id="duration"
            name="duration"
            label="Duration in minutes"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={4}
            defaultValue={event?.duration ?? ""}
            placeholder="60"
            hint="Leave blank if it doesn't apply."
          />
        )}
        {error && <Notice type="error">{error}</Notice>}
        <Button type="submit" size="lg" className="w-full" isLoading={isSaving}>
          {item ? "Save Changes" : `Add ${noun}`}
        </Button>
        {item && (
          <Button
            type="button"
            variant="ghost"
            className="w-full text-destructive"
            disabled={isSaving}
            onClick={() => setConfirming(true)}
          >
            Delete {noun}
          </Button>
        )}
      </form>
      <ConfirmDialog
        open={confirming}
        title={`Delete this ${noun}?`}
        description={
          table === "categories"
            ? "Every event inside it is deleted too. This cannot be undone."
            : "This cannot be undone."
        }
        requireText={table === "categories" ? item?.name : undefined}
        confirmLabel={`Delete ${noun}`}
        loading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirming(false)}
      />
    </Sheet>
  );
}
