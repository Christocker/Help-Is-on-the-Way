import { createClient } from "@supabase/supabase-js";
import type { Category } from "@/lib/types";

/**
 * Active categories for the public home page. Uses the anonymous client, not
 * the cookie-based one, so the page can be cached and served instantly.
 */
export async function fetchCategoriesFromDb(): Promise<Category[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return [];

  const { data, error } = await createClient(url, key, { auth: { persistSession: false } })
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .returns<Category[]>();

  if (error) {
    console.error("Could not load categories:", error.message);
    return [];
  }
  return data ?? [];
}
