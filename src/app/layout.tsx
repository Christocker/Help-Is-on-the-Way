import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, siteUrl } from "@/lib/site";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${SITE_NAME} | ${SITE_TAGLINE}`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  appleWebApp: { capable: true, title: "Kandili", statusBarStyle: "default" },
  openGraph: {
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    type: "website",
    siteName: SITE_NAME,
  },
};

export const viewport: Viewport = { themeColor: "#f6f3fd", viewportFit: "cover" };

// Runs before first paint: weaker devices and data-saver connections get solid
// bars in place of live blur.
const LITE_CHECK = `try{var n=navigator,c=n.connection;if(n.deviceMemory<=2||n.hardwareConcurrency<=2||(c&&c.saveData))document.documentElement.dataset.lite=""}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={geist.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LITE_CHECK }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
