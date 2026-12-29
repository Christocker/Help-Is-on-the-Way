import { redirect } from "next/navigation";
import { UnverifiedBanner } from "@/components/auth/UnverifiedBanner";
import { AppMain, AppNav } from "@/components/layout/AppNav";
import { getSession } from "@/lib/session";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const { supabase, user, profile } = await getSession();
  if (!user) redirect("/login");

  const { count: unread } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("client_id", user.id)
    .eq("is_read", false);

  return (
    <>
      <AppNav
        area="client"
        user={{
          full_name: profile?.full_name ?? user.email?.split("@")[0] ?? "User",
          email: profile?.email ?? user.email ?? "",
        }}
        unread={unread ?? 0}
        isAdmin={profile?.role === "admin"}
      />
      <AppMain>
        {!user.email_confirmed_at && <UnverifiedBanner email={user.email ?? ""} />}
        {children}
      </AppMain>
    </>
  );
}
