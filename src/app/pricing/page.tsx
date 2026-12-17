import { AUDIT_PRICE, DFY_PRICE } from "@/lib/prices";
import type { Metadata } from "next";
import { searchTitle } from "@/lib/search-title";
import PricingArt from "@/components/art/PricingArt";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, faqPageLd } from "@/lib/jsonld";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import Offers from "@/components/pricing/Offers";
import Testimonials from "@/components/Testimonials";
import FaqList from "@/components/pricing/FaqList";


export const metadata: Metadata = {
  alternates: { canonical: "/pricing" },
  title: searchTitle(`Pricing: Free Scan and ${AUDIT_PRICE} AI Visibility Audit`),
  description:
    `Check your AI visibility free. Get the full AI Visibility Audit for ${AUDIT_PRICE}, once. Or have us fix it from ${DFY_PRICE} a month. No setup fees.`,
};

export default function PricingPage() {
  return (
    <>
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Pricing", path: "/pricing" }]), faqPageLd]} />
      <div className="ph">
        <div className="ph-copy">
        <Eyebrow>Pricing in US dollars</Eyebrow>
        <Reveal
          as="h1"
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: "clamp(42px,6vw,74px)",
            lineHeight: 0.98,
            letterSpacing: "-0.04em",
            margin: "22px 0 0",
            color: "var(--fg)",
          }}
        >
          Start free. Pay when it’s worth it.
        </Reveal>
        <Reveal
          as="p"
          style={{
            fontSize: 19,
            lineHeight: 1.6,
            color: "var(--muted)",
            maxWidth: "48ch",
            margin: "20px 0 0",
          }}
        >
          Check your AI visibility for free. Get the full audit for {AUDIT_PRICE}. Or have us fix it for
          you.
        </Reveal>
        <p className="ph-hint">
          <a href="#plan-finder">Not sure which one fits? Three quick questions&nbsp;↓</a>
        </p>
        </div>
        <div className="ph-art">
          <PricingArt />
        </div>
      </div>
      <Offers />
      <Testimonials />

      <div id="faq" style={{ padding: "20px 28px 110px", maxWidth: 820, margin: "0 auto", scrollMarginTop: 100 }}>
        <Reveal
          as="h2"
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: "clamp(26px,3.4vw,40px)",
            letterSpacing: "-0.04em",
            margin: "0 0 28px",
            textAlign: "center",
            color: "var(--fg)",
          }}
        >
          Questions, answered.
        </Reveal>
        <FaqList />
      </div>
    </>
  );
}
