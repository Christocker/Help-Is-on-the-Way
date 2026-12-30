import { createClient } from "@supabase/supabase-js";
import { database, isDatabaseConfigured } from "@/lib/supabase/config";
import type { Category } from "@/lib/types";

/**
 * Active categories for the public home page. Uses the anonymous client, not
 * the cookie-based one, so the page can be cached and served instantly.
 */
export async function fetchCategoriesFromDb(): Promise<Category[]> {
  if (!isDatabaseConfigured) return [];

  const { data, error } = await createClient(database.url, database.anonKey, {
    ...database.options,
    auth: { persistSession: false },
  })
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .returns<Category[]>();

  if (error) {
    // Failing keeps the last good copy of the page online. Only a build has no
    // earlier copy to fall back on.
    if (process.env.NEXT_PHASE !== "phase-production-build") throw new Error(error.message);
    console.error("Could not load categories:", error.message);
    return [];
  }
  return data ?? [];
}
