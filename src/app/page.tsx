import type { Metadata } from "next";
import { TITLE_SUFFIX } from "@/lib/search-title";
import Link from "next/link";
import localFont from "next/font/local";
import Hero from "@/components/home/Hero";
import { configuredProviders, freeScanProviders } from "@/lib/scan/providers";
import { freeScanAsks } from "@/lib/scan/engine";
import OneAnswer from "@/components/home/OneAnswer";
import HowItWorks from "@/components/home/HowItWorks";
import WhatYouGet from "@/components/home/WhatYouGet";
import WhoItsFor from "@/components/home/WhoItsFor";
import PricingPreview from "@/components/home/PricingPreview";
import HomeCta from "@/components/home/HomeCta";
import Testimonials from "@/components/Testimonials";
import FaqList from "@/components/pricing/FaqList";
import JsonLd from "@/components/JsonLd";
import Via from "@/components/via/Via";
import { HOME_FAQS, OFFERS } from "@/lib/content";
import { faqLd } from "@/lib/jsonld";
import { mailMode } from "@/lib/mail-config";
import { OG_BASE, SITE_TAGLINE } from "@/lib/site";
import { BRAND } from "@/lib/theme";

// Handwriting for the notes in the margin (beside the scan box, Via's
// bubble), and nothing else. Self-hosted (Caveat, OFL, Latin only, 17 KB)
// and called here, not in the root layout, so only the homepage loads it.
const hand = localFont({
  src: "./fonts/caveat-600-latin.woff2",
  weight: "600",
  variable: "--font-hand",
  display: "swap",
});

const AUDIT_PRICE = OFFERS.find((o) => o.id === "audit")?.price ?? "";

// The search result: what an owner types ("get my business recommended by
// ChatGPT") leads, the brand follows, and the description stays under the
// ~155 characters Google shows. The free scan asks Gemini only, so the four
// assistants are named for the service as a whole, never for the free scan.
// The shared link's title is shorter and leads with the brand; the picture
// is ./opengraph-image.tsx. The canonical lives here, not in the layout
// (see layout.tsx).
export const metadata: Metadata = {
  // "&" keeps the whole title, brand included, inside the ~600px Google shows.
  title: { absolute: `Get Your Business Recommended by ChatGPT & AI${TITLE_SUFFIX}` },
  description: `Find out if ChatGPT, Gemini, Claude and Grok recommend your business, who they name instead, and what to fix. Free scan in 30 seconds, full audit ${AUDIT_PRICE}.`,
  alternates: { canonical: "/" },
  openGraph: { ...OG_BASE, url: "/", title: `${BRAND} — ${SITE_TAGLINE}` },
};

/**
 * The homepage tells one story, in order: what we do and the free scan
 * (hero), why it matters (one answer instead of ten links), how it works,
 * what the audit gives you, who it is for, the prices, the questions owners
 * ask, and the scan once more.
 */
export default function Home() {
  return (
    <div className={`hm ${hand.variable}`}>
      <JsonLd data={faqLd(HOME_FAQS)} />
      <Hero
        connected={configuredProviders().length}
        emailOn={mailMode() !== "off"}
        freeNames={freeScanProviders().map((p) => p.name)}
      />

      {/* Why it matters: the customer sees one answer, not ten links. */}
      <section className="hm-band hm-band-white hm-problem" aria-labelledby="problem-title">
        <div className="hm-wrap hm-split">
          <div className="hm-split-copy">
            <h2 id="problem-title" className="hm-h2">
              Ten links became one answer.
            </h2>
            <p className="hm-lede">
              Search used to show ten links, and a customer might click any of them. An AI assistant gives one answer
              with two or three names. If yours isn’t one of them, that customer never sees you.
            </p>
            <div className="hm-think">
              <Via pose="think" size={96} />
              <p className="hm-bubble">The free scan shows which names come up instead of yours.</p>
            </div>
          </div>
          <div className="hm-split-art">
            <OneAnswer />
          </div>
        </div>
      </section>

      <HowItWorks asks={freeScanAsks()} />

      <WhatYouGet />

      <WhoItsFor />

      {/* Real customer reviews; nothing at all until there is one. */}
      <Testimonials />

      <PricingPreview />

      {/* The five questions that stop a purchase; the rest are on /pricing. */}
      <section className="hm-band hm-faq" aria-labelledby="faq-title">
        <div className="hm-wrap hm-faq-in">
          <div className="hm-faq-head">
            <h2 id="faq-title" className="hm-h2">
              Questions owners ask
            </h2>
            <Link href="/pricing#faq" className="hm-more">
              More questions&nbsp;→
            </Link>
          </div>
          <div className="hm-faq-list">
            <FaqList items={HOME_FAQS} />
          </div>
        </div>
      </section>

      <HomeCta />
    </div>
  );
}
