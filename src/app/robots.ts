import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Everyone — including AI/answer-engine crawlers (GPTBot, ClaudeBot,
      // Google-Extended, PerplexityBot, Grok, etc.) — may read the site.
      // Being crawlable by AI engines is the product's whole point.
      { userAgent: "*", allow: "/", disallow: ["/api/"] },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
