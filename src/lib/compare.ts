/**
 * The comparison pages (/compare/[slug]): us beside the tools a business
 * owner is most likely to try first.
 *
 * Rules, because these pages are only worth anything if they are fair:
 * - Every fact about a rival comes from its own public pages, read on CHECKED
 *   and linked from the page. Nothing from review sites or memory.
 * - Where their pages don't say, we don't guess: the cell says "not
 *   mentioned on the pages we read", never "No".
 * - Each page says plainly when the rival is the better choice.
 * Re-check the facts (and the date) before changing a price or a claim here.
 */

import { AUDIT_PRICE, DFY_PRICE, MONITOR_PRICE } from "@/lib/prices";
import { BRAND, BRAND_SHORT } from "@/lib/theme";

export const CHECKED = "10 December 2026";

/** What the free scan asks, from its live settings (see freeScanFacts in lib/scan/engine.ts). */
export type FreeScan = { asks: string; names: string };

export type Row = {
  label: string;
  them: string;
  /** Our column. A function when it describes the free scan, which is configurable. */
  us: string | ((f: FreeScan) => string);
};

export type Rival = {
  slug: string;
  /** As written in headings: "HubSpot’s AI Search Grader". */
  name: string;
  /** The column heading and short mentions: "HubSpot’s grader". */
  short: string;
  /** Their own pages, the sources for every fact below. */
  links: { label: string; url: string }[];
  title: string;
  description: string;
  h1: string;
  lede: string;
  /** One line for cards linking to the page. */
  blurb: string;
  /** What it is, in one paragraph, from their pages. */
  about: string;
  rows: Row[];
  chooseThem: string[];
  chooseUs: string[];
  faq: { q: string; a: string }[];
};

const AUDIT_FOUR = `ChatGPT, Gemini, Claude and Grok, in the ${AUDIT_PRICE} audit`;

