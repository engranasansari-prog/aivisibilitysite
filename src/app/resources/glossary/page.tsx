import type { Metadata } from "next";
import ArticleShell from "@/components/ArticleShell";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd } from "@/lib/jsonld";
import { SITE_URL, abs } from "@/lib/site";

export const metadata: Metadata = {
  title: "AI Visibility Glossary",
  description:
    "Plain-English definitions of the terms that matter in AI visibility: AEO, GEO, AI SEO, mention rate, share of voice, citations, entities, AI crawlers and more.",
  alternates: { canonical: "/resources/glossary" },
};

const TERMS: { term: string; def: string }[] = [
  {
    term: "AI visibility",
    def: "How often — and how favorably — AI assistants mention, recommend and cite a business when users ask questions in its category.",
  },
  {
    term: "AEO (Answer Engine Optimization)",
    def: "Structuring content so AI assistants and answer engines can quote it as the direct answer to a question: question-led headings, answer-first paragraphs, FAQ markup, and excerpt-safe formatting.",
  },
  {
    term: "GEO (Generative Engine Optimization)",
    def: "Optimizing how generative AI models understand and represent a brand — entities, facts, reputation and corroborating coverage — so the brand is retrieved and recommended in generated answers.",
  },
  {
    term: "AI SEO",
    def: "The technical and content foundation (crawlability, structure, authority) that makes a site retrievable and trustworthy to both classic search engines and AI crawlers.",
  },
  {
    term: "Mention rate",
    def: "The percentage of relevant prompts for which a given AI assistant mentions your brand. Tracked per engine, per prompt set, over time.",
  },
  {
    term: "Share of voice",
    def: "Your share of all brand mentions across a prompt set, compared against named competitors — the AI-answer equivalent of market share.",
  },
  {
    term: "Citation",
    def: "A source link or explicit reference an AI engine attaches to part of its answer. Being cited both drives traffic and reinforces the engine's confidence in recommending you.",
  },
  {
    term: "Entity",
    def: "The machine-readable identity of a thing (your business, product, people). Consistent entity data across the web lets models resolve who you are and attach facts to you.",
  },
  {
    term: "Knowledge graph",
    def: "A structured database of entities and relationships that search and AI systems consult. Presence and accuracy here shape how models describe you.",
  },
  {
    term: "AI crawler",
    def: "A bot that fetches web content for AI systems — e.g. GPTBot (OpenAI), ClaudeBot (Anthropic), Google-Extended (Gemini), PerplexityBot. Allowing them is a prerequisite for retrieval-based visibility.",
  },
  {
    term: "Prompt set",
    def: "The curated list of real buyer questions used to measure visibility — commercial, comparison and local-intent prompts for your category.",
  },
  {
    term: "Zero-click journey",
    def: "A buying journey that starts and ends inside an AI answer, with no website visit — the user acts directly on the assistant's recommendation.",
  },
  {
    term: "llms.txt",
    def: "A plain-text file at a site's root that gives AI systems a concise, curated summary of the site and its key pages — like robots.txt, but for understanding rather than access.",
  },
  {
    term: "Visibility score",
    def: "SeenVia AI's 0–100 score: mostly how often the assistants name you across the questions asked (70 points), plus how high they rank you when they do (30 points).",
  },
];

export default function GlossaryPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Resources", path: "/resources" },
            { name: "Glossary", path: "/resources/glossary" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "DefinedTermSet",
            "@id": `${SITE_URL}/resources/glossary#terms`,
            name: "AI Visibility Glossary",
            url: abs("/resources/glossary"),
            hasDefinedTerm: TERMS.map((t) => ({
              "@type": "DefinedTerm",
              name: t.term,
              description: t.def,
              inDefinedTermSet: `${SITE_URL}/resources/glossary#terms`,
            })),
          },
        ]}
      />
      <ArticleShell
        eyebrow="Glossary"
        title={
          <>
            The AI visibility <span className="gradient-text-2">glossary</span>.
          </>
        }
        lede="Every term you'll meet in AI visibility work — defined in plain English, in the answer-first shape we optimize for."
        cta={{ label: "Put the vocabulary to work\u00a0→", href: "/platform" }}
      >
        {TERMS.map((t) => (
          <section key={t.term}>
            <h2>{t.term}</h2>
            <p>{t.def}</p>
          </section>
        ))}
      </ArticleShell>
    </>
  );
}
