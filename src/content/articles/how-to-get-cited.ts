import type { Article } from "../types";

export const article: Article = {
  slug: "how-to-get-cited-by-ai-assistants",
  title: "How to get cited by AI assistants",
  metaTitle: "How to Get Cited by AI Assistants",
  description:
    "A practical method for earning mentions and citations from ChatGPT, Gemini, Perplexity, Claude and Grok — structure, entities, corroboration and measurement.",
  lede: "Being cited is not luck and it is not a trick. It is four things done deliberately: be retrievable, be answer-shaped, be unambiguous, and be corroborated.",
  eyebrow: "Method",
  tag: "HOW-TO",
  published: "2026-12-03",
  readMinutes: 9,
  faqs: [
    {
      q: "Is there a trick to force an AI assistant to mention my brand?",
      a: "No. Attempts to manipulate models with hidden text or instructions planted in pages are unreliable, easy to detect, and risk being treated as spam. Durable visibility comes from being genuinely easy to retrieve, parse and verify.",
    },
    {
      q: "Do I need to write content specifically for AI?",
      a: "You need content that answers real questions directly and early. That happens to be what assistants excerpt well and what readers prefer, so it is not a separate kind of writing — it is just disciplined writing.",
    },
    {
      q: "Which matters more, my own site or third-party coverage?",
      a: "Your site controls whether you can be retrieved and understood. Third-party coverage controls whether you are trusted enough to recommend. You need both, and most businesses have neglected the second.",
    },
  ],
  related: ["why-isnt-my-business-in-chatgpt", "what-is-llms-txt"],
  next: [
    { href: "/tools/schema-checker", title: "Check your business schema", body: "See whether your homepage says who you are in code, and get the missing block to paste." },
    { href: "/tools/llms-txt-generator", title: "Write your llms.txt", body: "A short summary of your business for AI tools, built from your own pages, with nothing invented." },
    { href: "/solutions", title: "Have us do the work", body: "What we change on your site and around the web, and how we re-check the answers every month." },
  ],
  blocks: [
    {
      t: "answer",
      text: "**To get cited by AI assistants, make four things true:** your pages can be fetched and parsed by AI crawlers; each page answers a specific question in its opening lines; your business resolves to one unambiguous entity across the web; and independent sources describe you the same way. Then measure per assistant, per question, every month — and work the losses.",
    },

    { t: "h2", text: "How an assistant decides who to name" },
    {
      t: "p",
      text: "Two ingredients combine in every answer. The model carries general knowledge from training, and — when the question needs current or specific information — it retrieves pages at answer time and reads them.",
    },
    {
      t: "p",
      text: "That split explains almost everything about what works. Retrieval you can influence in days: make pages fetchable and answer-shaped. Trained knowledge you influence slowly and indirectly, by being widely and consistently described across the web. Anyone promising instant control over the second is selling something.",
    },

    { t: "h2", text: "1. Be retrievable" },
    {
      t: "ul",
      items: [
        "Allow the AI crawlers you want to appear in. Check robots.txt — a blanket block from years ago is still the single most common own goal.",
        "Serve meaningful content in the HTML. If the text only exists after client-side rendering, assume it may not be read.",
        "Keep pages fast. Retrieval has budgets; slow pages get dropped rather than waited for.",
        "Give every important topic a stable, permanent URL.",
      ],
    },

    { t: "h2", text: "2. Be answer-shaped" },
    {
      t: "p",
      text: "Models excerpt; they do not scroll looking for your point. A page that buries its answer under three paragraphs of preamble will lose to one that states it immediately — even if yours is better written.",
    },
    {
      t: "ol",
      items: [
        "**Make the heading the question.** Use the words a buyer uses.",
        "**Answer in the first two sentences.** Completely, without requiring the rest of the page.",
        "**Then earn it.** Evidence, nuance and detail go after the answer, not before it.",
        "**Keep units self-contained.** A section that is lifted alone should still make sense.",
        "**Add FAQ blocks with FAQPage markup** for the questions that do not deserve a full page.",
      ],
    },
    {
      t: "callout",
      title: "A test you can apply",
      text: "Copy any two consecutive sentences from the middle of your page. Do they still answer something on their own? If not, the page is written to be read start-to-finish, not excerpted.",
    },

    { t: "h2", text: "3. Be unambiguous" },
    {
      t: "p",
      text: "Entity clarity is the work of making a machine certain about who you are. The mechanics are unglamorous and they matter enormously.",
    },
    {
      t: "ul",
      items: [
        "Use one exact business name everywhere, including punctuation and legal suffix.",
        "Keep name, address and phone identical across your site, directories and profiles.",
        "Add schema.org markup — Organization or LocalBusiness, plus Service, Product, Article and FAQPage where they apply.",
        "Maintain the profiles models lean on, especially your Google Business Profile for anything local.",
        "Say plainly what you are not, where confusion is likely — a common brand name needs disambiguation.",
      ],
    },

    { t: "h2", text: "4. Be corroborated" },
    {
      t: "p",
      text: "A model weighing whether to recommend you is, in effect, asking whether the web agrees. One site saying it is excellent is marketing; many independent sources describing it the same way is evidence.",
    },
    {
      t: "ul",
      items: [
        "Earn listings in the directories and roundups that cover your category.",
        "Pursue comparison and “best X for Y” articles — these are retrieved constantly for commercial questions.",
        "Encourage reviews, and reply to them; review text is itself descriptive content about you.",
        "Publish things worth citing: original data, clear explainers, practical tools.",
      ],
    },

    { t: "h2", text: "5. Measure, then work the losses" },
    {
      t: "p",
      text: "Visibility is a trendline, not a status. Engines update constantly and disagree with each other, so a single number for “AI” hides more than it reveals.",
    },
    {
      t: "table",
      head: ["Track", "Why it matters"],
      rows: [
        ["Mention rate per assistant", "Shows which engines you have won and which you have not"],
        ["Position within the answer", "Being named third is not being named first"],
        ["Who was named instead", "Your competitive set, as the model sees it"],
        ["Which sources were cited", "Tells you exactly where to earn coverage next"],
        ["Change over time", "The only way to know whether work is working"],
      ],
    },
    {
      t: "p",
      text: "Every question you lose is a specific, fixable task: a page to write, a fact to align, a source to earn. Treat the losses as a backlog and the score follows. If you want the baseline without building the tooling, [run a free scan](/#scan).",
    },
  ],
};
