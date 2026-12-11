import type { Article } from "../types";

export const article: Article = {
  slug: "what-is-llms-txt",
  title: "What is llms.txt, and do you need one?",
  metaTitle: "What Is llms.txt? A Practical Guide",
  description:
    "What an llms.txt file is, what it can and cannot do, how to write one that is genuinely useful, and an honest view of how much it matters today.",
  lede: "A small file with a big claim attached to it. Here is what it actually does, and a realistic account of what it is worth.",
  eyebrow: "Technical",
  tag: "REFERENCE",
  published: "2026-12-03",
  readMinutes: 5,
  faqs: [
    {
      q: "Is llms.txt an official standard?",
      a: "It is a community proposal, not a published standard from any model provider, and support is not guaranteed. Treat it as cheap insurance rather than a mechanism you can rely on.",
    },
    {
      q: "Does llms.txt control whether AI can use my content?",
      a: "No. Access is governed by robots.txt and your terms. llms.txt is about comprehension — giving a clear summary — not permission.",
    },
    {
      q: "Where does the file go?",
      a: "At the root of your domain, served as plain text — for example example.com/llms.txt.",
    },
  ],
  related: ["how-to-get-cited-by-ai-assistants", "aeo-vs-seo"],
  next: [
    { href: "/tools/llms-txt-generator", title: "Write your llms.txt", body: "A short summary of your business for AI tools, built from your own pages, with nothing invented." },
    { href: "/tools/ai-crawler-checker", title: "Check that AI crawlers can read your site", body: "Crawler by crawler: whether robots.txt, a noindex tag or a firewall keeps ChatGPT, Gemini, Claude and the others out." },
    { href: "/tools/schema-checker", title: "Check your business schema", body: "See whether your homepage says who you are in code, and get the missing block to paste." },
  ],
  blocks: [
    {
      t: "answer",
      text: "**llms.txt is a plain-text file at your site’s root that gives AI systems a short, curated summary of what your business is and which pages matter.** Think robots.txt for *understanding* rather than access. It is a community convention rather than an official standard, support is not guaranteed, and it takes about twenty minutes to write — which is why it is worth doing anyway.",
    },

    { t: "h2", text: "What it is for" },
    {
      t: "p",
      text: "Your homepage is written for humans and carries navigation, marketing language and visual structure. A model trying to establish what you are has to infer through all of it. An llms.txt removes the inference: here is the business, here is what it sells, here are the pages that matter.",
    },

    { t: "h2", text: "What it cannot do" },
    {
      t: "ul",
      items: [
        "It does not grant or deny permission — that is robots.txt and your terms of use.",
        "It does not guarantee anything is read. No provider promises to honour it.",
        "It will not rescue a site that AI crawlers cannot fetch in the first place.",
        "It is not a ranking factor and nobody should sell it to you as one.",
      ],
    },
    {
      t: "callout",
      title: "An honest assessment",
      text: "This is a twenty-minute job with uncertain but plausible upside and no downside. Do it after the things that definitely matter — retrievability, answer-first pages, consistent entity data — not instead of them.",
    },

    { t: "h2", text: "How to write a good one" },
    {
      t: "ol",
      items: [
        "Open with an H1 of your business name.",
        "Follow with a blockquote summarising, in a few sentences, what you do, who for, and where.",
        "List the facts a model would otherwise have to guess: plans, pricing, coverage, method.",
        "Link your key pages under clear headings, each with a short description of what the page answers.",
        "Keep it current. A stale file is worse than none, because it confidently states things that are no longer true.",
      ],
    },
    {
      t: "p",
      text: "Write it for a reader who knows nothing about you and has no patience. Marketing language is actively counterproductive here — plain, factual sentences are what survive being read by a machine.",
    },

    { t: "h2", text: "A worked example" },
    {
      t: "p",
      text: "You can read ours at [/llms.txt](/llms.txt). It names the business, states the model and pricing, lists the questions each page answers, and avoids a single slogan.",
    },

    { t: "h2", text: "Where it sits in the priority list" },
    {
      t: "table",
      head: ["Priority", "Work", "Why"],
      rows: [
        ["1", "Allow AI crawlers", "Nothing else matters if you cannot be fetched"],
        ["2", "Answer-first pages", "Determines whether you are liftable"],
        ["3", "Consistent entity data", "Determines whether you are identifiable"],
        ["4", "Third-party corroboration", "Determines whether you are trusted"],
        ["5", "llms.txt", "Cheap, plausible, not a substitute for any of the above"],
      ],
    },
  ],
};
