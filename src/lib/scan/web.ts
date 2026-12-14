import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

/**
 * Fetching pages the visitor (or an assistant) pointed us at.
 *
 * The domain comes from a form, so this is the classic server-side request
 * forgery surface: a domain can resolve to 127.0.0.1 or a cloud metadata
 * address. Every hop — including each redirect — is resolved and refused if
 * it lands anywhere private. Pages are capped in size and time, and only
 * HTML is read.
 */

const UA = "Mozilla/5.0 (compatible; TownTalkBot/1.0; AI visibility check)";

/** Loopback, private, link-local, shared or multicast: never a visitor's own address on the open internet. */
export function privateAddress(ip: string): boolean {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) ||
      a >= 224
    );
  }
  const v6 = ip.toLowerCase();
  return (
    v6 === "::1" ||
    v6 === "::" ||
    v6.startsWith("fc") ||
    v6.startsWith("fd") ||
    v6.startsWith("fe80") ||
    v6.startsWith("::ffff:127.") ||
    v6.startsWith("::ffff:10.") ||
    v6.startsWith("::ffff:192.168.")
  );
}

async function safeHost(url: URL): Promise<boolean> {
  if (url.protocol !== "https:" && url.protocol !== "http:") return false;
  if (url.username || url.password) return false;
  const host = url.hostname;
  if (!host || host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) return false;
  if (isIP(host)) return !privateAddress(host);
  try {
    const addrs = await lookup(host, { all: true });
    return addrs.length > 0 && addrs.every((a) => !privateAddress(a.address));
  } catch {
    return false;
  }
}

/** Follows redirects safely; returns the final URL without reading the body. */
export async function resolveUrl(start: string, timeoutMs = 5_000): Promise<string | null> {
  let url: URL;
  try {
    url = new URL(start);
  } catch {
    return null;
  }
  const deadline = Date.now() + timeoutMs;
  for (let hop = 0; hop < 5; hop++) {
    if (!(await safeHost(url))) return null;
    const left = deadline - Date.now();
    if (left < 300) return null;
    try {
      const res = await fetch(url, {
        method: "GET",
        redirect: "manual",
        headers: { "user-agent": UA, accept: "text/html" },
        signal: AbortSignal.timeout(left),
      });
      const loc = res.headers.get("location");
      res.body?.cancel().catch(() => {});
      if (res.status >= 300 && res.status < 400 && loc) {
        url = new URL(loc, url);
        continue;
      }
      return res.ok ? url.toString() : null;
    } catch {
      return null;
    }
  }
  return null;
}

export type Link = { url: string; text: string };
export type Page = { url: string; title: string; description: string; text: string; links: Link[] };

/** Fetches a page (following redirects safely) and returns its readable text. */
export async function fetchPage(start: string, opts: { timeoutMs?: number; maxBytes?: number } = {}): Promise<Page | null> {
  const timeoutMs = opts.timeoutMs ?? 6_000;
  const maxBytes = opts.maxBytes ?? 400_000;
  let url: URL;
  try {
    url = new URL(start);
  } catch {
    return null;
  }
  const deadline = Date.now() + timeoutMs;
  for (let hop = 0; hop < 5; hop++) {
    if (!(await safeHost(url))) return null;
    const left = deadline - Date.now();
    if (left < 300) return null;
    try {
      const res = await fetch(url, {
        redirect: "manual",
        headers: { "user-agent": UA, accept: "text/html,application/xhtml+xml" },
        signal: AbortSignal.timeout(left),
      });
      const loc = res.headers.get("location");
      if (res.status >= 300 && res.status < 400 && loc) {
        res.body?.cancel().catch(() => {});
        url = new URL(loc, url);
        continue;
      }
      if (!res.ok || !/text\/html|xhtml/i.test(res.headers.get("content-type") ?? "")) {
        res.body?.cancel().catch(() => {});
        return null;
      }
      const html = await readCapped(res, maxBytes);
      return { url: url.toString(), ...htmlToText(html), links: extractLinks(html, url) };
    } catch {
      return null;
    }
  }
  return null;
}

export type Resource = {
  /** The final URL, after redirects. */
  url: string;
  status: number;
  contentType: string;
  /** The body, read only for a 2xx answer of an accepted type; "" otherwise. */
  body: string;
  /** X-Robots-Tag, which can keep a page out of search (and so out of AI answers built on search). */
  robotsTag: string;
};

/**
 * Any small text resource — robots.txt, llms.txt, a page's raw HTML — with
 * the same safety as fetchPage: every hop is resolved and refused if private,
 * size and time are capped. Unlike fetchPage it reports the status of a
 * non-2xx answer (a missing robots.txt means something different from a
 * broken one), and only reads bodies whose content type `accept` allows.
 * Returns null only when the site could not be reached at all.
 */
