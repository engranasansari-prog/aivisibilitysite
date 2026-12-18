import Anthropic from "@anthropic-ai/sdk";
import type { AssistantId } from "./types";

/**
 * One adapter per assistant. Each answers a buyer question the way that
 * assistant would for a real user, so the scan measures what a customer
 * would actually see.
 *
 * A provider with no API key reports `unavailable` rather than being
 * simulated — we never present invented data as a real result.
 */

/** A web page an assistant's answer was built from. */
export type Source = { url: string; title: string; domain: string };

export type AskResult =
  | { ok: true; text: string; model?: string; sources?: Source[] }
  | { ok: false; note: string; hint?: string };

export type AskOptions = {
  /** Replaces the consumer-assistant system prompt (e.g. for "what do you know about X"). */
  system?: string;
  /** Let the assistant search the web where it can (Gemini, Claude). Default true. */
  search?: boolean;
  /** The most time this answer may take, all retries included (Gemini only; the others keep their own 26s). */
  budgetMs?: number;
};

/** "www.G2.com" → "g2.com"; works on URLs and on bare hostnames used as titles. */
export function domainOf(s: string): string {
  const raw = s.trim().toLowerCase();
  try {
    const host = new URL(raw.includes("://") ? raw : `https://${raw}`).hostname;
    return host.replace(/^www\./, "");
  } catch {
    return raw.replace(/^www\./, "");
  }
}

/** Gemini's grounding chunks → sources. The URI is usually a Google redirect, so the title carries the real domain. */
export function geminiSources(meta: unknown): Source[] {
  const chunks = (meta as { groundingChunks?: { web?: { uri?: string; title?: string; domain?: string } }[] })?.groundingChunks;
  if (!Array.isArray(chunks)) return [];
  const out: Source[] = [];
  for (const c of chunks) {
    const w = c?.web;
    if (!w?.uri) continue;
    const titleHost = w.domain || (w.title && /^[\w.-]+\.[a-z]{2,}$/i.test(w.title.trim()) ? w.title : "");
    const domain = domainOf(titleHost || w.uri);
    if (!domain || domain.includes("vertexaisearch")) continue;
    out.push({ url: w.uri, title: (w.title ?? domain).trim(), domain });
  }
  return out;
}

/** Claude's web_search_tool_result blocks → sources. */
export function claudeSources(content: unknown): Source[] {
  if (!Array.isArray(content)) return [];
  const out: Source[] = [];
  for (const b of content as { type?: string; content?: unknown }[]) {
    if (b?.type !== "web_search_tool_result" || !Array.isArray(b.content)) continue;
    for (const r of b.content as { type?: string; url?: string; title?: string }[]) {
      if (r?.type === "web_search_result" && r.url) {
        out.push({ url: r.url, title: (r.title ?? "").trim() || domainOf(r.url), domain: domainOf(r.url) });
      }
    }
  }
  return out;
}

/**
 * Keys pasted into a dashboard pick up stray spaces, newlines, quotes or a
 * "Bearer " prefix. Any of those turns a valid key into a 401 — or, for a
 * newline, an invalid-header error before the request is even sent — on
 * every single call, which reads as "this assistant never answers".
 */
