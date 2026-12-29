"use server";

import { revalidatePath } from "next/cache";
import type { Message } from "@/components/ui/Feedback";
import { getSession } from "@/lib/session";
import { isValidPhilippineMobile, normalizePhoneNumber, uppercaseName } from "@/lib/utils";

export async function updateProfile(_prev: Message | null, formData: FormData): Promise<Message> {
  const { supabase, user } = await getSession();
  if (!user) return { type: "error", text: "Your session has ended. Please sign in again." };

  const fullName = uppercaseName(String(formData.get("full_name") ?? "")).trim();
  if (!fullName) return { type: "error", text: "Full name is required." };

  const phone = normalizePhoneNumber(String(formData.get("contact_number") ?? ""));
  if (phone && !isValidPhilippineMobile(phone)) {
    return { type: "error", text: "Please enter a valid Philippine mobile number, such as +63 917 123 4567." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ full_name: fullName, contact_number: phone || null })
    .eq("id", user.id);
  if (error) return { type: "error", text: error.message };

  // The name also shows in the navigation.
  revalidatePath("/", "layout");
  return { type: "success", text: "Your profile has been updated." };
}
