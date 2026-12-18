import type { AssistantId, AssistantResult, ScanOutcome, ScanQueued, ScanReport, Tone, ToneSummary } from "./types";
import { PROVIDERS, freeScanIds, freeScanProviders, publicNote } from "./providers";
import { analyzeAnswers, brandFromDomain, profileDomain, type AnswerAnalysis, type RawAnswer } from "./reason";
import type { AskResult } from "./providers";
import { tallySources } from "./sources";
import { alertOwner } from "@/lib/alerts";

/**
 * Runs a real AI visibility scan: works out what the business is, asks every
 * configured assistant the questions its buyers would ask, then measures who
 * got named.
 *
 * Scans cost money, so this module owns the spend controls: a per-domain
 * cache, a cap on questions, and a daily ceiling.
 */

const DOMAIN_RE = /^(?!-)[a-z0-9-]{1,63}(?:\.[a-z0-9-]{1,63})+$/i;

const num = (v: string | undefined, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

const MAX_QUESTIONS = Math.min(6, num(process.env.SCAN_MAX_QUESTIONS, 3));
const CACHE_TTL_MS = num(process.env.SCAN_CACHE_TTL_MS, 24 * 60 * 60 * 1000);
const DAILY_LIMIT = num(process.env.SCAN_DAILY_LIMIT, 100);
/**
 * A visitor who hit the daily ceiling can leave an email and have the scan run
 * for them later. Those deferred runs draw on a separate, smaller allowance, so
 * the promise on the "we'll send it" screen is kept without reopening the
 * ceiling to anyone who can type an email address.
 */
const DEFERRED_DAILY_LIMIT = num(process.env.SCAN_DEFERRED_DAILY_LIMIT, 25);

/**
 * What the free scan actually asks, for pages that describe it (industry and
 * comparison pages). Read from the same settings the scan uses, so the copy
 * can't promise more assistants or questions than a visitor gets.
 */
export function freeScanFacts(): { names: string[]; questions: number } {
  const ids = freeScanIds();
  return { names: PROVIDERS.filter((p) => ids.includes(p.id)).map((p) => p.name), questions: MAX_QUESTIONS };
}

const NUMBER_WORDS = ["no", "one", "two", "three", "four", "five", "six"];
export const numberWord = (n: number) => NUMBER_WORDS[n] ?? String(n);

/** "Gemini", "Gemini and ChatGPT", "all four assistants". */
export function freeScanWho(): string {
  const { names } = freeScanFacts();
  if (names.length >= 4) return "all four assistants";
  if (names.length > 1) return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
  return names[0] ?? "one assistant";
}

/** "Gemini three questions", "all four assistants three questions". */
export function freeScanAsks(): string {
  const { questions } = freeScanFacts();
  return `${freeScanWho()} ${numberWord(questions)} question${questions === 1 ? "" : "s"}`;
}

/** Per-instance cache. Serverless means several instances, which is fine:
 *  the worst case is a few extra scans, not unbounded spend (the daily cap
 *  is the real ceiling). Swap for a shared KV store to make it exact. */
const cache = new Map<string, { at: number; report: ScanReport }>();
const spend = { day: "", count: 0 };
const deferredSpend = { day: "", count: 0 };

function underLimit(counter: { day: string; count: number }, limit: number): boolean {
  const today = new Date().toISOString().slice(0, 10);
  if (counter.day !== today) {
    counter.day = today;
    counter.count = 0;
  }
  return counter.count < limit;
}

export function normalizeDomain(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const d = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "")
    .replace(/^www\./, "");
  if (!d || d.length > 253 || !DOMAIN_RE.test(d)) return null;
  return d;
}

