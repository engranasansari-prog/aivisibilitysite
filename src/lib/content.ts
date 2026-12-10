import { REFUND_DAYS } from "@/lib/legal";
import { PAYMENT_LINK_FROM, PAYMENT_LINK_WITHIN, auditBuyPath } from "@/lib/order";
import type { TradeIconName } from "@/components/TradeIcon";

export type NavKey = "how" | "who" | "tools" | "pricing" | "learn";

/**
 * Five places, named by what a visitor wants to know rather than by what the
 * pages are called. Each is a different destination; `match` lists the paths
 * that belong to it, so a trade page lights "Who it's for" and an article
 * lights "Learn". Company, Solutions and Compare live in the footer.
 *
 * `hint` is the one line under each item in the phone menu, where there is
 * room to say what a visitor will find before they tap.
 */
export const NAV_ITEMS: { key: NavKey; label: string; href: string; hint: string; match: string[] }[] = [
  { key: "how", label: "How it works", href: "/platform", hint: "The free scan, the audit and the fixes", match: ["/platform"] },
  { key: "who", label: "Who it’s for", href: "/for", hint: "Dentists, trades, law firms and more", match: ["/for", "/solutions"] },
  { key: "tools", label: "Free tools", href: "/tools", hint: "Check your site the way AI reads it", match: ["/tools"] },
  { key: "pricing", label: "Pricing", href: "/pricing", hint: "Free scan, one-off audit, done-for-you", match: ["/pricing"] },
  { key: "learn", label: "Learn", href: "/resources", hint: "Guides, comparisons and a glossary", match: ["/resources", "/compare"] },
];

/** True when `pathname` is the item's page or one of the pages under it. */
export function navActive(item: { match: string[] }, pathname: string): boolean {
  return item.match.some((m) => pathname === m || pathname.startsWith(m + "/"));
}

/**
 * Three columns, every link a different destination.
 *
 * It once had twenty-two links pointing at about eleven places — five
 * "Solutions" entries that all landed on the same page, "About" and
 * "Press" on the same page. Padding a footer out to look substantial costs
 * the one thing a footer is for: letting someone find a specific thing
 * quickly. The trades now have pages of their own (/for), so they get a
 * column; the rest of them are one click away on "All industries".
 */
