import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Feedback";
import { getSession } from "@/lib/session";
import type { Availability } from "@/lib/types";
import { AvailabilityManager } from "./AvailabilityManager";

export const metadata: Metadata = { title: "Availability" };

export default async function AdminAvailabilityPage() {
  const { supabase } = await getSession();
  const { data, error } = await supabase
    .from("availability")
    .select("*")
    .order("date")
    .order("time_slot")
    .returns<Availability[]>();
  if (error) throw new Error(error.message);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Availability"
        subtitle="A staff reference. Clients don't pick a time when they book, so this doesn't affect booking."
      />
      <AvailabilityManager slots={data ?? []} />
    </div>
  );
}
