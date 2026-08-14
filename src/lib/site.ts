import { BRAND } from "./theme";

/**
 * Canonical site origin. Set NEXT_PUBLIC_SITE_URL in production (e.g. the
 * Vercel domain or a custom domain) — metadata, sitemap, robots and JSON-LD
 * all derive absolute URLs from it.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://citely.vercel.app")
).replace(/\/$/, "");

export const SITE_NAME = BRAND;

export const SITE_TAGLINE = "Be the answer AI gives.";

export const SITE_DESCRIPTION =
  "Citely is an AI visibility platform and service: track how often ChatGPT, Gemini, Perplexity, Claude, Copilot and Grok mention your business, see why competitors get cited instead, and optimize with AEO, GEO, AI SEO and local SEO until you're the answer.";

/** Absolute URL helper for metadata/JSON-LD. */
export const abs = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
