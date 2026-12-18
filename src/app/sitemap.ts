import type { MetadataRoute } from "next";
import { abs } from "@/lib/site";
import { ARTICLES } from "@/content";
import { RIVALS } from "@/lib/compare";
import { INDUSTRIES } from "@/lib/industries";
import { TOOLS } from "@/lib/tools/catalog";

/**
 * When the site's pages last changed in a way a reader would notice (the
 * new look and fonts on every page, 17 Dec 2026). Google uses lastmod
 * only while it stays true, so bump this with any change to the pages'
 * content, and never set it to the build time: an unchanged page that claims
 * a new date every deploy teaches Google to ignore the field. Articles carry
 * their own dates.
 */
const LAST_MODIFIED = new Date("2026-12-18");

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (
    path: string,
    priority: number,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] = "weekly",
  ) => ({
    url: abs(path),
    lastModified: LAST_MODIFIED,
    changeFrequency,
    priority,
  });

  return [
    page("/", 1),
    page("/platform", 0.9),
    page("/solutions", 0.8),
    page("/pricing", 0.9),
    page("/monitor", 0.8),
    page("/sample-audit", 0.8),
    page("/tools", 0.8),
    ...TOOLS.map((t) => page(`/tools/${t.slug}`, 0.8)),
    page("/for", 0.7),
    ...INDUSTRIES.map((i) => page(`/for/${i.slug}`, 0.75)),
    page("/compare", 0.6, "monthly"),
    ...RIVALS.map((r) => page(`/compare/${r.slug}`, 0.6, "monthly")),
    page("/company", 0.6),
    page("/contact", 0.6),
    page("/resources", 0.7),
    page("/resources/glossary", 0.7, "monthly"),
    ...ARTICLES.map((a) => ({
      url: abs(`/resources/${a.slug}`),
      lastModified: new Date(a.updated ?? a.published),
      changeFrequency: "monthly" as const,
      priority: 0.75,
    })),
    page("/privacy", 0.2, "yearly"),
    page("/terms", 0.2, "yearly"),
    page("/refunds", 0.2, "yearly"),
    page("/security", 0.3, "yearly"),
  ];
}
