/**
 * Self-test for the live scan path.
 *
 * Until an API key was configured, every scan took the `queued` branch — so
 * the code that turns assistant answers into a score had never executed in
 * production. The first time it ran would have been in front of a real
 * visitor, with real money being spent on the API calls that fed it.
 *
 * These assertions exercise that logic directly with hand-built inputs: no
 * keys, no network, no cost. They are deliberately about the failure modes
 * that would be invisible — a brand that was named reported as absent, or a
 * score of 0 presented as "you are invisible" when nothing was measured.
 *
 * Run: node --experimental-strip-types scripts/scan-selftest.ts
 */

import { foldResults, scoreFrom, gradeFor, normalizeDomain } from "@/lib/scan/engine";
import { cleanQuote, type AnswerAnalysis } from "@/lib/scan/reason";
import { verdictFor } from "@/lib/scan/verdict";
import { webhookBody } from "@/lib/leads";
import type { AssistantId, AssistantResult } from "@/lib/scan/types";

let failures = 0;
function check(name: string, got: unknown, want: unknown) {
  const g = JSON.stringify(got);
  const w = JSON.stringify(want);
  const ok = g === w;
  if (!ok) failures++;
  console.log(`${ok ? "  ok  " : "FAIL  "}${name}${ok ? "" : `\n        got  ${g}\n        want ${w}`}`);
}

const analysis = (
  assistant: AssistantId,
  question: string,
  over: Partial<AnswerAnalysis> = {},
): AnswerAnalysis => ({
  assistant,
  question,
  mentioned: false,
  rank: null,
  evidence: null,
  competitors: [],
  ...over,
});

const ok = (assistant: AssistantId, question: string) => ({
  assistant,
  question,
  result: { ok: true as const, text: "..." },
});

console.log("\ndomain normalisation");
check("strips scheme, www and path", normalizeDomain("https://www.Acme-Dental.com/book"), "acme-dental.com");
check("rejects a bare word", normalizeDomain("acme"), null);
check("rejects an empty string", normalizeDomain(""), null);
check("rejects a non-string", normalizeDomain(42), null);

console.log("\nfolding answers into per-assistant results");
{
  const providers = [{ id: "claude" }, { id: "chatgpt" }];
  const asked = [ok("claude", "q1"), ok("claude", "q2"), ok("chatgpt", "q1")];
  const analyses = [
    analysis("claude", "q1", { mentioned: true, rank: 2, evidence: "…Acme…", competitors: ["Rival"] }),
    analysis("claude", "q2", { mentioned: false, competitors: ["Rival", "Other"] }),
    analysis("chatgpt", "q1", { mentioned: false, competitors: ["Rival"] }),
  ];
  const r = foldResults(providers, asked, analyses);
  const by = (id: string) => r.find((x) => x.id === id)!;

  check("a named brand is cited, not absent", by("claude").status, "cited");
  check("hit rate is per question, not per assistant", by("claude").hitRate, 0.5);
  check("best rank wins", by("claude").rank, 2);
  check("evidence is carried through", by("claude").evidence, "…Acme…");
  check("competitors are deduped", by("claude").competitors, ["Rival", "Other"]);
  check("an assistant that never named it is absent", by("chatgpt").status, "absent");
  check("an unconfigured assistant is unavailable", by("gemini").status, "unavailable");
  check("unavailable carries a reason", typeof by("gemini").note, "string");
  check("Copilot is always unavailable", by("copilot").status, "unavailable");
}

console.log("\nmentioned vs cited");
{
  const providers = [{ id: "claude" }];
  const r = foldResults(providers, [ok("claude", "q1")], [
    analysis("claude", "q1", { mentioned: true, rank: null }),
  ]);
  check("named but unplaceable is 'mentioned'", r.find((x) => x.id === "claude")!.status, "mentioned");
}

console.log("\na provider that answered nothing");
{
  const providers = [{ id: "claude" }];
  const asked = [
    { assistant: "claude" as AssistantId, question: "q1", result: { ok: false as const, note: "rate limited" } },
  ];
  const r = foldResults(providers, asked, []);
  const c = r.find((x) => x.id === "claude")!;
  check("is unavailable, not absent", c.status, "unavailable");
  // The visitor is told what it means for their result; the raw reason
  // ("rate limited") goes to the server log, not the page.
  check("and says what that means for the score", c.note, "Didn't respond this time — not counted in your score");
}

console.log("\nscoring");
{
  const res = (over: Partial<AssistantResult>): AssistantResult => ({
    id: "claude",
    name: "Claude",
    status: "absent",
    rank: null,
    hitRate: 0,
    evidence: null,
    competitors: [],
    note: null,
    ...over,
  });

  check("nothing measured scores 0", scoreFrom([res({ status: "unavailable" })]), 0);
  check("never exceeds 100", scoreFrom([res({ status: "cited", rank: 1, hitRate: 1 })]) <= 100, true);
  check("never negative", scoreFrom([res({})]) >= 0, true);

  const first = scoreFrom([res({ status: "cited", rank: 1, hitRate: 1 })]);
  const fifth = scoreFrom([res({ status: "cited", rank: 5, hitRate: 1 })]);
  check("rank 1 beats rank 5", first > fifth, true);

  const often = scoreFrom([res({ status: "cited", rank: 2, hitRate: 1 })]);
  const rarely = scoreFrom([res({ status: "cited", rank: 2, hitRate: 0.2 })]);
  check("being named more often scores higher", often > rarely, true);

  // Unavailable assistants must not drag the score down: a brand named by
  // every assistant we could reach is not "half visible" because two others
  // had no key.
  const twoLive = scoreFrom([
    res({ status: "cited", rank: 1, hitRate: 1 }),
    res({ id: "chatgpt", status: "cited", rank: 1, hitRate: 1 }),
  ]);
  const twoLivePlusDead = scoreFrom([
    res({ status: "cited", rank: 1, hitRate: 1 }),
    res({ id: "chatgpt", status: "cited", rank: 1, hitRate: 1 }),
    res({ id: "grok", status: "unavailable" }),
    res({ id: "copilot", status: "unavailable" }),
  ]);
  check("unreachable assistants don't dilute the score", twoLive, twoLivePlusDead);
}

