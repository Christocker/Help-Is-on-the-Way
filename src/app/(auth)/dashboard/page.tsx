import type { Metadata } from "next";
import Link from "next/link";
import { Mark } from "@/components/layout/Logo";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Feedback";
import { GlassIcon, Icon, type IconName, type Tone } from "@/components/ui/Icon";
import { getSession } from "@/lib/session";
import {
  CLIENT_APPOINTMENT_COLUMNS,
  STATUS_DESCRIPTIONS,
  STATUS_LABELS,
  STATUS_VARIANTS,
  type AppointmentStatus,
  type ClientAppointment,
} from "@/lib/types";
import { formatSchedule } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

const ACTIVE: AppointmentStatus[] = ["pending", "submitted", "under_review", "confirmed", "rescheduled"];

const SHORTCUTS: { href: string; title: string; text: string; icon: IconName; tone: Tone }[] = [
  { href: "/appointments", title: "My appointments", text: "Every request and its status", icon: "calendar", tone: "blue" },
  { href: "/instructions", title: "Before your session", text: "How booking works and how to prepare", icon: "info", tone: "green" },
  { href: "/resources", title: "Need help right now?", text: "Crisis support and trusted organizations", icon: "phone", tone: "red" },
];

export default async function DashboardPage() {
  const { supabase, user, profile } = await getSession();
  if (!user) return null;

  const { data, error } = await supabase
    .from("appointments")
    .select(CLIENT_APPOINTMENT_COLUMNS)
    .eq("client_id", user.id)
    .in("status", ACTIVE)
    .order("created_at", { ascending: false })
    .limit(1)
    .returns<ClientAppointment[]>();
  if (error) throw new Error(error.message);
  const latest = data?.[0];

  return (
    <div className="stagger space-y-6">
      <section className="panel-brand relative overflow-hidden px-6 py-8 sm:px-9 sm:py-10">
        <Mark className="absolute -right-10 -top-8 size-48 opacity-[0.14] brightness-0 invert sm:size-60" />
        <h1 className="relative max-w-md text-[30px] font-bold leading-tight tracking-tight">
          Hi, {profile?.full_name?.split(" ")[0] ?? "there"}
        </h1>
        <p className="relative mt-2 max-w-md text-[17px] leading-relaxed text-white/85 text-pretty">
          We&apos;re glad you&apos;re here. Take your time, and reach out whenever you need us.
        </p>
        <Link href="/book" className={buttonStyles({ variant: "white", size: "lg", className: "relative mt-6" })}>
          <Icon name="plus" className="size-5" strokeWidth={2.4} />
          Book a Session
        </Link>
      </section>

      <section>
        <h2 className="mb-3 px-1 text-xl font-bold tracking-tight">Your current request</h2>
        {latest ? (
          <Link href="/appointments" className="glass press-card block p-5 sm:p-6">
            <div className="flex items-start gap-4">
              <GlassIcon name="calendar" className="!size-12" />
              <div className="min-w-0 flex-1">
                <Badge variant={STATUS_VARIANTS[latest.status]} dot>
                  {STATUS_LABELS[latest.status]}
                </Badge>
                <h3 className="mt-2 text-lg font-bold leading-snug">{latest.events?.name ?? "Session"}</h3>
                <p className="text-[15px] text-muted">{latest.categories?.name}</p>
                <p className="mt-2 text-[15px] font-semibold text-primary">
                  {formatSchedule(latest.requested_date, latest.requested_time)}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted">{STATUS_DESCRIPTIONS[latest.status]}</p>
              </div>
            </div>
          </Link>
        ) : (
          <EmptyState icon="calendar" title="Nothing booked yet">
            When you request a session, you can follow its progress here.
          </EmptyState>
        )}
      </section>

      <section className="glass rows overflow-hidden">
        {SHORTCUTS.map((item) => (
          <Link key={item.href} href={item.href} className="press-row flex items-center gap-4 px-5 py-4">
            <GlassIcon name={item.icon} tone={item.tone} />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{item.title}</span>
              <span className="block text-[15px] text-muted">{item.text}</span>
            </span>
            <Icon name="right" className="size-4 text-muted-light" strokeWidth={2.4} />
          </Link>
        ))}
      </section>
    </div>
  );
}
