import { NextResponse } from "next/server";

/**
 * What every free-tool endpoint shares: only this site's own pages may call
 * it, one visitor gets a handful of checks a minute, the instance a ceiling a
 * day, and a site checked a moment ago is answered from memory.
 */

const hits = new Map<string, { n: number; t: number }>();
const day = { key: "", n: 0 };
const DAILY = Number(process.env.TOOLS_DAILY_LIMIT) || 2000;
const PER_MINUTE = 8;

export function refuse(req: Request): NextResponse | null {
  if (req.headers.get("sec-fetch-site") === "cross-site") return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const origin = req.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== (req.headers.get("x-forwarded-host") ?? req.headers.get("host"))) {
        return NextResponse.json({ error: "Not allowed." }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "Not allowed." }, { status: 403 });
    }
  }
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now - h.t > 60_000) hits.set(ip, { n: 1, t: now });
  else if (++h.n > PER_MINUTE) return NextResponse.json({ error: "That’s a lot of checks. Give it a minute and try again." }, { status: 429 });
  if (hits.size > 5_000) hits.clear();

  const key = new Date().toISOString().slice(0, 10);
  if (day.key !== key) Object.assign(day, { key, n: 0 });
  if (++day.n > DAILY) return NextResponse.json({ error: "The free tools are busy today. Please try again tomorrow." }, { status: 429 });
  return null;
}

const cache = new Map<string, { at: number; value: unknown }>();
const TTL = 10 * 60_000;

export async function cached<T>(key: string, run: () => Promise<T>, keep: (v: T) => boolean): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.value as T;
  const value = await run();
  if (keep(value)) {
    if (cache.size > 500) cache.delete(cache.keys().next().value as string);
    cache.set(key, { at: Date.now(), value });
  }
  return value;
}
