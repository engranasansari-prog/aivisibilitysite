import type { MetadataRoute } from "next";
import { abs } from "@/lib/site";
import { ARTICLES } from "@/content";

const LAST_MODIFIED = new Date("2026-08-14");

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
    page("/how-it-works", 0.8),
    page("/solutions", 0.8),
    page("/pricing", 0.9),
    page("/company", 0.6),
    page("/contact", 0.6),
    page("/resources", 0.7),
    page("/resources/ai-visibility-guide", 0.8, "monthly"),
    page("/resources/geo-vs-seo", 0.8, "monthly"),
    page("/resources/glossary", 0.7, "monthly"),
    ...ARTICLES.map((a) => ({
      url: abs(`/resources/${a.slug}`),
      lastModified: new Date(a.updated ?? a.published),
      changeFrequency: "monthly" as const,
      priority: 0.75,
    })),
    page("/press", 0.5, "monthly"),
    page("/privacy", 0.2, "yearly"),
    page("/terms", 0.2, "yearly"),
    page("/security", 0.3, "yearly"),
  ];
}
