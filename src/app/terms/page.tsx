import type { Metadata } from "next";
import Link from "next/link";
import ArticleShell from "@/components/ArticleShell";
import { BRAND } from "@/lib/theme";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `The terms that govern use of the ${BRAND} website and services.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <ArticleShell
      eyebrow="Legal"
      title="Terms of Service"
      lede="Last updated: August 14, 2026. Plain-English terms for using the site and the service."
    >
      <h2>The service</h2>
      <p>
        {BRAND} provides AI-visibility software and services: scanning how AI assistants describe
        businesses, benchmarking against competitors, and optimization guidance or done-for-you
        work. Free scans shown on the website are illustrative baselines, not a guarantee of any
        specific result inside third-party AI systems.
      </p>

      <h2>Acceptable use</h2>
      <ul>
        <li>Provide accurate information when you order, so your audit reaches you.</li>
        <li>Only scan domains you own or are authorized to represent.</li>
        <li>Don’t abuse, probe or disrupt the service or use it to violate any law.</li>
      </ul>

      <h2>Billing</h2>
      <p>
        Prices are in USD. The AI Visibility Audit is a one-time payment and does not renew.
        Done-for-you service is billed monthly and can be cancelled anytime — cancellation stops
        future renewals. Payments are processed by Stripe; we never see or store your card details.
      </p>

      <h2>No guarantees about third-party AI systems</h2>
      <p>
        AI assistants are operated by third parties and change constantly. We measure and improve
        the probability of being mentioned; we cannot and do not guarantee specific placements,
        mentions or citations.
      </p>

      <h2>Liability</h2>
      <p>
        The service is provided “as is.” To the maximum extent permitted by law, {BRAND}’s
        aggregate liability is limited to the amounts you paid in the twelve months before the
        claim.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about these terms? Use the <Link href="/contact">contact page</Link>.
      </p>
    </ArticleShell>
  );
}
