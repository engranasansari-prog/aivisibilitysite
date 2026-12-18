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

import { dedupeNames, foldResults, foldTone, scoreFrom, gradeFor, normalizeDomain } from "@/lib/scan/engine";
import { cleanQuote, readTone, type AnswerAnalysis } from "@/lib/scan/reason";
import { toneLabel, verdictFor } from "@/lib/scan/verdict";
import { toneCounts } from "@/lib/scan/audit";
import { MAX_TOKEN, auditViewToken, readAuditView } from "@/lib/scan/audit-link";
import { clean as pdfClean, renderAuditPdf, wrapCode } from "@/lib/pdf/audit-pdf";
import { auditPdfName } from "@/lib/pdf/name";
import { webhookBody } from "@/lib/leads";
import { signReport, signToken, verifyReport, verifyToken } from "@/lib/scan/sign";
import { fixesFor } from "@/lib/scan/fixes";
import { auditEmail, leadEmail, orderConfirmationEmail, reportEmail } from "@/lib/emails";
import type { AuditReport } from "@/lib/scan/audit";
import { PROVIDERS, cleanKey, freeScanIds, geminiSources, redact } from "@/lib/scan/providers";
import { fetchPage, htmlToText } from "@/lib/scan/web";
import { tallySources } from "@/lib/scan/sources";
import { compareWithSite } from "@/lib/scan/truth";
import { finishKit, type KitDraft } from "@/lib/scan/kit";
import { SAMPLE_AUDIT } from "@/lib/sample-audit";
import { extractLinks } from "@/lib/scan/web";
import { parseJsonObject } from "@/lib/scan/reason";
import { resultLabel } from "@/lib/scan/verdict";
import { mailMode } from "@/lib/mail-config";
import type { AssistantId, AssistantResult, ScanReport } from "@/lib/scan/types";
import { auditBuyPath } from "@/lib/order";
import { claimOnce, keep, storeOn } from "@/lib/store";
import { scoreBand } from "@/lib/analytics";
import { runScan } from "@/lib/scan/engine";
import { freeScanAsks, freeScanWho } from "@/lib/scan/engine";
import { RIVALS, compareFaqs, ourCell } from "@/lib/compare";
import { INDUSTRIES, faqsFor } from "@/lib/industries";
import { readFileSync, writeFileSync } from "node:fs";
import { MARK_BUBBLE, MARK_DOT, MARK_STROKE } from "@/lib/brand-mark";
import { TITLE_SUFFIX, searchTitle, titleWidth } from "@/lib/search-title";
import { TOOLS } from "@/lib/tools/catalog";
import { createHmac } from "node:crypto";
import { auditCheckoutParams, formEncode, verifyStripeSignature } from "@/lib/stripe";
import { parseReview, readReviewToken, reviewUrl, testimonialEntry } from "@/lib/review";
import { TESTIMONIALS, averageRating, type Testimonial } from "@/lib/testimonials";
import { AUDIT_PRICE, AUDIT_USD, DFY_PRICE } from "@/lib/prices";
import { OFFERS } from "@/lib/content";
import { allPlans, applyPayment, getPlan, isDue, needsReminder, newPlan, nextMonth, savePlan, shouldLapse, DAY as MON_DAY } from "@/lib/monitor/plans";
import { entryFrom, overtakers, runMonthly } from "@/lib/monitor/run";
import { readAdmin, readView, viewToken } from "@/lib/monitor/links";

/**
 * Real results from the free tools and a real share link, for the browser
 * test (scripts/e2e.mjs) to serve in place of a network it may not have.
 * Written only when SELFTEST_FIXTURES names a file.
 */
const fixtures: Record<string, unknown> = {};
import { parseRobots, verdictFor as robotsVerdict, ruleMatch } from "@/lib/tools/robots";
import { readFacts, nameFrom } from "@/lib/tools/facts";
import { checkSchema } from "@/lib/tools/schema";
import { pickPages } from "@/lib/tools/llms";
import { crawlerCheck, llmsDraft, schemaCheck } from "@/lib/tools/run";
import { readShare, shareToken } from "@/lib/scan/share";
import { signPacked, verifyPacked } from "@/lib/scan/sign";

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
  tone: over.tone ?? null,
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
  sources: [
    { domain: "yelp.com", title: "Yelp", url: "https://yelp.com/x", count: 3, mentionsYou: false, mentions: ["Asana", "Rival <img src=x>"] },
    { domain: "g2.com", title: "G2", url: "https://g2.com/y", count: 1, mentionsYou: true, mentions: [] },
    { domain: "evil.com", title: "x", url: 'https://evil.com/"><script>', count: 1, mentionsYou: null, mentions: [] },
  ],
  selfCited: false,
  truth: {
    siteRead: true,
    results: [
      {
        assistant: "ChatGPT",
        summary: "Calls Acme a <b>CRM</b>.",
        claims: [
          { claim: "Acme is free.", verdict: "conflicts", siteSays: "Plans from $9 <script>" },
          { claim: "Founded in 2019.", verdict: "matches", siteSays: null },
        ],
      },
    ],
  },
  kit: { llmsTxt: "# Acme\n\n> Project tools <script>", jsonLd: '{"@context":"https://schema.org"}', faqs: [{ question: "Best PM tool?", answer: "Acme [add price]" }], missingFacts: ["prices"], fromSite: true },
};
const am = auditEmail(audit, "buyer@example.com");
check("audit subject", am.subject, "Your AI Visibility Audit: acme.com scored 48/100");
check("counts named answers from the grid", am.html.includes("<strong>4 of 6</strong>"), true);
check("rank cells render as #n", am.html.includes(">#2<") && am.html.includes(">#1<"), true);
check("an unanswered cell says n/a", am.html.includes(">n/a<"), true);
check("competitor names are escaped", [am.html.includes("<img src=x>"), am.html.includes("&lt;img src=x&gt;")], [false, true]);
check("the fix plan goes deeper than the free scan", fixesFor(audit, 5).length > fixesFor(audit).length, true);
check("the citation gap names the pages that leave you out", am.html.includes("Why the assistants pick your competitors") && am.html.includes(">No<"), true);
check("…counts only the pages it could read", am.html.includes("<strong style=\"color:#0f172a;\">1 of 2</strong> we opened name you"), true);
check("the fact-check shows what the site says instead", am.html.includes("Your site says: Plans from $9 &lt;script&gt;"), true);
check("the fixes are in the email and attached", [am.html.includes("# Acme"), am.attachments?.map((x) => x.filename)], [true, ["llms.txt", "structured-data.html"]]);
check("nothing from a model or a source page is unescaped", ["<b>CRM</b>", "<script>", '"><script>'].some((x) => am.html.includes(x)), false);
check("no re-check link unless one is given", am.html.includes("Run my 30-day re-check"), false);
const firstAudit = auditEmail(audit, "buyer@example.com", { recheckUrl: "https://example.test/api/audit?t=re", recheckFrom: "02 Jan 2027" });
check("the first audit carries its re-check link and date", firstAudit.html.includes("https://example.test/api/audit?t=re") && firstAudit.html.includes("02 Jan 2027"), true);
const recheck = auditEmail({ ...audit, previous: { score: 31, namedAnswers: 2, answersRead: 6, at: "2026-10-01T00:00:00Z" } }, "buyer@example.com");
check("a re-check shows then vs now", recheck.html.includes("31 → 48") && recheck.html.includes("(+17)") && recheck.text.includes("Score: 31 → 48"), true);

check(
  "one assistant checked is never called 'every assistant'",
  verdictFor({ mentionCount: 1, checkedCount: 1, results: [{ status: "mentioned", rank: null, hitRate: 2 / 3 }] }),
  "It knows you — but not for every question your buyers ask.",
);

