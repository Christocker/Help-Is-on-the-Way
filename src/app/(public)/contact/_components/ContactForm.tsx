"use client";

import { useActionState } from "react";
import { sendContactMessage, type ContactFormState } from "../actions";

const INITIAL_STATE: ContactFormState = {
  status: "idle",
  message: "",
  values: { name: "", email: "", message: "" },
};

export function ContactForm() {
  const [state, formAction, isPending] = useActionState(
    sendContactMessage,
    INITIAL_STATE
  );

  if (state.status === "success") {
    return (
      <p
        role="status"
        className="mt-8 rounded-lg border border-accent/30 bg-accent-50 px-4 py-3 text-sm text-accent"
      >
        {state.message}
      </p>
    );
  }

  return (
    <form action={formAction} className="mt-8 space-y-6">
      <div>
        <label
          htmlFor="name"
          className="block text-sm font-medium text-foreground"
        >
          Full Name
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          maxLength={100}
          defaultValue={state.values.name}
          autoComplete="name"
          className="mt-1.5 block w-full rounded-lg border border-border bg-white px-4 py-2.5 text-sm text-foreground placeholder:text-muted-light focus:border-primary-light focus:ring-1 focus:ring-primary-light outline-none transition-colors"
          placeholder="Your full name"
        />
      </div>

      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-foreground"
        >
          Email Address
        </label>
        <input
          type="email"
          id="email"
          name="email"
          required
          maxLength={254}
          defaultValue={state.values.email}
          autoComplete="email"
          className="mt-1.5 block w-full rounded-lg border border-border bg-white px-4 py-2.5 text-sm text-foreground placeholder:text-muted-light focus:border-primary-light focus:ring-1 focus:ring-primary-light outline-none transition-colors"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label
          htmlFor="message"
          className="block text-sm font-medium text-foreground"
        >
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          maxLength={5000}
          defaultValue={state.values.message}
          rows={5}
          className="mt-1.5 block w-full resize-y rounded-lg border border-border bg-white px-4 py-2.5 text-sm text-foreground placeholder:text-muted-light focus:border-primary-light focus:ring-1 focus:ring-primary-light outline-none transition-colors"
          placeholder="How can we help you?"
        />
      </div>

      {/* Spam trap: hidden from people, often filled in by bots. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="hp_field">Leave this empty</label>
        <input type="text" id="hp_field" name="hp_field" tabIndex={-1} autoComplete="off" />
      </div>

      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-destructive-light px-4 py-3 text-sm text-destructive"
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "Sending..." : "Send Message"}
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
        </svg>
      </button>
    </form>
  );
}
