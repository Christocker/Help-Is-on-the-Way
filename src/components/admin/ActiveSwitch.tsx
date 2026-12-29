"use client";

import { useOptimistic, useTransition } from "react";
import { setItemActive } from "@/app/admin/actions";
import { Switch } from "@/components/ui/Switch";

/** Shows or hides an item for clients. Flips at once and rolls back on error. */
export function ActiveSwitch({
  table,
  item,
  onError,
}: {
  table: "categories" | "events";
  item: { id: string; name: string; is_active: boolean };
  onError: (message: string) => void;
}) {
  const [active, setActive] = useOptimistic(item.is_active);
  const [, startTransition] = useTransition();
  return (
    <Switch
      checked={active}
      label={`Show ${item.name} to clients`}
      onChange={(next) =>
        startTransition(async () => {
          setActive(next);
          try {
            const result = await setItemActive(table, item.id, next);
            if (!result.ok) onError(result.error);
          } catch {
            onError("Could not reach the server. Please try again.");
          }
        })
      }
    />
  );
}
