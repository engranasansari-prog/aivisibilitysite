import { signToken, verifyToken } from "@/lib/scan/sign";
import { SITE_URL } from "@/lib/site";
import type { Testimonial } from "@/lib/testimonials";

/**
 * Reviews come only from customers: every audit email (and its 30-day
 * re-check) carries a signed link to /review/<token> holding the website and
 * the customer's email. Only this server can mint one, so a review on the
 * site is always from someone who really got an audit, and no database is
 * needed to know who.
 *
 * `f`: the audit was free in return for an honest review (the owner chose
 * that on the run page), so the published review says so.
 */
export type ReviewToken = { d: string; e: string; f?: 1 };

const PURPOSE = "review";
/** A year: long enough for a customer to come back after seeing results. */
const VALID_MS = 365 * 24 * 60 * 60 * 1000;

export function reviewUrl(t: { d: string; e: string; free?: boolean }): string | null {
  const token = signToken(PURPOSE, { d: t.d, e: t.e, ...(t.free ? { f: 1 } : {}) }, VALID_MS);
  return token ? `${SITE_URL}/review/${token}` : null;
}

export const readReviewToken = (token: unknown) => verifyToken<ReviewToken>(PURPOSE, token);

/** What the form sends, once checked. */
export type ReviewInput = {
  rating: 1 | 2 | 3 | 4 | 5;
  quote: string;
  name: string;
  role: string;
  business: string;
  city: string;
  /** Ticked "you may publish this with my name and business". */
  publish: boolean;
};

export const QUOTE_MIN = 20;
export const QUOTE_MAX = 700;

const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** The form's fields, checked; a string says what is wrong. */
export function parseReview(body: Record<string, unknown>): ReviewInput | string {
  const rating = Number(body.rating);
  if (![1, 2, 3, 4, 5].includes(rating)) return "Choose from 1 to 5 stars.";
  const quote = text(body.quote, QUOTE_MAX + 50);
  if (quote.length < QUOTE_MIN) return `Write a sentence or two (at least ${QUOTE_MIN} characters).`;
  if (quote.length > QUOTE_MAX) return `Keep it under ${QUOTE_MAX} characters.`;
  const name = text(body.name, 80);
  if (!name) return "Add your name, or your first name and an initial.";
  const business = text(body.business, 120);
  if (!business) return "Add your business name.";
  return {
    rating: rating as ReviewInput["rating"],
    quote,
    name,
    role: text(body.role, 80),
    business,
    city: text(body.city, 80),
    publish: body.publish === true,
  };
}

/**
 * The entry for lib/testimonials.ts, written out for the owner's email, so
 * publishing a review is a paste rather than a retype (and a retype is how a
 * quote gets "improved").
 */
export function testimonialEntry(r: ReviewInput, t: ReviewToken, date = new Date()): string {
  const entry: Testimonial = {
    quote: r.quote,
    name: r.name,
    ...(r.role ? { role: r.role } : {}),
    business: r.business,
    ...(r.city ? { city: r.city } : {}),
    rating: r.rating,
    date: date.toISOString().slice(0, 10),
    bought: "audit",
    ...(t.f ? { free: true } : {}),
  };
  const lines = Object.entries(entry).map(([k, v]) => `    ${k}: ${JSON.stringify(v)},`);
  return `  {\n${lines.join("\n")}\n  },`;
}
