import { NextResponse, after } from "next/server";
import { normalizeDomain } from "@/lib/scan/engine";
import { createAuditCheckout, stripeOn } from "@/lib/stripe";
import { keep } from "@/lib/store";

/**
 * Opens Stripe's checkout for one audit (lib/stripe.ts). Only used by /order
 * while card payment is on; 404 otherwise, and /order then posts the order to
 * /api/leads for a payment link instead.
 *
 * Nothing is delivered from here: only Stripe's signed payment confirmation
 * (/api/stripe/webhook) runs the audit. A checkout someone opens and leaves
 * is kept as an unpaid order, so it can be followed up.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const hits = new Map<string, { n: number; t: number }>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now - h.t > 60_000) {
    hits.set(ip, { n: 1, t: now });
    return false;
  }
  h.n += 1;
  return h.n > 5;
}

export async function POST(req: Request) {
  if (!stripeOn()) return NextResponse.json({ error: "Card payment isn’t switched on." }, { status: 404 });
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (rateLimited(ip)) return NextResponse.json({ error: "Too many requests — try again shortly." }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (typeof body.website === "string" && body.website) return NextResponse.json({ error: "Please try again." }, { status: 400 });

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!EMAIL_RE.test(email) || email.length > 320) return NextResponse.json({ error: "Enter a valid email address." }, { status: 422 });
  const domain = normalizeDomain(typeof body.domain === "string" ? body.domain : "");
  if (!domain) return NextResponse.json({ error: "Enter the website to audit, e.g. yourbrand.com" }, { status: 422 });
  const competitors = (Array.isArray(body.competitors) ? body.competitors : [])
    .filter((c): c is string => typeof c === "string")
    .map((c) => c.trim().slice(0, 80))
    .filter(Boolean)
    .slice(0, 5);

  const out = await createAuditCheckout({ domain, email, competitors });
  if ("error" in out) return NextResponse.json({ error: out.error }, { status: 502 });

  const record = { kind: "order", offer: "audit", email, company: domain, competitors, unpaid: true, checkout: "stripe", at: new Date().toISOString() };
  console.info(`TOWNTALK_LEAD ${JSON.stringify(record)}`);
  after(() => keep("orders", record));
  return NextResponse.json({ url: out.url });
}
