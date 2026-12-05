import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { AssistantId, DomainProfile } from "./types";
import { cleanKey } from "./providers";

/**
 * The reasoning steps of a scan: working out what a business actually is,
 * and reading assistants' answers to see whether it got named.
 *
 * Both degrade gracefully — without an Anthropic key they fall back to
 * deterministic logic rather than failing or inventing results.
 */

const hasKey = () => Boolean(cleanKey(process.env.ANTHROPIC_API_KEY));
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
export async function profileDomain(domain: string, maxQuestions: number): Promise<DomainProfile> {
  if (!hasKey()) return heuristicProfile(domain, maxQuestions);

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
        .describe("Short quote from the answer naming the brand, or null"),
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
  // Also accept the name without spaces/punctuation (e.g. "SeenVia" vs "Seen Via").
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
    competitors: [],
  }));
}

/**
 * Reads every assistant answer in one call and reports, per answer, whether
 * the brand was named, where it ranked, and who was named instead.
 */
export async function analyzeAnswers(
  brand: string,
  answers: RawAnswer[],
): Promise<AnswerAnalysis[]> {
  if (!answers.length) return [];
  if (!hasKey()) return fallbackAnalysis(brand, answers);

  try {
    const client = anthropic();
    const payload = answers
      .map((a, i) => `--- ANSWER ${i} (asked: ${a.question}) ---\n${a.text.slice(0, 4000)}`)
      .join("\n\n");

    const parsed = await client.messages.parse({
      model: "claude-haiku-5-5",
      max_tokens: 4000,
      system:
        "You analyze AI assistant answers to measure brand visibility. Be strict: only report a " +
        "brand as mentioned if it is genuinely named. Rank is its position among the brands named, " +
        "counting from 1 in the order they appear.",
      messages: [
        {
          role: "user",
          content: `Target brand: "${brand}"\n\nAnalyze every answer below and return one finding per answer.\n\n${payload}`,
        },
      ],
      output_config: { format: zodOutputFormat(AnalysisSchema) },
    });

    const findings = parsed.parsed_output?.findings;
    if (!findings?.length) return fallbackAnalysis(brand, answers);

    return answers.map((a, i) => {
      const f = findings.find((x) => x.index === i);
      // Trust the deterministic check when the model disagrees about presence.
      const literal = mentionsBrand(a.text, brand);
      return {
        assistant: a.assistant,
        question: a.question,
        mentioned: f ? f.mentioned || literal : literal,
        rank: f?.rank ?? null,
        evidence: f?.evidence ? cleanQuote(f.evidence) : null,
        competitors: (f?.competitors ?? []).filter(
          (c) => c.toLowerCase().trim() !== brand.toLowerCase().trim(),
        ),
      };
    });
  } catch {
    return fallbackAnalysis(brand, answers);
  }
}
