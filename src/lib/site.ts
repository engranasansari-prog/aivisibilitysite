import { canonicalOrigin } from "./canonical";
import { BRAND } from "./theme";

/**
 * Canonical site origin — metadata, sitemap, robots and JSON-LD all derive
 * absolute URLs from it. See lib/canonical.ts for why it is pinned rather
 * than read from the deploying project.
 */
export const SITE_URL = canonicalOrigin();

export const SITE_NAME = BRAND;

export const SITE_TAGLINE = "Be the business AI recommends.";

/**
 * The Open Graph fields every page shares. The root layout sets only these:
 * each page's og:title and og:description then come from its own title and
 * description (Next fills them in), and its picture from its own
 * `opengraph-image.tsx`. A page that sets `openGraph` itself replaces the
 * whole object, so it spreads this first. Never put a title, description or
 * url back in the layout's: every page without its own would then share the
 * home page's, and LinkedIn and Facebook would preview the home page.
 */
export const OG_BASE = { type: "website", siteName: BRAND, locale: "en_US" } as const;

export const SITE_DESCRIPTION =
  "SeenVia AI is an AI visibility platform and service: track how often ChatGPT, Gemini, Claude and Grok mention your business, see why competitors get cited instead, and optimize with AEO, GEO, AI SEO and local SEO until you're the answer.";

/** Absolute URL helper for metadata/JSON-LD. */
export const abs = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
