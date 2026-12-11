import type { Article } from "../types";

export const article: Article = {
  slug: "aeo-vs-seo",
  title: "AEO vs SEO: what changes when the answer replaces the list",
  metaTitle: "AEO vs SEO: What Actually Changes",
  description:
    "Answer Engine Optimization compared with classic SEO — what carries over, what is genuinely new, and how to structure pages so assistants quote them.",
  lede: "SEO earns a position in a list. AEO earns the answer itself. The foundations overlap more than people expect, and the differences are sharper than they look.",
  eyebrow: "Comparison",
  tag: "COMPARISON",
  published: "2026-12-03",
  readMinutes: 6,
  faqs: [
    {
      q: "Is AEO replacing SEO?",
      a: "No. Assistants retrieve from the web they can crawl, so technical SEO remains the substrate. What changes is the target: inclusion in a generated answer rather than position in a list of links.",
    },
    {
      q: "What is the difference between AEO and GEO?",
      a: "AEO is mostly about page-level structure — making your content the liftable answer. GEO is broader: shaping how generative models understand your brand as an entity, including corroboration you do not control. In practice they are run together.",
    },
    {
      q: "Does AEO help my Google rankings too?",
      a: "Usually yes. Clear question-led headings, direct answers and FAQ markup are the same patterns that win featured snippets and People Also Ask placements.",
    },
  ],
  related: ["what-is-llms-txt", "how-to-get-cited-by-ai-assistants"],
  next: [
    { href: "/tools/schema-checker", title: "Check your business schema", body: "See whether your homepage says who you are in code, and get the missing block to paste." },
    { href: "/solutions", title: "Have us do the work", body: "What we change on your site and around the web, and how we re-check the answers every month." },
    { href: "/resources/glossary", title: "Look up a term", body: "Mention rate, share of voice, citations and entities, each defined in plain English." },
  ],
  blocks: [
    {
      t: "answer",
      text: "**SEO optimises a page to rank among links a person then chooses between. AEO optimises a page to be the answer an assistant gives.** SEO competes for position; AEO competes for inclusion. The technical foundation is shared, but AEO adds answer-first structure, question-led headings and machine-readable markup, and it is measured in mentions rather than rankings.",
    },

    { t: "h2", text: "Side by side" },
    {
      t: "table",
      head: ["", "Classic SEO", "AEO"],
      rows: [
        ["Goal", "Rank in a list", "Be quoted in the answer"],
        ["Winners per query", "About ten on page one", "Often one to five"],
        ["Unit of content", "The page", "The liftable passage"],
        ["Heading style", "Keyword-led", "Question-led"],
        ["Where the answer sits", "Anywhere on the page", "First two sentences"],
        ["Measured by", "Rank, clicks, impressions", "Mention rate, position in answer, citations"],
        ["Failure mode", "Ranked low", "Not mentioned at all"],
      ],
    },

    { t: "h2", text: "What carries over" },
    {
      t: "ul",
      items: [
        "**Crawlability and speed.** Both Googlebot and AI crawlers have to fetch and parse you.",
        "**Information architecture.** One topic per URL still beats one page trying to cover everything.",
        "**Genuine expertise.** Thin content fails in both worlds, and fails faster in answers where only a few sources are used.",
        "**Authority.** The coverage that earns links is the same coverage that makes a model confident enough to name you.",
      ],
    },

    { t: "h2", text: "What is genuinely new" },
    { t: "h3", text: "The answer moves to the top" },
    {
      t: "p",
      text: "In SEO you could bury the conclusion and still rank. In AEO the opening lines are the product. If the first thing on the page is throat-clearing, the liftable passage is somebody else’s.",
    },
    { t: "h3", text: "Headings become questions" },
    {
      t: "p",
      text: "“Pricing” is a label. “How much does an AI visibility audit cost?” is a question a person actually asks, and a heading an assistant can match to intent.",
    },
    { t: "h3", text: "Markup stops being optional" },
    {
      t: "p",
      text: "FAQPage, Article, Organization, LocalBusiness and DefinedTerm markup turn prose into facts a machine can read without inference. In a list-of-links world that was a bonus; in an answer world it is how you remove doubt.",
    },
    { t: "h3", text: "You measure per engine" },
    {
      t: "p",
      text: "There is no single ranking any more. ChatGPT, Gemini, Perplexity, Claude and Grok retrieve differently and disagree often, so you need a scoreboard for each rather than one number called “AI”.",
    },

    { t: "h2", text: "How to run both together" },
    {
      t: "ol",
      items: [
        "Keep the SEO foundation — it is what AEO retrieves from.",
        "Baseline your visibility per assistant before changing anything.",
        "Rewrite your most commercial pages answer-first, with question headings.",
        "Add FAQ and entity markup everywhere it genuinely applies.",
        "Align your business facts across every place you appear.",
        "Re-measure monthly and work each lost question as a task.",
      ],
    },
    {
      t: "p",
      text: "For the broader entity and reputation side of this, read [GEO vs SEO](/resources/aeo-vs-seo).",
    },
  ],
};