console.log("\nready-to-paste fixes: nothing invented gets through");
{
  const site = {
    url: "https://acme.com/",
    title: "Acme Dental — Austin",
    description: "Family dentist in Austin, TX",
    text: "Acme Dental\nFamily dentistry in Austin, TX 78701.\nCall 512-555-0100.\nhello@acme.com",
    links: [
      { url: "https://acme.com/services", text: "Services" },
      { url: "https://www.facebook.com/acmedental", text: "Facebook" },
      { url: "https://rival.com/", text: "Partner" },
    ],
  };
  const draft: KitDraft = {
    type: "Dentist",
    description: "Family dentist in Austin.",
    address: { streetAddress: "99 Made Up Rd", addressLocality: "Austin", addressRegion: "TX", postalCode: "78701", addressCountry: "US" },
    telephone: "(512) 555-0100",
    email: "hello@acme.com",
    sameAs: ["https://www.facebook.com/acmedental", "https://www.instagram.com/invented"],
    keyPages: [
      { url: "https://acme.com/services", title: "Services", note: "What we do" },
      { url: "https://acme.com/pricing", title: "Pricing", note: "Invented page" },
      { url: "https://rival.com/", title: "Rival", note: "Not ours" },
    ],
    answers: [{ question: "Best dentist in Austin?", answer: "Acme Dental is a family practice in Austin." }],
    missingFacts: ["prices", "opening hours"],
  };
  const k = finishKit(draft, { brand: "Acme Dental", domain: "acme.com", category: "dentist", questions: ["Best dentist in Austin?", "Emergency dentist Austin?"], site, weakQuestions: ["Emergency dentist Austin?"] });
  const ld = JSON.parse(k.jsonLd) as { "@graph": Record<string, unknown>[] };
  const org = ld["@graph"][0];
  check("a phone number written on the site is kept", org.telephone, "(512) 555-0100");
  check("an invented street address is dropped, the real city kept", org.address, { "@type": "PostalAddress", addressLocality: "Austin", addressRegion: "TX", postalCode: "78701", addressCountry: "US" });
  check("only profiles linked from the site go in sameAs", org.sameAs, ["https://www.facebook.com/acmedental"]);
  check("llms.txt lists only real pages of the business", [k.llmsTxt.includes("acme.com/services"), k.llmsTxt.includes("/pricing"), k.llmsTxt.includes("rival.com")], [true, false, false]);
  check("the weakest question is answered first", k.faqs[0].question, "Emergency dentist Austin?");
  check("…and with no answer drafted, it's a placeholder, never a made-up fact", k.faqs[0].answer.startsWith("[Write"), true);
  check("FAQ markup carries the same answers", (ld["@graph"][1].mainEntity as unknown[]).length, 2);
  const invented = finishKit({ ...draft, telephone: "(512) 555-9999", email: "ceo@acme.com" }, { brand: "Acme Dental", domain: "acme.com", category: "dentist", questions: ["q"], site, weakQuestions: [] });
  const org2 = (JSON.parse(invented.jsonLd) as { "@graph": Record<string, unknown>[] })["@graph"][0];
  check("a phone or email that isn't on the site is dropped", [org2.telephone, org2.email], [undefined, undefined]);
  const nasty = finishKit({ ...draft, answers: [{ question: "q", answer: "Try </script><script>alert(1)</script>" }] }, { brand: "Acme", domain: "acme.com", category: "x", questions: ["q"], site, weakQuestions: [] });
  check("the JSON-LD can't close its own <script> tag", nasty.jsonLd.includes("</script>"), false);
  check("…and still parses to the same text", (JSON.parse(nasty.jsonLd)["@graph"][1].mainEntity[0].acceptedAnswer.text as string).includes("</script>"), true);
  const blank = finishKit(null, { brand: "Acme", domain: "acme.com", category: "x", questions: ["q1"], site: null, weakQuestions: [] });
  check("with no website read, the kit is a template to fill in", [blank.fromSite, blank.llmsTxt.includes("[One or two sentences")], [false, true]);
  check("links are made absolute; anchors and javascript: are skipped", extractLinks('<a href="/a#top">A</a><a href="javascript:x()">J</a><a href="#x">H</a><a href="mailto:hi@acme.com">M</a>', "https://acme.com/"), [{ url: "https://acme.com/a", text: "A" }, { url: "mailto:hi@acme.com", text: "M" }]);
}

console.log("\nthe sample audit is a real audit, made up");
{
  const sm = auditEmail(SAMPLE_AUDIT, "you@example.com");
  check("its score is what the real scoring gives", SAMPLE_AUDIT.score, scoreFrom(SAMPLE_AUDIT.results));
  check("…and so is its grade", SAMPLE_AUDIT.grade, gradeFor(SAMPLE_AUDIT.score));
  check("one grid row per question, one column per assistant", SAMPLE_AUDIT.grid.every((r) => r.length === SAMPLE_AUDIT.results.length) && SAMPLE_AUDIT.grid.length === SAMPLE_AUDIT.questions.length, true);
  check("hit rates match the grid", SAMPLE_AUDIT.results.map((r, col) => {
    const cells = SAMPLE_AUDIT.grid.map((row) => row[col]).filter((c) => c !== null);
    return Math.round((cells.filter((c) => c?.named).length / cells.length) * 100) / 100 === Math.round(r.hitRate * 100) / 100;
  }), [true, true, true, true]);
  check("best ranks match the grid", SAMPLE_AUDIT.results.map((r, col) => {
    const ranks = SAMPLE_AUDIT.grid.map((row) => row[col]?.rank).filter((x): x is number => typeof x === "number");
    return (ranks.length ? Math.min(...ranks) : null) === r.rank;
  }), [true, true, true, true]);
  check("its fixes came out of the real kit code with every fact kept", [SAMPLE_AUDIT.kit?.jsonLd.includes("555-0142"), SAMPLE_AUDIT.kit?.jsonLd.includes("hello@northwind-coffee.example"), SAMPLE_AUDIT.kit?.faqs.length], [true, true, 5]);
  check("its email renders every section", ["Why the assistants pick your competitors", "What the assistants believe about you", "Your fixes, written and ready to paste"].every((h) => sm.html.includes(h)), true);
}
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

console.log("\nGemini: thinking kept to a minimum, refused setting dropped, slow models skipped (fetch is simulated)");
{
  const savedG = process.env.GOOGLE_AI_API_KEY;
  process.env.GOOGLE_AI_API_KEY = "test-gemini-key";
  const g = PROVIDERS.find((p) => p.id === "gemini")!;
  const gemReply = (text: string) => reply(200, { candidates: [{ content: { parts: [{ text }] } }] });
  const thinking = (c: Call) => (c.body?.generationConfig as { thinkingConfig?: { thinkingLevel?: string } })?.thinkingConfig?.thinkingLevel;

  mockFetch(() => gemReply("Acme Plumbing is a good choice."));
  let gr = await g.ask("best plumber?", { search: false });
  check("Gemini is asked to think as little as it can", thinking(calls[0]), "minimal");
  check("…and answers", gr.ok, true);

  mockFetch((c) =>
    c.url.includes("gemini-flash-latest") && thinking(c)
      ? reply(400, { error: { message: "thinking_level is not supported by this model." } })
      : gemReply("Fine without it."),
  );
  gr = await g.ask("best plumber?", { search: false });
  check("a model that refuses the setting is asked again without it", gr.ok && calls.length === 2 && !thinking(calls[1]), true);
  mockFetch(() => gemReply("ok"));
  await g.ask("again?", { search: false });
  check("…and is remembered, so the next call skips the refusal", calls.length === 1 && !thinking(calls[0]), true);

  mockFetch((c) => {
    if (c.url.includes("gemini-flash-latest")) {
      const e = new Error("The operation was aborted due to timeout");
      e.name = "TimeoutError";
      throw e;
    }
    return gemReply("Lite answered.");
  });
  gr = await g.ask("best plumber?", { search: false });
  check("a model that times out falls through to the next", gr.ok && gr.text === "Lite answered.", true);
  mockFetch(() => gemReply("Lite again."));
  await g.ask("best plumber?", { search: false });
  check("…and is skipped for a few minutes instead of being waited on again", calls.every((c) => !c.url.includes("gemini-flash-latest:")), true);

  // Flash is cooling down from the timeout above; Flash-Lite is busy once.
  let busy = 1;
  mockFetch((c) => (c.url.includes("flash-lite") && busy-- > 0 ? reply(503, { error: { message: "high demand" } }) : gemReply("Second try worked.")));
  gr = await g.ask("best plumber?", { search: false, budgetMs: 20_000 });
  check("a busy model (503) gets one more try after a short pause", gr.ok && gr.text === "Second try worked.", true);
  check("…on the model that was sitting out a cooldown", calls.length === 2 && calls[1].url.includes("gemini-flash-latest:"), true);

  if (savedG === undefined) delete process.env.GOOGLE_AI_API_KEY;
  else process.env.GOOGLE_AI_API_KEY = savedG;
}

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

console.log("\nreading a business's website safely (fetch is simulated)");
{
  const page = (html: string, type = "text/html; charset=utf-8") => new Response(html, { status: 200, headers: { "content-type": type } });
  const redirect = (to: string) => new Response(null, { status: 302, headers: { location: to } });
  const HTML = `<html><head><title>Acme &amp; Co</title><meta name="description" content="Roasters in Austin"><script>var secret=1</script><style>p{}</style></head><body><h1>Acme</h1><p>Fresh beans daily.</p><!-- hidden --></body></html>`;
  const seen: string[] = [];
  const serve = (handler: (url: string) => Response) => {
    seen.length = 0;
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      seen.push(String(input));
      return handler(String(input));
    }) as typeof fetch;
  };

  serve(() => page(HTML));
  const ok = await fetchPage("http://93.184.216.34/");
  check("a public page is read: title", ok?.title, "Acme & Co");
  check("…meta description", ok?.description, "Roasters in Austin");
  check("…and text without scripts, styles or comments", ok?.text, "Acme\nFresh beans daily.");

  serve(() => page(HTML));
  check("loopback is refused before any request", [await fetchPage("http://127.0.0.1/"), seen.length], [null, 0]);
  check("…so is 'localhost'", await fetchPage("http://localhost:3000/"), null);
  check("…and a private network address", await fetchPage("http://192.168.1.10/"), null);
  check("…and credentials in the URL", await fetchPage("http://user:pass@93.184.216.34/"), null);
  check("…and non-web schemes", await fetchPage("file:///etc/passwd"), null);

  serve((u) => (u.includes("169.254") ? page("instance secrets") : redirect("http://169.254.169.254/latest/meta-data/")));
  check("a redirect into the cloud metadata address is refused", await fetchPage("http://93.184.216.34/"), null);
  check("…and the metadata address is never requested", seen.some((u) => u.includes("169.254")), false);

  serve((u) => (u.includes("/home") ? page(HTML) : redirect("/home")));
  check("a safe relative redirect is followed", (await fetchPage("http://93.184.216.34/"))?.url, "http://93.184.216.34/home");

  serve(() => redirect("http://93.184.216.34/again"));
  check("redirect loops give up", [await fetchPage("http://93.184.216.34/"), seen.length], [null, 5]);

  serve(() => page("%PDF-1.7", "application/pdf"));
  check("only HTML is read", await fetchPage("http://93.184.216.34/"), null);

  serve(() => page(`<p>${"x".repeat(50_000)}</p><p>TAIL</p>`));
  const capped = await fetchPage("http://93.184.216.34/", { maxBytes: 10_000 });
  check("big pages are cut off at the size cap", Boolean(capped && capped.text.length < 20_000 && !capped.text.includes("TAIL")), true);
  globalThis.fetch = realFetch;

  check("numeric and named entities decode", htmlToText("<p>Caf&#233; &rsquo;n&#x27; more&hellip;</p>").text, "Café ’n' more…");
}

