import nodemailer from "nodemailer";

// Email configuration from environment variables.
// Gmail app password SMTP (also used for sign-up and password emails):
//   SMTP_HOST=smtp.gmail.com
//   SMTP_PORT=465
//   SMTP_USER=<your gmail>
//   SMTP_PASS=<app password>
//   EMAIL_FROM="Project Kandili <skbarangay176c@gmail.com>"

function transporter() {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = parseInt(process.env.SMTP_PORT || "465", 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    // Fail within seconds when the mail server can't be reached.
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
}

interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}

export async function sendMail({ to, subject, html, text, replyTo }: SendMailOptions) {
  const transport = transporter();
  if (!transport) {
    console.error(
      "Email not configured: SMTP_USER / SMTP_PASS env vars are missing."
    );
    return { ok: false as const, error: "Email service is not configured." };
  }

  const from =
    process.env.EMAIL_FROM || "Project Kandili <skbarangay176c@gmail.com>";

  try {
    const info = await transport.sendMail({ from, to, subject, html, text, replyTo });
    return { ok: true as const, id: info.messageId };
  } catch (err) {
    console.error("Failed to send email:", err);
    return {
      ok: false as const,
      error: err instanceof Error ? err.message : "Failed to send email",
    };
  }
}

/** Makes user-provided text safe to place inside HTML. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Plain-text fallback generator for accessibility/spam filters.
export function textFromHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}
