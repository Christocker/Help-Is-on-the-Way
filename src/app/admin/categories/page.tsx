import type { Metadata } from "next";
import { getSession } from "@/lib/session";
import type { Category } from "@/lib/types";
import { CategoriesManager } from "./CategoriesManager";

export const metadata: Metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  const { supabase } = await getSession();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order")
    .order("name")
    .returns<Category[]>();
  if (error) throw new Error(error.message);
  return <CategoriesManager categories={data ?? []} />;
}
