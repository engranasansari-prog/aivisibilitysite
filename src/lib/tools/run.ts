import { fetchPage, fetchResource, type Resource } from "@/lib/scan/web";
import { SITE_URL } from "@/lib/site";
import { readFacts, nameFrom, type SiteFacts } from "./facts";
import { ANSWER_BOTS, TRAINING_BOTS, parseRobots, verdictFor, type Bot, type Robots, type Verdict } from "./robots";
import { checkSchema, type SchemaReport } from "./schema";
import { buildLlmsTxt, pickPages, shortTitle, type KeyPage } from "./llms";

/**
 * The three free tools, end to end: fetch what they need from the visitor's
 * site (always through the SSRF-safe fetchers in lib/scan/web.ts), then hand
 * it to the pure checkers. Each returns a report or a sentence a visitor can
 * act on — never a stack trace.
 */

export type ToolError = {
  error: string;
  /** The site answered with this refusal (403, 429…): the visitor gets the "blocked" finding and the paste box. */
  blocked?: number;
};
export const isToolError = (v: unknown): v is ToolError => Boolean(v && typeof v === "object" && "error" in v);

/**
 * Where the page a report was built from came from, when it wasn't the live
 * site: the Internet Archive's public copy (the site turned us away), or the
 * HTML the owner pasted in. Shown above the result, so nobody mistakes a
 * months-old copy for their page today.
 */
export type PageSource = { kind: "archive"; date: string; refused: number } | { kind: "pasted" };

type Home = { res: Resource; facts: SiteFacts; source?: PageSource };

/** Pasted HTML: the most a visitor may send (a big homepage is ~300 KB). */
export const PASTE_MAX = 700_000;

/** The homepage as HTML, https first, then www; the Internet Archive's copy if the site refuses us. */
export async function loadHome(domain: string, opts: { archive?: boolean } = {}): Promise<Home | ToolError> {
  let refused: number | null = null;
  for (const host of [domain, `www.${domain}`]) {
    const res = await fetchResource(`https://${host}/`, { accept: /html|xhtml/i, maxBytes: 700_000, timeoutMs: 7_000 });
    if (res && res.status < 400 && res.body) return { res, facts: readFacts(res.body, res.url) };
    if (res && res.status >= 400) refused = res.status;
  }
  if (refused && opts.archive === false) {
    return { error: `${domain} turned our checker away (error ${refused}). Sites that block unfamiliar visitors often block AI crawlers too.`, blocked: refused };
  }
  if (refused) {
    // We never pose as a browser to get past a site's bot protection. A
    // public copy, made by an archive the site let in, is fair to read.
    const copy = await archivedHome(domain);
    if (copy) return { ...copy, source: { kind: "archive", date: copy.date, refused } };
    return {
      error: `${domain} turned our checker away (error ${refused}). Paste your page’s code below instead, or see what the block means for AI.`,
      blocked: refused,
    };
  }
  return { error: `We couldn’t reach ${domain}. Check the address, or try again in a minute.` };
}

/** A home built from HTML the owner pasted in, read as if it came from their own address. */
export function pastedHome(domain: string, html: string): Home | ToolError {
  const body = html.slice(0, PASTE_MAX);
  if (!/<(html|head|body|meta|title)\b/i.test(body)) {
    return { error: "That doesn’t look like a web page’s code. Open your homepage, choose View page source, copy all of it and paste it here." };
  }
  const url = `https://${domain}/`;
  const res: Resource = { url, status: 200, contentType: "text/html", body, robotsTag: "" };
  return { res, facts: readFacts(body, url), source: { kind: "pasted" } };
}

/**
 * The Internet Archive's newest copy of the homepage (archive.org's public
 * availability API, then the snapshot's original HTML via the `id_` form).
 * Its links are read against the real address, so the drafts point at the
 * live site, never at the archive.
 */
async function archivedHome(domain: string): Promise<(Home & { date: string }) | null> {
  // A bare domain usually redirects to www (or a country path), so its newest
  // capture is often a 301: the www address is asked too, and a redirect
  // capture is fine, since the archive's own redirect leads to the page it saved.
  const names = domain.startsWith("www.") ? [domain] : [domain, `www.${domain}`];
  const found = await Promise.all(names.map((name) => newestCapture(name)));
  const best = found
    .filter((c): c is Capture => c !== null)
    .sort((a, b) => Number(b.ok) - Number(a.ok) || b.stamp.localeCompare(a.stamp))[0];
  if (!best) {
    console.warn("TOWNTALK_ARCHIVE", JSON.stringify({ domain, result: "no capture" }));
    return null;
  }
  const url = `https://${domain}/`;
  const snap = await fetchResource(`https://web.archive.org/web/${best.stamp}id_/${best.url}`, {
    accept: /html|xhtml/i,
    maxBytes: 700_000,
    timeoutMs: 12_000,
  });
  if (!snap || snap.status >= 400 || !snap.body) {
    console.warn("TOWNTALK_ARCHIVE", JSON.stringify({ domain, result: "snapshot failed", status: snap?.status ?? null }));
    return null;
  }
  const date = `${best.stamp.slice(0, 4)}-${best.stamp.slice(4, 6)}-${best.stamp.slice(6, 8)}`;
  const res: Resource = { url, status: 200, contentType: "text/html", body: snap.body, robotsTag: "" };
  return { res, facts: readFacts(snap.body, url), date };
}

