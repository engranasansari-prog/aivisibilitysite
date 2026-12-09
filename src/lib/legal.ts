import { BRAND } from "@/lib/theme";

/**
 * Who the customer contracts with, and the payment terms every legal page
 * quotes. Paddle reviews these pages before it lets the site take payments:
 * it wants the seller's exact legal name in the Terms and the Privacy notice,
 * a postal address in the Privacy notice, a refund window of 14-90 days, and
 * a line naming Paddle as the Merchant of Record.
 *
 * Change a value here and every page that quotes it follows.
 */

/** The owner's legal name: a sole proprietor, trading as BRAND. */
export const LEGAL_NAME = "Muhammad Anas Ansari";

/** "Muhammad Anas Ansari, trading as SeenVia AI" */
export const SELLER = `${LEGAL_NAME}, trading as ${BRAND}`;

/**
 * Postal address shown in the Privacy notice. Paddle requires one.
 * Empty until the owner supplies it; the page then says it's available on
 * request rather than printing a placeholder.
 */
export const LEGAL_ADDRESS = "";

/** Days a customer has to ask for a refund. Paddle accepts 14 to 90. */
export const REFUND_DAYS = 14;

/** Date shown as "Last updated" on Terms, Privacy and Refunds. */
export const LEGAL_UPDATED = "December 10, 2026";

export const PADDLE = {
  /** Where buyers manage orders and ask Paddle for a refund. */
  buyerPortal: "https://paddle.net",
  buyerTerms: "https://www.paddle.com/legal/buyer-terms",
  privacy: "https://www.paddle.com/legal/privacy",
} as const;
