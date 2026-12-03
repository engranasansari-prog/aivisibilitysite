import { NextResponse } from "next/server";
import { runScan } from "@/lib/scan/engine";
import { isError } from "@/lib/scan/types";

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

export const maxDuration = 120;

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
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
  const outcome = await runScan(typeof domain === "string" ? domain : "");

  if (isError(outcome)) {
    return NextResponse.json(outcome, { status: 422 });
  }

  return NextResponse.json(outcome);
}
