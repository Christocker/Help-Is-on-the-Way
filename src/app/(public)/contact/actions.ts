"use server";

import { sendMail } from "@/lib/email";

const CONTACT_INBOX = "skbarangay176c@gmail.com";

const MAX_NAME = 100;
const MAX_EMAIL = 254;
const MAX_MESSAGE = 5000;
const EMAIL_PATTERN = /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\]+$/;

export interface ContactFormState {
  status: "idle" | "success" | "error";
  message: string;
  values: { name: string; email: string; message: string };
}

const EMPTY_VALUES = { name: "", email: "", message: "" };

function readField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendContactMessage(
  _prevState: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  const success: ContactFormState = {
    status: "success",
    message:
      "Your message has been sent. Our team will get back to you within 1-3 business days.",
    values: EMPTY_VALUES,
  };

  // Hidden field that people never see. Bots tend to fill it in, so pretend
  // the message went through without sending anything.
  if (readField(formData, "hp_field")) return success;

  const values = {
    // Collapse whitespace so the name is safe to use in the subject line.
    name: readField(formData, "name").replace(/\s+/g, " "),
    email: readField(formData, "email"),
    message: readField(formData, "message"),
  };
  const fail = (message: string): ContactFormState => ({
    status: "error",
    message,
    values,
  });

  if (!values.name || !values.email || !values.message) {
    return fail("Please fill in your name, email address, and message.");
  }
  if (values.email.length > MAX_EMAIL || !EMAIL_PATTERN.test(values.email)) {
    return fail("Please enter a valid email address.");
  }
  if (values.name.length > MAX_NAME || values.message.length > MAX_MESSAGE) {
    return fail(
      `Please keep your name under ${MAX_NAME} characters and your message under ${MAX_MESSAGE} characters.`
    );
  }

  const result = await sendMail({
    to: CONTACT_INBOX,
    replyTo: values.email,
    subject: `Website message from ${values.name}`,
    text: `Name: ${values.name}\nEmail: ${values.email}\n\n${values.message}`,
    html: `<p><strong>Name:</strong> ${escapeHtml(values.name)}<br><strong>Email:</strong> ${escapeHtml(values.email)}</p><p style="white-space:pre-wrap;">${escapeHtml(values.message)}</p>`,
  });

  if (!result.ok) {
    return fail(
      `We couldn't send your message. Please email us directly at ${CONTACT_INBOX}.`
    );
  }
  return success;
}
