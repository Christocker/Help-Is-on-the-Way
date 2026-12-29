import type { Metadata } from "next";
import { CallToAction, PublicHero, SectionHeading } from "@/components/layout/PublicHero";
import { FeatureCard } from "@/components/ui/FeatureCard";
import { GlassIcon, Icon } from "@/components/ui/Icon";
import type { ContentItem } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description:
    "Project Kandili is a youth-led mental health first response network by the Sangguniang Kabataan of Barangay 176-C, Bagong Silang, in partnership with Argao Psych.",
};

const GOALS: ContentItem[] = [
  {
    title: "Easy, private intake",
    description:
      "A youth-friendly, confidential way to ask for help online, so reaching out never feels complicated or exposed.",
    icon: "lock",
  },
  {
    title: "Immediate first care",
    description:
      "Peer support circles, mental health first aid and supportive counseling to lift the emotional load early.",
    icon: "heart",
    tone: "red",
  },
  {
    title: "Less stigma",
    description:
      "Open conversations in schools and the community that teach how to cope and make asking for help normal.",
    icon: "chat",
    tone: "blue",
  },
  {
    title: "Wider access",
    description:
      "First-line support, group counseling and referrals that connect the community to professional services.",
    icon: "users",
    tone: "green",
  },
];

const FOR_WHOM = [
  "Young people aged 15 to 30, in school or out of school",
  "Marginalized youth",
  "LGBTQIA+ individuals",
  "Vulnerable sectors in urban poor communities",
];

const PARTNERSHIP = [
  "Psychotherapy and counseling by licensed professionals",
  "Coordinated care through one request",
  "Guidance from booking to appointment",
];

export default function About() {
  return (
    <>
      <PublicHero
        eyebrow="About Project Kandili"
        title="Care that comes from people like you"
        subtitle="The word kandili means to care for, nurture, and protect someone in need. That is what we want to be for the young people of Barangay 176-C."
      />

      <section className="container-page grid gap-4 py-8 lg:grid-cols-2">
        <div className="glass reveal p-6 sm:p-8">
          <h2 className="text-2xl font-bold tracking-tight">Why we started</h2>
          <p className="mt-3 leading-relaxed text-muted text-pretty">
            In Bagong Silang, many young people face school stress, family problems and online pressure,
            and mostly in silence. There are only 2 to 3 mental health workers for every 100,000 people
            in the country, the local health center has no trained counselor, and a private session can
            cost ₱1,500 to ₱3,000.
          </p>
          <p className="mt-3 leading-relaxed text-muted text-pretty">
            We want to be a comforting, protective presence, so that no one has to carry their heavy
            burdens alone.
          </p>
        </div>
        <div className="glass reveal p-6 sm:p-8">
          <h2 className="text-2xl font-bold tracking-tight">What we&apos;ve built</h2>
          <p className="mt-3 leading-relaxed text-muted text-pretty">
            Guided by the Mental Health Act (Republic Act No. 11036) and backed by the Sangguniang
            Kabataan, we trained youth leaders, student councils and volunteers in Psychological First
            Aid (PFA).
          </p>
          <p className="mt-3 leading-relaxed text-muted text-pretty">
            Now we&apos;re opening community <em>ugnayan</em> sessions and working with Argao Psych, so
            any young person in Bagong Silang can reach out directly and confidentially, and care can
            find its way to them.
          </p>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <SectionHeading title="What we're working toward" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {GOALS.map((goal) => (
            <FeatureCard key={goal.title} {...goal} />
          ))}
        </div>
      </section>

      <section className="container-page grid gap-4 py-8 lg:grid-cols-2">
        <CheckList title="Who we're here for" items={FOR_WHOM}>
          Anyone in our community who needs someone to listen, with priority for those who are often
          left out.
        </CheckList>
        <CheckList title="Partnered with Argao Psych" items={PARTNERSHIP}>
          Project Kandili coordinates and offers peer support. Professional care comes from Argao Psych,
          our partner mental healthcare provider.
        </CheckList>
      </section>

      <CallToAction title="We're ready when you are" secondary={{ href: "/how-it-works", label: "How It Works" }}>
        Create your account and book your first consultation today.
      </CallToAction>
    </>
  );
}

function CheckList({ title, items, children }: { title: string; items: string[]; children: React.ReactNode }) {
  return (
    <div className="glass reveal p-6 sm:p-8">
      <GlassIcon name={title.startsWith("Who") ? "users" : "shield"} tone="green" />
      <h2 className="mt-4 text-2xl font-bold tracking-tight">{title}</h2>
      <p className="mt-2 leading-relaxed text-muted text-pretty">{children}</p>
      <ul className="mt-5 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3 font-medium">
            <Icon name="checkCircle" className="mt-0.5 size-[22px] shrink-0 text-accent" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
