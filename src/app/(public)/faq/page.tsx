import type { Metadata } from "next";
import { CallToAction, PublicHero } from "@/components/layout/PublicHero";
import { Accordion } from "@/components/ui/Accordion";
import { GlassIcon } from "@/components/ui/Icon";
import { FACEBOOK_URL, SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers to common questions about Project Kandili: who it's for, what it costs, how booking works, and our partnership with Argao Psych.",
};

const generalFaqs = [
  {
    question: "Is this really free?",
    answer:
      "Yes. You do not pay for mental healthcare services through Project Kandili. Our platform is designed to provide free access to mental healthcare for those who need it, in coordination with our partner provider Argao Psych.",
  },
  {
    question: "Who provides the mental health services?",
    answer:
      "We coordinate with Argao Psych, our partner mental healthcare provider. They are staffed by licensed mental health professionals including psychologists and counselors. Project Kandili coordinates the scheduling and logistics; Argao Psych provides the actual care.",
  },
  {
    question: "Who is eligible for services?",
    answer:
      "Project Kandili is for young people aged 15 to 30, in school or out of school, in Bagong Silang. We give priority to marginalized youth, LGBTQIA+ individuals, and vulnerable sectors in urban poor communities. There are no financial requirements, because the services are free to all users of the platform. If you need mental healthcare, you are eligible.",
  },
  {
    question: "What types of services are available?",
    answer:
      "Through our partnership with Argao Psych, we offer a range of mental healthcare services including initial consultations, individual counseling, psychological assessments, and other mental health support. We also run Community Kandili Sessions: peer-led support circles and ugnayan group sessions. When you create an account, you can browse available categories and events to find the right fit for your needs.",
  },
];

const supportFaqs = [
  {
    question: "How long until I hear back after booking?",
    answer:
      "Within 24-48 hours of submitting your request, our team will email you a proposed schedule for your appointment. Once you confirm the date and time, your appointment is locked in.",
  },
  {
    question: "Can I reschedule my appointment?",
    answer:
      "Yes, you can request to reschedule your appointment. Contact us through the platform or email us at skbarangay176c@gmail.com, and our team will work with you and the provider to find a new time that works for everyone.",
  },
  {
    question: "Is my information safe?",
    answer:
      "Yes, we take privacy and confidentiality very seriously. Your personal and health-related information is handled with the utmost care and is only shared with your provider as necessary for your care. We comply with applicable data protection and privacy regulations.",
  },
];

export default function FAQ() {
  return (
    <>
      <PublicHero
        eyebrow="FAQ"
        title="Questions, answered"
        subtitle="If you don't find what you're looking for, our team is happy to help."
      />
      <section className="container-page">
        <div className="mx-auto max-w-3xl space-y-10">
          <div>
            <h2 className="mb-4 px-1 text-2xl font-bold tracking-tight">About our services</h2>
            <Accordion items={generalFaqs} />
          </div>
          <div>
            <h2 className="mb-4 px-1 text-2xl font-bold tracking-tight">Booking and privacy</h2>
            <Accordion items={supportFaqs} />
          </div>
          <div className="glass flex items-start gap-4 p-6">
            <GlassIcon name="warning" tone="red" />
            <div className="min-w-0">
              <h2 className="text-lg font-bold">In a mental health crisis?</h2>
              <p className="mt-1.5 leading-relaxed text-muted">
                Project Kandili is <strong className="text-foreground">not</strong> an emergency or crisis
                service. If you or someone you know is in immediate danger or experiencing a mental health
                crisis, call <a href="tel:911" className="font-semibold text-primary">911</a> or go to your
                nearest emergency room right away.
              </p>
              <p className="mt-3 text-[15px]">
                Reach us at{" "}
                <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-primary">
                  {SUPPORT_EMAIL}
                </a>{" "}
                or{" "}
                <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary">
                  facebook.com/SKCouncil176C
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>
      <CallToAction title="Still have a question?">
        Send us a message, or book a session and we&apos;ll talk you through it.
      </CallToAction>
    </>
  );
}
