import { createHmac, timingSafeEqual } from "node:crypto";
import { AUDIT_USD } from "@/lib/prices";
import { SITE_URL } from "@/lib/site";

/**
 * Card checkout with Stripe, for the audit. OFF until both variables are set:
 *
 *   STRIPE_SECRET_KEY       the account's secret key (sk_live_… or sk_test_…)
 *   STRIPE_WEBHOOK_SECRET   the signing secret (whsec_…) of a webhook
 *                           endpoint at <site>/api/stripe/webhook listening
 *                           for checkout.session.completed and
 *                           checkout.session.async_payment_succeeded
 *
 * While it is off nothing changes: /order takes the order and the owner
 * sends a Payoneer payment request (lib/order.ts). Once it is on, /order
 * sends the customer to Stripe's own checkout page, and Stripe's payment
 * confirmation runs the audit by itself (deliverAudit), no owner click.
 *
 * Stripe only opens accounts for a business in a country it supports, which
 * is why this waits for the owner's LLC. Before switching it on, the legal
 * pages must name that company and Stripe: LEGAL_NAME, SELLER and
 * PAYMENT_PROVIDER in lib/legal.ts. /api/health warns while they don't.
 *
 * Spoken to over Stripe's REST API with fetch: no SDK to install. The price
 * comes from AUDIT_USD (lib/prices.ts), sent with each checkout, so there is
 * no product or price to set up in the Stripe dashboard.
 */

const API = "https://api.stripe.com/v1";

const secret = () => (process.env.STRIPE_SECRET_KEY ?? "").trim();
const webhookSecret = () => (process.env.STRIPE_WEBHOOK_SECRET ?? "").trim();

export const stripeOn = () => Boolean(secret() && webhookSecret());

/** "test" or "live", from the key itself; null when off. */
export const stripeMode = (): "test" | "live" | null => (stripeOn() ? (secret().startsWith("sk_test_") || secret().startsWith("rk_test_") ? "test" : "live") : null);

/** Stripe's form encoding: nested keys as a[b][0][c]=v. */
export function formEncode(obj: Record<string, unknown>, prefix = ""): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const key = prefix ? `${prefix}[${k}]` : k;
    if (Array.isArray(v)) v.forEach((item, i) => (typeof item === "object" ? out.push(...formEncode(item as Record<string, unknown>, `${key}[${i}]`)) : out.push(`${encodeURIComponent(`${key}[${i}]`)}=${encodeURIComponent(String(item))}`)));
    else if (typeof v === "object") out.push(...formEncode(v as Record<string, unknown>, key));
    else out.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`);
  }
  return out;
}

export type AuditOrder = { domain: string; email: string; competitors: string[] };

/** What Stripe is asked for: one audit, paid once, the order in its metadata. */
export function auditCheckoutParams(o: AuditOrder): Record<string, unknown> {
  return {
    mode: "payment",
    customer_email: o.email,
    client_reference_id: o.domain,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: AUDIT_USD * 100,
          product_data: { name: "AI Visibility Audit", description: `For ${o.domain}: delivered by email within 24 hours, with a 30-day re-check.` },
        },
      },
    ],
    // Everything the audit needs travels with the payment: no database.
    metadata: { kind: "audit", d: o.domain, e: o.email, c: o.competitors.join("\n").slice(0, 480) },
    payment_intent_data: { description: `AI Visibility Audit: ${o.domain}` },
    success_url: `${SITE_URL}/order/paid?d=${encodeURIComponent(o.domain)}`,
    cancel_url: `${SITE_URL}/order?domain=${encodeURIComponent(o.domain)}&cancelled=1`,
  };
}

/** Starts a checkout and returns the URL of Stripe's page, or an error to show. */
export async function createAuditCheckout(o: AuditOrder): Promise<{ url: string } | { error: string }> {
  if (!stripeOn()) return { error: "Card payment isn’t switched on." };
  try {
    const res = await fetch(`${API}/checkout/sessions`, {
      method: "POST",
      headers: { authorization: `Bearer ${secret()}`, "content-type": "application/x-www-form-urlencoded" },
      body: formEncode(auditCheckoutParams(o)).join("&"),
      signal: AbortSignal.timeout(12_000),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => ({}))) as { url?: string; error?: { message?: string } };
    if (!res.ok || !data.url) {
      console.error(`TOWNTALK_STRIPE_FAILED checkout ${res.status}: ${data.error?.message ?? "no url"}`);
      return { error: "The card checkout didn’t open. Please try again in a minute." };
    }
    return { url: data.url };
  } catch (err) {
    console.error("TOWNTALK_STRIPE_FAILED checkout unreachable", err instanceof Error ? err.message : err);
    return { error: "The card checkout didn’t open. Please try again in a minute." };
  }
}

/**
 * Checks the Stripe-Signature header (t=…,v1=…) against the raw body, as
 * Stripe documents: HMAC-SHA256 of "t.body" with the webhook secret, and the
 * timestamp within five minutes, so a replayed old event is refused.
 */
export function verifyStripeSignature(payload: string, header: string | null, secretKey = webhookSecret(), now = Date.now()): boolean {
  if (!header || !secretKey) return false;
  const parts = header.split(",").map((p) => p.trim().split("="));
  const t = Number(parts.find(([k]) => k === "t")?.[1]);
  const sigs = parts.filter(([k]) => k === "v1").map(([, v]) => v ?? "");
  if (!Number.isFinite(t) || !sigs.length || Math.abs(now / 1000 - t) > 300) return false;
  const expected = Buffer.from(createHmac("sha256", secretKey).update(`${t}.${payload}`).digest("hex"));
  return sigs.some((s) => {
    const given = Buffer.from(s);
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}

/** The parts of a completed Checkout Session the webhook reads. */
export type PaidSession = {
  id: string;
  payment_status?: string;
  amount_total?: number;
  currency?: string;
  customer_email?: string | null;
  customer_details?: { email?: string | null } | null;
  metadata?: Record<string, string> | null;
};
