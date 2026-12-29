"use server";

import { revalidatePath } from "next/cache";
import { appointmentEmail } from "@/lib/appointment-email";
import { sendMail, textFromHtml } from "@/lib/email";
import { getSession } from "@/lib/session";
import { createServiceClient } from "@/lib/supabase/service";
import {
  ADMIN_APPOINTMENT_COLUMNS,
  STATUS_LABELS,
  type AppointmentStatus,
  type AppointmentWithDetails,
} from "@/lib/types";
import { formatSchedule } from "@/lib/utils";

export type ActionResult = { ok: true; message: string } | { ok: false; error: string };

const fail = (error: string): ActionResult => ({ ok: false, error });

/** Service client, but only for a signed-in admin. */
async function requireAdmin() {
  const { user, profile } = await getSession();
  if (!user || profile?.role !== "admin") return { service: null, error: "You need to sign in as an admin." };
  const service = createServiceClient();
  if (!service) return { service: null, error: "The database service key isn't set up on the server." };
  return { service, error: null };
}

type Service = NonNullable<ReturnType<typeof createServiceClient>>;

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

// The home page is cached and layouts show counts, so refresh everything.
const refresh = () => revalidatePath("/", "layout");

// ---- Appointments ------------------------------------------------------

export async function updateAppointment(formData: FormData): Promise<ActionResult> {
  const { service, error: denied } = await requireAdmin();
  if (!service) return fail(denied);

  const id = text(formData, "id");
  const status = text(formData, "status") as AppointmentStatus;
  if (!(status in STATUS_LABELS)) return fail("Please choose a status.");

  const { data: before, error: findError } = await service
    .from("appointments")
    .select(ADMIN_APPOINTMENT_COLUMNS)
    .eq("id", id)
    .maybeSingle<AppointmentWithDetails>();
  if (findError) return fail(findError.message);
  if (!before) return fail("This appointment no longer exists.");

  const changes: Partial<AppointmentWithDetails> = {
    status,
    admin_notes: text(formData, "admin_notes") || null,
    argao_reference: text(formData, "argao_reference") || null,
  };
  if (status === "confirmed" || status === "rescheduled") {
    const date = text(formData, "requested_date");
    const time = text(formData, "requested_time");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}/.test(time)) {
      return fail("Please set both a date and a time.");
    }
    changes.requested_date = date;
    changes.requested_time = time;
  }

  const { error } = await service.from("appointments").update(changes).eq("id", id);
  if (error) return fail(error.message);

  const after = { ...before, ...changes };
  const scheduleChanged =
    after.requested_date !== before.requested_date || after.requested_time !== before.requested_time;
  refresh();
  // Internal notes alone are not news to the client.
  if (before.status === status && !scheduleChanged) return { ok: true, message: "Changes saved." };

  const [notified, emailed] = await Promise.all([notifyClient(service, after), emailClient(after)]);
  if (notified && emailed) return { ok: true, message: "Saved. The client was notified in the app and by email." };
  if (notified) return { ok: true, message: "Saved. The client was notified in the app, but the email could not be sent." };
  if (emailed) return { ok: true, message: "Saved. The client was emailed, but the in-app notification failed." };
  return { ok: true, message: "Saved, but the client could not be notified. Please contact them directly." };
}

async function notifyClient(service: Service, appointment: AppointmentWithDetails): Promise<boolean> {
  const schedule =
    appointment.status === "confirmed" || appointment.status === "rescheduled"
      ? ` Schedule: ${formatSchedule(appointment.requested_date, appointment.requested_time)}.`
      : "";
  const { error } = await service.from("notifications").insert({
    client_id: appointment.client_id,
    appointment_id: appointment.id,
    message: `Your appointment for ${appointment.events?.name ?? "your session"} is now ${STATUS_LABELS[appointment.status].toLowerCase()}.${schedule}`,
  });
  if (error) console.error("Could not create the notification:", error.message);
  return !error;
}

