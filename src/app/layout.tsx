import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Bricolage_Grotesque, Hanken_Grotesk, Space_Mono } from "next/font/google";
import "./globals.css";
import { BRAND } from "@/lib/theme";
import { OG_BASE, SITE_DESCRIPTION, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import { organizationLd, webSiteLd } from "@/lib/jsonld";
import { UMAMI_DOMAIN, UMAMI_ID, UMAMI_SCRIPT } from "@/lib/analytics";
import JsonLd from "@/components/JsonLd";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ScrollProgress from "@/components/ScrollProgress";
import ScrollNav from "@/components/ScrollNav";
import PhoneScanBar from "@/components/PhoneScanBar";
import SpotlightEffect from "@/components/SpotlightEffect";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND} — ${SITE_TAGLINE} AI Visibility, AEO & GEO`,
    template: `%s · ${BRAND}`,
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "AI visibility",
    "AI SEO",
    "AEO",
    "answer engine optimization",
    "GEO",
    "generative engine optimization",
    "ChatGPT visibility",
    "AI citations",
    "LLM brand monitoring",
    "local SEO for AI",
  ],
  // No canonical here on purpose: a page inherits the layout's, so a
  // canonical of "/" here told Google that every page without its own (the
  // 404, a shared result) was a copy of the home page, and any new page that
  // forgot one would quietly drop out of search. Every page sets its own.
  verification: siteVerification(),
  // Only what every page shares (see OG_BASE): titles, descriptions and
  // pictures are each page's own. X reads the same tags.
  openGraph: OG_BASE,
  twitter: { card: "summary_large_image" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  category: "technology",
};

/**
 * Search Console and Bing Webmaster Tools ownership codes, from the project's
 * environment variables, so the owner pastes a code into Vercel instead of
 * waiting for a code change. They are public (they sit in every page's
 * head), not secrets. Unset, no tag is written. Pages are built ahead of
 * time, so a new code needs a redeploy.
 */
function siteVerification(): Metadata["verification"] {
  const google = process.env.GOOGLE_SITE_VERIFICATION?.trim();
  const bing = process.env.BING_SITE_VERIFICATION?.trim();
  if (!google && !bing) return undefined;
  return {
    ...(google ? { google } : {}),
    ...(bing ? { other: { "msvalidate.01": bing } } : {}),
  };
}

// The site has one light theme: the browser's own bars and form controls
// should match the paper ground, not a dark theme it never shows.
export const viewport: Viewport = {
  themeColor: "#f7f5f0",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} ${hanken.variable} ${spaceMono.variable}`}>
      <body>
        <JsonLd data={[organizationLd, webSiteLd]} />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <div className="grain" aria-hidden="true" />
        <ScrollProgress />
        <SpotlightEffect />
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <ScrollNav />
        <PhoneScanBar />
        {UMAMI_ID ? (
          <Script
            src={UMAMI_SCRIPT}
            data-website-id={UMAMI_ID}
            data-domains={UMAMI_DOMAIN}
            data-exclude-search="true"
            strategy="afterInteractive"
          />
        ) : null}
      </body>
    </html>
  );
}
