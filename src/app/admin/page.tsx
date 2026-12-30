import type { Metadata } from "next";
import Link from "next/link";
import { AppointmentRow } from "@/components/admin/AppointmentRow";
import { EmptyState, PageHeader } from "@/components/ui/Feedback";
import { GlassIcon, type IconName, type Tone } from "@/components/ui/Icon";
import { getSession } from "@/lib/session";
import { createServiceClient } from "@/lib/supabase/service";
import {
  ADMIN_APPOINTMENT_COLUMNS,
  OPEN_STATUSES,
  type AppointmentStatus,
  type AppointmentWithDetails,
} from "@/lib/types";
import { formatDate, todayInManila } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin Dashboard" };

export default async function AdminDashboardPage() {
  const { supabase, profile } = await getSession();
  if (profile?.role !== "admin") return null;
  const db = createServiceClient() ?? supabase;

  // Let the database count, so nothing has to load every appointment.
  const count = () => db.from("appointments").select("id", { count: "exact", head: true });
  const today = todayInManila();
  const [open, todays, confirmed, completed, total, recent] = await Promise.all([
    count().in("status", OPEN_STATUSES),
    count().eq("requested_date", today).in("status", ["confirmed", "rescheduled"] satisfies AppointmentStatus[]),
    count().eq("status", "confirmed"),
    count().eq("status", "completed"),
    count(),
    db
      .from("appointments")
      .select(ADMIN_APPOINTMENT_COLUMNS)
      .order("created_at", { ascending: false })
      .limit(8)
      .returns<AppointmentWithDetails[]>(),
  ]);
  if (recent.error) throw new Error(recent.error.message);

  const stats: { label: string; value: number | null; icon: IconName; tone: Tone }[] = [
    { label: "Needs review", value: open.count, icon: "clock", tone: "amber" },
    { label: "Sessions today", value: todays.count, icon: "calendar", tone: "purple" },
    { label: "Confirmed", value: confirmed.count, icon: "check", tone: "green" },
    { label: "Completed", value: completed.count, icon: "heart", tone: "blue" },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        subtitle={`${formatDate(today, { weekday: "long", month: "long", day: "numeric" })} · ${total.count ?? 0} appointment${total.count === 1 ? "" : "s"} in total`}
      />

      <dl className="stagger grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="glass flex flex-col p-4 sm:p-5">
            <GlassIcon name={stat.icon} tone={stat.tone} />
            <dt className="order-3 text-[15px] text-muted">{stat.label}</dt>
            <dd className="order-2 mt-3 text-[34px] font-bold leading-none tracking-tight tabular-nums">
              {stat.value ?? 0}
            </dd>
          </div>
        ))}
      </dl>

      <section>
        <div className="mb-1 flex items-center justify-between px-1">
          <h2 className="text-xl font-bold tracking-tight">Latest requests</h2>
          <Link href="/admin/appointments" className="tap px-1 font-semibold text-primary">
            View all
          </Link>
        </div>
        {recent.data?.length ? (
          <ul className="rise glass rows overflow-hidden">
            {recent.data.map((appointment) => (
              <li key={appointment.id}>
                <Link href={`/admin/appointments?id=${appointment.id}`} className="press-row block">
                  <AppointmentRow appointment={appointment} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon="calendar" title="No appointments yet">
            Requests show up here when clients book.
          </EmptyState>
        )}
      </section>
    </div>
  );
}
