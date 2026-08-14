import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, faqPageLd } from "@/lib/jsonld";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import BillingTiers from "@/components/pricing/BillingTiers";
import FaqList from "@/components/pricing/FaqList";

export const metadata: Metadata = {
  alternates: { canonical: "/pricing" },
  title: "Pricing",
  description:
    "Transparent, US-based pricing. Start on the platform, add specialists when you're ready. No setup fees. Cancel anytime.",
};

export default function PricingPage() {
  return (
    <>
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Pricing", path: "/pricing" }]), faqPageLd]} />
      <div style={{ padding: "170px 28px 30px", maxWidth: 1100, margin: "0 auto", textAlign: "center" }}>
        <Eyebrow>Pricing · USD</Eyebrow>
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
          Transparent, US-based pricing.
        </Reveal>
        <Reveal
          as="p"
          style={{
            fontSize: 19,
            lineHeight: 1.6,
            color: "var(--muted)",
            maxWidth: "48ch",
            margin: "20px auto 0",
          }}
        >
          Start on the platform, add specialists when you’re ready. No setup fees. Cancel anytime.
        </Reveal>
      </div>
      <BillingTiers />

      <div style={{ padding: "20px 28px 110px", maxWidth: 820, margin: "0 auto" }}>
        <Reveal
          as="h2"
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 700,
            fontSize: "clamp(26px,3.4vw,40px)",
            letterSpacing: "-0.03em",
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
