import type { Metadata } from "next";
import { getSession } from "@/lib/session";
import type { Category, Event } from "@/lib/types";
import { EventsManager } from "./EventsManager";

export const metadata: Metadata = { title: "Events" };

export default async function AdminEventsPage() {
  const { supabase } = await getSession();
  const [categories, events] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order").order("name").returns<Category[]>(),
    supabase.from("events").select("*").order("name").returns<Event[]>(),
  ]);
  const error = categories.error ?? events.error;
  if (error) throw new Error(error.message);
  return <EventsManager categories={categories.data ?? []} events={events.data ?? []} />;
}
