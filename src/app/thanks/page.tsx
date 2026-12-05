import type { Metadata } from "next";
import OrderForm from "@/components/OrderForm";
import Eyebrow from "@/components/motion/Eyebrow";
import Via from "@/components/via/Via";

export const metadata: Metadata = {
  title: "Thank you",
  description: "Tell us where to look and your AI visibility audit is on its way.",
  alternates: { canonical: "/thanks" },
  robots: { index: false, follow: false },
};

/**
 * Where Stripe sends a customer after payment
 * (Payment Link → After payment → redirect to /thanks?offer=audit).
 */
export default function ThanksPage() {
  return (
    <>
      <div className="page-with-via" style={{ padding: "170px 28px 30px", maxWidth: 900, margin: "0 auto" }}>
        <Via pose="celebrate" size={132} className="page-via" />
        <Eyebrow>Payment received</Eyebrow>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: "clamp(36px,5vw,60px)",
            lineHeight: 1,
            letterSpacing: "-0.04em",
            margin: "22px 0 0",
            color: "var(--fg)",
            textWrap: "balance",
          }}
        >
          Thank you. Now tell us <span className="gradient-text-2">where to look</span>.
        </h1>
        <p style={{ fontSize: 18.5, lineHeight: 1.6, color: "var(--muted)", maxWidth: "56ch", margin: "20px 0 0" }}>
          Your website, and any competitors you’d like compared. We’ll put ten real buyer questions to
          ChatGPT, Google Gemini, Claude and Grok and send you every result.
        </p>
      </div>
      <div style={{ padding: "10px 28px 110px", maxWidth: 900, margin: "0 auto", position: "relative" }}>
        <OrderForm />
      </div>
    </>
  );
}
