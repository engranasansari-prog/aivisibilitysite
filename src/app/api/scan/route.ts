import { NextResponse } from "next/server";
import { runScan } from "@/lib/scan/engine";
import { isError, isQueued } from "@/lib/scan/types";
import { signReport } from "@/lib/scan/sign";

/**
 * POST /api/scan  { domain: string }
 *
 * Runs a real AI visibility scan when assistant API keys are configured.
 * When none are, it returns a `queued` state rather than inventing a score —
 * see src/lib/scan/types.ts for why that matters more than it looks.
 *
 * Scans call paid APIs, so the engine caches per domain and enforces a
 * daily cap; this handler adds a short per-IP limit on top.
 */

const hits = new Map<string, { n: number; t: number }>();
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 4;

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now - h.t > WINDOW_MS) {
    hits.set(ip, { n: 1, t: now });
    return false;
  }
  h.n += 1;
  return h.n > MAX_PER_WINDOW;
}

/**
 * Every fresh scan is paid for, so one visitor gets a handful a day — plenty
 * to check their own site and a few competitors, and a ceiling on what any
 * single address can cost. (Cached domains don't count: they cost nothing.)
 */
const PER_IP_DAILY = Number(process.env.SCAN_PER_IP_DAILY) || 8;
const daily = { day: "", per: new Map<string, number>() };

function overDailyAllowance(ip: string): boolean {
  const today = new Date().toISOString().slice(0, 10);
  if (daily.day !== today) {
    daily.day = today;
    daily.per.clear();
  }
  return (daily.per.get(ip) ?? 0) >= PER_IP_DAILY;
}

function countFreshScan(ip: string) {
  daily.per.set(ip, (daily.per.get(ip) ?? 0) + 1);
}

/**
 * Browsers say where a request came from. A scan started from another
 * website — someone wiring our paid endpoint into their own page — is
 * refused. Requests that carry no browser headers at all fall through to the
 * rate and daily limits above.
 */
function crossSite(req: Request): boolean {
  if (req.headers.get("sec-fetch-site") === "cross-site") return true;
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host !== (req.headers.get("x-forwarded-host") ?? req.headers.get("host"));
  } catch {
    return true;
  }
}

/**
 * 60s, not 120. Vercel's Hobby plan caps a function well below two minutes
 * and simply kills anything that overruns, which surfaces to the visitor as
 * "scan failed — try again" with no explanation. The work is now budgeted to
 * finish in roughly half this: profiling ~5s, every assistant asked in
 * parallel with an 18s ceiling, analysis ~4s.
 */
export const maxDuration = 60;

export async function POST(req: Request) {
  if (crossSite(req)) {
    return NextResponse.json({ error: "Scans can only be started from this site." }, { status: 403 });
  }
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (overDailyAllowance(ip)) {
    return NextResponse.json(
      {
        error:
          "You’ve used today’s free scans. Come back tomorrow — or get the full audit, which checks far more questions.",
      },
      { status: 429 },
    );
  }
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "That's a lot of scans — give it a minute and try again." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const domain = (body as { domain?: unknown })?.domain;
  // The live path reaches four third-party APIs. Any of them can fail in a
  // way the engine does not anticipate, and an unhandled throw here would
  // return a 500 with a stack trace — which, on the one endpoint the whole
  // product rests on, is the worst possible failure mode. A visitor gets a
  // sentence they can act on instead.
  try {
    const outcome = await runScan(typeof domain === "string" ? domain : "");
    if (isError(outcome)) {
      return NextResponse.json(outcome, { status: 422 });
    }
    if (isQueued(outcome)) return NextResponse.json(outcome);
    if (!outcome.cached) countFreshScan(ip);
    // Signed so the visitor can ask for exactly this report by email — see
    // lib/scan/sign.ts for why /api/leads will not email an unsigned one.
    return NextResponse.json({ ...outcome, sig: signReport(outcome) ?? undefined });
  } catch (err) {
    console.error("[scan] unhandled failure", err);
    return NextResponse.json(
      { error: "The scan couldn't complete just now. Please try again in a moment." },
      { status: 503 },
    );
  }
}
