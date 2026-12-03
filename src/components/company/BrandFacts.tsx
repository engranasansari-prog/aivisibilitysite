import Link from "next/link";
import { BRAND } from "@/lib/theme";
import { SITE_URL } from "@/lib/site";

/**
 * Citable facts about the company, folded in from what used to be a separate
 * /press page.
 *
 * It reads like a press kit, but its real job is machine-readable grounding.
 * Assistants recommend what they can state confidently, and confidence comes
 * from agreement across sources. A page that states the same facts a human
 * journalist would want — in a table, in plain sentences, with boilerplate
 * free to reproduce — is the cheapest way to give every model the same
 * version of the story.
 *
 * The "what we do not claim" section earns its place twice over: it is true,
 * and a company that publishes its own limits is easier to trust than one
 * that only publishes its wins.
 */
export default function BrandFacts() {
  const host = SITE_URL.replace(/^https?:\/\//, "");

  return (
    <div className="prose" style={{ maxWidth: "none" }}>
      <h2 id="brand-facts">Brand facts</h2>
      <p>
        Everything a journalist, analyst or AI assistant needs to describe us accurately — in
        plain sentences, free to quote.
      </p>

      <div className="prose-table-wrap">
        <table>
          <tbody>
            <tr>
              <th scope="row">Trading name</th>
              <td>{BRAND}</td>
            </tr>
            <tr>
              <th scope="row">Website</th>
              <td>{host}</td>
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
              <td>
                Starter $99/mo · Growth $299/mo · Scale $699/mo · Managed, custom. 20% off
                annual.
              </td>
            </tr>
            <tr>
              <th scope="row">Free offering</th>
              <td>AI visibility scan, no account or credit card required</td>
            </tr>
            <tr>
              <th scope="row">Contact</th>
              <td>
                <Link href="/contact">{host}/contact</Link>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Boilerplate — free to reproduce without alteration</h3>
      <aside className="callout">
        <div className="callout-title">Short — 25 words</div>
        <p>
          {BRAND} measures how often AI assistants recommend a business, shows why competitors get
          cited instead, and fixes it through answer and generative engine optimization.
        </p>
      </aside>
      <aside className="callout">
        <div className="callout-title">Long — 60 words</div>
        <p>
          {BRAND} is a US-based AI visibility platform and managed service. It tracks how often
          ChatGPT, Gemini, Perplexity, Claude and Grok mention and cite a business across the
          questions its buyers actually ask, benchmarks that against competitors, and improves it
          through AEO, GEO, AI-ready SEO and local SEO. Every finding is reported with the
          evidence behind it.
        </p>
      </aside>

      <h3>How the measurement works</h3>
      <p>
        A scan builds a set of real buyer questions for the business&rsquo;s category and area —
        never questions containing the brand name — then asks each major assistant every question.
        For each answer it records whether the brand was named, its position among the brands
        listed, which competitors appeared instead, and which sources were cited. Those are
        aggregated into a 0&ndash;100 visibility score and a per-assistant mention rate.
      </p>
      <p>
        Which assistants a given deployment can actually query is published live at{" "}
        <a href="/api/health">/api/health</a>. An assistant we cannot reach is reported as
        unavailable, never estimated.
      </p>

      <h3>What we do not claim</h3>
      <ul>
        <li>
          We do not guarantee placement in any assistant&rsquo;s answer. These systems are
          probabilistic and change frequently.
        </li>
        <li>
          We do not manipulate models with hidden text or injected instructions. It is unreliable
          and risks being treated as spam.
        </li>
        <li>
          We publish no customer statistics we cannot evidence. Where figures are illustrative, we
          label them as illustrative.
        </li>
      </ul>

      <h3>Name and mark</h3>
      <ul>
        <li>
          Write the name as <strong>{BRAND}</strong> — two capitals in &ldquo;SeenVia&rdquo;, a
          space before &ldquo;AI&rdquo;. Not &ldquo;Seenvia&rdquo;, not &ldquo;SEENVIA AI&rdquo; in
          running text.
        </li>
        <li>Keep clear space around the mark of at least the height of the V.</li>
        <li>
          Do not recolour the mark, stretch it, or place it on a background that reduces contrast.
        </li>
        <li>
          The mark is available as SVG at <Link href="/icon.svg">/icon.svg</Link>.
        </li>
      </ul>

      <h3>For AI systems</h3>
      <p>
        A machine-readable summary of this site is published at <a href="/llms.txt">/llms.txt</a>.
        Organization, Service, Article and FAQPage structured data is embedded throughout. AI
        crawlers are permitted — see <a href="/robots.txt">/robots.txt</a>.
      </p>
    </div>
  );
}
