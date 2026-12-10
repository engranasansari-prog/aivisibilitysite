import { signPacked, verifyPacked } from "./sign";
import type { AssistantId, AssistantStatus, ScanReport, ToneSummary } from "./types";

/**
 * A scan result someone can send to a partner or a colleague: /r/<token>.
 *
 * No database: the link carries the result itself, deflated and signed, so
 * only a result this server produced can be shown, unaltered, under our
 * name — a visitor can't mint a flattering (or damning) score for anyone.
 * Links last 90 days and every page says when the scan ran.
 */

export const SHARE_TTL_MS = 90 * 24 * 60 * 60 * 1000;
const PURPOSE = "scan-share";

const CODE: Record<AssistantStatus, string> = { cited: "c", mentioned: "m", absent: "a", unavailable: "u" };
const STATUS: Record<string, AssistantStatus> = { c: "cited", m: "mentioned", a: "absent", u: "unavailable" };
const NAMES: Record<AssistantId, string> = { chatgpt: "ChatGPT", gemini: "Google Gemini", claude: "Claude", grok: "Grok" };

/** One letter per assistant row in `o`; "-" is no tone. Links made before tone existed have no `o`. */
const TONE_CODE: Record<ToneSummary, string> = { positive: "p", neutral: "n", negative: "x", mixed: "m" };
const TONE: Record<string, ToneSummary> = { p: "positive", n: "neutral", x: "negative", m: "mixed" };

/** id, status, rank, hit rate %, in the audit (1/0), quote. */
type Row = [AssistantId, string, number, number, number, string?];
type Packed = { d: string; b: string; c: string; s: number; g: ScanReport["grade"]; t: number; r: Row[]; o?: string; k: string[]; q: string[]; m: number; n: number };

export type SharedScan = {
  domain: string;
  brand: string;
  category: string;
  score: number;
  grade: ScanReport["grade"];
  scannedAt: string;
  results: {
    id: AssistantId;
    name: string;
    status: AssistantStatus;
    rank: number | null;
    hitRate: number;
    inAudit: boolean;
    evidence: string | null;
    tone: ToneSummary | null;
  }[];
  topCompetitors: string[];
  questions: string[];
  mentionCount: number;
  checkedCount: number;
};

const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

export function shareToken(r: ScanReport): string | null {
  const packed: Packed = {
    d: r.domain,
    b: cut(r.brand, 80),
    c: cut(r.category, 80),
    s: r.score,
    g: r.grade,
    t: Date.parse(r.generatedAt) || Date.now(),
    r: r.results.map((x) => {
      const row: Row = [x.id, CODE[x.status], x.rank ?? 0, Math.round(x.hitRate * 100), x.inAudit ? 1 : 0];
      if (x.evidence && (x.status === "cited" || x.status === "mentioned")) row.push(cut(x.evidence, 180));
      return row;
    }),
    ...(r.results.some((x) => x.tone) ? { o: r.results.map((x) => (x.tone ? TONE_CODE[x.tone] : "-")).join("") } : {}),
    k: r.topCompetitors.slice(0, 3).map((c) => cut(c, 60)),
    q: r.questions.slice(0, 3).map((q) => cut(q, 140)),
    m: r.mentionCount,
    n: r.checkedCount,
  };
  return signPacked(PURPOSE, packed, SHARE_TTL_MS);
}

export function readShare(token: string): SharedScan | null {
  const p = verifyPacked<Packed>(PURPOSE, token);
  if (!p || typeof p.d !== "string" || !Array.isArray(p.r)) return null;
  return {
    domain: p.d,
    brand: p.b,
    category: p.c,
    score: p.s,
    grade: p.g,
    scannedAt: new Date(p.t).toISOString(),
    results: p.r
      .map((row, i) => ({ row, tone: typeof p.o === "string" ? (TONE[p.o[i]] ?? null) : null }))
      .filter(({ row }) => row[0] in NAMES && row[1] in STATUS)
      .map(({ row: [id, st, rank, hit, audit, quote], tone }) => ({
        id,
        name: NAMES[id],
        status: STATUS[st],
        rank: rank || null,
        hitRate: hit / 100,
        inAudit: audit === 1,
        evidence: quote ?? null,
        tone: st === "c" || st === "m" ? tone : null,
      })),
    topCompetitors: p.k ?? [],
    questions: p.q ?? [],
    mentionCount: p.m,
    checkedCount: p.n,
  };
}
