import type { Article } from "../types";

export const article: Article = {
  slug: "ai-crawlers-robots-txt",
  title: "AI crawlers and robots.txt: who to allow, and why",
  metaTitle: "AI Crawlers and robots.txt: A Guide",
  description:
    "Which AI crawlers exist, what each one is used for, how to allow or block them in robots.txt, and the trade-off to weigh before you decide.",
  lede: "The most common cause of AI invisibility is a line in a file most teams have not opened in years.",
  eyebrow: "Technical",
  tag: "REFERENCE",
  published: "2026-12-03",
  readMinutes: 6,
  faqs: [
    {
      q: "Does blocking GPTBot remove me from ChatGPT?",
      a: "It prevents that crawler fetching your pages, which removes you from answers that depend on retrieving your site. Knowledge already absorbed in training is not undone by a robots.txt change.",
    },
    {
      q: "Is blocking AI crawlers ever the right call?",
      a: "It can be, for publishers whose business is selling access to content. For most businesses that want to be recommended, blocking is self-defeating — you are opting out of the shelf you want to be on.",
    },
    {
      q: "Does robots.txt stop my content being used for training?",
      a: "It is a request, honoured by the crawlers that choose to honour it, and it covers crawling rather than every possible use. For enforceable limits you need terms and, where applicable, contracts.",
    },
  ],
  related: ["why-isnt-my-business-in-chatgpt", "what-is-llms-txt"],
  next: [
    { href: "/tools/ai-crawler-checker", title: "Check that AI crawlers can read your site", body: "Crawler by crawler: whether robots.txt, a noindex tag or a firewall keeps ChatGPT, Gemini, Claude and the others out." },
    { href: "/tools/llms-txt-generator", title: "Write your llms.txt", body: "A short summary of your business for AI tools, built from your own pages, with nothing invented." },
    { href: "/#scan", title: "Run the free scan", body: "See whether an AI assistant names your business for the questions your customers ask, and who it names instead." },
  ],
  blocks: [
    {
      t: "answer",
      text: "**AI crawlers are the bots that fetch web pages for AI systems — GPTBot, ClaudeBot, Google-Extended, PerplexityBot and others.** If your robots.txt disallows them, you cannot appear in answers that rely on retrieving your site. Most businesses that want to be recommended should allow the crawlers belonging to the assistants they want to appear in, and should check robots.txt first when diagnosing invisibility.",
    },

    { t: "h2", text: "The crawlers worth knowing" },
    {
      t: "table",
      head: ["User-agent", "Belongs to", "Broadly used for"],
      rows: [
        ["GPTBot", "OpenAI", "Crawling for OpenAI’s models and products"],
        ["OAI-SearchBot", "OpenAI", "Search-style retrieval for answers"],
        ["ClaudeBot", "Anthropic", "Crawling for Claude"],
        ["Google-Extended", "Google", "Controls Gemini-related use, separately from Search"],
        ["PerplexityBot", "Perplexity", "Retrieval for Perplexity answers"],
        ["Applebot-Extended", "Apple", "Controls Apple’s AI-related use"],
      ],
    },
    {
      t: "callout",
      title: "Names change",
      text: "Providers add and rename agents. Treat any list, including this one, as a starting point and confirm against each provider’s current documentation before you rely on it.",
    },

    { t: "h2", text: "Google-Extended is the one people get wrong" },
    {
      t: "p",
      text: "Blocking Google-Extended does not remove you from Google Search — it is a separate control covering Gemini-related use. Teams sometimes block it believing they are protecting rankings, and quietly remove themselves from Gemini answers instead.",
    },

    { t: "h2", text: "Allowing them" },
    {
      t: "p",
      text: "The simplest correct configuration for a business that wants to be recommended is to allow everything except genuinely private paths:",
    },
    {
      t: "ul",
      items: [
        "A single `User-agent: *` rule with `Allow: /` and disallows only for admin, checkout, account and internal search paths.",
        "No leftover blanket blocks on AI user-agents from a previous policy.",
        "A `Sitemap:` line pointing at your sitemap.",
      ],
    },
    {
      t: "p",
      text: "Then confirm it. Fetch your own robots.txt in a browser and read it — far more sites than you would expect are still serving a rule somebody added years ago and forgot.",
    },

    { t: "h2", text: "The trade-off, stated honestly" },
    {
      t: "p",
      text: "There is a real tension and it is worth naming. Allowing AI crawlers means your content can be summarised in an answer a user may never click through from. For a business that sells a service, being named in that answer is the win — the citation is the shop window. For a publisher whose revenue is the pageview, the calculation is genuinely different.",
    },
    {
      t: "p",
      text: "Decide based on which of those you are. Most businesses reading this are the first kind and should allow.",
    },

    { t: "h2", text: "Beyond robots.txt" },
    {
      t: "ol",
      items: [
        "Make sure content is in the HTML, not only rendered client-side.",
        "Keep pages fast enough not to be abandoned mid-fetch.",
        "Avoid blocking by IP or user-agent at the CDN or firewall — a surprising number of “robots.txt is fine” cases are blocked a layer lower.",
        "Add an [llms.txt](/resources/what-is-llms-txt) once the above is true.",
      ],
    },
  ],
};
