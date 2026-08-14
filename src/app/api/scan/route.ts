import { NextResponse } from "next/server";

/**
 * Demo scan endpoint. Produces a *deterministic* pseudo-scan for a domain so
 * the hero demo feels real (same domain always returns the same result)
 * without calling any external AI APIs. Swap the internals for a real
 * scanning pipeline when one exists — the response shape is the contract.
 */

const ASSISTANTS = ["ChatGPT", "Google AI Overviews", "Perplexity", "Claude", "Copilot"];

const DOMAIN_RE = /^(?!-)[a-z0-9-]{1,63}(?<!-)(\.[a-z0-9-]{1,63})+$/i;

/** FNV-1a — stable, dependency-free string hash. */
function fnv1a(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32 PRNG seeded by the domain hash. */
function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const raw = typeof (body as { domain?: unknown })?.domain === "string"
    ? ((body as { domain: string }).domain ?? "")
    : "";
  const domain = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "")
    .replace(/^www\./, "");

  if (!domain || domain.length > 253 || !DOMAIN_RE.test(domain)) {
    return NextResponse.json(
      { error: "Enter a valid domain, e.g. yourbrand.com" },
      { status: 422 },
    );
  }

  const rand = rng(fnv1a(domain));
  // 1–3 of 5 assistants mention the brand — always leaves clear upside.
  const mentionCount = 1 + Math.floor(rand() * 3);
  const order = [...ASSISTANTS.keys()].sort(() => rand() - 0.5);
  const mentioned = new Set(order.slice(0, mentionCount));

  const results = ASSISTANTS.map((name, i) => {
    const mention = mentioned.has(i);
    return {
      name,
      mention,
      rank: mention ? `#${2 + Math.floor(rand() * 7)}` : null,
    };
  });

  const score = Math.min(64, 22 + mentionCount * 9 + Math.floor(rand() * 9));
  const competitorsAhead = 2 + Math.floor(rand() * 3);

  return NextResponse.json({
    domain,
    score,
    grade: score < 40 ? "Low" : score < 60 ? "Emerging" : "Moderate",
    mentionCount,
    totalAssistants: ASSISTANTS.length,
    competitorsAhead,
    results,
    sample: true,
  });
}
