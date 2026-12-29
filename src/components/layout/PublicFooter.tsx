import Link from "next/link";
import { Logo } from "@/components/layout/Logo";
import { FACEBOOK_URL, SITE_NAME, SUPPORT_EMAIL } from "@/lib/site";

const FOOTER_LINKS = [
  {
    heading: "Explore",
    links: [
      { href: "/how-it-works", label: "How It Works" },
      { href: "/about", label: "About Us" },
      { href: "/faq", label: "FAQ" },
      { href: "/contact", label: "Contact" },
      { href: "/resources", label: "Resources" },
    ],
  },
  {
    heading: "Your account",
    links: [
      { href: "/login", label: "Sign In" },
      { href: "/signup", label: "Create Account" },
      { href: "/instructions", label: "Instructions" },
    ],
  },
];

export function PublicFooter() {
  return (
    <footer className="container-page pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div className="glass !rounded-[34px] px-6 py-10 sm:px-10">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-muted">
              A youth-led mental health first response network by the Sangguniang Kabataan of Barangay
              176-C, Bagong Silang, with professional care from Argao Psych.
            </p>
          </div>

          {FOOTER_LINKS.map((group) => (
            <div key={group.heading}>
              <h2 className="text-sm font-semibold">{group.heading}</h2>
              <ul className="mt-2">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="inline-block py-1.5 text-[15px] text-muted hover:text-primary">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h2 className="text-sm font-semibold">Get in touch</h2>
            <div className="mt-2 text-[15px]">
              <a href={`mailto:${SUPPORT_EMAIL}`} className="block py-1.5 text-primary">
                {SUPPORT_EMAIL}
              </a>
              <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="block py-1.5 text-primary">
                facebook.com/SKCouncil176C
              </a>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-muted">
              In an emergency, call <span className="font-semibold text-foreground">911</span> or go to your
              nearest hospital emergency room.
            </p>
          </div>
        </div>
        <p className="mt-10 border-t border-border pt-6 text-[13px] text-muted">
          &copy; {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
