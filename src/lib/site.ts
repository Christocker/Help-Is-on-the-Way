export const SITE_NAME = "Project Kandili";
export const SITE_TAGLINE = "Youth-led mental health support";
export const SITE_DESCRIPTION =
  "A youth-led mental health first response network for young people in Bagong Silang, Caloocan. Reach out confidentially for a free initial consultation, counseling with licensed professionals from Argao Psych, and peer support circles.";

export const SUPPORT_EMAIL = "skbarangay176c@gmail.com";
export const FACEBOOK_URL = "https://www.facebook.com/SKCouncil176C";

/** Public address of this deployment, without a trailing slash. */
export function siteUrl(): string {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url =
    process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000");
  return url.replace(/\/+$/, "");
}

/** Accepts only paths on this site, so a link can't send people elsewhere. */
export function safePath(value: unknown): string | null {
  if (typeof value !== "string" || !/^\/(?![/\\])/.test(value) || /[\\\s]/.test(value)) return null;
  return value;
}
