import { PAYMENT_PROVIDER } from "@/lib/legal";

/**
 * How buying works, in one place.
 *
 * There is no card checkout on the site. "Get the audit" opens /order, which
 * takes the website and the customer's email and posts them to /api/leads as
 * an order. The owner gets an email with the order and a one-click link that
 * runs the audit; they send the customer a payment request (Payoneer today),
 * and press the link once the money is in. Done-for-you is agreed on a call
 * and billed the same way.
 *
 * When a card checkout comes back (Stripe, say), it plugs in here: point
 * `auditBuyPath` at it, and have its payment confirmation start the audit
 * with `deliverAudit` (lib/scan/deliver.ts), as the owner's run link does.
 */

/** Who the payment request comes from, as the order page and emails name it. */
export const PAYMENT_LINK_FROM = PAYMENT_PROVIDER.name;

/** How soon the owner promises to send the payment request. */
export const PAYMENT_LINK_WITHIN = "one business day";

/** Where every "buy the audit" button points. `domain` prefills the website. */
export function auditBuyPath(domain?: string | null): string {
  return domain ? `/order?domain=${encodeURIComponent(domain)}` : "/order";
}