export async function fetchResource(
  start: string,
  opts: { timeoutMs?: number; maxBytes?: number; accept?: RegExp; userAgent?: string } = {},
): Promise<Resource | null> {
  const timeoutMs = opts.timeoutMs ?? 6_000;
  const maxBytes = opts.maxBytes ?? 500_000;
  const accept = opts.accept ?? /text\/|html|xml|json/i;
  let url: URL;
  try {
    url = new URL(start);
  } catch {
    return null;
  }
  const deadline = Date.now() + timeoutMs;
  for (let hop = 0; hop < 5; hop++) {
    if (!(await safeHost(url))) return null;
    const left = deadline - Date.now();
    if (left < 300) return null;
    try {
      const res = await fetch(url, {
        redirect: "manual",
        headers: { "user-agent": opts.userAgent ?? UA, accept: "text/html,text/plain;q=0.9,*/*;q=0.8" },
        signal: AbortSignal.timeout(left),
      });
      const loc = res.headers.get("location");
      if (res.status >= 300 && res.status < 400 && loc) {
        res.body?.cancel().catch(() => {});
        url = new URL(loc, url);
        continue;
      }
      const contentType = res.headers.get("content-type") ?? "";
      const robotsTag = res.headers.get("x-robots-tag") ?? "";
      if (!res.ok || !accept.test(contentType)) {
        res.body?.cancel().catch(() => {});
        return { url: url.toString(), status: res.status, contentType, body: "", robotsTag };
      }
      return { url: url.toString(), status: res.status, contentType, body: await readCapped(res, maxBytes), robotsTag };
    } catch {
      return null;
    }
  }
  return null;
}

async function readCapped(res: Response, maxBytes: number): Promise<string> {
  const reader = res.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done || !value) break;
    const room = maxBytes - size;
    chunks.push(value.byteLength > room ? value.subarray(0, room) : value);
    size += Math.min(value.byteLength, room);
    if (size >= maxBytes) {
      reader.cancel().catch(() => {});
      break;
    }
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(Buffer.concat(chunks));
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", mdash: "—", ndash: "–", hellip: "…" };

export function decode(s: string): string {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&([a-z]+);/gi, (m, name) => ENTITIES[name.toLowerCase()] ?? m);
}

/** Readable text from HTML: no scripts, styles or markup; title and meta description kept. */
export function htmlToText(html: string): { title: string; description: string; text: string } {
  const title = decode((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").replace(/\s+/g, " ").trim());
  const description = decode(
    html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i)?.[1] ??
      html.match(/<meta[^>]+content=["']([^"']*)["'][^>]*name=["']description["']/i)?.[1] ??
      "",
  ).trim();
  const text = decode(
    html
      .replace(/<(script|style|noscript|svg|template|iframe|title)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<(br|\/p|\/div|\/li|\/h[1-6]|\/tr|\/section|\/article|\/header|\/footer)[^>]*>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
  return { title, description, text };
}

/**
 * Every web and mailto: link on a page, made absolute, with its visible text. Used to
 * pick real pages for llms.txt and real profiles for sameAs — a model is only
 * ever allowed to choose from these, never to invent a URL.
 */
export function extractLinks(html: string, base: URL | string, limit = 80): Link[] {
  const out: Link[] = [];
  const seen = new Set<string>();
  for (const m of html.matchAll(/<a\b[^>]*?href\s*=\s*["']([^"'#][^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    let url: URL;
    try {
      url = new URL(decode(m[1]), base);
    } catch {
      continue;
    }
    if (url.protocol !== "https:" && url.protocol !== "http:" && url.protocol !== "mailto:") continue;
    url.hash = "";
    const key = url.toString();
    if (seen.has(key)) continue;
    seen.add(key);
    const text = decode(m[2].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim().slice(0, 80);
    out.push({ url: key, text });
    if (out.length >= limit) break;
  }
  return out;
}

/** The business's own homepage (https://domain/, then https://www.domain/). */
export async function fetchSite(domain: string): Promise<Page | null> {
  return (await fetchPage(`https://${domain}/`)) ?? (await fetchPage(`https://www.${domain}/`));
}

/** A page as one block of text for a model: title, meta description, body. */
export const pageText = (page: Page, maxChars = 7_000) =>
  [page.title, page.description, page.text].filter(Boolean).join("\n").slice(0, maxChars);

/** The business's own homepage, as text (title, meta description, body). */
export async function fetchSiteText(domain: string, maxChars = 7_000): Promise<string | null> {
  const home = await fetchSite(domain);
  return home ? pageText(home, maxChars) : null;
}