console.log("\nfailed providers are honest about it");
{
  const providers = [{ id: "chatgpt" }];
  const asked = [
    { assistant: "chatgpt" as AssistantId, question: "q1", result: { ok: false as const, note: "ChatGPT request failed: fetch failed" } },
  ];
  const r = foldResults(providers, asked, []).find((x) => x.id === "chatgpt")!;
  check("a provider that failed is marked attempted", r.attempted, true);
  check("its raw transport error is not shown to the visitor", /fetch failed|request failed|API error/.test(r.note ?? ""), false);
  const never = foldResults([], [], []).find((x) => x.id === "chatgpt")!;
  check("an unconfigured provider is not marked attempted", Boolean(never.attempted), false);
}

console.log("\nevidence quotes (real outputs that leaked markdown)");
check("bold + numbered list", cleanQuote("1. **Notion**: The best overall pick."), "Notion: The best overall pick.");
check(
  "a bullet mid-answer, after collapsing lines",
  cleanQuote('**Basecamp**\n*   **The Deal:** Basecamp\'s "Pro Unlimited" plan charges a flat monthly fee'),
  'Basecamp The Deal: Basecamp\'s "Pro Unlimited" plan charges a flat monthly fee',
);
check("italic", cleanQuote("Through its *Worn Wear* program"), "Through its Worn Wear program");
check("a markdown link keeps only its label", cleanQuote("See [Figma](https://figma.com) for teams"), "See Figma for teams");
check("a heading marker", cleanQuote("## Best pick\nLinear"), "Best pick Linear");
check("plain text is left alone", cleanQuote("For most teams, I'd go with Figma."), "For most teams, I'd go with Figma.");
check("an arithmetic star survives", cleanQuote("rated 4*5 by users"), "rated 4*5 by users");

console.log("\nverdict tells the truth");
const R = (rank: number | null, hitRate: number, status = "cited") => ({ status, rank, hitRate });
check(
  "first everywhere, every question",
  verdictFor({ mentionCount: 2, checkedCount: 2, results: [R(1, 1), R(1, 1)] }),
  "You are the answer in your category — the job now is holding it.",
);
// The real case that produced a false sentence: both assistants cite the
// brand at #1, but one only names it in half the questions. Score 83.
check(
  "first when named, but missing from some questions (was: 'not yet first')",
  verdictFor({ mentionCount: 2, checkedCount: 2, results: [R(1, 0.5), R(1, 1)] }),
  "You come first when you are named — but some of your buyers' questions don't name you at all.",
);
check(
  "named but behind someone",
  verdictFor({ mentionCount: 2, checkedCount: 2, results: [R(3, 1), R(1, 1)] }),
  "You are being named, but not yet first.",
);
check(
  "missing from an assistant entirely",
  verdictFor({ mentionCount: 1, checkedCount: 2, results: [R(1, 1), R(null, 0, "absent")] }),
  "There is real upside in the assistants that are missing you.",
);
check(
  "named by nobody",
  verdictFor({ mentionCount: 0, checkedCount: 2, results: [R(null, 0, "absent"), R(null, 0, "absent")] }),
  "Right now you are not in the conversation at all.",
);
check("nothing measured", verdictFor({ mentionCount: 0, checkedCount: 0, results: [] }), "Nothing could be measured this time.");

console.log("\nlead webhooks get the shape their service expects");
{
  const lead = { kind: "scan_request", email: "a@b.co" };
  const slack = webhookBody("https://hooks.slack.com/services/T0/B0/xyz", "🔥 Scan requested: a@b.co", lead);
  check("Slack gets `text`", Object.keys(slack), ["text"]);
  const discord = webhookBody("https://discord.com/api/webhooks/1/abc", "🔥 Scan requested: a@b.co", lead);
  check("Discord gets `content`", Object.keys(discord), ["content"]);
  const legacy = webhookBody("https://discordapp.com/api/webhooks/1/abc", "x", lead);
  check("the old discordapp.com host too", Object.keys(legacy), ["content"]);
  const zap = webhookBody("https://hooks.zapier.com/hooks/catch/1/abc/", "x", lead) as Record<string, unknown>;
  check("anything else gets text, content and the structured lead", Object.keys(zap).sort(), ["content", "lead", "text"]);
  check("a malformed URL still gets a usable body", Object.keys(webhookBody("not a url", "x", lead)).sort(), ["content", "lead", "text"]);
  const long = webhookBody("https://discord.com/api/webhooks/1/a", "x".repeat(5000), lead) as { content: string };
  check("Discord content stays under its 2000-char limit", long.content.length <= 2000, true);
}

console.log("\ngrades");
check("0 is Low", gradeFor(0), "Low");
check("40 is Emerging", gradeFor(40), "Emerging");
check("60 is Moderate", gradeFor(60), "Moderate");
check("90 is Strong", gradeFor(90), "Strong");

console.log(failures ? `\n${failures} FAILED\n` : "\nall passed\n");
process.exit(failures ? 1 : 0);
