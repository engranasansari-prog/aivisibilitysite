/** Shared types for the AI visibility scan. */

export type AssistantId = "chatgpt" | "gemini" | "claude" | "grok";

/**
 * Outcome for one assistant.
 * - `cited`       — the brand was named AND we could place it in an ordered list
 * - `mentioned`   — named, but position could not be determined
 * - `absent`      — the assistant answered and did not name the brand
 * - `unavailable` — not checked (no API key configured, or the call failed)
 *
 * `unavailable` exists so the UI never implies we checked something we didn't.
 */
export type AssistantStatus = "cited" | "mentioned" | "absent" | "unavailable";

/** How one answer talks about the business, in the answers that name it. */
export type Tone = "positive" | "neutral" | "negative";

/**
 * One assistant's tone across all its answers: `mixed` when it spoke well of
 * the business in one answer and warned buyers off in another.
 */
export type ToneSummary = Tone | "mixed";

export type AssistantResult = {
  id: AssistantId;
  name: string;
  status: AssistantStatus;
  /** 1-based position among brands named in the answer, when determinable. */
  rank: number | null;
  /** Share of the asked questions where the brand appeared (0–1). */
  hitRate: number;
  /**
   * Short quote from the answer supporting the finding. When the tone is
   * negative or mixed it is the criticism, so the quote explains the tone.
   */
  evidence: string | null;
  /**
   * How this assistant talks about the business when it names it. Null when
   * it never named the business, or the answers couldn't be read for tone
   * (no model available); never guessed. Optional because results shared or
   * signed before tone existed don't carry it.
   */
  tone?: ToneSummary | null;
  /** Competing brands this assistant named instead. */
  competitors: string[];
  /** Why it is unavailable, when it is. Always safe to show a visitor. */
  note: string | null;
  /**
   * True when we did query this assistant and it failed to answer, as
   * opposed to never querying it because it is not connected. A visitor
   * should be able to tell "we tried and it didn't respond" from "we don't
   * check this one" — the first is a transient blip, the second is scope.
   */
  attempted?: boolean;
  /**
   * Not asked by the free scan because its API costs money — it is checked
   * in the paid audit instead. Shown as "In full audit", never as a miss.
   */
  inAudit?: boolean;
};

export type DomainProfile = {
  brand: string;
  category: string;
  location: string | null;
  questions: string[];
};

export type ScanReport = {
  domain: string;
  brand: string;
  category: string;
  questions: string[];
  results: AssistantResult[];
  /** 0–100 composite. */
  score: number;
  grade: "Low" | "Emerging" | "Moderate" | "Strong";
  /** How many assistants named the brand. */
  mentionCount: number;
  /** How many assistants were actually queried (excludes `unavailable`). */
  checkedCount: number;
  totalAssistants: number;
  competitorsAhead: number;
  topCompetitors: string[];
  /**
   * Always `live`. There is no second mode: a number this product shows is
   * one it measured, or it is not shown at all.
   */
  mode: "live";
  generatedAt: string;
  /** True when results came from cache rather than a fresh run. */
  cached: boolean;
  /** The websites the assistants' answers were built from (other than the business's own). */
  sources?: { domain: string; title: string; url: string; count: number; mentionsYou?: boolean | null; mentions?: string[] }[];
  /** Whether the business's own website was one of those sources. */
  selfCited?: boolean;
};

/**
 * What a scan returns when it cannot run right now — because no assistant
 * APIs are connected, or the day's budget is spent.
 *
 * This replaces what used to be a fabricated "sample" score. Inventing a
 * number for a visitor's own domain and captioning it in 12px grey is worse
 * than useless: it teaches the one person we most need to trust us that our
 * numbers are decorative. So nothing is invented. We say what we can measure,
 * say when, and take an address to send it to.
 *
 * It is also the better funnel. A real scan takes 20-30 seconds across four
 * assistants; almost nobody waits that out on a first visit. An emailed
 * report is both honest and how the rest of this market already works.
 */
export type ScanQueued = {
  state: "queued";
  domain: string;
  brand: string;
  /** Assistants we will actually query, by display name. */
  willCheck: string[];
  /** Assistants we cannot query at all, with the reason. */
  cannotCheck: { name: string; note: string }[];
  /**
   * Why this could not run live: no assistant connected, the day's scan
   * allowance (or an assistant's free quota) is spent, or every assistant
   * failed to answer just now.
   */
  reason: "not-configured" | "budget" | "busy";
};

export type ScanOutcome = ScanReport | ScanQueued | { error: string };

export const isQueued = (r: ScanOutcome): r is ScanQueued =>
  "state" in r && r.state === "queued";
export const isError = (r: ScanOutcome): r is { error: string } => "error" in r;
