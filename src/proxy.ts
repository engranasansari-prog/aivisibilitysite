import { NextResponse, type NextRequest } from "next/server";

/**
 * Keeps duplicate deployments out of the index.
 *
 * This repo is wired to several Vercel projects, so every push publishes the
 * same site under several hostnames — plus a fresh preview URL per build. All
 * of them are crawlable, which means Google and the AI crawlers can find four
 * identical copies of a company whose product is "be the one answer". That
 * splits authority and lets a model pick whichever copy it likes as canonical.
 *
 * So: anything that is not the canonical host gets `X-Robots-Tag: noindex`.
 * The header is used rather than a meta tag because it also covers
 * sitemap.xml, robots.txt and the OG image, which carry no HTML head.
 *
 * Deliberately opt-in. If NEXT_PUBLIC_SITE_URL is not set we do nothing at
 * all, because the fallback in lib/site.ts is a domain that may not be the
 * one being served — and a bug here would noindex the real site, which is a
 * far worse failure than one duplicate getting crawled.
 */

const canonicalHost = (() => {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  if (!raw) return null;
  try {
    return new URL(raw).host.toLowerCase();
  } catch {
    return null;
  }
})();

export function proxy(req: NextRequest) {
  const res = NextResponse.next();

  // Preview builds are never the canonical copy, whatever else is configured.
  if (process.env.VERCEL_ENV === "preview") {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  if (!canonicalHost) return res;

  const host = req.headers.get("host")?.split(":")[0].toLowerCase();
  if (host && host !== canonicalHost) {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return res;
}

export const config = {
  // Everything except Next's own assets — the header has to reach
  // sitemap.xml and robots.txt, not just pages.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
