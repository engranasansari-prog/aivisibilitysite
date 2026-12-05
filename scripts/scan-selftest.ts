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

import { dedupeNames, foldResults, scoreFrom, gradeFor, normalizeDomain } from "@/lib/scan/engine";
import { cleanQuote, type AnswerAnalysis } from "@/lib/scan/reason";
import { verdictFor } from "@/lib/scan/verdict";
import { webhookBody } from "@/lib/leads";
import { signReport, signToken, verifyReport, verifyToken } from "@/lib/scan/sign";
import { fixesFor } from "@/lib/scan/fixes";
import { auditEmail, leadEmail, orderConfirmationEmail, reportEmail } from "@/lib/emails";
import type { AuditReport } from "@/lib/scan/audit";
import { PROVIDERS, cleanKey, freeScanIds, redact } from "@/lib/scan/providers";
import { parseJsonObject } from "@/lib/scan/reason";
import { resultLabel } from "@/lib/scan/verdict";
import { mailMode } from "@/lib/mail-config";
import type { AssistantId, AssistantResult, ScanReport } from "@/lib/scan/types";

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
  check("exactly the four tracked assistants are reported", r.map((x) => x.id).sort(), ["chatgpt", "claude", "gemini", "grok"]);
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
    res({ id: "gemini", status: "unavailable" }),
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

console.log("\nreport signing (what stops /api/leads being an open mail relay)");
process.env.REPORT_SIGNING_SECRET = "selftest-secret";
const row = (id: AssistantId, name: string, over: Partial<AssistantResult> = {}): AssistantResult => ({
  id, name, status: "absent", rank: null, hitRate: 0, evidence: null, competitors: [], note: null, ...over,
});
const sample: ScanReport = {
  domain: "acme.com",
  brand: "Acme",
  category: "project management software",
  questions: ["What is the best project management tool for small teams?", "Which PM tools do agencies use?"],
  results: [
    row("chatgpt", "ChatGPT", { status: "cited", rank: 2, hitRate: 0.5, evidence: "Acme <script>alert(1)</script> is solid", competitors: ["Asana"] }),
    row("gemini", "Google Gemini", { competitors: ["Asana", "Monday.com"] }),
    row("claude", "Claude", { status: "cited", rank: 1, hitRate: 1 }),
    row("grok", "Grok", { status: "unavailable", note: "Didn't respond this time — not counted in your score", attempted: true }),
  ],
  score: 48, grade: "Emerging", mentionCount: 2, checkedCount: 3, totalAssistants: 4,
  competitorsAhead: 2, topCompetitors: ["Asana", "Monday.com"], mode: "live",
  generatedAt: new Date().toISOString(), cached: false,
};
const sig = signReport(sample);
check("a report this server made verifies", verifyReport(sample, sig), true);
check("…after a trip through the browser as JSON", verifyReport(JSON.parse(JSON.stringify({ ...sample, sig })), sig), true);
check("an edited score does not", verifyReport({ ...sample, score: 99 }, sig), false);
check("an edited quote does not", verifyReport({ ...sample, results: [{ ...sample.results[0], evidence: "Buy crypto at evil.example" }, ...sample.results.slice(1)] }, sig), false);
check("no signature does not", verifyReport(sample, undefined), false);
check("a forged signature does not", verifyReport(sample, "A".repeat(43)), false);
const stale = { ...sample, generatedAt: new Date(Date.now() - 4 * 86_400_000).toISOString() };
check("a report older than three days does not", verifyReport(stale, signReport(stale)), false);
check("arbitrary JSON does not", verifyReport({ hello: "world" }, sig), false);

console.log("\nwhat to fix first");
const fixes = fixesFor(sample);
check("three fixes", fixes.length, 3);
check("the absent assistant comes first", fixes[0].title, "Get into Google Gemini’s answers");
check("then the assistant ranking them lower", fixes[1].title, "Move up from #2 in ChatGPT");
check("…naming a rival that assistant actually gave", fixes[1].body.includes("behind names like Asana"), true);
const strong = { ...sample, results: sample.results.map((r) => r.status === "unavailable" ? r : { ...r, status: "cited" as const, rank: 1, hitRate: 1 }) };
check("a brand that is already the answer is told to hold it", fixesFor(strong)[0].title, "Hold the position");
check("never more than three, never none", [fixesFor(strong).length > 0, fixesFor(strong).length <= 3], [true, true]);
const unrankedOnly = { ...sample, results: sample.results.map((r) => r.status === "unavailable" ? r : { ...r, status: "mentioned" as const, rank: null, hitRate: 1 }) };
check("named but unranked is not told it's 'the answer'", fixesFor(unrankedOnly)[0].title, "Become the first name, not one of several");
check("…nor told it's 'not yet first'", verdictFor({ mentionCount: 3, checkedCount: 3, results: unrankedOnly.results }), "Every assistant names you — the next step is being the first name, not one of several.");
check("a strong result still gets three things to do", fixesFor(strong).length, 3);