type Capture = { stamp: string; url: string; ok: boolean };

/** The archive's newest usable capture of one address (2xx, or a redirect it can follow). */
async function newestCapture(name: string): Promise<Capture | null> {
  const lookup = await fetchResource(`https://archive.org/wayback/available?url=${encodeURIComponent(`${name}/`)}`, {
    accept: /json/i,
    timeoutMs: 10_000,
    maxBytes: 20_000,
  });
  if (!lookup || lookup.status >= 400 || !lookup.body) {
    console.warn("TOWNTALK_ARCHIVE", JSON.stringify({ name, result: "lookup failed", status: lookup?.status ?? null }));
    return null;
  }
  try {
    const closest = (JSON.parse(lookup.body) as { archived_snapshots?: { closest?: { available?: boolean; status?: string; timestamp?: string } } })
      .archived_snapshots?.closest;
    if (!closest?.available || !/^[23]\d\d$/.test(closest.status ?? "") || !/^\d{14}$/.test(closest.timestamp ?? "")) return null;
    return { stamp: closest.timestamp!, url: `https://${name}/`, ok: closest.status!.startsWith("2") };
  } catch {
    return null;
  }
}

/* ───────────────────────────── AI crawler check ───────────────────────────── */

export type BotResult = Bot & { allowed: boolean; via: Verdict["via"]; rule: string | null; blockedPaths: string[] };
export type Access = { name: string; status: "open" | "partial" | "blocked"; why: string };
export type CrawlerReport = {
  url: string;
  robots: { state: "found" | "missing" | "error" | "unreachable"; httpStatus: number | null; url: string; sitemaps: string[] };
  home: { status: number | null; noindex: boolean; robotsMeta: string; robotsHeader: string };
  assistants: Access[];
  answerBots: BotResult[];
  trainingBots: BotResult[];
  firewall: { token: string; status: number | null; refused: boolean }[];
  llmsTxt: { found: boolean; url: string };
  open: number;
};

const PROBES = ["OAI-SearchBot", "Claude-SearchBot", "PerplexityBot"];
const REFUSED = new Set([401, 403, 406, 429, 451, 503]);

function botResult(robots: Robots | null, state: CrawlerReport["robots"]["state"], bot: Bot): BotResult {
  // A robots.txt that errors means "keep out" to a well-behaved crawler (RFC 9309 §2.3.1.4).
  if (state === "error") return { ...bot, allowed: false, via: "none", rule: "robots.txt answered with a server error", blockedPaths: [] };
  if (!robots) return { ...bot, allowed: true, via: "none", rule: null, blockedPaths: [] };
  const v = verdictFor(robots, bot.token, "/");
  return { ...bot, allowed: v.allowed, via: v.via, rule: v.rule ? `${v.rule.allow ? "Allow" : "Disallow"}: ${v.rule.path} (line ${v.rule.line})` : null, blockedPaths: v.blockedPaths };
}

