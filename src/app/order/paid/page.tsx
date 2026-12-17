import type { Metadata } from "next";
import Link from "next/link";
import Eyebrow from "@/components/motion/Eyebrow";
import Via from "@/components/via/Via";

export const metadata: Metadata = {
  title: "Payment received",
  description: "Your AI Visibility Audit is on its way.",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ d?: string | string[] }> };

/**
 * Where Stripe's checkout returns after a card payment (lib/stripe.ts). The
 * audit itself is started by Stripe's payment confirmation, not by this page,
 * so closing it early changes nothing.
 */
export default async function PaidPage({ searchParams }: Props) {
  const raw = (await searchParams).d;
  const domain = (Array.isArray(raw) ? raw[0] : raw)?.slice(0, 120);
  return (
    <div className="page-with-via" style={{ padding: "170px 28px 110px", maxWidth: 820, margin: "0 auto" }}>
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
        }}
      >
        Thank you. Your audit is running.
      </h1>
      <p style={{ fontSize: 18.5, lineHeight: 1.6, color: "var(--muted)", maxWidth: "56ch", margin: "20px 0 0" }}>
        We’re putting ten real buyer questions to each assistant{domain ? <> about <strong style={{ color: "var(--fg)" }}>{domain}</strong></> : null}{" "}
        and reading every answer. It usually lands in your inbox within a few minutes, and always within 24 hours, with the receipt from Stripe
        alongside it.
      </p>
      <p style={{ fontSize: 16, lineHeight: 1.6, color: "var(--muted)", maxWidth: "56ch", margin: "16px 0 0" }}>
        Nothing after an hour? Check spam, or{" "}
        <Link href="/contact" className="link-quiet">
          message us
        </Link>{" "}
        and a real person will sort it out.
      </p>
      <p style={{ marginTop: 28 }}>
        <Link href="/sample-audit" className="btn btn-secondary">
          See what a finished audit looks like&nbsp;→
        </Link>
      </p>
    </div>
  );
}
