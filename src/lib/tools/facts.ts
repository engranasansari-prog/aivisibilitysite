import { decode, extractLinks, htmlToText, type Link } from "@/lib/scan/web";

/**
 * What a homepage says about the business in machine-readable form, read
 * from its raw HTML: the tags, the structured data, the contact links. The
 * free tools build everything from this, so nothing they show or draft is
 * invented: a phone number is one the page links to, a profile is one the
 * page links to.
 */

export type SiteFacts = {
  url: string;
  origin: string;
  host: string;
  title: string;
  description: string;
  siteName: string;
  h1: string;
  lang: string;
  canonical: string;
  ogImage: string;
  icon: string;
  /** Combined robots meta values (robots, googlebot, bingbot), lowercased. */
  metaRobots: string;
  jsonLd: string[];
  microdataTypes: string[];
  links: Link[];
  phones: string[];
  emails: string[];
  socials: string[];
};

const SOCIAL = /(^|\.)(facebook\.com|instagram\.com|x\.com|twitter\.com|linkedin\.com|youtube\.com|tiktok\.com|pinterest\.com|threads\.net|yelp\.[a-z.]+|tripadvisor\.[a-z.]+|google\.com\/maps|g\.page|maps\.app\.goo\.gl|github\.com|trustpilot\.com|bbb\.org|angi\.com|houzz\.com|healthgrades\.com|zocdoc\.com|avvo\.com|opentable\.com|zillow\.com|realtor\.com)$/;

function attrs(tag: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of tag.matchAll(/([a-zA-Z_:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) {
    out[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? "").trim();
  }
  return out;
}

const tags = (html: string, name: string) => Array.from(html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "gi")), (m) => attrs(m[0]));

function absolute(u: string, base: string): string {
  try {
    return u ? new URL(u, base).toString() : "";
  } catch {
    return "";
  }
}

export function readFacts(html: string, url: string): SiteFacts {
  const base = new URL(url);
  const metas = tags(html, "meta");
  const meta = (key: string) =>
    metas.find((m) => (m.name ?? m.property ?? "").toLowerCase() === key)?.content ?? "";
  const linksTags = tags(html, "link");
  const rel = (r: string) => linksTags.find((l) => (l.rel ?? "").toLowerCase().split(/\s+/).includes(r))?.href ?? "";
  const { title, description } = htmlToText(html.slice(0, 200_000));
  const links = extractLinks(html, base, 200);

  // extractLinks keeps web and mailto: links; phone numbers are the tel: links.
  const phones = Array.from(
    new Set(Array.from(html.matchAll(/href\s*=\s*["']tel:([^"']+)["']/gi), (m) => decode(m[1]).replace(/\s+/g, " ").trim())),
  ).filter((p) => p.replace(/\D/g, "").length >= 7).slice(0, 3);
  const emails = Array.from(
    new Set(links.filter((l) => l.url.startsWith("mailto:")).map((l) => l.url.slice(7).split("?")[0].toLowerCase())),
  ).filter((e) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(e)).slice(0, 3);
  const socials = Array.from(
    new Set(
      links
        .filter((l) => {
          try {
            const u = new URL(l.url);
            const host = u.hostname.replace(/^www\./, "");
            return u.protocol.startsWith("http") && host !== base.hostname.replace(/^www\./, "") && SOCIAL.test(host + (host === "google.com" ? u.pathname.slice(0, 5) : ""));
          } catch {
            return false;
          }
        })
        .map((l) => l.url),
    ),
  ).slice(0, 10);

  const jsonLd = Array.from(
    html.matchAll(/<script\b[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi),
    (m) => m[1].trim(),
  ).filter(Boolean).slice(0, 20);
  const microdataTypes = Array.from(
    new Set(Array.from(html.matchAll(/itemtype\s*=\s*["']https?:\/\/schema\.org\/([A-Za-z]+)["']/gi), (m) => m[1])),
  ).slice(0, 12);

  const robotsValues = metas
    .filter((m) => ["robots", "googlebot", "bingbot"].includes((m.name ?? "").toLowerCase()))
    .map((m) => (m.content ?? "").toLowerCase());

  const h1 = decode((html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim().slice(0, 140);

  return {
    url,
    origin: base.origin,
    host: base.hostname,
    title,
    description: description || meta("og:description"),
    siteName: meta("og:site_name") || meta("application-name"),
    h1,
    lang: (html.match(/<html\b[^>]*\blang\s*=\s*["']?([a-zA-Z-]+)/i)?.[1] ?? "").toLowerCase(),
    canonical: absolute(rel("canonical"), url),
    ogImage: absolute(meta("og:image"), url),
    icon: absolute(rel("apple-touch-icon") || rel("icon") || rel("shortcut"), url),
    metaRobots: robotsValues.join(", "),
    jsonLd,
    microdataTypes,
    links,
    phones,
    emails,
    socials,
  };
}

/**
 * The business's name, as the page gives it: og:site_name, else the part of
 * the title that isn't a slogan ("Acme Plumbing | 24/7 repairs" → "Acme
 * Plumbing"), else the domain.
 */
export function nameFrom(f: Pick<SiteFacts, "siteName" | "title" | "host">): string {
  if (f.siteName) return f.siteName.slice(0, 80);
  const parts = f.title.split(/\s+[|·•–—-]\s+|\s*[|·•]\s*/).map((s) => s.trim()).filter(Boolean);
  const host = f.host.replace(/^www\./, "").split(".")[0].toLowerCase().replace(/[^a-z0-9]/g, "");
  // The segment that looks most like the domain is the name; otherwise the shortest.
  const scored = parts
    .map((p) => ({ p, hit: p.toLowerCase().replace(/[^a-z0-9]/g, "").includes(host.slice(0, 5)) ? 1 : 0 }))
    .sort((a, b) => b.hit - a.hit || a.p.length - b.p.length);
  return (scored[0]?.p || f.host.replace(/^www\./, "")).slice(0, 80);
}