console.log("\nemails");
const mail = reportEmail(sample, "visitor@example.com");
check("subject carries domain and score", mail.subject, "Your AI visibility report: acme.com scored 48/100");
check("model output is escaped, never injected", [mail.html.includes("<script>"), mail.html.includes("&lt;script&gt;")], [false, true]);
check("the fixes are in it", fixes.every((f) => mail.text.includes(f.title)), true);
check("every assistant is in it", ["ChatGPT", "Google Gemini", "Claude", "Grok"].every((n) => mail.html.includes(n)), true);
check("a failed assistant says so rather than 'not mentioned'", mail.text.includes("- Grok: No response"), true);
const owner = leadEmail(
  { kind: "scan_report", email: "visitor@example.com", name: "", company: "acme.com", message: "", at: new Date().toISOString() },
  "owner@example.com",
  { report: sample, visitorEmailed: true },
);
check("the owner can reply straight to the lead", owner.replyTo, "visitor@example.com");
check("a report lead is flagged hot", owner.subject.startsWith("🔥 Report unlocked: acme.com scored 48/100"), true);
const contact = leadEmail(
  { kind: "contact", email: "a@b.co", name: "Sam <b>", company: "", message: "Hi\nthere", at: new Date().toISOString() },
  "owner@example.com",
);
check("a contact lead escapes the visitor's name", contact.html.includes("Sam &lt;b&gt;"), true);

console.log("\nmail configuration");
const envKeys = ["GMAIL_USER", "GMAIL_APP_PASSWORD", "SMTP_HOST", "SMTP_USER", "SMTP_PASS"];
const saved = Object.fromEntries(envKeys.map((k) => [k, process.env[k]]));
for (const k of envKeys) delete process.env[k];
check("nothing set → off", mailMode(), "off");
process.env.GMAIL_USER = "someone";
check("an address alone is not enough", mailMode(), "off");
process.env.GMAIL_APP_PASSWORD = "abcd efgh ijkl mnop";
check("address + app password → gmail", mailMode(), "gmail");
for (const k of envKeys) delete process.env[k];
Object.assign(process.env, { SMTP_HOST: "smtp.example.com", SMTP_USER: "u", SMTP_PASS: "p" });
check("host + user + pass → smtp", mailMode(), "smtp");
for (const k of envKeys) {
  if (saved[k] === undefined) delete process.env[k];
  else process.env[k] = saved[k];
}


console.log("\nowner links (the one-click audit button)");
const tok = signToken("audit-run", { d: "acme.com", e: "buyer@example.com", c: ["Rival"] }, 60_000);
check("a token this server made opens", verifyToken<{ d: string }>("audit-run", tok)?.d, "acme.com");
check("a token for another purpose does not", verifyToken("something-else", tok), null);
const [tb, tm] = String(tok).split(".");
const forged = Buffer.from(JSON.stringify({ d: "victim.com", e: "x@y.z", exp: Date.now() + 1e9 })).toString("base64url");
check("an edited payload does not", verifyToken("audit-run", `${forged}.${tm}`), null);
check("garbage does not", verifyToken("audit-run", "forged.token"), null);
check("an expired token does not", verifyToken("audit-run", signToken("audit-run", { d: "a.com" }, -1)), null);
check("the original still parses after the forgery attempt", Boolean(verifyToken("audit-run", `${tb}.${tm}`)), true);

