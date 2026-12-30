import type { Metadata } from "next";
import { CallToAction, PublicHero, SectionHeading } from "@/components/layout/PublicHero";
import { FeatureCard } from "@/components/ui/FeatureCard";
import { GlassIcon, Icon } from "@/components/ui/Icon";

export const metadata: Metadata = {
  title: "Resources",
  description:
    "Mental health resources, crisis hotlines, and self-help tools from Project Kandili and trusted organizations.",
};

const hotlines = [
  {
    name: "NCMH Crisis Hotline",
    phone1: "skbarangay176c@gmail.com",
    phone1Href: "mailto:skbarangay176c@gmail.com",
    phone2: "https://www.facebook.com/SKCouncil176C",
    phone2Href: "https://www.facebook.com/SKCouncil176C",
    description: "National Center for Mental Health 24/7 crisis support hotline.",
    icon: "phone" as const,
  },
  {
    name: "Emergency Services",
    phone1: "911",
    phone1Href: "tel:911",
    phone2: "",
    phone2Href: "",
    description:
      "For immediate danger or life-threatening emergencies, call 911 or go to the nearest hospital emergency room.",
    icon: "warning" as const,
  },
];

const organizations = [
  {
    name: "National Center for Mental Health (NCMH)",
    url: "https://ncmh.gov.ph",
    description:
      "The Philippines' national specialty center for mental health care, providing comprehensive mental health services.",
    icon: "building" as const,
  },
  {
    name: "Argao Psych",
    url: "https://argaopsych.com",
    description:
      "Our partner mental healthcare provider, offering professional psychological and counseling services.",
    icon: "heart" as const,
  },
  {
    name: "Philippine Mental Health Association (PMHA)",
    url: "https://pmha.org.ph",
    description:
      "A non-government organization committed to promoting mental health and wellness in the Philippines.",
    icon: "users" as const,
  },
  {
    name: "World Health Organization - Mental Health",
    url: "https://www.who.int/health-topics/mental-health",
    description:
      "WHO resources and information on global mental health initiatives and best practices.",
    icon: "globe" as const,
  },
];

const selfHelp = [
  {
    title: "Practice Self-Care",
    description:
      "Prioritize sleep, nutrition, physical activity, and hydration. Small daily habits build a foundation for mental wellbeing.",
    icon: "heart" as const,
  },
  {
    title: "Stay Connected",
    description:
      "Maintain relationships with trusted friends and family. Social connection is a key protective factor for mental health.",
    icon: "users" as const,
  },
  {
    title: "Mindfulness & Relaxation",
    description:
      "Practice deep breathing, meditation, or progressive muscle relaxation. These techniques can help manage stress and anxiety.",
    icon: "sparkle" as const,
  },
  {
    title: "Set Boundaries",
    description:
      "Learn to say no when needed and protect your personal time. Healthy boundaries support mental and emotional health.",
    icon: "shield" as const,
  },
];

export default function Resources() {
  return (
    <>
      <PublicHero
        eyebrow="Support and tools"
        title="Resources"
        subtitle="Crisis support, trusted organizations and small daily habits that help. If you need someone right now, start here."
      />

      <section className="container-page">
        <div className="grid gap-4 md:grid-cols-2">
          {hotlines.map(({ name, description, icon, phone1, phone1Href, phone2, phone2Href }) => (
            <div key={name} className="glass p-6">
              <GlassIcon name={icon} tone="red" className="!size-12" />
              <h2 className="mt-4 text-xl font-bold tracking-tight">{name}</h2>
              <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{description}</p>
              <div className="mt-2 text-[17px] font-semibold text-primary">
                <p>
                  <a href={phone1Href} className="tap min-w-11">{phone1}</a>
                </p>
                {phone2 && (
                  <p>
                    <a href={phone2Href} className="tap break-all">
                      {phone2}
                    </a>
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-6 max-w-3xl text-center text-sm leading-relaxed text-muted text-pretty">
          The information on this page is educational and does not replace professional diagnosis,
          treatment, or care. If you are experiencing a mental health crisis, please contact a crisis
          hotline or emergency services immediately.
        </p>
      </section>

      <section className="container-page py-14 sm:py-20">
        <SectionHeading title="Organizations you can trust" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {organizations.map(({ name, url, description, icon }) => (
            <a key={name} href={url} target="_blank" rel="noopener noreferrer" className="glass press-card flex gap-4 p-6">
              <GlassIcon name={icon} tone="blue" />
              <div>
                <h3 className="text-[17px] font-bold leading-snug">{name}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-muted">{description}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-[15px] font-semibold text-primary">
                  Visit website
                  <Icon name="external" className="size-3.5" strokeWidth={2.4} />
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section className="container-page">
        <SectionHeading title="Small things that help">Everyday ways to look after your mind.</SectionHeading>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {selfHelp.map((tip) => (
            <FeatureCard key={tip.title} {...tip} tone="green" />
          ))}
        </div>
      </section>

      <CallToAction title="Want to talk to someone?">
        Book a session and we&apos;ll connect you with the right support.
      </CallToAction>
    </>
  );
}
