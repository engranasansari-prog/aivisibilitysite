import { NextResponse, type NextRequest } from "next/server";

/**
 * Keeps duplicate deployments out of the index.
 *
 * Every build publishes the same site under more than one hostname: Vercel
 * mints a fresh URL per deployment (and this repo was wired to four Vercel
 * projects until the three spares were deleted on 12 Dec 2026), and a new
 * host serves a temporary address before the domain is connected. All of
 * them are crawlable, which means Google and the AI crawlers can find
 * identical copies of a company whose product is "be the one answer". That
 * splits authority and lets a model pick whichever copy it likes as canonical.
 *
 * So: anything that is not the canonical host gets `X-Robots-Tag: noindex`.
 * The header is used rather than a meta tag because it also covers
 * sitemap.xml, robots.txt and the OG image, which carry no HTML head.
 *
 * It used to be opt-in, because the old fallback origin was a domain nothing
 * was served on and a mistake here would noindex the real site. The origin is
 * now pinned to the live host (lib/canonical.ts), and the rule only ever
 * touches hostnames that are copies by nature (COPY_HOST_SUFFIXES: Vercel's
 * addresses, and the temporary address Hostinger gives a site before its
 * domain is connected), so it is safe to have on by default.
 *
 * And once a custom domain is set in NEXT_PUBLIC_SITE_URL, the first address
 * (the pinned -tsrf host) stops serving pages at all: each request goes, by
 * a permanent redirect, to the same page on the domain, so every link the
 * old address earned counts for the new one. Set the variable only after
 * the domain itself opens the site, or the redirect points at nothing.
 */

import { CANONICAL_ORIGIN, canonicalOrigin } from "@/lib/canonical";

const hostOf = (origin: string) => {
  try {
    return new URL(origin).host.toLowerCase();
  } catch {
    return null;
  }
};

const canonicalHost = hostOf(canonicalOrigin());

/**
 * Hosts that only ever serve a copy: Vercel's per-project and per-build
 * addresses, and the temporary *.hostingersite.com address Hostinger gives a
 * web app until its domain is connected (Dec 2026: the site moves there).
 */
const COPY_HOST_SUFFIXES = [".vercel.app", ".hostingersite.com"];

/**
 * The address the site lived at before a custom domain, once
 * NEXT_PUBLIC_SITE_URL names one: every request to it is sent, path and
 * query kept, to the same page on the domain. 308 is permanent like 301
 * (search engines move the old page's standing to the new one) but keeps the
 * method, so a form or an owner's run link in an old email still works.
 * Null while the site still lives at its first address.
 */
const legacyHost = (() => {
  const pinned = hostOf(CANONICAL_ORIGIN);
  return pinned && canonicalHost && pinned !== canonicalHost ? pinned : null;
})();

export function proxy(req: NextRequest) {
  const host = req.headers.get("host")?.split(":")[0].toLowerCase();

  if (legacyHost && host === legacyHost) {
    const to = new URL(req.nextUrl.pathname + req.nextUrl.search, canonicalOrigin());
    return NextResponse.redirect(to, 308);
  }

  const res = NextResponse.next();

  // Preview builds are never the canonical copy, whatever else is configured.
  if (process.env.VERCEL_ENV === "preview") {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  if (!canonicalHost) return res;

  // Only ever hosts that are copies by nature (COPY_HOST_SUFFIXES): the
  // per-deployment URLs Vercel mints for every build, and a host's temporary
  // address. A custom domain is never noindexed by this, so adding one
  // without updating NEXT_PUBLIC_SITE_URL cannot quietly drop the real site
  // from search.
  if (host && host !== canonicalHost && COPY_HOST_SUFFIXES.some((s) => host.endsWith(s))) {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return res;
}

export const config = {
  // Everything except Next's own assets — the header has to reach
  // sitemap.xml and robots.txt, not just pages.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
