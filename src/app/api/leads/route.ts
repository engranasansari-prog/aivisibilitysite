import { NextResponse, after } from "next/server";
import { webhookBody } from "@/lib/leads";
import { allowRecipient, leadInbox, mailKnownBroken, mailMode, sendMail } from "@/lib/mail";
import { leadEmail, orderConfirmationEmail, reportEmail } from "@/lib/emails";
import { signToken, verifyReport } from "@/lib/scan/sign";
import { normalizeDomain, runScan } from "@/lib/scan/engine";
import { SITE_URL } from "@/lib/site";
import { TXN_RE } from "@/lib/paddle";
import { keep } from "@/lib/store";
import { isError, isQueued, type ScanReport } from "@/lib/scan/types";

/**
 * Lead capture: contact form, newsletter, and the two scan forms.
 *
 * Every lead is (1) logged as one greppable line, (2) emailed to the owner
 * when mail is configured, and (3) posted to LEADS_WEBHOOK_URL when that is
 * set. A visitor who asks for their report gets it by email — the signed
 * report they were shown, or, if the scan could not run when they asked, a
 * fresh one run for them in the background.
 *
 * Delivery happens after the response, so the visitor never waits on an SMTP
 * server or a webhook, and a broken one can never make the form say "failed".
 */

// The background work can include a full scan (~25s) plus sending mail.
export const maxDuration = 60;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Best-effort in-memory rate limit (per serverless instance).
const hits = new Map<string, { n: number; t: number }>();
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now - h.t > WINDOW_MS) {
    hits.set(ip, { n: 1, t: now });
    return false;
  }
  h.n += 1;
  return h.n > MAX_PER_WINDOW;
}

