import type { Article } from "../types";

export const article: Article = {
  slug: "why-isnt-my-business-in-chatgpt",
  title: "Why isn’t my business showing up in ChatGPT?",
  metaTitle: "Why Isn’t My Business Showing Up in ChatGPT?",
  description:
    "The six reasons AI assistants don’t name your business — and how to diagnose which one applies to you, in order of how often it’s the real cause.",
  lede: "If an assistant recommends your competitors and never mentions you, it is almost always one of six specific causes. Here is how to work out which.",
  eyebrow: "Diagnosis",
  tag: "HOW-TO",
  published: "2026-12-03",
  readMinutes: 7,
  faqs: [
    {
      q: "Does ChatGPT use Google rankings to decide what to recommend?",
      a: "Not directly. When it searches, it retrieves and reads pages, and sites that rank well are more likely to be retrieved — but ranking first does not guarantee being named, and being named does not require ranking first.",
    },
    {
      q: "Can I pay to appear in ChatGPT answers?",
      a: "There is no ad slot inside an organic recommendation. You earn the mention by being retrievable, clearly described, and corroborated by sources the model trusts.",
    },
    {
      q: "How long until a fix shows up in answers?",
      a: "Retrieval-based answers can reflect on-site changes within days to weeks. Knowledge the model carries from training shifts far more slowly, which is why third-party coverage matters as much as your own pages.",
    },
  ],
  related: ["how-to-get-cited-by-ai-assistants", "track-your-brand-across-ai-assistants"],
  next: [
    { href: "/#scan", title: "Run the free scan", body: "See whether an AI assistant names your business for the questions your customers ask, and who it names instead." },
    { href: "/tools/ai-crawler-checker", title: "Check that AI crawlers can read your site", body: "Crawler by crawler: whether robots.txt, a noindex tag or a firewall keeps ChatGPT, Gemini, Claude and the others out." },
    { href: "/sample-audit", title: "See a finished audit", body: "Ten buyer questions across four assistants, share of voice, the sources behind the answers and the fixes, written out." },
  ],
  blocks: [
    {
      t: "answer",
      text: "**Your business is missing from ChatGPT for one of six reasons:** the crawlers that feed it cannot read your site; your pages never state plainly what you do and who you serve; your business facts disagree across the web; nobody else corroborates you; the assistant was never asked a question you could win; or you are being named, but only in phrasings you have not checked. The first step is not to fix anything — it is to find out which.",
    },

    { t: "h2", text: "First, confirm you are actually missing" },
    {
      t: "p",
      text: "Most people conclude they are invisible after asking one question once. That is not a measurement. Assistants vary their answers between sessions, phrasings and regions, so a single miss tells you very little.",
    },
    {
      t: "p",
      text: "Write down ten questions a real customer would ask — not questions about you, but about the problem you solve. Ask every assistant each one. Record whether you were named and who was named instead. Now you have a baseline rather than an impression.",
    },
    {
      t: "callout",
      title: "Shortcut",
      text: "Our [free visibility scan](/#scan) does exactly this across several assistants at once and shows you who got recommended in your place.",
    },

    { t: "h2", text: "The six causes, in the order they usually bite" },

    { t: "h3", text: "1. The crawlers cannot read you" },
    {
      t: "p",
      text: "Assistants that search the live web send their own crawlers — GPTBot, ClaudeBot, Google-Extended, PerplexityBot and others. If your robots.txt blocks them, or your content only appears after JavaScript runs, or your pages are slow enough to time out, you are invisible for mechanical reasons that have nothing to do with quality.",
    },
    {
      t: "p",
      text: "This is the most common cause and the easiest to fix. Check your robots.txt first. Many sites blocked AI crawlers years ago as a precaution and never revisited the decision.",
    },

    { t: "h3", text: "2. Your pages never say plainly what you do" },
    {
      t: "p",
      text: "A model has to be able to answer “what is this business, who is it for, where does it operate” from your page without inferring. Marketing copy that leads with a slogan and never states the category fails this test. So does a homepage where the only description of the service sits inside an image.",
    },
    {
      t: "ul",
      items: [
        "State the category in plain words on the homepage — “a dental practice in Austin”, not “redefining smiles”.",
        "Give each service its own page that opens by naming the service.",
        "Put who you serve, where, and what it costs in text, not graphics.",
      ],
    },

    { t: "h3", text: "3. Your facts disagree across the web" },
    {
      t: "p",
      text: "If your business name, address, phone number or description differ between your site, your directory listings and your social profiles, models cannot resolve you to one confident entity. Faced with ambiguity, they reach for a competitor they are sure about.",
    },

    { t: "h3", text: "4. Nobody else corroborates you" },
    {
      t: "p",
      text: "Assistants reward agreement. A brand described the same way across independent sources — directories, reviews, press, comparison articles, industry lists — is safer to recommend than one that only describes itself. If every claim about you originates on your own domain, you are a single unverified source.",
    },
    {
      t: "p",
      text: "This is why AI visibility work overlaps with digital PR, and why it cannot be done entirely on your own website.",
    },

    { t: "h3", text: "5. You are targeting questions nobody asks" },
    {
      t: "p",
      text: "Businesses often optimise for the phrase they use internally rather than the one buyers use. Customers do not ask for “comprehensive oral healthcare solutions”; they ask for a dentist near them who takes their insurance and can see them this week.",
    },

    { t: "h3", text: "6. You are being named — just not where you looked" },
    {
      t: "p",
      text: "Visibility is uneven. You might be named consistently by Perplexity and never by ChatGPT, or named for one service and not another, or named in one city but not the next. Without measuring per assistant and per question, you can easily conclude you are invisible when you are actually winning a narrow slice.",
    },

    { t: "h2", text: "Work out which one applies to you" },
    {
      t: "ol",
      items: [
        "**Check retrievability.** Look at robots.txt for AI crawler rules. Load a key page with JavaScript disabled and see whether the words survive.",
        "**Read your own homepage as a stranger.** Can you state the category, audience and location from the text alone in ten seconds?",
        "**Search your business name.** Does every result describe you the same way, with the same address and phone?",
        "**Count independent sources.** How many places that are not yours describe what you do?",
        "**Rebuild your question list** from how customers actually speak, not how you write.",
        "**Measure per assistant and per question**, then re-measure monthly.",
      ],
    },
    {
      t: "p",
      text: "Fix them in that order. The mechanical causes are cheap and fast; the authority ones compound slowly and are what eventually make you the default recommendation. For the full method, read [the AI visibility guide](/resources/how-to-get-cited-by-ai-assistants).",
    },
  ],
};
