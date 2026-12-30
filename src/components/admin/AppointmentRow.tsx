import { Badge } from "@/components/ui/Badge";
import { STATUS_LABELS, STATUS_VARIANTS, type AppointmentWithDetails } from "@/lib/types";
import { formatSchedule, getInitials } from "@/lib/utils";

export function Avatar({ name }: { name: string }) {
  return (
    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/[0.11] text-sm font-semibold text-primary">
      {getInitials(name) || "?"}
    </span>
  );
}

export function AppointmentRow({ appointment }: { appointment: AppointmentWithDetails }) {
  const name = appointment.profiles?.full_name ?? "Unknown client";
  return (
    <span className="flex items-center gap-3.5 px-4 py-3.5 sm:px-5">
      <Avatar name={name} />
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 font-semibold leading-snug">{name}</span>
        <span className="mt-0.5 line-clamp-2 text-sm leading-snug text-muted">{appointment.events?.name ?? "Unknown session"}</span>
        <span className="mt-0.5 block text-[13px] text-muted">
          {formatSchedule(appointment.requested_date, appointment.requested_time)}
        </span>
      </span>
      <Badge variant={STATUS_VARIANTS[appointment.status]}>{STATUS_LABELS[appointment.status]}</Badge>
    </span>
  );
}
