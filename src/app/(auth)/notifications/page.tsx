import type { Metadata } from "next";
import { EmptyState, PageHeader } from "@/components/ui/Feedback";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { getSession } from "@/lib/session";
import type { Notification } from "@/lib/types";
import { cn, formatDateTime } from "@/lib/utils";
import { markRead } from "./actions";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const { supabase, user } = await getSession();
  if (!user) return null;

  const { data: notifications, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("client_id", user.id)
    .order("created_at", { ascending: false })
    .limit(100)
    .returns<Notification[]>();
  if (error) throw new Error(error.message);

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader
        title="Notifications"
        subtitle="Updates about your appointments."
        action={
          notifications?.some((n) => !n.is_read) && (
            <form action={markRead.bind(null, null)}>
              <SubmitButton variant="secondary" size="sm">
                Mark all as read
              </SubmitButton>
            </form>
          )
        }
      />

      {!notifications?.length ? (
        <EmptyState icon="bell" title="You're all caught up">
          We&apos;ll let you know here when something changes.
        </EmptyState>
      ) : (
        <ul className="rise glass rows rows-long overflow-hidden">
          {notifications.map((n) => (
            <li key={n.id} className="flex items-start gap-3 px-5 py-4">
              <span
                className={cn("mt-2 size-2.5 shrink-0 rounded-full", n.is_read ? "bg-transparent" : "bg-primary-light")}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className={cn("leading-relaxed", !n.is_read && "font-semibold")}>
                  {!n.is_read && <span className="sr-only">Unread: </span>}
                  {n.message}
                </p>
                <p className="mt-0.5 text-[13px] text-muted">{formatDateTime(n.created_at)}</p>
              </div>
              {!n.is_read && (
                <form action={markRead.bind(null, n.id)}>
                  <SubmitButton variant="ghost" size="sm" className="-mr-2 px-2">
                    Mark read
                  </SubmitButton>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
