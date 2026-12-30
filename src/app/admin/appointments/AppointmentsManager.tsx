"use client";

import { useDeferredValue, useMemo, useRef, useState, useTransition } from "react";
import { AppointmentRow } from "@/components/admin/AppointmentRow";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, Notice, PageHeader, type Message } from "@/components/ui/Feedback";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { Sheet, type SheetHandle } from "@/components/ui/Sheet";
import {
  OPEN_STATUSES,
  STATUS_LABELS,
  STATUS_VARIANTS,
  type AppointmentStatus,
  type AppointmentWithDetails,
} from "@/lib/types";
import { formatDateTime, formatSchedule, formatTime, todayInManila } from "@/lib/utils";
import { deleteAppointment, updateAppointment } from "../actions";

const STATUSES = Object.keys(STATUS_LABELS) as AppointmentStatus[];
// 8 AM to 5 PM, on the hour.
const TIMES = Array.from({ length: 10 }, (_, i) => `${String(i + 8).padStart(2, "0")}:00`);

export function AppointmentsManager({
  appointments,
  initialId,
}: {
  appointments: AppointmentWithDetails[];
  initialId?: string;
}) {
  const [filter, setFilter] = useState<"all" | "open" | AppointmentStatus>("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [selectedId, setSelectedId] = useState<string | null>(initialId ?? null);
  const [message, setMessage] = useState<Message | null>(null);
  const query = useDeferredValue(search.trim().toLowerCase());

  const filtered = useMemo(() => {
    const list = appointments.filter(
      (a) =>
        (filter === "all" || (filter === "open" ? OPEN_STATUSES.includes(a.status) : a.status === filter)) &&
        (!query || `${a.profiles?.full_name} ${a.profiles?.email}`.toLowerCase().includes(query))
    );
    return sort === "newest" ? list : list.reverse();
  }, [appointments, filter, query, sort]);

  const selected = appointments.find((a) => a.id === selectedId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Appointments"
        subtitle={`${filtered.length} request${filtered.length !== 1 ? "s" : ""}`}
      />
      <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr_1fr]">
        <Input
          id="search"
          type="search"
          aria-label="Search by client name or email"
          placeholder="Search clients"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select id="filter" aria-label="Status" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
          <option value="all">All statuses</option>
          <option value="open">Needs review</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </Select>
        <Select id="sort" aria-label="Order" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </Select>
      </div>
      {message && <Notice type={message.type}>{message.text}</Notice>}

      {filtered.length === 0 ? (
        <EmptyState icon="calendar" title={appointments.length ? "No matches" : "No appointments yet"}>
          {appointments.length ? "Try a different search or status." : "Requests show up here when clients book."}
        </EmptyState>
      ) : (
        <ul className="rise glass rows rows-long overflow-hidden">
          {filtered.map((appointment) => (
            <li key={appointment.id}>
              <button type="button" className="press-row w-full text-left" onClick={() => setSelectedId(appointment.id)}>
                <AppointmentRow appointment={appointment} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {selected && (
        <AppointmentSheet
          key={selected.id}
          appointment={selected}
          onDone={(text) => setMessage({ type: "success", text })}
          onClose={() => {
            setSelectedId(null);
            if (initialId) window.history.replaceState(null, "", "/admin/appointments");
          }}
        />
      )}
    </div>
  );
}

function AppointmentSheet({
  appointment,
  onDone,
  onClose,
}: {
  appointment: AppointmentWithDetails;
  onDone: (message: string) => void;
  onClose: () => void;
}) {
  const sheet = useRef<SheetHandle>(null);
  const [status, setStatus] = useState(appointment.status);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [isSaving, startSaving] = useTransition();
  const [isDeleting, startDeleting] = useTransition();

  const needsSchedule = status === "confirmed" || status === "rescheduled";
  const savedTime = appointment.requested_time?.slice(0, 5);
  const times = savedTime && !TIMES.includes(savedTime) ? [...TIMES, savedTime].sort() : TIMES;
  const today = todayInManila();
  // Allow keeping a date that has already passed.
  const minDate = appointment.requested_date && appointment.requested_date < today ? appointment.requested_date : today;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setError(null);
    startSaving(async () => {
      try {
        const result = await updateAppointment(data);
        if (!result.ok) return setError(result.error);
        onDone(result.message);
        sheet.current?.close();
      } catch {
        setError("Could not reach the server. Check your connection and try again.");
      }
    });
  }

  function handleDelete() {
    startDeleting(async () => {
      try {
        const result = await deleteAppointment(appointment.id);
        if (result.ok) return onDone(result.message);
        setError(result.error);
      } catch {
        setError("Could not reach the server. Check your connection and try again.");
      }
      setConfirming(false);
    });
  }

  const client = appointment.profiles;
  return (
    <Sheet ref={sheet} title={client?.full_name ?? "Appointment"} onClose={onClose}>
      <dl className="glass rows text-[15px]">
        <Row label="Status">
          <Badge variant={STATUS_VARIANTS[appointment.status]} dot>
            {STATUS_LABELS[appointment.status]}
          </Badge>
        </Row>
        <Row label="Session">{appointment.events?.name ?? "Unknown"}</Row>
        <Row label="Category">{appointment.categories?.name ?? "Unknown"}</Row>
        <Row label="Schedule">{formatSchedule(appointment.requested_date, appointment.requested_time)}</Row>
        <Row label="Email">
          {client?.email && (
            <a href={`mailto:${client.email}`} className="tap break-all text-primary">
              {client.email}
            </a>
          )}
        </Row>
        <Row label="Contact">
          {client?.contact_number ? (
            <a href={`tel:${client.contact_number}`} className="tap text-primary">
              {client.contact_number}
            </a>
          ) : (
            "None given"
          )}
        </Row>
        <Row label="Requested">{formatDateTime(appointment.created_at)}</Row>
        {appointment.client_notes && (
          <div className="px-4 py-3">
            <dt className="text-muted">Client&apos;s note</dt>
            <dd className="mt-1 whitespace-pre-line leading-relaxed">{appointment.client_notes}</dd>
          </div>
        )}
      </dl>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <input type="hidden" name="id" value={appointment.id} />
        <Select
          id="status"
          name="status"
          label="Update status"
          value={status}
          onChange={(e) => setStatus(e.target.value as AppointmentStatus)}
          hint="The client is notified when the status or schedule changes."
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </Select>
        {needsSchedule && (
          <div className="rise grid grid-cols-2 gap-3">
            <Input
              id="requested_date"
              name="requested_date"
              type="date"
              label={status === "rescheduled" ? "New date" : "Date"}
              required
              min={minDate}
              defaultValue={appointment.requested_date ?? ""}
            />
            <Select
              id="requested_time"
              name="requested_time"
              label={status === "rescheduled" ? "New time" : "Time"}
              required
              defaultValue={savedTime ?? ""}
            >
              <option value="" disabled>
                Select
              </option>
              {times.map((t) => (
                <option key={t} value={t}>
                  {formatTime(t)}
                </option>
              ))}
            </Select>
          </div>
        )}
        <Textarea
          id="admin_notes"
          name="admin_notes"
          label="Admin notes"
          rows={3}
          defaultValue={appointment.admin_notes ?? ""}
          placeholder="Only staff can see these"
        />
        <Input
          id="argao_reference"
          name="argao_reference"
          label="Argao reference"
          defaultValue={appointment.argao_reference ?? ""}
          placeholder="ARG-12345"
        />
        {error && <Notice type="error">{error}</Notice>}
        <Button type="submit" size="lg" className="w-full" isLoading={isSaving}>
          Save Changes
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="w-full text-destructive"
          disabled={isSaving}
          onClick={() => setConfirming(true)}
        >
          Delete Appointment
        </Button>
      </form>

      <ConfirmDialog
        open={confirming}
        title="Delete appointment?"
        description={`It will be removed from ${client?.full_name ?? "the client"}'s bookings too. This cannot be undone.`}
        confirmLabel="Delete Appointment"
        loading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirming(false)}
      />
    </Sheet>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6 px-4 py-3">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 text-right font-medium">{children}</dd>
    </div>
  );
}