console.log("\nthe paid audit email");
const audit: AuditReport = {
  ...sample,
  kind: "audit",
  grid: sample.questions.map(() => [
    { named: true, rank: 2 },
    { named: false, rank: null },
    { named: true, rank: 1 },
    null,
  ]),
  shareOfVoice: [
    { name: "Asana", answers: 4, share: 4 / 6, self: false },
    { name: "Acme", answers: 4, share: 4 / 6, self: true },
    { name: "Rival <img src=x>", answers: 1, share: 1 / 6, self: false },
  ],
  answersRead: 6,
  quotes: [{ assistant: "Claude", question: sample.questions[0], text: "Acme is the pick." }],
  watched: ["Rival <img src=x>"],
};
const am = auditEmail(audit, "buyer@example.com");
check("audit subject", am.subject, "Your AI Visibility Audit: acme.com scored 48/100");
check("counts named answers from the grid", am.html.includes("<strong>4 of 6</strong>"), true);
check("rank cells render as #n", am.html.includes(">#2<") && am.html.includes(">#1<"), true);
check("an unanswered cell says n/a", am.html.includes(">n/a<"), true);
check("competitor names are escaped", [am.html.includes("<img src=x>"), am.html.includes("&lt;img src=x&gt;")], [false, true]);
check("the fix plan goes deeper than the free scan", fixesFor(audit, 5).length > fixesFor(audit).length, true);
const order = leadEmail(
  { kind: "order", email: "buyer@example.com", name: "", company: "acme.com", message: "", at: new Date().toISOString() },
  "owner@example.com",
  { runUrl: "https://example.test/api/audit?t=abc", offer: "AI Visibility Audit ($199)" },
);
check("an order is flagged as money", order.subject.startsWith("💰 New order: AI Visibility Audit ($199) for acme.com"), true);
check("the order email carries the run button", order.html.includes("https://example.test/api/audit?t=abc"), true);
check("the confirmation names the domain", orderConfirmationEmail("buyer@example.com", "acme.com", "audit").subject.includes("acme.com"), true);


console.log("\nChatGPT and Grok: keys, timeouts, credit and retired models (fetch is simulated)");
check("a pasted key loses quotes, spaces and newlines", cleanKey(' "sk-test-123" \n'), "sk-test-123");
check("…and a pasted 'Bearer ' prefix", cleanKey("Bearer xai-abc123"), "xai-abc123");
const FAKE_PROJECT_KEY = ["sk", "proj", "****abcd"].join("-"); // not a key: asterisks, as OpenAI prints them
check("keys are redacted from error text", redact(`Incorrect API key provided: ${FAKE_PROJECT_KEY}.`).includes("****"), false);

const realFetch = globalThis.fetch;
type Call = { url: string; model?: string; auth?: string; body?: Record<string, unknown> };
let calls: Call[] = [];
const reply = (status: number, body: unknown) =>
  new Response(typeof body === "string" ? body : JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const answer = (text: string) => reply(200, { choices: [{ message: { content: text } }] });
function mockFetch(handler: (c: Call) => Response | Promise<Response>) {
  calls = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : undefined;
    const c: Call = {
      url: String(input),
      model: body?.model as string | undefined,
      auth: new Headers(init?.headers).get("authorization") ?? undefined,
      body,
    };
    calls.push(c);
    return handler(c);
  }) as typeof fetch;
}
const timeout = () => {
  const e = new Error("The operation was aborted due to timeout");
  e.name = "TimeoutError";
  throw e;
};
const chatgptP = PROVIDERS.find((p) => p.id === "chatgpt")!;
const grokP = PROVIDERS.find((p) => p.id === "grok")!;
const savedKeys = { o: process.env.OPENAI_API_KEY, x: process.env.XAI_API_KEY, om: process.env.OPENAI_MODEL, xm: process.env.XAI_MODEL };
delete process.env.OPENAI_MODEL;
delete process.env.XAI_MODEL;
process.env.OPENAI_API_KEY = ' "sk-test" \n';
process.env.XAI_API_KEY = "Bearer xai-test";

mockFetch((c) => (c.model === "gpt-4.1-mini" ? timeout() : answer("Asana and Your Brand.")));
let r = await chatgptP.ask("best pm tool?");
check("a slow first model no longer ends the chain — the next one answers", [r.ok, r.ok ? r.model : null], [true, "gpt-4o-mini"]);
check("the key is sent cleaned", calls[0].auth, "Bearer sk-test");
check("OpenAI gets max_completion_tokens, not max_tokens", [calls[0].body?.max_completion_tokens != null, "max_tokens" in (calls[0].body ?? {})], [true, false]);

mockFetch(() => reply(429, { error: { code: "insufficient_quota", message: "You exceeded your current quota, please check your plan and billing details." } }));
r = await chatgptP.ask("best pm tool?");
check("no credit stops at once — retrying other models can't help", calls.length, 1);
check("…and says what to do about it", !r.ok && Boolean(r.hint?.includes("no credit")), true);

mockFetch(() => reply(401, { error: { message: `Incorrect API key provided: ${FAKE_PROJECT_KEY}` } }));
r = await chatgptP.ask("best pm tool?");
check("a rejected key says so", !r.ok && Boolean(r.hint?.includes("rejected the API key")), true);
check("the error text never carries the key", !r.ok && !r.note.includes("****abcd"), true);

