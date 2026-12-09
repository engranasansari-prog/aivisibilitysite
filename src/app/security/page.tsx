import type { Metadata } from "next";
import Link from "next/link";
import ArticleShell from "@/components/ArticleShell";
import { BRAND } from "@/lib/theme";

export const metadata: Metadata = {
  title: "Security",
  description: `How ${BRAND} protects customer data: encryption, access control, and responsible disclosure.`,
  alternates: { canonical: "/security" },
};

export default function SecurityPage() {
  return (
    <ArticleShell
      eyebrow="Legal"
      title="Security"
      lede="Security is a product feature, not a page. Here's how we treat your data."
    >
      <h2>In transit and at rest</h2>
      <p>
        All traffic to {BRAND} is served over HTTPS/TLS. Customer data is encrypted at rest by
        our hosting providers.
      </p>

      <h2>Access control</h2>
      <ul>
        <li>Access to customer data is limited to what’s needed to deliver your scan, audit or fixes.</li>
        <li>API keys and passwords live in our host’s encrypted settings, never in code.</li>
      </ul>

      <h2>Data handling</h2>
      <ul>
        <li>We store the minimum needed to run your scans and reports.</li>
        <li>Data deletion requests are honored — see our <Link href="/privacy">privacy policy</Link>.</li>
      </ul>

      <h2>Responsible disclosure</h2>
      <p>
        Found a vulnerability? Please report it through the <Link href="/contact">contact page</Link>{" "}
        with enough detail to reproduce. We respond quickly, act on valid reports, and won’t
        pursue good-faith research.
      </p>
    </ArticleShell>
  );
}