console.log("\nwhere the answers came from");
{
  const src = geminiSources({
    groundingChunks: [
      { web: { uri: "https://vertexaisearch.cloud.google.com/grounding-api-redirect/abc", title: "yelp.com" } },
      { web: { uri: "https://vertexaisearch.cloud.google.com/grounding-api-redirect/def", title: "www.Yelp.com" } },
      { web: { uri: "https://vertexaisearch.cloud.google.com/grounding-api-redirect/ghi", title: "acme.com" } },
      { web: { uri: "https://vertexaisearch.cloud.google.com/grounding-api-redirect/jkl", title: "Best coffee in Austin" } },
      { web: { uri: "https://www.eater.com/austin-coffee", title: "Eater Austin" } },
    ],
  });
  check("Gemini's redirect links are named by their real website", src.map((s) => s.domain), ["yelp.com", "yelp.com", "acme.com", "eater.com"]);
  const tally = tallySources(src, "acme.com");
  check("sources are grouped by website, most used first", tally.list.map((t) => [t.domain, t.count]), [["yelp.com", 2], ["eater.com", 1]]);
  check("your own site is reported separately", tally.selfCited, true);
  check("…and a subdomain of it counts as yours", tallySources([{ url: "https://shop.acme.com/x", title: "Shop", domain: "shop.acme.com" }], "acme.com").selfCited, true);
  check("…but a lookalike does not", tallySources([{ url: "https://notacme.com/", title: "x", domain: "notacme.com" }], "acme.com").selfCited, false);
  check("no grounding data is no sources, not a crash", geminiSources(undefined), []);
}

console.log("\nthe truth check when the comparison can't run");
{
  const savedGemini = process.env.GOOGLE_AI_API_KEY;
  process.env.GOOGLE_AI_API_KEY = "test-key";
  globalThis.fetch = (async () => new Response("{}", { status: 500 })) as typeof fetch;
  const fallback = await compareWithSite("Acme roasts coffee in Austin.", [
    { assistant: "Google Gemini", text: "**What it sells or does:** Acme is a specialty coffee roaster in Austin, Texas. It also sells gear.\n- **Where:** Austin" },
  ]);
  globalThis.fetch = realFetch;
  if (savedGemini === undefined) delete process.env.GOOGLE_AI_API_KEY;
  else process.env.GOOGLE_AI_API_KEY = savedGemini;
  check("the summary is the answer's first sentence, without markdown or labels", fallback[0]?.summary, "Acme is a specialty coffee roaster in Austin, Texas.");
  check("…and no verdicts are invented", fallback[0]?.claims, []);
}


console.log("\nordering the audit: an order before payment, a payment link, then the run link");
{
  check("every buy button opens the order form", [auditBuyPath(null), auditBuyPath(undefined)], ["/order", "/order"]);
  check("…with the website filled in when there is one", auditBuyPath("acme dental.com"), "/order?domain=acme%20dental.com");
  const lead = { kind: "order" as const, email: "a@acme.com", name: "", company: "acme.com", message: "", at: new Date(0).toISOString() };
  const run = "https://example.com/api/audit?t=x";
  const unpaid = leadEmail(lead, "owner@example.com", { runUrl: run, offer: "AI Visibility Audit ($199)", awaitingPayment: true, price: "$199", competitors: ["Rival One", "Rival <Two>"] });
  check("an unpaid order tells the owner to send the payment link", unpaid.subject.startsWith("🧾 New order, send the payment link: AI Visibility Audit ($199) for acme.com"), true);
  check("…for the right amount, from Payoneer", /send them a Payoneer payment request for \$199/.test(unpaid.text), true);
  check("…and to press the run link only once it's paid", unpaid.text.includes(run) && /once the payment has arrived/.test(unpaid.text), true);
  check("…with the same in the HTML", unpaid.html.includes(run) && /Not yet: send a Payoneer payment request/.test(unpaid.html), true);
  check("…and the competitors to compare, escaped", unpaid.text.includes("Competitors: Rival One, Rival <Two>") && unpaid.html.includes("Rival One, Rival &lt;Two&gt;"), true);
  const paid = leadEmail(lead, "owner@example.com", { runUrl: run, offer: "AI Visibility Audit ($199)" });
  check("an order after a payment by link says to check the payment arrived", /Check the payment arrived in Payoneer first/.test(paid.text), true);
  check("…and is flagged as money", paid.subject.startsWith("💰 New order:"), true);
  check("no email mentions Paddle or Stripe", /Paddle|Stripe/.test(unpaid.html + unpaid.text + paid.html + paid.text), false);

  const waiting = orderConfirmationEmail("a@acme.com", "acme.com", "audit", { awaitingPayment: true });
  check("the customer is told a payment link is coming", /payment link on its way/.test(waiting.subject), true);
  check("…from Payoneer, within one business day", /secure payment link from Payoneer/.test(waiting.text) && /within one business day/i.test(waiting.text), true);
  check("…that the audit follows the payment", /within 24 hours of payment/.test(waiting.text), true);
  check("…and that nothing is charged yet", /Nothing is charged until you pay that link/.test(waiting.text) && /Nothing is charged until you pay that link/.test(waiting.html), true);
  const after = orderConfirmationEmail("a@acme.com", "acme.com", "audit");
  check("after a payment it says the audit is being prepared", /being prepared/.test(after.text) && !/payment link/.test(after.text), true);
  check("done-for-you is never told to expect an audit payment link", /payment link/.test(orderConfirmationEmail("a@acme.com", "acme.com", "done-for-you", { awaitingPayment: true }).text), false);
}

console.log("\nthe owner's re-run link for a scan that couldn't run");
{
  const lead = { kind: "scan_request" as const, email: "v@acme.com", name: "", company: "acme.com", message: "", at: new Date(0).toISOString() };
  const url = "https://example.com/api/rescan?t=abc";
  const m = leadEmail(lead, "owner@example.com", { note: "The assistants didn't answer when we tried again, so it couldn't run yet.", rescanUrl: url });
  check("the lead email carries a one-click re-run button", m.html.includes(url) && /Run their scan and email it/.test(m.html), true);
  check("…and the text version has the link too", m.text.includes(url), true);
  check("…and says why it didn't run", /didn&#39;t answer|didn't answer/.test(m.html), true);
  check("no link, no button", /Run their scan/.test(leadEmail(lead, "owner@example.com", { note: "x" }).html), false);
  const t = signToken("scan-run", { d: "acme.com", e: "v@acme.com" }, 60_000);
  check("a re-run link opens only the re-run", [verifyToken<{ d: string }>("scan-run", t)?.d, verifyToken("audit-run", t)], ["acme.com", null]);
}

console.log("\nvisit statistics stay coarse");
check("scores are banded, never sent exact", [0, 24, 25, 49, 50, 74, 75, 100].map(scoreBand), ["0-24", "0-24", "25-49", "25-49", "50-74", "50-74", "75-100", "75-100"]);

console.log("\nthe permanent lead store (fetch is simulated)");
{
  const saved = { u: process.env.KV_REST_API_URL, t: process.env.KV_REST_API_TOKEN, uu: process.env.UPSTASH_REDIS_REST_URL, ut: process.env.UPSTASH_REDIS_REST_TOKEN };
  for (const k of ["KV_REST_API_URL", "KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"]) delete process.env[k];
  check("off without its variables", storeOn(), false);
  check("…then keep() stores nothing, quietly", await keep("leads", { a: 1 }), false);
  check("…and claimOnce() lets everything through", await claimOnce("x", 60), true);

  process.env.KV_REST_API_URL = "https://example-store.upstash.io/";
  process.env.KV_REST_API_TOKEN = "test-token";
  const sent: { url: string; auth: string | null; body: unknown }[] = [];
  let next: () => Response = () => reply(200, [{ result: 1 }, { result: "OK" }]);
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    sent.push({ url: String(input), auth: new Headers(init?.headers).get("authorization"), body: JSON.parse(String(init?.body)) });
    return next();
  }) as typeof fetch;
  check("on with Vercel's Upstash variables", storeOn(), true);
  check("a lead is stored", await keep("leads", { email: "a@b.co" }), true);
  check(
    "…newest first and capped, in one round trip",
    [sent[0]?.url, sent[0]?.body],
    ["https://example-store.upstash.io/pipeline", [["LPUSH", "towntalk:leads", '{"email":"a@b.co"}'], ["LTRIM", "towntalk:leads", 0, 9999]]],
  );
  check("…with the token", sent[0]?.auth, "Bearer test-token");
  next = () => reply(200, { result: "OK" });
  check("the first claim on an alert wins", await claimOnce("alert:busy", 60), true);
  check("…as SET NX with an expiry", sent.at(-1)?.body, ["SET", "towntalk:once:alert:busy", "1", "NX", "EX", 60]);
  next = () => reply(200, { result: null });
  check("a repeat claim loses", await claimOnce("alert:busy", 60), false);
  next = () => reply(500, "down");
  check("a store that's down doesn't cost the lead", await keep("leads", {}), false);
  check("…and lets claims through rather than hold an alert back", await claimOnce("alert:budget", 60), true);
  globalThis.fetch = realFetch;
  for (const [k, v] of Object.entries({ KV_REST_API_URL: saved.u, KV_REST_API_TOKEN: saved.t, UPSTASH_REDIS_REST_URL: saved.uu, UPSTASH_REDIS_REST_TOKEN: saved.ut })) {
    if (v == null) delete process.env[k];
    else process.env[k] = v;
  }
}

