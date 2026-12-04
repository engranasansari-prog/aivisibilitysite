import type { Metadata } from "next";
import Link from "next/link";
import ArticleShell from "@/components/ArticleShell";
import { BRAND } from "@/lib/theme";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${BRAND} collects, uses and protects your information.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <ArticleShell
      eyebrow="Legal"
      title="Privacy Policy"
      lede="Last updated: August 14, 2026. The short version: we collect the minimum we need to run the service, we don't sell your data, and you can ask us to delete it."
    >
      <h2>Information we collect</h2>
      <ul>
        <li>
          <strong>Account and contact details</strong> you give us — name, work email, company —
          when you run a scan, order an audit, book a call, or join a waitlist. Card payments are
          handled by Stripe; we never receive your card details.
        </li>
        <li>
          <strong>Scan inputs</strong> such as domains and category questions you submit, which
          we use to produce visibility reports.
        </li>
        <li>
          <strong>Usage data</strong> (pages viewed, features used) to improve the product.
        </li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To provide and improve the {BRAND} platform and services.</li>
        <li>To respond to enquiries and send content you asked for.</li>
        <li>
          To email you a scan report when you ask for one — once. Asking for a report does not put
          you on a mailing list.
        </li>
        <li>To secure the service and prevent abuse.</li>
      </ul>

      <h2>What we don’t do</h2>
      <ul>
        <li>We do not sell your personal information.</li>
        <li>We do not share it with third parties except processors needed to run the service.</li>
      </ul>

      <h2>Retention & your rights</h2>
      <p>
        We keep personal data only as long as needed for the purposes above. You can request
        access, correction or deletion of your data at any time via our{" "}
        <Link href="/contact">contact form</Link>. If you are in a jurisdiction with specific privacy
        rights (e.g. CCPA/CPRA, GDPR), we honor the rights those laws grant you.
      </p>

      <h2>Contact</h2>
      <p>
        Privacy questions? Reach us through the <Link href="/contact">contact page</Link>.
      </p>
    </ArticleShell>
  );
}
