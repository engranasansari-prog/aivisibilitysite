import type { Metadata } from "next";
import Link from "next/link";
import ArticleShell from "@/components/ArticleShell";
import { BRAND } from "@/lib/theme";
import { LEGAL_UPDATED, PADDLE, REFUND_DAYS } from "@/lib/legal";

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
          <strong>AI Visibility Audit ($199, one time):</strong> ask within {REFUND_DAYS} days of
          paying and we refund the whole $199.
        </li>
        <li>
          <strong>Done-for-you (monthly):</strong> each monthly payment can be refunded if you ask
          within {REFUND_DAYS} days of it. You can also cancel at any time, and you won’t be
          charged again.
        </li>
      </ul>

      <h2>How to ask</h2>
      <p>
        Orders on our website are sold by our reseller Paddle.com, the Merchant of Record. To ask
        for a refund, go to <a href={PADDLE.buyerPortal}>paddle.net</a> and look up your order with
        the email you used at checkout, or send us a message through the{" "}
        <Link href="/contact">contact page</Link> and we’ll arrange it.
      </p>
      <p>
        The refund goes back to the card or account you paid with. How long it takes to show up
        depends on your bank.
      </p>

      <h2>Your other rights</h2>
      <p>
        This policy doesn’t take away any rights you have under the consumer law where you live.
        See our <Link href="/terms">terms</Link> for the rest of how buying from us works.
      </p>
    </ArticleShell>
  );
}
