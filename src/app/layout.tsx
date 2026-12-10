import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Bricolage_Grotesque, Hanken_Grotesk, Space_Mono } from "next/font/google";
import "./globals.css";
import { BRAND } from "@/lib/theme";
import { SITE_DESCRIPTION, SITE_TAGLINE, SITE_URL } from "@/lib/site";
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
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: BRAND,
    url: SITE_URL,
    title: `${BRAND} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  category: "technology",
};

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
