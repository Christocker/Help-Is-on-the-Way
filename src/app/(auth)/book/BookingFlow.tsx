"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Button, buttonStyles } from "@/components/ui/Button";
import { CoverImage } from "@/components/ui/CoverImage";
import { EmptyState, Notice } from "@/components/ui/Feedback";
import { Textarea } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import type { Category, Event } from "@/lib/types";
import { formatDuration } from "@/lib/utils";
import { createBooking } from "./actions";

const STEPS = ["Category", "Session", "Review"];

// Only first-time intake and assessment is confirmed as free.
const FREE_CATEGORY = "initial-consultation-or-first-time-clients";

/**
 * The chosen category and session live in the address, so the browser's Back
 * button moves one step back and links can open a category directly.
 */
export function BookingFlow({ categories, events }: { categories: Category[]; events: Event[] }) {
  const params = useSearchParams();
  const category = categories.find((c) => c.slug === params.get("category"));
  const event = category && events.find((e) => e.category_id === category.id && e.slug === params.get("session"));
  const step = event ? 3 : category ? 2 : 1;

  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [isPending, startTransition] = useTransition();

  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef(step);
  const [direction, setDirection] = useState(1);
  useEffect(() => {
    if (previous.current === step) return;
    previous.current = step;
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  function go(next: { category?: string; session?: string }, dir: 1 | -1) {
    setDirection(dir);
    setError(null);
    const query = new URLSearchParams(next).toString();
    window.history.pushState(null, "", query ? `/book?${query}` : "/book");
  }

  function submit() {
    if (!event) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await createBooking({ eventId: event.id, notes });
        if (result.ok) {
          setDone(true);
          window.scrollTo(0, 0);
        } else setError(result.error);
      } catch {
        setError("We couldn't reach the server. Check your connection and try again.");
      }
    });
  }

  if (done) {
    return (
      <div className="glass rise mx-auto max-w-xl px-6 py-12 text-center">
        <span className="glass-icon pop !size-20" data-tone="green">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path className="draw" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
        </span>
        <h1 className="mt-5 text-2xl font-bold tracking-tight">Your request is in</h1>
        <p className="mx-auto mt-2 max-w-md leading-relaxed text-muted text-pretty">
          We&apos;ll coordinate with our partner provider and email you a proposed schedule within 24-48
          hours for you to confirm.
        </p>
        <div className="mt-7 mx-auto grid max-w-[300px] gap-3 sm:flex sm:max-w-none sm:flex-wrap sm:justify-center">
          <Link href="/appointments" className={buttonStyles({ size: "lg" })}>
            View My Appointments
          </Link>
          <Link href="/dashboard" className={buttonStyles({ size: "lg", variant: "secondary" })}>
            Done
          </Link>
        </div>
      </div>
    );
  }

  const categoryEvents = events.filter((e) => e.category_id === category?.id);
  const back = step === 3 ? { category: category!.slug } : {};
  const title = ["What do you need?", "Choose a session", "Review your request"][step - 1];

  return (
    <div>
      <div className="flex min-h-11 items-center justify-between gap-4">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => go(back, -1)}
            className="press -ml-2 flex min-h-11 items-center gap-1 pr-3 text-[17px] font-medium text-primary"
          >
            <Icon name="left" className="size-5" strokeWidth={2.4} />
            {STEPS[step - 2]}
          </button>
        ) : (
          <span />
        )}
        <Progress step={step} />
      </div>

      <div key={step} className="slide mt-3" style={{ "--dir": direction } as React.CSSProperties}>
        <h1 ref={heading} tabIndex={-1} className="text-[32px] font-bold leading-tight tracking-tight">
          {title}
        </h1>
        <p className="mb-6 mt-1 text-muted">
          {step === 1
            ? "Not sure? An initial consultation is a good place to start."
            : step === 2
              ? category!.name
              : "Check the details before you send it."}
        </p>

        {step === 1 &&
          (categories.length ? (
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {categories.map((c) => (
                <Choice
                  key={c.id}
                  image={c.image_url}
                  title={c.name}
                  text={c.description}
                  onClick={() => go({ category: c.slug }, 1)}
                />
              ))}
            </div>
          ) : (
            <EmptyState icon="tag" title="No categories available">
              Please check back later.
            </EmptyState>
          ))}

        {step === 2 &&
          (categoryEvents.length ? (
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {categoryEvents.map((e) => (
                <Choice
                  key={e.id}
                  image={e.image_url}
                  title={e.name}
                  text={e.description}
                  meta={e.duration ? formatDuration(e.duration) : undefined}
                  onClick={() => go({ category: category!.slug, session: e.slug }, 1)}
                />
              ))}
            </div>
          ) : (
            <EmptyState icon="ticket" title="No sessions available">
              There&apos;s nothing open in this category right now. Try another one.
            </EmptyState>
          ))}

        {step === 3 && event && (
          <div className="mx-auto max-w-2xl space-y-4">
            <dl className="glass rows">
              <ReviewRow label="Category">{category!.name}</ReviewRow>
              <ReviewRow label="Session">{event.name}</ReviewRow>
              {event.duration ? <ReviewRow label="Duration">{formatDuration(event.duration)}</ReviewRow> : null}
              <ReviewRow label="Schedule">We&apos;ll arrange it and email you within 24-48 hours</ReviewRow>
              <ReviewRow label="Cost">
                {category!.slug === FREE_CATEGORY ? "Free" : "Ask our team"}
              </ReviewRow>
            </dl>
            <div className="glass p-5">
              <Textarea
                id="notes"
                label={
                  <>
                    Anything we should know? <span className="font-normal text-muted">(optional)</span>
                  </>
                }
                rows={3}
                maxLength={2000}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Times that work for you, or what you'd like to talk about"
                hint="Only our team and your provider will see this."
              />
            </div>
            {error && <Notice type="error">{error}</Notice>}
            <Button size="lg" className="w-full" onClick={submit} isLoading={isPending}>
              Confirm Booking
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function Progress({ step }: { step: number }) {
  return (
    <ol className="flex items-center gap-1.5" aria-label={`Step ${step} of 3: ${STEPS[step - 1]}`}>
      {STEPS.map((label, i) => (
        <li key={label} className="h-1.5 w-9 overflow-hidden rounded-full bg-primary/15">
          <span
            className="block h-full origin-left rounded-full bg-primary transition-transform duration-500 ease-ios"
            style={{ transform: `scaleX(${i < step ? 1 : 0})` }}
          />
        </li>
      ))}
    </ol>
  );
}

function ReviewRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-6 px-5 py-3.5">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-semibold text-pretty">{children}</dd>
    </div>
  );
}

