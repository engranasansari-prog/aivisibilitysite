import type { Article } from "../types";

export const article: Article = {
  slug: "track-your-brand-across-ai-assistants",
  title: "How to track your brand across AI assistants",
  metaTitle: "How to Track Your Brand in AI Answers",
  description:
    "Build a prompt set, measure mention rate and share of voice per assistant, and turn the losses into a backlog you can actually work.",
  lede: "You cannot improve what you have not measured, and asking ChatGPT about yourself once is not measurement. Here is the method that is.",
  eyebrow: "Measurement",
  tag: "HOW-TO",
  published: "2026-12-03",
  readMinutes: 7,
  faqs: [
    {
      q: "How many questions should I track?",
      a: "Twenty-five to fifty for a single business or location is usually enough to be stable without being unwieldy. Fewer than ten and normal variation will look like movement.",
    },
    {
      q: "How often should I re-run the scan?",
      a: "Monthly is right for most businesses. Weekly only makes sense while you are actively shipping changes and want to see which one moved the number.",
    },
    {
      q: "Why do answers change between runs?",
      a: "Assistants are probabilistic and their retrieval changes constantly. That is exactly why you track a rate across many questions rather than treating any single answer as a result.",
    },
  ],
  related: ["why-isnt-my-business-in-chatgpt", "how-to-get-cited-by-ai-assistants"],
  next: [
    { href: "/#scan", title: "Run the free scan", body: "See whether an AI assistant names your business for the questions your customers ask, and who it names instead." },
    { href: "/sample-audit", title: "See a finished audit", body: "Ten buyer questions across four assistants, share of voice, the sources behind the answers and the fixes, written out." },
    { href: "/resources/glossary", title: "Look up a term", body: "Mention rate, share of voice, citations and entities, each defined in plain English." },
  ],
  blocks: [
    {
      t: "answer",
      text: "**To track your brand in AI answers:** build a set of 25–50 questions your buyers actually ask, run every question against every major assistant on a fixed schedule, and record four things each time — whether you were named, where you appeared in the answer, who was named instead, and which sources were cited. Mention rate per assistant and share of voice against competitors are the two numbers that matter.",
    },

    { t: "h2", text: "Step 1 — Build the prompt set" },
    {
      t: "p",
      text: "This is the step people rush and regret. Your prompt set defines what you are measuring, so a bad one produces a confident number about nothing.",
    },
    {
      t: "p",
      text: "Write questions in the customer’s words, not yours, and cover the three intents that precede a purchase:",
    },
    {
      t: "ul",
      items: [
        "**Category intent** — “best project management tool for a small agency”",
        "**Comparison intent** — “X vs Y for a team of ten”, “alternatives to X”",
        "**Local or situational intent** — “emergency plumber in Leeds open Sunday”",
      ],
    },
    {
      t: "callout",
      title: "Do not include your brand name",
      text: "A question that names you only tests whether the model knows you exist. The questions that matter are the ones where you have to be *chosen*.",
    },

    { t: "h2", text: "Step 2 — Run them against every assistant" },
    {
      t: "p",
      text: "Run the same set against ChatGPT, Google Gemini and AI Overviews, Perplexity, Claude and Grok. They retrieve differently and disagree regularly, so a single combined figure hides the thing you most need to know: which engine you have lost and why.",
    },
    {
      t: "p",
      text: "Keep conditions constant between runs — same questions, same wording, same locale. If you change the prompt set, start a new baseline rather than pretending the trend continues.",
    },

    { t: "h2", text: "Step 3 — Record four things per answer" },
    {
      t: "table",
      head: ["Signal", "What it tells you"],
      rows: [
        ["Named or not", "Mention rate, the headline number"],
        ["Position among brands named", "Whether you are the default or an afterthought"],
        ["Who else was named", "Your real competitive set, as the model sees it"],
        ["Sources cited", "Exactly where to earn coverage next"],
      ],
    },
    {
      t: "p",
      text: "That fourth one is the most actionable and the most often skipped. If the same three directories keep getting cited for your category, you now know precisely what to go and get listed in.",
    },

    { t: "h2", text: "Step 4 — Turn it into two numbers" },
    {
      t: "ul",
      items: [
        "**Mention rate** — the share of questions where an assistant names you, tracked per assistant.",
        "**Share of voice** — your mentions as a proportion of all brand mentions across the set. This is the competitive number, and it is the one that moves when a rival starts investing.",
      ],
    },

    { t: "h2", text: "Step 5 — Work the losses" },
    {
      t: "p",
      text: "A score on its own changes nothing. The value is in the list underneath it: every question you lost, with the winner and the cited sources beside it. Each row is a concrete task — a page to write answer-first, a fact to align, a listing to claim, a comparison article to earn a place in.",
    },
    {
      t: "ol",
      items: [
        "Group lost questions by cause rather than by question.",
        "Fix the mechanical causes first — they are cheap and they unblock everything else.",
        "Then target the cited sources that keep appearing without you.",
        "Re-measure next month and compare rates, not anecdotes.",
      ],
    },
    {
      t: "p",
      text: "If you would rather not build the tooling, [our scan](/#scan) runs this across the major assistants and returns the losses with the sources attached.",
    },
  ],
};