async function emailClient(appointment: AppointmentWithDetails): Promise<boolean> {
  if (!appointment.profiles?.email) return false;
  const html = appointmentEmail(appointment);
  const result = await sendMail({
    to: appointment.profiles.email,
    subject: `Project Kandili: your appointment is ${STATUS_LABELS[appointment.status].toLowerCase()}`,
    html,
    text: textFromHtml(html),
  });
  return result.ok;
}

export async function deleteAppointment(id: string): Promise<ActionResult> {
  const { service, error: denied } = await requireAdmin();
  if (!service) return fail(denied);
  const { error } = await service.from("appointments").delete().eq("id", id);
  if (error) return fail(error.message);
  refresh();
  return { ok: true, message: "Appointment deleted." };
}

// ---- Categories and events ---------------------------------------------

type Table = "categories" | "events";
const NOUN: Record<Table, string> = { categories: "category", events: "event" };

/** Creates or updates a category or event, including its photo. */
export async function saveItem(table: Table, formData: FormData): Promise<ActionResult> {
  const { service, error: denied } = await requireAdmin();
  if (!service) return fail(denied);
  if (!(table in NOUN)) return fail("Unknown item.");

  const id = text(formData, "id");
  const name = text(formData, "name");
  const description = text(formData, "description");
  const categoryId = text(formData, "category_id");
  if (!name || !description) return fail("Please fill in the name and description.");
  if (table === "events" && !categoryId) return fail("Please choose a category.");

  const duration = text(formData, "duration");
  if (duration && !/^\d{1,4}$/.test(duration)) return fail("Duration must be a number of minutes.");

  const { data, error: listError } = await service.from(table).select("*");
  if (listError) return fail(listError.message);
  const rows = data as { id: string; name: string; slug: string; category_id?: string; sort_order?: number; image_url: string | null }[];

  const isDuplicate = rows.some(
    (row) =>
      row.id !== id &&
      row.name.trim().toLowerCase() === name.toLowerCase() &&
      (table === "categories" || row.category_id === categoryId)
  );
  if (isDuplicate) return fail(`There is already a ${NOUN[table]} named "${name}".`);

  const values: Record<string, unknown> = { name, description };
  if (table === "events") {
    values.category_id = categoryId;
    values.duration = Number(duration) || null;
  }

  let savedId = id;
  let currentImage: string | null = null;
  if (id) {
    // The slug stays as it was, so existing links keep working.
    const existing = rows.find((row) => row.id === id);
    if (!existing) return fail(`This ${NOUN[table]} no longer exists.`);
    currentImage = existing.image_url;
    const { error } = await service.from(table).update(values).eq("id", id);
    if (error) return fail(error.message);
  } else {
    values.slug = uniqueSlug(name, new Set(rows.map((row) => row.slug)));
    if (table === "categories") values.sort_order = Math.max(0, ...rows.map((row) => row.sort_order ?? 0)) + 1;
    const { data: created, error } = await service.from(table).insert(values).select("id").single();
    if (error) return fail(error.message);
    savedId = created.id;
  }

  const photo = formData.get("photo");
  let photoError: string | null = null;
  if (photo instanceof File && photo.size > 0) {
    photoError = await replacePhoto(service, table, savedId, currentImage, photo);
  } else if (formData.get("remove_photo") === "1" && currentImage) {
    photoError = await replacePhoto(service, table, savedId, currentImage, null);
  }

  refresh();
  const label = NOUN[table][0].toUpperCase() + NOUN[table].slice(1);
  if (photoError) return { ok: true, message: `${label} saved, but the photo wasn't changed: ${photoError}` };
  return { ok: true, message: `${label} ${id ? "updated" : "added"}.` };
}

