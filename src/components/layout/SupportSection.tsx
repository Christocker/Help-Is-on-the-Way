import { FACEBOOK_URL, SUPPORT_EMAIL } from "@/lib/site";

export function SupportSection() {
  return (
    <div className="text-[13px] leading-relaxed text-muted">
      <p className="font-semibold text-foreground">Do you need help?</p>
      <a href={`mailto:${SUPPORT_EMAIL}`} className="block truncate py-3 text-primary lg:py-0">
        {SUPPORT_EMAIL}
      </a>
      <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="block truncate py-3 text-primary lg:py-0">
        facebook.com/SKCouncil176C
      </a>
    </div>
  );
}
