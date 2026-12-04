import { configuredProviders, PROVIDERS } from "./providers";
import { foldResults, gradeFor, normalizeDomain, pooled, scoreFrom } from "./engine";
import { analyzeAnswers, mentionsBrand, profileDomain, type AnswerAnalysis, type RawAnswer } from "./reason";
import type { ScanReport } from "./types";

/**
 * The paid AI Visibility Audit: the free scan, taken much further.
 *
 * Ten buyer questions instead of three, all four assistants, and three things
 * the free scan cannot show — every question's result for every assistant,
 * share of voice across every answer read, and the competitors the customer
 * named themselves tracked even when no model volunteered them.
 *
 * It has to finish inside one serverless invocation, like the scan: profiling
 * ~6s, all forty asks at once (18s ceiling each), then the answers analysed
 * in four parallel batches rather than one long call.
 */

export const AUDIT_QUESTIONS = 10;

/** One question × assistant result. `null` when that assistant didn't answer. */
export type AuditCell = { named: boolean; rank: number | null } | null;

export type AuditReport = ScanReport & {
  kind: "audit";
  /** Rows follow `questions`, columns follow `results`. */
  grid: AuditCell[][];
  /** Everyone named across all answers read, the customer's brand included. */
  shareOfVoice: { name: string; answers: number; share: number; self: boolean }[];
  answersRead: number;
  quotes: { assistant: string; question: string; text: string }[];
  /** The competitors the customer asked us to watch. */
  watched: string[];
};

const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

export async function runAudit(
  rawDomain: string,
  opts: { competitors?: string[] } = {},
): Promise<AuditReport | { error: string }> {
  const domain = normalizeDomain(rawDomain);
  if (!domain) return { error: "That isn't a valid domain." };
  const providers = configuredProviders();
  if (!providers.length) return { error: "No assistant API keys are configured." };

  const watched = (opts.competitors ?? [])
    .map((c) => c.trim())
    .filter((c) => c.length > 1 && c.length < 80)
    .slice(0, 5);

  const profile = await profileDomain(domain, AUDIT_QUESTIONS);

  const jobs = providers.flatMap((p) => profile.questions.map((q) => ({ provider: p, question: q })));
  const asked = await pooled(jobs, jobs.length, async ({ provider, question }) => ({
    assistant: provider.id,
    question,
    result: await provider.ask(question),
  }));

  const answers: RawAnswer[] = asked
    .filter((a) => a.result.ok)
    .map((a) => ({
      assistant: a.assistant,
      question: a.question,
      text: (a.result as { ok: true; text: string }).text,
    }));

  // One analysis call per assistant, in parallel: forty answers in a single
  // call is slow and long enough to truncate the structured output.
  const batches = providers.map((p) => answers.filter((a) => a.assistant === p.id)).filter((b) => b.length);
  const analyses: AnswerAnalysis[] = (
    await Promise.all(batches.map((b) => analyzeAnswers(profile.brand, b)))
  ).flat();

  const results = foldResults(providers, asked, analyses);
  const checked = results.filter((r) => r.status !== "unavailable");
  if (!checked.length) return { error: "No assistant answered — nothing was measured. Try again shortly." };

  const grid: AuditCell[][] = profile.questions.map((q) =>
    results.map((r) => {
      const a = analyses.find((x) => x.assistant === r.id && x.question === q);
      return a ? { named: a.mentioned, rank: a.mentioned ? a.rank : null } : null;
    }),
  );

  // Share of voice: how many of the answers read named each brand.
  const tally = new Map<string, { name: string; answers: number; self: boolean }>();
  const bump = (name: string, self = false) => {
    const k = key(name);
    if (!k) return;
    const t = tally.get(k) ?? { name, answers: 0, self };
    t.answers += 1;
    tally.set(k, t);
  };
  for (const a of analyses) {
    if (a.mentioned) bump(profile.brand, true);
    const seen = new Set<string>();
    for (const c of a.competitors) {
      if (seen.has(key(c)) || key(c) === key(profile.brand)) continue;
      seen.add(key(c));
      bump(c);
    }
  }
  // A competitor the customer named is counted from the answer text itself,
  // so it shows up even when the model analysing the answer didn't list it.
  for (const w of watched) {
    const k = key(w);
    if (!k || k === key(profile.brand)) continue;
    const n = answers.filter((a) => mentionsBrand(a.text, w)).length;
    const existing = tally.get(k);
    tally.set(k, { name: existing?.name ?? w, answers: Math.max(existing?.answers ?? 0, n), self: false });
  }
  if (!tally.has(key(profile.brand))) tally.set(key(profile.brand), { name: profile.brand, answers: 0, self: true });

  const answersRead = analyses.length;
  const ranked = Array.from(tally.values()).sort((a, b) => b.answers - a.answers);
  const watchedKeys = new Set(watched.map(key));
  const shareOfVoice = ranked
    .filter((t, i) => i < 8 || t.self || watchedKeys.has(key(t.name)))
    .map((t) => ({ ...t, share: answersRead ? t.answers / answersRead : 0 }));

  // Quotes where the brand was named, spread across assistants.
  const quotes: AuditReport["quotes"] = [];
  for (const round of [0, 1]) {
    for (const r of results) {
      const hits = analyses.filter((a) => a.assistant === r.id && a.mentioned && a.evidence);
      const h = hits[round];
      if (h?.evidence && quotes.length < 6) quotes.push({ assistant: r.name, question: h.question, text: h.evidence });
    }
  }

  const named = checked.filter((r) => r.status === "cited" || r.status === "mentioned");
  const topCompetitors = ranked.filter((t) => !t.self && t.answers > 0).map((t) => t.name).slice(0, 5);
  const score = scoreFrom(results);

  return {
    kind: "audit",
    domain,
    brand: profile.brand,
    category: profile.category,
    questions: profile.questions,
    results,
    score,
    grade: gradeFor(score),
    mentionCount: named.length,
    checkedCount: checked.length,
    totalAssistants: PROVIDERS.length,
    competitorsAhead: topCompetitors.length,
    topCompetitors,
    mode: "live",
    generatedAt: new Date().toISOString(),
    cached: false,
    grid,
    shareOfVoice,
    answersRead,
    quotes,
    watched,
  };
}
