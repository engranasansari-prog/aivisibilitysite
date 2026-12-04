import { NextResponse } from "next/server";
import { webhookBody } from "@/lib/leads";

/**
 * Lead capture endpoint (contact form + newsletter).
 *
 * Validates and, when LEADS_WEBHOOK_URL is configured (Slack incoming
 * webhook, Zapier/Make hook, CRM endpoint, …), forwards the lead there.
 * Without a webhook it accepts and logs, so the UX works out of the box —
 * configure the env var in production to actually receive leads.
 */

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
  const KINDS = ["newsletter", "contact", "scan_report", "scan_request"] as const;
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

  const lead = { kind, email, name, company, message, at: new Date().toISOString() };
  const LABEL: Record<Kind, string> = {
    scan_request: "🔥 Scan requested",
    scan_report: "🔥 Full report unlocked",
    contact: "New contact",
    newsletter: "Newsletter signup",
  };

  // Logged first, always, as one greppable line. Without a webhook this is
  // the only record — and on Vercel Hobby runtime logs are kept for one hour,
  // so it is a safety net, not storage. It used to be skipped when a webhook
  // was configured and then failed, which lost the lead outright.
  console.info(`SEENVIA_LEAD ${JSON.stringify(lead)}`);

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
      // The visitor did everything right; a broken webhook is ours to fix.
      // Answering "we couldn't record that" made them think they had failed,
      // and nothing retried the delivery anyway. The full lead is in the log
      // line above, so flag it loudly and let the visitor carry on.
      console.error(`SEENVIA_LEAD_DELIVERY_FAILED ${JSON.stringify(lead)}`, err);
    }
  }

  return NextResponse.json({ ok: true });
}
