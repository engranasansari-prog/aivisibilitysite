import { geminiGenerate, type Provider } from "./providers";
import { cleanQuote, parseJsonObject } from "./reason";
import { fetchSiteText } from "./web";

/**
 * The truth check: what does each assistant say about this business, and
 * does it match the business's own website?
 *
 * The assistants are asked from their own knowledge (no web search) — that is
 * what a model "believes" about you, and where stale or wrong facts live.
 * The comparison runs on Gemini's free tier. Verdicts are "matches",
 * "conflicts" (the site says something else) or "not_on_site" — never a
 * claim that the site is wrong; the owner decides.
 */

export type TruthClaim = { claim: string; verdict: "matches" | "conflicts" | "not_on_site"; siteSays: string | null };
export type TruthResult = { assistant: string; summary: string; claims: TruthClaim[] };
export type TruthCheck = { siteRead: boolean; results: TruthResult[] };

const DESCRIBE_SYSTEM =
  "You are a helpful assistant answering from your own knowledge. Be specific and factual; " +
  "say 'not sure' instead of guessing.";

const describePrompt = (brand: string, domain: string) =>
  `What do you know about the business ${brand} (${domain})? Answer in 4 to 6 short bullet points: ` +
  `what it sells or does, who it is for, where it is based, prices, opening hours or how to contact it, ` +
  `and anything notable. Say "not sure" for anything you don't know. Do not invent details.`;

const SCHEMA = {
  type: "OBJECT",
  properties: {
    results: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          assistant: { type: "STRING" },
          summary: { type: "STRING" },
          claims: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                claim: { type: "STRING" },
                verdict: { type: "STRING", enum: ["matches", "conflicts", "not_on_site"] },
                siteSays: { type: "STRING", nullable: true },
              },
              required: ["claim", "verdict"],
            },
          },
        },
        required: ["assistant", "summary", "claims"],
      },
    },
  },
  required: ["results"],
};

export async function describeWith(
  providers: Provider[],
  brand: string,
  domain: string,
): Promise<{ assistant: string; text: string }[]> {
  const answers = await Promise.all(
    providers.map(async (p) => {
      const r = await p.ask(describePrompt(brand, domain), { system: DESCRIBE_SYSTEM, search: false });
      return r.ok ? { assistant: p.name, text: r.text.slice(0, 2500) } : null;
    }),
  );
  return answers.filter((a): a is { assistant: string; text: string } => a !== null);
}

function cleanResults(raw: unknown, names: string[]): TruthResult[] {
  if (!Array.isArray(raw)) return [];
  const verdicts = new Set(["matches", "conflicts", "not_on_site"]);
  return (raw as Record<string, unknown>[])
    .map((r) => ({
      assistant: String(r.assistant ?? ""),
      summary: String(r.summary ?? "").trim(),
      claims: (Array.isArray(r.claims) ? (r.claims as Record<string, unknown>[]) : [])
        .filter((c) => typeof c.claim === "string" && verdicts.has(String(c.verdict)))
        .slice(0, 6)
        .map((c) => ({
          claim: String(c.claim).trim(),
          verdict: c.verdict as TruthClaim["verdict"],
          siteSays: typeof c.siteSays === "string" && c.siteSays.trim() ? c.siteSays.trim() : null,
        })),
    }))
    .filter((r) => names.includes(r.assistant) && r.summary);
}

/** Compare what the assistants said with the website text. */
export async function compareWithSite(
  siteText: string | null,
  descriptions: { assistant: string; text: string }[],
): Promise<TruthResult[]> {
  if (!descriptions.length) return [];
  const prompt =
    (siteText
      ? `THE BUSINESS'S OWN WEBSITE (text):\n${siteText}\n\n`
      : `The business's website could not be read, so mark every claim "not_on_site".\n\n`) +
    descriptions.map((d) => `WHAT ${d.assistant.toUpperCase()} SAID:\n${d.text}`).join("\n\n") +
    `\n\nFor each assistant above (use its name exactly: ${descriptions.map((d) => d.assistant).join(", ")}): ` +
    `write a one-sentence summary of how it describes the business, then list up to 6 specific factual ` +
    `claims it made (offering, location, prices, hours, contact, ownership, history). For each claim give a ` +
    `verdict: "matches" if the website supports it, "conflicts" if the website says something different ` +
    `(put what the website says in siteSays), or "not_on_site" if the website doesn't cover it. Skip vague ` +
    `praise. If an assistant said it doesn't know the business, give it no claims and say so in the summary.`;
  const r = await geminiGenerate({ prompt, maxTokens: 3500, json: SCHEMA, prefer: "speed", timeoutMs: 18_000, budgetMs: 22_000 });
  if (!r.ok) {
    return descriptions.map((d) => ({ assistant: d.assistant, summary: firstLine(d.text), claims: [] }));
  }
  const cleaned = cleanResults(parseJsonObject(r.text)?.results, descriptions.map((d) => d.assistant));
  return cleaned.length ? cleaned : descriptions.map((d) => ({ assistant: d.assistant, summary: firstLine(d.text), claims: [] }));
}

/** The first real sentence of an answer, without markdown or a "Label:" prefix. */
const firstLine = (t: string) => {
  const line =
    t
      .split("\n")
      .map((l) => cleanQuote(l).replace(/^[^:]{2,40}:\s*/, "").trim())
      .find((l) => l.length > 20) ?? cleanQuote(t);
  return line.split(/(?<=\.)\s/)[0].slice(0, 220);
};

/** The whole check: read the site, ask the assistants, compare. */
export async function truthCheck(providers: Provider[], brand: string, domain: string, site?: Promise<string | null>): Promise<TruthCheck> {
  const [siteText, descriptions] = await Promise.all([site ?? fetchSiteText(domain), describeWith(providers, brand, domain)]);
  return { siteRead: Boolean(siteText), results: await compareWithSite(siteText, descriptions) };
}
