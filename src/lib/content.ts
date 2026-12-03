export type NavKey = "home" | "platform" | "method" | "solutions" | "pricing" | "company";

export const NAV_ITEMS: { key: NavKey; label: string; href: string }[] = [
  { key: "platform", label: "Platform", href: "/platform" },
  { key: "method", label: "How it works", href: "/how-it-works" },
  { key: "solutions", label: "Solutions", href: "/solutions" },
  { key: "pricing", label: "Pricing", href: "/pricing" },
  { key: "company", label: "Company", href: "/company" },
];

export const FOOTER_COLUMNS: { title: string; links: { text: string; href: string }[] }[] = [
  {
    title: "Platform",
    links: [
      { text: "Visibility Tracking", href: "/platform#tracking" },
      { text: "Competitor Benchmarking", href: "/platform#benchmarking" },
      { text: "Answer Optimization", href: "/platform#aeo" },
      { text: "GEO", href: "/platform#geo" },
      { text: "Local AI Visibility", href: "/platform#local" },
      { text: "Alerts & Reporting", href: "/platform#reporting" },
    ],
  },
  {
    title: "Solutions",
    links: [
      { text: "Local Business", href: "/solutions" },
      { text: "E-commerce", href: "/solutions" },
      { text: "SaaS & Tech", href: "/solutions" },
      { text: "Enterprise", href: "/solutions" },
      { text: "Agencies", href: "/solutions" },
    ],
  },
  {
    title: "Company",
    links: [
      { text: "About", href: "/company" },
      { text: "How it works", href: "/how-it-works" },
      { text: "Pricing", href: "/pricing" },
      { text: "Contact", href: "/contact" },
      { text: "Press & brand facts", href: "/press" },
    ],
  },
  {
    title: "Resources",
    links: [
      { text: "AI Visibility Guide", href: "/resources/ai-visibility-guide" },
      { text: "GEO vs SEO", href: "/resources/geo-vs-seo" },
      { text: "Glossary", href: "/resources/glossary" },
      { text: "All resources", href: "/resources" },
      { text: "Free Scan", href: "/#scan" },
    ],
  },
];

export type ScanPlatform = {
  name: string;
  mention: boolean;
  rank: string;
};

export const SCAN_PLATFORMS: ScanPlatform[] = [
  { name: "ChatGPT", mention: true, rank: "#4" },
  { name: "Google AI Overviews", mention: false, rank: "—" },
  { name: "Perplexity", mention: true, rank: "#6" },
  { name: "Claude", mention: false, rank: "—" },
  { name: "Copilot", mention: false, rank: "—" },
];

export const TICKER_ITEMS = [
  "best crm for small business",
  "affordable dentist near me",
  "top project management tools",
  "best running shoes 2026",
  "reliable hvac company austin",
  "best email marketing platform",
  "ai note taking app",
  "top rated law firm near me",
  "most comfortable work boots",
  "best budget espresso machine",
  "which accounting software",
  "best pediatrician nearby",
];

export const PLATFORM_CHIPS = [
  "ChatGPT",
  "Google AI Overviews",
  "Perplexity",
  "Claude",
  "Copilot",
  "Gemini",
  "Meta AI",
];

export const TESTIMONIALS = [
  {
    quote:
      "We went from invisible to the first brand ChatGPT names in our category. It paid for itself inside a month.",
    initials: "MR",
    name: "Maya R.",
    role: "Head of Growth, DTC skincare",
  },
  {
    quote: "Finally a team that actually understands AEO and GEO instead of recycling old SEO advice at us.",
    initials: "DL",
    name: "David L.",
    role: "Founder, B2B SaaS",
  },
  {
    quote:
      "Our clinics now show up for “near me” questions across every assistant. A genuine game-changer for local.",
    initials: "PN",
    name: "Priya N.",
    role: "Marketing Director, multi-location dental",
  },
];

export const CAPABILITIES = [
  {
    tag: "TRACK",
    title: "Visibility Tracking",
    body: "Measure share-of-voice, mention rate and sentiment across every assistant, for the questions your buyers actually ask.",
  },
  {
    tag: "BENCHMARK",
    title: "Competitor Benchmarking",
    body: "Rank against rivals prompt-by-prompt and see precisely who wins each answer and why.",
  },
  {
    tag: "AEO",
    title: "Answer Optimization",
    body: "Structure content and schema so models quote you as the direct answer, not just a background link.",
  },
  {
    tag: "GEO",
    title: "Generative Engine Opt.",
    body: "Shape how generative models understand your entities, expertise and brand narrative.",
  },
  {
    tag: "LOCAL",
    title: "Local AI Visibility",
    body: "Win “near me” and local-intent answers across assistants and AI-powered maps.",
  },
  {
    tag: "REPORT",
    title: "Alerts & Reporting",
    body: "Real-time movement alerts and clean, shareable reports for teams and clients.",
  },
];

