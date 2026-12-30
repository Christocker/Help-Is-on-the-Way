import Image from "next/image";
import Link from "next/link";
import { Mark } from "@/components/layout/Logo";
import { CallToAction, SectionHeading } from "@/components/layout/PublicHero";
import { Accordion } from "@/components/ui/Accordion";
import { buttonStyles } from "@/components/ui/Button";
import { FeatureCard } from "@/components/ui/FeatureCard";
import { GlassIcon, Icon } from "@/components/ui/Icon";
import { CORE_SERVICES, STEPS } from "@/lib/content";
import { fetchCategoriesFromDb } from "@/lib/data-server";

// Served from cache and refreshed in the background at most once a minute.
export const revalidate = 60;

const REASONS = [
  {
    value: "2–3",
    label: "mental health workers for every 100,000 Filipinos",
  },
  {
    value: "₱1,500–3,000",
    label: "usual price of a single private therapy session",
  },
  {
    value: "15–30",
    label: "the ages we're here for, in school or out of school",
  },
];

const FAQS = [
  {
    question: "Is this really free?",
    answer:
      "Your initial consultation is free. That covers the intake and preliminary assessment for first-time clients, done with our partner Argao Psych. For other sessions, contact us to ask about cost before you book.",
  },
  {
    question: "Who provides the mental health services?",
    answer:
      "Argao Psych, our partner mental healthcare provider staffed by licensed professionals. We handle the scheduling and they provide the care. Community Kandili Sessions are led by trained youth leaders and volunteers.",
  },
  {
    question: "How long until I hear back after booking?",
    answer: "Within 24-48 hours of your request, our team will email you a proposed schedule.",
  },
];

export default async function Home() {
  const categories = await fetchCategoriesFromDb();

  return (
    <>
      <section className="container-page grid items-center gap-12 pb-10 pt-28 sm:pb-14 sm:pt-40 lg:grid-cols-[1.25fr_1fr] lg:pb-20">
        <div className="stagger text-center lg:text-left">
          <p className="mx-auto w-fit rounded-full bg-primary/[0.09] px-4 py-1.5 text-sm font-semibold text-primary lg:mx-0">
            For the youth of Bagong Silang
          </p>
          <h1 className="mt-5 text-[44px] font-bold leading-[1.03] tracking-[-0.035em] sm:text-7xl">
            You don&apos;t have to carry it alone
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted text-pretty lg:mx-0">
            Project Kandili is a youth-led mental health first response network. Reach out
            confidentially, and we&apos;ll make sure care finds its way to you.
          </p>
          <div className="mt-8 mx-auto grid max-w-[300px] gap-3 sm:flex sm:max-w-none sm:flex-wrap sm:justify-center lg:justify-start">
            <Link href="/book" className={buttonStyles({ size: "lg" })}>
              Book a Session
              <Icon name="arrow" className="size-[18px]" strokeWidth={2.2} />
            </Link>
            <Link href="/how-it-works" className={buttonStyles({ size: "lg", variant: "secondary" })}>
              How It Works
            </Link>
          </div>
          <p className="mt-6 text-[15px] text-muted">
            In immediate danger? Call <a href="tel:911" className="font-semibold text-primary">911</a> or see{" "}
            <Link href="/resources" className="font-semibold text-primary">
              crisis resources
            </Link>
            .
          </p>
        </div>

        <figure className="rise glass mx-auto w-full max-w-[400px] !rounded-[40px] p-8 text-center sm:p-10">
          <Mark className="sway mx-auto size-44 sm:size-52" />
          <figcaption className="mt-7">
            <span className="text-2xl font-bold tracking-tight">Kandili</span>
            <span className="mt-1.5 block text-[17px] leading-relaxed text-muted text-pretty">
              To care for, nurture, and protect someone in need.
            </span>
          </figcaption>
        </figure>
      </section>

      <section className="container-page py-12 sm:py-16">
        <SectionHeading title="Three ways we can help">
          Begin wherever feels right. We&apos;ll guide you to the next step.
        </SectionHeading>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {CORE_SERVICES.map((service) => (
            <FeatureCard key={service.title} {...service} />
          ))}
        </div>
      </section>

      {categories.length > 0 && (
        <section className="container-page py-12 sm:py-16">
          <SectionHeading title="Find the right kind of care">
            Every category is coordinated with licensed professionals on your behalf.
          </SectionHeading>
          <div className="swipe mt-7 gap-4 sm:mt-10 sm:grid sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link key={category.id} href={`/book?category=${category.slug}`} className="glass press-card block overflow-hidden">
                <div className="relative aspect-[16/10]">
                  <Image
                    src={category.image_url || "/images/categories/category-6.jpg"}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 78vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-bold leading-snug tracking-tight">{category.name}</h3>
                  <p className="mt-1.5 line-clamp-3 text-[15px] leading-relaxed text-muted">{category.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="container-page grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2">
        <div className="reveal">
          <h2 className="text-3xl font-bold tracking-tight sm:text-[40px] sm:leading-tight">
            Many of us struggle in silence
          </h2>
          <p className="mt-4 text-[17px] leading-relaxed text-muted text-pretty">
            School stress, family problems and online pressure weigh on young people in Barangay 176-C
            every day. Professional help is scarce, and private therapy costs more than most families
            can afford.
          </p>
          <p className="mt-4 text-[17px] leading-relaxed text-muted text-pretty">
            So the Sangguniang Kabataan trained youth leaders, student councils and volunteers in
            Psychological First Aid, and partnered with Argao Psych for professional care.
          </p>
          <Link href="/about" className={buttonStyles({ variant: "secondary", className: "mt-6" })}>
            Our story
          </Link>
        </div>
        <dl className="glass rows reveal">
          {REASONS.map((reason) => (
            <div key={reason.value} className="flex flex-col gap-0.5 px-6 py-5">
              <dt className="order-2 text-[15px] text-muted">{reason.label}</dt>
              <dd className="text-3xl font-bold tracking-tight text-primary">{reason.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="container-page py-12 sm:py-16">
        <SectionHeading title="Getting started is simple">
          From sign-up to your first session, we guide you every step of the way.
        </SectionHeading>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="glass reveal flex gap-4 p-5">
              <GlassIcon name={step.icon} />
              <div>
                <h3 className="text-[17px] font-bold">
                  {i + 1}. {step.title}
                </h3>
                <p className="mt-1 text-[15px] leading-relaxed text-muted">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="container-page py-12 sm:py-16">
        <SectionHeading title="Questions you might have" />
        <div className="mx-auto mt-10 max-w-2xl">
          <Accordion items={FAQS} />
          <p className="mt-4 text-center">
            <Link href="/faq" className="tap px-4 font-semibold text-primary">
              View all FAQs
            </Link>
          </p>
        </div>
      </section>

      <CallToAction title="Ready to take the first step?">
        Reaching out is brave. Tell us a little about what you need, and we&apos;ll take it from there.
      </CallToAction>
    </>
  );
}