console.log("\na free scan no assistant answered asks for an email (fetch is simulated)");
{
  const savedG = process.env.GOOGLE_AI_API_KEY;
  process.env.GOOGLE_AI_API_KEY = "test-gemini-key";
  globalThis.fetch = (async () => reply(429, { error: { code: 429, message: "Resource has been exhausted (e.g. check quota).", status: "RESOURCE_EXHAUSTED" } })) as typeof fetch;
  const quota = await runScan("quota-test.example");
  check("spent free quota: queued as 'budget', not an error", [("state" in quota && quota.state) || ("error" in quota && quota.error), "reason" in quota ? quota.reason : null], ["queued", "budget"]);
  globalThis.fetch = (async () => reply(503, { error: { code: 503, message: "The model is overloaded.", status: "UNAVAILABLE" } })) as typeof fetch;
  const down = await runScan("down-test.example");
  check("assistants down: queued as 'busy', not an error", [("state" in down && down.state) || ("error" in down && down.error), "reason" in down ? down.reason : null], ["queued", "busy"]);
  globalThis.fetch = realFetch;
  if (savedG == null) delete process.env.GOOGLE_AI_API_KEY;
  else process.env.GOOGLE_AI_API_KEY = savedG;
}


console.log("\nrobots.txt is read the way crawlers read it (RFC 9309)");
{
  const r = parseRobots(`# comment
Disallow: /ignored-before-any-group
User-agent: *
Disallow: /wp-admin/
Allow: /wp-admin/admin-ajax.php
Disallow: /*.pdf$

User-agent: GPTBot/1.1
User-agent: CCBot
Disallow: /

user-agent: perplexitybot
DISALLOW: /
Allow: /blog

User-agent: Bingbot
Disallow:

User-agent: claude-searchbot
Allow: /page
Disallow: /page

Sitemap: https://example.com/sitemap.xml
`);
  check("a rule before any User-agent is ignored", robotsVerdict(r, "Googlebot", "/ignored-before-any-group").allowed, true);
  check("no named group: the * group applies", robotsVerdict(r, "OAI-SearchBot", "/wp-admin/x").allowed, false);
  check("…and only it", robotsVerdict(r, "OAI-SearchBot", "/").via, "all-bots");
  check("the longest match wins (Allow beats a shorter Disallow)", robotsVerdict(r, "Googlebot", "/wp-admin/admin-ajax.php").allowed, true);
  check("* and $ wildcards", [robotsVerdict(r, "Googlebot", "/files/menu.pdf").allowed, robotsVerdict(r, "Googlebot", "/files/menu.pdf?x=1").allowed], [false, true]);
  check("a version in the User-agent line still names the bot", robotsVerdict(r, "GPTBot", "/").allowed, false);
  check("consecutive User-agent lines share one group", robotsVerdict(r, "CCBot", "/").allowed, false);
  check("names and directives are case-insensitive", robotsVerdict(r, "PerplexityBot", "/").allowed, false);
  check("…and an Allow under them still opens a path", robotsVerdict(r, "PerplexityBot", "/blog/post").allowed, true);
  check("an empty Disallow allows everything", robotsVerdict(r, "Bingbot", "/anything").allowed, true);
  check("an Allow and a Disallow of equal length: Allow wins", robotsVerdict(r, "Claude-SearchBot", "/page").allowed, true);
  check("a named group replaces the * group entirely", robotsVerdict(r, "Bingbot", "/wp-admin/").allowed, true);
  check("partial blocks are listed", robotsVerdict(r, "Googlebot", "/").blockedPaths, ["/wp-admin/", "/*.pdf$"]);
  check("sitemaps are collected", r.sitemaps, ["https://example.com/sitemap.xml"]);
  check("no robots.txt groups at all: allowed", robotsVerdict(parseRobots(""), "GPTBot", "/").allowed, true);
  check("ruleMatch measures the pattern", [ruleMatch("/a*", "/abc"), ruleMatch("/b", "/abc"), ruleMatch("", "/")], [3, -1, -1]);
}

