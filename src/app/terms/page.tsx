import type { Metadata } from "next";
import Link from "next/link";
import ArticleShell from "@/components/ArticleShell";
import { BRAND } from "@/lib/theme";
import { LEGAL_UPDATED, PAYMENT_PROVIDER, REFUND_DAYS, SELLER } from "@/lib/legal";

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
      lede={`Last updated: ${LEGAL_UPDATED}. Plain-English terms for using the site and the service.`}
    >
      <h2>Who you’re dealing with</h2>
      <p>
        These terms are an agreement between you and {SELLER} (“{BRAND}”, “we”, “us”). By using
        this website, running a scan or buying from us, you agree to them. If you keep using the
        service after we update these terms, you agree to the updated version.
      </p>

      <h2>The service</h2>
      <p>
        {BRAND} provides AI-visibility software and services: asking AI assistants how they
        describe and recommend businesses, comparing the answers with competitors, and writing or
        making the fixes. Scan and audit results describe what the assistants answered when we
        asked them. They are not a promise of any future answer.
      </p>

      <h2>Ordering and payment</h2>
      <p>
        You buy from {SELLER}. When you order on our website, nothing is charged: we email you a
        secure payment link from {PAYMENT_PROVIDER.name}, our payment provider, and you pay on its
        page by card or bank transfer. {PAYMENT_PROVIDER.name} handles the payment itself, so we
        never see or store your card details. We start work once your payment has arrived.
      </p>
      <ul>
        <li>Prices are in US dollars ($).</li>
        <li>The AI Visibility Audit is a one-time payment and does not renew.</li>
        <li>
          Monitor is billed monthly, by a payment link we send a few days before each monthly
          report. It does not renew by itself: a month that isn’t paid pauses it. You can cancel at
          any time from your plan page.
        </li>
        <li>
          Done-for-you is billed monthly, by a payment link we send for each month. You can
          cancel at any time, and cancelling stops all future payments.
        </li>
        <li>
          You can ask for a refund within {REFUND_DAYS} days of paying. Our{" "}
          <Link href="/refunds">refund policy</Link> explains how.
        </li>
      </ul>

      <h2>Acceptable use</h2>
      <p>You agree not to use {BRAND}, or anything it produces:</p>
      <ul>
        <li>for anything unlawful, fraudulent or deceptive, or to send spam;</li>
        <li>to infringe anyone’s copyright, trademarks or other rights;</li>
        <li>to probe, attack, overload or get around the security of the service;</li>
        <li>to scan or represent a business you aren’t authorized to act for;</li>
        <li>
          to create hateful, harassing or sexual content about real people, deepfakes or malware,
          or to publish someone’s personal information;
        </li>
        <li>to try to make the AI models we use ignore their safeguards.</li>
      </ul>

      <h2>Your inputs and our AI-written output</h2>
      <p>
        You’re responsible for what you give us (domains, competitor names, details about your
        business) and for having the right to share it. Our reports and drafted fixes, such as
        llms.txt files, structured data and FAQ answers, are written with the help of AI models
        and can contain mistakes. Check them before you publish them. They are not legal, medical,
        financial or other professional advice.
      </p>
      <p>
        Once you’ve paid, you may use, change and publish the reports and fixes we deliver for your
        business. The service itself, including our software, website, brand and methods, stays
        ours. We may refuse or remove requests and content that break these terms. If you think
        something on our site or in our output infringes your rights, tell us through the{" "}
        <Link href="/contact">contact page</Link> and we will review it and take it down where
        appropriate.
      </p>

      <h2>No guarantees about AI assistants or uptime</h2>
      <p>
        AI assistants are run by third parties and change constantly. We measure and work to raise
        the chance of your business being mentioned, but we cannot guarantee any specific
        placement, mention or citation. We also work to keep {BRAND} available, but we can’t promise
        it will be uninterrupted or error-free.
      </p>

      <h2>Suspension and termination</h2>
      <p>
        We may suspend or end your access if you seriously or repeatedly break these terms, if a
        payment fails or is reversed, or if we see a security or fraud risk. You can stop using
        the service at any time.
      </p>

      <h2>Liability</h2>
      <p>
        The service is provided “as is.” To the maximum extent permitted by law, our total
        liability is limited to the amount you paid us in the twelve months before the claim.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about these terms? Use the <Link href="/contact">contact page</Link>.
      </p>
    </ArticleShell>
  );
}