function uniqueSlug(name: string, taken: Set<string>): string {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item";
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

export async function setItemActive(table: Table, id: string, active: boolean): Promise<ActionResult> {
  const { service, error: denied } = await requireAdmin();
  if (!service) return fail(denied);
  if (!(table in NOUN)) return fail("Unknown item.");
  const { error } = await service.from(table).update({ is_active: Boolean(active) }).eq("id", id);
  if (error) return fail(error.message);
  refresh();
  return { ok: true, message: active ? "Now visible to clients." : "Hidden from clients." };
}

export async function deleteItem(table: Table, id: string): Promise<ActionResult> {
  const { service, error: denied } = await requireAdmin();
  if (!service) return fail(denied);
  if (!(table in NOUN)) return fail("Unknown item.");

  const { data, error } = await service.from(table).delete().eq("id", id).select("image_url");
  if (error) {
    return fail(
      error.code === "23503"
        ? `This ${NOUN[table]} has appointments linked to it, so it can't be deleted. You can hide it from clients instead.`
        : error.message
    );
  }
  const path = storagePath(data?.[0]?.image_url ?? null);
  if (path) await service.storage.from(IMAGE_BUCKET).remove([path]);
  refresh();
  return { ok: true, message: `The ${NOUN[table]} was deleted.` };
}

export async function moveCategory(id: string, direction: -1 | 1): Promise<ActionResult> {
  const { service, error: denied } = await requireAdmin();
  if (!service) return fail(denied);

  const { data, error } = await service.from("categories").select("id, sort_order").order("sort_order").order("name");
  if (error) return fail(error.message);
  const from = data.findIndex((row) => row.id === id);
  const to = from + (direction === 1 ? 1 : -1);
  if (from < 0 || to < 0 || to >= data.length) return fail("This category can't move further.");
  [data[from], data[to]] = [data[to], data[from]];

  // Renumber anything out of place, which also repairs repeated numbers.
  const results = await Promise.all(
    data
      .map((row, i) => ({ row, position: i + 1 }))
      .filter(({ row, position }) => row.sort_order !== position)
      .map(({ row, position }) => service.from("categories").update({ sort_order: position }).eq("id", row.id))
  );
  const failed = results.find((result) => result.error);
  refresh();
  return failed?.error ? fail(failed.error.message) : { ok: true, message: "Order updated." };
}

// ---- Photos --------------------------------------------------------------

const IMAGE_BUCKET = "images";
const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

/** Path inside our bucket, or null for bundled or external images. */
function storagePath(url: string | null): string | null {
  const marker = `/storage/v1/object/public/${IMAGE_BUCKET}/`;
  const at = url?.indexOf(marker) ?? -1;
  return url && at >= 0 ? decodeURIComponent(url.slice(at + marker.length).split("?")[0]) : null;
}

async function replacePhoto(
  service: Service,
  table: Table,
  id: string,
  current: string | null,
  photo: File | null
): Promise<string | null> {
  const bucket = service.storage.from(IMAGE_BUCKET);
  let url: string | null = null;

  if (photo) {
    const extension = IMAGE_TYPES[photo.type];
    if (!extension) return "only JPG, PNG, WebP and GIF photos are allowed.";
    // A new name per upload, so no browser or cache shows the old photo.
    const path = `${table}/${id}-${Date.now()}.${extension}`;
    const { error } = await bucket.upload(path, photo, { contentType: photo.type, cacheControl: "31536000" });
    if (error) return error.message;
    url = bucket.getPublicUrl(path).data.publicUrl;
  }

  const { error } = await service.from(table).update({ image_url: url }).eq("id", id);
  if (error) return error.message;

  const old = storagePath(current);
  if (old) await bucket.remove([old]);
  return null;
}

// ---- Availability ----------------------------------------------------------

export async function addSlot(formData: FormData): Promise<ActionResult> {
  const { service, error: denied } = await requireAdmin();
  if (!service) return fail(denied);
  const date = text(formData, "date");
  const time = text(formData, "time_slot");
  const max = Number(text(formData, "max_bookings"));
  if (!date || !time || !Number.isInteger(max) || max < 1 || max > 50) return fail("Please fill in every field.");
  const { error } = await service.from("availability").insert({ date, time_slot: time, max_bookings: max });
  if (error) return fail(error.code === "23505" ? "That time slot already exists." : error.message);
  refresh();
  return { ok: true, message: "Time slot added." };
}

export async function setSlotAvailable(id: string, available: boolean): Promise<ActionResult> {
  const { service, error: denied } = await requireAdmin();
  if (!service) return fail(denied);
  const { error } = await service.from("availability").update({ is_available: Boolean(available) }).eq("id", id);
  if (error) return fail(error.message);
  refresh();
  return { ok: true, message: "Time slot updated." };
}
