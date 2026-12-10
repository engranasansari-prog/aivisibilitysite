import { nameFrom, type SiteFacts } from "./facts";

/**
 * A first llms.txt for a website, written from the website itself: the name
 * and summary its homepage gives, the pages its homepage links to (each
 * described by that page's own title and meta description), and the contact
 * details it links to. No model and no guesses: where the site doesn't say
 * something, the draft leaves a [bracket] for the owner.
 *
 * Format: llmstxt.org — an H1 name, a blockquote summary, optional notes,
 * then H2 sections of `- [Title](url): notes`; "Optional" marks the pages an
 * assistant can skip when it is short of room.
 */

export type KeyPage = { url: string; title: string; note: string; optional: boolean };

const SKIP = /\/(wp-admin|wp-login|login|log-in|signin|sign-in|signup|sign-up|register|account|my-account|cart|basket|checkout|search|feed|rss|tag|tags|category|author|page\/\d+|cdn-cgi)(\/|$)|\.(jpe?g|png|gif|webp|svg|pdf|zip|css|js|xml|txt|mp4|mp3)$/i;
const OPTIONAL = /privacy|terms|cookie|legal|disclaimer|accessibility|sitemap|careers|jobs|press|blog|news|articles/i;
const WEIGHT: [RegExp, number][] = [
  [/service|treatment|what-we-do|solutions|products?|shop|collections|menu|practice-areas|repairs?|installation/i, 6],
  [/pric|rates|cost|fees|plans/i, 6],
  [/locations?|areas?|service-area|find-us|directions|visit/i, 5],
  [/about|team|our-story|who-we-are|doctors|attorneys|staff/i, 4],
  [/faq|questions|help/i, 4],
  [/contact|book|appointment|schedule|reserv|quote|estimate/i, 4],
  [/reviews|testimonials|results|case-stud|gallery|portfolio/i, 3],
];

/** The homepage's own links worth listing, best first. */
export function pickPages(facts: SiteFacts, max = 10): { url: string; text: string; optional: boolean }[] {
  const host = facts.host.replace(/^www\./, "");
  const seen = new Set<string>();
  const out: { url: string; text: string; optional: boolean; w: number }[] = [];
  for (const l of facts.links) {
    let u: URL;
    try {
      u = new URL(l.url);
    } catch {
      continue;
    }
    if (!/^https?:$/.test(u.protocol) || u.hostname.replace(/^www\./, "") !== host) continue;
    if (u.pathname === "/" || SKIP.test(u.pathname) || u.pathname.split("/").filter(Boolean).length > 3) continue;
    u.search = "";
    u.hash = "";
    const key = u.pathname.replace(/\/$/, "").toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const text = l.text.replace(/\s+/g, " ").trim();
    const hay = `${u.pathname} ${text}`;
    const w = WEIGHT.reduce((s, [re, n]) => (re.test(hay) ? s + n : s), 0) + (text && text.length <= 40 ? 1 : 0);
    out.push({ url: u.toString(), text, optional: OPTIONAL.test(u.pathname), w });
  }
  return out
    .sort((a, b) => Number(a.optional) - Number(b.optional) || b.w - a.w)
    .slice(0, max)
    .map(({ url, text, optional }) => ({ url, text, optional }));
}

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

/** A page's own title, without the site name tacked on ("Pricing | Acme" → "Pricing"). */
export function shortTitle(title: string, siteName: string): string {
  const parts = title.split(/\s+[|·•–—-]\s+/).map((s) => s.trim()).filter(Boolean);
  const n = siteName.toLowerCase();
  const own = parts.filter((p) => p.toLowerCase() !== n);
  return clip((own[0] ?? parts[0] ?? title).trim(), 60);
}

export function buildLlmsTxt(facts: SiteFacts, pages: KeyPage[]): string {
  const name = nameFrom(facts);
  const summary = facts.description ? clip(facts.description.replace(/\s+/g, " "), 300) : `[One or two sentences: what ${name} does, for whom, and where.]`;
  const contact = [
    `- Website: ${facts.origin}/`,
    facts.phones[0] ? `- Phone: ${facts.phones[0]}` : "- Phone: [your phone number]",
    facts.emails[0] ? `- Email: ${facts.emails[0]}` : null,
  ].filter(Boolean);
  const line = (p: KeyPage) => `- [${p.title}](${p.url})${p.note ? `: ${p.note}` : ""}`;
  const main = pages.filter((p) => !p.optional);
  const optional = pages.filter((p) => p.optional);
  return [
    `# ${name}`,
    "",
    `> ${summary}`,
    "",
    ...contact,
    "",
    "## Pages",
    "",
    ...(main.length
      ? main.map(line)
      : [`- [About](${facts.origin}/about): [who you are and what you do]`, `- [Contact](${facts.origin}/contact): [how to reach you, and where you are]`]),
    "",
    ...(optional.length ? ["## Optional", "", ...optional.map(line), ""] : []),
  ].join("\n");
}
