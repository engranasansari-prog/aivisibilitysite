import { NextResponse } from "next/server";
import { normalizeDomain } from "@/lib/scan/engine";
import { cached, refuse } from "@/lib/tools/guard";
import { crawlerCheck, isToolError, llmsDraft, schemaCheck } from "@/lib/tools/run";

/**
 * POST /api/tools/{crawlers|llms|schema}  { domain }
 *
 * The free tools. Each reads the visitor's site (robots.txt, the homepage,
 * the pages it links to) and costs nothing: no assistant is asked.
 */

export const maxDuration = 30;

const TOOLS: Record<string, (domain: string) => Promise<unknown>> = {
  crawlers: crawlerCheck,
  llms: llmsDraft,
  schema: schemaCheck,
};

export async function POST(req: Request, ctx: { params: Promise<{ tool: string }> }) {
  const { tool } = await ctx.params;
  const run = Object.hasOwn(TOOLS, tool) ? TOOLS[tool] : undefined;
  if (!run) return NextResponse.json({ error: "Unknown tool." }, { status: 404 });
  const refused = refuse(req);
  if (refused) return refused;

  let body: { domain?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const domain = normalizeDomain(body.domain);
  if (!domain) return NextResponse.json({ error: "Enter a website address, like yourbusiness.com." }, { status: 422 });

  try {
    const result = await cached(`${tool}:${domain}`, () => run(domain), (v) => !isToolError(v));
    return NextResponse.json(result, { status: isToolError(result) ? 422 : 200 });
  } catch (err) {
    console.error(`[tools] ${tool} failed for ${domain}`, err);
    return NextResponse.json({ error: "That check couldn’t finish just now. Please try again in a moment." }, { status: 503 });
  }
}