/** Compact row on phones, photo card on larger screens. */
function Choice({
  image,
  title,
  text,
  meta,
  onClick,
}: {
  image: string | null;
  title: string;
  text: string;
  meta?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="glass press-card flex w-full gap-4 overflow-hidden p-3 text-left sm:flex-col sm:gap-0 sm:p-0"
    >
      <span className="relative size-[84px] shrink-0 overflow-hidden rounded-2xl max-sm:[&_img]:object-right sm:aspect-[16/10] sm:size-auto sm:w-full sm:rounded-none">
        <CoverImage src={image} sizes="(min-width: 1024px) 330px, (min-width: 640px) 45vw, 84px" />
      </span>
      <span className="min-w-0 flex-1 self-center sm:self-auto sm:p-5">
        <span className="block font-bold leading-snug sm:text-lg">{title}</span>
        {meta && (
          <span className="mt-1 flex items-center gap-1 text-sm font-semibold text-primary">
            <Icon name="clock" className="size-4" />
            {meta}
          </span>
        )}
        <span className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted sm:line-clamp-4 sm:text-[15px]">
          {text}
        </span>
      </span>
      <Icon name="right" className="size-4 shrink-0 self-center text-muted-light sm:hidden" strokeWidth={2.4} />
    </button>
  );
}
