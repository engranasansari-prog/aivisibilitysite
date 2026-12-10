/**
 * Visitor stats: how many people come, which pages they read, and how many of
 * them scan, unlock a report, open the checkout and pay. Without it the only
 * signal is the leads that reach the inbox, which says nothing about the
 * visitors who left.
 *
 * Umami Cloud (free Hobby plan). It sets no cookies and stores no personal
 * data, so the site needs no consent banner for it. Set
 * NEXT_PUBLIC_UMAMI_WEBSITE_ID (Umami → Settings → Websites → Add website →
 * the Website ID) and redeploy; unset, no script loads at all.
 *
 * Counted only on the canonical host, so the spare Vercel projects, preview
 * builds and local runs never pollute the numbers, and with query strings
 * dropped, so `/checkout?domain=…` is recorded as `/checkout`.
 *
 * Events never carry what a visitor typed: no email, no website, no message.
 */

import { canonicalOrigin } from "./canonical";

export const UMAMI_ID = (process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID ?? "").trim();
export const UMAMI_SCRIPT = "https://cloud.umami.is/script.js";
/** The only host whose visits count. */
export const UMAMI_DOMAIN = new URL(canonicalOrigin()).hostname;

type EventData = Record<string, string | number | boolean>;

/** Records one event. Does nothing when analytics is off, blocked or still loading. */
export function track(event: string, data?: EventData): void {
  if (typeof window === "undefined") return;
  try {
    const umami = (window as unknown as { umami?: { track: (e: string, d?: EventData) => void } }).umami;
    umami?.track(event.slice(0, 50), data);
  } catch {
    // Stats must never break a form.
  }
}

/** A score as a coarse band, so the dashboard shows the spread without a number per business. */
export function scoreBand(score: number): string {
  if (score < 25) return "0-24";
  if (score < 50) return "25-49";
  if (score < 75) return "50-74";
  return "75-100";
}
