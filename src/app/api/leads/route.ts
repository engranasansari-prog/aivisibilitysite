import { NextResponse } from "next/server";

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

  const webhook = process.env.LEADS_WEBHOOK_URL;
  if (webhook) {
    try {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          text: `${LABEL[kind]}: ${email}${name ? ` (${name}${company ? `, ${company}` : ""})` : company ? ` — ${company}` : ""}${message ? `\n${message}` : ""}`,
          lead,
        }),
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) throw new Error(`webhook responded ${res.status}`);
    } catch (err) {
      console.error("[leads] webhook delivery failed:", err);
      return NextResponse.json(
        { error: "We couldn't record that just now — please try again." },
        { status: 502 },
      );
    }
  } else {
    console.info("[leads] received (no LEADS_WEBHOOK_URL configured):", lead);
  }

  return NextResponse.json({ ok: true });
}
