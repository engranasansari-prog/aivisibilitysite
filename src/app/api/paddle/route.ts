import { after } from "next/server";
import { PADDLE } from "@/lib/paddle";
import { paidOrderFrom, verifyPaddleSignature, type PaidOrder } from "@/lib/paddle-webhook";
import { DAY, deliverAudit } from "@/lib/scan/deliver";
import { signToken } from "@/lib/scan/sign";
import { noticeEmail } from "@/lib/emails";
import { leadInbox, mailMode, sendMail } from "@/lib/mail";
import { SITE_URL } from "@/lib/site";
import { claimOnce, keep } from "@/lib/store";

/**
 * Paddle's payment webhook: delivers a paid audit with nobody at the keyboard.
 *
 * Set up in Paddle under Developer tools > Notifications: a destination at
 * <site>/api/paddle for `transaction.completed`, whose secret key goes into
 * Vercel as PADDLE_WEBHOOK_SECRET. Without that variable this route answers
 * 503 and orders are delivered by hand from the order email, as before.
 *
 * The checkout page puts what the customer typed (website, email,
 * competitors) into the transaction's custom data, and Paddle sends it back
 * here once the payment has gone through. Paddle wants a 2xx within a few
 * seconds or it retries, so the audit runs after the response.
 *
 * Anything that can't be delivered by itself — a payment for something other
 * than the audit, or a transaction made outside the site's checkout — is
 * emailed to the owner instead.
 */

export const dynamic = "force-dynamic";
// The audit runs after the response; it is budgeted to finish well inside this.
export const maxDuration = 60;

/**
 * Paddle can deliver an event more than once. Each payment runs once per
 * instance from memory, and once across instances when the store
 * (lib/store.ts) is connected.
 */
const seen = new Set<string>();

export async function POST(req: Request) {
  const secret = (process.env.PADDLE_WEBHOOK_SECRET ?? "").trim();
  if (!secret) {
    return Response.json({ error: "Paddle webhooks are not set up on this deployment." }, { status: 503 });
  }
  const raw = await req.text();
  if (!verifyPaddleSignature(raw, req.headers.get("paddle-signature"), secret)) {
    console.warn("[paddle] webhook with a missing, wrong or old signature, ignored");
    return Response.json({ error: "Invalid signature." }, { status: 401 });
  }

  let event: { event_type?: unknown; data?: unknown };
  try {
    event = JSON.parse(raw) as typeof event;
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }
  // Only a finished payment matters here; any other event a destination is
  // subscribed to is acknowledged so Paddle doesn't keep retrying it.
  if (event.event_type !== "transaction.completed") {
    return Response.json({ ok: true, ignored: String(event.event_type ?? "unknown") });
  }

  const order = paidOrderFrom(event.data, PADDLE.auditPriceId);
  if (!order) return Response.json({ ok: true, ignored: "no transaction id" });
  // The record of last resort, like SEENVIA_LEAD: kept even if mail is down.
  const record = { ...order, at: new Date().toISOString() };
  console.info(`SEENVIA_ORDER ${JSON.stringify(record)}`);

  if (seen.has(order.txn)) return Response.json({ ok: true, duplicate: true });
  seen.add(order.txn);
  if (!(await claimOnce(`txn:${order.txn}`, 30 * 24 * 3_600))) return Response.json({ ok: true, duplicate: true });

  after(async () => {
    await keep("orders", record);
    await fulfil(order);
  });
  return Response.json({ ok: true });
}

async function fulfil(o: PaidOrder) {
  const owner = leadInbox();
  const mailOn = mailMode() !== "off";

  if (o.isAudit && o.domain && o.email && mailOn) {
    // The retry link is the same one-click link a hand-delivered order gets.
    const token = signToken("audit-run", { d: o.domain, e: o.email, c: o.competitors, o: "audit" }, 14 * DAY);
    const outcome = await deliverAudit({ d: o.domain, e: o.email, c: o.competitors, o: "audit" }, {
      retryUrl: token ? `${SITE_URL}/api/audit?t=${token}` : null,
    });
    console.info(`[paddle] ${o.txn} audit for ${o.domain}: ${outcome}`);
    return;
  }

  const why = !o.isAudit
    ? "This payment isn't for the audit, so nothing was sent automatically."
    : !o.domain || !o.email
      ? `The payment has no website or email attached (it wasn't bought through the site's checkout page), so the audit couldn't start by itself. Ask the customer which website to check, then enter it with their email at ${SITE_URL}/thanks?offer=audit, which emails you a one-click link that runs it.`
      : `Email is switched off on the site, so the audit couldn't be delivered. Turn email on (GMAIL_USER and GMAIL_APP_PASSWORD in Vercel, then redeploy), then enter this customer's website and email at ${SITE_URL}/thanks?offer=audit to get the one-click run link.`;
  console.warn(`SEENVIA_ORDER_NEEDS_YOU ${o.txn}: ${why}`);
  if (!owner || !mailOn) return;
  await sendMail(
    noticeEmail(owner, {
      subject: `💰 Paddle payment ${o.total ?? ""} needs you · ${o.txn}`.replace(/\s+/g, " "),
      title: "A payment came in that needs you",
      rows: [
        ["Transaction", o.txn],
        ...(o.total ? ([["Amount", o.total]] as [string, string][]) : []),
        ...(o.items.length ? ([["Items", o.items.join(", ")]] as [string, string][]) : []),
        ...(o.domain ? ([["Website", o.domain]] as [string, string][]) : []),
        ...(o.email ? ([["Email", o.email]] as [string, string][]) : []),
      ],
      lines: [why, "The customer's name and email are on the transaction in Paddle: open Transactions and search for the ID above."],
      action: { href: PADDLE.sandbox ? "https://sandbox-vendors.paddle.com/" : "https://vendors.paddle.com/", label: "Open Paddle →" },
      ...(o.email ? { replyTo: o.email } : {}),
    }),
  );
}

export function GET() {
  return Response.json(
    { ok: true, configured: Boolean((process.env.PADDLE_WEBHOOK_SECRET ?? "").trim()), note: "Paddle posts payment events here." },
    { headers: { "cache-control": "no-store" } },
  );
}
