import type { AssistantId, ScanReport } from "./types";
import { PROVIDERS } from "./providers";

/**
 * Deterministic sample scan, used when no assistant APIs are configured.
 * The same domain always produces the same result, so the demo feels real
 * without inventing different numbers on every reload.
 *
 * Anything produced here is reported with `mode: "demo"` so the UI can say
 * plainly that it is a sample rather than a measurement.
 */

function fnv1a(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SAMPLE_COMPETITORS = [
  "Northstar Group",
  "Brightpath",
  "Meridian Co.",
  "Lumen Partners",
  "Apex Collective",
];

export function demoScan(domain: string, brand: string): ScanReport {
  const rand = mulberry32(fnv1a(domain));
  const pool = PROVIDERS.filter((p) => p.id !== "copilot");
  const mentionCount = 1 + Math.floor(rand() * 3);
  const order = pool.map((_, i) => i).sort(() => rand() - 0.5);
  const picked = new Set(order.slice(0, mentionCount));

  const results = PROVIDERS.map((p) => {
    if (p.id === "copilot") {
      return {
        id: p.id as AssistantId,
        name: p.name,
        status: "unavailable" as const,
        rank: null,
        hitRate: 0,
        evidence: null,
        competitors: [],
        note: p.missingNote,
      };
    }
    const idx = pool.findIndex((x) => x.id === p.id);
    const mention = picked.has(idx);
    return {
      id: p.id as AssistantId,
      name: p.name,
      status: mention ? ("cited" as const) : ("absent" as const),
      rank: mention ? 2 + Math.floor(rand() * 5) : null,
      hitRate: mention ? 0.34 + rand() * 0.5 : 0,
      evidence: null,
      competitors: mention ? [] : SAMPLE_COMPETITORS.slice(0, 2),
      note: null,
    };
  });

  const score = Math.min(64, 22 + mentionCount * 9 + Math.floor(rand() * 9));
  return {
    domain,
    brand,
    category: "its category",
    questions: [],
    results,
    score,
    grade: score < 30 ? "Low" : score < 55 ? "Emerging" : "Moderate",
    mentionCount,
    checkedCount: pool.length,
    totalAssistants: PROVIDERS.length,
    competitorsAhead: 2 + Math.floor(rand() * 3),
    topCompetitors: SAMPLE_COMPETITORS.slice(0, 3),
    mode: "demo",
    generatedAt: new Date().toISOString(),
    cached: false,
  };
}
