"use client";

import { useActionState } from "react";
import { Notice } from "@/components/ui/Feedback";
import { Input, Textarea } from "@/components/ui/Field";
import { GlassIcon } from "@/components/ui/Icon";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { sendContactMessage, type ContactFormState } from "../actions";

const INITIAL_STATE: ContactFormState = {
  status: "idle",
  message: "",
  values: { name: "", email: "", message: "" },
};

export function ContactForm() {
  const [state, formAction] = useActionState(sendContactMessage, INITIAL_STATE);

  if (state.status === "success") {
    return (
      <div role="status" className="py-8 text-center">
        <GlassIcon name="check" tone="green" className="pop !size-16" />
        <p className="mx-auto mt-4 max-w-sm font-medium">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <Input
        id="name"
        name="name"
        label="Full Name"
        required
        maxLength={100}
        defaultValue={state.values.name}
        autoComplete="name"
        placeholder="Your full name"
      />
      <Input
        id="email"
        name="email"
        type="email"
        label="Email Address"
        required
        maxLength={254}
        defaultValue={state.values.email}
        autoComplete="email"
        placeholder="you@example.com"
      />
      <Textarea
        id="message"
        name="message"
        label="Message"
        required
        maxLength={5000}
        defaultValue={state.values.message}
        rows={5}
        placeholder="How can we help you?"
      />
      {/* Spam trap: hidden from people, often filled in by bots. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="hp_field">Leave this empty</label>
        <input type="text" id="hp_field" name="hp_field" tabIndex={-1} autoComplete="off" />
      </div>
      {state.status === "error" && <Notice type="error">{state.message}</Notice>}
      <SubmitButton size="lg" className="w-full">
        Send Message
      </SubmitButton>
    </form>
  );
}
