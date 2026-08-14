import { FAQS, PRICING_TIERS } from "./content";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, abs } from "./site";

export const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: SITE_URL,
  slogan: "Be the answer AI gives.",
  description: SITE_DESCRIPTION,
  logo: {
    "@type": "ImageObject",
    url: abs("/icon.svg"),
  },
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
