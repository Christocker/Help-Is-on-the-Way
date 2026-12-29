import type { Metadata } from "next";
import { getSession } from "@/lib/session";
import type { Category, Event } from "@/lib/types";
import { BookingFlow } from "./BookingFlow";

export const metadata: Metadata = { title: "Book a Session" };

export default async function BookPage() {
  const { supabase } = await getSession();
  const [categories, events] = await Promise.all([
    supabase.from("categories").select("*").eq("is_active", true).order("sort_order").returns<Category[]>(),
    supabase.from("events").select("*").eq("is_active", true).order("name").returns<Event[]>(),
  ]);
  const error = categories.error ?? events.error;
  if (error) throw new Error(error.message);

  return <BookingFlow categories={categories.data ?? []} events={events.data ?? []} />;
}
