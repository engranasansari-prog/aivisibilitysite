import { REFUND_DAYS } from "@/lib/legal";
import { BRAND_SHORT } from "@/lib/theme";
import { PAYMENT_LINK_FROM, PAYMENT_LINK_WITHIN, auditBuyPath } from "@/lib/order";
import type { TradeArtName } from "@/components/art/TradeArt";
import type { SpotIconName } from "@/components/art/SpotIcon";
import { AUDIT_PRICE, AUDIT_USD, DFY_PRICE, DFY_USD, MONITOR_PRICE } from "@/lib/prices";

/** One FAQ question, quoted twice (the FAQ list and the home page's pick). */
const AUDIT_VS_ASKING = `What’s in the ${AUDIT_PRICE} audit that I can’t get by asking ChatGPT myself?`;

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
    title: "Visibility tracking",
    body: "Measure how often each of the four assistants names you, where it ranks you and your share of voice, for the questions your buyers actually ask.",
  },
  {
    tag: "BENCHMARK",
    title: "Competitor benchmarking",
    body: "Rank against rivals prompt-by-prompt and see precisely who wins each answer and why.",
  },
  {
    tag: "AEO",
    title: "Answer optimization",
    body: "Structure content and schema so models quote you as the direct answer, not just a background link.",
  },
  {
    tag: "GEO",
    title: "Generative engine optimization",
    body: "Shape how generative models understand your entities, expertise and brand narrative.",
  },
  {
    tag: "LOCAL",
    title: "Local AI visibility",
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
    abbr: "Local",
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
export const SOLUTIONS: { slug: string; title: string; body: string; win: string; trades?: { text: string; href: string }[] }[] = [
  {
    slug: "local",
    title: "Local businesses",
    body: "Shops, cafés, restaurants, salons and gyms: be the one assistants recommend for “near me” and local questions in your area.",
    win: "Win local and “near me” answers",
    trades: [
      { text: "Restaurants & cafés", href: "/for/restaurants" },
      { text: "Real estate agents", href: "/for/real-estate" },
    ],
  },
  {
    slug: "practices",
    title: "Clinics and practices",
    body: "Dentists, clinics, physios, law firms and accountants: be the practice the assistant names when someone asks who to trust.",
    win: "Be the practice AI recommends",
    trades: [
      { text: "Dentists", href: "/for/dentists" },
      { text: "Clinics & med spas", href: "/for/clinics" },
      { text: "Law firms", href: "/for/law-firms" },
    ],
  },
  {
    slug: "home-services",
    title: "Home services",
    body: "Plumbers, HVAC, roofers, electricians and cleaners: be the name that comes up when someone needs help today.",
    win: "Get called first",
    trades: [
      { text: "Plumbers, HVAC & electricians", href: "/for/home-services" },
      { text: "Roofers", href: "/for/roofers" },
    ],
  },
  {
    slug: "ecommerce",
    title: "Online shops",
    body: "Get your products named and compared when shoppers ask AI what to buy.",
    win: "Own product-recommendation prompts",
  },
  {
    slug: "saas",
    title: "Software and apps",
    body: "Become the tool assistants suggest in your category, with the right features cited.",
    win: "Lead “best software for…” answers",
  },
  {
    slug: "agencies",
    title: "Agencies",
    body: "Add AI visibility to your services: white-label audits and done-for-you fixes for every client.",
    win: "A new, in-demand service line",
  },
];

/**
 * The homepage's "Who it's for" cards: the seven trades with a page of their
 * own, each beside a question its customers really put to an assistant and
 * drawn by components/art/TradeArt. Owners decide in a glance whether a site
 * is about them; the eighth card says the scan works for anyone else.
 */
export const WHO_FOR: { slug: TradeArtName; name: string; ask: string }[] = [
  { slug: "dentists", name: "Dentists", ask: "Emergency dentist open Saturday in Austin" },
  { slug: "home-services", name: "Home services", ask: "Emergency plumber open now near me" },
  { slug: "law-firms", name: "Law firms", ask: "Best car accident lawyer in Houston" },
  { slug: "restaurants", name: "Restaurants and cafés", ask: "Best brunch spot downtown Chicago" },
  { slug: "clinics", name: "Clinics and med spas", ask: "Physio clinic that takes walk-ins near me" },
  { slug: "real-estate", name: "Real estate agents", ask: "Best agent in Tampa for first-time buyers" },
  { slug: "roofers", name: "Roofers", ask: "Best roofing company near me for storm damage" },
];

/** The homepage's "Here's what you get": what the $199 audit contains, in the owner's words. */
export const AUDIT_GETS: { title: string; body: string; icon: SpotIconName }[] = [
  { title: "Four assistants, 40 answers", body: "ChatGPT, Gemini, Claude and Grok, each asked ten questions your buyers really ask, and how each one talks about you.", icon: "assistants" },
  { title: "Who gets named instead", body: "Your share of voice against the rivals that come up, and up to five you choose.", icon: "rivals" },
  { title: "Why they win", body: "The pages the assistants read before answering, each opened and checked for your name.", icon: "sources" },
  { title: "What AI gets wrong about you", body: "Every claim each assistant makes about your business, checked against your own website.", icon: "factcheck" },
  { title: "Your fixes, written", body: "An llms.txt file, schema markup and five answers to publish, ready to paste.", icon: "fixes" },
  { title: "A 30-day re-check", body: "The same questions again a month later, so you can see what moved.", icon: "recheck" },
];

export const VALUES = [
  { title: "Answers over rankings", body: "We optimize for being the recommendation, not just a blue link nobody clicks." },
  { title: "Open about price and method", body: "Prices on the page, reports you can check line by line, and no black-box promises. You see exactly what we do." },
  { title: "Move at model speed", body: "Assistants change often, so done-for-you clients get a fresh audit every month and a plan that follows what moved." },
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
    price: AUDIT_PRICE,
    priceValue: AUDIT_USD,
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
    price: DFY_PRICE,
    priceValue: DFY_USD,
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

/**
 * "Which one fits me?" on /pricing: up to three questions. Each answer either
 * asks the next question or names one offer from OFFERS. The reasons say only
 * what that offer really includes; `{asks}` is the free scan's live reach
 * (`freeScanAsks()`), so it never promises more assistants than it asks.
 */
export type PlanAnswer = { label: string; next?: string; offer?: Offer["id"] };
export type PlanQuestion = { id: string; q: string; answers: PlanAnswer[] };

export const PLAN_FINDER: PlanQuestion[] = [
  {
    id: "who",
    q: "Who is it for?",
    answers: [
      { label: "My own business", next: "checked" },
      { label: "My clients. I run an agency", offer: "agency" },
    ],
  },
  {
    id: "checked",
    q: "Do you know what AI assistants say about you today?",
    answers: [
      { label: "Not yet", offer: "scan" },
      { label: "Yes, I’ve looked", next: "fixer" },
    ],
  },
  {
    id: "fixer",
    q: "Who will make the fixes?",
    answers: [
      { label: "Me, or my web person", offer: "audit" },
      { label: "I’d like you to do it", offer: "done-for-you" },
    ],
  },
];

/** What the helper says once it has an answer: a heading, then why. */
export const PLAN_RESULTS: Record<Offer["id"], { head: string; why: string }> = {
  scan: {
    head: "Start with the free scan.",
    why: "It asks {asks} your customers ask, then shows who gets named instead of you and what to fix first. About 30 seconds, no card.",
  },
  audit: {
    head: "The AI Visibility Audit fits.",
    why: "All four assistants, the pages behind their answers, a fact-check, and the fixes written out for you or your web person to paste in.",
  },
  "done-for-you": {
    head: "Done-for-you fits.",
    why: "We start with the full audit, make the fixes ourselves and re-check every month to show what moved. Agreed on a call, month to month.",
  },
  agency: {
    head: "Talk to us about agency pricing.",
    why: "Audits and fixes for your clients under your own brand, at wholesale prices. Tell us about your clients and we’ll quote.",
  },
};

/**
 * Monitor, the monthly plan (lib/monitor). Paid by a payment link each month,
 * like everything else (lib/order.ts), so nothing renews by itself.
 */
export const MONITOR = {
  name: "Monitor",
  price: MONITOR_PRICE,
  per: "per month",
  tag: "Watch it every month",
  pitch: "Every month we ask the assistants again and email you what moved, and who passed you.",
  cta: "Start Monitor",
  href: "/monitor",
  features: [
    "The same 10 buyer questions to ChatGPT, Gemini, Claude and Grok, every month",
    "Your score, share of voice and every answer, month by month",
    "An alert at the top when a competitor overtakes you",
    "What to fix next, from that month’s answers",
    "By email, as a PDF and on your own plan page",
    "Paid month by month by payment link: nothing renews by itself",
  ],
};

/** /monitor's questions. */
export const MONITOR_FAQS = [
  {
    q: "How is Monitor different from the audit?",
    a: `The audit is one deep look, once. Monitor runs the same ten questions every month, so you see the trend: whether your fixes are working, and the month a competitor starts getting named instead of you. Each monthly report has the audit’s grid, share of voice and fix plan in it.`,
  },
  {
    q: "How do I pay?",
    a: `By a secure payment link we email you each month, a few days before your report (card or bank transfer, no account needed). Nothing renews by itself: if you don’t pay a month, Monitor pauses and nothing more is charged.`,
  },
  {
    q: "How do I cancel?",
    a: "Every report links to your plan page, with a cancel button. Or just reply to any report. Cancelling stops the next report at once, and your earlier reports stay on the page.",
  },
  {
    q: "Why monthly, not daily?",
    a: "AI answers move with model updates and with what gets published about you, which takes weeks, not hours. A monthly look at forty real answers shows the trend without daily noise, and keeps the price small.",
  },
  {
    q: "When does the first report come?",
    a: "Within 24 hours of your first payment. It is your starting point; from the next month on, every report shows what moved since the one before.",
  },
];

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
    a: `Only if you choose done-for-you. The scan is free and the audit is a single ${AUDIT_PRICE} payment — nothing renews. Done-for-you is month to month: cancel anytime, no notice period, no fee.`,
  },
  {
    q: "What if the audit isn’t useful to me?",
    a: `Ask for a refund within ${REFUND_DAYS} days of paying and you get the full ${AUDIT_PRICE} back, no questions asked. Just reply to any email from us, or message us through the contact page.`,
  },
  {
    q: "How do I pay?",
    a: `Order the audit on the site and we email you a secure payment link from ${PAYMENT_LINK_FROM} within ${PAYMENT_LINK_WITHIN}. You pay on their page by card or bank transfer, with no account needed, and nothing is charged until you do. The audit arrives within 24 hours of payment. Done-for-you is billed the same way, once a month.`,
  },
  {
    q: "Where should I start?",
    a: `With the free scan. If you want the full picture — all four assistants, the websites behind their answers, a fact-check of what each one says about you, and your fixes written out ready to paste — get the ${AUDIT_PRICE} audit (there’s a complete sample at /sample-audit). If you’d rather we did the fixing, book a call about done-for-you.`,
  },
  {
    q: AUDIT_VS_ASKING,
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
    a: `The scan is free. The AI Visibility Audit is ${AUDIT_PRICE}, once. Done-for-you starts at ${DFY_PRICE} a month. Agencies get wholesale pricing. No setup fees and no minimum term.`,
  },
];

