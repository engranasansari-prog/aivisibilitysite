/**
 * Every price the site quotes, in one place. OFFERS (content.ts), the order
 * page, the card checkout, the emails, the comparison pages, the trade pages
 * and the legal pages all read these, so changing a price is one edit here.
 *
 * Outside this file, only things that can't import it carry a price: the
 * explainer film (re-render it from the project files' explainer-video/) and
 * public/llms.txt. Update both by hand when a price changes.
 *
 * No imports on purpose: emails, PDFs and client components all read it.
 */

/** The AI Visibility Audit, one-time, in US dollars. */
export const AUDIT_USD = 199;
/** Done-for-you, per month, in US dollars. */
export const DFY_USD = 499;
/** Monitor, the monthly plan (lib/monitor), per month, in US dollars. */
export const MONITOR_USD = 39;

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

/** "$199" */
export const AUDIT_PRICE = usd(AUDIT_USD);
/** "$499" */
export const DFY_PRICE = usd(DFY_USD);
/** "$39" */
export const MONITOR_PRICE = usd(MONITOR_USD);