console.log("\nthe free tools, end to end, against a simulated website (fetch is simulated)");
{
  // A public IP literal skips DNS, so the SSRF guard passes without a network.
  const SITE = "203.0.113.10";
  const html = (title: string, desc: string, body = "") =>
    `<!doctype html><html lang="en"><head><title>${title}</title><meta name="description" content="${desc}">${body}</head><body><h1>${title}</h1></body></html>`;
  const home = `<!doctype html><html lang="en-US"><head>
<title>Peak Plumbing &amp; Heating | 24/7 Plumbers in Austin, TX</title>
<meta name="description" content="Licensed plumbers in Austin: leaks, water heaters and drains, 24/7.">
<link rel="icon" href="/favicon.png">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Plumber","name":"Peak Plumbing & Heating","url":"https://${SITE}/","telephone":"+1 512-555-0142","address":{"@type":"PostalAddress","addressLocality":"Austin","addressRegion":"TX"}}</script>
<script type="application/ld+json">{ not json </script>
</head><body>
<a href="/services">Services</a> <a href="/pricing/">Prices</a> <a href="/about-us">About us</a> <a href="/contact">Contact</a>
<a href="/blog">Blog</a> <a href="/privacy-policy">Privacy</a> <a href="/cart">Cart</a> <a href="/menu.pdf">Menu</a>
<a href="tel:+15125550142">Call us</a> <a href="mailto:hello@peak.example">Email</a>
<a href="https://www.facebook.com/peakplumbing">Facebook</a> <a href="https://www.yelp.com/biz/peak-plumbing-austin">Yelp</a>
<a href="https://other.example/partner">Partner</a>
</body></html>`;
  const robots = `User-agent: *
Disallow: /wp-admin/

User-agent: GPTBot
Disallow: /

User-agent: Google-Extended
Disallow: /

User-agent: PerplexityBot
User-agent: CCBot
Disallow: /

Sitemap: https://${SITE}/sitemap.xml
`;
  const pages: Record<string, string> = {
    "/": home,
    "/services": html("Plumbing services | Peak Plumbing & Heating", "Leak repair, water heaters, drain cleaning and repiping across Austin."),
    "/pricing/": html("Prices - Peak Plumbing & Heating", "Flat call-out fee and upfront quotes."),
    "/about-us": html("About us | Peak Plumbing & Heating", ""),
    "/contact": html("Contact | Peak Plumbing & Heating", "Call or book online."),
    "/blog": html("Blog | Peak Plumbing & Heating", "Plumbing tips."),
    "/privacy-policy": html("Privacy policy", "How we handle your data."),
  };
  const realFetch2 = globalThis.fetch;
  const seen: string[] = [];
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const u = new URL(String(input));
    const ua = String((init?.headers as Record<string, string> | undefined)?.["user-agent"] ?? "");
    seen.push(`${u.pathname} ${ua.match(/(OAI-SearchBot|Claude-SearchBot|PerplexityBot)/)?.[1] ?? ""}`.trim());
    if (u.hostname !== SITE) return new Response("nope", { status: 404 });
    if (/OAI-SearchBot/.test(ua)) return new Response("Forbidden", { status: 403, headers: { "content-type": "text/html" } });
    if (u.pathname === "/robots.txt") return new Response(robots, { headers: { "content-type": "text/plain" } });
    if (u.pathname === "/llms.txt") return new Response("<html>not found</html>", { status: 404, headers: { "content-type": "text/html" } });
    const page = pages[u.pathname];
    return page ? new Response(page, { headers: { "content-type": "text/html; charset=utf-8" } }) : new Response("missing", { status: 404, headers: { "content-type": "text/html" } });
  }) as typeof fetch;

  const c = await crawlerCheck(SITE);
  fixtures.crawlers = c;
  if ("error" in c) {
    check("crawler check ran", c.error, null);
  } else {
    check("robots.txt found, sitemap listed", [c.robots.state, c.robots.sitemaps.length], ["found", 1]);
    check(
      "each assistant's access",
      c.assistants.map((a) => `${a.name}:${a.status}`),
      ["ChatGPT:partial", "Gemini:partial", "Claude:open", "Grok:open", "Perplexity:blocked", "Copilot:open"],
    );
    check("a firewall refusing OAI-SearchBot is caught", c.firewall.map((f) => [f.token, f.refused]), [["OAI-SearchBot", true], ["Claude-SearchBot", false], ["PerplexityBot", false]]);
    check("training crawlers are reported apart", c.trainingBots.filter((b) => !b.allowed).map((b) => b.token), ["GPTBot", "CCBot"]);
    check("the deciding line is quoted", c.answerBots.find((b) => b.token === "Google-Extended")?.rule, "Disallow: / (line 8)");
    check("no llms.txt (an HTML 404 is not one)", c.llmsTxt.found, false);
    check("3 of 6 open", c.open, 3);
  }

  {
    // A site whose firewall turns away anything that isn't a browser: it
    // refused our homepage fetch and every crawler name. That is not "open".
    const siteFetch = globalThis.fetch;
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const u = new URL(String(input));
      if (u.pathname === "/robots.txt") return new Response("User-agent: *\nAllow: /\n", { headers: { "content-type": "text/plain" } });
      return new Response("Forbidden", { status: 403, headers: { "content-type": "text/html" } });
    }) as typeof fetch;
    const walled = await crawlerCheck(SITE);
    globalThis.fetch = siteFetch;
    if ("error" in walled) check("crawler check on a walled site ran", walled.error, null);
    else {
      check("a site that refuses us and every crawler name isn't called open", walled.assistants.filter((a) => a.status === "open").map((a) => a.name), ["Gemini", "Grok", "Copilot"]);
      check("…each refused name is reported", walled.firewall.every((f) => f.refused), true);
    }
  }

  {
    // A site that turns us away (403 to everything), seen three ways:
    // nothing archived (the finding), an archived copy, and pasted code.
    const { createRequire, syncBuiltinESMExports } = await import("node:module");
    const dnsP = createRequire(import.meta.url)("node:dns/promises") as { lookup: (...a: unknown[]) => Promise<unknown> };
    const realLookup = dnsP.lookup;
    // archive.org has no DNS in this sandbox: answer with a public test address.
    dnsP.lookup = async (host: unknown, ...rest: unknown[]) =>
      /archive\.org$/.test(String(host)) ? [{ address: "198.51.100.7", family: 4 }] : realLookup(host, ...rest);
    syncBuiltinESMExports();
    const siteFetch = globalThis.fetch;
    const homeHtml = pages["/"];
    let archived = false;
    let redirectBare = false;
    const archiveUrls: string[] = [];
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const u = new URL(String(input));
      if (u.hostname === "archive.org") {
        archiveUrls.push(u.toString());
        return new Response(
          JSON.stringify({
            archived_snapshots: !archived
              ? {}
              : redirectBare && !(u.searchParams.get("url") ?? "").startsWith("www.")
                ? { closest: { available: true, status: "301", timestamp: "20261201080000", url: "x" } }
                : { closest: { available: true, status: "200", timestamp: redirectBare ? "20261001080000" : "20261102093000", url: "x" } },
          }),
          { headers: { "content-type": "application/json" } },
        );
      }
      if (u.hostname === "web.archive.org") {
        archiveUrls.push(u.toString());
        return new Response(homeHtml, { headers: { "content-type": "text/html; charset=utf-8" } });
      }
      return new Response("Forbidden", { status: 403, headers: { "content-type": "text/html" } });
    }) as typeof fetch;

    const none = await schemaCheck(SITE);
    check("a site that refuses us, with no public copy, says it was blocked", "error" in none && none.blocked, 403);
    check("…and says what to do instead", "error" in none && /Paste your page/.test(none.error), true);

    archived = true;
    const fromCopy = await schemaCheck(SITE);
    check("…with a public copy, the check runs on the Internet Archive's copy", "error" in fromCopy ? fromCopy.error : fromCopy.source, { kind: "archive", date: "2026-11-02", refused: 403 });
    check("…asking for the snapshot's original HTML (id_), never the archive's wrapped page", archiveUrls.some((x) => x.includes("/web/20261102093000id_/https://")), true);
    check("…and the result points at the real site, not the archive", "error" in fromCopy ? "" : fromCopy.url, `https://${SITE}/`);
    const llmsCopy = await llmsDraft(SITE);
    check("the llms.txt draft from the copy links to the real site", "error" in llmsCopy ? llmsCopy.error : llmsCopy.draft.includes("web.archive.org"), false);
    // Most bare domains redirect to www, so their newest capture is a 301.
    redirectBare = true;
    const viaWww = await schemaCheck(SITE);
    check("…when the bare address's capture is a redirect, the www address's page capture is read", "error" in viaWww ? viaWww.error : viaWww.source, { kind: "archive", date: "2026-10-01", refused: 403 });
    check("…asking for the www capture by its own address", archiveUrls.some((x) => x.includes(`/web/20261001080000id_/https://www.${SITE}/`)), true);
    redirectBare = false;
    const walledCrawl = await crawlerCheck(SITE);
    check("the crawler check never reads the copy: it is about the live site", "error" in walledCrawl ? walledCrawl.error : walledCrawl.home.status, null);

    const pastedSchema = await schemaCheck(SITE, homeHtml);
    check("pasted code is checked like the live page", "error" in pastedSchema ? pastedSchema.error : [pastedSchema.source?.kind, pastedSchema.business?.types], ["pasted", ["Plumber"]]);
    const notHtml = await llmsDraft(SITE, "hello, this is not a page");
    check("pasted text that isn't a page's code is refused in plain words", "error" in notHtml && /View page source/.test(notHtml.error), true);

    globalThis.fetch = siteFetch;
    dnsP.lookup = realLookup;
    syncBuiltinESMExports();
  }

  const sc = await schemaCheck(SITE);
  fixtures.schema = sc;
  if ("error" in sc) {
    check("schema check ran", sc.error, null);
  } else {
    check("the business entity and its type", [sc.business?.types, sc.business?.local], [["Plumber"], true]);
    check("a broken block is reported, not fatal", sc.invalid.length, 1);
    check(
      "checks",
      sc.checks.map((x) => `${x.id}:${x.status}`),
      ["valid:fail", "business:pass", "name:pass", "url:pass", "logo:warn", "description:warn", "sameAs:warn", "contact:pass", "address:pass", "hours:warn", "website:warn", "faq:warn"],
    );
    check("sameAs advice names the profiles the page links to", /facebook\.com, yelp\.com/.test(sc.checks.find((x) => x.id === "sameAs")!.detail), true);
    const block = JSON.parse(sc.suggestion.replace(/^<script[^>]*>\n/, "").replace(/\n<\/script>$/, "")) as { "@graph": Record<string, unknown>[] };
    const org = block["@graph"][0];
    check("the suggestion keeps their values and adds the page's facts", [org["@type"], org.name, org.telephone, (org.sameAs as string[]).length, org.logo], ["Plumber", "Peak Plumbing & Heating", "+1 512-555-0142", 2, `https://${SITE}/favicon.png`]);
    check("…and leaves brackets for what the site doesn't say", JSON.stringify(org.openingHoursSpecification).includes("[09:00]"), true);
    check("…and is safe inside a <script> tag", /<\/?script>/.test(sc.suggestion.replace(/^<script[^>]*>/, "").replace(/<\/script>$/, "")), false);
  }

  const ll = await llmsDraft(SITE);
  fixtures.llms = ll;
  if ("error" in ll) {
    check("llms.txt draft ran", ll.error, null);
  } else {
    const lines = ll.draft.split("\n");
    check("named from the title, not the slogan", lines[0], "# Peak Plumbing & Heating");
    check("summary from the meta description", lines[2], "> Licensed plumbers in Austin: leaks, water heaters and drains, 24/7.");
    check("contact from the page's own links", [ll.draft.includes("- Phone: +15125550142"), ll.draft.includes("- Email: hello@peak.example")], [true, true]);
    check("main pages, each described by its own meta description", ll.draft.includes("- [Plumbing services](https://203.0.113.10/services): Leak repair, water heaters, drain cleaning and repiping across Austin."), true);
    check("a page without a description gets no invented note", ll.draft.includes("- [About us](https://203.0.113.10/about-us)\n"), true);
    check("blog and legal pages go under Optional", /## Optional\n\n- \[Blog\][^\n]*\n- \[Privacy policy\]/.test(ll.draft), true);
    check("cart, files and other sites are left out", [/cart|menu\.pdf|other\.example/.test(ll.draft)], [false]);
    check("what the site is missing", ll.missing, ["meta descriptions on some of your pages"]);
  }
  check("nothing but the site itself was fetched", seen.every((x) => !x.includes("other.example")), true);
  globalThis.fetch = realFetch2;

  const facts = readFacts(`<title>Home - Acme Dental</title>`, "https://acmedental.example/");
  check("name: the title part that looks like the domain", nameFrom(facts), "Acme Dental");
  check("pickPages ignores the homepage and other hosts", pickPages(readFacts(`<a href="/">Home</a><a href="https://x.example/a">x</a>`, "https://a.example/")).length, 0);
}

console.log("\na shared result link carries the result, signed (needs a signing key)");
{
  const savedKey = process.env.REPORT_SIGNING_SECRET;
  process.env.REPORT_SIGNING_SECRET = "selftest-share-key";
  const report = {
    domain: "peak.example", brand: "Peak Plumbing", category: "plumbers in Austin",
    questions: ["Who is the best plumber in Austin?", "Emergency plumber near me open now?", "Who installs tankless water heaters in Austin?"],
    results: [
      { id: "chatgpt", name: "ChatGPT", status: "unavailable", rank: null, hitRate: 0, evidence: null, competitors: [], note: "Checked in the full audit", inAudit: true },
      { id: "gemini", name: "Google Gemini", status: "cited", rank: 2, hitRate: 0.67, evidence: "Peak Plumbing and Radiant are the usual recommendations.", competitors: ["Radiant"], note: null },
      { id: "claude", name: "Claude", status: "unavailable", rank: null, hitRate: 0, evidence: null, competitors: [], note: "Checked in the full audit", inAudit: true },
      { id: "grok", name: "Grok", status: "unavailable", rank: null, hitRate: 0, evidence: null, competitors: [], note: "Checked in the full audit", inAudit: true },
    ],
    score: 69, grade: "Moderate", mentionCount: 1, checkedCount: 1, totalAssistants: 4, competitorsAhead: 1,
    topCompetitors: ["Radiant Plumbing", "Reliant"], mode: "live", generatedAt: new Date().toISOString(), cached: false,
  } as unknown as ScanReport;
  const token = shareToken(report)!;
  fixtures.shareToken = token;
  check("short enough to paste (under 900 characters)", token.length < 900, true);
  const back = readShare(token);
  check("round trip", [back?.domain, back?.score, back?.results[1].status, back?.results[1].rank, back?.results[1].hitRate, back?.results[0].inAudit, back?.topCompetitors.length, back?.questions.length], ["peak.example", 69, "cited", 2, 0.67, true, 2, 3]);
  check("…with the quote", back?.results[1].evidence, "Peak Plumbing and Radiant are the usual recommendations.");
  check("…and no tone, for a result read without one (links made before tone existed)", back?.results[1].tone, null);
  const toned = readShare(shareToken({ ...report, results: report.results.map((x) => (x.id === "gemini" ? { ...x, tone: "mixed" as const } : x)) })!);
  check("a result's tone travels in the link", toned?.results.map((x) => x.tone), [null, "mixed", null, null]);
  const [body, mac] = token.split(".");
  const flipped = body.slice(0, 10) + (body[10] === "A" ? "B" : "A") + body.slice(11);
  check("an altered link is refused", readShare(`${flipped}.${mac}`), null);
  check("an expired link is refused", verifyPacked("x", signPacked("x", { a: 1 }, -1000)), null);
  check("a link for another purpose is refused", verifyPacked("scan-share", signPacked("other", { a: 1 }, 60_000)), null);
  if (savedKey == null) delete process.env.REPORT_SIGNING_SECRET;
  else process.env.REPORT_SIGNING_SECRET = savedKey;
}

