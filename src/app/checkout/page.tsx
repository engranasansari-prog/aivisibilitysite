import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import CheckoutForm from "@/components/checkout/CheckoutForm";
import Eyebrow from "@/components/motion/Eyebrow";
import { OFFERS } from "@/lib/content";
import { REFUND_DAYS } from "@/lib/legal";
import { CHECKOUT_ON } from "@/lib/paddle";

export const metadata: Metadata = {
  title: "Checkout",
  description: `Order your AI Visibility Audit: one payment, delivered by email, with a ${REFUND_DAYS}-day money-back guarantee.`,
  alternates: { canonical: "/checkout" },
  robots: { index: false, follow: false },
};

const audit = OFFERS.find((o) => o.id === "audit")!;
// Read at build, like the client token. The webhook secret is what lets
// /api/paddle deliver by itself, which is the difference between "within
// minutes" and "within 24 hours".
const AUTO_DELIVERY = Boolean((process.env.PADDLE_WEBHOOK_SECRET ?? "").trim());

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none", marginTop: 2, opacity: 0.8 }} aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

/**
 * The audit's checkout page, and Paddle's default payment link.
 *
 * Exists only while Paddle checkout is on (NEXT_PUBLIC_PADDLE_CLIENT_TOKEN
 * set). Without it, anyone who lands here is sent to the contact form, which
 * is where every buy button points in that state.
 */
export default function CheckoutPage() {
  if (!CHECKOUT_ON) redirect("/contact?plan=audit");
  return (
    <div className="co-page">
      <Eyebrow>Checkout</Eyebrow>
      <h1 className="co-h1">
        Get your <span className="gradient-text-2">AI Visibility Audit</span>
      </h1>
      <p className="co-lede">Tell us which website to check. You pay on the next screen, and the audit comes to your inbox.</p>
      <div className="co-grid">
        <CheckoutForm autoDelivery={AUTO_DELIVERY} price={audit.price} />
        <aside className="offer-card co-summary" aria-label="Your order">
          <div className="offer-tag">Your order</div>
          <div className="offer-name">{audit.name}</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <span className="offer-price">{audit.price}</span>
            <span className="offer-card-per" style={{ fontSize: 15 }}>
              {audit.per}, nothing renews
            </span>
          </div>
          <ul className="offer-features" style={{ marginTop: 20 }}>
            {audit.features.map((f) => (
              <li key={f}>
                <CheckIcon />
                {f}
              </li>
            ))}
          </ul>
          <p className="co-guarantee">
            <strong>{REFUND_DAYS}-day money-back guarantee.</strong> Ask within {REFUND_DAYS} days of paying and you get the full {audit.price} back, no
            questions asked. <Link href="/refunds">How refunds work</Link>
          </p>
          <Link href="/sample-audit" className="offer-sample">
            See a complete sample audit →
          </Link>
        </aside>
      </div>
    </div>
  );
}
