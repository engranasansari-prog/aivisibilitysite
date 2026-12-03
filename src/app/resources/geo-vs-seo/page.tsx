import type { Metadata } from "next";
import ArticleShell from "@/components/ArticleShell";
import JsonLd from "@/components/JsonLd";
import { articleLd, breadcrumbLd } from "@/lib/jsonld";

export const metadata: Metadata = {
  title: "GEO vs SEO: What Actually Changes",
  description:
    "Generative Engine Optimization (GEO) vs classic SEO — how ranking in links differs from being cited in AI answers, which SEO skills still matter, and how to run both together.",
  alternates: { canonical: "/resources/geo-vs-seo" },
};

export default function GeoVsSeoPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Resources", path: "/resources" },
            { name: "GEO vs SEO", path: "/resources/geo-vs-seo" },
          ]),
          articleLd({
            title: "GEO vs SEO: What's Different and What Carries Over",
            description:
              "How ranking in links differs from being cited in AI answers, and how to run both disciplines together.",
            path: "/resources/geo-vs-seo",
            datePublished: "2026-08-14",
          }),
        ]}
      />
      <ArticleShell
        eyebrow="Guide"
        title={
          <>
            GEO vs SEO: <span className="gradient-text-2">what actually changes</span>.
          </>
        }
        lede="Classic SEO earns you a position in a list of links. GEO earns you a place inside the answer itself. Here's precisely where the two disciplines differ, where they overlap, and how to run both."
        cta={{ label: "See how SeenVia AI runs both →", href: "/how-it-works" }}
      >
        <h2>The short answer</h2>
        <div className="answer-box">
          <strong>SEO</strong> (search engine optimization) optimizes pages to rank in a list of
          results that a human then clicks. <strong>GEO</strong> (generative engine optimization)
          optimizes your brand and content to be retrieved, trusted and <em>cited inside the
          generated answer</em> of engines like ChatGPT, Gemini, Perplexity, Claude, Copilot and
          Grok. SEO competes for position; GEO competes for inclusion.
        </div>

        <h2>Side by side</h2>
        <div className="prose-table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Dimension</th>
                <th scope="col">Classic SEO</th>
                <th scope="col">GEO / AEO</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Surface</td>
                <td>Ranked list of links</td>
                <td>A generated answer naming a few brands</td>
              </tr>
              <tr>
                <td>Unit of success</td>
                <td>Position + click-through</td>
                <td>Mention, citation, recommendation</td>
              </tr>
              <tr>
                <td>Winner count</td>
                <td>~10 on page one</td>
                <td>Often 1–5 per answer</td>
              </tr>
              <tr>
                <td>Ranking signals</td>
                <td>Links, relevance, experience signals</td>
                <td>Retrievability, answer-shaped content, entity consistency, corroboration</td>
              </tr>
              <tr>
                <td>Measurement</td>
                <td>Rank trackers, Search Console</td>
                <td>Prompt-set scans, mention rate, share of voice per engine</td>
              </tr>
              <tr>
                <td>Change cadence</td>
                <td>Algorithm updates, periodic</td>
                <td>Model + retrieval updates, continuous</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>What carries over from SEO</h2>
        <ul>
          <li>
            <strong>Technical foundations.</strong> Crawlable, fast, well-structured sites feed
            both Googlebot and AI crawlers.
          </li>
          <li>
            <strong>Authority building.</strong> The third-party coverage that earns links is the
            same corroboration that makes models confident enough to recommend you.
          </li>
          <li>
            <strong>Content quality.</strong> Genuinely expert, specific content wins in both
            worlds; thin content wins in neither.
          </li>
        </ul>

        <h2>What’s genuinely new in GEO</h2>
        <ul>
          <li>
            <strong>Answer-first structure.</strong> Every important page should pose the
            question and answer it in the first paragraph — models excerpt; they don’t scroll.
          </li>
          <li>
            <strong>Entity engineering.</strong> Consistent names, schema.org markup, profiles
            and knowledge-graph presence so engines resolve <em>who you are</em> unambiguously.
          </li>
          <li>
            <strong>Per-engine monitoring.</strong> ChatGPT, Gemini, Perplexity, Claude, Copilot
            and Grok retrieve differently and disagree often. You need a scoreboard per engine,
            not one “AI” number.
          </li>
          <li>
            <strong>AI-crawler policy.</strong> Deliberately allowing the crawlers that feed the
            engines you want to appear in — plus resources like <code>llms.txt</code> that give
            models a clean summary of who you are.
          </li>
        </ul>

        <h2>How to run both together</h2>
        <ol>
          <li>Keep your SEO foundation — it is the substrate GEO retrieves from.</li>
          <li>Baseline your AI visibility across every major engine before changing anything.</li>
          <li>Restructure key pages answer-first and add FAQ/definition markup.</li>
          <li>Fix entity inconsistencies everywhere your business is described.</li>
          <li>Earn corroborating third-party coverage in the sources engines cite.</li>
          <li>Re-scan monthly, per engine, and work the losses like a backlog.</li>
        </ol>
      </ArticleShell>
    </>
  );
}
