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

export type AskResult = { ok: true; text: string } | { ok: false; note: string };

export type Provider = {
  id: AssistantId;
  name: string;
  configured: () => boolean;
  ask: (question: string) => Promise<AskResult>;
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
 * Shared fetch for the OpenAI-compatible providers (OpenAI, xAI).
 *
 * `models` is tried in order. Both vendors retire model names on their own
 * schedule, and a retired name answers a perfectly good key with a 404 or a
 * "model not found" 400 — which looks exactly like a broken key and sends
 * whoever is debugging it to the wrong place entirely. That already cost
 * real time on Gemini; this is the same guard for the other two.
 */
async function openAiCompatible(
  url: string,
  apiKey: string,
  models: string[],
  question: string,
  label: string,
): Promise<AskResult> {
  let last: AskResult = { ok: false, note: `${label}: no model available` };
  for (const model of models) {
    const attempt = await askOpenAiCompatible(url, apiKey, model, question, label);
    if (attempt.ok) return attempt;
    last = attempt;
    if (!attempt.retryable) return attempt;
  }
  return last;
}

/** One call. `retryable` marks the failures worth trying another model for. */
async function askOpenAiCompatible(
  url: string,
  apiKey: string,
  model: string,
  question: string,
  label: string,
): Promise<AskResult & { retryable?: boolean }> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: ANSWER_SYSTEM },
          { role: "user", content: question },
        ],
        max_tokens: 700,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      // 404 = gone, 429/503 = busy, and a 400 naming the model is how both
      // vendors report a retired name. All mean "try the next model".
      const retryable =
        res.status === 404 ||
        res.status === 429 ||
        res.status === 503 ||
        (res.status === 400 && /model/i.test(body));
      return {
        ok: false,
        retryable,
        note: `${label} API error ${res.status}${body ? `: ${body.slice(0, 120)}` : ""}`,
      };
    }
    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const text = data.choices?.[0]?.message?.content ?? "";
    if (!text.trim()) return { ok: false, retryable: true, note: `${label} returned an empty answer` };
    return { ok: true, text };
  } catch (err) {
    return { ok: false, note: `${label} request failed: ${err instanceof Error ? err.message : "unknown"}` };
  }
}

/* ------------------------------- Claude ------------------------------- */

const claude: Provider = {
  id: "claude",
  name: "Claude",
  missingNote: "ANTHROPIC_API_KEY not configured",
  configured: () => Boolean(process.env.ANTHROPIC_API_KEY),
  ask: async (question) => {
    try {
      const client = new Anthropic();
      // Web search mirrors how the consumer assistants actually ground answers.
      const useSearch = process.env.SCAN_DISABLE_WEB_SEARCH !== "1";
      const response = await client.beta.messages.create({
        model: "claude-opus-5-5",
        max_tokens: 1500,
        system: ANSWER_SYSTEM,
        // Low effort keeps answers consumer-shaped and holds cost down;
        // thinking cannot be disabled on this model.
        output_config: { effort: "low" },
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        ...(useSearch
          ? { tools: [{ type: "web_search_20260209", name: "web_search", max_uses: 3 }] }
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
      return { ok: true, text };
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
  configured: () => Boolean(process.env.OPENAI_API_KEY),
  ask: (question) =>
    openAiCompatible(
      "https://api.openai.com/v1/chat/completions",
      process.env.OPENAI_API_KEY!,
      [process.env.OPENAI_MODEL, "gpt-4o", "gpt-4o-mini", "gpt-4.1-mini"].filter(
        (m): m is string => Boolean(m),
      ),
      question,
      "ChatGPT",
    ),
};

/* ------------------------------- Gemini ------------------------------- */

const gemini: Provider = {
  id: "gemini",
  name: "Google Gemini",
  missingNote: "GOOGLE_AI_API_KEY not configured",
  configured: () => Boolean(process.env.GOOGLE_AI_API_KEY),
  ask: async (question) => {
    // Google retires Gemini models aggressively, and a retired model answers
    // a perfectly valid key with 404 NOT_FOUND — which reads as "your key is
    // broken" when it is not. That cost real debugging time, so the model is
    // no longer a single hard-coded string: we try an explicit override
    // first, then the floating aliases, and move on whenever one is missing
    // or temporarily overloaded. Only the last failure is reported.
    const candidates = [
      process.env.GOOGLE_AI_MODEL,
      "gemini-flash-latest",
      "gemini-flash-lite-latest",
    ].filter((m): m is string => Boolean(m));

    let last: AskResult = { ok: false, note: "Gemini: no model available" };
    for (const model of candidates) {
      const attempt = await askGemini(model, question);
      if (attempt.ok) return attempt;
      last = attempt;
      if (!attempt.retryable) return attempt;
    }
    return last;
  },
};

/** One Gemini call. `retryable` marks the failures worth trying another model for. */
async function askGemini(
  model: string,
  question: string,
): Promise<AskResult & { retryable?: boolean }> {
  {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-goog-api-key": process.env.GOOGLE_AI_API_KEY!,
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: ANSWER_SYSTEM }] },
            contents: [{ role: "user", parts: [{ text: question }] }],
            generationConfig: { maxOutputTokens: 700 },
          }),
          signal: AbortSignal.timeout(TIMEOUT_MS),
        },
      );
      if (!res.ok) {
        const body = await res.text().catch(() => "");
        // 404 = model retired, 429/503 = this model is busy. Both mean
        // "try another model", not "this provider is broken".
        const retryable = res.status === 404 || res.status === 429 || res.status === 503;
        return {
          ok: false,
          retryable,
          note: `Gemini API error ${res.status}${body ? `: ${body.slice(0, 120)}` : ""}`,
        };
      }
      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const text = (data.candidates?.[0]?.content?.parts ?? [])
        .map((p) => p.text ?? "")
        .join("")
        .trim();
      if (!text) return { ok: false, retryable: true, note: "Gemini returned an empty answer" };
      return { ok: true, text };
    } catch (err) {
      return { ok: false, note: `Gemini request failed: ${err instanceof Error ? err.message : "unknown"}` };
    }
  }
}

/* -------------------------------- Grok -------------------------------- */

const grok: Provider = {
  id: "grok",
  name: "Grok",
  missingNote: "XAI_API_KEY not configured",
  configured: () => Boolean(process.env.XAI_API_KEY),
  ask: (question) =>
    openAiCompatible(
      "https://api.x.ai/v1/chat/completions",
      process.env.XAI_API_KEY!,
      [process.env.XAI_MODEL, "grok-4", "grok-3", "grok-2-latest"].filter(
        (m): m is string => Boolean(m),
      ),
      question,
      "Grok",
    ),
};

/* ------------------------------- Copilot ------------------------------ */

/**
 * Microsoft Copilot has no public consumer-equivalent API, so it is reported
 * as unavailable rather than approximated with a different model.
 */
const copilot: Provider = {
  id: "copilot",
  name: "Microsoft Copilot",
  missingNote: "No public API — not measurable automatically",
  configured: () => false,
  ask: async () => ({ ok: false, note: "No public API" }),
};

export const PROVIDERS: Provider[] = [chatgpt, gemini, claude, grok, copilot];

export const configuredProviders = () => PROVIDERS.filter((p) => p.configured());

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
  if (note.includes("No public API")) return "No public API — can't be measured";
  if (/_API_KEY not configured/.test(note)) return "Not connected on this plan";
  return note;
}
