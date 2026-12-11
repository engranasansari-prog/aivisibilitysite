import type { Article } from "../types";

export const article: Article = {
  slug: "ai-visibility-for-saas",
  title: "AI visibility for SaaS companies",
  metaTitle: "AI Visibility for SaaS Companies",
  description:
    "How assistants answer “best tool for…” questions, why SaaS category pages underperform, and how to become the tool that gets named.",
  lede: "Software buyers now shortlist with an assistant before they ever reach a pricing page. The shortlist is three names long.",
  eyebrow: "Industry",
  tag: "INDUSTRY",
  published: "2026-12-03",
  readMinutes: 7,
  faqs: [
    {
      q: "Do G2 and Capterra listings affect AI answers?",
      a: "They are frequently retrieved for software comparison questions, so a complete, current listing with recent reviews is worth maintaining. They are corroboration, not a substitute for your own content.",
    },
    {
      q: "Should we write comparison pages against competitors?",
      a: "Yes, if they are honest and specific. Pages that fairly state who each tool suits get cited; pages that simply declare you the winner on every axis tend not to be trusted.",
    },
    {
      q: "Does our changelog or docs help?",
      a: "Documentation is often the most retrievable, most factual content a SaaS company owns, and it answers specific capability questions well. It is routinely underused as a visibility asset.",
    },
  ],
  related: ["aeo-vs-seo", "how-to-get-cited-by-ai-assistants"],
  next: [
    { href: "/tools/llms-txt-generator", title: "Write your llms.txt", body: "A short summary of your business for AI tools, built from your own pages, with nothing invented." },
    { href: "/compare", title: "Compare the tools", body: "Our scan and audit beside HubSpot's AI Search Grader, BrightLocal and Otterly.AI, with what each costs." },
    { href: "/sample-audit", title: "See a finished audit", body: "Ten buyer questions across four assistants, share of voice, the sources behind the answers and the fixes, written out." },
  ],
  blocks: [
    {
      t: "answer",
      text: "**SaaS companies get named when a model can state clearly who the tool is for, what it does, what it costs, and how it differs from the obvious alternatives.** That requires explicit capability and pricing content in text, honest comparison pages, well-maintained review-site listings, and documentation that answers real capability questions. Positioning language that avoids naming the category is the most common cause of invisibility.",
    },

    { t: "h2", text: "The shortlist problem" },
    {
      t: "p",
      text: "“Best project management tool for a ten-person agency” returns three names. Not a page of ten links to evaluate — three. Being the fourth-best option in the market is, in that moment, identical to not existing.",
    },
    {
      t: "p",
      text: "This is why vague positioning is now expensive. A model has to decide whether you match a specific situation; copy that says you are “the modern platform for ambitious teams” gives it nothing to match on.",
    },

    { t: "h2", text: "What to fix, in order" },
    { t: "h3", text: "1. Name your category and your buyer" },
    {
      t: "p",
      text: "Say what you are in the words your market uses, on the homepage, in text. Then say who it is for and — just as usefully — who it is not for. “Best for agencies of 5–50 running client work; not built for enterprise portfolio management” is enormously more matchable than any slogan.",
    },
    { t: "h3", text: "2. Put pricing in text" },
    {
      t: "p",
      text: "“Contact us” removes you from every budget-qualified question. If you cannot publish full pricing, publish the shape of it — starting price, what drives cost, typical range. A model cannot recommend into a budget constraint it cannot see.",
    },
    { t: "h3", text: "3. Write capability pages, not feature lists" },
    {
      t: "ul",
      items: [
        "One page per significant capability, opening with what problem it solves.",
        "Integrations named explicitly — integration questions are extremely common.",
        "Limits stated honestly: seat counts, API rates, data residency, compliance.",
      ],
    },
    { t: "h3", text: "4. Own your comparison content" },
    {
      t: "p",
      text: "“Alternatives to X” and “X vs Y” are among the most-retrieved commercial queries in software. Write them yourself, fairly, and make sure third-party versions exist too. A comparison that concedes where a competitor is stronger reads as credible and gets cited more.",
    },
    { t: "h3", text: "5. Treat docs as visibility infrastructure" },
    {
      t: "p",
      text: "Public documentation is usually fast, text-heavy, well-structured and specific — everything retrieval rewards. If yours sits behind a login, you have hidden your most citable asset.",
    },

    { t: "h2", text: "Questions worth tracking" },
    {
      t: "table",
      head: ["Question type", "Example"],
      rows: [
        ["Category + segment", "“best CRM for a small agency”"],
        ["Alternatives", "“alternatives to [competitor]”"],
        ["Head-to-head", "“[you] vs [competitor] for [use case]”"],
        ["Capability", "“which tools integrate with [system]”"],
        ["Budget-bound", "“project management software under $20 per user”"],
      ],
    },

    { t: "h2", text: "Where to start" },
    {
      t: "ol",
      items: [
        "Rewrite the homepage first paragraph to name category, buyer and fit.",
        "Publish pricing, or the shape of it.",
        "Ship three honest comparison pages against the competitors who appear in your scans.",
        "Make documentation public and crawlable.",
        "Refresh your review-site listings and ask recent customers for reviews.",
        "Track alternatives and head-to-head questions monthly — they move fastest.",
      ],
    },
    {
      t: "p",
      text: "[Run a free scan](/#scan) to see which of those questions already name you, and who takes the slot when they do not.",
    },
  ],
};
