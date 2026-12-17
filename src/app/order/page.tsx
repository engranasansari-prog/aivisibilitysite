import type { Metadata } from "next";
import Link from "next/link";
import AuditOrderForm from "@/components/order/AuditOrderForm";
import Eyebrow from "@/components/motion/Eyebrow";
import { OFFERS } from "@/lib/content";
import { REFUND_DAYS } from "@/lib/legal";
import { PAYMENT_LINK_FROM, PAYMENT_LINK_WITHIN } from "@/lib/order";
import { stripeOn } from "@/lib/stripe";

// Card payment is switched on by environment variables (lib/stripe.ts), read
// on each request, so turning it on needs no rebuild.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order your audit",
  description: `Order your AI Visibility Audit: we email you a secure payment link, and the audit comes to your inbox, with a ${REFUND_DAYS}-day money-back guarantee.`,
  alternates: { canonical: "/order" },
  robots: { index: false, follow: false },
};

const audit = OFFERS.find((o) => o.id === "audit")!;

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none", marginTop: 2, opacity: 0.8 }} aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

/**
 * Where every "Get the audit" button lands (see `auditBuyPath` in
 * lib/order.ts). There is no card checkout: the form takes the website and
 * email, the owner is emailed the order, sends a payment request and runs the
 * audit once it's paid. `?domain=` prefills the website.
 */
export default function OrderPage() {
  const card = stripeOn();
  return (
    <div className="co-page">
      <Eyebrow>Order</Eyebrow>
      <h1 className="co-h1">
        Get your <span className="gradient-text-2">AI Visibility Audit</span>
      </h1>
      <p className="co-lede">
        {card
          ? "Tell us which website to check, pay by card, and the audit comes to your inbox, usually within minutes."
          : "Tell us which website to check. We’ll email you a secure payment link, and the audit comes to your inbox once it’s paid."}
      </p>
      <div className="co-grid">
        <AuditOrderForm price={audit.price} from={PAYMENT_LINK_FROM} within={PAYMENT_LINK_WITHIN} card={card} />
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
          <ol className="co-steps" aria-label="How paying works">
            {card ? (
              <>
                <li>Pay by card on Stripe’s secure page.</li>
                <li>The audit starts the moment the payment goes through.</li>
                <li>It arrives by email, usually within minutes, always within 24 hours.</li>
              </>
            ) : (
              <>
                <li>Send this form. Nothing is charged.</li>
                <li>
                  Within {PAYMENT_LINK_WITHIN} we email you a secure {PAYMENT_LINK_FROM} payment link. Pay by card or bank transfer, no account needed.
                </li>
                <li>Your audit arrives within 24 hours of payment.</li>
              </>
            )}
          </ol>
          <p className="co-guarantee">
            <strong>{REFUND_DAYS}-day money-back guarantee.</strong> Ask within {REFUND_DAYS} days of paying and you get the full {audit.price} back, no
            questions asked. <Link href="/refunds">How refunds work</Link>
          </p>
          <Link href="/sample-audit" className="offer-sample">
            See a complete sample audit&nbsp;→
          </Link>
        </aside>
      </div>
    </div>
  );
}
