import { canonicalOrigin } from "./canonical";
import { BRAND } from "./theme";

/**
 * Canonical site origin — metadata, sitemap, robots and JSON-LD all derive
 * absolute URLs from it. See lib/canonical.ts for why it is pinned rather
 * than read from the deploying project.
 */
export const SITE_URL = canonicalOrigin();

export const SITE_NAME = BRAND;

export const SITE_TAGLINE = "Be the answer AI gives.";

export const SITE_DESCRIPTION =
  "SeenVia AI is an AI visibility platform and service: track how often ChatGPT, Gemini, Claude, Copilot and Grok mention your business, see why competitors get cited instead, and optimize with AEO, GEO, AI SEO and local SEO until you're the answer.";

/** Absolute URL helper for metadata/JSON-LD. */
export const abs = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
