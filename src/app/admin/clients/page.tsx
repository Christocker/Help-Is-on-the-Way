import type { Metadata } from "next";
import Form from "next/form";
import { Avatar } from "@/components/admin/AppointmentRow";
import { EmptyState, PageHeader } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { getSession } from "@/lib/session";
import type { Profile } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Clients" };

const LIMIT = 200;

export default async function AdminClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  const { search = "" } = await searchParams;
  // Characters with a meaning in the filter syntax can't be in a name or email
  // search, so drop them.
  const term = String(search).replace(/[,()"\\%*]/g, " ").trim();

  const { supabase } = await getSession();
  let query = supabase.from("profiles").select("*", { count: "exact" }).eq("role", "client");
  if (term) query = query.or(`full_name.ilike."%${term}%",email.ilike."%${term}%"`);
  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .limit(LIMIT)
    .returns<Profile[]>();
  if (error) throw new Error(error.message);

  const total = count ?? 0;
  return (
    <div className="space-y-6">
      <PageHeader
        title="Clients"
        subtitle={
          total > LIMIT ? `Newest ${LIMIT} of ${total}. Search to find others.` : `${total} client${total !== 1 ? "s" : ""}`
        }
      />
      <Form action="/admin/clients" className="flex max-w-lg gap-2">
        <Input
          id="search"
          name="search"
          type="search"
          aria-label="Search by name or email"
          placeholder="Search by name or email"
          defaultValue={term}
        />
        <SubmitButton variant="secondary" className="min-h-12">
          Search
        </SubmitButton>
      </Form>

      {!data?.length ? (
        <EmptyState icon="users" title={term ? "No matching clients" : "No clients yet"}>
          {term ? "Try a different name or email." : "People show up here when they create an account."}
        </EmptyState>
      ) : (
        <ul className="rise glass rows rows-long overflow-hidden">
          {data.map((client) => (
            <li key={client.id} className="flex items-center gap-3.5 px-4 py-3.5 sm:px-5">
              <Avatar name={client.full_name} />
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 font-semibold leading-snug">{client.full_name}</p>
                <a href={`mailto:${client.email}`} className="block py-2 text-sm text-primary [overflow-wrap:anywhere]">
                  {client.email}
                </a>
                <p className="text-[13px] text-muted">
                  {client.contact_number ? (
                    <a href={`tel:${client.contact_number}`} className="block py-2 text-primary">{client.contact_number}</a>
                  ) : (
                    "No contact number"
                  )}
                </p>
              </div>
              <span className="shrink-0 text-right text-[13px] text-muted">
                Joined
                <br />
                {formatDate(client.created_at, { month: "short", day: "numeric", year: "numeric" })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
