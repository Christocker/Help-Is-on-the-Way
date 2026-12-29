import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Feedback";
import { getSession } from "@/lib/session";
import type { Instruction } from "@/lib/types";

export const metadata: Metadata = { title: "Instructions" };

const FALLBACK_INSTRUCTIONS = [
  {
    title: "Before Booking",
    content:
      "Please ensure you have completed your profile information before booking an appointment.",
  },
  {
    title: "How to Book",
    content:
      "1. Navigate to the Book a Session page.\n2. Select the category that best fits your needs.\n3. Choose a specific session.\n4. Review and submit your appointment request. No need to pick a date and time, because our team arranges the schedule for you.",
  },
  {
    title: "What Happens After You Submit",
    content:
      "Our team will receive your request and coordinate with our partner mental healthcare provider. Within 24-48 hours, we will email you a proposed schedule for you to confirm. You will also be notified of any updates to your appointment status.",
  },
  {
    title: "How Confirmation Works",
    content:
      "We will email you a proposed date and time for your appointment. Once you confirm the schedule, your appointment is locked in. Please check your email and notifications regularly for updates.",
  },
  {
    title: "Preparing for Your Appointment",
    content:
      "Make sure you have a quiet, private space ready for your session. For online appointments, test your internet connection and device beforehand. Have any relevant questions or concerns prepared to discuss with your provider.",
  },
  {
    title: "What to Do If You Need to Reschedule",
    content:
      "If you need to reschedule your appointment, please contact us as soon as possible. You can reach out through the platform or reply to your appointment notification.",
  },
  {
    title: "Important Reminders",
    content:
      "Please arrive on time for your scheduled appointment. Sessions have a set duration, and arriving late may reduce the time available for your session. If you cannot attend, please notify us in advance.",
  },
  {
    title: "Emergency / Crisis Support",
    content:
      "If you are experiencing a mental health emergency or are in crisis, please contact emergency services immediately by dialing 911 (Philippines: 911) or go to your nearest hospital emergency room. This platform is not a substitute for emergency care.",
  },
];

export default async function InstructionsPage() {
  const { supabase } = await getSession();
  const { data } = await supabase
    .from("instructions")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .returns<Instruction[]>();
  const items = data?.length ? data : FALLBACK_INSTRUCTIONS;

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Instructions" subtitle="How booking works, and how to prepare." />
      <div className="stagger space-y-4">
        {items.map((item) => (
          <section key={item.title} className="glass p-5 sm:p-6">
            <h2 className="text-lg font-bold">{item.title}</h2>
            <p className="mt-2 whitespace-pre-line leading-relaxed text-muted">{item.content}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
