/** Shared types for the AI visibility scan. */

export type AssistantId = "chatgpt" | "gemini" | "perplexity" | "claude" | "copilot" | "grok";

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

export type AssistantResult = {
  id: AssistantId;
  name: string;
  status: AssistantStatus;
  /** 1-based position among brands named in the answer, when determinable. */
  rank: number | null;
  /** Share of the asked questions where the brand appeared (0–1). */
  hitRate: number;
  /** Short quote from the answer supporting the finding. */
  evidence: string | null;
  /** Competing brands this assistant named instead. */
  competitors: string[];
  /** Why it is unavailable, when it is. */
  note: string | null;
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
   * `live`  — results came from real assistant APIs
   * `demo`  — no providers configured; deterministic sample data
   */
  mode: "live" | "demo";
  generatedAt: string;
  /** True when results came from cache rather than a fresh run. */
  cached: boolean;
};
