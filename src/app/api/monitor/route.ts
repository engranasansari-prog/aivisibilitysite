import { NextResponse, after } from "next/server";
import { webhookBody } from "@/lib/leads";
import { allowRecipient, leadInbox, mailKnownBroken, mailMode, sendMail } from "@/lib/mail";
import { monitorSignupEmail, noticeEmail } from "@/lib/emails";
import { normalizeDomain } from "@/lib/scan/engine";
import { keep } from "@/lib/store";
import { MONITOR_PRICE } from "@/lib/prices";
import { PAYMENT_LINK_FROM, PAYMENT_LINK_WITHIN } from "@/lib/order";
import { monitorOn, newPlan, savePlan } from "@/lib/monitor/plans";
import { adminUrl } from "@/lib/monitor/links";

/**
 * Monitor sign-up, from /monitor. Saves the plan as pending (lib/monitor),
 * emails the owner the sign-up with a one-click "first payment is in" link,
 * and tells the customer a payment link is coming. Nothing runs and nothing
 * is charged here: the owner's link starts the plan once it is paid.
 */

export const dynamic = "force-dynamic";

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
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (rateLimited(ip)) return NextResponse.json({ error: "Too many requests — try again shortly." }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  // Honeypot: real visitors never fill it.
  if (typeof body.website === "string" && body.website.length > 0) return NextResponse.json({ ok: true });

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!EMAIL_RE.test(email) || email.length > 320) return NextResponse.json({ error: "Enter a valid email address." }, { status: 422 });
  const domain = normalizeDomain(typeof body.domain === "string" ? body.domain : "");
  if (!domain) return NextResponse.json({ error: "Enter the website to watch, e.g. yourbrand.com" }, { status: 422 });
  const competitors = (Array.isArray(body.competitors) ? body.competitors : [])
    .filter((c): c is string => typeof c === "string")
    .map((c) => c.trim().slice(0, 80))
    .filter(Boolean)
    .slice(0, 5);

  if (!monitorOn()) {
    return NextResponse.json({ error: "Monitor can’t take sign-ups right now. Please message us from the contact page and we’ll set it up by hand." }, { status: 503 });
  }
  const plan = newPlan(domain, email, competitors);
  if (!(await savePlan(plan))) {
    return NextResponse.json({ error: "We couldn’t save your sign-up just now. Please try again in a minute." }, { status: 503 });
  }

  const lead = { kind: "monitor", email, company: domain, competitors, plan: plan.id, at: plan.createdAt };
  console.info(`TOWNTALK_LEAD ${JSON.stringify({ ...lead, unpaid: true })}`);
  const mailOn = mailMode() !== "off" && !mailKnownBroken();

  after(async () => {
    await keep("orders", { ...lead, offer: "monitor", unpaid: true });
    const owner = leadInbox();
    const start = adminUrl(plan.id, "start");
    if (owner) {
      await sendMail(
        noticeEmail(owner, {
          subject: `💰 New Monitor sign-up: ${domain} (send the ${MONITOR_PRICE} payment link)`,
          title: "New Monitor sign-up",
          rows: [
            ["Website", domain],
            ["Email", email],
            ["Competitors", competitors.length ? competitors.join(", ") : "none given"],
            ["Price", `${MONITOR_PRICE} a month`],
          ],
          lines: [
            `Send ${email} a ${PAYMENT_LINK_FROM} payment request for the first month (${MONITOR_PRICE}) within ${PAYMENT_LINK_WITHIN}; they were told it's coming.`,
            "Once it's paid, press the button: the plan starts and the first report runs and goes to them straight away. You'll get a copy, and a reminder a few days before each month's report to send the next payment request.",
          ],
          ...(start ? { action: { href: start, label: "First payment is in: start Monitor →" } } : {}),
          replyTo: email,
        }),
      );
    }
    if (mailOn && allowRecipient(email)) await sendMail(monitorSignupEmail(email, domain, MONITOR_PRICE));

    const webhook = process.env.LEADS_WEBHOOK_URL;
    if (webhook) {
      try {
        await fetch(webhook, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(webhookBody(webhook, `💰 Monitor sign-up (not paid yet: send the payment link): ${email} — ${domain}`, lead)),
          signal: AbortSignal.timeout(5000),
        });
      } catch (err) {
        console.error(`TOWNTALK_LEAD_DELIVERY_FAILED ${JSON.stringify(lead)}`, err);
      }
    }
  });

  return NextResponse.json({ ok: true, emailing: mailOn });
}