mockFetch((c) => {
  if (c.url.endsWith("/models")) return reply(200, { data: [{ id: "gpt-9-audio" }, { id: "dall-e-9" }, { id: "gpt-9-mini" }, { id: "gpt-9-pro" }] });
  if (c.model === "gpt-9-mini") return answer("Your Brand is a strong pick.");
  return reply(404, { error: { code: "model_not_found", message: "The model does not exist" } });
});
r = await chatgptP.ask("best pm tool?");
check("when every named model is retired, the account's own list is used", [r.ok, r.ok ? r.model : null], [true, "gpt-9-mini"]);

mockFetch((c) =>
  c.model === "grok-4-fast-non-reasoning"
    ? reply(400, { error: "Model not found: grok-4-fast-non-reasoning" })
    : answer("Try Your Brand."),
);
r = await grokP.ask("best pm tool?");
check("Grok falls through a missing model to the next", [r.ok, r.ok ? r.model : null], [true, "grok-3-mini"]);
check("…sending the cleaned key", calls[0].auth, "Bearer xai-test");
check("…and asks the mini model to keep its reasoning short", calls[1].body?.reasoning_effort, "low");

mockFetch(() => reply(400, { code: "invalid-argument", error: "Incorrect API key provided. You can obtain an API key from https://console.x.ai." }));
r = await grokP.ask("best pm tool?");
check("xAI's 400 for a wrong key stops at once", calls.length, 1);
check("…and says where to make a new key", !r.ok && Boolean(r.hint?.includes("console.x.ai → API Keys")), true);

globalThis.fetch = realFetch;
for (const [k, v] of [["OPENAI_API_KEY", savedKeys.o], ["XAI_API_KEY", savedKeys.x], ["OPENAI_MODEL", savedKeys.om], ["XAI_MODEL", savedKeys.xm]] as const) {
  if (v === undefined) delete process.env[k];
  else process.env[k] = v;
}


console.log("\nthe free scan costs nothing: free-tier assistants only");
const savedFree = process.env.SCAN_FREE_ASSISTANTS;
delete process.env.SCAN_FREE_ASSISTANTS;
check("by default the free scan asks Gemini only", freeScanIds(), ["gemini"]);
process.env.SCAN_FREE_ASSISTANTS = "gemini, chatgpt,claude,grok";
check("…and all four can be switched back on", freeScanIds(), ["chatgpt", "gemini", "claude", "grok"]);
if (savedFree === undefined) delete process.env.SCAN_FREE_ASSISTANTS;
else process.env.SCAN_FREE_ASSISTANTS = savedFree;
const freeFold = foldResults(
  [{ id: "gemini" }],
  [{ assistant: "gemini", question: "q1", result: { ok: true, text: "Acme is great" } }],
  [analysis("gemini", "q1", { mentioned: true, rank: 1 })],
  { freeScan: true },
);
check("assistants the free scan skipped are marked for the audit", freeFold.filter((r) => r.inAudit).map((r) => r.id), ["chatgpt", "claude", "grok"]);
check("…labelled 'In full audit', never as a miss", resultLabel(freeFold.find((r) => r.id === "claude")!).text, "In full audit");
check("…and left out of the score", scoreFrom(freeFold), scoreFrom(freeFold.filter((r) => !r.inAudit)));
check("Gemini's own result still counts", freeFold.find((r) => r.id === "gemini")?.status, "cited");

check("one competitor named two ways is listed once", dedupeNames(["Intelligentsia", "Counter Culture", "Intelligentsia Coffee", "intelligentsia"]), ["Intelligentsia Coffee", "Counter Culture"]);
check("…but different businesses stay apart", dedupeNames(["Apple", "Applebee's", "Asana", "Asana Rebel"]), ["Apple", "Applebee's", "Asana", "Asana Rebel"]);

console.log("\nreading a model's JSON");
check("plain JSON", parseJsonObject('{"brand":"Acme","questions":["a"]}')?.brand, "Acme");
check("inside a code fence", parseJsonObject('```json\n{"brand":"Acme"}\n```')?.brand, "Acme");
check("with prose around it", parseJsonObject('Here you go: {"brand":"Acme"} Hope that helps!')?.brand, "Acme");
check("garbage is null, not a crash", parseJsonObject("no json here"), null);

console.log(failures ? `\n${failures} FAILED\n` : "\nall passed\n");
process.exit(failures ? 1 : 0);
