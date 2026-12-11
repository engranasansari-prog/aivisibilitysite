import { BRAND } from "@/lib/theme";

/**
 * Who the customer buys from, how they pay, and the refund window. Terms,
 * Privacy, /refunds, the pricing guarantee and the refund FAQ all quote these.
 *
 * Change a value here and every page that quotes it follows.
 */

/** The owner's legal name: a sole proprietor, trading as BRAND. */
export const LEGAL_NAME = "Muhammad Anas Ansari";

/** "Muhammad Anas Ansari, trading as TownTalk AI" */
export const SELLER = `${LEGAL_NAME}, trading as ${BRAND}`;

/**
 * Postal address shown in the Privacy notice. Empty until the owner supplies
 * it; the page then says it's available on request rather than printing a
 * placeholder.
 */
export const LEGAL_ADDRESS = "";

/** Days a customer has to ask for a refund. */
export const REFUND_DAYS = 14;

/** Date shown as "Last updated" on Terms, Privacy and Refunds. */
export const LEGAL_UPDATED = "December 10, 2026";

/**
 * Who takes the money. Orders are paid through a payment request the owner
 * sends by email: the customer pays on the provider's own secure page by card
 * or bank transfer, so this site never handles card details. Change it here
 * (and in lib/order.ts) when another provider takes over.
 */
export const PAYMENT_PROVIDER = {
  name: "Payoneer",
  privacy: "https://pubs.payoneer.com/legal/PrivacyPolicy.pdf",
} as const;
