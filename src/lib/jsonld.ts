import { FAQS, PRICING_TIERS } from "./content";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, abs } from "./site";

/**
 * The canonical machine-readable description of the business.
 *
 * This is the entity every other piece of structured data points at, and
 * the thing assistants resolve "who is SeenVia AI" against. Keep it exactly
 * consistent with the business facts published anywhere else — directories,
 * profiles, press — because disagreement is what makes models hedge.
 *
 * `sameAs` should list the official profiles as they are claimed. Entries are
 * added only once a profile genuinely exists; a dead link here actively
 * undermines the entity rather than strengthening it.
 */
export const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  alternateName: "SeenVia",
  url: SITE_URL,
  slogan: "Be the answer AI gives.",
  description: SITE_DESCRIPTION,
  logo: {
    "@type": "ImageObject",
    url: abs("/icon.svg"),
  },
  image: abs("/opengraph-image"),
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "sales",
      url: abs("/contact"),
      availableLanguage: ["English"],
      areaServed: "US",
    },
    {
      "@type": "ContactPoint",
      contactType: "customer support",
      url: abs("/contact"),
      availableLanguage: ["English"],
    },
  ],
  sameAs: [] as string[],
  areaServed: [
    { "@type": "Country", name: "United States" },
  ],
  knowsAbout: [
    "AI visibility",
    "Answer Engine Optimization (AEO)",
    "Generative Engine Optimization (GEO)",
    "AI SEO",
    "Local SEO",
    "Large language model citations",
  ],
};

export const webSiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: SITE_URL,
  name: SITE_NAME,
  description: SITE_DESCRIPTION,
  publisher: { "@id": `${SITE_URL}/#organization` },
};

export const softwareApplicationLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: `${SITE_NAME} — AI Visibility Platform`,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  url: abs("/platform"),
  description:
    "Track mention rate, share of voice and sentiment across ChatGPT, Gemini, Perplexity, Claude, Copilot and Grok; benchmark competitors; optimize with AEO and GEO playbooks.",
  offers: PRICING_TIERS.filter((t) => !t.custom).map((t) => ({
    "@type": "Offer",
    name: `${t.name} plan`,
    price: String(t.monthly),
    priceCurrency: "USD",
    category: t.tag,
    url: abs("/pricing"),
  })),
  publisher: { "@id": `${SITE_URL}/#organization` },
};

export const faqPageLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export const serviceLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "AI Visibility Optimization",
  serviceType: "AI SEO / AEO / GEO / Local SEO",
  provider: { "@id": `${SITE_URL}/#organization` },
  areaServed: { "@type": "Country", name: "United States" },
  description:
    "Done-for-you and self-serve AI visibility: baseline scans across major AI assistants, competitor diagnosis, content and schema optimization, and monthly measurement.",
  url: abs("/solutions"),
};

/** The service catalogue, as structured data rather than prose. */
export const serviceCatalogueLd = {
  "@context": "https://schema.org",
  "@type": "OfferCatalog",
  name: `${SITE_NAME} services`,
  url: abs("/solutions"),
  itemListElement: [
    ["AI Visibility Tracking", "Measure mention rate, share of voice and sentiment across every major AI assistant."],
    ["Competitor Benchmarking", "Rank against rivals prompt-by-prompt and see who wins each answer and why."],
    ["Answer Engine Optimization (AEO)", "Structure content and schema so assistants quote you as the direct answer."],
    ["Generative Engine Optimization (GEO)", "Shape how generative models understand your entities, expertise and reputation."],
    ["Local AI Visibility", "Win near-me and local-intent answers across assistants and AI maps."],
    ["Managed AI Visibility Service", "A dedicated strategist and content team doing the implementation for you."],
  ].map(([name, description]) => ({
    "@type": "Offer",
    itemOffered: {
      "@type": "Service",
      name,
      description,
      provider: { "@id": `${SITE_URL}/#organization` },
      areaServed: { "@type": "Country", name: "United States" },
    },
  })),
};

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: abs(item.path),
    })),
  };
}

export function articleLd(a: {
  title: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    url: abs(a.path),
    datePublished: a.datePublished,
    dateModified: a.dateModified ?? a.datePublished,
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    mainEntityOfPage: abs(a.path),
  };
}
