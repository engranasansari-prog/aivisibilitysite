/**
 * Paddle checkout settings, shared by the pages and the buy buttons.
 *
 * Paddle is the Merchant of Record: it takes the payment, charges any sales
 * tax, sends the receipt and handles refunds, then pays the owner out. Stripe
 * does not accept businesses based in Pakistan, which is why this is Paddle.
 *
 * Nothing here is secret. The client-side token can only open checkouts (it
 * is meant to sit in the page), and a price ID is visible in every checkout.
 * Both are baked in at build time, so redeploy after setting them. The one
 * secret, PADDLE_WEBHOOK_SECRET, is read only by /api/paddle.
 *
 * With no token the checkout is off and every buy button falls back to the
 * contact form, which is how the site has always worked. That is also the
 * state while Paddle is still reviewing the account.
 */

const token = (process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN ?? "").trim();

export const PADDLE = {
  token,
  /** Sandbox tokens start with `test_`, live ones with `live_`. */
  sandbox: token.startsWith("test_"),
  /** The $199 audit in the live catalog. A sandbox token needs its own sandbox price ID. */
  auditPriceId: (process.env.NEXT_PUBLIC_PADDLE_AUDIT_PRICE_ID ?? "").trim() || "pri_01m9egc6wss4keannd8yk6q8sa",
  /** Paddle asks that Paddle.js always load from its own CDN. */
  script: "https://cdn.paddle.com/paddle/v2/paddle.js",
} as const;

/** Online checkout is on once a client-side token is set. */
export const CHECKOUT_ON = token.length > 0;

/**
 * Where a "buy the audit" link goes. With checkout on: the checkout page,
 * with the website already filled in when we know it. With it off: the given
 * fallback, which is the contact form on the pricing page and the pricing
 * page everywhere else (it explains the offer before asking for anything).
 */
export function auditBuyPath(domain?: string | null, fallback = "/pricing#audit"): string {
  if (!CHECKOUT_ON) return fallback;
  return domain ? `/checkout?domain=${encodeURIComponent(domain)}` : "/checkout";
}

/** Paddle transaction IDs: `txn_` and a lowercase ULID. */
export const TXN_RE = /^txn_[a-z0-9]{10,40}$/;

/** Session storage key where the checkout leaves the order for /thanks, so the email stays out of the address bar. */
export const ORDER_KEY = "seenvia-order";
