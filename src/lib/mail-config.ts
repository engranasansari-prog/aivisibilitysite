/**
 * Whether — and from where — the site can send email. Kept apart from
 * lib/mail.ts so pages can ask "is mail on?" without pulling the SMTP client
 * into their bundle. See lib/mail.ts for the environment variables.
 */
import { BRAND } from "./theme";

export type MailMode = "gmail" | "smtp" | "off";

export const gmailUser = () => {
  const u = (process.env.GMAIL_USER ?? "").trim();
  return u && !u.includes("@") ? `${u}@gmail.com` : u;
};

export function mailMode(): MailMode {
  if (gmailUser() && process.env.GMAIL_APP_PASSWORD) return "gmail";
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) return "smtp";
  return "off";
}

/** The address mail is sent from (also the default lead inbox). */
function senderAddress(): string {
  const m = mailMode();
  if (m === "gmail") return gmailUser();
  const from = (process.env.MAIL_FROM ?? "").trim();
  const inAngles = from.match(/<([^>]+)>/)?.[1];
  return inAngles ?? (from.includes("@") ? from : (process.env.SMTP_USER ?? "").trim());
}

/** Where lead notifications go. */
export function leadInbox(): string | null {
  if (mailMode() === "off") return null;
  return (process.env.LEADS_TO ?? "").trim() || senderAddress() || null;
}

export function fromHeader(): string {
  const explicit = (process.env.MAIL_FROM ?? "").trim();
  // Gmail rewrites any From that is not the authenticated account, so in
  // Gmail mode only the display name is ours to choose.
  if (explicit && mailMode() === "smtp") return explicit.includes("<") ? explicit : `"${BRAND}" <${explicit}>`;
  return `"${BRAND}" <${senderAddress()}>`;
}

