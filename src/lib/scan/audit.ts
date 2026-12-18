import { configuredProviders, PROVIDERS } from "./providers";
import { foldResults, gradeFor, nameKey, normalizeDomain, pooled, scoreFrom } from "./engine";
import { analyzeAnswers, mentionsBrand, profileDomain, type AnswerAnalysis, type RawAnswer } from "./reason";
import type { DomainProfile, ScanReport, Tone } from "./types";
import { tallySources, type SourceTally } from "./sources";
import { compareWithSite, describeWith, type TruthCheck } from "./truth";
import { draftKit, finishKit, type FixKit } from "./kit";
import { fetchPage, fetchSite, pageText } from "./web";

/**
 * The paid AI Visibility Audit: the free scan, taken much further.
 *
 * Ten buyer questions to all four assistants, and what no one can see by
 * asking an assistant themselves:
 *  - every question's result for every assistant, and share of voice;
 *  - the websites the answers were built from, each one read to see whether
 *    it names the business and its competitors (the citation gap — why the
 *    assistants pick someone else);
 *  - what each assistant believes about the business, checked against the
 *    business's own website (the fact-check);
 *  - fixes written out, ready to paste: llms.txt, JSON-LD, FAQ answers.
 *
 * It has to finish inside one serverless invocation (60s). Everything that
 * doesn't depend on the answers runs while the forty questions are out:
 *   profile ~5s → [asks ≤26s ‖ site read, fact-check, fix drafts]
 *               → [answer analysis ‖ reading the source pages] ≤12s
 * and the optional parts give up on a deadline rather than sink the audit.
 */

export const AUDIT_QUESTIONS = 10;

/**
 * One question × assistant result. `null` when that assistant didn't answer.
 * `tone` is how that answer talked about the business, when it named it.
 */
export type AuditCell = { named: boolean; rank: number | null; tone?: Tone | null } | null;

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
  /** The websites behind the answers, each read for whether it names you and your competitors. */
  sources: SourceTally[];
  selfCited: boolean;
  /** What each assistant believes about the business, checked against its website. */
  truth: TruthCheck | null;
  /** Ready-to-paste fixes. */
  kit: FixKit | null;
  /** On a 30-day re-check: the first audit's numbers, for then-vs-now. */
  previous?: AuditPrevious;
};

export type AuditPrevious = { score: number; namedAnswers: number; answersRead: number; at: string };

/** Resolves to `fallback` if `p` hasn't settled within `ms`. */
const within = <T,>(p: Promise<T>, ms: number, fallback: T): Promise<T> =>
  Promise.race([p.catch(() => fallback), new Promise<T>((r) => setTimeout(() => r(fallback), Math.max(0, ms)))]);

/** Reads the most-used source pages (the text of each, or null if it couldn't be read). */
async function readSourcePages(list: SourceTally[], timeoutMs: number): Promise<(string | null)[]> {
  return Promise.all(
    list.slice(0, 6).map(async (s) => {
      const page = await fetchPage(s.url, { timeoutMs, maxBytes: 700_000 });
      return page ? `${page.title}\n${page.description}\n${page.text}` : null;
    }),
  );
}

// "Intelligentsia" and "Intelligentsia Coffee" are one business in share of voice.
const key = nameKey;

