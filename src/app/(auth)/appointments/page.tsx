import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { EmptyState, PageHeader } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";
import { getSession } from "@/lib/session";
import { CLIENT_APPOINTMENT_COLUMNS, STATUS_DESCRIPTIONS, STATUS_LABELS, STATUS_VARIANTS, type ClientAppointment } from "@/lib/types";
import { formatDate, formatSchedule } from "@/lib/utils";

export const metadata: Metadata = { title: "My Appointments" };

export default async function AppointmentsPage() {
  const { supabase, user } = await getSession();
  if (!user) return null;

  const { data: appointments, error } = await supabase
    .from("appointments")
    .select(CLIENT_APPOINTMENT_COLUMNS)
    .eq("client_id", user.id)
    .order("created_at", { ascending: false })
    .returns<ClientAppointment[]>();
  if (error) throw new Error(error.message);

  return (
    <div className="space-y-6">
      <PageHeader title="My Appointments" subtitle="Track every request from here." />

      {!appointments?.length ? (
        <EmptyState
          icon="calendar"
          title="No appointments yet"
          action={
            <Link href="/book" className={buttonStyles()}>
              Book a Session
            </Link>
          }
        >
          Your requests and their schedules will show up here.
        </EmptyState>
      ) : (
        <div className="stagger space-y-4">
          {appointments.map((appt) => (
            <article key={appt.id} className="glass p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant={STATUS_VARIANTS[appt.status]} dot>
                  {STATUS_LABELS[appt.status]}
                </Badge>
                <span className="text-[13px] text-muted">Requested {formatDate(appt.created_at)}</span>
              </div>
              <h2 className="mt-3 text-lg font-bold leading-snug">{appt.events?.name ?? "Session"}</h2>
              <p className="text-[15px] text-muted">{appt.categories?.name}</p>
              <p className="mt-3 flex items-center gap-2 text-[15px] font-semibold text-primary">
                <Icon name="clock" className="size-[18px]" />
                {formatSchedule(appt.requested_date, appt.requested_time)}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{STATUS_DESCRIPTIONS[appt.status]}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
