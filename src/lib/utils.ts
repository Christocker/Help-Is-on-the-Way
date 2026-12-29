import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// The barangay's clock, whatever timezone the server or device uses.
export const TIME_ZONE = "Asia/Manila";

export function formatDate(value: string, options?: Intl.DateTimeFormatOptions): string {
  return new Date(value).toLocaleDateString("en-US", {
    ...(options ?? { year: "numeric", month: "long", day: "numeric" }),
    timeZone: TIME_ZONE,
  });
}

/** Date and time of a timestamp, e.g. "December 29, 2026 at 3:05 PM". */
export function formatDateTime(value: string): string {
  const time = new Date(value).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: TIME_ZONE,
  });
  return `${formatDate(value)} at ${time}`;
}

/** Today's date in Manila as YYYY-MM-DD. */
export function todayInManila(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
}

export function formatTime(timeString: string): string {
  const [hours, minutes] = timeString.split(":");
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes} ${ampm}`;
}

/** "1h 30m" style label for a length in minutes. */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours}h`, rest && `${rest}m`].filter(Boolean).join(" ");
}

/** Schedule of an appointment, or a placeholder while staff arrange it. */
export function formatSchedule(date: string | null, time: string | null): string {
  if (!date) return "To be arranged";
  return time ? `${formatDate(date)} at ${formatTime(time)}` : formatDate(date);
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((n) => n[0] ?? "")
    .join("")
    .toUpperCase()
    .substring(0, 2);
}

// Normalizes common Philippine phone formats to a consistent +63 form.
// Accepts: 09171234567, 9171234567, +639171234567, +63 917 123 4567, etc.
export function normalizePhoneNumber(input: string): string {
  if (!input) return "";
  const digits = input.replace(/\D/g, "");
  if (digits.length === 10 && digits.startsWith("9")) {
    return `+63${digits}`;
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return `+63${digits.slice(1)}`;
  }
  if (digits.length === 12 && digits.startsWith("63")) {
    return `+63${digits.slice(2)}`;
  }
  if (digits.length === 13 && digits.startsWith("63")) {
    return `+63${digits.slice(2)}`;
  }
  return input.trim();
}

export function isValidPhilippineMobile(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return (
    (digits.length === 10 && digits.startsWith("9")) ||
    (digits.length === 11 && digits.startsWith("0")) ||
    (digits.length === 12 && digits.startsWith("63")) ||
    (digits.length === 13 && digits.startsWith("63"))
  );
}

// Uppercases an entire name (ALL CAPS), preserving single spaces between words.
// Does NOT trim: while typing, the trailing space after a word is preserved.
// e.g. "chris bern dela salle " -> "CHRIS BERN DELA SALLE "
export function uppercaseName(input: string): string {
  return input.replace(/ +/g, " ").toUpperCase();
}
