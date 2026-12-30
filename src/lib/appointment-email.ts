import { escapeHtml } from "@/lib/email";
import { SITE_NAME, SITE_TAGLINE, siteUrl } from "@/lib/site";
import { STATUS_DESCRIPTIONS, STATUS_LABELS, type AppointmentWithDetails } from "@/lib/types";
import { formatDate, formatTime } from "@/lib/utils";

/** Status update email. Tables and inline styles, because mail apps need them. */
export function appointmentEmail(appointment: AppointmentWithDetails): string {
  const rows: [string, string][] = [
    ["Session", appointment.events?.name ?? "Appointment"],
    ["Category", appointment.categories?.name ?? "Mental health service"],
    [
      "Date",
      appointment.requested_date
        ? formatDate(appointment.requested_date, { weekday: "long", year: "numeric", month: "long", day: "numeric" })
        : "To be arranged",
    ],
  ];
  if (appointment.requested_time) rows.push(["Time", formatTime(appointment.requested_time)]);

  const firstName = appointment.profiles?.full_name?.split(" ")[0] || "there";

  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Arial,sans-serif;background:#f3effc;padding:28px 16px;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:24px;overflow:hidden;">
      <div style="background:#5b27a8;padding:26px 32px;">
        <h1 style="margin:0;color:#ffffff;font-size:21px;">${SITE_NAME}</h1>
        <p style="margin:4px 0 0;color:#e2d3ff;font-size:14px;">${SITE_TAGLINE}</p>
      </div>
      <div style="padding:32px;color:#1d1830;font-size:16px;line-height:1.6;">
        <p style="margin:0 0 14px;">Hi <strong>${escapeHtml(firstName)}</strong>,</p>
        <p style="margin:0 0 18px;">Your appointment is now <strong>${STATUS_LABELS[appointment.status]}</strong>. ${STATUS_DESCRIPTIONS[appointment.status]}</p>
        <table style="width:100%;border-collapse:collapse;margin:0 0 22px;font-size:15px;">${rows
          .map(
            ([label, value]) => `
          <tr>
            <td style="padding:10px 0;color:#5f5873;border-bottom:1px solid #ece6f8;">${label}</td>
            <td style="padding:10px 0;text-align:right;font-weight:600;border-bottom:1px solid #ece6f8;">${escapeHtml(value)}</td>
          </tr>`
          )
          .join("")}
        </table>
        <a href="${siteUrl()}/appointments" style="display:inline-block;background:#5b27a8;color:#ffffff;text-decoration:none;padding:13px 26px;border-radius:999px;font-weight:600;">View My Appointments</a>
        <p style="margin:26px 0 0;color:#5f5873;font-size:13px;">
          If you have any questions, reply to this email. If you are in crisis, please call 911 or go to your nearest emergency room.
        </p>
      </div>
    </div>
  </div>`;
}

export const adminAppointmentsUrl = () => `${siteUrl()}/admin/appointments`;

/**
 * Tells staff that a request is waiting. It names no client, session or note,
 * so nothing private sits in the inbox.
 */
export function newBookingEmail(): string {
  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Arial,sans-serif;background:#f3effc;padding:28px 16px;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:24px;padding:32px;color:#1d1830;font-size:16px;line-height:1.6;">
      <h1 style="margin:0 0 12px;color:#5b27a8;font-size:21px;">New booking request</h1>
      <p style="margin:0 0 22px;">Someone has requested a session. Please send them a proposed schedule within 24-48 hours.</p>
      <a href="${adminAppointmentsUrl()}" style="display:inline-block;background:#5b27a8;color:#ffffff;text-decoration:none;padding:13px 26px;border-radius:999px;font-weight:600;">Open Appointments</a>
      <p style="margin:26px 0 0;color:#5f5873;font-size:13px;">Client details are left out of this email to protect their privacy.</p>
    </div>
  </div>`;
}
