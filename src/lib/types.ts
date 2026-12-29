export type UserRole = "client" | "admin";

export type AppointmentStatus =
  | "pending"
  | "submitted"
  | "under_review"
  | "confirmed"
  | "rescheduled"
  | "cancelled"
  | "completed";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  contact_number: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface Event {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string;
  duration: number | null;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Appointment {
  id: string;
  client_id: string;
  category_id: string;
  event_id: string;
  requested_date: string | null;
  requested_time: string | null;
  status: AppointmentStatus;
  client_notes: string | null;
  admin_notes: string | null;
  argao_reference: string | null;
  created_at: string;
  updated_at: string;
}

export interface AppointmentWithDetails extends Appointment {
  profiles: Pick<Profile, "full_name" | "email" | "contact_number"> | null;
  categories: Pick<Category, "name"> | null;
  events: Pick<Event, "name"> | null;
}

export interface Availability {
  id: string;
  date: string;
  time_slot: string;
  is_available: boolean;
  max_bookings: number;
  current_bookings: number;
  created_at: string;
}

export interface Instruction {
  id: string;
  title: string;
  content: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface Notification {
  id: string;
  client_id: string;
  appointment_id: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  pending: "Pending",
  submitted: "Submitted",
  under_review: "Under Review",
  confirmed: "Confirmed",
  rescheduled: "Rescheduled",
  cancelled: "Cancelled",
  completed: "Completed",
};

export const STATUS_DESCRIPTIONS: Record<AppointmentStatus, string> = {
  pending:
    "Your appointment request is being prepared. Please complete the booking process.",
  submitted:
    "Your appointment request has been received. Our team is arranging your schedule with our partner mental healthcare provider.",
  under_review:
    "Our team is reviewing your appointment request and coordinating with our partner provider.",
  confirmed:
    "Your appointment has been confirmed. Please review the details and prepare for your session.",
  rescheduled:
    "Your requested schedule was unavailable. Please review the updated schedule.",
  cancelled: "This appointment has been cancelled.",
  completed: "This appointment has been completed.",
};

export const STATUS_VARIANTS: Record<
  AppointmentStatus,
  "default" | "success" | "warning" | "error" | "info"
> = {
  pending: "warning",
  submitted: "info",
  under_review: "info",
  confirmed: "success",
  rescheduled: "warning",
  cancelled: "error",
  completed: "default",
};

/** Requests staff still need to act on. */
export const OPEN_STATUSES: AppointmentStatus[] = ["pending", "submitted", "under_review"];

/** What clients may see of an appointment. Staff-only fields are left out. */
export const CLIENT_APPOINTMENT_COLUMNS =
  "id, status, requested_date, requested_time, created_at, categories(name), events(name)";

export type ClientAppointment = Pick<
  Appointment,
  "id" | "status" | "requested_date" | "requested_time" | "created_at"
> & { categories: Pick<Category, "name"> | null; events: Pick<Event, "name"> | null };

/** Everything staff see, including who asked. */
export const ADMIN_APPOINTMENT_COLUMNS =
  "*, profiles!appointments_client_id_fkey(full_name, email, contact_number), categories!appointments_category_id_fkey(name), events!appointments_event_id_fkey(name)";
