import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import Via from "@/components/via/Via";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd } from "@/lib/jsonld";

export const metadata: Metadata = {
  title: "Contact: Book an AI Visibility Call",
  description:
    "Talk to an AI visibility strategist. Tell us where you're invisible and we'll show you exactly how to become the answer — usually with a first-pass scan in hand.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
      <div className="page-with-via" style={{ padding: "170px 28px 40px", maxWidth: 900, margin: "0 auto" }}>
        <Via pose="wave" size={132} className="page-via" />
        <Eyebrow>Contact</Eyebrow>
        <Reveal
          as="h1"
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: "clamp(38px,5.4vw,66px)",
            lineHeight: 0.99,
            letterSpacing: "-0.04em",
            margin: "22px 0 0",
            color: "var(--fg)",
            textWrap: "balance",
          }}
        >
          Let’s make you <span className="gradient-text-2">the answer</span>.
        </Reveal>
        <Reveal
          as="p"
          style={{
            fontSize: 19,
            lineHeight: 1.6,
            color: "var(--muted)",
            maxWidth: "56ch",
            margin: "20px 0 0",
          }}
        >
          Tell us your category and where you think you’re invisible. We’ll come to the call with
          a first-pass look at how AI assistants talk about you today — and a plan to change it.
        </Reveal>
      </div>
      <div style={{ padding: "20px 28px 110px", maxWidth: 900, margin: "0 auto", position: "relative" }}>
        <ContactForm />
      </div>
    </>
  );
}
