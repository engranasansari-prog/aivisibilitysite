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

/** The three hand-built resources that predate the content system. */
export const LEGACY_RESOURCES = [
  {
    tag: "GUIDE" as const,
    title: "The AI Visibility Guide",
    description:
      "What AI visibility is, how assistants pick which brands to mention, and the full playbook for earning citations.",
    href: "/resources/ai-visibility-guide",
  },
  {
    tag: "COMPARISON" as const,
    title: "GEO vs SEO",
    description:
      "Where generative engine optimization genuinely differs from classic SEO, what carries over, and how to run both.",
    href: "/resources/geo-vs-seo",
  },
  {
    tag: "REFERENCE" as const,
    title: "Glossary",
    description:
      "AEO, GEO, mention rate, share of voice, entities, AI crawlers — every term, defined in plain English.",
    href: "/resources/glossary",
  },
];
