import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { AssistantId, DomainProfile, Tone } from "./types";
import { cleanKey, geminiGenerate } from "./providers";

/**
 * The reasoning steps of a scan: working out what a business actually is,
 * and reading assistants' answers to see whether it got named.
 *
 * Both degrade gracefully — without an Anthropic key they fall back to
 * deterministic logic rather than failing or inventing results.
 */

const hasKey = () => Boolean(cleanKey(process.env.ANTHROPIC_API_KEY));
const hasGemini = () => Boolean(cleanKey(process.env.GOOGLE_AI_API_KEY));
/**
 * Which model does the scan's own thinking. Gemini by default: it is the only
 * one with a free API tier, so a free scan costs nothing. Claude Haiku is the
 * fallback (and the choice with SCAN_REASONING=claude).
 */
const preferClaude = () => process.env.SCAN_REASONING === "claude";

/** The first {...} in a model's reply, tolerating code fences and prose. */
export function parseJsonObject(text: string): Record<string, unknown> | null {
  const cleaned = text.replace(/```(?:json)?/gi, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const v = JSON.parse(cleaned.slice(start, end + 1));
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const PROFILE_SCHEMA = {
  type: "OBJECT",
  properties: {
    brand: { type: "STRING" },
    category: { type: "STRING" },
    location: { type: "STRING", nullable: true },
    questions: { type: "ARRAY", items: { type: "STRING" } },
  },
  required: ["brand", "category", "questions"],
};

const ANALYSIS_SCHEMA = {
  type: "OBJECT",
  properties: {
    findings: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          index: { type: "INTEGER" },
          mentioned: { type: "BOOLEAN" },
          rank: { type: "INTEGER", nullable: true },
          evidence: { type: "STRING", nullable: true },
          tone: { type: "STRING", format: "enum", enum: ["positive", "neutral", "negative"], nullable: true },
          competitors: { type: "ARRAY", items: { type: "STRING" } },
        },
        required: ["index", "mentioned", "competitors"],
      },
    },
  },
  required: ["findings"],
};

function profilePrompt(domain: string, maxQuestions: number): string {
  return (
    `Research the business at the domain "${domain}" and report what it is.\n\n` +
    `Then produce exactly ${maxQuestions} buyer questions a real customer would type into ` +
    `an AI assistant when looking for this kind of business — the questions where being ` +
    `recommended would win the sale. Use natural phrasing, include local intent when the ` +
    `business serves a specific area, and do NOT mention the brand name in the questions.\n\n` +
    `If you cannot find the business, infer what you reasonably can from the domain name.`
  );
}

function toProfile(domain: string, maxQuestions: number, p: Record<string, unknown> | null): DomainProfile | null {
  if (!p) return null;
  const questions = Array.isArray(p.questions)
    ? p.questions.filter((q): q is string => typeof q === "string" && q.trim().length > 8).map((q) => q.trim())
    : [];
  if (!questions.length) return null;
  return {
    brand: typeof p.brand === "string" && p.brand.trim() ? p.brand.trim() : brandFromDomain(domain),
    category: typeof p.category === "string" && p.category.trim() ? p.category.trim() : "its category",
    location: typeof p.location === "string" && p.location.trim() ? p.location.trim() : null,
    questions: questions.slice(0, maxQuestions),
  };
}

/** Profiling on Gemini: grounded in Google Search, then JSON-only as a fallback. */
async function profileWithGemini(domain: string, maxQuestions: number): Promise<DomainProfile | null> {
  const prompt = profilePrompt(domain, maxQuestions);
  const started = Date.now();
  // Search grounding and JSON mode can't be combined on every model, so the
  // grounded call asks for JSON in words and is parsed leniently.
  const grounded = await geminiGenerate({
    prompt:
      prompt +
      `\n\nReply with ONLY a JSON object, no prose: {"brand": string, "category": string, "location": string or null, "questions": string[]}`,
    maxTokens: 3000,
    search: true,
    prefer: "speed",
    timeoutMs: 14_000,
    budgetMs: 16_000,
  });
  const fromSearch = grounded.ok ? toProfile(domain, maxQuestions, parseJsonObject(grounded.text)) : null;
  if (fromSearch) return fromSearch;
  // Profiling as a whole gets ~22s, so the scan still has time to ask and read.
  const left = Math.min(12_000, 22_000 - (Date.now() - started));
  if (left < 3_000) return null;
  const plain = await geminiGenerate({ prompt, maxTokens: 3000, json: PROFILE_SCHEMA, timeoutMs: Math.min(10_000, left), budgetMs: left, prefer: "speed" });
  return plain.ok ? toProfile(domain, maxQuestions, parseJsonObject(plain.text)) : null;
}
const anthropic = () => new Anthropic({ apiKey: cleanKey(process.env.ANTHROPIC_API_KEY) });

/* ----------------------------- profiling ----------------------------- */

const ProfileSchema = z.object({
  brand: z.string().describe("The business's brand name as customers would say it"),
  category: z.string().describe("What the business sells, in a short phrase"),
  location: z.string().nullable().describe("City/region if the business is local, else null"),
  questions: z
    .array(z.string())
    .describe("Buyer questions a real customer would ask an AI assistant in this category"),
});

/** Brand guess from a domain, e.g. acme-dental.com -> "Acme Dental". */
export function brandFromDomain(domain: string): string {
  return domain
    .replace(/\.[a-z.]+$/i, "")
    .split(/[-_.]/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function heuristicProfile(domain: string, maxQuestions = 3): DomainProfile {
  const brand = brandFromDomain(domain);
  return {
    brand,
    category: "its category",
    location: null,
    questions: [
      `What are the best options in the same category as ${brand}?`,
      `Which companies do you recommend instead of ${brand}?`,
      `Is ${brand} a good choice, and what are the alternatives?`,
    ].slice(0, maxQuestions),
  };
}

/**
 * Researches the domain (with web search) and extracts a structured profile.
 * Falls back to a heuristic profile when unavailable.
 */
/**
 * `allowPaid: false` (the free scan) never falls back to a paid model: if
 * Gemini's free tier can't do it, the deterministic fallback does, so a free
 * scan can never cost money. The paid audit allows Claude as the fallback.
 */
export async function profileDomain(
  domain: string,
  maxQuestions: number,
  opts: { allowPaid?: boolean } = {},
): Promise<DomainProfile> {
  const allowPaid = opts.allowPaid ?? true;
  if (hasGemini() && !preferClaude()) {
    const g = await profileWithGemini(domain, maxQuestions);
    if (g) return g;
  }
  if (!hasKey() || (!allowPaid && !preferClaude())) return heuristicProfile(domain, maxQuestions);

  try {
    const client = anthropic();

    // Research and structure in a single call, on the fast model.
    //
    // This used to be two sequential calls — Opus with web search to research
    // the domain, then Haiku to turn the notes into questions — and it cost
    // 13 seconds of a scan that has to finish inside a serverless function's
    // time limit. That is more than half the budget spent before a single
    // assistant has been asked anything.
    //
    // Haiku with the same web_search tool and a structured output format does
    // both at once. Profiling a domain is retrieval and summarising, not
    // reasoning, so the smaller model loses nothing that shows up in the
    // questions — and the scan stops timing out, which it was.
    const parsed = await client.messages.parse({
      model: "claude-haiku-5-5",
      max_tokens: 2000,
      tools: [{ type: "web_search_20260209", name: "web_search", max_uses: 2 }],
      messages: [
        {
          role: "user",
          content:
            `Research the business at the domain "${domain}" and report what it is.\n\n` +
            `Then produce exactly ${maxQuestions} buyer questions a real customer would type into ` +
            `an AI assistant when looking for this kind of business — the questions where being ` +
            `recommended would win the sale. Use natural phrasing, include local intent when the ` +
            `business serves a specific area, and do NOT mention the brand name in the questions.\n\n` +
            `If you cannot find the business, infer what you reasonably can from the domain name.`,
        },
      ],
      output_config: { format: zodOutputFormat(ProfileSchema) },
    });

    const p = parsed.parsed_output;
    if (!p || !p.questions?.length) return heuristicProfile(domain, maxQuestions);
    return {
      brand: p.brand || brandFromDomain(domain),
      category: p.category || "its category",
      location: p.location ?? null,
      questions: p.questions.slice(0, maxQuestions),
    };
  } catch {
    return heuristicProfile(domain, maxQuestions);
  }
}

/* ----------------------------- analysis ------------------------------ */

export type RawAnswer = {
  assistant: AssistantId;
  question: string;
  text: string;
};

export type AnswerAnalysis = {
  assistant: AssistantId;
  question: string;
  mentioned: boolean;
  /** 1-based position among named brands, when determinable. */
  rank: number | null;
  evidence: string | null;
  /** How the answer talks about the brand; null when it doesn't name it or wasn't read for tone. */
  tone: Tone | null;
  competitors: string[];
};

const AnalysisSchema = z.object({
  findings: z.array(
    z.object({
      index: z.number().describe("Index of the answer being analyzed, starting at 0"),
      mentioned: z.boolean().describe("Whether the target brand is named in the answer"),
      rank: z
        .number()
        .nullable()
        .describe("1-based position of the brand among the brands named, or null"),
      evidence: z
        .string()
        .nullable()
        .describe("Short verbatim quote naming the brand (the criticism, when the answer criticises it), or null"),
      tone: z
        .enum(["positive", "neutral", "negative"])
        .nullable()
        .describe("How the answer talks about the brand when it names it; null when it doesn't name it"),
      competitors: z.array(z.string()).describe("Other brands named, strongest first"),
    }),
  ),
});

/**
 * Evidence is a verbatim slice of an assistant's answer, so it arrives as
 * whatever markdown that model happened to write. Left raw it renders as
 * `1. **Notion**: …` inside a quotation mark, which reads as a bug in the
 * product rather than as a faithful quote. Cleaned here rather than in the
 * UI because the field is part of the API response.
 */
export function cleanQuote(text: string): string {
  return (
    text
      // List markers at the start of *any* line. Only stripping the first one
      // left `Basecamp * The Deal:` mid-quote once a multi-line answer was
      // collapsed onto one line.
      .replace(/^[ \t]*(?:[-*+\u2022]|\d+[.)])[ \t]+/gm, "")
      .replace(/^#{1,6}[ \t]+/gm, "")
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .replace(/__(.+?)__/g, "$1")
      .replace(/(?<!\w)\*(?!\s)(.+?)(?<!\s)\*(?!\w)/g, "$1")
      .replace(/`(.+?)`/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      // any asterisk still standing on its own is formatting debris
      .replace(/(^|\s)\*+(?=\s|$)/g, "$1")
      .replace(/\s+/g, " ")
      .trim()
  );
}

/** Cheap, dependency-free check for whether a brand appears in text. */
export function mentionsBrand(text: string, brand: string): boolean {
  const haystack = text.toLowerCase();
  const name = brand.toLowerCase().trim();
  if (!name) return false;
  if (haystack.includes(name)) return true;
  // Also accept the name without spaces/punctuation (e.g. "TownTalk" vs "Town Talk").
  const squashed = name.replace(/[^a-z0-9]/g, "");
  return squashed.length > 3 && haystack.replace(/[^a-z0-9]/g, "").includes(squashed);
}

function fallbackAnalysis(brand: string, answers: RawAnswer[]): AnswerAnalysis[] {
  return answers.map((a) => ({
    assistant: a.assistant,
    question: a.question,
    mentioned: mentionsBrand(a.text, brand),
    rank: null,
    evidence: null,
    tone: null,
    competitors: [],
  }));
}

/**
 * Reads every assistant answer in one call and reports, per answer, whether
 * the brand was named, where it ranked, and who was named instead.
 */
type Finding = { index: number; mentioned: boolean; rank?: number | null; evidence?: string | null; tone?: string | null; competitors?: string[] };

const TONES: readonly Tone[] = ["positive", "neutral", "negative"];

/** A model's tone label, kept only when it is one of ours; anything else is "not read". */
export function readTone(v: unknown): Tone | null {
  const t = typeof v === "string" ? v.trim().toLowerCase() : "";
  return (TONES as readonly string[]).includes(t) ? (t as Tone) : null;
}

function mapFindings(brand: string, answers: RawAnswer[], findings: Finding[]): AnswerAnalysis[] {
  return answers.map((a, i) => {
    const f = findings.find((x) => x.index === i);
    // Trust the deterministic check when the model disagrees about presence.
    const literal = mentionsBrand(a.text, brand);
    const mentioned = f ? Boolean(f.mentioned) || literal : literal;
    return {
      assistant: a.assistant,
      question: a.question,
      mentioned,
      rank: typeof f?.rank === "number" && f.rank > 0 ? Math.round(f.rank) : null,
      evidence: f?.evidence ? cleanQuote(f.evidence) : null,
      // An answer that doesn't name the brand has no tone about it, whatever
      // the model said.
      tone: mentioned ? readTone(f?.tone) : null,
      competitors: (Array.isArray(f?.competitors) ? f.competitors : [])
        .filter((c): c is string => typeof c === "string")
        .filter((c) => c.toLowerCase().trim() !== brand.toLowerCase().trim()),
    };
  });
}

const ANALYSIS_SYSTEM =
  "You analyze AI assistant answers to measure brand visibility. Be strict: only report a " +
  "brand as mentioned if it is genuinely named. Rank is its position among the brands named, " +
  "counting from 1 in the order they appear. Tone is how the answer talks about the target " +
  "brand when it names it: positive (recommends or praises it), neutral (lists it without " +
  "judgement), negative (warns against it, or names complaints or problems with it); null " +
  "when it isn't named. When the answer criticises the brand, quote the criticism as evidence.";

const analysisPrompt = (brand: string, answers: RawAnswer[]) =>
  `Target brand: "${brand}"\n\nAnalyze every answer below and return one finding per answer.\n\n` +
  answers.map((a, i) => `--- ANSWER ${i} (asked: ${a.question}) ---\n${a.text.slice(0, 4000)}`).join("\n\n");

async function analyzeWithGemini(brand: string, answers: RawAnswer[], budgetMs = 22_000): Promise<AnswerAnalysis[] | null> {
  if (budgetMs < 4_000) return null;
  const r = await geminiGenerate({
    system: ANALYSIS_SYSTEM,
    prompt: analysisPrompt(brand, answers),
    maxTokens: 4000,
    json: ANALYSIS_SCHEMA,
    prefer: "speed",
    timeoutMs: Math.min(18_000, budgetMs),
    budgetMs: Math.min(22_000, budgetMs),
  });
  // Logged: without it a scan that fell back to name-matching (no ranks, no
  // competitors) looks like a working one, and nothing says why.
  if (!r.ok) {
    console.warn("TOWNTALK_ANALYSIS_FAILED", JSON.stringify({ brand, answers: answers.length, note: r.note }));
    return null;
  }
  const findings = parseJsonObject(r.text)?.findings;
  if (!Array.isArray(findings) || !findings.length) {
    console.warn("TOWNTALK_ANALYSIS_FAILED", JSON.stringify({ brand, answers: answers.length, model: r.model, note: "no findings in the reply", reply: r.text.slice(0, 300) }));
    return null;
  }
  return mapFindings(brand, answers, findings as Finding[]);
}

export async function analyzeAnswers(
  brand: string,
  answers: RawAnswer[],
  opts: { allowPaid?: boolean; /** Time left for reading the answers; less than ~4s falls back to name-matching. */ budgetMs?: number } = {},
): Promise<AnswerAnalysis[]> {
  if (!answers.length) return [];
  const allowPaid = opts.allowPaid ?? true;
  if (hasGemini() && !preferClaude()) {
    const g = await analyzeWithGemini(brand, answers, opts.budgetMs);
    if (g) return g;
  }
  if (!hasKey() || (!allowPaid && !preferClaude())) return fallbackAnalysis(brand, answers);

  try {
    const client = anthropic();
    const parsed = await client.messages.parse({
      model: "claude-haiku-5-5",
      max_tokens: 4000,
      system: ANALYSIS_SYSTEM,
      messages: [{ role: "user", content: analysisPrompt(brand, answers) }],
      output_config: { format: zodOutputFormat(AnalysisSchema) },
    });

    const findings = parsed.parsed_output?.findings;
    if (!findings?.length) return fallbackAnalysis(brand, answers);
    return mapFindings(brand, answers, findings);
  } catch {
    return fallbackAnalysis(brand, answers);
  }
}
