"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { adminAppointmentsUrl, newBookingEmail } from "@/lib/appointment-email";
import { sendMail, textFromHtml } from "@/lib/email";
import { getSession } from "@/lib/session";
import { SITE_NAME, SUPPORT_EMAIL } from "@/lib/site";
import { createServiceClient } from "@/lib/supabase/service";

const MAX_NOTES = 2000;

export async function createBooking(input: {
  eventId: string;
  notes: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const { supabase, user } = await getSession();
  if (!user) return { ok: false, error: "Your session has ended. Please sign in again." };
  if (!user.email_confirmed_at) return { ok: false, error: "Please verify your email address before booking." };

  // Take the category from the session itself, so the two always match.
  const { data: event } = await supabase
    .from("events")
    .select("id, category_id, categories!inner(is_active)")
    .eq("id", String(input.eventId))
    .eq("is_active", true)
    .eq("categories.is_active", true)
    .maybeSingle();
  if (!event) return { ok: false, error: "That session is no longer available. Please choose another one." };

  const { data: appointment, error } = await supabase
    .from("appointments")
    .insert({
      client_id: user.id,
      category_id: event.category_id,
      event_id: event.id,
      status: "submitted",
      client_notes: String(input.notes ?? "").trim().slice(0, MAX_NOTES) || null,
    })
    .select("id")
    .single();
  if (error) {
    console.error("Booking failed:", error.message);
    return { ok: false, error: "We couldn't save your request. Please try again." };
  }

  // Clients aren't allowed to write notifications themselves.
  const { error: notifyError } =
    (await createServiceClient()?.from("notifications").insert({
      client_id: user.id,
      appointment_id: appointment.id,
      message:
        "Your appointment request has been submitted. Our team will email you a proposed schedule within 24-48 hours for you to confirm.",
    })) ?? {};
  if (notifyError) console.error("Could not create the booking notification:", notifyError.message);

  // Runs once the client has their answer, so a slow or failing mail server
  // never holds up a booking. sendMail logs its own errors.
  after(async () => {
    const html = newBookingEmail();
    await sendMail({ to: SUPPORT_EMAIL, subject: `${SITE_NAME}: new booking request`, html, text: `${textFromHtml(html)} ${adminAppointmentsUrl()}` });
  });

  revalidatePath("/", "layout");
  return { ok: true };
}
