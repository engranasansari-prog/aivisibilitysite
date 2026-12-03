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
import type { AnswerAnalysis } from "@/lib/scan/reason";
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
  check("and says why", c.note, "rate limited");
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

console.log("\ngrades");
check("0 is Low", gradeFor(0), "Low");
check("40 is Emerging", gradeFor(40), "Emerging");
check("60 is Moderate", gradeFor(60), "Moderate");
check("90 is Strong", gradeFor(90), "Strong");

console.log(failures ? `\n${failures} FAILED\n` : "\nall passed\n");
process.exit(failures ? 1 : 0);
