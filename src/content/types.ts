/** Content model for resource articles. */

export type Block =
  | { t: "h2"; text: string }
  | { t: "h3"; text: string }
  | { t: "p"; text: string }
  /** The answer-first box: the direct answer an assistant can lift verbatim. */
  | { t: "answer"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "ol"; items: string[] }
  | { t: "table"; head: string[]; rows: string[][] }
  | { t: "callout"; title: string; text: string };

export type Faq = { q: string; a: string };

export type Article = {
  slug: string;
  /** Shown on the page and in listings. */
  title: string;
  /** <title> — keep under ~60 chars so it isn't truncated in results. */
  metaTitle: string;
  description: string;
  /** Opening paragraph under the H1. */
  lede: string;
  eyebrow: string;
  tag: "GUIDE" | "HOW-TO" | "INDUSTRY" | "COMPARISON" | "REFERENCE";
  published: string;
  updated?: string;
  readMinutes: number;
  blocks: Block[];
  /** Rendered as an FAQ section and emitted as FAQPage structured data. */
  faqs: Faq[];
  /** Slugs of related articles; falls back to same-tag articles. */
  related?: string[];
  /**
   * Where the article leads on this site: the free tool, trade page or offer
   * it points to, shown as "Put it to work" after the FAQs. Links from the
   * guides are how search engines (and readers) reach the pages that sell.
   */
  next?: { href: string; title: string; body: string }[];
};
