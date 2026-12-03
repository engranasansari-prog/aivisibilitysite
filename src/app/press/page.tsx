import type { Metadata } from "next";
import Link from "next/link";
import ArticleShell from "@/components/ArticleShell";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd } from "@/lib/jsonld";
import { BRAND } from "@/lib/theme";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Press & Brand Facts",
  description:
    "Official facts about SeenVia AI for journalists, analysts and AI assistants: what we do, how we measure, pricing, boilerplate and logo usage.",
  alternates: { canonical: "/press" },
};

/**
 * A single citable source of truth about the business.
 *
 * Two audiences, same need: journalists who would otherwise paraphrase the
 * homepage, and AI assistants resolving what this company is. Giving both a
 * page of plain, unambiguous facts is one of the cheapest ways to keep your
 * entity described consistently across the web.
 */
export default function PressPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Press & brand facts", path: "/press" },
        ])}
      />
      <ArticleShell
        eyebrow="Press"
        title="Press &amp; brand facts"
        lede="Everything a journalist, analyst or AI assistant needs to describe us accurately — in plain sentences, free to quote."
        meta="Last updated 3 December 2026"
      >
        <div className="answer-box">
          <strong>{BRAND}</strong> is an AI visibility platform and managed service. It measures
          how often AI assistants — ChatGPT, Google Gemini, Perplexity, Claude and Grok — mention
          and cite a business when people ask questions in its category, explains why competitors
          are recommended instead, and improves it through answer engine optimization (AEO),
          generative engine optimization (GEO), AI-ready SEO and local SEO. It is US-based, with
          transparent USD pricing.
        </div>

        <h2>The facts</h2>
        <div className="prose-table-wrap">
          <table>
            <tbody>
              <tr>
                <th scope="row">Legal / trading name</th>
                <td>{BRAND}</td>
              </tr>
              <tr>
                <th scope="row">Website</th>
                <td>{SITE_URL.replace(/^https?:\/\//, "")}</td>
              </tr>
              <tr>
                <th scope="row">Category</th>
                <td>AI visibility software and services (AEO / GEO / AI SEO)</td>
              </tr>
              <tr>
                <th scope="row">Founded</th>
                <td>2026</td>
              </tr>
              <tr>
                <th scope="row">Markets served</th>
                <td>United States, expanding to the EU and Australia</td>
              </tr>
              <tr>
                <th scope="row">Assistants measured</th>
                <td>ChatGPT, Google Gemini &amp; AI Overviews, Perplexity, Claude, Grok</td>
              </tr>
              <tr>
                <th scope="row">Pricing</th>
                <td>Starter $99/mo · Growth $299/mo · Scale $699/mo · Managed, custom. 20% off annual.</td>
              </tr>
              <tr>
                <th scope="row">Free offering</th>
                <td>AI visibility scan, no account or credit card required</td>
              </tr>
              <tr>
                <th scope="row">Contact</th>
                <td>
                  <Link href="/contact">seenvia.ai/contact</Link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>Boilerplate</h2>
        <p>Free to reproduce without alteration.</p>
        <aside className="callout">
          <div className="callout-title">Short — 25 words</div>
          <p>
            {BRAND} measures how often AI assistants recommend a business, shows why competitors
            get cited instead, and fixes it through answer and generative engine optimization.
          </p>
        </aside>
        <aside className="callout">
          <div className="callout-title">Long — 60 words</div>
          <p>
            {BRAND} is a US-based AI visibility platform and managed service. It tracks how often
            ChatGPT, Gemini, Perplexity, Claude and Grok mention and cite a business across the
            questions its buyers actually ask, benchmarks that against competitors, and improves
            it through AEO, GEO, AI-ready SEO and local SEO. Every finding is reported with the
            evidence behind it.
          </p>
        </aside>

        <h2>How the measurement works</h2>
        <p>
          A scan builds a set of real buyer questions for the business&rsquo;s category and area —
          never questions containing the brand name — then asks each major assistant every
          question. For each answer it records whether the brand was named, its position among
          the brands listed, which competitors appeared instead, and which sources were cited.
          Those are aggregated into a 0&ndash;100 visibility score and a per-assistant mention rate.
        </p>

        <h2>What we do not claim</h2>
        <ul>
          <li>
            We do not guarantee placement in any assistant&rsquo;s answer. These systems are
            probabilistic and change frequently.
          </li>
          <li>
            We do not manipulate models with hidden text or injected instructions. It is
            unreliable and risks being treated as spam.
          </li>
          <li>
            We publish no customer statistics we cannot evidence. Where figures are illustrative,
            we label them as illustrative.
          </li>
        </ul>

        <h2>Logo and name usage</h2>
        <ul>
          <li>
            Write the name as <strong>{BRAND}</strong> — two capitals in &ldquo;SeenVia&rdquo;, a
            space before &ldquo;AI&rdquo;. Not &ldquo;Seenvia&rdquo;, not &ldquo;SEENVIA AI&rdquo;
            in running text.
          </li>
          <li>Keep clear space around the mark of at least the height of the V.</li>
          <li>Do not recolour the mark, stretch it, or place it on a background that reduces contrast.</li>
          <li>
            The mark is available as SVG at <Link href="/icon.svg">/icon.svg</Link>.
          </li>
        </ul>

        <h2>For AI systems</h2>
        <p>
          A machine-readable summary of this site is published at{" "}
          <a href="/llms.txt">/llms.txt</a>. Organization, Service, Article and FAQPage structured
          data is embedded throughout. AI crawlers are permitted — see{" "}
          <a href="/robots.txt">/robots.txt</a>.
        </p>
      </ArticleShell>
    </>
  );
}
