import type { Metadata } from "next";
import Link from "next/link";
import { PublicHero } from "@/components/layout/PublicHero";
import { GlassIcon } from "@/components/ui/Icon";
import { ContactForm } from "./_components/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the Project Kandili team about our services or your booking.",
};

const contactDetails = [
  {
    title: "Email Support",
    description: "For general inquiries and booking support, email our team.",
    href: "mailto:skbarangay176c@gmail.com",
    linkText: "skbarangay176c@gmail.com",
    tone: "purple" as const,
    icon: "mail" as const,
  },
  {
    title: "Facebook",
    description:
      "Follow our community on Facebook for updates, resources, and support.",
    href: "https://www.facebook.com/SKCouncil176C",
    linkText: "facebook.com/SKCouncil176C",
    tone: "blue" as const,
    icon: "users" as const,
  },
  {
    title: "Response Time",
    description:
      "Our team typically responds within 1-3 business days. For urgent matters related to an existing booking, please mention your appointment details in your message.",
    tone: "green" as const,
    icon: "clock" as const,
  },
  {
    title: "NCMH Crisis Hotline",
    description:
      "24/7 crisis support from the National Center for Mental Health.",
    phone1: "skbarangay176c@gmail.com",
    phone1Href: "mailto:skbarangay176c@gmail.com",
    phone2: "https://www.facebook.com/SKCouncil176C",
    phone2Href: "https://www.facebook.com/SKCouncil176C",
    tone: "red" as const,
    icon: "phone" as const,
  },
  {
    title: "Emergency: 911",
    description:
      "For emergencies, call 911 or go to your nearest hospital emergency room immediately. Do not wait.",
    phone1: "911",
    phone1Href: "tel:911",
    tone: "amber" as const,
    icon: "warning" as const,
  },
];

export default function Contact() {
  return (
    <>
      <PublicHero
        eyebrow="Contact"
        title="Talk to us"
        subtitle="Have a question, or need help with a booking? For emergencies, please call 911 or go to your nearest hospital emergency room."
      />
      <section className="container-page grid items-start gap-4 pb-16 lg:grid-cols-[1.25fr_1fr]">
        <div className="glass p-6 sm:p-8">
          <h2 className="text-2xl font-bold tracking-tight">Send us a message</h2>
          <p className="mb-6 mt-1 text-muted">We&apos;ll get back to you within 1-3 business days.</p>
          <ContactForm />
        </div>
        <div>
          <div className="glass rows">
            {contactDetails.map((detail) => (
              <div key={detail.title} className="flex gap-4 p-5">
                <GlassIcon name={detail.icon} tone={detail.tone} />
                <div className="min-w-0">
                  <h3 className="font-bold">{detail.title}</h3>
                  <p className="mt-0.5 text-[15px] leading-relaxed text-muted">{detail.description}</p>
                  <div className="text-[15px] font-semibold text-primary">
                    {"href" in detail && detail.href && <a href={detail.href} className="tap">{detail.linkText}</a>}
                    {"phone1" in detail && detail.phone1 && <a href={detail.phone1Href} className="tap min-w-11">{detail.phone1}</a>}
                    {"phone2" in detail && detail.phone2 && (
                      <a href={detail.phone2Href} className="tap !flex break-all">
                        {detail.phone2}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-5 px-2 text-center text-[15px] text-muted">
            You can also browse our{" "}
            <Link href="/faq" className="font-semibold text-primary">
              FAQ
            </Link>{" "}
            or{" "}
            <Link href="/resources" className="font-semibold text-primary">
              resources
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