export const DISCIPLINES = [
  {
    abbr: "AI SEO",
    title: "AI-ready SEO",
    body: "The foundation: crawlable, structured, authoritative content and technical hygiene that models can actually find, parse and trust.",
  },
  {
    abbr: "AEO",
    title: "Answer Engine Optimization",
    body: "Formatting and structuring your expertise so assistants lift it verbatim as the answer to real user questions.",
  },
  {
    abbr: "GEO",
    title: "Generative Engine Optimization",
    body: "Influencing how generative models represent your brand, entities and reputation across their training and retrieval.",
  },
  {
    abbr: "LOCAL",
    title: "Local SEO for AI",
    body: "Owning local and “near me” intent — profiles, citations, reviews and structured data assistants rely on for local answers.",
  },
];

export const PROCESS_STEPS = [
  { num: "01", title: "Baseline", body: "Map your category questions and score your current visibility across all assistants." },
  { num: "02", title: "Diagnose", body: "Identify gaps, winning competitors and the reasons behind every citation." },
  { num: "03", title: "Optimize", body: "Fix content, structure, schema and entities — self-serve or done-for-you." },
  { num: "04", title: "Amplify", body: "Build the authority signals and coverage models reward with citations." },
  { num: "05", title: "Measure", body: "Track the climb, prove impact and iterate every month." },
];

export const HOW_IT_WORKS_STEPS = [
  { num: "[ 01 ]", title: "Baseline", body: "We map your category's real questions and scan every assistant to score where you stand today." },
  { num: "[ 02 ]", title: "Diagnose", body: "Pinpoint the gaps, the winning competitors, and the exact reasons models cite them over you." },
  { num: "[ 03 ]", title: "Optimize", body: "Fix content, structure, schema and entities so models can trust and quote you — self-serve or done-for-you." },
  { num: "[ 04 ]", title: "Measure", body: "Watch your score climb, track wins per assistant, and report the impact to everyone who cares." },
];

export const SOLUTIONS = [
  {
    tag: "LOCAL / SMB",
    title: "Local & Small Business",
    body: "Be the shop, clinic or firm assistants recommend for “near me” and local questions in your area.",
    win: "Win local + “near me” answers",
  },
  {
    tag: "E-COMMERCE / DTC",
    title: "E-commerce & DTC",
    body: "Get your products named and compared when shoppers ask AI what to buy.",
    win: "Own product-recommendation prompts",
  },
  {
    tag: "SAAS / TECH",
    title: "SaaS & Tech",
    body: "Become the tool assistants suggest in your category, with the right features cited.",
    win: "Lead “best software for…” answers",
  },
  {
    tag: "MID-MARKET",
    title: "Mid-Market",
    body: "Scale visibility across products and regions with tracking, benchmarking and expert support.",
    win: "Consistent multi-brand coverage",
  },
  {
    tag: "ENTERPRISE",
    title: "Enterprise",
    body: "Protect and grow brand presence across markets with governance, SSO and custom reporting.",
    win: "Enterprise-grade visibility control",
  },
  {
    tag: "AGENCIES",
    title: "Agencies",
    body: "Add AI visibility to your services with white-label reporting and multi-client dashboards.",
    win: "A new, in-demand service line",
  },
];

export const VALUES = [
  { num: "01", title: "Answers over rankings", body: "We optimize for being the recommendation, not just a blue link nobody clicks." },
  { num: "02", title: "Transparent in USD & in method", body: "Clear pricing, clear reporting, and no black-box promises. You see exactly what we do." },
  { num: "03", title: "Move at model speed", body: "Assistants change weekly. We track the shifts and adapt your strategy continuously." },
];

export type PricingTier = {
  name: string;
  monthly?: number;
  annual?: number;
  priceLabel?: string;
  subLabel?: string;
  tag: string;
  cta: string;
  ctaHref: string;
  featured: boolean;
  custom: boolean;
  features: string[];
};

export const PRICING_TIERS: PricingTier[] = [
  {
    name: "Starter",
    monthly: 99,
    annual: 79,
    tag: "Local & small business",
    cta: "Start free trial",
    ctaHref: "/#scan",
    featured: false,
    custom: false,
    features: [
      "1 brand or location",
      "25 tracked questions",
      "5 tracked competitors",
      "Weekly scans · all assistants",
      "Email alerts",
      "AEO readiness checklist",
    ],
  },
  {
    name: "Growth",
    monthly: 299,
    annual: 239,
    tag: "Growing & mid-market",
    cta: "Start free trial",
    ctaHref: "/#scan",
    featured: true,
    custom: false,
    features: [
      "3 brands or locations",
      "150 tracked questions",
      "15 tracked competitors",
      "Daily scans · all assistants",
      "GEO optimization playbooks",
      "Monthly content briefs",
      "Slack + email alerts",
      "API access",
    ],
  },
  {
    name: "Scale",
    monthly: 699,
    annual: 559,
    tag: "Multi-location & enterprise",
    cta: "Start free trial",
    ctaHref: "/#scan",
    featured: false,
    custom: false,
    features: [
      "10 brands or locations",
      "750 tracked questions",
      "Unlimited competitors",
      "Real-time monitoring",
      "Local AI visibility suite",
      "Custom dashboards & exports",
      "SSO + roles",
      "Priority support",
    ],
  },
  {
    name: "Managed",
    priceLabel: "Custom",
    subLabel: "Tailored scope",
    tag: "Full-service AI SEO",
    cta: "Book a call",
    ctaHref: "/contact",
    featured: false,
    custom: true,
    features: [
      "Dedicated visibility strategist",
      "Content production & publishing",
      "Technical AEO / GEO implementation",
      "Entity & knowledge-graph work",
      "Quarterly roadmap & reviews",
      "Everything in Scale",
    ],
  },
];

