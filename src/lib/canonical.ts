/**
 * The one address this site should be indexed under.
 *
 * Deliberately a module with no imports: src/proxy.ts runs at the edge ahead
 * of rendering, and the Next docs ask that it not lean on shared application
 * modules. Both the proxy and lib/site.ts read the origin from here, so the
 * two can never disagree about which host is the real one.
 *
 * Why it is pinned rather than derived. The fallback used to be
 * VERCEL_PROJECT_PRODUCTION_URL, which is *per project* — and this repository
 * deploys to four Vercel projects. Each one therefore named its own hostname
 * as canonical, so search engines and AI crawlers were handed four sites that
 * each insisted they were the original. Pinning it makes every copy point at
 * the same one.
 *
 * Set NEXT_PUBLIC_SITE_URL when a custom domain is added; it wins over this.
 */
export const CANONICAL_ORIGIN = "https://aivisibilitysite-tsrf.vercel.app";

export function canonicalOrigin(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || CANONICAL_ORIGIN).replace(/\/$/, "");
}