export const RIVALS: Rival[] = [
  {
    slug: "hubspot-ai-search-grader",
    name: "HubSpot’s AI Search Grader",
    short: "HubSpot’s grader",
    links: [{ label: "HubSpot AI Search Grader", url: "https://www.hubspot.com/ai-search-grader" }],
    title: `${BRAND_SHORT} vs HubSpot AI Search Grader`,
    description:
      `${BRAND} compared with HubSpot’s free AI Search Grader: what each checks, what you get, what it costs, and which one fits a small or local business.`,
    h1: `${BRAND_SHORT} vs HubSpot’s AI Search Grader`,
    blurb: "A free check of how AI perceives your brand, beside a check of whether AI recommends your business.",
    lede: "Both are free and take about a minute. HubSpot’s grader scores how AI perceives your brand. Ours checks whether AI names your business when customers ask who to choose, and who it names instead.",
    about:
      "HubSpot’s AI Search Grader is a free, one-time check of how ChatGPT, Perplexity and Gemini see your brand. It gives a score out of 100 in five parts: sentiment (40 points), presence quality (20), brand recognition (20), share of voice (10) and market competition (10), with a written interpretation. No account is needed, though a form unlocks the full report. Its paid next step is HubSpot AEO, at $50 a month.",
    rows: [
      { label: "Cost", them: "Free", us: `Free scan; ${AUDIT_PRICE} once for the full audit` },
      {
        label: "Assistants",
        them: "ChatGPT, Perplexity and Gemini",
        us: (f) => `Free scan: ${f.names}. All four (${AUDIT_FOUR})`,
      },
      {
        label: "What it measures",
        them: "How AI perceives your brand: sentiment, recognition, presence, share of voice and market role",
        us: "Whether you’re named when customers ask for a recommendation, how high, in what tone, and who’s named instead",
      },
      {
        label: "Signing up",
        them: "No account; a form unlocks the full report",
        us: "No account; leave an email only if you want the report sent",
      },
      {
        label: "Checks what AI says about you",
        them: "Sentiment is scored; checking facts isn’t one of its five parts",
        us: "Yes: whether each answer speaks well or badly of you, and what Gemini says about you checked against your own website (all four assistants in the audit)",
      },
      {
        label: "Fixes",
        them: "A written interpretation of your scores",
        us: "Up to three fixes free; the audit writes your llms.txt, schema markup and five FAQ answers",
      },
      {
        label: "Paid next step",
        them: "HubSpot AEO, $50 a month",
        us: `The ${AUDIT_PRICE} audit, once, or done-for-you at ${DFY_PRICE} a month`,
      },
    ],
    chooseThem: [
      "You’re a brand or marketing team and want to know how AI feels about you: sentiment and recognition.",
      "You want Perplexity in the check.",
      "You already use HubSpot and plan to use HubSpot AEO.",
    ],
    chooseUs: [
      "You run a local or small business and want to know whether AI names you when customers ask who to choose.",
      "You want to see who it names instead, and why they win.",
      "You want the fixes written for you, or done for you, without a subscription.",
    ],
    faq: [
      {
        q: "Can I use both?",
        a: "Yes, and both are free to try. They answer different questions: HubSpot’s grader tells you how AI perceives your brand, our free scan tells you whether you get named when a customer asks for a recommendation.",
      },
    ],
  },
  {
    slug: "brightlocal",
    name: "BrightLocal",
    short: "BrightLocal",
    links: [
      {
        label: "BrightLocal Local AI Visibility Checker (free)",
        url: "https://www.brightlocal.com/free-local-seo-tools/local-ai-visibility-checker/",
      },
      { label: "BrightLocal Local AI Visibility tracker", url: "https://www.brightlocal.com/local-ai-tools/local-ai-visibility/" },
    ],
    title: `${BRAND_SHORT} vs BrightLocal for AI visibility`,
    description:
      `${BRAND} compared with BrightLocal’s Local AI Visibility Checker and tracker: what each checks, what it costs, and which fits a local business owner.`,
    h1: `${BRAND_SHORT} vs BrightLocal’s AI visibility tools`,
    blurb: "Local SEO software with AI tracking, beside a scan, an audit that writes your fixes, and done-for-you.",
    lede: `BrightLocal is local SEO software with AI tracking built in. ${BRAND_SHORT} is a free scan, an audit that writes your fixes, and a done-for-you service. Here’s which fits.`,
    about:
      "BrightLocal’s free Local AI Visibility Checker asks Google AI Mode or ChatGPT (you pick one) up to five prompts, then emails a PDF with a score out of 100, how often you were named, the local competitors mentioned and the sources the answers drew on. No account is needed. Its Local AI Visibility tracker comes with BrightLocal’s Track, Manage and Grow plans, from $31 a month, with a 14-day free trial: up to 20 prompts per location across Google AI Overviews, AI Mode and ChatGPT, next to its rankings, reviews and listings tools.",
    rows: [
      {
        label: "Free check",
        them: "Up to five prompts on one engine you choose (Google AI Mode or ChatGPT); PDF by email",
        us: (f) => `Asks ${f.asks}, worked out for your business; the result is on screen`,
      },
      {
        label: "Assistants",
        them: "Google AI Overviews, AI Mode and ChatGPT (tracker)",
        us: (f) => `Free scan: ${f.names}. All four (${AUDIT_FOUR})`,
      },
      {
        label: "Competitors and sources",
        them: "Competitors named and the top sources behind the answers",
        us: "Who’s named instead; the audit opens each source page and checks it for your name and your rivals’",
      },
      {
        label: "Checks what AI says about you",
        them: "Not mentioned on the pages we read",
        us: "Yes: each claim an assistant makes about you, checked against your own website",
      },
      {
        label: "Fixes",
        them: "Action items ranked by impact; citation gaps go to its Citation Builder",
        us: "The audit writes your llms.txt, schema markup and five FAQ answers, ready to paste",
      },
      {
        label: "Ongoing tracking",
        them: "Yes, in the Track plan and up, from $31 a month",
        us: `Monthly: Monitor (${MONITOR_PRICE} a month) asks all four assistants the same ten questions every month and emails what moved`,
      },
      {
        label: "Local SEO software",
        them: "Yes: rankings, reviews and listings in one platform",
        us: "No: we focus on what AI assistants say",
      },
      {
        label: "Done for you",
        them: "Not covered on the pages we read",
        us: `Yes: ${DFY_PRICE} a month, we make the fixes and re-audit monthly`,
      },
    ],
    chooseThem: [
      "You want one tool for local SEO (rankings, reviews and listings) with AI tracking alongside.",
      "You want Google AI Overviews and AI Mode tracked over time.",
      "You or an agency will do the work, maybe across several locations.",
    ],
    chooseUs: [
      "You want a clear answer now and the fixes written, without learning new software.",
      "You want Gemini, Claude and Grok checked as well as ChatGPT.",
      "You want to know what AI gets wrong about your business.",
      "You’d rather someone did the fixes for you.",
    ],
    faq: [
      {
        q: "Can I use both?",
        a: "Yes. Many owners will want BrightLocal for reviews and listings anyway. Our audit then shows what the four assistants say about you and writes the fixes, and BrightLocal can keep watching Google’s AI answers.",
      },
    ],
  },
  {
    slug: "otterly",
    name: "Otterly.AI",
    short: "Otterly",
    links: [
      { label: "Otterly.AI pricing", url: "https://otterly.ai/pricing" },
      { label: "Otterly.AI plans explained", url: "https://help.otterly.ai/pricing-of-otterlyai" },
    ],
    title: `${BRAND_SHORT} vs Otterly.AI`,
    description:
      `${BRAND} vs Otterly.AI: a daily AI-search tracking dashboard, or a scan, an audit with written fixes and done-for-you work. Prices, coverage and fit.`,
    h1: `${BRAND_SHORT} vs Otterly.AI`,
    blurb: "A daily monitoring dashboard for marketers, beside one clear report with the fixes written.",
    lede: `Otterly is a monitoring dashboard for marketing teams and agencies. ${BRAND_SHORT} is a free scan, an audit that writes your fixes, and a done-for-you service for business owners. Here’s which fits.`,
    about:
      "Otterly.AI tracks the prompts you choose across AI search engines, every day. Plans are $29 a month for 16 prompts (Lite), $189 for 120 (Standard) and $489 for 403 (Premium), 15% less paid yearly, with a free trial. ChatGPT, Google AI Overviews, Perplexity and Microsoft Copilot are included; Gemini and Google AI Mode are paid add-ons, and engines such as Claude and Grok use extra credits.",
    rows: [
      { label: "Price", them: "$29, $189 or $489 a month", us: `Free scan; ${AUDIT_PRICE} once for the audit` },
      { label: "Free option", them: "A free trial", us: (f) => `A free scan: ${f.asks}` },
      {
        label: "Assistants",
        them: "ChatGPT, Google AI Overviews, Perplexity and Copilot; Gemini and AI Mode as add-ons",
        us: AUDIT_FOUR.charAt(0).toUpperCase() + AUDIT_FOUR.slice(1),
      },
      {
        label: "Questions",
        them: "16 to 403 prompts you write, checked daily",
        us: "Ten your customers would ask, worked out for your business",
      },
      {
        label: "Fixes",
        them: "Recommendations (three a week on Lite)",
        us: "Written for you: llms.txt, schema markup and five FAQ answers",
      },
      {
        label: "Ongoing tracking",
        them: "Yes, daily: it’s the core of the product",
        us: `Monthly: Monitor (${MONITOR_PRICE} a month) asks all four assistants the same ten questions every month and emails what moved`,
      },
      {
        label: "Built for",
        them: "Marketing teams and agencies: workspaces, an API, Data Studio",
        us: "Business owners: one report in plain English, or we do the work",
      },
    ],
    chooseThem: [
      "You want to track many prompts every day and watch the trend.",
      "You’re a marketing team or agency and want workspaces, an API or Data Studio reports.",
      "You need Perplexity, Copilot or Google AI Overviews tracked.",
    ],
    chooseUs: [
      "You own the business and want one clear report, not a dashboard to check.",
      "You want the fixes written for you, or done for you.",
      "You want to know what AI gets wrong about your business.",
      "You’d rather pay once than subscribe.",
    ],
    faq: [
      {
        q: "Can I use both?",
        a: "Yes. Our audit tells you where you stand and writes the fixes; a tracker like Otterly can then watch the prompts that matter every day.",
      },
    ],
  },
];

/** Questions every comparison answers. */
export function compareFaqs(r: Rival): { q: string; a: string }[] {
  return [
    ...r.faq,
    {
      q: "Is this comparison fair?",
      a: `We wrote it, so read it with that in mind. Every fact about ${r.short} comes from its own public pages, read on ${CHECKED} and linked on this page. Prices and features change: check theirs before you buy, and if we’ve got something wrong, tell us and we’ll correct it.`,
    },
  ];
}

export const rivalBySlug = (slug: string) => RIVALS.find((r) => r.slug === slug);

export const ourCell = (row: Row, f: FreeScan) => (typeof row.us === "function" ? row.us(f) : row.us);