export const FOOTER_COLUMNS: { title: string; links: { text: string; href: string }[] }[] = [
  {
    title: "Product",
    links: [
      { text: "How it works", href: "/platform" },
      { text: "Pricing", href: "/pricing" },
      { text: "Free scan", href: "/#scan" },
      { text: "Free tools", href: "/tools" },
      { text: "Compare", href: "/compare" },
      { text: "For agencies", href: "/solutions#agencies" },
    ],
  },
  {
    title: "Industries",
    links: [
      { text: "Dentists", href: "/for/dentists" },
      { text: "Home services", href: "/for/home-services" },
      { text: "Law firms", href: "/for/law-firms" },
      { text: "Clinics & med spas", href: "/for/clinics" },
      { text: "Restaurants & cafés", href: "/for/restaurants" },
      { text: "All industries", href: "/for" },
    ],
  },
  {
    title: "Learn",
    links: [
      { text: "All resources", href: "/resources" },
      { text: "Glossary", href: "/resources/glossary" },
      { text: "Company", href: "/company" },
      { text: "Contact", href: "/contact" },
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
  { name: "Google Gemini", mention: false, rank: "—" },
  { name: "Claude", mention: false, rank: "—" },
  { name: "Grok", mention: false, rank: "—" },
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

/** Exactly the assistants a scan queries — no more. Listing ones we do not
 *  measure here would be the same overclaim the scan itself refuses to make. */
export const PLATFORM_CHIPS = ["ChatGPT", "Google Gemini", "Claude", "Grok"];

export const CAPABILITIES = [
  {
    tag: "TRACK",
    title: "Visibility Tracking",
    body: "Measure how often each of the four assistants names you, where it ranks you and your share of voice, for the questions your buyers actually ask.",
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
    body: "Win “near me” and local answers: we ask the questions locals ask, and fix the listings and pages the assistants lean on.",
  },
  {
    tag: "REPORT",
    title: "Reports you can share",
    body: "Every assistant, every question, every competitor — in a report you can forward to your team or clients.",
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

/**
 * The method, in five steps. There used to be two lists of these saying
 * nearly the same thing in different words — one for the homepage, one for
 * the how-it-works page — which meant any edit had to be made twice and
 * usually was not.
 */
export const PROCESS_STEPS = [
  { num: "01", title: "Baseline", body: "We map your category's real questions and scan every assistant to score where you stand today." },
  { num: "02", title: "Diagnose", body: "Pinpoint the gaps, the winning competitors, and the exact reasons models cite them over you." },
  { num: "03", title: "Optimize", body: "Fix content, structure, schema and entities so models can trust and quote you — self-serve or done-for-you." },
  { num: "04", title: "Amplify", body: "Build the authority signals and third-party coverage that models reward with citations." },
  { num: "05", title: "Measure", body: "Re-run the same questions after 30 days and show, assistant by assistant, what moved." },
];

/**
 * `slug` anchors each card, so links can land on the right one.
 *
 * Small businesses only. Mid-market and Enterprise cards used to sit here,
 * promising multi-brand tracking and audits per market that nothing behind
 * the site delivers, and "from the corner shop to the enterprise" told the
 * owners we actually serve that this was probably not for them.
 */
export const SOLUTIONS: { tag: string; slug: string; title: string; body: string; win: string; trades?: { text: string; href: string }[] }[] = [
  {
    tag: "LOCAL / SMB",
    slug: "local",
    title: "Local & Small Business",
    body: "Shops, cafés, restaurants, salons and gyms: be the one assistants recommend for “near me” and local questions in your area.",
    win: "Win local + “near me” answers",
    trades: [
      { text: "Restaurants & cafés", href: "/for/restaurants" },
      { text: "Real estate agents", href: "/for/real-estate" },
    ],
  },
  {
    tag: "PRACTICES",
    slug: "practices",
    title: "Clinics & Practices",
    body: "Dentists, clinics, physios, law firms and accountants: be the practice the assistant names when someone asks who to trust.",
    win: "Be the practice AI recommends",
    trades: [
      { text: "Dentists", href: "/for/dentists" },
      { text: "Clinics & med spas", href: "/for/clinics" },
      { text: "Law firms", href: "/for/law-firms" },
    ],
  },
  {
    tag: "HOME SERVICES",
    slug: "home-services",
    title: "Home Services",
    body: "Plumbers, HVAC, roofers, electricians and cleaners: be the name that comes up when someone needs help today.",
    win: "Get called first",
    trades: [
      { text: "Plumbers, HVAC & electricians", href: "/for/home-services" },
      { text: "Roofers", href: "/for/roofers" },
    ],
  },
  {
    tag: "E-COMMERCE / DTC",
    slug: "ecommerce",
    title: "E-commerce & DTC",
    body: "Get your products named and compared when shoppers ask AI what to buy.",
    win: "Own product-recommendation prompts",
  },
  {
    tag: "SAAS / TECH",
    slug: "saas",
    title: "SaaS & Tech",
    body: "Become the tool assistants suggest in your category, with the right features cited.",
    win: "Lead “best software for…” answers",
  },
  {
    tag: "AGENCIES",
    slug: "agencies",
    title: "Agencies",
    body: "Add AI visibility to your services: white-label audits and done-for-you fixes for every client.",
    win: "A new, in-demand service line",
  },
];

/**
 * The homepage's "Who it's for" row: the owners the site is for, each with a
 * question their customers really put to an assistant. They need to see
 * themselves in one glance; nobody else in this market speaks to them.
 */
export const WHO_FOR: { icon: TradeIconName; name: string; ask: string; href: string }[] = [
  { icon: "tooth", name: "Dentists", ask: "best dentist near me for a crown", href: "/for/dentists" },
  { icon: "wrench", name: "Home services", ask: "emergency plumber open now", href: "/for/home-services" },
  { icon: "scales", name: "Law firms", ask: "car accident lawyer in Houston", href: "/for/law-firms" },
  { icon: "cup", name: "Restaurants & cafés", ask: "best brunch spot downtown", href: "/for/restaurants" },
  { icon: "clinic", name: "Clinics", ask: "physio clinic that takes walk-ins", href: "/for/clinics" },
  { icon: "bag", name: "Shops", ask: "where to buy trail running shoes", href: "/solutions#local" },
];

/** The homepage's "Here's what you get": what the $199 audit contains, in the owner's words. */
export const AUDIT_GETS: { title: string; body: string }[] = [
  { title: "Four assistants, 40 answers", body: "ChatGPT, Gemini, Claude and Grok, each asked ten questions your buyers really ask, and how each one talks about you." },
  { title: "Who gets named instead", body: "Your share of voice against the rivals that come up, and up to five you choose." },
  { title: "Why they win", body: "The pages the assistants read before answering, each opened and checked for your name." },
  { title: "What AI gets wrong about you", body: "Every claim each assistant makes about your business, checked against your own website." },
  { title: "Your fixes, written", body: "An llms.txt file, schema markup and five answers to publish, ready to paste." },
  { title: "A 30-day re-check", body: "The same questions again a month later, so you can see what moved." },
];

export const VALUES = [
  { num: "01", title: "Answers over rankings", body: "We optimize for being the recommendation, not just a blue link nobody clicks." },
  { num: "02", title: "Transparent in USD & in method", body: "Clear pricing, clear reporting, and no black-box promises. You see exactly what we do." },
  { num: "03", title: "Move at model speed", body: "Assistants change often, so done-for-you clients get a fresh audit every month and a plan that follows what moved." },
];

/**
 * Where each offer's button goes. The audit is ordered on /order, and the
 * customer is sent a payment link (lib/order.ts). Done-for-you is a monthly
 * service, agreed on a call and billed by payment link, so its button goes to
 * the contact form, pre-filled with what they wanted.
 */
const AUDIT_CHECKOUT = auditBuyPath(null);
const DFY_CHECKOUT = "/contact?plan=done-for-you";

export type Offer = {
  id: "scan" | "audit" | "done-for-you" | "agency";
  name: string;
  /** Display price, e.g. "$199" or "Custom". */
  price: string;
  /** Numeric price for structured data; null when it is quoted. */
  priceValue: number | null;
  per: string;
  tag: string;
  pitch: string;
  cta: string;
  href: string;
  featured?: boolean;
  features: string[];
};

/**
 * What can actually be bought today. Every line here is something the site
 * or the team delivers now — the old tiers sold a self-serve dashboard with
 * alerts, SSO and an API that did not exist.
 */
export const OFFERS: Offer[] = [
  {
    id: "scan",
    name: "Free scan",
    price: "$0",
    priceValue: 0,
    per: "free",
    tag: "See where you stand",
    pitch: "Your score in about 30 seconds.",
    cta: "Run a free scan",
    href: "/#scan",
    features: [
      "Google Gemini, asked live",
      "3 real buyer questions",
      "Your score and the quotes behind it",
      "Who gets recommended instead — and the websites behind it",
      "A fact-check: what Gemini gets wrong about you",
      "What to fix first, emailed to you",
    ],
  },
  {
    id: "audit",
    name: "AI Visibility Audit",
    price: "$199",
    priceValue: 199,
    per: "one-time",
    tag: "Delivered in 24 hours",
    pitch: "The full picture — and exactly what to fix.",
    cta: "Get the audit",
    href: AUDIT_CHECKOUT,
    featured: true,
    features: [
      "ChatGPT, Gemini, Claude and Grok — 40 answers read",
      "How each one talks about you: positive, neutral or negative",
      "Why they pick your competitors: the pages they read, checked for your name",
      "Fact-check: what each assistant gets wrong about you",
      "Fixes written for you: llms.txt, JSON-LD, 5 answers to publish",
      "Share of voice vs. up to 5 competitors you choose",
      "30-day re-check: then vs now",
      "Delivered within 24 hours of payment: by email, as a PDF and on its own page",
    ],
  },
  {
    id: "done-for-you",
    name: "Done-for-you",
    price: "$499",
    priceValue: 499,
    per: "per month",
    tag: "We fix it for you",
    pitch: "We make the fixes, then prove they worked.",
    cta: "Book a call",
    href: DFY_CHECKOUT,
    features: [
      "Starts with a full audit",
      "Structured data, FAQ and answer pages, llms.txt",
      "Listings and review profiles assistants cite",
      "A monthly re-audit showing what moved",
      "A real person to email, not a ticket queue",
      "Month to month — cancel anytime",
    ],
  },
  {
    id: "agency",
    name: "Agencies",
    price: "Custom",
    priceValue: null,
    per: "",
    tag: "For your clients",
    pitch: "Offer AI visibility under your own brand.",
    cta: "Talk to us",
    href: "/contact?plan=agency",
    features: [
      "White-label audits for every client",
      "Wholesale pricing",
      "We do the fixing — you keep the client",
      "One point of contact",
    ],
  },
];

/** The self-serve subscription. Not built yet, so it takes a waitlist, not money. */
export const MONITOR_SOON = {
  name: "Monitor",
  price: "$39",
  per: "per month",
  pitch:
    "An automatic monthly scan, an emailed report, and an alert when a competitor overtakes you. Join the waitlist and we’ll tell you the day it opens.",
};

export const FAQS = [
  {
    q: "What exactly is AI visibility?",
    a: "It’s how often — and how favorably — AI assistants like ChatGPT, Gemini, Claude and Grok mention and cite your business when people ask questions in your category.",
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
    a: "The free scan takes about 30 seconds, and the audit arrives by email within 24 hours of payment. After fixes go live, assistants that search the web as they answer can reflect them within weeks; what a model learned in training shifts more slowly. Judge it over the first 4–8 weeks, which is why the audit includes a 30-day re-check.",
  },
  {
    q: "Am I signing up for a subscription?",
    a: "Only if you choose done-for-you. The scan is free and the audit is a single $199 payment — nothing renews. Done-for-you is month to month: cancel anytime, no notice period, no fee.",
  },
  {
    q: "What if the audit isn’t useful to me?",
    a: `Ask for a refund within ${REFUND_DAYS} days of paying and you get the full $199 back, no questions asked. Just reply to any email from us, or message us through the contact page.`,
  },
  {
    q: "How do I pay?",
    a: `Order the audit on the site and we email you a secure payment link from ${PAYMENT_LINK_FROM} within ${PAYMENT_LINK_WITHIN}. You pay on their page by card or bank transfer, with no account needed, and nothing is charged until you do. The audit arrives within 24 hours of payment. Done-for-you is billed the same way, once a month.`,
  },
  {
    q: "Where should I start?",
    a: "With the free scan. If you want the full picture — all four assistants, the websites behind their answers, a fact-check of what each one says about you, and your fixes written out ready to paste — get the $199 audit (there’s a complete sample at /sample-audit). If you’d rather we did the fixing, book a call about done-for-you.",
  },
  {
    q: "What’s in the $199 audit that I can’t get by asking ChatGPT myself?",
    a: "Three things. Why: we open the websites the assistants read before answering and show which ones name your competitors and not you. What’s wrong: each assistant describes your business and we check every claim against your own site. And the fixes, written: an llms.txt file, JSON-LD and five answers to publish, all from your own website, nothing invented. Thirty days later we re-run it and show what moved.",
  },
  {
    q: "Is my data safe, and do you need access to my site?",
    a: "A scan needs nothing but your domain — no logins, no code on your site. If you later want us to implement fixes, we’ll agree exactly what access that needs first.",
  },
  {
    q: "Which assistants do you cover?",
    a: "ChatGPT, Google Gemini, Claude and Grok. The free scan asks Google Gemini live; the AI Visibility Audit puts the same questions to all four and scores each one separately. We add engines as they matter, and only once we can measure them properly.",
  },
  {
    q: "What does it cost?",
    a: "The scan is free. The AI Visibility Audit is $199, once. Done-for-you starts at $499 a month. Agencies get wholesale pricing. All in USD, with no setup fees and no minimum term.",
  },
];

/** The five questions the homepage answers; the pricing page has them all. */
export const HOME_FAQS = [
  "Can you guarantee I’ll be recommended?",
  "What’s in the $199 audit that I can’t get by asking ChatGPT myself?",
  "Am I signing up for a subscription?",
  "What if the audit isn’t useful to me?",
  "Is my data safe, and do you need access to my site?",
].map((q) => {
  const f = FAQS.find((x) => x.q === q);
  if (!f) throw new Error(`HOME_FAQS: no FAQ "${q}"`);
  return f;
});

export const DASHBOARD_MENTION_RATE = [
  { name: "ChatGPT", value: 82 },
  { name: "Grok", value: 74 },
  { name: "Claude", value: 68 },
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
    body: "How often each assistant names you, and where it ranks you, for the questions your buyers actually ask.",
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
    title: "Reports you can share",
    body: "Every assistant, every question and every competitor — in a report your team or clients can read.",
    channels: "Email · Monthly",
  },
};

/** Example numbers for the homepage's tracking tab — labelled as an example there. All four assistants. */
export const BENTO_TRACKING = [
  { name: "ChatGPT", value: 82, rank: 2 },
  { name: "Grok", value: 74, rank: 3 },
  { name: "Claude", value: 68, rank: 2 },
  { name: "Gemini", value: 61, rank: 4 },
];

export const BENTO_BENCHMARK = [
  { name: "Your brand", value: 41, self: true },
  { name: "Competitor A", value: 28, self: false },
  { name: "Competitor B", value: 19, self: false },
];
