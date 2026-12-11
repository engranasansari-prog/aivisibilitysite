import nodemailer, { type Transporter } from "nodemailer";

/**
 * Outgoing email: the visitor's report, and every lead to the owner's inbox.
 *
 * Two ways to switch it on, both plain environment variables:
 *
 *   GMAIL_USER + GMAIL_APP_PASSWORD     the simplest — any Gmail or Google
 *                                       Workspace account with an app password
 *   SMTP_HOST + SMTP_USER + SMTP_PASS   any provider (Resend, Postmark, Brevo,
 *   [+ SMTP_PORT, MAIL_FROM]            SES, Zoho, …) over standard SMTP
 *
 * LEADS_TO sets where lead notifications go; it defaults to the sending
 * mailbox. With neither configured, mail is off and everything else keeps
 * working — leads are still logged and sent to LEADS_WEBHOOK_URL.
 */

import { fromHeader, gmailUser, mailMode, type MailMode } from "./mail-config";

export { leadInbox, mailMode, type MailMode } from "./mail-config";

let cached: { mode: MailMode; t: Transporter } | null = null;

function transporter(): Transporter | null {
  const mode = mailMode();
  if (mode === "off") return null;
  if (cached?.mode === mode) return cached.t;

  const timeouts = { connectionTimeout: 8_000, greetingTimeout: 8_000, socketTimeout: 15_000 };
  const t =
    mode === "gmail"
      ? nodemailer.createTransport({
          service: "gmail",
          // Google shows app passwords as four groups of four; people paste
          // them with the spaces. The password itself never contains any.
          auth: { user: gmailUser(), pass: (process.env.GMAIL_APP_PASSWORD ?? "").replace(/\s+/g, "") },
          ...timeouts,
        })
      : nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT) || 587,
          secure: Number(process.env.SMTP_PORT) === 465,
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
          ...timeouts,
        });
  cached = { mode, t };
  return t;
}

let verified: { at: number; ok: boolean; error: string | null } | null = null;

export type Mail = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  /** Files for the customer: the audit PDF, and llms.txt and JSON-LD they can upload as they are. */
  attachments?: { filename: string; content: string | Buffer; contentType?: string }[];
};

/** Sends one message. Never throws: returns whether it went. */
export async function sendMail(mail: Mail): Promise<boolean> {
  const t = transporter();
  if (!t) return false;
  try {
    await t.sendMail({ from: fromHeader(), ...mail });
    return true;
  } catch (err) {
    console.error(`TOWNTALK_MAIL_FAILED to=${mail.to} subject=${JSON.stringify(mail.subject)}`, err);
    if ((err as { code?: string })?.code === "EAUTH") {
      verified = { at: Date.now(), ok: false, error: "The mail server rejected the login — check the address and app password." };
    }
    return false;
  }
}

/**
 * True when the last login attempt on this instance failed — so the page does
 * not tell a visitor "a copy is on its way" when we already know it is not.
 * Never triggers a check itself; it only reads what is already known.
 */
export function mailKnownBroken(): boolean {
  return verified != null && !verified.ok && Date.now() - verified.at < 10 * 60_000;
}

/**
 * The report email goes to whatever address was typed into the form, so it is
 * capped — per address and per day — to keep the site's mailbox from being
 * turned against anyone. Gmail allows about 500 messages a day; the default
 * stays well inside that, leaving room for lead notifications.
 */
const MAIL_DAILY_LIMIT = Number(process.env.MAIL_DAILY_LIMIT) || 300;
const PER_ADDRESS_LIMIT = 5;
const sent = { day: "", total: 0, per: new Map<string, number>() };

export function allowRecipient(address: string): boolean {
  const today = new Date().toISOString().slice(0, 10);
  if (sent.day !== today) {
    sent.day = today;
    sent.total = 0;
    sent.per.clear();
  }
  const k = address.trim().toLowerCase();
  const n = sent.per.get(k) ?? 0;
  if (sent.total >= MAIL_DAILY_LIMIT || n >= PER_ADDRESS_LIMIT) return false;
  sent.total += 1;
  sent.per.set(k, n + 1);
  return true;
}

/**
 * Logs in to the mail server without sending anything, so /api/health can say
 * "the app password is wrong" before a visitor finds out the hard way.
 * Cached for ten minutes per instance.
 */

export async function verifyMail(): Promise<{ ok: boolean; error: string | null } | null> {
  const t = transporter();
  if (!t) return null;
  // A good login is trusted for ten minutes; a bad one is re-checked after a
  // minute, so fixing the password shows up here almost immediately.
  if (verified && Date.now() - verified.at < (verified.ok ? 10 * 60_000 : 60_000)) return verified;
  try {
    await Promise.race([
      t.verify(),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timed out")), 9_000)),
    ]);
    verified = { at: Date.now(), ok: true, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    verified = {
      at: Date.now(),
      ok: false,
      error: /535|534|Username and Password not accepted|Invalid login|auth/i.test(msg)
        ? "The mail server rejected the login — check the address and app password."
        : `Could not reach the mail server (${msg.slice(0, 120)}).`,
    };
  }
  return verified;
}