export async function runAudit(
  rawDomain: string,
  opts: {
    competitors?: string[];
    previous?: AuditPrevious;
    /**
     * The business as a previous run saw it (Monitor): the same questions
     * every month, so month-to-month changes are the answers moving, not the
     * questions. Skips profiling.
     */
    profile?: DomainProfile;
  } = {},
): Promise<AuditReport | { error: string }> {
  const started = Date.now();
  const left = (budget: number) => budget - (Date.now() - started);
  const domain = normalizeDomain(rawDomain);
  if (!domain) return { error: "That isn't a valid domain." };
  const providers = configuredProviders();
  if (!providers.length) return { error: "No assistant API keys are configured." };

  const watched = (opts.competitors ?? [])
    .map((c) => c.trim())
    .filter((c) => c.length > 1 && c.length < 80)
    .slice(0, 5);

  // The business's own homepage: read once, used by the fact-check and the fixes.
  const site = within(fetchSite(domain), 9_000, null);
  const profile = opts.profile?.questions.length ? opts.profile : await profileDomain(domain, AUDIT_QUESTIONS);

  // Started now, finished while the forty questions are out.
  const truthP: Promise<TruthCheck | null> = within(
    (async () => {
      const [page, descriptions] = await Promise.all([site, describeWith(providers, profile.brand, domain)]);
      const results = await compareWithSite(page ? pageText(page) : null, descriptions);
      return results.length ? { siteRead: Boolean(page), results } : null;
    })(),
    left(50_000),
    null,
  );
  const draftP = within(
    site.then((page) => draftKit({ brand: profile.brand, domain, category: profile.category, questions: profile.questions, site: page })),
    left(48_000),
    null,
  );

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
  // call is slow and long enough to truncate the structured output. The
  // source pages are read at the same time.
  const batches = providers.map((p) => answers.filter((a) => a.assistant === p.id)).filter((b) => b.length);
  const tallied = tallySources(
    asked.flatMap((a) => (a.result.ok ? (a.result.sources ?? []) : [])),
    domain,
  );
  const pagesP = within(readSourcePages(tallied.list, Math.max(2_000, Math.min(7_000, left(50_000)))), Math.max(0, left(51_000)), []);
  const [analyses, pages] = await Promise.all([
    Promise.all(batches.map((b) => analyzeAnswers(profile.brand, b))).then((x) => x.flat() as AnswerAnalysis[]),
    pagesP,
  ]);

  const results = foldResults(providers, asked, analyses);
  const checked = results.filter((r) => r.status !== "unavailable");
  if (!checked.length) return { error: "No assistant answered — nothing was measured. Try again shortly." };

  const grid: AuditCell[][] = profile.questions.map((q) =>
    results.map((r) => {
      const a = analyses.find((x) => x.assistant === r.id && x.question === q);
      return a ? { named: a.mentioned, rank: a.mentioned ? a.rank : null, ...(a.mentioned && a.tone ? { tone: a.tone } : {}) } : null;
    }),
  );

  // Share of voice: how many of the answers read named each brand.
  const tally = new Map<string, { name: string; answers: number; self: boolean }>();
  const bump = (name: string, self = false) => {
    const k = key(name);
    if (!k) return;
    const t = tally.get(k) ?? { name, answers: 0, self };
    t.answers += 1;
    if (!t.self && name.length > t.name.length) t.name = name;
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

  // The citation gap: for each source page read, does it name you, and which
  // of the competitors the assistants recommended does it name instead?
  const rivals = Array.from(new Set([...watched, ...topCompetitors.slice(0, 4)]));
  const sources: SourceTally[] = tallied.list.map((t, i) => {
    if (i >= pages.length) return t;
    const text = pages[i];
    if (text == null) return { ...t, mentionsYou: null, mentions: [] };
    return { ...t, mentionsYou: mentionsBrand(text, profile.brand), mentions: rivals.filter((r) => mentionsBrand(text, r)) };
  });

  // The questions the business most needs a published answer for: the ones
  // the fewest assistants named it in.
  const namedIn = (i: number) => a2n(grid[i]);
  const weakQuestions = profile.questions
    .map((q, i) => ({ q, n: namedIn(i) }))
    .filter((x) => x.n < checked.length)
    .sort((a, b) => a.n - b.n)
    .map((x) => x.q);

  const [truth, draft, page] = await Promise.all([truthP, draftP, site]);
  const kit = finishKit(draft, {
    brand: profile.brand,
    domain,
    category: profile.category,
    questions: profile.questions,
    site: page,
    weakQuestions,
  });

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
    sources,
    selfCited: tallied.selfCited,
    truth,
    kit,
    ...(opts.previous ? { previous: opts.previous } : {}),
  };
}

/** How many assistants named the business in one row of the grid. */
const a2n = (row: AuditCell[]) => row.filter((c) => c?.named).length;

/**
 * How the answers that named the business talked about it, counted over the
 * whole grid. `unread` are named answers with no tone (none could be read).
 */
export function toneCounts(grid: AuditCell[][]): { positive: number; neutral: number; negative: number; unread: number } {
  const out = { positive: 0, neutral: 0, negative: 0, unread: 0 };
  for (const c of grid.flat()) {
    if (!c?.named) continue;
    if (c.tone === "positive" || c.tone === "neutral" || c.tone === "negative") out[c.tone] += 1;
    else out.unread += 1;
  }
  return out;
}
