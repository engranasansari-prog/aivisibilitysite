import { AUDIT_PRICE, MONITOR_PRICE } from "@/lib/prices";
import type { Metadata } from "next";
import Link from "next/link";
import ArticleShell from "@/components/ArticleShell";
import { BRAND } from "@/lib/theme";
import { LEGAL_UPDATED, REFUND_DAYS } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: `${BRAND} refunds any payment in full if you ask within ${REFUND_DAYS} days.`,
  alternates: { canonical: "/refunds" },
};

export default function RefundsPage() {
  return (
    <ArticleShell
      eyebrow="Legal"
      title="Refund Policy"
      lede={`Last updated: ${LEGAL_UPDATED}. If what you bought isn't useful to you, you get your money back.`}
    >
      <h2>{REFUND_DAYS} days, no questions asked</h2>
      <p>
        You can ask for a full refund of any payment within {REFUND_DAYS} days of making it. You
        don’t need to give a reason.
      </p>
      <ul>
        <li>
          <strong>AI Visibility Audit ({AUDIT_PRICE}, one time):</strong> ask within {REFUND_DAYS} days of
          paying and we refund the whole {AUDIT_PRICE}.
        </li>
        <li>
          <strong>Monitor ({MONITOR_PRICE} a month):</strong> each monthly payment can be refunded if
          you ask within {REFUND_DAYS} days of it. Cancel at any time from your plan page, and no
          more reports or payment links are sent.
        </li>
        <li>
          <strong>Done-for-you (monthly):</strong> each monthly payment can be refunded if you ask
          within {REFUND_DAYS} days of it. You can also cancel at any time, and you won’t be
          charged again.
        </li>
      </ul>

      <h2>How to ask</h2>
      <p>
        Reply to any email we’ve sent you, or send us a message through the{" "}
        <Link href="/contact">contact page</Link>, from the email you ordered with, and we’ll
        arrange it.
      </p>
      <p>
        The refund goes back through the payment provider you paid with, to the card or account
        you used. How long it takes to show up depends on your bank.
      </p>

      <h2>Your other rights</h2>
      <p>
        This policy doesn’t take away any rights you have under the consumer law where you live.
        See our <Link href="/terms">terms</Link> for the rest of how buying from us works.
      </p>
    </ArticleShell>
  );
}
