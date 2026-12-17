import { NextResponse, after } from "next/server";
import { deliverAudit, type RunToken } from "@/lib/scan/deliver";
import { normalizeDomain } from "@/lib/scan/engine";
import { signToken } from "@/lib/scan/sign";
import { noticeEmail } from "@/lib/emails";
import { leadInbox, sendMail } from "@/lib/mail";
import { SITE_URL } from "@/lib/site";
import { claimOnce, keep } from "@/lib/store";
import { stripeOn, verifyStripeSignature, type PaidSession } from "@/lib/stripe";

/**
 * Stripe's payment confirmation (lib/stripe.ts). A paid audit checkout runs
 * the customer's audit and emails it, exactly as the owner's run link does,
 * with no one pressing anything.
 *
 * Only a correctly signed event is acted on, each checkout once (Stripe
 * resends events, and more than one instance may receive them). The audit
 * runs after the response, so Stripe gets its 200 straight away.
 */

export const dynamic = "force-dynamic";
// The audit itself is budgeted well inside this.
export const maxDuration = 60;

const seen = new Set<string>();

export async function POST(req: Request) {
  if (!stripeOn()) return NextResponse.json({ error: "not configured" }, { status: 404 });
  const payload = await req.text();
  if (!verifyStripeSignature(payload, req.headers.get("stripe-signature"))) {
    return NextResponse.json({ error: "bad signature" }, { status: 400 });
  }

  let event: { type?: string; data?: { object?: PaidSession } };
  try {
    event = JSON.parse(payload);
  } catch {
    return NextResponse.json({ error: "bad body" }, { status: 400 });
  }
  const s = event.data?.object;
  const paidEvent = event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded";
  // A bank payment completes the checkout before the money arrives: wait for
  // async_payment_succeeded then.
  if (!paidEvent || !s?.id || s.payment_status !== "paid" || s.metadata?.kind !== "audit") {
    return NextResponse.json({ ok: true, ignored: true });
  }

  if (seen.has(s.id) || !(await claimOnce(`stripe:${s.id}`, 60 * 24 * 60 * 60))) {
    return NextResponse.json({ ok: true, duplicate: true });
  }
  seen.add(s.id);

  const d = normalizeDomain(s.metadata?.d ?? "");
  const e = (s.metadata?.e || s.customer_details?.email || s.customer_email || "").trim();
  const c = (s.metadata?.c ?? "").split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 5);
  const paid = `${((s.amount_total ?? 0) / 100).toFixed(2)} ${(s.currency ?? "usd").toUpperCase()}`;
  const record = { kind: "order", offer: "audit", email: e, company: d ?? s.metadata?.d, competitors: c, unpaid: false, paid, checkout: "stripe", session: s.id, at: new Date().toISOString() };
  console.info(`TOWNTALK_LEAD ${JSON.stringify(record)}`);

  after(async () => {
    await keep("orders", record);
    const inbox = leadInbox();
    if (!d || !e) {
      // Paid, but the order can't be read: the owner must sort it out by hand.
      if (inbox) {
        await sendMail(
          noticeEmail(inbox, {
            subject: `Paid audit needs you: ${s.metadata?.d ?? "unknown website"}`,
            title: "A card payment came in, but its order is incomplete",
            rows: [
              ["Stripe checkout", s.id],
              ["Paid", paid],
              ["Website", s.metadata?.d ?? "missing"],
              ["Email", e || "missing"],
            ],
            lines: ["Find the payment in Stripe, ask the customer for what is missing, then run their audit from an order link."],
          }),
        );
      }
      return;
    }
    const t: RunToken = { d, e, c, o: "audit" };
    const token = signToken("audit-run", { ...t }, 14 * 24 * 60 * 60 * 1000);
    await deliverAudit(t, { retryUrl: token ? `${SITE_URL}/api/audit?t=${token}` : null });
  });

  return NextResponse.json({ ok: true });
}
