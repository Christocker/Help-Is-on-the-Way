import type { IconName, Tone } from "@/components/ui/Icon";

export interface ContentItem {
  title: string;
  description: string;
  icon: IconName;
  tone?: Tone;
}

export const CORE_SERVICES: ContentItem[] = [
  {
    title: "Initial Consultation",
    description:
      "New here? Start with a free intake and preliminary assessment with Argao Psych. It gives you a clear, comforting first step and helps us understand what you need.",
    icon: "heart",
  },
  {
    title: "Psychotherapy & Counseling",
    description:
      "Confidential one-on-one support with licensed professionals from Argao Psych, focused on healing, coping skills and personal growth.",
    icon: "chat",
    tone: "blue",
  },
  {
    title: "Community Kandili Sessions",
    description:
      "Peer-led support circles and ugnayan group sessions with trained youth leaders. A safe, judgment-free space to share and look out for one another.",
    icon: "users",
    tone: "green",
  },
];

export const STEPS: ContentItem[] = [
  {
    title: "Create your account",
    description: "Sign up with your basic information and confirm your email address.",
    icon: "user",
  },
  {
    title: "Choose a category",
    description: "Pick the type of support you're looking for. If you're unsure, start with an initial consultation.",
    icon: "tag",
  },
  {
    title: "Select a session",
    description: "See the sessions in that category, with details about what to expect in each one.",
    icon: "calendar",
  },
  {
    title: "Review and submit",
    description: "Check your request and send it. You don't need to pick a date, because our team arranges the schedule for you.",
    icon: "send",
  },
  {
    title: "Receive your schedule",
    description: "Within 24-48 hours, we'll email you a proposed schedule. Once you confirm it, your appointment is locked in.",
    icon: "mail",
  },
  {
    title: "Attend your session",
    description: "Show up as you are, at the time we agreed on. We'll be with you from there.",
    icon: "heart",
  },
];