export function assistantAccess(r: Pick<CrawlerReport, "answerBots" | "firewall" | "home"> & { robotsAll: { allowed: boolean } }): Access[] {
  const bot = (t: string) => r.answerBots.find((b) => b.token === t)!;
  const walled = (t: string) => r.firewall.find((f) => f.token === t)?.refused ?? false;
  const out: Access[] = [];

  const oai = bot("OAI-SearchBot");
  out.push(
    !oai.allowed
      ? { name: "ChatGPT", status: "blocked", why: "Your robots.txt keeps out OAI-SearchBot, so ChatGPT won’t show your site in its search answers." }
      : walled("OAI-SearchBot")
        ? { name: "ChatGPT", status: "partial", why: "robots.txt lets OAI-SearchBot in, but your server refused us when we asked as OAI-SearchBot. A firewall may be blocking it." }
        : { name: "ChatGPT", status: "open", why: "OAI-SearchBot can read your homepage." },
  );

  const g = bot("Googlebot");
  const ge = bot("Google-Extended");
  out.push(
    !g.allowed
      ? { name: "Gemini", status: "blocked", why: "Your robots.txt keeps out Googlebot: you are out of Google Search, AI Overviews and AI Mode." }
      : r.home.noindex
        ? { name: "Gemini", status: "blocked", why: "Your homepage says noindex, so Google leaves it out of Search, AI Overviews and AI Mode." }
        : !ge.allowed
          ? { name: "Gemini", status: "partial", why: "Google Search and its AI answers can use your pages, but you block Google-Extended, so Gemini apps can’t." }
          : { name: "Gemini", status: "open", why: "Googlebot can read your homepage and Google-Extended isn’t blocked." },
  );

  const cs = bot("Claude-SearchBot");
  const cu = bot("Claude-User");
  out.push(
    !cs.allowed && !cu.allowed
      ? { name: "Claude", status: "blocked", why: "Your robots.txt keeps out Claude-SearchBot and Claude-User." }
      : !cs.allowed || !cu.allowed
        ? { name: "Claude", status: "partial", why: `Your robots.txt keeps out ${!cs.allowed ? "Claude-SearchBot" : "Claude-User"}.` }
        : walled("Claude-SearchBot")
          ? { name: "Claude", status: "partial", why: "robots.txt lets Claude’s crawlers in, but your server refused us when we asked as Claude-SearchBot. A firewall may be blocking it." }
          : { name: "Claude", status: "open", why: "Claude-SearchBot and Claude-User can read your homepage." },
  );

  out.push(
    r.robotsAll.allowed
      ? { name: "Grok", status: "open", why: "xAI publishes no crawler name for Grok; your rules for all bots let crawlers in." }
      : { name: "Grok", status: "blocked", why: "xAI publishes no crawler name for Grok, and your rules for all bots (User-agent: *) keep crawlers out." },
  );

  const p = bot("PerplexityBot");
  out.push(
    !p.allowed
      ? { name: "Perplexity", status: "blocked", why: "Your robots.txt keeps out PerplexityBot." }
      : walled("PerplexityBot")
        ? { name: "Perplexity", status: "partial", why: "robots.txt lets PerplexityBot in, but your server refused us when we asked as PerplexityBot." }
        : { name: "Perplexity", status: "open", why: "PerplexityBot can read your homepage." },
  );

  const b = bot("Bingbot");
  out.push(
    !b.allowed
      ? { name: "Copilot", status: "blocked", why: "Your robots.txt keeps out Bingbot, and Microsoft Copilot answers from Bing." }
      : r.home.noindex
        ? { name: "Copilot", status: "blocked", why: "Your homepage says noindex, so Bing (and so Copilot) leaves it out." }
        : { name: "Copilot", status: "open", why: "Bingbot can read your homepage." },
  );
  return out;
}