/** The five questions the homepage answers; the pricing page has them all. */
export const HOME_FAQS = [
  "Can you guarantee I’ll be recommended?",
  AUDIT_VS_ASKING,
  "Am I signing up for a subscription?",
  "What if the audit isn’t useful to me?",
  "Is my data safe, and do you need access to my site?",
].map((q) => {
  const f = FAQS.find((x) => x.q === q);
  if (!f) throw new Error(`HOME_FAQS: no FAQ "${q}"`);
  return f;
});

/**
 * The questions the section hubs answer (/tools, /for, /compare): what an
 * owner asks before picking a tool, a trade page or a comparison. They give
 * each hub real substance (the hubs were a heading and a grid) and are
 * marked up as FAQPage. `{who}` is replaced with freeScanWho(), so the free
 * scan is never said to ask more assistants than it does.
 */
export const HUB_FAQS: Record<"tools" | "trades" | "compare", { q: string; a: string }[]> = {
  tools: [
    {
      q: "Are these tools really free?",
      a: "Yes. There’s no sign-up and nothing to install: each tool reads your public website the way a crawler does and shows you what it found, in about a minute.",
    },
    {
      q: "How are these different from the free scan?",
      a: "The tools check whether AI assistants can read and understand your site: crawler access, an llms.txt file and your business schema. The free scan checks the result: it asks {who} the questions your customers ask, and shows whether you’re named and who is named instead.",
    },
    {
      q: "A tool found a problem. Can you fix it for me?",
      a: "Each tool gives you the fix to paste: the robots.txt line, the llms.txt file or the schema block. If you’d rather not touch your website, the done-for-you service makes the changes, and the audit writes the fixes out for you.",
    },
    {
      q: "Do AI assistants really use llms.txt and schema?",
      a: "Google says its AI features need neither: they rely on the same signals as its search. llms.txt is a community convention that some AI tools read, with no guarantee the big assistants do. Clear schema helps any reader, person or machine, understand who you are. Both take minutes to get right, which is why they’re here, but they’re the basics, not the whole job.",
    },
  ],
  trades: [
    {
      q: "My trade isn’t listed. Will this work for me?",
      a: "Yes. The free scan and the audit work for any business with a website: they ask the questions your customers ask and read the answers. The trade pages show what tends to decide the answer in each trade.",
    },
    {
      q: "Why does the trade make a difference?",
      a: "Customers ask different questions, and the answers draw on different websites. A dentist is judged on insurance, treatments and patient reviews; a roofer on certifications, insurance claims and photos from nearby jobs. What gets one business named can be irrelevant to another.",
    },
    {
      q: "Is this the same as local SEO?",
      a: "It builds on it. What helps you in Google Maps (a complete Google Business Profile, the same name, address and phone everywhere, recent reviews) also feeds the assistants. AI visibility adds what they need on top: pages that answer customers’ questions plainly, and mentions on the sites their answers quote.",
    },
  ],
  compare: [
    {
      q: "Which tool should a small business start with?",
      a: "A free one. Our scan, HubSpot’s AI Search Grader and BrightLocal’s free checker all show whether assistants mention you. Pay only when you need more than that: an audit if you want every answer, the sources behind them and the fixes written for you, or Monitor if you want the same questions asked every month and the trend emailed to you.",
    },
    {
      q: "How do you check the facts about other tools?",
      a: "From each tool’s own pages, on the date shown on every comparison, with a link to the page. Where a rival’s pages don’t say, the comparison says so rather than guessing. If something has changed, tell us and we’ll correct it.",
    },
    {
      q: `Is ${BRAND_SHORT} a tool or a service?`,
      a: "Both. The free scan and the audit are tools that show where you stand and write the fixes. The done-for-you plan is a service: we make the fixes and re-check the answers every month.",
    },
  ],
};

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