export function cleanKey(raw: string | undefined): string {
  return (raw ?? "")
    .trim()
    .replace(/^["'`]+|["'`]+$/g, "")
    .replace(/^Bearer\s+/i, "")
    .trim();
}

/** Strips anything shaped like a key out of a provider's error text. */
export const redact = (s: string) =>
  s.replace(/\b(sk-[\w-]{4,}|xai-[\w-]{4,}|AIza[\w-]{10,}|sk-ant-[\w-]{4,})/g, "[key]").replace(/\*{4,}\w*/g, "[key]");

export type Provider = {
  id: AssistantId;
  name: string;
  configured: () => boolean;
  ask: (question: string, opts?: AskOptions) => Promise<AskResult>;
  /** Shown when `configured()` is false. */
  missingNote: string;
};

/** Answers should read like a consumer assistant's, not an essay. */
const ANSWER_SYSTEM =
  "You are answering a consumer's question the way a mainstream AI assistant would. " +
  "Recommend specific, real, named businesses or products where appropriate — ideally 3 to 6 of them, " +
  "in a clear order with the strongest first. Be concise. If you genuinely cannot name any, say so plainly.";

/**
 * Per-call ceiling, chosen against the serverless budget rather than against
 * patience. The whole scan has to return inside one function invocation, so
 * a provider allowed 45 seconds can eat the entire budget on its own — and
 * that is exactly what Gemini did under load, twice in one run, turning a
 * 25-second scan into a 53-second one that a 60-second platform limit then
 * killed outright.
 *
 * Eighteen seconds is comfortably longer than every successful call measured
 * (the slowest was 7s). Anything beyond it is a provider in trouble, and the
 * honest answer for a provider in trouble is `unavailable` — not a scan that
 * dies and shows the visitor nothing.
 */
const TIMEOUT_MS = 18_000;

/**
 * Shared client for the OpenAI-compatible providers (OpenAI, xAI).
 *
 * Every call has to finish inside the scan's serverless budget, so the
 * provider gets one overall deadline and each model attempt a slice of it.
 * Failures split three ways:
 *
 *   fatal      the key or the account is the problem (401, 403, no credit).
 *              Every other model would fail the same way, so stop and say
 *              why — that message is what /api/health?check=assistants shows.
 *   retryable  this model is gone, busy, slow or rejected a parameter: try
 *              the next one. A timeout used to stop the chain dead, which is
 *              why a slow reasoning model first in line meant "no answer"
 *              on every scan even though faster models were never tried.
 *   gone       every named model is retired: ask the API which models this
 *              key can use and try the best of those instead.
 *
 * A model that answers is remembered (per instance) and tried first next time.
 */
type Vendor = {
  label: string;
  base: string;
  key: () => string;
  models: () => string[];
  /** Best candidates from the account's own model list, best first. */
  pick: (ids: string[]) => string[];
  params: (model: string) => Record<string, unknown>;
  billing: string;
  /** Where a new key is made, and the variable it goes in. */
  keys: string;
  env: string;
};

type Attempt = AskResult & { retryable?: boolean; gone?: boolean };

const PROVIDER_BUDGET_MS = 26_000;
const remembered = new Map<string, string>();
const discovered = new Map<string, string[]>();

function explain(v: Vendor, status: number, body: string): { fatal: boolean; hint: string } {
  const noCredit = /insufficient_quota|exceeded your current quota|credit|billing|payment|spending limit/i.test(body);
  // xAI answers a wrong key with a 400, not a 401 — match the words too.
  const badKey = /incorrect api key|invalid api key|invalid_api_key|api key not valid|invalid authentication/i.test(body);
  if (status === 401 || badKey) {
    return {
      fatal: true,
      hint: `${v.label} rejected the API key — it is wrong, or it was deleted. Create a new key at ${v.keys}, paste it into the hosting settings as ${v.env}, and redeploy.`,
    };
  }
  if ((status === 429 || status === 403 || status === 402) && noCredit) {
    return { fatal: true, hint: `${v.label}'s account has no credit, so every request is refused. Add credit at ${v.billing}.` };
  }
  if (status === 403) {
    return { fatal: true, hint: `${v.label} refused the key (403) — it may lack permission for chat models, or the account is restricted.` };
  }
  return { fatal: false, hint: "" };
}

async function askOnce(v: Vendor, key: string, model: string, question: string, ms: number, system = ANSWER_SYSTEM): Promise<Attempt> {
  try {
    const res = await fetch(`${v.base}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: system },
          { role: "user", content: question },
        ],
        ...v.params(model),
      }),
      signal: AbortSignal.timeout(ms),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      const { fatal, hint } = explain(v, res.status, body);
      const gone =
        res.status === 404 ||
        (res.status === 400 && /model/i.test(body) && /not.{0,12}(found|exist|available|supported)|invalid model|unknown model|deprecated|no access/i.test(body));
      return {
        ok: false,
        retryable: !fatal,
        gone,
        hint: hint || undefined,
        note: redact(`${v.label} ${model}: HTTP ${res.status} ${body.slice(0, 160)}`),
      };
    }
    const data = (await res.json()) as { choices?: { message?: { content?: string | null } }[] };
    const text = data.choices?.[0]?.message?.content ?? "";
    if (!text.trim()) return { ok: false, retryable: true, note: `${v.label} ${model}: empty answer` };
    return { ok: true, text, model };
  } catch (err) {
    const name = (err as { name?: string })?.name;
    const timedOut = name === "TimeoutError" || name === "AbortError";
    return {
      ok: false,
      retryable: true,
      note: redact(`${v.label} ${model}: ${timedOut ? `no answer within ${Math.round(ms / 1000)}s` : err instanceof Error ? err.message : "request failed"}`),
    };
  }
}

async function listModels(v: Vendor, key: string): Promise<string[]> {
  if (discovered.has(v.label)) return discovered.get(v.label)!;
  try {
    const res = await fetch(`${v.base}/models`, {
      headers: { authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(6_000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { data?: { id?: string }[]; models?: { id?: string }[] };
    const ids = (data.data ?? data.models ?? []).map((m) => m.id ?? "").filter(Boolean);
    const picks = v.pick(ids);
    discovered.set(v.label, picks);
    return picks;
  } catch {
    return [];
  }
}

async function openAiCompatible(v: Vendor, question: string, system?: string): Promise<AskResult> {
  const key = v.key();
  const deadline = Date.now() + PROVIDER_BUDGET_MS;
  const tried = new Set<string>();
  let last: Attempt = { ok: false, note: `${v.label}: no model available` };
  let allGone = true;

  const run = async (model: string): Promise<Attempt | null> => {
    if (tried.has(model)) return null;
    const left = deadline - Date.now();
    if (left < 3_000) return null;
    tried.add(model);
    const a = await askOnce(v, key, model, question, Math.min(16_000, left), system);
    if (a.ok) remembered.set(v.label, model);
    else if (!a.gone) allGone = false;
    return a;
  };

  const chain = [remembered.get(v.label), ...v.models()].filter((m): m is string => Boolean(m));
  for (const model of chain) {
    const a = await run(model);
    if (!a) continue;
    if (a.ok) return a;
    last = a;
    if (!a.retryable) return a;
  }
  if (allGone) {
    for (const model of (await listModels(v, key)).slice(0, 3)) {
      const a = await run(model);
      if (!a) continue;
      if (a.ok) return a;
      last = a;
      if (!a.retryable) return a;
    }
  }
  return last;
}

const NOT_CHAT = /audio|realtime|transcribe|tts|whisper|image|imagine|vision|embed|search|moderation|instruct|codex|dall|sora|computer|deep-research/i;

const OPENAI: Vendor = {
  label: "ChatGPT",
  base: "https://api.openai.com/v1",
  key: () => cleanKey(process.env.OPENAI_API_KEY),
  // Fast, non-reasoning chat models first: they answer in seconds and take
  // the standard parameters. The account's own list is the fallback.
  models: () =>
    [cleanKey(process.env.OPENAI_MODEL), "gpt-4.1-mini", "gpt-4o-mini", "gpt-4.1", "gpt-4o"].filter(Boolean),
  pick: (ids) =>
    ids
      .filter((id) => /^(gpt-|chatgpt-)/.test(id) && !NOT_CHAT.test(id) && !/\d{4}-\d{2}-\d{2}$/.test(id))
      .sort((a, b) => rank(a) - rank(b)),
  // max_completion_tokens is accepted by every current OpenAI chat model;
  // the older max_tokens is refused by the reasoning ones.
  params: (model) =>
    /^(gpt-5|o\d)/.test(model)
      ? { max_completion_tokens: 2500, reasoning_effort: "low" }
      : { max_completion_tokens: 900 },
  billing: "platform.openai.com → Settings → Billing",
  keys: "platform.openai.com → API keys",
  env: "OPENAI_API_KEY",
};

const XAI: Vendor = {
  label: "Grok",
  base: "https://api.x.ai/v1",
  key: () => cleanKey(process.env.XAI_API_KEY),
  models: () =>
    [cleanKey(process.env.XAI_MODEL), "grok-4-fast-non-reasoning", "grok-3-mini", "grok-3", "grok-4"].filter(Boolean),
  pick: (ids) =>
    ids.filter((id) => /^grok/.test(id) && !NOT_CHAT.test(id)).sort((a, b) => rank(a) - rank(b)),
  params: (model) =>
    /mini/.test(model) ? { max_tokens: 1500, reasoning_effort: "low" } : { max_tokens: 1200 },
  billing: "console.x.ai → Billing",
  keys: "console.x.ai → API Keys",
  env: "XAI_API_KEY",
};

/** Lower is better: fast non-reasoning models, then minis, then the rest. */
function rank(id: string): number {
  let r = 50;
  if (/non-reasoning/.test(id)) r -= 30;
  if (/fast|mini/.test(id)) r -= 15;
  if (/nano/.test(id)) r += 5;
  if (/^o\d|reasoning|thinking|pro/.test(id) && !/non-reasoning/.test(id)) r += 25;
  return r;
}

/* ------------------------------- Claude ------------------------------- */

const claude: Provider = {
  id: "claude",
  name: "Claude",
  missingNote: "ANTHROPIC_API_KEY not configured",
  configured: () => Boolean(cleanKey(process.env.ANTHROPIC_API_KEY)),
  ask: async (question, opts) => {
    try {
      const client = new Anthropic({ apiKey: cleanKey(process.env.ANTHROPIC_API_KEY) });
      // Web search mirrors how the consumer assistants actually ground answers.
      const useSearch = process.env.SCAN_DISABLE_WEB_SEARCH !== "1" && opts?.search !== false;
      const response = await client.beta.messages.create({
        // Sonnet is Claude's everyday model — closer to what most people get
        // in the Claude app than Opus, and half the price per token. This leg
        // was most of a scan's cost on Opus with three searches per question.
        model: process.env.SCAN_CLAUDE_MODEL || "claude-sonnet-5-5",
        max_tokens: 1500,
        system: opts?.system ?? ANSWER_SYSTEM,
        // Low effort keeps answers consumer-shaped and holds cost down.
        output_config: { effort: "low" },
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        // One search per question: enough to ground the answer in the live
        // web the way the consumer app does; each extra search pulls whole
        // pages into the prompt and multiplied the bill.
        ...(useSearch
          ? { tools: [{ type: "web_search_20260209", name: "web_search", max_uses: 1 }] }
          : {}),
        messages: [{ role: "user", content: question }],
      });

      if (response.stop_reason === "refusal") {
        return { ok: false, note: "Claude declined to answer this prompt" };
      }
      const text = response.content
        .filter((b): b is Anthropic.TextBlock => b.type === "text")
        .map((b) => b.text)
        .join("\n")
        .trim();
      if (!text) return { ok: false, note: "Claude returned an empty answer" };
      return { ok: true, text, sources: claudeSources(response.content) };
    } catch (err) {
      return { ok: false, note: `Claude request failed: ${err instanceof Error ? err.message : "unknown"}` };
    }
  },
};

/* ------------------------------- ChatGPT ------------------------------ */

const chatgpt: Provider = {
  id: "chatgpt",
  name: "ChatGPT",
  missingNote: "OPENAI_API_KEY not configured",
  configured: () => Boolean(cleanKey(process.env.OPENAI_API_KEY)),
  ask: (question, opts) => openAiCompatible(OPENAI, question, opts?.system),
};

/* ------------------------------- Gemini ------------------------------- */

const gemini: Provider = {
  id: "gemini",
  name: "Google Gemini",
  missingNote: "GOOGLE_AI_API_KEY not configured",
  configured: () => Boolean(cleanKey(process.env.GOOGLE_AI_API_KEY)),
  // Grounded in Google Search, as the Gemini app is — which also tells us
  // which websites the answer was built from.
  ask: (question, opts) =>
    geminiGenerate({
      system: opts?.system ?? ANSWER_SYSTEM,
      prompt: question,
      maxTokens: 1200,
      search: opts?.search !== false,
      ...(opts?.budgetMs ? { budgetMs: opts.budgetMs } : {}),
    }),
};

/**
 * One Gemini request, with the model fallback chain.
 *
 * Google retires Gemini models aggressively, and a retired model answers a
 * perfectly valid key with 404 NOT_FOUND — which reads as "your key is
 * broken" when it is not. So: an explicit override first, then the floating
 * aliases, moving on whenever one is missing or busy.
 *
 * Gemini is also the only one of the four with a genuinely free API tier,
 * which is why the free scan's own reasoning (profiling the business,
 * reading the answers) runs on it too — see lib/scan/reason.ts.
 */
export type GeminiRequest = {
  system?: string;
  prompt: string;
  maxTokens: number;
  /** A response schema: the answer comes back as JSON matching it. */
  json?: Record<string, unknown>;
  /** Ground the answer in Google Search. */
  search?: boolean;
  /** Per model attempt. */
  timeoutMs?: number;
  /** Across all attempts. */
  budgetMs?: number;
  /**
   * "quality" tries Flash first (the visible Gemini answer); "speed" tries
   * Flash-Lite first — faster, and a much larger free quota — for the scan's
   * behind-the-scenes reasoning.
   */
  prefer?: "quality" | "speed";
};

/**
 * A model that answered 429 RESOURCE_EXHAUSTED has used its free quota (per
 * minute or per day). Skip it for a while instead of paying a round trip for
 * the same refusal on every call; Flash-Lite's free allowance is far larger.
 */
const geminiCooldown = new Map<string, number>();
/**
 * Search grounding has its own quota, and on the free tier it can be zero:
 * plain calls succeed while every grounded one is refused. Once that happens,
 * stop asking for grounding for an hour instead of spending requests — which
 * count against the per-minute limit — on refusals.
 */
let groundingOffUntil = 0;

export async function geminiGenerate(req: GeminiRequest): Promise<AskResult> {
  if (req.search && Date.now() < groundingOffUntil) req = { ...req, search: false };
  const ordered =
    req.prefer === "speed"
      ? ["gemini-flash-lite-latest", "gemini-flash-latest"]
      : ["gemini-flash-latest", "gemini-flash-lite-latest"];
  const all = [cleanKey(process.env.GOOGLE_AI_MODEL), ...ordered].filter(Boolean);
  const ready = all.filter((m) => (geminiCooldown.get(m) ?? 0) < Date.now());
  const candidates = ready.length ? ready : all;
  // One overall deadline across the fallback chain, like the other vendors.
  const deadline = Date.now() + (req.budgetMs ?? 26_000);
  let last: AskResult = { ok: false, note: "Gemini: no model available" };
  for (const model of candidates) {
    const left = deadline - Date.now();
    if (left < 2_500) break;
    const attempt = await geminiOnce(model, { ...req, timeoutMs: Math.min(req.timeoutMs ?? TIMEOUT_MS, left) });
    if (!attempt.ok && / 429 /.test(attempt.note) && !req.search) geminiCooldown.set(model, Date.now() + 10 * 60_000);
    if (attempt.ok) return attempt;
    last = attempt;
    if (!attempt.retryable) break;
  }
  // "High demand" (503/500) passes in seconds, and a model skipped above for
  // an earlier timeout or quota may be fine again. On 18 Dec 2026 the reading
  // step failed on one Flash-Lite 503 while Flash sat out a cooldown, and the
  // scan lost its ranks and competitor names. So before giving up: a short
  // pause, then one more try, the skipped models first.
  if (!last.ok && / (500|503) |timed out/.test(last.note) && deadline - Date.now() > 6_000) {
    await new Promise((r) => setTimeout(r, 1_500));
    const again = [...all.filter((m) => !candidates.includes(m)), ...candidates][0];
    const left = deadline - Date.now();
    const retry = await geminiOnce(again, { ...req, timeoutMs: Math.min(req.timeoutMs ?? TIMEOUT_MS, left) });
    if (retry.ok) return retry;
    last = retry;
  }
  // Search grounding has its own (smaller) free quota and isn't on every
  // model. If it is what failed, answer without it rather than not at all.
  if (req.search && !last.ok && / 429 /.test(last.note)) groundingOffUntil = Date.now() + 60 * 60_000;
  if (req.search && deadline - Date.now() > 3_000) {
    const plain = await geminiGenerate({ ...req, search: false, budgetMs: deadline - Date.now() });
    if (plain.ok) return plain;
  }
  return last;
}

/**
 * The floating aliases now point at Gemini 3.x models, which think before
 * answering unless told not to ("medium" by default). On the free scan that
 * thinking took Flash past its 18s ceiling with search on, so every question
 * fell through to a Flash-Lite whose quota was spent, and the scan queued.
 * Thinking tokens also count against maxOutputTokens, which can leave an
 * empty or cut-off answer. "minimal" asks for as little as the model allows.
 * A model that refuses the setting (2.x answers 400) is remembered and asked
 * again without it.
 */
const noThinkingLevel = new Set<string>();

/** A model that just timed out is skipped for a few minutes, like a 429. */
const TIMEOUT_COOLDOWN_MS = 3 * 60_000;

async function geminiOnce(model: string, req: GeminiRequest): Promise<AskResult & { retryable?: boolean }> {
  const started = Date.now();
  const first = await geminiCall(model, req, !noThinkingLevel.has(model));
  if (!first.ok && first.thinkingRefused) {
    noThinkingLevel.add(model);
    const left = (req.timeoutMs ?? TIMEOUT_MS) - (Date.now() - started);
    if (left > 2_500) return geminiCall(model, { ...req, timeoutMs: left }, false);
  }
  // Only a full-length wait counts: a call cut short by its caller's budget says nothing.
  if (!first.ok && first.timedOut && (req.timeoutMs ?? TIMEOUT_MS) >= 15_000) geminiCooldown.set(model, Date.now() + TIMEOUT_COOLDOWN_MS);
  return first;
}

async function geminiCall(
  model: string,
  req: GeminiRequest,
  lowThinking: boolean,
): Promise<AskResult & { retryable?: boolean; thinkingRefused?: boolean; timedOut?: boolean }> {
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": cleanKey(process.env.GOOGLE_AI_API_KEY) },
      body: JSON.stringify({
        ...(req.system ? { systemInstruction: { parts: [{ text: req.system }] } } : {}),
        contents: [{ role: "user", parts: [{ text: req.prompt }] }],
        ...(req.search ? { tools: [{ google_search: {} }] } : {}),
        generationConfig: {
          maxOutputTokens: req.maxTokens,
          ...(lowThinking ? { thinkingConfig: { thinkingLevel: "minimal" } } : {}),
          ...(req.json ? { responseMimeType: "application/json", responseSchema: req.json } : {}),
        },
      }),
      signal: AbortSignal.timeout(req.timeoutMs ?? TIMEOUT_MS),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      // 404 = model retired, 429/500/503 = this model is busy or out of
      // free quota for now. All mean "try another model".
      const retryable = [404, 429, 500, 503].includes(res.status);
      // Any 400 while the thinking setting was sent: ask once more without it.
      // (A model may refuse it, or the value, in words we can't predict.)
      const thinkingRefused = lowThinking && res.status === 400;
      return { ok: false, retryable, thinkingRefused, note: redact(`Gemini ${model}: HTTP ${res.status} ${body.slice(0, 160)}`) };
    }
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] }; groundingMetadata?: unknown }[];
    };
    const text = (data.candidates?.[0]?.content?.parts ?? [])
      .map((p) => p.text ?? "")
      .join("")
      .trim();
    if (!text) return { ok: false, retryable: true, note: `Gemini ${model}: empty answer` };
    return { ok: true, text, model, sources: geminiSources(data.candidates?.[0]?.groundingMetadata) };
  } catch (err) {
    const name = (err as { name?: string })?.name;
    const timedOut = name === "TimeoutError" || name === "AbortError";
    return { ok: false, retryable: timedOut, timedOut, note: redact(`Gemini ${model}: ${timedOut ? "timed out" : err instanceof Error ? err.message : "request failed"}`) };
  }
}

/* -------------------------------- Grok -------------------------------- */

const grok: Provider = {
  id: "grok",
  name: "Grok",
  missingNote: "XAI_API_KEY not configured",
  configured: () => Boolean(cleanKey(process.env.XAI_API_KEY)),
  ask: (question, opts) => openAiCompatible(XAI, question, opts?.system),
};

export const PROVIDERS: Provider[] = [chatgpt, gemini, claude, grok];

export const configuredProviders = () => PROVIDERS.filter((p) => p.configured());

/**
 * The assistants the free scan asks. Only Gemini has a free API tier, so by
 * default the free scan costs nothing to run and the paid assistants are
 * shown as "in the full audit" — the audit (lib/scan/audit.ts) asks every
 * configured assistant, and the customer's payment covers it.
 * SCAN_FREE_ASSISTANTS=gemini,chatgpt,claude,grok restores all four.
 */
export function freeScanIds(): AssistantId[] {
  const raw = (process.env.SCAN_FREE_ASSISTANTS ?? "gemini").toLowerCase();
  const ids = raw.split(/[\s,]+/).filter(Boolean);
  return PROVIDERS.map((p) => p.id).filter((id) => ids.includes(id));
}

export const freeScanProviders = () => configuredProviders().filter((p) => freeScanIds().includes(p.id));

/**
 * The visitor-facing version of `missingNote`.
 *
 * `missingNote` names the environment variable, which is what an operator
 * reading a log needs and the opposite of what a customer should see:
 * "OPENAI_API_KEY not configured" on a scan result leaks the stack, reads as
 * a crash, and tells someone evaluating the product that it is half-built.
 * The only distinction worth surfacing is the structural one — an assistant
 * with no public API can never be checked, however much we configure.
 */
export function publicNote(note: string): string {
  if (/_API_KEY not configured/.test(note)) return "Not connected on this plan";
  return note;
}

/**
 * A live check of every connected assistant: one short real question each,
 * timed, through exactly the same code a scan uses. Behind
 * /api/health?check=assistants so "ChatGPT never answers" becomes a sentence
 * saying why (no credit, rejected key, retired models, too slow).
 * Cached for a minute per instance — each run is a few real API calls.
 */
export type AssistantCheck = {
  id: AssistantId;
  name: string;
  ok: boolean;
  ms: number;
  model: string | null;
  problem: string | null;
};

let lastCheck: { at: number; results: AssistantCheck[] } | null = null;

export async function checkAssistants(): Promise<AssistantCheck[]> {
  if (lastCheck && Date.now() - lastCheck.at < 60_000) return lastCheck.results;
  const results = await Promise.all(
    configuredProviders().map(async (p): Promise<AssistantCheck> => {
      const t0 = Date.now();
      const r = await p.ask("In one sentence: what is a good project management tool for a small team?");
      return {
        id: p.id,
        name: p.name,
        ok: r.ok,
        ms: Date.now() - t0,
        model: r.ok ? (r.model ?? null) : null,
        problem: r.ok ? null : (r.hint ?? redact(r.note)),
      };
    }),
  );
  lastCheck = { at: Date.now(), results };
  return results;
}