export const FAQS = [
  {
    q: "What exactly is AI visibility?",
    a: "It’s how often — and how favorably — AI assistants like ChatGPT, Gemini, Perplexity, Claude and Grok mention and cite your business when people ask questions in your category.",
  },
  {
    q: "Can you guarantee I’ll be recommended?",
    a: "No, and you should be wary of anyone who does. These systems are probabilistic and change weekly. What we can do is raise the odds across every engine, measure the trend honestly, and show you the evidence behind every finding.",
  },
  {
    q: "How is this different from the SEO agency I already pay?",
    a: "Classic SEO earns you a position in a list of links. We optimize for being named inside the generated answer, which is decided by different signals — retrievability by AI crawlers, answer-shaped content, entity consistency and third-party corroboration. Good SEO helps; it isn’t sufficient on its own.",
  },
  {
    q: "How fast will I see results?",
    a: "You get a full baseline on day one. Retrieval-driven engines can reflect on-site fixes within weeks; knowledge the models carry from training shifts more slowly. Most businesses see meaningful movement across the first 4–8 weeks.",
  },
  {
    q: "What if it doesn’t work for my business?",
    a: "Cancel anytime — no notice period and no cancellation fee. The baseline scan and the diagnosis of what’s holding you back are yours to keep either way.",
  },
  {
    q: "Do I need the software or the managed service?",
    a: "Most start on the platform to see where they stand, then add the managed service when they want us to do the implementation work. You can mix and match, and move between them.",
  },
  {
    q: "Is my data safe, and do you need access to my site?",
    a: "A scan needs nothing but your domain — no logins, no code on your site. If you later want us to implement fixes, we’ll agree exactly what access that needs first.",
  },
  {
    q: "Which assistants do you cover?",
    a: "ChatGPT, Google Gemini and AI Overviews, Perplexity, Claude and Grok. Microsoft Copilot has no public API, so we report it as not measured rather than guessing — and we’ll add engines as they matter.",
  },
  {
    q: "Is the pricing really US-based?",
    a: "Yes — transparent USD pricing with no setup fees and no minimum term. EU and Australia pricing arrives as we expand into those regions.",
  },
];

export const DASHBOARD_MENTION_RATE = [
  { name: "ChatGPT", value: 82 },
  { name: "Perplexity", value: 74 },
  { name: "Gemini", value: 61 },
];

export const DASHBOARD_SHARE_OF_VOICE = [
  { name: "Your brand", value: 41, self: true },
  { name: "Competitor A", value: 28, self: false },
  { name: "Competitor B", value: 19, self: false },
  { name: "Others", value: 12, self: false, muted: true },
];

/* Copy for the home-page bento cards (differs from the /platform CAPABILITIES copy). */
export const BENTO_COPY = {
  track: {
    tag: "TRACK",
    title: "Visibility Tracking",
    body: "Mention rate, share-of-voice and sentiment across every assistant, for the questions your buyers actually ask.",
  },
  benchmark: {
    tag: "BENCHMARK",
    title: "Competitor Benchmarking",
    body: "See who wins each answer — and why.",
  },
  cells: [
    {
      tag: "AEO",
      title: "Answer Optimization",
      body: "Structure content so models quote you as the direct answer — not just a link.",
    },
    {
      tag: "GEO",
      title: "Generative Engine Opt.",
      body: "Shape how generative models understand your entities, expertise and story.",
    },
    {
      tag: "LOCAL",
      title: "Local AI Visibility",
      body: "Win “near me” and local-intent answers across assistants and AI maps.",
    },
  ],
  alerts: {
    title: "Alerts & Reporting",
    body: "Know the moment your visibility moves — and share clean reports with your team or clients.",
    channels: "Slack · Email · API",
  },
};

export const BENTO_TRACKING = [
  { name: "ChatGPT", value: 82 },
  { name: "Perplexity", value: 74 },
  { name: "Gemini", value: 61 },
];

export const BENTO_BENCHMARK = [
  { name: "Your brand", value: 41, self: true },
  { name: "Competitor A", value: 28, self: false },
  { name: "Competitor B", value: 19, self: false },
];
