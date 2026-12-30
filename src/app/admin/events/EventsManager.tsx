"use client";

import Link from "next/link";
import { useState } from "react";
import { ActiveSwitch } from "@/components/admin/ActiveSwitch";
import { ItemSheet } from "@/components/admin/ItemSheet";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonStyles } from "@/components/ui/Button";
import { CoverImage } from "@/components/ui/CoverImage";
import { EmptyState, Notice, PageHeader, type Message } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";
import type { Category, Event } from "@/lib/types";
import { formatDuration } from "@/lib/utils";

export function EventsManager({ categories, events }: { categories: Category[]; events: Event[] }) {
  const [message, setMessage] = useState<Message | null>(null);
  const [editing, setEditing] = useState<{ item: Event | null; categoryId?: string } | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Events"
        subtitle={`${events.length} session${events.length !== 1 ? "s" : ""} clients can book.`}
        action={
          categories.length > 0 && (
            <Button onClick={() => setEditing({ item: null })}>
              <Icon name="plus" className="size-[18px]" strokeWidth={2.4} />
              Add Event
            </Button>
          )
        }
      />
      {message && <Notice type={message.type}>{message.text}</Notice>}

      {categories.length === 0 && (
        <EmptyState
          icon="ticket"
          title="Add a category first"
          action={
            <Link href="/admin/categories" className={buttonStyles()}>
              Go to Categories
            </Link>
          }
        >
          Every event belongs to a category.
        </EmptyState>
      )}

      {categories.map((category) => {
        const inCategory = events.filter((e) => e.category_id === category.id);
        return (
          <section key={category.id}>
            <div className="mb-2.5 flex items-center gap-2 px-1">
              <h2 className="min-w-0 text-lg font-bold leading-snug tracking-tight">{category.name}</h2>
              {!category.is_active && <Badge>Hidden</Badge>}
              <button
                type="button"
                onClick={() => setEditing({ item: null, categoryId: category.id })}
                aria-label={`Add an event to ${category.name}`}
                className="press -my-2 ml-auto flex size-11 shrink-0 items-center justify-center text-primary"
              >
                <Icon name="plus" strokeWidth={2.4} />
              </button>
            </div>
            <ul className="glass rows rows-long overflow-hidden">
              {inCategory.length === 0 && <li className="px-5 py-5 text-[15px] text-muted">No events yet</li>}
              {inCategory.map((event) => (
                <li key={event.id} className="flex items-center gap-3 pr-4 sm:pr-5">
                  <button
                    type="button"
                    onClick={() => setEditing({ item: event })}
                    className="press-row flex min-w-0 flex-1 items-center gap-4 py-3.5 pl-4 text-left sm:pl-5"
                  >
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-2xl [&_img]:object-right">
                      <CoverImage src={event.image_url} sizes="56px" icon="ticket" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-3 font-semibold leading-snug">{event.name}</span>
                      <span className="text-sm text-muted">
                        {event.duration ? formatDuration(event.duration) : "No set duration"}
                      </span>
                    </span>
                  </button>
                  <ActiveSwitch table="events" item={event} onError={(text) => setMessage({ type: "error", text })} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {editing && (
        <ItemSheet
          table="events"
          item={editing.item}
          categories={categories}
          defaultCategoryId={editing.categoryId}
          onDone={(text) => setMessage({ type: "success", text })}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
