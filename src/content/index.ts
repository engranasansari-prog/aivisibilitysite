import { RIVALS } from "@/lib/compare";
import type { Article } from "./types";
import { article as whyNotChatgpt } from "./articles/why-not-in-chatgpt";
import { article as howToGetCited } from "./articles/how-to-get-cited";
import { article as aeoVsSeo } from "./articles/aeo-vs-seo";
import { article as trackBrand } from "./articles/track-your-brand";
import { article as llmsTxt } from "./articles/llms-txt";
import { article as localBusiness } from "./articles/local-business";
import { article as ecommerce } from "./articles/ecommerce";
import { article as saas } from "./articles/saas";
import { article as aiCrawlers } from "./articles/ai-crawlers";

/** Every data-driven article, in the order they appear on the index. */
export const ARTICLES: Article[] = [
  whyNotChatgpt,
  howToGetCited,
  trackBrand,
  aeoVsSeo,
  localBusiness,
  ecommerce,
  saas,
  aiCrawlers,
  llmsTxt,
];

export const getArticle = (slug: string) => ARTICLES.find((a) => a.slug === slug);

/**
 * Related reading: the article's own picks first, topped up with others
 * sharing its tag so every page links onward to at least three.
 */
export function relatedArticles(article: Article, count = 3): Article[] {
  const picked = (article.related ?? [])
    .map((s) => getArticle(s))
    .filter((a): a is Article => Boolean(a));

  const filler = ARTICLES.filter(
    (a) => a.slug !== article.slug && !picked.some((p) => p.slug === a.slug),
  ).sort((a, b) => {
    const score = (x: Article) => (x.tag === article.tag ? 0 : 1);
    return score(a) - score(b);
  });

  return [...picked, ...filler].slice(0, count);
}

/** How a tag reads on a card or an article's head: "How-to", not "HOW-TO". */
export function tagLabel(tag: Article["tag"]): string {
  return tag.charAt(0) + tag.slice(1).toLowerCase();
}

/**
 * The one hand-built resource that is not an article.
 *
 * The guide and the GEO-vs-SEO comparison used to live here too, as pages
 * that duplicated articles of the same name — two URLs competing for one
 * query, which is why neither ranked. They now 301 to the articles.
 */
export const LEGACY_RESOURCES = [
  {
    tag: "REFERENCE" as const,
    title: "Glossary",
    description:
      "AEO, GEO, mention rate, share of voice, entities, AI crawlers — every term, defined in plain English.",
    href: "/resources/glossary",
  },
];

/** One card on /resources (the menu's "Learn"). */
export type LearnItem = { tag: Article["tag"]; title: string; body: string; href: string };

/**
 * Everything Learn lists, in order: the glossary, the articles, then the
 * comparisons with other tools (the menu counts /compare under Learn, so
 * Learn lists them). New entries go at the end, so no card's drawing changes.
 */
export const LEARN_ITEMS: LearnItem[] = [
  ...LEGACY_RESOURCES.map((r) => ({ tag: r.tag as Article["tag"], title: r.title, body: r.description, href: r.href })),
  ...ARTICLES.map((a) => ({ tag: a.tag, title: a.title, body: a.description, href: `/resources/${a.slug}` })),
  ...RIVALS.map((r) => ({ tag: "COMPARISON" as const, title: r.title, body: r.blurb, href: `/compare/${r.slug}` })),
];

/** The topics Learn filters by, in the order its buttons show them. A topic with nothing in it gets no button. */
export const LEARN_TOPICS: { tag: Article["tag"]; label: string }[] = [
  { tag: "HOW-TO", label: "How-to guides" },
  { tag: "INDUSTRY", label: "By industry" },
  { tag: "COMPARISON", label: "Comparisons" },
  { tag: "REFERENCE", label: "Reference" },
  { tag: "GUIDE", label: "Guides" },
];

/** "how-to", "comparison": a topic as written in Learn's address (?topic=). */
export const topicKey = (tag: Article["tag"]) => tag.toLowerCase();

/**
 * Which drawing of its tag's motif a resource gets: its place among the
 * resources with the same tag, in the order Learn lists them. The card and
 * the article's head both read it, so they always show the same drawing.
 */
export function motifVariant(href: string): number {
  const me = LEARN_ITEMS.find((r) => r.href === href);
  if (!me) return 0;
  return LEARN_ITEMS.filter((r) => r.tag === me.tag).findIndex((r) => r.href === href);
}
