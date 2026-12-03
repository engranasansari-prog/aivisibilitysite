import { NextResponse } from "next/server";
import { PROVIDERS } from "@/lib/scan/providers";

/**
 * GET /api/health
 *
 * Says which assistants this deployment can actually query, so that whether
 * the product works is a fact anyone can check in a browser rather than
 * something you discover by not trusting a result.
 *
 * It reports only whether a key is *present*, never any part of its value,
 * and it is deliberately readable without auth: there is nothing here an
 * attacker learns that a single scan would not already reveal.
 */

export const dynamic = "force-dynamic";

export async function GET() {
  // The provider's own missingNote names the environment variable, which is
  // useful in a log and wrong on a public page: it leaks stack detail and
  // reads as an error rather than a state. Only the structural reason — an
  // assistant with no public API at all — is worth saying out loud.
  const assistants = PROVIDERS.map((p) => {
    const configured = p.configured();
    const structural = p.missingNote.includes("No public API");
    return {
      id: p.id,
      name: p.name,
      configured,
      note: configured ? null : structural ? "no public API" : "not connected",
    };
  });

  const live = assistants.filter((a) => a.configured);
  const measurable = assistants.filter((a) => a.id !== "copilot");

  return NextResponse.json(
    {
      status: live.length ? "live" : "not-configured",
      summary: live.length
        ? `${live.length} of ${measurable.length} assistants connected — scans run live.`
        : "No assistant APIs connected. Scans are queued for email delivery instead of being faked.",
      assistants,
      leadDelivery: process.env.LEADS_WEBHOOK_URL ? "webhook" : "log-only",
      siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? null,
      checkedAt: new Date().toISOString(),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