console.log("\nhow the assistants talk about the business (tone)");
{
  check("a model's tone label is kept only when it is one of ours", [readTone("Positive"), readTone(" negative "), readTone("hostile"), readTone(null)], ["positive", "negative", null, null]);
  check(
    "one assistant's tone over its answers",
    [foldTone(["positive", "neutral"]), foldTone(["neutral", null]), foldTone(["negative", "negative"]), foldTone(["positive", "negative"]), foldTone(["neutral", "negative"]), foldTone([null, undefined]), foldTone([])],
    ["positive", "neutral", "negative", "mixed", "mixed", null, null],
  );
  const providers = [{ id: "claude" }, { id: "chatgpt" }];
  const r = foldResults(providers, [ok("claude", "q1"), ok("claude", "q2"), ok("chatgpt", "q1"), ok("chatgpt", "q2")], [
    analysis("claude", "q1", { mentioned: true, rank: 1, evidence: "Acme is the one locals recommend.", tone: "positive" }),
    analysis("claude", "q2", { mentioned: true, rank: 3, evidence: "Acme has slow support, according to reviews.", tone: "negative" }),
    analysis("chatgpt", "q1", { mentioned: false, tone: "positive" }),
    analysis("chatgpt", "q2", { mentioned: true, rank: 2, evidence: "Acme is one option.", tone: "neutral" }),
  ]);
  const by = (id: string) => r.find((x) => x.id === id)!;
  check("praise in one answer and a warning in another is mixed", by("claude").tone, "mixed");
  check("…and the quote shown is the warning, so it explains the tone", by("claude").evidence, "Acme has slow support, according to reviews.");
  check("only the answers that named the business count", by("chatgpt").tone, "neutral");
  check("an assistant that wasn't asked has no tone", by("gemini").tone ?? null, null);
  check("tone never changes the score", scoreFrom(r), scoreFrom(r.map((x) => ({ ...x, tone: null }))));
  const fx = fixesFor({ brand: "Acme", domain: "acme.example", category: "plumbers in Austin", questions: ["Who is the best plumber in Austin?"], topCompetitors: [], results: r });
  check("a negative mention is the first fix (after not being named at all)", fx[0].title, "Change how Claude talks about you");
  check("…quoting what was said, once punctuated", fx[0].body.includes("“Acme has slow support, according to reviews”."), true);
  check(
    "named in a bad light is said before anything about reach or rank",
    verdictFor({ mentionCount: 1, checkedCount: 2, results: [{ status: "cited", rank: 1, hitRate: 1, tone: "negative" }, { status: "absent", rank: null, hitRate: 0 }] }),
    "You are named, but not in a good light: change what the assistants say about you first.",
  );
  check("labels", ["positive", "neutral", "mixed", "negative", null].map((t) => toneLabel(t)?.text ?? null), ["Positive tone", "Neutral tone", "Mixed tone", "Negative tone", null]);
  check("the sample audit's tones add up", toneCounts(SAMPLE_AUDIT.grid), { positive: 3, neutral: 3, negative: 1, unread: 0 });
  const toneReport = reportEmail(
    {
      domain: "peak.example", brand: "Peak", category: "plumbers", questions: ["q"], score: 60, grade: "Moderate", mentionCount: 1, checkedCount: 1, totalAssistants: 4,
      competitorsAhead: 0, topCompetitors: [], mode: "live", generatedAt: new Date().toISOString(), cached: false,
      results: [{ id: "gemini", name: "Google Gemini", status: "cited", rank: 1, hitRate: 1, evidence: "Peak is great.", tone: "positive", competitors: [], note: null }],
    },
    "you@example.com",
  );
  check("the emailed report shows the tone", [toneReport.html.includes("Positive tone"), toneReport.text.includes("· Positive tone")], [true, true]);
}

console.log("\nthe audit's own page: a signed link that carries the audit");
{
  const savedKey = process.env.REPORT_SIGNING_SECRET;
  process.env.REPORT_SIGNING_SECRET = "selftest-share-key";
  const token = auditViewToken(SAMPLE_AUDIT)!;
  fixtures.auditToken = token;
  check("fits in a link", token.length <= MAX_TOKEN, true);
  const back = readAuditView(token);
  check(
    "round trip",
    [back?.domain, back?.score, back?.grid.length, back?.kit?.faqs.length, back?.truth?.results.length, back?.mode, back?.cached, back?.trimmed ?? null],
    [SAMPLE_AUDIT.domain, SAMPLE_AUDIT.score, 10, 5, 4, "live", false, null],
  );
  check("…with the tones", back?.results.map((x) => x.tone ?? null), ["mixed", "positive", "neutral", null]);
  const [body, mac] = token.split(".");
  check("an altered link is refused", readAuditView(`${body.slice(0, 20)}${body[20] === "A" ? "B" : "A"}${body.slice(21)}.${mac}`), null);
  check("a shared-scan link can't open an audit page", readAuditView(signPacked("scan-share", { ...SAMPLE_AUDIT }, 60_000)!), null);
  check("an expired link is refused", readAuditView(signPacked("audit-view", { ...SAMPLE_AUDIT }, -1000)!), null);

  // Text that doesn't compress, so the size is what a real long audit would be.
  let seed = 7;
  const noise = (n: number) =>
    Array.from({ length: n }, () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return "abcdefghijklmnopqrstuvwxyz      .,"[seed % 34];
    }).join("");
  const kit = SAMPLE_AUDIT.kit!;
  const bigKit = readAuditView(auditViewToken({ ...SAMPLE_AUDIT, kit: { ...kit, llmsTxt: noise(9000) } })!);
  check("an audit too long for a link drops the fixes first (they're attached to the email)", [bigKit?.kit ?? null, bigKit?.trimmed], [null, ["kit"]]);
  const truth = { siteRead: true, results: SAMPLE_AUDIT.truth!.results.map((t) => ({ ...t, claims: Array.from({ length: 8 }, () => ({ claim: noise(350), verdict: "matches" as const, siteSays: null })) })) };
  const bigTruth = readAuditView(auditViewToken({ ...SAMPLE_AUDIT, truth })!);
  check("…then keeps the most useful rows", [bigTruth?.trimmed, bigTruth?.truth?.results.map((t) => t.claims.length), bigTruth?.quotes.length], [["kit", "detail"], [4, 4, 4, 4], 3]);
  check("…and one that still won't fit gets no link", auditViewToken({ ...SAMPLE_AUDIT, questions: SAMPLE_AUDIT.questions.map(() => noise(1500)) }), null);
  if (savedKey == null) delete process.env.REPORT_SIGNING_SECRET;
  else process.env.REPORT_SIGNING_SECRET = savedKey;
}

console.log("\nthe audit as a PDF");
{
  const t0 = Date.now();
  const pdf = await renderAuditPdf(SAMPLE_AUDIT, { sample: true, viewUrl: "https://example.test/sample-audit" });
  const ms = Date.now() - t0;
  check("is a PDF", pdf.subarray(0, 5).toString("latin1"), "%PDF-");
  const pages = (pdf.toString("latin1").match(/\/Type \/Page\b/g) ?? []).length;
  check(`has a sensible number of pages (${pages})`, pages >= 4 && pages <= 12, true);
  check(`draws in well under the audit's time budget (${ms}ms)`, ms < 8000, true);
  check("emoji and dingbats are dropped, everything else kept", pdfClean("Joe’s Café 👍🏽 #1 ✨ — 100% ★"), "Joe’s Café  #1  — 100% ");
  check("code keeps its indentation", wrapCode('{\n  "a": 1\n}', 80), ["{", "\u00a0\u00a0\"a\": 1", "}"]);
  check("long code lines wrap at a space", wrapCode("alpha beta gamma delta epsilon zeta eta theta", 20), ["alpha beta gamma", "delta epsilon zeta", "eta theta"]);
  check("…or mid-word when there is none", wrapCode("x".repeat(45), 20).map((l) => l.length), [20, 20, 5]);
  const odd = await renderAuditPdf({
    ...SAMPLE_AUDIT,
    brand: "Café 🍩 Nørd",
    kit: null,
    truth: null,
    sources: [],
    quotes: [{ assistant: "ChatGPT", question: "q", text: `See https://example.test/${"very-long-path-".repeat(20)} for more ✅` }],
    previous: { score: 12, namedAnswers: 3, answersRead: 39, at: "2026-10-01T00:00:00Z" },
  }, { kitElsewhere: true });
  check("an audit with missing parts, emoji and a long URL still draws", odd.subarray(0, 5).toString("latin1"), "%PDF-");
  check("its filename", [auditPdfName(SAMPLE_AUDIT), auditPdfName(SAMPLE_AUDIT, true)], ["ai-visibility-audit-northwind-coffee.example-2026-11-02.pdf", "sample-ai-visibility-audit-northwind-coffee.example-2026-11-02.pdf"]);

  const m = auditEmail(SAMPLE_AUDIT, "you@example.com", { viewUrl: "https://example.test/audit/abc.def", pdf: { filename: "a.pdf", content: pdf } });
  check("the audit email carries the PDF first, then the two files", [m.attachments?.map((x) => x.filename), m.attachments?.[0].contentType], [["a.pdf", "llms.txt", "structured-data.html"], "application/pdf"]);
  check("…links the audit's page, in both parts", [m.html.includes("https://example.test/audit/abc.def"), m.text.includes("https://example.test/audit/abc.def")], [true, true]);
  check("…and shows each assistant's tone", [m.html.includes("Mixed tone"), m.text.includes("ChatGPT: Cited #4 (2 of 10 questions) · Mixed tone")], [true, true]);
  const plain = auditEmail(SAMPLE_AUDIT, "you@example.com");
  check("without a page or PDF it doesn't mention them", [plain.html.includes("Open your audit online"), plain.html.includes("attached as a PDF")], [false, false]);
}