export async function crawlerCheck(domain: string): Promise<CrawlerReport | ToolError> {
  // The live site only: an archived copy would say nothing about who it lets in today.
  const home = await loadHome(domain, { archive: false });
  const origin = "error" in home ? `https://${domain}` : new URL(home.res.url).origin;

  const probeUa = (t: string) => `Mozilla/5.0 (compatible; ${t}/1.0; TownTalk crawler check; +${SITE_URL}/tools/ai-crawler-checker)`;
  const [robotsRes, llms, ...probes] = await Promise.all([
    fetchResource(`${origin}/robots.txt`, { accept: /text\/plain|text\/|octet-stream/i, timeoutMs: 6_000 }),
    fetchResource(`${origin}/llms.txt`, { accept: /text\/plain|markdown|octet-stream/i, timeoutMs: 5_000, maxBytes: 50_000 }),
    ...PROBES.map((t) => fetchResource(`${origin}/`, { accept: /^$/, timeoutMs: 6_000, userAgent: probeUa(t) })),
  ]);

  // Neither the homepage nor robots.txt answered: there is nothing to check.
  if ("error" in home && !robotsRes) return home;
  const state: CrawlerReport["robots"]["state"] = !robotsRes
    ? "unreachable"
    : robotsRes.status >= 500
      ? "error"
      : robotsRes.status >= 400 || !robotsRes.body.trim() || /<html/i.test(robotsRes.body.slice(0, 500))
        ? "missing"
        : "found";
  const robots = state === "found" ? parseRobots(robotsRes!.body) : null;
  const homeStatus = "error" in home ? null : home.res.status;
  const robotsMeta = "error" in home ? "" : home.facts.metaRobots;
  const robotsHeader = "error" in home ? "" : home.res.robotsTag.toLowerCase();
  const noindex = /noindex|\bnone\b/.test(`${robotsMeta} ${robotsHeader}`);

  const answerBots = ANSWER_BOTS.map((b) => botResult(robots, state, b));
  const trainingBots = TRAINING_BOTS.map((b) => botResult(robots, state, b));
  const firewall = PROBES.map((token, i) => {
    const s = probes[i]?.status ?? null;
    // When the homepage opened for us, any refusal of the crawler's name is
    // the firewall singling it out. When it didn't open for us either, an
    // explicit refusal (403, 429…) still means a visit under that name was
    // turned away: the check used to call such a site "open", which told an
    // owner whose firewall blocks every bot that AI crawlers could read it.
    const refused =
      homeStatus !== null && homeStatus < 400 ? s === null || REFUSED.has(s) : s !== null && REFUSED.has(s);
    return { token, status: s, refused };
  });
  const all = state === "error" ? { allowed: false } : robots ? { allowed: verdictFor(robots, "*", "/").allowed } : { allowed: true };
  const report = { answerBots, firewall, home: { status: homeStatus, noindex, robotsMeta, robotsHeader }, robotsAll: all };
  const assistants = assistantAccess(report);
  const llmsFound = Boolean(llms && llms.status < 400 && llms.body.trim().startsWith("#"));

  return {
    url: "error" in home ? `${origin}/` : home.res.url,
    robots: { state, httpStatus: robotsRes?.status ?? null, url: robotsRes?.url ?? `${origin}/robots.txt`, sitemaps: robots?.sitemaps.slice(0, 5) ?? [] },
    home: report.home,
    assistants,
    answerBots,
    trainingBots,
    firewall,
    llmsTxt: { found: llmsFound, url: llms?.url ?? `${origin}/llms.txt` },
    open: assistants.filter((a) => a.status === "open").length,
  };
}

/* ────────────────────────────── Schema check ─────────────────────────────── */

export type SchemaResult = SchemaReport & { source?: PageSource };

export async function schemaCheck(domain: string, pasted?: string): Promise<SchemaResult | ToolError> {
  const home = pasted ? pastedHome(domain, pasted) : await loadHome(domain);
  if ("error" in home) return home;
  return { ...checkSchema(home.facts), ...(home.source ? { source: home.source } : {}) };
}

/* ──────────────────────────── llms.txt generator ─────────────────────────── */

export type LlmsReport = {
  url: string;
  name: string;
  draft: string;
  pages: number;
  existing: { found: boolean; url: string; lines: number };
  missing: string[];
  source?: PageSource;
};

export async function llmsDraft(domain: string, pasted?: string): Promise<LlmsReport | ToolError> {
  const home = pasted ? pastedHome(domain, pasted) : await loadHome(domain);
  if ("error" in home) return home;
  const { facts } = home;
  const picked = pickPages(facts, 10);
  const siteName = nameFrom(facts);
  // Each linked page described by its own title and meta description, read in parallel.
  const [existing, ...pages] = await Promise.all([
    fetchResource(`${facts.origin}/llms.txt`, { accept: /text\/plain|markdown|octet-stream/i, timeoutMs: 5_000, maxBytes: 50_000 }),
    ...picked.map((p) => fetchPage(p.url, { timeoutMs: 5_000, maxBytes: 250_000 })),
  ]);
  const keyPages: KeyPage[] = picked.map((p, i) => {
    const page = pages[i];
    const title = page?.title ? shortTitle(page.title, siteName) : p.text || new URL(p.url).pathname;
    const note = (page?.description ?? "").replace(/\s+/g, " ").trim();
    return { url: p.url, title: title.replace(/[[\]]/g, ""), note: note.length > 160 ? `${note.slice(0, 159).trimEnd()}…` : note, optional: p.optional };
  });
  const missing = [
    !facts.description ? "a meta description (the one-line summary)" : null,
    !facts.phones.length ? "a phone number linked on the homepage" : null,
    keyPages.filter((p) => !p.optional).length < 3 ? "links from your homepage to your main pages" : null,
    keyPages.some((p) => !p.note && !p.optional) ? "meta descriptions on some of your pages" : null,
  ].filter((x): x is string => Boolean(x));
  const found = Boolean(existing && existing.status < 400 && existing.body.trim().startsWith("#"));
  return {
    url: home.res.url,
    name: siteName,
    draft: buildLlmsTxt(facts, keyPages),
    pages: keyPages.length,
    existing: { found, url: existing?.url ?? `${facts.origin}/llms.txt`, lines: found ? existing!.body.trim().split(/\n/).length : 0 },
    missing,
    ...(home.source ? { source: home.source } : {}),
  };
}
