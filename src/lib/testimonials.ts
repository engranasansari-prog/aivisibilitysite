/**
 * What real customers said, shown on the home and pricing pages.
 *
 * EMPTY UNTIL THERE ARE REAL ONES, and the section hides itself while it is.
 * Never add a quote nobody said, a name that isn't the customer's, or a star
 * rating nobody gave: in the US that is a fake review under the FTC's 2024
 * rule (16 CFR 465), fined per review, and it is the one thing an owner
 * checking us out must be able to trust.
 *
 * Where entries come from: every audit email carries a "How did we do?" link
 * (/review). A customer's review arrives in the owner's inbox (and the store,
 * under towntalk:reviews) with the entry below already written out, to paste
 * here only if they ticked "you may publish this". Publish the bad ones too:
 * picking only the good is itself deceptive under the same rule.
 *
 * `free: true` marks a review from someone who got the audit free in return
 * for an honest review. The card then says so, as the FTC's endorsement
 * guides require for any review given something in return.
 *
 * No review structured data on purpose: Google ignores, and may act on,
 * star ratings a business publishes about itself on its own site.
 */

export type Testimonial = {
  /** Their words, unedited apart from spelling. */
  quote: string;
  /** As they gave it: "Sarah K." is fine. */
  name: string;
  /** "Owner", "Office manager"… */
  role?: string;
  business: string;
  city?: string;
  /** The stars they chose on the review form. */
  rating: 1 | 2 | 3 | 4 | 5;
  /** When they wrote it, YYYY-MM-DD. */
  date: string;
  /** What they bought: the audit or done-for-you. */
  bought: "audit" | "done-for-you";
  /** Got the audit free in return for an honest review: the card says so. */
  free?: boolean;
};

export const TESTIMONIALS: Testimonial[] = [];

/** Fewer than this and no average is shown: one 5-star "average" says nothing. */
export const MIN_FOR_AVERAGE = 3;

/** "4.8" from the reviews above, or null while there are too few. */
export function averageRating(list: Testimonial[] = TESTIMONIALS): string | null {
  if (list.length < MIN_FOR_AVERAGE) return null;
  const avg = list.reduce((n, t) => n + t.rating, 0) / list.length;
  return avg.toFixed(1);
}
