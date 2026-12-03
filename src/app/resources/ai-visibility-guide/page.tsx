import type { Metadata } from "next";
import Link from "next/link";
import ArticleShell from "@/components/ArticleShell";
import JsonLd from "@/components/JsonLd";
import { articleLd, breadcrumbLd } from "@/lib/jsonld";

export const metadata: Metadata = {
  title: "The AI Visibility Guide",
  description:
    "A practical guide to AI visibility: what it is, how AI assistants choose which brands to mention, how to measure your mention rate and share of voice, and the AEO/GEO playbook for earning citations.",
  alternates: { canonical: "/resources/ai-visibility-guide" },
};

export default function AiVisibilityGuidePage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Resources", path: "/resources" },
            { name: "The AI Visibility Guide", path: "/resources/ai-visibility-guide" },
          ]),
          articleLd({
            title: "The AI Visibility Guide: How to Get Cited by AI Assistants",
            description:
              "What AI visibility is, how assistants choose which brands to mention, and the AEO/GEO playbook for earning citations.",
            path: "/resources/ai-visibility-guide",
            datePublished: "2026-08-14",
          }),
        ]}
      />
      <ArticleShell
        eyebrow="Guide"
        title={
          <>
            The <span className="gradient-text-2">AI visibility</span> guide.
          </>
        }
        lede="What AI visibility is, why it now decides who gets the customer, and exactly how to earn mentions and citations from ChatGPT, Gemini, Perplexity, Claude, Copilot and Grok."
        cta={{ label: "Run your free visibility scan →", href: "/" }}
      >
        <h2>What is AI visibility?</h2>
        <div className="answer-box">
          <strong>AI visibility</strong> is how often — and how favorably — AI assistants mention,
          recommend and cite your business when people ask questions in your category. It is
          measured per assistant as <strong>mention rate</strong> (the share of relevant prompts
          where you appear) and against competitors as <strong>share of voice</strong>.
        </div>
        <p>
          When a buyer asks ChatGPT for “the best CRM for a small business” or asks Gemini for “a
          reliable HVAC company near me,” the assistant answers with a handful of names. Those
          names win the customer. Everyone else — including page-one-of-Google brands — never
          enters the conversation. AI visibility is the discipline of becoming one of the names.
        </p>

        <h2>Why it matters now</h2>
        <ul>
          <li>
            <strong>Zero-click journeys.</strong> A growing share of buying research starts and
            ends inside an AI answer. There is no list of ten blue links to climb — there is an
            answer, and you are either in it or you aren’t.
          </li>
          <li>
            <strong>Few citations per answer.</strong> Assistants typically cite only a few
            sources per answer. The distance between “ranked #8” and “not mentioned at all” has
            collapsed to nothing.
          </li>
          <li>
            <strong>Nobody is watching.</strong> Most businesses have no idea what AI says about
            them, whether it is accurate, or which competitor is being recommended instead. You
            cannot fix what you cannot see.
          </li>
        </ul>

        <h2>How AI assistants decide who to mention</h2>
        <p>
          Each engine blends two ingredients: what the underlying model already “knows” about your
          brand from training data, and what it retrieves live from the web at answer time. That
          means your visibility is shaped by:
        </p>
        <ul>
          <li>
            <strong>Retrievability.</strong> Fast, crawlable pages that AI crawlers (GPTBot,
            ClaudeBot, Google-Extended, PerplexityBot and others) can fetch and parse.
          </li>
          <li>
            <strong>Answer-shaped content.</strong> Pages that state the question and answer it
            directly, so a model can lift the answer with confidence.
          </li>
          <li>
            <strong>Entity clarity.</strong> Consistent names, structured data (schema.org),
            profiles and citations that tell models exactly who you are and what you do.
          </li>
          <li>
            <strong>Corroboration.</strong> Third-party coverage, reviews, directories and
            comparisons that repeat the same facts about you. Models recommend what the web
            agrees on.
          </li>
        </ul>

        <h2>The four disciplines</h2>
        <h3>1. AI-ready SEO</h3>
        <p>
          The foundation. Technical hygiene, crawlability, clean information architecture and
          authoritative content. Classic SEO isn’t dead — it is the substrate models retrieve
          from.
        </p>
        <h3>2. AEO — Answer Engine Optimization</h3>
        <p>
          Structuring your expertise so assistants can quote it as the answer: question-led
          headings, direct first-paragraph answers, FAQ blocks with FAQPage markup, tables and
          definitions that survive being excerpted.
        </p>
        <h3>3. GEO — Generative Engine Optimization</h3>
        <p>
          Shaping how generative models represent your brand: entity and knowledge-graph work,
          consistent facts across the web, digital PR that earns the third-party corroboration
          models trust, and monitoring how each engine describes you.
        </p>
        <h3>4. Local SEO for AI</h3>
        <p>
          Owning “near me” intent: business profiles, local citations, review velocity and
          local structured data — the exact signals assistants lean on for local answers.
        </p>

        <h2>How to measure AI visibility</h2>
        <ol>
          <li>
            <strong>Build a prompt set.</strong> List the real questions buyers ask in your
            category — commercial, comparison and local intent.
          </li>
          <li>
            <strong>Scan every engine.</strong> Run the prompt set across ChatGPT, Gemini and AI
            Overviews, Perplexity, Claude, Copilot and Grok on a schedule.
          </li>
          <li>
            <strong>Score it.</strong> Track mention rate per assistant, average position within
            answers, sentiment, and share of voice against named competitors.
          </li>
          <li>
            <strong>Diagnose the gaps.</strong> For every prompt you lose, capture who won and
            what sources the engine cited — that’s your optimization backlog.
          </li>
          <li>
            <strong>Re-measure monthly.</strong> Engines update constantly; visibility is a
            trendline, not a snapshot.
          </li>
        </ol>

        <h2>Frequently asked questions</h2>
        <h3>Is AI visibility just SEO with a new name?</h3>
        <p>
          No. They overlap at the foundation, but the target is different: SEO optimizes for a
          ranked list of links; AI visibility optimizes for being named inside a generated
          answer. See <Link href="/resources/geo-vs-seo">GEO vs SEO</Link> for a full comparison.
        </p>
        <h3>How long does it take to see movement?</h3>
        <p>
          You get a baseline on day one. Retrieval-driven engines (Perplexity, AI Overviews,
          Copilot) can reflect on-site improvements in weeks; training-driven brand knowledge
          shifts more slowly. Most businesses see meaningful movement within 4–8 weeks.
        </p>
        <h3>Can you guarantee a #1 mention?</h3>
        <p>
          No honest vendor can — engines are probabilistic and change weekly. What you can do is
          systematically raise the odds across every engine, measure the trend, and compound.
        </p>
      </ArticleShell>
    </>
  );
}
