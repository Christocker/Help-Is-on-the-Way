"use client";

import { useOptimistic, useState, useTransition } from "react";
import { ActiveSwitch } from "@/components/admin/ActiveSwitch";
import { ItemSheet } from "@/components/admin/ItemSheet";
import { Button } from "@/components/ui/Button";
import { CoverImage } from "@/components/ui/CoverImage";
import { EmptyState, Notice, PageHeader, type Message } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";
import type { Category } from "@/lib/types";
import { moveCategory } from "../actions";

export function CategoriesManager({ categories }: { categories: Category[] }) {
  const [message, setMessage] = useState<Message | null>(null);
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [isMoving, startMoving] = useTransition();
  const [list, moveInList] = useOptimistic(categories, (current, move: { index: number; by: -1 | 1 }) => {
    const next = [...current];
    [next[move.index], next[move.index + move.by]] = [next[move.index + move.by], next[move.index]];
    return next;
  });

  const move = (index: number, by: -1 | 1) =>
    startMoving(async () => {
      moveInList({ index, by });
      try {
        const result = await moveCategory(list[index].id, by);
        if (!result.ok) setMessage({ type: "error", text: result.error });
      } catch {
        setMessage({ type: "error", text: "Could not reach the server. Please try again." });
      }
    });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        subtitle="Shown to clients in this order."
        action={
          <Button onClick={() => setEditing("new")}>
            <Icon name="plus" className="size-[18px]" strokeWidth={2.4} />
            Add Category
          </Button>
        }
      />
      {message && <Notice type={message.type}>{message.text}</Notice>}

      {list.length === 0 ? (
        <EmptyState icon="tag" title="No categories yet">
          Add the first one, then add events to it.
        </EmptyState>
      ) : (
        <ul className="rise glass rows overflow-hidden">
          {list.map((category, i) => (
            <li key={category.id} className="flex items-center gap-1 pr-4 sm:gap-2 sm:pr-5">
              <button
                type="button"
                onClick={() => setEditing(category)}
                className="press-row flex min-w-0 flex-1 items-center gap-4 py-3.5 pl-4 text-left sm:pl-5"
              >
                <span className="relative size-14 shrink-0 overflow-hidden rounded-2xl [&_img]:object-right">
                  <CoverImage src={category.image_url} sizes="56px" icon="tag" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-3 font-semibold leading-snug">{category.name}</span>
                  <span className="hidden text-sm text-muted sm:line-clamp-1">{category.description}</span>
                </span>
              </button>
              <span className="flex shrink-0 flex-col">
                {([-1, 1] as const).map((by) => (
                  <button
                    key={by}
                    type="button"
                    onClick={() => move(i, by)}
                    disabled={isMoving || (by < 0 ? i === 0 : i === list.length - 1)}
                    aria-label={`Move ${category.name} ${by < 0 ? "up" : "down"}`}
                    className="press flex h-10 w-11 items-center justify-center text-muted disabled:opacity-25"
                  >
                    <Icon name={by < 0 ? "up" : "down"} className="size-4" strokeWidth={2.4} />
                  </button>
                ))}
              </span>
              <ActiveSwitch
                table="categories"
                item={category}
                onError={(text) => setMessage({ type: "error", text })}
              />
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <ItemSheet
          table="categories"
          item={editing === "new" ? null : editing}
          onDone={(text) => setMessage({ type: "success", text })}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
