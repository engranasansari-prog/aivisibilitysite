import type { TradeArtName } from "@/components/art/TradeArt";
import type { Rival } from "@/lib/compare";
import { RIVALS } from "@/lib/compare";
import { MONITOR, OFFERS } from "@/lib/content";
import type { Industry } from "@/lib/industries";
import { REFUND_DAYS } from "@/lib/legal";
import { BRAND } from "@/lib/theme";
import type { ToolInfo } from "@/lib/tools/catalog";
import { TOOLS } from "@/lib/tools/catalog";
import type { ViaPose } from "@/lib/via";

/**
 * The words and the picture on each page's share card: the image a link
 * shows when it is pasted into WhatsApp, LinkedIn, X or Slack. Every page
 * has its own `opengraph-image.tsx`, which passes its card here to
 * `shareImage()` in `share-card.tsx`; that file draws them all alike.
 *
 * The titles are the pages' own headings, so a card never promises what the
 * page doesn't say. Prices come from `OFFERS`, the refund window from
 * `legal.ts`. This file stays light (no renderer) because Next also loads
 * each image route's `alt` and `size` into the page that links to it.
 */

export const SHARE_SIZE = { width: 1200, height: 630 };
export const SHARE_TYPE = "image/png";

export type ShareArt =
  /** The home page's example: an AI answer that names you, second. */
  | { kind: "answer" }
  | { kind: "via"; pose: ViaPose }
  /** One trade's drawing, with Via beside it. */
  | { kind: "trade"; name: TradeArtName }
  /** Four trades' drawings, two by two. */
  | { kind: "trades"; names: [TradeArtName, TradeArtName, TradeArtName, TradeArtName] }
  /** The three offers and their prices, from `OFFERS`. */
  | { kind: "prices" }
  /** Scan, audit, fix: the three steps "How it works" numbers. */
  | { kind: "steps" }
  /** The sample audit's score and who gets named. */
  | { kind: "audit" };

export type ShareCard = {
  /** The small chip over the title: what kind of page this is. */
  kicker: string;
  title: string;
  line?: string;
  art: ShareArt;
};

const audit = OFFERS.find((o) => o.id === "audit")!;

/** "A, B and C". */
const list = (names: string[]) =>
  names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : (names[0] ?? "");

export const PAGE_CARDS = {
  "/": {
    kicker: "Free AI visibility scan",
    title: "Be the business AI recommends.",
    line: "See whether AI assistants name you when customers ask, and what to fix when they don’t.",
    art: { kind: "answer" },
  },
  "/platform": {
    kicker: "How it works",
    title: "Measure it. Fix it. Prove it.",
    line: "A free scan, a full audit, the fixes, and a re-check that shows what moved.",
    art: { kind: "steps" },
  },
  "/pricing": {
    kicker: "Pricing",
    title: "Start free. Pay when it’s worth it.",
    line: "A free scan, a one-time audit, or monthly help. No setup fees.",
    art: { kind: "prices" },
  },
  "/solutions": {
    kicker: "Solutions",
    title: "Built for small businesses.",
    line: "Dentists, plumbers, law firms, restaurants and shops: the businesses customers now ask AI about.",
    art: { kind: "trades", names: ["dentists", "home-services", "law-firms", "restaurants"] },
  },
  "/for": {
    kicker: "Who it’s for",
    title: "What AI tells your customers, trade by trade.",
    art: { kind: "trades", names: ["roofers", "clinics", "real-estate", "law-firms"] },
  },
  "/compare": {
    kicker: "Compare",
    title: "How we compare, honestly.",
    line: `${BRAND} beside ${list(RIVALS.map((r) => r.name))}, every fact linked to its source.`,
    art: { kind: "via", pose: "think" },
  },
  "/tools": {
    kicker: "Free tools",
    title: "Free checks for the basics.",
    line: `${list(TOOLS.map((t) => t.name))}. Free, no sign-up.`,
    art: { kind: "via", pose: "scan" },
  },
  "/resources": {
    kicker: "Learn",
    title: "Learn how the answer gets made.",
    line: "Plain guides to being named by ChatGPT, Gemini, Claude and Grok.",
    art: { kind: "via", pose: "think" },
  },
  "/resources/glossary": {
    kicker: "Glossary",
    title: "The AI visibility glossary.",
    line: "Every term you’ll meet, defined in plain English.",
    art: { kind: "via", pose: "think" },
  },
  "/sample-audit": {
    kicker: "Sample audit",
    title: `This is what ${audit.price} gets you.`,
    line: "A complete AI Visibility Audit, for a coffee roaster we invented.",
    art: { kind: "audit" },
  },
  "/company": {
    kicker: "Company",
    title: "We help businesses stay findable in the age of AI answers.",
    art: { kind: "via", pose: "wave" },
  },
  "/contact": {
    kicker: "Contact",
    title: "Let’s make you the answer.",
    line: "Tell us where AI leaves you out, and we’ll show you what to fix.",
    art: { kind: "via", pose: "wave" },
  },
  "/monitor": {
    kicker: `Monitor · ${MONITOR.price} a month`,
    title: "Know the month AI stops naming you.",
    line: "The same buyer questions to four AI assistants every month, and what moved, emailed to you.",
    art: { kind: "via", pose: "scan" },
  },
  "/order": {
    kicker: "Order",
    title: "Get your AI Visibility Audit.",
    line: `${audit.price}, paid once by a secure payment link, with a ${REFUND_DAYS}-day money-back guarantee.`,
    art: { kind: "via", pose: "celebrate" },
  },
  "/security": {
    kicker: "Security",
    title: "How we protect customer data.",
    line: "Encryption, access control and responsible disclosure.",
    art: { kind: "via", pose: "wave" },
  },
  "/privacy": {
    kicker: "Privacy",
    title: "Privacy policy",
    line: `How ${BRAND} collects, uses and protects your information.`,
    art: { kind: "via", pose: "wave" },
  },
  "/terms": {
    kicker: "Terms",
    title: "Terms of service",
    line: `The terms for using the ${BRAND} website and services.`,
    art: { kind: "via", pose: "wave" },
  },
  "/refunds": {
    kicker: "Refunds",
    title: "Refund policy",
    line: `Any payment refunded in full if you ask within ${REFUND_DAYS} days.`,
    art: { kind: "via", pose: "wave" },
  },
} satisfies Record<string, ShareCard>;

export type CardPath = keyof typeof PAGE_CARDS;

export const tradeCard = (i: Industry): ShareCard => ({
  kicker: `For ${i.name}`,
  title: i.h1,
  art: { kind: "trade", name: i.slug },
});

export const rivalCard = (r: Rival): ShareCard => ({
  kicker: "Compare",
  title: r.h1,
  line: r.blurb,
  art: { kind: "via", pose: "think" },
});

/** The tool's own one-liner, less any question in it: the title already asks it. */
export const toolCard = (t: ToolInfo): ShareCard => ({
  kicker: "Free tool",
  title: t.h1,
  line: t.short
    .split(/(?<=[.?!])\s+/)
    .filter((sentence) => !sentence.endsWith("?"))
    .join(" "),
  art: { kind: "via", pose: "scan" },
});

/** The image's alt text, read out by apps that show it. */
export const shareAlt = (c: ShareCard) => `${c.title} (${BRAND})`;
