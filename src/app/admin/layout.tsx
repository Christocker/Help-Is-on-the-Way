import { redirect } from "next/navigation";
import { AppMain, AppNav } from "@/components/layout/AppNav";
import { getSession } from "@/lib/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await getSession();
  if (!user) redirect("/login");
  if (profile?.role !== "admin") redirect("/dashboard");

  return (
    <>
      <AppNav area="admin" user={{ full_name: profile.full_name, email: profile.email }} />
      <AppMain>{children}</AppMain>
    </>
  );
}