/** Runs tasks with bounded concurrency so we don't open 20 sockets at once. */
export async function pooled<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    for (;;) {
      const i = next++;
      if (i >= items.length) return;
      out[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return out;
}

export function scoreFrom(results: AssistantResult[]): number {
  const checked = results.filter((r) => r.status !== "unavailable");
  if (!checked.length) return 0;
  const named = checked.filter((r) => r.status === "cited" || r.status === "mentioned");

  // Presence carries most of the score; position adds the rest.
  const presence = (named.reduce((s, r) => s + r.hitRate, 0) / checked.length) * 70;
  const position =
    named.reduce((s, r) => {
      if (r.rank == null) return s + 10;
      if (r.rank === 1) return s + 30;
      if (r.rank <= 3) return s + 22;
      if (r.rank <= 5) return s + 14;
      return s + 8;
    }, 0) / Math.max(1, checked.length);

  return Math.max(0, Math.min(100, Math.round(presence + position)));
}

/**
 * One entry per business: "Intelligentsia" and "Intelligentsia Coffee" are the
 * same company named two ways. Names are compared on their distinctive words
 * only — generic ones like "Coffee", "Inc" or "Studio" are set aside — so
 * those two merge while "Apple" and "Applebee's" stay apart.
 */
const GENERIC = new Set(
  "the and of co company inc llc ltd plc corp corporation group gmbh hq official coffee roasters roastery cafe restaurant bakery dental dentistry clinic law firm studio studios agency software app apps labs lab tech technologies solutions services store shop hotel".split(" "),
);

/** A business name reduced to its distinctive words: "Intelligentsia Coffee" → "intelligentsia". */
export function nameKey(s: string): string {
  const words = s.toLowerCase().normalize("NFKD").split(/[^a-z0-9]+/).filter(Boolean);
  const core = words.filter((w) => !GENERIC.has(w));
  return (core.length ? core : words).join("");
}

export function dedupeNames(names: string[]): string[] {
  const key = nameKey;
  const out: string[] = [];
  for (const raw of names) {
    const name = raw.trim();
    const k = key(name);
    if (k.length < 2) continue;
    const i = out.findIndex((o) => key(o) === k);
    if (i < 0) out.push(name);
    else if (name.length > out[i].length) out[i] = name;
  }
  return out;
}

export const gradeFor = (score: number): ScanReport["grade"] =>
  score < 30 ? "Low" : score < 55 ? "Emerging" : score < 75 ? "Moderate" : "Strong";

/** What we would check, and what we could not, for a domain we cannot scan now. */
function queuedFor(domain: string, reason: ScanQueued["reason"]): ScanQueued {
  const free = new Set(freeScanIds());
  return {
    state: "queued",
    domain,
    brand: brandFromDomain(domain),
    willCheck: PROVIDERS.filter((p) => free.size === 0 || free.has(p.id)).map((p) => p.name),
    cannotCheck: [],
    reason,
  };
}

/**
 * Emails the owner (at most every few hours) when a free scan reached no
 * assistant at all: every visitor is now being asked for an email instead of
 * getting a score, and that should never go unnoticed for a week.
 */
async function alertScanFailure(
  domain: string,
  failures: { note: string; hint?: string }[],
  quota: boolean,
  deferred: boolean,
): Promise<void> {
  const hints = Array.from(new Set(failures.map((f) => f.hint).filter((h): h is string => Boolean(h))));
  // Notes can hold a provider's pretty-printed JSON error: one line each.
  const notes = Array.from(new Set(failures.map((f) => f.note.replace(/\s+/g, " ").trim().slice(0, 220))));
  await alertOwner(quota ? "scan-quota" : "scan-failed", {
    subject: quota ? "Free scans are paused: Gemini's free quota is used up" : "Free scans are failing: no assistant answered",
    title: quota ? "Free scans are paused: Gemini's free quota is used up" : "Free scans are failing: no assistant answered",
    lines: [
      quota
        ? "Google refused the free scan's Gemini requests with HTTP 429: the key's free quota is spent for now. Per-minute limits clear within a minute; the daily limit resets once a day."
        : "Every assistant the free scan asks failed to answer, so no score could be measured.",
      `Visitors are being asked for their email instead (the last was ${deferred ? "a background re-run" : "a scan"} of ${domain}), and each one is emailed to you as a lead.`,
      ...(quota
        ? ["To stop this happening, turn on billing for the Gemini API key in Google AI Studio (pay as you go), which lifts the free limits."]
        : []),
      ...hints,
      `What the assistants said: ${notes.join(" | ") || "nothing"}`,
      "Open /api/health?check=assistants on the site to see each assistant's state right now.",
    ],
  });
}

/**
 * One assistant's tone over the answers that named the business. A warning
 * in one answer is not averaged away by praise in another: any negative
 * answer makes it "mixed", every answer negative makes it "negative".
 */
export function foldTone(tones: (Tone | null | undefined)[]): ToneSummary | null {
  const read = tones.filter((t): t is Tone => t === "positive" || t === "neutral" || t === "negative");
  if (!read.length) return null;
  const negative = read.filter((t) => t === "negative").length;
  if (negative === read.length) return "negative";
  if (negative > 0) return "mixed";
  return read.includes("positive") ? "positive" : "neutral";
}

/**
 * Folds per-question analyses into one result per assistant.
 *
 * Exported so it can be tested without four API keys and a live scan: this
 * is where a brand that *was* named can silently become "absent" if the
 * grouping is wrong, and that bug would look exactly like a correct result.
 */
export function foldResults(
  providers: { id: string }[],
  asked: { assistant: AssistantId; question: string; result: AskResult }[],
  analyses: AnswerAnalysis[],
  opts: { freeScan?: boolean } = {},
): AssistantResult[] {
  return PROVIDERS.map((p) => {
    if (!providers.some((c) => c.id === p.id)) {
      // The free scan only asks assistants with a free API; the rest are
      // checked in the paid audit. Saying so is both true and the upsell.
      if (opts.freeScan) {
        return {
          id: p.id as AssistantId,
          name: p.name,
          status: "unavailable" as const,
          rank: null,
          hitRate: 0,
          evidence: null,
          competitors: [],
          note: "Checked in the full audit",
          inAudit: true,
        };
      }
      return {
        id: p.id as AssistantId,
        name: p.name,
        status: "unavailable" as const,
        rank: null,
        hitRate: 0,
        evidence: null,
        competitors: [],
        note: publicNote(p.missingNote),
      };
    }

    const mine = analyses.filter((a) => a.assistant === p.id);
    if (!mine.length) {
      // The raw failure ("ChatGPT request failed: fetch failed", an HTTP body)
      // is for whoever operates the site, not for the person being scanned.
      // It goes to the server log; the visitor gets a sentence that says
      // what it means for their result.
      const failure = asked.find((a) => a.assistant === p.id && !a.result.ok);
      if (failure && !failure.result.ok) {
        console.warn(
          `[scan] ${p.name} did not answer:`,
          failure.result.note,
          failure.result.hint ? `— ${failure.result.hint}` : "",
        );
      }
      return {
        id: p.id as AssistantId,
        name: p.name,
        status: "unavailable" as const,
        rank: null,
        hitRate: 0,
        evidence: null,
        competitors: [],
        note: "Didn't respond this time — not counted in your score",
        attempted: true,
      };
    }

    const hits = mine.filter((a) => a.mentioned);
    const ranks = hits.map((h) => h.rank).filter((r): r is number => typeof r === "number");
    const competitors = Array.from(new Set(mine.flatMap((a) => a.competitors))).slice(0, 5);
    const tone = foldTone(hits.map((h) => h.tone));
    // When the tone is negative or mixed, the quote shown is the criticism,
    // so the label and the evidence under it tell the same story.
    const critical = tone === "negative" || tone === "mixed" ? hits.find((h) => h.tone === "negative" && h.evidence) : undefined;

    return {
      id: p.id as AssistantId,
      name: p.name,
      status: hits.length === 0 ? "absent" : ranks.length ? "cited" : "mentioned",
      rank: ranks.length ? Math.min(...ranks) : null,
      hitRate: hits.length / mine.length,
      evidence: (critical ?? hits.find((h) => h.evidence))?.evidence ?? null,
      tone,
      competitors,
      note: null,
    };
  });
}

/** Everything after the limits check: well inside the 60s function, with room for signing and sending. */
const SCAN_BUDGET_MS = 50_000;
/** Kept back from asking so the answers can still be read by the model. */
const ANALYSIS_RESERVE_MS = 12_000;

export async function runScan(
  rawDomain: string,
  opts: { deferred?: boolean } = {},
): Promise<ScanOutcome> {
  const domain = normalizeDomain(rawDomain);
  if (!domain) return { error: "Enter a valid domain, e.g. yourbrand.com" };

  const hit = cache.get(domain);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
    return { ...hit.report, cached: true };
  }

  // Only the assistants with a free API tier — see freeScanIds().
  const providers = freeScanProviders();

  // Nothing connected. We used to answer this with a seeded random score and
  // invented competitor names, captioned "sample" in small grey type at the
  // bottom. That is the single most trust-destroying thing this product could
  // do, because the number it fakes is the number it sells. So: no numbers.
  if (!providers.length) {
    return queuedFor(domain, "not-configured");
  }

  const counter = opts.deferred ? deferredSpend : spend;
  if (!underLimit(counter, opts.deferred ? DEFERRED_DAILY_LIMIT : DAILY_LIMIT)) {
    const limit = opts.deferred ? DEFERRED_DAILY_LIMIT : DAILY_LIMIT;
    await alertOwner(
      opts.deferred ? "scan-deferred-limit" : "scan-daily-limit",
      {
        subject: `Today's ${limit} free scans are used up`,
        title: `Today's ${limit} free scans are used up`,
        lines: [
          `The site has run its daily limit of ${limit} ${opts.deferred ? "background scans (for visitors who left their email)" : "free scans"}. New visitors are asked for their email instead, and each one is emailed to you as a lead.`,
          `To allow more, raise ${opts.deferred ? "SCAN_DEFERRED_DAILY_LIMIT" : "SCAN_DAILY_LIMIT"} in the hosting settings and redeploy. The count resets at midnight UTC.`,
        ],
      },
      24,
    );
    return queuedFor(domain, "budget");
  }
  counter.count += 1;
  const started = Date.now();

  // The free scan never touches a paid model, not even as a fallback.
  const profile = await profileDomain(domain, MAX_QUESTIONS, { allowPaid: false });

  // Ask every configured assistant every question — all at once.
  //
  // This was pooled at a concurrency of 4, which with four assistants and
  // three questions meant twelve calls in three sequential waves and roughly
  // thirty seconds of wall clock. They are independent HTTP requests to four
  // different vendors, so there is nothing to protect by serialising them:
  // the only ceiling that matters is each vendor's own rate limit, and three
  // concurrent requests is nowhere near it. The cap stays generous rather
  // than unbounded so a future twenty-question mode cannot open a hundred
  // sockets at once.
  const jobs = providers.flatMap((p) => profile.questions.map((q) => ({ provider: p, question: q })));
  //
  // The whole scan must answer inside one 60s function, which kills an
  // overrun without a word to the visitor (a live scan on 18 Dec 2026 took
  // 59.4s). So asking gets what profiling left of SCAN_BUDGET_MS, minus time
  // kept back for reading the answers.
  const askBudget = Math.max(6_000, Math.min(26_000, SCAN_BUDGET_MS - (Date.now() - started) - ANALYSIS_RESERVE_MS));
  const asked = await pooled(jobs, Math.min(jobs.length, 24), async ({ provider, question }) => ({
    assistant: provider.id,
    question,
    result: await provider.ask(question, { budgetMs: askBudget }),
  }));

  const answers: RawAnswer[] = asked
    .filter((a) => a.result.ok)
    .map((a) => ({
      assistant: a.assistant,
      question: a.question,
      text: (a.result as { ok: true; text: string }).text,
    }));

  const analyses = await analyzeAnswers(profile.brand, answers, {
    allowPaid: false,
    budgetMs: SCAN_BUDGET_MS - (Date.now() - started),
  });

  const results = foldResults(providers, asked, analyses, { freeScan: true });
  console.log(
    "TOWNTALK_SCAN",
    JSON.stringify({
      domain,
      ms: Date.now() - started,
      answered: answers.length,
      asked: asked.length,
      failures: asked.filter((a) => !a.result.ok).map((a) => (a.result as { note?: string }).note?.slice(0, 160)),
    }),
  );
  const checked = results.filter((r) => r.status !== "unavailable");

  // Every assistant failed (spent quota, bad key, outage). Reporting a 0/100
  // score here would read as "you are invisible" when in fact we measured
  // nothing. This used to show an error built from the first note it found —
  // which was the "Checked in the full audit" label of an assistant the free
  // scan never asks — and dropped the visitor. Now the visitor is asked for
  // an email, like any scan that can't run this second, and the owner is
  // told what broke.
  if (!checked.length) {
    const failures = asked.filter((a) => !a.result.ok).map((a) => a.result as Extract<AskResult, { ok: false }>);
    const quota = failures.length > 0 && failures.every((f) => / 429 /.test(f.note));
    // Awaited: a promise left floating can be frozen with the function once
    // the response is sent. Throttled, so this costs time once every few hours.
    await alertScanFailure(domain, failures, quota, Boolean(opts.deferred));
    return queuedFor(domain, quota ? "budget" : "busy");
  }

  const named = checked.filter((r) => r.status === "cited" || r.status === "mentioned");
  const topCompetitors = dedupeNames(results.flatMap((r) => r.competitors)).slice(0, 5);
  const score = scoreFrom(results);

  const report: ScanReport = {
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
    ...(() => {
      const { list, selfCited } = tallySources(
        asked.flatMap((a) => (a.result.ok ? (a.result.sources ?? []) : [])),
        domain,
      );
      return { sources: list, selfCited };
    })(),
  };

  cache.set(domain, { at: Date.now(), report });
  return report;
}