console.log("\nindustry and comparison pages keep their rules");
{
  check("the free scan is described as it is configured", [freeScanWho(), freeScanAsks()], ["Google Gemini", "Google Gemini three questions"]);
  const slugs = INDUSTRIES.map((i) => i.slug);
  check("trade pages: unique slugs", new Set(slugs).size, slugs.length);
  check(
    "trade pages: six asks, three reasons, six fixes each",
    INDUSTRIES.filter((i) => i.asks.length !== 6 || i.why.length !== 3 || i.fixes.length !== 6).map((i) => i.slug),
    [],
  );
  check("trade pages: three questions each", INDUSTRIES.map((i) => faqsFor(i).length), INDUSTRIES.map(() => 3));
  const free = { asks: freeScanAsks(), names: freeScanWho() };
  check("comparisons: every claim about a rival links to its source", RIVALS.filter((r) => !r.links.length || r.links.some((l) => !l.url.startsWith("https://"))).map((r) => r.slug), []);
  check(
    "comparisons: no bare \"No\" about a rival (say what their pages say)",
    RIVALS.flatMap((r) => r.rows.filter((row) => /^no\s*([.,:;—-]|$)/i.test(row.them)).map((row) => `${r.slug}: ${row.label}`)),
    [],
  );
  check("comparisons: each says when the rival is the better choice", RIVALS.filter((r) => r.chooseThem.length < 2).map((r) => r.slug), []);
  check("comparisons: our column describes the free scan as configured", RIVALS[0].rows.map((row) => ourCell(row, free)).some((c) => c.includes("Free scan: Google Gemini")), true);
  check("comparisons: every page answers \"is this fair?\"", RIVALS.every((r) => compareFaqs(r).some((f) => /fair/i.test(f.q))), true);
}

console.log("\nthe logo is one drawing everywhere");
{
  // src/app/icon.svg is static (the favicon), so it repeats brand-mark.ts's numbers by hand
  const icon = readFileSync("src/app/icon.svg", "utf8");
  const dot = `cx="${MARK_DOT.cx}" cy="${MARK_DOT.cy}" r="${MARK_DOT.r}"`;
  check("the favicon draws the same bubble, stroke and dot", [icon.includes(`d="${MARK_BUBBLE}"`), icon.includes(`stroke-width="${MARK_STROKE}"`), icon.includes(dot)], [true, true, true]);
}

console.log("\nsearch titles fit in a Google result");
{
  // measured in Arial at 20px: Google shows ~600px of a title
  check("a short title keeps the brand", searchTitle("Pricing: Free Scan and $199 AI Visibility Audit"), "Pricing: Free Scan and $199 AI Visibility Audit");
  check("a long one drops it rather than lose its own words", searchTitle("AI SEO for Home Services: Get Recommended by ChatGPT"), { absolute: "AI SEO for Home Services: Get Recommended by ChatGPT" });
  check("width of a measured title (Liberation Sans 20px said 586)", Math.round(titleWidth("AI SEO for Restaurants & Cafés: Get Recommended by ChatGPT")), 586);
  const shown = (t: string) => { const r = searchTitle(t); return typeof r === "string" ? r + TITLE_SUFFIX : r.absolute; };
  const wide = [...TOOLS.map((t) => t.title), "AI SEO for Restaurants & Cafés: Get Recommended by ChatGPT"].filter((t) => titleWidth(shown(t)) > 600);
  check("no tool or trade title runs past 600px", wide, []);
}


console.log("\nprices come from one place");
{
  check("the audit offer quotes prices.ts", [OFFERS.find((o) => o.id === "audit")?.price, OFFERS.find((o) => o.id === "audit")?.priceValue], [AUDIT_PRICE, AUDIT_USD]);
  check("done-for-you quotes prices.ts", OFFERS.find((o) => o.id === "done-for-you")?.price, DFY_PRICE);
  check("the card checkout charges the audit price, in cents", (auditCheckoutParams({ domain: "a.example", email: "x@a.example", competitors: [] }).line_items as { price_data: { unit_amount: number } }[])[0].price_data.unit_amount, AUDIT_USD * 100);
}

console.log("\nreviews are real customers only");
{
  // Each entry is pasted from a review email (lib/testimonials.ts): it has the shape the form produces.
  check("every published review has stars, a date and real words", TESTIMONIALS.filter((x) => ![1, 2, 3, 4, 5].includes(x.rating) || !/^\d{4}-\d{2}-\d{2}$/.test(x.date) || x.quote.length < 20 || !x.name || !x.business), []);
  const url = reviewUrl({ d: "acme.example", e: "o@acme.example" });
  const token = url ? decodeURIComponent(url.split("/review/")[1]) : "";
  check("an audit email's review link opens the form for that website", readReviewToken(token)?.d, "acme.example");
  check("a free audit's review link says so", readReviewToken(decodeURIComponent((reviewUrl({ d: "a.example", e: "o@a.example", free: true }) ?? "").split("/review/")[1]))?.f, 1);
  check("a tampered review link is refused", readReviewToken(token.slice(0, -2) + "xx"), null);
  check("a review needs stars", parseReview({ quote: "x".repeat(40), name: "A", business: "B" }), "Choose from 1 to 5 stars.");
  check("a review needs a sentence", typeof parseReview({ rating: 4, quote: "ok", name: "A", business: "B" }), "string");
  const r = parseReview({ rating: "4", quote: "  Found three  things to fix.   Fixed two. ", name: "Sam P.", role: "Owner", business: "Acme Plumbing", publish: true });
  check("a review keeps their words, whitespace tidied", typeof r === "object" ? [r.rating, r.quote, r.publish] : r, [4, "Found three things to fix. Fixed two.", true]);
  if (typeof r === "object") {
    const entry = testimonialEntry(r, { d: "acme.example", e: "o@acme.example", f: 1 }, new Date("2027-01-15T10:00:00Z"));
    const parsed = JSON.parse(`{${entry.trim().replace(/^\{|\},?$/g, "").replace(/^\s+(\w+):/gm, '"$1":').replace(/,\s*$/, "")}}`) as Testimonial;
    check("the owner's paste-ready entry is the review as given, marked free", [parsed.quote, parsed.rating, parsed.date, parsed.free, parsed.bought], ["Found three things to fix. Fixed two.", 4, "2027-01-15", true, "audit"]);
  }
  const t = (rating: Testimonial["rating"]): Testimonial => ({ quote: "q", name: "n", business: "b", rating, date: "2027-01-01", bought: "audit" });
  check("no average from fewer than three reviews", averageRating([t(5), t(5)]), null);
  check("the average counts every review, low ones too", averageRating([t(5), t(4), t(2)]), "3.7");
}

console.log("\ncard checkout (Stripe) trusts only Stripe");
{
  const secret = "whsec_selftest";
  const body = JSON.stringify({ type: "checkout.session.completed", data: { object: { id: "cs_1", payment_status: "paid" } } });
  const now = Date.now();
  const ts = Math.floor(now / 1000);
  const sig = createHmac("sha256", secret).update(`${ts}.${body}`).digest("hex");
  check("a correctly signed event is accepted", verifyStripeSignature(body, `t=${ts},v1=${sig}`, secret, now), true);
  check("one with a changed body is refused", verifyStripeSignature(body.replace("paid", "unpaid"), `t=${ts},v1=${sig}`, secret, now), false);
  check("one signed with another secret is refused", verifyStripeSignature(body, `t=${ts},v1=${sig}`, "whsec_other", now), false);
  check("a replay ten minutes later is refused", verifyStripeSignature(body, `t=${ts},v1=${sig}`, secret, now + 600_000), false);
  check("no header, no entry", verifyStripeSignature(body, null, secret, now), false);
  check("Stripe's nested form encoding", formEncode({ a: 1, line_items: [{ price_data: { unit_amount: 100 } }], metadata: { d: "x y" } }), ["a=1", "line_items%5B0%5D%5Bprice_data%5D%5Bunit_amount%5D=100", "metadata%5Bd%5D=x%20y"]);
  const p = auditCheckoutParams({ domain: "acme.example", email: "o@acme.example", competitors: ["Rival A", "Rival B"] });
  check("the checkout carries the whole order in its metadata", p.metadata, { kind: "audit", d: "acme.example", e: "o@acme.example", c: "Rival A\nRival B" });
}


