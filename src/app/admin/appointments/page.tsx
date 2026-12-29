import type { Metadata } from "next";
import { getSession } from "@/lib/session";
import { createServiceClient } from "@/lib/supabase/service";
import { ADMIN_APPOINTMENT_COLUMNS, type AppointmentWithDetails } from "@/lib/types";
import { AppointmentsManager } from "./AppointmentsManager";

export const metadata: Metadata = { title: "Appointments" };

export default async function AdminAppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  const { supabase, profile } = await getSession();
  // The layout checks too, but it isn't re-run on every navigation.
  if (profile?.role !== "admin") return null;

  const { data, error } = await (createServiceClient() ?? supabase)
    .from("appointments")
    .select(ADMIN_APPOINTMENT_COLUMNS)
    .order("created_at", { ascending: false })
    .returns<AppointmentWithDetails[]>();
  if (error) throw new Error(error.message);
  return <AppointmentsManager appointments={data ?? []} initialId={id} />;
}