type Lead = {
  kind?: unknown;
  email?: unknown;
  name?: unknown;
  company?: unknown;
  message?: unknown;
  /** The signed report shown on screen, for kind "scan_report". */
  report?: unknown;
  sig?: unknown;
  /** Orders: which offer was paid for, and competitors to watch. */
  offer?: unknown;
  competitors?: unknown;
  /** Orders paid through the site's Paddle checkout: the transaction ID. */
  txn?: unknown;
  website?: unknown; // honeypot — real users never fill it
};

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests — try again shortly." }, { status: 429 });
  }

  let body: Lead;
  try {
    body = (await req.json()) as Lead;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  // Honeypot: silently accept bot submissions without doing anything.
  if (typeof body.website === "string" && body.website.length > 0) {
    return NextResponse.json({ ok: true });
  }

  // Every kind the site actually sends. This used to collapse anything that
  // wasn't "newsletter" into "contact" — so a visitor who ran a scan and then
  // asked for their full report, the warmest lead the site produces, arrived
  // indistinguishable from someone asking a general question.
  const KINDS = ["newsletter", "contact", "scan_report", "scan_request", "order", "waitlist"] as const;
  type Kind = (typeof KINDS)[number];
  const kind: Kind = (KINDS as readonly string[]).includes(String(body.kind))
    ? (body.kind as Kind)
    : "contact";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 200) : "";
  const company = typeof body.company === "string" ? body.company.trim().slice(0, 200) : "";
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 4000) : "";

  if (!EMAIL_RE.test(email) || email.length > 320) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 422 });
  }
  if (kind === "contact" && !message) {
    return NextResponse.json({ error: "Tell us a bit about what you need." }, { status: 422 });
  }
  const orderDomain = kind === "order" ? normalizeDomain(company) : null;
  if (kind === "order" && !orderDomain) {
    return NextResponse.json({ error: "Enter the website to audit, e.g. yourbrand.com" }, { status: 422 });
  }
  const offer = body.offer === "done-for-you" ? "done-for-you" : "audit";
  const competitors = (Array.isArray(body.competitors) ? body.competitors : [])
    .filter((c): c is string => typeof c === "string")
    .map((c) => c.trim().slice(0, 80))
    .filter(Boolean)
    .slice(0, 5);
  // Not proof of payment (anyone can post this): it tells the owner which
  // Paddle transaction to look at. Proof comes from Paddle's signed webhook.
  const txn = kind === "order" && typeof body.txn === "string" && TXN_RE.test(body.txn) ? body.txn : null;
  // With the webhook set up, /api/paddle delivers Paddle orders by itself, so
  // the customer isn't sent an "order received" email minutes before the
  // audit itself arrives, and the owner's run link is only the fallback.
  const autoDelivery = txn != null && offer === "audit" && Boolean((process.env.PADDLE_WEBHOOK_SECRET ?? "").trim());

  const lead = { kind, email, name, company, message, at: new Date().toISOString() };
  const LABEL: Record<Kind, string> = {
    scan_request: "🔥 Scan requested",
    scan_report: "🔥 Full report unlocked",
    contact: "New contact",
    newsletter: "Newsletter signup",
    order: "💰 New paid order",
    waitlist: "Monitor waitlist",
  };

  // Logged first, always, as one greppable line — the record of last resort
  // if both mail and the webhook are down. (Vercel Hobby keeps runtime logs
  // for an hour, so this is a safety net, not storage.)
  console.info(`SEENVIA_LEAD ${JSON.stringify(txn ? { ...lead, txn } : lead)}`);

  const mailOn = mailMode() !== "off" && !mailKnownBroken();

  // Only a report this server signed is emailed — otherwise this endpoint
  // would deliver any content to any address from the site's own mailbox.
  let report: ScanReport | null = null;
  if (kind === "scan_report" && body.report != null) {
    if (verifyReport(body.report, body.sig)) report = body.report;
    else console.warn(`[leads] report for ${company} failed signature check — not emailing it`);
  }
  const emailing = mailOn && report != null && allowRecipient(email);
  // A requested scan is run in the background and emailed when it finishes.
  const scanning = mailOn && kind === "scan_request" && company.length > 0 && allowRecipient(email);

  after(async () => {
    let visitorEmailed = false;
    let fresh: ScanReport | null = null;
    let note: string | null = null;

    if (emailing && report) {
      visitorEmailed = await sendMail(reportEmail(report, email));
      if (!visitorEmailed) note = "Emailing their report failed — see SEENVIA_MAIL_FAILED in the logs.";
    }

    // A permanent copy, when the store is connected (lib/store.ts): the
    // log line above lasts an hour on Vercel Hobby.
    await keep("leads", txn ? { ...lead, txn } : lead);

    let rescanUrl: string | null = null;
    if (scanning) {
      try {
        const outcome = await runScan(company, { deferred: true });
        if (isError(outcome)) note = `The scan couldn't run automatically: ${outcome.error}`;
        else if (isQueued(outcome))
          note =
            outcome.reason === "budget"
              ? "Today's scan allowance (or Gemini's free quota) is used up, so it couldn't run yet."
              : outcome.reason === "busy"
                ? "The assistants didn't answer when we tried again, so it couldn't run yet."
                : "No assistant keys are configured, so this couldn't run automatically.";
        else {
          fresh = outcome;
          visitorEmailed = await sendMail(reportEmail(outcome, email, { requested: true }));
          if (!visitorEmailed) note = "The scan ran but emailing it failed — see the logs.";
        }
      } catch (err) {
        console.error("[leads] background scan failed", err);
        note = "The scan failed in the background.";
      }
      // Not sent: the owner gets a one-click link that runs it again later
      // and emails the visitor, instead of doing it by hand.
      const d = normalizeDomain(company);
      if (!visitorEmailed && !fresh && d) {
        const t = signToken("scan-run", { d, e: email }, 7 * 24 * 60 * 60 * 1000);
        rescanUrl = t ? `${SITE_URL}/api/rescan?t=${t}` : null;
      }
    }

    const inbox = leadInbox();
    if (kind === "order" && orderDomain) {
      // The owner gets a one-click link that runs this customer's audit and
      // emails it to them. Signed, so only this server can mint one.
      const token = signToken(
        "audit-run",
        { d: orderDomain, e: email, c: competitors, o: offer },
        14 * 24 * 60 * 60 * 1000,
      );
      const runUrl = token ? `${SITE_URL}/api/audit?t=${token}` : null;
      if (inbox) {
        await sendMail(
          leadEmail({ ...lead, company: orderDomain }, inbox, {
            runUrl,
            offer: offer === "audit" ? "AI Visibility Audit ($199)" : "Done-for-you",
            txn,
            autoDelivery,
          }),
        );
      }
      if (mailOn && !autoDelivery && allowRecipient(email)) await sendMail(orderConfirmationEmail(email, orderDomain, offer));
    } else if (inbox) {
      await sendMail(leadEmail(lead, inbox, { report: report ?? fresh, visitorEmailed, note, rescanUrl }));
    }

    const webhook = process.env.LEADS_WEBHOOK_URL;
    if (webhook) {
      const who = name ? ` (${name}${company ? `, ${company}` : ""})` : company ? ` — ${company}` : "";
      const summary = `${LABEL[kind]}: ${email}${who}${message ? `\n${message}` : ""}`;
      try {
        const res = await fetch(webhook, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(webhookBody(webhook, summary, lead)),
          signal: AbortSignal.timeout(5000),
        });
        if (!res.ok) throw new Error(`webhook responded ${res.status}`);
      } catch (err) {
        // The full lead is in the log line above; flag the failed delivery.
        console.error(`SEENVIA_LEAD_DELIVERY_FAILED ${JSON.stringify(lead)}`, err);
      }
    }
  });

  // `emailing` lets the page say "a copy is on its way" only when one is.
  return NextResponse.json({ ok: true, emailing: emailing || scanning || (kind === "order" && mailOn) });
}
