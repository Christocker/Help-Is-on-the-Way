"use client";

import { useActionState, useOptimistic, useTransition } from "react";
import { EmptyState, Notice } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Switch } from "@/components/ui/Switch";
import type { Availability } from "@/lib/types";
import { formatDate, formatTime, todayInManila } from "@/lib/utils";
import { addSlot, setSlotAvailable, type ActionResult } from "../actions";

export function AvailabilityManager({ slots }: { slots: Availability[] }) {
  const [result, action] = useActionState(
    (_: ActionResult | null, formData: FormData) => addSlot(formData),
    null
  );

  return (
    <>
      <form action={action} className="glass grid gap-4 p-5 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
        <Input id="date" name="date" type="date" label="Date" min={todayInManila()} required />
        <Input id="time_slot" name="time_slot" type="time" label="Time" required />
        <Input id="max_bookings" name="max_bookings" type="number" label="Max bookings" min={1} max={50} defaultValue={1} required />
        <SubmitButton className="min-h-12">Add Slot</SubmitButton>
      </form>
      {result && <Notice type={result.ok ? "success" : "error"}>{result.ok ? result.message : result.error}</Notice>}
      {slots.length === 0 ? (
        <EmptyState icon="clock" title="No time slots yet" />
      ) : (
        <ul className="rise glass rows rows-long">
          {slots.map((slot) => (
            <SlotRow key={slot.id} slot={slot} />
          ))}
        </ul>
      )}
    </>
  );
}

function SlotRow({ slot }: { slot: Availability }) {
  const [available, setAvailable] = useOptimistic(slot.is_available);
  const [, startTransition] = useTransition();
  return (
    <li className="flex items-center gap-4 px-5 py-3.5">
      <div className="min-w-0 flex-1">
        <p className="font-semibold">
          {formatDate(slot.date)}, {formatTime(slot.time_slot)}
        </p>
        <p className="text-sm text-muted">
          {slot.current_bookings} of {slot.max_bookings} booked
        </p>
      </div>
      <Switch
        checked={available}
        label="Available"
        onChange={(next) =>
          startTransition(async () => {
            setAvailable(next);
            await setSlotAvailable(slot.id, next);
          })
        }
      />
    </li>
  );
}
