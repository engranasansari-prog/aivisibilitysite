import { NextResponse } from "next/server";
import { normalizeDomain } from "@/lib/scan/engine";
import { freeScanProviders } from "@/lib/scan/providers";
import { truthCheck, type TruthCheck } from "@/lib/scan/truth";

/**
 * POST /api/truth  { domain, brand }
 *
 * The free scan's truth check: what Gemini says about the business, checked
 * against the business's own homepage. Called by the result card after the
 * scan lands, so the scan itself stays fast. Free-tier only, like the scan.
 */

export const maxDuration = 60;

const cache = new Map<string, { at: number; result: TruthCheck }>();
const hits = new Map<string, { n: number; t: number }>();

/**
 * Two free-tier Gemini calls per check. The per-IP limit stops one visitor
 * hammering it; the daily cap keeps everyone together inside the free quota,
 * leaving room for the scan itself.
 */
const DAILY_LIMIT = Number(process.env.TRUTH_DAILY_LIMIT) || 150;
let day = { key: "", n: 0 };
function overDaily(): boolean {
  const key = new Date().toISOString().slice(0, 10);
  if (day.key !== key) day = { key, n: 0 };
  day.n += 1;
  return day.n > DAILY_LIMIT;
}

function limited(ip: string): boolean {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now - h.t > 60_000) {
    hits.set(ip, { n: 1, t: now });
    return false;
  }
  h.n += 1;
  return h.n > 5;
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (req.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  }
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
  if (limited(ip)) return NextResponse.json({ error: "Give it a minute." }, { status: 429 });

  let body: { domain?: unknown; brand?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const domain = normalizeDomain(body.domain);
  const brand = typeof body.brand === "string" ? body.brand.trim().slice(0, 80) : "";
  if (!domain || !brand) return NextResponse.json({ error: "Domain and brand are required." }, { status: 422 });

  const hit = cache.get(domain);
  if (hit && Date.now() - hit.at < 24 * 60 * 60 * 1000) return NextResponse.json(hit.result);

  const providers = freeScanProviders();
  if (!providers.length) return NextResponse.json({ siteRead: false, results: [] } satisfies TruthCheck);
  // Over the cap the panel simply doesn't appear; the scan result is unaffected.
  if (overDaily()) return NextResponse.json({ siteRead: false, results: [] } satisfies TruthCheck);

  try {
    const result = await truthCheck(providers, brand, domain);
    if (result.results.length) cache.set(domain, { at: Date.now(), result });
    return NextResponse.json(result);
  } catch (err) {
    console.error("[truth] failed", err);
    return NextResponse.json({ error: "The check couldn't run just now." }, { status: 503 });
  }
}
