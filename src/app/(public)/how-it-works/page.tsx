import type { Metadata } from "next";
import { CallToAction, PublicHero } from "@/components/layout/PublicHero";
import { GlassIcon } from "@/components/ui/Icon";
import { STEPS } from "@/lib/content";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "How to book a session with Project Kandili, from creating your account to attending your appointment.",
};

export default function HowItWorks() {
  return (
    <>
      <PublicHero
        eyebrow="Step by step"
        title="How it works"
        subtitle="Asking for help should be the easy part. Here is what happens from sign-up to your first session."
      />
      <section className="container-page">
        <ol className="mx-auto max-w-2xl">
          {STEPS.map((step, i) => (
            <li key={step.title} className="reveal relative flex gap-5 pb-5 last:pb-0">
              {i < STEPS.length - 1 && (
                <span aria-hidden="true" className="absolute bottom-0 left-[27px] top-16 w-0.5 rounded-full bg-primary/15" />
              )}
              <GlassIcon name={step.icon} className="!size-14" />
              <div className="glass flex-1 p-5">
                <h2 className="text-xl font-bold tracking-tight">
                  {i + 1}. {step.title}
                </h2>
                <p className="mt-1 leading-relaxed text-muted text-pretty">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <CallToAction title="Ready to begin?" secondary={{ href: "/faq", label: "Read the FAQ" }}>
        Create your account and send your first request. We&apos;ll arrange the rest.
      </CallToAction>
    </>
  );
}
