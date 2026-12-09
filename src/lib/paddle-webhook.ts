import { createHmac, timingSafeEqual } from "node:crypto";
import { normalizeDomain } from "@/lib/scan/engine";
import { TXN_RE } from "@/lib/paddle";

/**
 * Paddle's payment webhook, the two questions it has to answer: did this
 * really come from Paddle, and is it an audit we can deliver by ourselves?
 *
 * Kept apart from the route so the self-test can check both without a server.
 */

/** Paddle's own SDKs allow 5s; 5 minutes leaves room for clock drift and is what most payment webhooks use. */
const TOLERANCE_S = 300;

/**
 * Checks the `Paddle-Signature` header (`ts=…;h1=…`): an HMAC-SHA256 of
 * `${ts}:${rawBody}` keyed with the notification destination's secret.
 * The body must be the exact bytes Paddle sent, before any JSON parsing.
 * More than one h1 can appear while a secret is being rotated; any match wins.
 */
export function verifyPaddleSignature(raw: string, header: string | null, secret: string, nowS = Date.now() / 1000): boolean {
  if (!header || !secret) return false;
  let ts = "";
  const sigs: string[] = [];
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    const v = part.slice(i + 1).trim();
    if (k === "ts") ts = v;
    else if (k === "h1") sigs.push(v);
  }
  if (!/^\d{9,11}$/.test(ts) || !sigs.length) return false;
  if (Math.abs(nowS - Number(ts)) > TOLERANCE_S) return false;
  const want = createHmac("sha256", secret).update(`${ts}:${raw}`).digest();
  return sigs.some((h) => {
    if (!/^[0-9a-f]{64}$/i.test(h)) return false;
    const got = Buffer.from(h, "hex");
    return got.length === want.length && timingSafeEqual(got, want);
  });
}

/** A completed Paddle transaction, reduced to what delivery and the owner's email need. */
export type PaidOrder = {
  txn: string;
  /** True when the audit's price is among the items. */
  isAudit: boolean;
  /** What was bought, by the price's description or name, for the owner's email. */
  items: string[];
  /** e.g. "$199.00", or "199.00 EUR"; null when Paddle sent no totals. */
  total: string | null;
  /** From the checkout's custom data — what the customer typed on our checkout page. */
  domain: string | null;
  email: string | null;
  competitors: string[];
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ZERO_DECIMAL = new Set(["JPY", "KRW"]);

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

function money(amount: unknown, currency: unknown): string | null {
  const units = Number(amount);
  const code = str(currency).toUpperCase();
  if (!Number.isFinite(units) || !/^[A-Z]{3}$/.test(code)) return null;
  const value = ZERO_DECIMAL.has(code) ? String(units) : (units / 100).toFixed(2);
  return code === "USD" ? `$${value}` : `${value} ${code}`;
}

/**
 * Reads the `data` of a `transaction.completed` event. Returns null for
 * anything that isn't a transaction. Never trusts the custom data beyond what
 * it can validate: a bad website or email just means it isn't delivered
 * automatically, and the owner is told instead.
 */
export function paidOrderFrom(data: unknown, auditPriceId: string): PaidOrder | null {
  const t = obj(data);
  const txn = str(t.id);
  if (!TXN_RE.test(txn)) return null;

  const items = (Array.isArray(t.items) ? t.items : []).map((i) => obj(obj(i).price));
  const priceIds = items.map((p) => str(p.id)).filter(Boolean);
  const custom = obj(t.custom_data);
  const email = str(custom.email).slice(0, 320);
  const rawCompetitors: unknown[] = Array.isArray(custom.competitors)
    ? custom.competitors
    : str(custom.competitors).split(/[,\n]/);
  const totals = obj(obj(t.details).totals);

  return {
    txn,
    isAudit: priceIds.includes(auditPriceId),
    items: items.map((p) => str(p.description) || str(p.name) || str(p.id)).filter(Boolean),
    total: money(totals.grand_total ?? totals.total, t.currency_code),
    domain: normalizeDomain(custom.domain),
    email: EMAIL_RE.test(email) ? email : null,
    competitors: rawCompetitors
      .map((c) => str(c).slice(0, 80))
      .filter(Boolean)
      .slice(0, 5),
  };
}
