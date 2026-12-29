"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { createServiceClient } from "@/lib/supabase/service";

/** Marks one notification, or all of them, as read for the signed-in person. */
export async function markRead(notificationId: string | null) {
  const { supabase, user } = await getSession();
  if (!user) return;

  // Clients have no update rule on this table, so use the service client. The
  // client_id filter keeps it to the person's own notifications.
  let query = (createServiceClient() ?? supabase)
    .from("notifications")
    .update({ is_read: true })
    .eq("client_id", user.id)
    .eq("is_read", false);
  if (notificationId) query = query.eq("id", notificationId);

  const { error } = await query;
  if (error) console.error("Could not mark notifications as read:", error.message);

  // The unread count lives in the layout.
  revalidatePath("/", "layout");
}