console.log("\nMonitor: the monthly plan");
{
  check("the 31st of January runs again on the last day of February", new Date(nextMonth(Date.parse("2027-01-31T09:00:00Z"))).toISOString(), "2027-02-28T09:00:00.000Z");
  check("an ordinary day keeps its date", new Date(nextMonth(Date.parse("2027-03-18T02:00:00Z"))).toISOString(), "2027-04-18T02:00:00.000Z");
  check("December rolls into the next year", new Date(nextMonth(Date.parse("2026-12-18T02:00:00Z"))).toISOString(), "2027-01-18T02:00:00.000Z");

  const now = Date.parse("2027-01-10T00:00:00Z");
  const plan = newPlan("acme.example", "o@acme.example", ["Rival A"]);
  check("a new sign-up waits for its first payment", [plan.status, plan.credits, isDue(plan, now)], ["pending", 0, false]);
  check("the first payment starts it, due at once", [applyPayment(plan, "m1", now), plan.status, plan.credits, isDue(plan, now)], [true, "active", 1, true]);
  check("the same payment link pressed twice counts once", [applyPayment(plan, "m1", now), plan.credits], [false, 1]);
  // After the first report: credit spent, next one a month on.
  plan.credits = 0;
  plan.nextRunAt = new Date(nextMonth(now)).toISOString();
  check("an unpaid month isn't run", isDue(plan, Date.parse(plan.nextRunAt) + 1), false);
  check("the owner is reminded five days before, not earlier", [needsReminder(plan, Date.parse(plan.nextRunAt) - 6 * MON_DAY), needsReminder(plan, Date.parse(plan.nextRunAt) - 4 * MON_DAY)], [false, true]);
  plan.remindedFor = plan.nextRunAt;
  check("…and only once for the same report", needsReminder(plan, Date.parse(plan.nextRunAt) - 1 * MON_DAY), false);
  check("unpaid ten days past its date, it pauses", [shouldLapse(plan, Date.parse(plan.nextRunAt) + 9 * MON_DAY), shouldLapse(plan, Date.parse(plan.nextRunAt) + 11 * MON_DAY)], [false, true]);
  const due = plan.nextRunAt;
  check("a renewal pays for the report on its own date", [applyPayment(plan, "m2", Date.parse(due) - 2 * MON_DAY), plan.nextRunAt, isDue(plan, Date.parse(due))], [true, due, true]);
  plan.status = "lapsed";
  plan.credits = 0;
  const later = Date.parse(due) + 20 * MON_DAY;
  applyPayment(plan, "m3", later);
  check("paying a paused plan restarts it, due now", [plan.status, plan.nextRunAt, isDue(plan, later)], ["active", new Date(later).toISOString(), true]);
  plan.status = "cancelled";
  check("a cancelled plan takes no payment", applyPayment(plan, "m4", later), false);

  // Overtakes: a rival named in more answers than you this month, who wasn't last month.
  const m = (self: number, rivals: Record<string, number>) => ({ at: "x", score: 0, named: self, read: 40, sov: [{ name: "Acme", answers: self, self: true as const }, ...Object.entries(rivals).map(([name, answers]) => ({ name, answers }))] });
  check("a rival passing you is an overtake", overtakers(m(8, { "Rival A Ltd": 12, "Rival B": 3 }), m(10, { "Rival A": 6, "Rival B": 2 })), ["Rival A Ltd"]);
  check("one already ahead last month isn't news", overtakers(m(8, { "Rival A": 12 }), m(10, { "Rival A": 14 })), []);
  check("no overtake on the first report", overtakers(m(8, { "Rival A": 12 }), undefined), []);
  const e = entryFrom(SAMPLE_AUDIT);
  check("a month keeps the score, the named count and your share-of-voice row", [e.score, e.named, e.sov.some((x) => x.self)], [SAMPLE_AUDIT.score, SAMPLE_AUDIT.grid.flat().filter((c) => c?.named).length, true]);

  // The monthly email: the audit, framed as the month's report.
  const mail = auditEmail(SAMPLE_AUDIT, "o@acme.example", {
    monitor: { first: false, overtaken: ["Rival A"], history: [{ ...e, at: "2026-11-18T00:00:00Z", score: e.score - 9 }, e], nextReport: "18 January 2027", dashboardUrl: "https://example.test/monitor/t" },
  });
  check("its subject leads with the overtake", mail.subject.startsWith("Rival A overtook you · "), true);
  check("it shows the month by month trend, the plan page and no 30-day re-check", [mail.html.includes("Month by month"), mail.html.includes("Open your plan page"), mail.html.includes("30-day re-check")], [true, true, false]);
  check("its text version carries the alert and the next date", [mail.text.includes("ALERT: Rival A"), mail.text.includes("18 January 2027")], [true, true]);
  const firstMail = auditEmail(SAMPLE_AUDIT, "o@acme.example", { monitor: { first: true, overtaken: [], history: [e], nextReport: "18 January 2027", dashboardUrl: null } });
  check("the first report says it's the starting point", [firstMail.subject.startsWith("Your first Monitor report"), firstMail.html.includes("starting point")], [true, true]);

  // Links: signed, and one kind can't stand in for the other.
  const savedSecret = process.env.REPORT_SIGNING_SECRET;
  process.env.REPORT_SIGNING_SECRET = "selftest-monitor";
  const vt = viewToken("abc123def");
  check("the plan page link opens its plan", readView(vt)?.i, "abc123def");
  check("…and isn't an owner link", readAdmin(vt), null);
  if (savedSecret === undefined) delete process.env.REPORT_SIGNING_SECRET;
  else process.env.REPORT_SIGNING_SECRET = savedSecret;

  // Plans in the store: an in-memory stand-in for Upstash's REST API.
  const saved = { u: process.env.KV_REST_API_URL, t: process.env.KV_REST_API_TOKEN };
  process.env.KV_REST_API_URL = "https://example-store.upstash.io";
  process.env.KV_REST_API_TOKEN = "test-token";
  const kv = new Map<string, string>();
  const sets = new Map<string, Set<string>>();
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
    const [cmd, key, val] = JSON.parse(String(init?.body)) as string[];
    let result: unknown = null;
    if (cmd === "SET") { const nx = (JSON.parse(String(init?.body)) as string[]).includes("NX"); if (nx && kv.has(key)) result = null; else { kv.set(key, val); result = "OK"; } }
    else if (cmd === "GET") result = kv.get(key) ?? null;
    else if (cmd === "SADD") { sets.set(key, (sets.get(key) ?? new Set()).add(val)); result = 1; }
    else if (cmd === "SMEMBERS") result = Array.from(sets.get(key) ?? []);
    return new Response(JSON.stringify({ result }), { status: 200 });
  }) as typeof fetch;
  const stored = newPlan("shop.example", "x@shop.example", []);
  stored.history = Array.from({ length: 30 }, (_, i) => ({ at: `2027-01-${String((i % 28) + 1).padStart(2, "0")}`, score: i, named: 1, read: 40, sov: [], url: "https://example.test/audit/x" }));
  check("a plan is saved and read back", [await savePlan(stored), (await getPlan(stored.id))?.domain], [true, "shop.example"]);
  const back = await getPlan(stored.id);
  check("it keeps two years of months, and links for the last six", [back?.history.length, back?.history.filter((h) => h.url).length], [24, 6]);
  check("every plan is listed", (await allPlans())?.map((p) => p.id), [stored.id]);
  check("an id that isn't one is refused without asking the store", await getPlan("../../etc"), null);

  // A whole month, end to end: ChatGPT (simulated) answers, the plan's own
  // questions are asked, the paid credit is spent and the next date set.
  const savedOpenAi = process.env.OPENAI_API_KEY;
  const savedOthers = { g: process.env.GOOGLE_AI_API_KEY, a: process.env.ANTHROPIC_API_KEY, x: process.env.XAI_API_KEY };
  process.env.OPENAI_API_KEY = "sk-test";
  delete process.env.GOOGLE_AI_API_KEY;
  delete process.env.ANTHROPIC_API_KEY;
  delete process.env.XAI_API_KEY;
  const asked: string[] = [];
  const kvFetch = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (url.startsWith("https://api.openai.com")) {
      const body = JSON.parse(String(init?.body)) as { messages: { role: string; content: string }[] };
      const q = body.messages.at(-1)!.content;
      asked.push(q);
      return answer(`For that, try Rival A, then Shop Example, then Rival B.`);
    }
    return kvFetch(input, init);
  }) as typeof fetch;
  const month = newPlan("shop.example", "x@shop.example", ["Rival A"]);
  month.profile = { brand: "Shop Example", category: "a shop", location: null, questions: ["best shop near me?", "where to buy things?"] };
  applyPayment(month, "first", Date.now() - 1000);
  await savePlan(month);
  const outcome = await runMonthly(month);
  const after1 = await getPlan(month.id);
  check("a paid month runs on the plan's own questions", [outcome, asked.filter((q) => q.includes("best shop near me?") || q.includes("where to buy things?")).length >= 2], ["unsent", true]);
  check("…spends the credit, keeps the month and sets the next date a month on", [after1?.credits, after1?.history.length, after1 ? Math.round((Date.parse(after1.nextRunAt!) - Date.now()) / MON_DAY) : null], [0, 1, Math.round((nextMonth(Date.now()) - Date.now()) / MON_DAY)]);
  check("…and the month has a score and who got named", [typeof after1?.history[0].score, after1?.history[0].sov.some((x) => x.name.includes("Rival A"))], ["number", true]);
  check("an unpaid plan isn't due, so the clock won't run it again", isDue(after1!, Date.now()), false);
  globalThis.fetch = kvFetch;
  if (savedOpenAi === undefined) delete process.env.OPENAI_API_KEY; else process.env.OPENAI_API_KEY = savedOpenAi;
  for (const [k, v] of [["GOOGLE_AI_API_KEY", savedOthers.g], ["ANTHROPIC_API_KEY", savedOthers.a], ["XAI_API_KEY", savedOthers.x]] as const) {
    if (v === undefined) delete process.env[k]; else process.env[k] = v;
  }
  globalThis.fetch = realFetch;
  if (saved.u === undefined) delete process.env.KV_REST_API_URL; else process.env.KV_REST_API_URL = saved.u;
  if (saved.t === undefined) delete process.env.KV_REST_API_TOKEN; else process.env.KV_REST_API_TOKEN = saved.t;
}

if (process.env.SELFTEST_FIXTURES) writeFileSync(process.env.SELFTEST_FIXTURES, JSON.stringify(fixtures));

console.log(failures ? `\n${failures} FAILED\n` : "\nall passed\n");
process.exit(failures ? 1 : 0);
