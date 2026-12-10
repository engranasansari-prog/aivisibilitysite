import { NextResponse } from "next/server";
import { abs } from "@/lib/site";
import { shareToken } from "@/lib/scan/share";
import { verifyReport } from "@/lib/scan/sign";

/**
 * POST /api/share  { report }  →  { url }
 *
 * Turns a scan result this server produced (its signature is checked) into a
 * link that shows it to anyone for 90 days. See lib/scan/share.ts.
 */

const hits = new Map<string, { n: number; t: number }>();

export async function POST(req: Request) {
  if (req.headers.get("sec-fetch-site") === "cross-site") return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now - h.t > 60_000) hits.set(ip, { n: 1, t: now });
  else if (++h.n > 10) return NextResponse.json({ error: "Give it a minute and try again." }, { status: 429 });
  if (hits.size > 5_000) hits.clear();

  let body: { report?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const report = body.report as { sig?: unknown } | undefined;
  if (!report || !verifyReport(report, report.sig)) {
    return NextResponse.json({ error: "This result can’t be shared any more. Run the scan again to get a fresh one." }, { status: 422 });
  }
  const token = shareToken(report);
  if (!token) return NextResponse.json({ error: "Sharing isn’t available right now." }, { status: 503 });
  return NextResponse.json({ url: abs(`/r/${token}`) });
}
