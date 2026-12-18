import { AUDIT_PRICE } from "@/lib/prices";
import type { ScanReport } from "./scan/types";
import { toneCounts, type AuditReport } from "./scan/audit";
import { fixesFor } from "./scan/fixes";
import { resultLabel, toneLabel, verdictFor } from "./scan/verdict";
import { SITE_URL } from "./site";
import { BRAND, BRAND_SHORT } from "./theme";
import { PAYMENT_LINK_FROM, PAYMENT_LINK_WITHIN, auditBuyPath } from "./order";
import type { Mail } from "./mail";
import type { MonthEntry } from "./monitor/plans";

/**
 * The two emails the site sends: a visitor's report, and a lead notification
 * for the owner.
 *
 * Email clients are not browsers — Gmail strips <style> blocks in places,
 * Outlook ignores most of CSS — so this is deliberately old-fashioned: tables
 * for layout, every style inline, system fonts, a light background that
 * survives dark-mode inversion. Every value that came from a visitor or a
 * model is escaped; an evidence quote is model output and can contain
 * anything.
 */

const esc = (v: unknown) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

const C = {
  bg: "#f8fafc",
  card: "#ffffff",
  ink: "#0f172a",
  muted: "#4a566b",
  faint: "#5b6577", // 5.5:1 on white, 4.8:1 on the grey panels (#7b8799 was 3.9:1)
  line: "#e2e8f0",
  lime: "#c4b5fd",
  limeInk: "#5b21b6",
  limeSoft: "#ede9fe",
  grey: "#f1f5f9",
};
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";
const HOST = SITE_URL.replace(/^https?:\/\//, "");

function shell(preheader: string, body: string, footer: string): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(BRAND)}</title></head>
<body style="margin:0;padding:0;background:${C.bg};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.bg};">
<tr><td align="center" style="padding:28px 12px 36px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
<tr><td style="padding:0 6px 16px;font-family:${FONT};font-size:17px;font-weight:800;color:${C.ink};letter-spacing:-0.01em;">
<a href="${SITE_URL}" style="color:${C.ink};text-decoration:none;"><img src="${SITE_URL}/media/brand-mark.png" width="32" height="32" alt="" style="display:inline-block;vertical-align:middle;border:0;margin:0 9px 0 0;">${esc(BRAND_SHORT)} <span style="background:${C.lime};padding:1px 5px;border-radius:4px;">AI</span></a></td></tr>
<tr><td style="background:${C.card};border:1px solid ${C.line};border-radius:16px;padding:30px 28px;font-family:${FONT};color:${C.ink};">
${body}
</td></tr>
<tr><td style="padding:18px 8px 0;font-family:${FONT};font-size:12.5px;line-height:1.6;color:${C.faint};">${footer}</td></tr>
</table></td></tr></table></body></html>`;
}

const eyebrow = (t: string) =>
  `<div style="font-family:${MONO};font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:${C.faint};margin:0 0 10px;">${esc(t)}</div>`;

const heading = (t: string) =>
  `<div style="font-size:17px;font-weight:700;color:${C.ink};margin:30px 0 12px;padding-top:24px;border-top:1px solid ${C.line};">${esc(t)}</div>`;

const button = (href: string, label: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 4px;"><tr>
<td style="background:${C.ink};border-radius:11px;"><a href="${esc(href)}" style="display:inline-block;padding:14px 22px;font-family:${FONT};font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;">${esc(label)}</a></td>
</tr></table>`;

const pct = (n: number) => `${Math.round(n * 100)}%`;
const hasCategory = (c: string) => c && c !== "its category";

function assistantRows(r: ScanReport, who: "you" | "them" = "you"): string {
  return r.results
    .map((p) => {
      const l = resultLabel(p);
      const badge = `<span style="display:inline-block;white-space:nowrap;font-size:12.5px;font-weight:700;padding:4px 10px;border-radius:999px;${
        l.named ? `background:${C.limeSoft};color:${C.limeInk};` : `background:${C.grey};color:${C.muted};`
      }">${esc(l.text)}</span>`;
      const detail =
        p.status === "unavailable"
          ? esc(p.note ?? "")
          : p.status === "absent"
            ? `Did not name ${who} for any question we asked.`
            : `Named ${who} in ${pct(p.hitRate)} of the questions we asked.`;
      const quote =
        l.named && p.evidence
          ? `<div style="margin:8px 0 0;padding:2px 0 2px 10px;border-left:3px solid ${C.lime};font-size:13.5px;line-height:1.5;color:${C.muted};font-style:italic;">“${esc(p.evidence)}”</div>`
          : "";
      return `<tr><td style="padding:12px 0;border-bottom:1px solid ${C.line};vertical-align:top;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="font-size:15px;font-weight:700;color:${C.ink};vertical-align:top;">${esc(p.name)}</td>
<td align="right" style="vertical-align:top;">${badge}</td></tr></table>
<div style="font-size:13.5px;line-height:1.5;color:${C.faint};margin-top:3px;">${detail}</div>${toneHtml(p.tone)}${quote}</td></tr>`;
    })
    .join("");
}

/** "Positive tone" and the like, under an assistant's result; nothing when there's no tone. */
function toneHtml(tone: string | null | undefined): string {
  const t = toneLabel(tone);
  return t ? `<div style="margin-top:7px;">${pill(t.text, t.kind)}</div>` : "";
}

/** The tone label for the plain-text emails: " · Positive tone", or nothing. */
const toneText = (tone: string | null | undefined) => {
  const t = toneLabel(tone);
  return t ? ` · ${t.text}` : "";
};

function fixesHtml(r: ScanReport): string {
  return fixesFor(r)
    .map(
      (f, i) => `<tr><td style="vertical-align:top;padding:0 12px 16px 0;width:28px;">
<div style="width:26px;height:26px;line-height:26px;text-align:center;border-radius:999px;background:${C.lime};color:${C.ink};font-size:13px;font-weight:800;">${i + 1}</div></td>
<td style="vertical-align:top;padding:0 0 16px;"><div style="font-size:15px;font-weight:700;color:${C.ink};margin:2px 0 4px;">${esc(f.title)}</div>
<div style="font-size:14px;line-height:1.6;color:${C.muted};">${esc(f.body)}</div></td></tr>`,
    )
    .join("");
}

/** The websites behind the answers — and whether the business's own site was one. */
function sourcesHtml(r: ScanReport): string {
  if (!r.sources?.length) return "";
  const chips = r.sources
    .map(
      (x) =>
        `<span style="display:inline-block;border:1px solid ${C.line};border-radius:999px;padding:4px 12px;margin:0 6px 8px 0;font-size:13.5px;color:${C.ink};">${esc(x.domain)}${x.count > 1 ? ` <b style="color:${C.limeInk};">×${x.count}</b>` : ""}</span>`,
    )
    .join("");
  return `${heading("Where the answers came from")}
<p style="font-size:14px;line-height:1.6;color:${C.muted};margin:0 0 10px;">${
    r.selfCited
      ? "Your own website is one of the sources the assistants used. These are the others:"
      : `The assistants built their answers from these websites — <strong style="color:${C.ink};">${esc(r.domain)} isn’t one of them</strong>. Being mentioned on pages like these is what moves AI recommendations.`
  }</p><div>${chips}</div>`;
}

/** "Named by 2 of 4 assistants", or for a free scan that asked one: "named by Google Gemini". */
function summaryText(r: ScanReport): string {
  const checked = r.results.filter((x) => x.status !== "unavailable");
  if (checked.length === 1) {
    return `${r.brand} is ${r.mentionCount ? "named" : "not named"} by ${checked[0].name}. The free scan asks ${checked[0].name}; the full audit asks ChatGPT, Claude and Grok too.`;
  }
  return `${r.brand} is named by ${r.mentionCount} of ${r.checkedCount} AI assistants we checked.`;
}
const summaryHtml = (r: ScanReport) =>
  esc(summaryText(r)).replace(esc(r.brand), `<strong>${esc(r.brand)}</strong>`);

/** The report a visitor asked for — the same findings they saw on screen. */
export function reportEmail(r: ScanReport, to: string, opts: { requested?: boolean } = {}): Mail {
  const verdict = verdictFor(r);
  const subject = `Your AI visibility report: ${r.domain} scored ${r.score}/100`;
  const preheader = `${r.brand} is named by ${r.mentionCount} of ${r.checkedCount} AI assistants. ${verdict}`;
  const contact = `${SITE_URL}/contact?plan=done-for-you&domain=${encodeURIComponent(r.domain)}`;
  const audit = `${SITE_URL}${auditBuyPath(r.domain)}`;
  const checkedNames = r.results.filter((x) => x.status !== "unavailable").map((x) => x.name);
  const date = new Date(r.generatedAt).toUTCString().slice(5, 16);

  const body = `${eyebrow(opts.requested ? "The scan you asked for" : "AI visibility report")}
<div style="font-size:26px;font-weight:800;letter-spacing:-0.02em;color:${C.ink};margin:0;">${esc(r.domain)}</div>
<div style="font-size:14px;color:${C.faint};margin:4px 0 22px;">${esc(r.brand)}${hasCategory(r.category) ? ` · ${esc(r.category)}` : ""}</div>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="font-size:60px;font-weight:800;line-height:1;letter-spacing:-0.03em;color:${C.ink};padding-right:14px;vertical-align:bottom;">${r.score}</td>
<td style="vertical-align:bottom;padding-bottom:6px;"><div style="font-size:14px;color:${C.faint};">out of 100</div>
<div style="margin-top:5px;"><span style="display:inline-block;background:${C.lime};color:${C.ink};font-size:12.5px;font-weight:800;padding:3px 10px;border-radius:999px;">${esc(r.grade)}</span></div></td>
</tr></table>
<p style="font-size:16px;line-height:1.6;color:${C.ink};margin:20px 0 0;">${summaryHtml(r)} ${esc(verdict)}</p>
${heading("How each assistant answered")}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${assistantRows(r)}</table>
${sourcesHtml(r)}
${heading("What to fix first")}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${fixesHtml(r)}</table>
${
  r.questions.length
    ? `${heading("The questions we asked")}<ul style="margin:0;padding-left:20px;font-size:14px;line-height:1.7;color:${C.muted};">${r.questions
        .map((q) => `<li>${esc(q)}</li>`)
        .join("")}</ul>`
    : ""
}
${
  r.topCompetitors.length
    ? `${heading("Recommended instead of you")}<div style="font-size:14px;line-height:1.7;color:${C.muted};">${r.topCompetitors
        .map(
          (c) =>
            `<span style="display:inline-block;border:1px solid ${C.line};border-radius:999px;padding:4px 12px;margin:0 6px 8px 0;color:${C.ink};">${esc(c)}</span>`,
        )
        .join("")}</div>`
    : ""
}
${heading("Want the full picture?")}
<p style="font-size:14.5px;line-height:1.6;color:${C.muted};margin:0;">The <strong style="color:${C.ink};">AI Visibility Audit</strong> asks ChatGPT, Gemini, Claude and Grok ten questions each, opens the websites behind their answers to show why they pick your competitors, fact-checks what each one says about you, and writes your fixes out ready to paste — ${AUDIT_PRICE}, once, with a re-check 30 days later. <a href="${SITE_URL}/sample-audit" style="color:${C.limeInk};font-weight:700;">See a complete sample</a>.</p>
${button(audit, `Get the full audit — ${AUDIT_PRICE} →`)}
<div style="font-size:13.5px;color:${C.faint};margin-top:10px;">Rather we fixed it for you? <a href="${contact}" style="color:${C.limeInk};">Talk to us about done-for-you</a>.</div>`;

  const footer = `Scanned ${esc(date)}: ${esc(checkedNames.join(", "))}${
    r.questions.length ? `, each asked the same ${r.questions.length} questions` : ""
  }. Answers change as the models update, so a re-scan next month may differ.<br><br>
You’re getting this because you asked for this report on <a href="${SITE_URL}" style="color:${C.faint};">${esc(HOST)}</a>. It’s a one-off email — you are not on a mailing list. Reply if you’d like to talk it through with a person.`;

  const text = [
    `AI visibility report: ${r.domain}`,
    `Score: ${r.score}/100 (${r.grade})`,
    `${summaryText(r)} ${verdict}`,
    "",
    "HOW EACH ASSISTANT ANSWERED",
    ...r.results.map((p) => {
      const l = resultLabel(p);
      return `- ${p.name}: ${l.text}${p.status === "cited" || p.status === "mentioned" ? ` (named in ${pct(p.hitRate)} of questions)${toneText(p.tone)}` : ""}`;
    }),
    ...(r.sources?.length
      ? ["", "WHERE THE ANSWERS CAME FROM", ...r.sources.map((x) => `- ${x.domain}${x.count > 1 ? ` (×${x.count})` : ""}`), r.selfCited ? "Your own website is one of them." : `${r.domain} isn't one of them.`]
      : []),
    "",
    "WHAT TO FIX FIRST",
    ...fixesFor(r).map((f, i) => `${i + 1}. ${f.title}\n   ${f.body}`),
    ...(r.questions.length ? ["", "THE QUESTIONS WE ASKED", ...r.questions.map((q) => `- ${q}`)] : []),
    ...(r.topCompetitors.length ? ["", "RECOMMENDED INSTEAD OF YOU", r.topCompetitors.join(", ")] : []),
    "",
    `Want the full picture? The ${AUDIT_PRICE} AI Visibility Audit asks ten questions, tracks up to five competitors and gives you a full fix plan: ${audit}`,
    `Rather we fixed it for you? ${contact}`,
    "",
    `You asked for this report on ${HOST}. It's a one-off email — you are not on a mailing list.`,
  ].join("\n");

  return { to, subject, html: shell(preheader, body, footer), text };
}

export type LeadKind = "newsletter" | "contact" | "scan_report" | "scan_request" | "order" | "waitlist";

export type LeadForEmail = {
  kind: LeadKind;
  email: string;
  name: string;
  company: string;
  message: string;
  at: string;
};

const LEAD_TITLE: Record<LeadKind, string> = {
  scan_report: "Someone unlocked their full report",
  scan_request: "Someone asked for a scan",
  contact: "New enquiry",
  newsletter: "Newsletter signup",
  order: "New paid order",
  waitlist: "Monitor waitlist signup",
};

/**
 * The owner's copy of a lead. Reply-To is the visitor, so answering the lead
 * is one click from the inbox.
 */
/** Under the owner's "run their scan" button: when to press it, and what it does. */
const RESCAN_NOTE =
  "Press this once the assistants answer again (Gemini's free quota resets every day at midnight US Pacific time). It opens a confirmation page, runs the scan in about 30 seconds and emails them the report. The link works for 7 days.";

export function leadEmail(
  lead: LeadForEmail,
  to: string,
  extra: {
    report?: ScanReport | null;
    visitorEmailed?: boolean;
    note?: string | null;
    /** Orders: the one-click link that runs the audit and emails it. */
    runUrl?: string | null;
    offer?: string | null;
    /** Orders from /order: not paid yet, so the owner sends a payment request first, for this price. */
    awaitingPayment?: boolean;
    price?: string | null;
    /** Orders: the competitors the customer wants compared. */
    competitors?: string[];
    /** Scan requests that couldn't run: the one-click link that runs the scan later and emails the visitor. */
    rescanUrl?: string | null;
  } = {},
): Mail {
  const r = extra.report ?? null;
  // What the owner does before pressing "run". An order from /order hasn't
  // been paid: the customer is waiting for a payment request.
  const awaiting = lead.kind === "order" && extra.awaitingPayment === true;
  const runNote = awaiting
    ? `Not paid yet. First send them a ${PAYMENT_LINK_FROM} payment request for ${extra.price ?? "the price"} (we told them it comes within ${PAYMENT_LINK_WITHIN}). Press the button once the payment has arrived.`
    : `Check the payment arrived in ${PAYMENT_LINK_FROM} first.`;
  const title = awaiting ? "New order: send the payment link" : LEAD_TITLE[lead.kind];
  const subject =
    lead.kind === "order"
      ? awaiting
        ? `🧾 New order, send the payment link: ${extra.offer ?? "AI Visibility Audit"} for ${lead.company || "a domain"} · ${lead.email}`
        : `💰 New order: ${extra.offer ?? "AI Visibility Audit"} for ${lead.company || "a domain"} · ${lead.email}`
      : lead.kind === "waitlist"
        ? `Monitor waitlist: ${lead.email}`
        : lead.kind === "scan_report"
      ? `🔥 Report unlocked: ${lead.company || "a domain"}${r ? ` scored ${r.score}/100` : ""} · ${lead.email}`
      : lead.kind === "scan_request"
        ? `🔥 Scan requested: ${lead.company || "a domain"} · ${lead.email}`
        : lead.kind === "contact"
          ? `New enquiry from ${lead.name || lead.email}${lead.company ? ` (${lead.company})` : ""}`
          : `Newsletter signup: ${lead.email}`;

  const fields: [string, string][] = [
    ["Email", `<a href="mailto:${esc(lead.email)}" style="color:${C.limeInk};">${esc(lead.email)}</a>`],
    ...(lead.name ? ([["Name", esc(lead.name)]] as [string, string][]) : []),
    ...(extra.offer ? ([["Ordered", esc(extra.offer)]] as [string, string][]) : []),
    ...(extra.competitors?.length ? ([["Competitors", esc(extra.competitors.join(", "))]] as [string, string][]) : []),
    ...(lead.kind === "order" ? ([["Paid", awaiting ? `Not yet: send a ${esc(PAYMENT_LINK_FROM)} payment request` : "They say so: check it arrived"]] as [string, string][]) : []),
    ...(lead.company
      ? ([[lead.kind.startsWith("scan") || lead.kind === "order" ? "Domain" : "Company", esc(lead.company)]] as [string, string][])
      : []),
    ...(lead.message
      ? ([["Message", esc(lead.message).replace(/\n/g, "<br>")]] as [string, string][])
      : []),
    ["When", esc(new Date(lead.at).toUTCString())],
  ];
  if (lead.kind === "scan_report" || lead.kind === "scan_request") {
    fields.push([
      "Their report",
      extra.visitorEmailed
        ? "Emailed to them ✓"
        : esc(extra.note ?? "Not emailed — they saw it on screen."),
    ]);
  }

  const table = fields
    .map(
      ([k, v]) => `<tr><td style="padding:9px 14px 9px 0;border-bottom:1px solid ${C.line};font-size:13px;color:${C.faint};vertical-align:top;white-space:nowrap;">${esc(k)}</td>
<td style="padding:9px 0;border-bottom:1px solid ${C.line};font-size:14.5px;line-height:1.5;color:${C.ink};vertical-align:top;">${v}</td></tr>`,
    )
    .join("");

  const summary = r
    ? `${heading(`Their scan: ${r.score}/100 · ${r.grade}`)}
<p style="font-size:14.5px;line-height:1.6;color:${C.ink};margin:0 0 6px;"><strong>${esc(r.brand)}</strong> is named by ${r.mentionCount} of ${r.checkedCount} assistants. ${esc(verdictFor(r))}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${assistantRows(r, "them")}</table>
${r.topCompetitors.length ? `<p style="font-size:14px;line-height:1.6;color:${C.muted};margin:14px 0 0;"><strong style="color:${C.ink};">Named instead:</strong> ${esc(r.topCompetitors.join(", "))}</p>` : ""}`
    : "";

  const body = `${eyebrow(lead.kind === "newsletter" ? "Signup" : "New lead")}
<div style="font-size:22px;font-weight:800;letter-spacing:-0.01em;color:${C.ink};margin:0 0 18px;">${esc(title)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${table}</table>
${summary}
${
  extra.runUrl
    ? `${button(extra.runUrl, "Run the audit and email it to them →")}
<p style="font-size:13.5px;line-height:1.6;color:${C.faint};margin:8px 0 0;">${esc(runNote)} The button opens a confirmation page; the audit takes about a minute and they get it straight to their inbox, with a copy to you. The link works for 14 days.</p>`
    : ""
}
${
  extra.rescanUrl
    ? `${button(extra.rescanUrl, "Run their scan and email it →")}
<p style="font-size:13.5px;line-height:1.6;color:${C.faint};margin:8px 0 0;">${esc(RESCAN_NOTE)}</p>`
    : ""
}
${lead.kind === "newsletter" || lead.kind === "waitlist" ? "" : button(`mailto:${lead.email}`, `Reply to ${lead.name || lead.email} →`)}`;

  const text = [
    title,
    "",
    `Email: ${lead.email}`,
    ...(lead.name ? [`Name: ${lead.name}`] : []),
    ...(extra.offer ? [`Ordered: ${extra.offer}`] : []),
    ...(lead.company ? [`${lead.kind.startsWith("scan") || lead.kind === "order" ? "Domain" : "Company"}: ${lead.company}`] : []),
    ...(extra.competitors?.length ? [`Competitors: ${extra.competitors.join(", ")}`] : []),
    ...(lead.message ? [`Message: ${lead.message}`] : []),
    `When: ${new Date(lead.at).toUTCString()}`,
    ...(r
      ? [
          "",
          `Their scan: ${r.score}/100 (${r.grade}) — named by ${r.mentionCount} of ${r.checkedCount} assistants.`,
          ...r.results.map((p) => `- ${p.name}: ${resultLabel(p).text}`),
          ...(r.topCompetitors.length ? [`Named instead: ${r.topCompetitors.join(", ")}`] : []),
        ]
      : []),
    ...(lead.kind.startsWith("scan")
      ? ["", extra.visitorEmailed ? "Their report was emailed to them." : (extra.note ?? "Their report was not emailed.")]
      : []),
    ...(extra.runUrl ? ["", runNote, `Run the audit and email it to them: ${extra.runUrl}`] : []),
    ...(extra.rescanUrl ? ["", RESCAN_NOTE, `Run their scan and email it to them: ${extra.rescanUrl}`] : []),
    "",
    "Reply to this email to answer them directly.",
  ].join("\n");

  return {
    to,
    subject,
    replyTo: lead.email,
    html: shell(subject, body, `Sent by your site, ${esc(HOST)}. Reply to this email to answer the visitor directly.`),
    text,
  };
}

/* ------------------------------ orders ------------------------------- */

/**
 * What a customer gets the moment they tell us where to look. An order from
 * /order isn't paid yet (`awaitingPayment`): it says the payment request is
 * coming, and that the audit follows the payment.
 */
export function orderConfirmationEmail(
  to: string,
  domain: string,
  offer: "audit" | "done-for-you",
  opts: { awaitingPayment?: boolean } = {},
): Mail {
  const isAudit = offer === "audit";
  const awaiting = isAudit && opts.awaitingPayment === true;
  const subject = awaiting
    ? `Your AI visibility audit for ${domain}: payment link on its way`
    : isAudit
      ? `We’ve got your order — your AI visibility audit for ${domain}`
      : `Welcome aboard — next steps for ${domain}`;
  const what = `ten real buyer questions put to ChatGPT, Google Gemini, Claude and Grok, every answer read, and a fix plan built from what they said`;
  const first = awaiting
    ? `We’ve got your order for an AI Visibility Audit of <strong>${esc(domain)}</strong>: ${what}.`
    : isAudit
      ? `Your AI Visibility Audit for <strong>${esc(domain)}</strong> is being prepared: ${what}.`
      : `We’ll be in touch within one business day to get started on <strong>${esc(domain)}</strong>. The first step is a full audit, so we both know exactly where you stand before any work begins.`;
  const second = awaiting
    ? `Within ${PAYMENT_LINK_WITHIN} we’ll email you a secure payment link from ${esc(PAYMENT_LINK_FROM)}, our payment provider. You can pay by card or bank transfer, and you don’t need an account. Your audit arrives in this inbox within 24 hours of payment.`
    : isAudit
      ? "It will arrive in this inbox within 24 hours. If anything about your business has changed recently — a new location, a new service — just reply and tell us."
      : "If there is anything we should know first — competitors you worry about, services that matter most — just reply to this email.";
  const body = `${eyebrow(isAudit ? "Order received" : "You’re in")}
<div style="font-size:24px;font-weight:800;letter-spacing:-0.01em;color:${C.ink};margin:0 0 14px;">Thank you.</div>
<p style="font-size:15.5px;line-height:1.65;color:${C.ink};margin:0 0 12px;">${first}</p>
<p style="font-size:15.5px;line-height:1.65;color:${C.ink};margin:0;">${second}</p>${
    awaiting
      ? `\n<p style="font-size:14px;line-height:1.6;color:${C.muted};margin:12px 0 0;">Nothing is charged until you pay that link. If anything about your business has changed recently, a new location or a new service, just reply and tell us.</p>`
      : ""
  }`;
  const text = awaiting
    ? `Thank you. We've got your order for an AI Visibility Audit of ${domain}: ten real buyer questions put to ChatGPT, Google Gemini, Claude and Grok. Within ${PAYMENT_LINK_WITHIN} we'll email you a secure payment link from ${PAYMENT_LINK_FROM} (card or bank transfer, no account needed). Your audit arrives within 24 hours of payment. Nothing is charged until you pay that link.`
    : isAudit
      ? `Thank you. Your AI Visibility Audit for ${domain} is being prepared: ten real buyer questions put to ChatGPT, Google Gemini, Claude and Grok. It will arrive in this inbox within 24 hours. Reply if anything about your business has changed recently.`
      : `Thank you. We'll be in touch within one business day to get started on ${domain}, beginning with a full audit. Reply with anything we should know first.`;
  return {
    to,
    subject,
    html: shell(subject, body, `Questions? Just reply to this email — it reaches a person.`),
    text,
  };
}

/**
 * A short note to a customer: Monitor's sign-up, pause and cancel messages.
 * Paragraphs are trusted HTML: escape anything from a visitor first.
 */
export function customerNoteEmail(
  to: string,
  n: { subject: string; eyebrow: string; title: string; paragraphs: string[]; action?: { href: string; label: string } },
): Mail {
  const body = `${eyebrow(n.eyebrow)}
<div style="font-size:24px;font-weight:800;letter-spacing:-0.01em;color:${C.ink};margin:0 0 14px;">${esc(n.title)}</div>
${n.paragraphs.map((t) => `<p style="font-size:15.5px;line-height:1.65;color:${C.ink};margin:0 0 12px;">${t}</p>`).join("\n")}
${n.action ? button(n.action.href, n.action.label) : ""}`;
  const strip = (h: string) => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const text = [n.title, "", ...n.paragraphs.map(strip), ...(n.action ? ["", `${n.action.label} ${n.action.href}`] : [])].join("\n\n");
  return { to, subject: n.subject, html: shell(n.subject, body, "Questions? Just reply to this email — it reaches a person."), text };
}

/** What a customer gets the moment they sign up for Monitor: the payment link is coming. */
export function monitorSignupEmail(to: string, domain: string, price: string): Mail {
  return customerNoteEmail(to, {
    subject: `Monitor for ${domain}: payment link on its way`,
    eyebrow: "Monitor",
    title: "Thank you. You’re signed up.",
    paragraphs: [
      `We’ve got your Monitor sign-up for <strong>${esc(domain)}</strong>: every month, ten real buyer questions put to ChatGPT, Google Gemini, Claude and Grok, and a report on what moved and who passed you.`,
      `Within ${PAYMENT_LINK_WITHIN} we’ll email you a secure ${esc(PAYMENT_LINK_FROM)} payment link for the first month (${esc(price)}). Pay by card or bank transfer, no account needed. Your first report arrives within 24 hours of payment.`,
      `After that we send a payment link each month, a few days before your next report. Nothing renews by itself, and you can stop any time.`,
    ],
  });
}

/**
 * A short note to the owner about something that needs a person, such as the
 * scan alerts in lib/alerts.ts. Plain rows and sentences, one optional button.
 */
export function noticeEmail(
  to: string,
  n: {
    subject: string;
    title: string;
    rows?: [string, string][];
    lines: string[];
    /** Text to copy exactly, shown in a monospace box after the lines. */
    code?: string;
    action?: { href: string; label: string };
    replyTo?: string;
  },
): Mail {
  const rows = (n.rows ?? [])
    .map(
      ([k, v]) => `<tr><td style="padding:9px 14px 9px 0;border-bottom:1px solid ${C.line};font-size:13px;color:${C.faint};vertical-align:top;white-space:nowrap;">${esc(k)}</td>
<td style="padding:9px 0;border-bottom:1px solid ${C.line};font-size:14.5px;line-height:1.5;color:${C.ink};vertical-align:top;">${esc(v)}</td></tr>`,
    )
    .join("");
  const body = `${eyebrow("Needs you")}
<div style="font-size:22px;font-weight:800;letter-spacing:-0.01em;color:${C.ink};margin:0 0 18px;">${esc(n.title)}</div>
${rows ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px;">${rows}</table>` : ""}
${n.lines.map((l) => `<p style="font-size:15px;line-height:1.6;color:${C.ink};margin:0 0 10px;">${esc(l)}</p>`).join("")}
${n.code ? `<pre style="font-family:Menlo,Consolas,monospace;font-size:12.5px;line-height:1.5;color:${C.ink};background:#f2f5f9;border:1px solid ${C.line};border-radius:10px;padding:12px 14px;white-space:pre-wrap;word-break:break-word;margin:6px 0 16px;">${esc(n.code)}</pre>` : ""}
${n.action ? button(n.action.href, n.action.label) : ""}`;
  const text = [n.title, "", ...(n.rows ?? []).map(([k, v]) => `${k}: ${v}`), ...(n.rows?.length ? [""] : []), ...n.lines, ...(n.code ? ["", n.code] : []), ...(n.action ? ["", `${n.action.label} ${n.action.href}`] : [])].join("\n");
  return {
    to,
    subject: n.subject,
    ...(n.replyTo ? { replyTo: n.replyTo } : {}),
    html: shell(n.title, body, `Sent by your site, ${esc(HOST)}.`),
    text,
  };
}

const SHORT: Record<string, string> = { "Google Gemini": "Gemini" };

function cellHtml(c: AuditReport["grid"][number][number]): string {
  if (!c) return `<span style="color:${C.faint};font-size:12px;">n/a</span>`;
  if (!c.named) return `<span style="color:${C.faint};font-size:14px;">—</span>`;
  const bad = c.tone === "negative";
  return `<span style="display:inline-block;min-width:26px;background:${bad ? "#fde8e4" : C.limeSoft};color:${bad ? "#9f2d1b" : C.limeInk};font-size:12px;font-weight:800;padding:3px 6px;border-radius:999px;"${bad ? ' title="Named in a negative light"' : ""}>${c.rank != null ? `#${c.rank}` : "✓"}</span>`;
}

const pre = (code: string) =>
  `<pre style="margin:8px 0 6px;padding:14px 16px;background:${C.grey};border:1px solid ${C.line};border-radius:10px;font-family:${MONO};font-size:12px;line-height:1.55;color:${C.ink};white-space:pre-wrap;word-break:break-word;overflow-wrap:anywhere;">${esc(code)}</pre>`;
const small = (html: string, extra = "") => `<p style="font-size:13.5px;line-height:1.6;color:${C.muted};margin:0 0 10px;${extra}">${html}</p>`;
const pill = (label: string, tone: "good" | "bad" | "plain") =>
  `<span style="display:inline-block;white-space:nowrap;font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px;${
    tone === "good" ? `background:${C.limeSoft};color:${C.limeInk};` : tone === "bad" ? `background:#fde8e4;color:#9f2d1b;` : `background:${C.grey};color:${C.muted};`
  }">${esc(label)}</span>`;

/** Then vs now, on a 30-day re-check. */
function progressHtml(a: AuditReport, namedAnswers: number, monthly = false): string {
  const p = a.previous;
  if (!p) return "";
  const diff = a.score - p.score;
  const sign = diff > 0 ? `+${diff}` : String(diff);
  return `${heading(monthly ? "Since last month" : "30 days on: what moved")}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td style="padding:8px 0;border-bottom:1px solid ${C.line};font-size:14px;color:${C.muted};">Score</td><td align="right" style="padding:8px 0;border-bottom:1px solid ${C.line};font-size:15px;font-weight:800;">${p.score} → ${a.score} <span style="color:${diff >= 0 ? C.limeInk : "#9f2d1b"};">(${sign})</span></td></tr>
<tr><td style="padding:8px 0;font-size:14px;color:${C.muted};">Answers that named you</td><td align="right" style="padding:8px 0;font-size:15px;font-weight:800;">${p.namedAnswers} of ${p.answersRead} → ${namedAnswers} of ${a.answersRead}</td></tr>
</table>${small(`${monthly ? "Last report" : "First audit"}: ${esc(new Date(p.at).toUTCString().slice(5, 16))}. Same questions, same assistants.`, "margin-top:8px;")}`;
}

/** The citation gap: the pages behind the answers, and who they name. */
function citationGapHtml(a: AuditReport): string {
  if (!a.sources.length) return "";
  const read = a.sources.filter((s) => s.mentionsYou != null);
  const withYou = read.filter((s) => s.mentionsYou).length;
  const lead = a.topCompetitors[0];
  const leadOn = lead ? read.filter((s) => s.mentions?.includes(lead)).length : 0;
  const intro =
    read.length > 0
      ? `These are the websites the assistants read before answering your buyers. <strong style="color:${C.ink};">${withYou} of ${read.length}</strong> we opened name you${
          lead && leadOn > withYou ? `; <strong style="color:${C.ink};">${esc(lead)}</strong> is on ${leadOn}` : ""
        }. Getting onto the pages marked “No” is the most direct way to change what the assistants say.`
      : "These are the websites the assistants read before answering your buyers. Getting mentioned on them is the most direct way to change what the assistants say.";
  const rows = a.sources
    .map((s) => {
      const you = s.mentionsYou === true ? pill("Yes", "good") : s.mentionsYou === false ? pill("No", "bad") : `<span style="font-size:12px;color:${C.faint};">not checked</span>`;
      const instead = s.mentions?.length ? esc(s.mentions.join(", ")) : `<span style="color:${C.faint};">—</span>`;
      return `<tr><td style="padding:9px 8px 9px 0;border-top:1px solid ${C.line};font-size:13.5px;"><a href="${esc(s.url)}" style="color:${C.ink};font-weight:700;text-decoration:none;">${esc(s.domain)}</a>${s.count > 1 ? ` <span style="color:${C.faint};font-size:12px;">×${s.count}</span>` : ""}</td>
<td style="padding:9px 8px;border-top:1px solid ${C.line};" align="center">${you}</td>
<td style="padding:9px 0 9px 8px;border-top:1px solid ${C.line};font-size:12.5px;line-height:1.45;color:${C.muted};">${instead}</td></tr>`;
    })
    .join("");
  return `${heading("Why the assistants pick your competitors")}${small(intro)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<th style="text-align:left;padding:6px 8px 6px 0;font-size:11px;color:${C.muted};">Website (× answers it fed)</th>
<th style="padding:6px 8px;font-size:11px;color:${C.muted};">Names you?</th>
<th style="text-align:left;padding:6px 0 6px 8px;font-size:11px;color:${C.muted};">Names instead</th></tr>${rows}</table>
${a.selfCited ? small("Your own website was also one of the sources — keep it current; the assistants are reading it.", "margin-top:10px;") : small(`Your own website wasn’t among the sources for any answer.`, "margin-top:10px;")}`;
}

/** The fact-check: what each assistant believes, against the website. */
function truthHtml(a: AuditReport): string {
  const t = a.truth;
  if (!t?.results.length) return "";
  const order = { conflicts: 0, not_on_site: 1, matches: 2 } as const;
  const blocks = t.results
    .map((r) => {
      const claims = [...r.claims].sort((x, y) => order[x.verdict] - order[y.verdict]).slice(0, 6);
      const lines = claims
        .map((c) => {
          const tag = c.verdict === "conflicts" ? pill("Wrong", "bad") : c.verdict === "matches" ? pill("Right", "good") : pill("Not on your site", "plain");
          const site = c.verdict === "conflicts" && c.siteSays ? `<div style="font-size:12.5px;color:${C.muted};margin-top:3px;">Your site says: ${esc(c.siteSays)}</div>` : "";
          return `<tr><td style="padding:7px 10px 7px 0;vertical-align:top;width:1%;">${tag}</td><td style="padding:7px 0;font-size:13.5px;line-height:1.5;color:${C.ink};">${esc(c.claim)}${site}</td></tr>`;
        })
        .join("");
      return `<div style="margin:0 0 16px;"><div style="font-size:14.5px;font-weight:700;color:${C.ink};">${esc(r.assistant)}</div>
<div style="font-size:13.5px;line-height:1.55;color:${C.muted};margin:3px 0 6px;">${esc(r.summary)}</div>
${lines ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${lines}</table>` : ""}</div>`;
    })
    .join("");
  const wrong = t.results.flatMap((r) => r.claims).filter((c) => c.verdict === "conflicts").length;
  return `${heading("What the assistants believe about you")}${small(
    t.siteRead
      ? wrong
        ? `We asked each assistant to describe your business, then checked every claim against your website. <strong style="color:${C.ink};">${wrong} ${wrong === 1 ? "claim contradicts" : "claims contradict"} your site</strong> — that is what buyers are being told.`
        : "We asked each assistant to describe your business, then checked every claim against your website. Nothing contradicted it."
      : "We asked each assistant to describe your business. Your homepage couldn’t be read, so these claims are unchecked — read them for anything wrong.",
  )}${blocks}`;
}

/** Fixes written out: llms.txt, JSON-LD, FAQ answers. */
function kitHtml(a: AuditReport): string {
  const k = a.kit;
  if (!k) return "";
  const host = a.domain;
  const faqs = k.faqs
    .map(
      (f) => `<div style="margin:0 0 12px;"><div style="font-size:14px;font-weight:700;color:${C.ink};">${esc(f.question)}</div>
<div style="font-size:13.5px;line-height:1.6;color:${C.muted};margin-top:3px;">${esc(f.answer)}</div></div>`,
    )
    .join("");
  return `${heading("Your fixes, written and ready to paste")}${small(
    k.fromSite
      ? "Written from your own website — nothing invented. Anything in [brackets] needs a fact only you have. The two files are attached to this email too."
      : "We couldn’t read your homepage, so these are templates: fill in the [brackets]. The two files are attached to this email too.",
  )}
<div style="font-size:14.5px;font-weight:700;color:${C.ink};margin:16px 0 2px;">1. llms.txt</div>${small(`Upload as <strong style="color:${C.ink};">${esc(host)}/llms.txt</strong> — a plain summary written for AI assistants.`, "margin:0;")}${pre(k.llmsTxt)}
<div style="font-size:14.5px;font-weight:700;color:${C.ink};margin:18px 0 2px;">2. Structured data (JSON-LD)</div>${small(`Paste into your homepage’s &lt;head&gt; inside <code style="font-family:${MONO};font-size:12px;">&lt;script type="application/ld+json"&gt;</code> — it states who you are and answers your buyers’ questions in a form machines read.`, "margin:0;")}${pre(k.jsonLd)}
<div style="font-size:14.5px;font-weight:700;color:${C.ink};margin:18px 0 8px;">3. Five answers to publish on your site</div>${small("The questions the assistants most often left you out of. Put them on an FAQ page, in your own words if you like.", "margin:0 0 12px;")}${faqs}
${k.missingFacts.length ? `<div style="font-size:14.5px;font-weight:700;color:${C.ink};margin:18px 0 6px;">4. Missing from your website</div>${small(`Buyers ask about these and your site doesn’t say: <strong style="color:${C.ink};">${esc(k.missingFacts.join(" · "))}</strong>. Add them and the assistants have something to quote.`)}` : ""}`;
}

/** The paid audit, as the customer receives it. */
/** What a Monitor month adds to the audit email. */
export type MonitorMonth = {
  /** The plan's first report: the starting point, nothing to compare yet. */
  first: boolean;
  /** Competitors who passed the customer this month (lib/monitor/run.ts). */
  overtaken: string[];
  /** Every month so far, this one last. */
  history: MonthEntry[];
  /** "18 January 2027" */
  nextReport: string;
  /** The customer's plan page: history and cancel. */
  dashboardUrl: string | null;
};

function monitorTopHtml(a: AuditReport, m: MonitorMonth): string {
  const alert = m.overtaken.length
    ? `<div style="margin:22px 0 0;padding:14px 16px;border-radius:12px;background:#fef2f2;border:1px solid #fecaca;">
<div style="font-size:15px;font-weight:800;color:#9f2d1b;margin:0 0 4px;">${esc(m.overtaken.join(", "))} overtook you this month</div>
<div style="font-size:14px;line-height:1.55;color:${C.ink};">${m.overtaken.length === 1 ? "It was" : "They were"} named in more of the answers than ${esc(a.brand)} this month, and ${m.overtaken.length === 1 ? "wasn’t" : "weren’t"} last month. The fix plan below shows what to change.</div></div>`
    : "";
  const intro = m.first
    ? small(
        `Welcome to Monitor. This first report is your starting point. On <strong style="color:${C.ink};">${esc(m.nextReport)}</strong> we ask the same ten questions again and show you what moved, and so on every month.`,
        "margin-top:16px;",
      )
    : "";
  return alert + intro;
}

function historyHtml(history: MonthEntry[]): string {
  if (history.length < 2) return "";
  const rows = history
    .slice(-6)
    .map((h, i, all) => {
      const last = i === all.length - 1;
      return `<tr><td style="padding:7px 0;border-bottom:1px solid ${C.line};font-size:13.5px;color:${C.muted};">${esc(new Date(h.at).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }))}</td>
<td style="padding:7px 0;border-bottom:1px solid ${C.line};width:100%;padding-left:12px;"><div style="background:${C.grey};border-radius:999px;height:8px;"><div style="width:${Math.max(2, h.score)}%;height:8px;border-radius:999px;background:${last ? C.limeInk : "#94a3b8"};"></div></div></td>
<td align="right" style="padding:7px 0 7px 12px;border-bottom:1px solid ${C.line};font-size:13.5px;white-space:nowrap;${last ? "font-weight:800;" : ""}color:${C.ink};">${h.score}/100</td></tr>`;
    })
    .join("");
  return `${heading("Month by month")}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>`;
}

function monitorPlanHtml(m: MonitorMonth): string {
  return `${heading("Your Monitor plan")}${small(
    `Your next report comes on <strong style="color:${C.ink};">${esc(m.nextReport)}</strong>.${m.dashboardUrl ? " Every month so far is on your plan page, and you can cancel there at any time." : " Reply to this email to cancel at any time."}`,
  )}${m.dashboardUrl ? `<a href="${esc(m.dashboardUrl)}" style="font-size:14.5px;font-weight:700;color:${C.ink};">Open your plan page →</a>` : ""}`;
}

export function auditEmail(
  a: AuditReport,
  to: string,
  opts: {
    recheckUrl?: string;
    recheckFrom?: string;
    /** The audit's own web page (lib/scan/audit-link.ts). */
    viewUrl?: string | null;
    /** The audit as a PDF, attached first. */
    pdf?: { filename: string; content: Buffer } | null;
    /** The customer's own review link (lib/review.ts). */
    reviewUrl?: string | null;
    /** A Monitor month (lib/monitor/run.ts): the same audit, framed as this month's report. */
    monitor?: MonitorMonth;
  } = {},
): Mail {
  const verdict = verdictFor(a);
  const m = opts.monitor;
  const month = new Date(a.generatedAt).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  const subject = m
    ? `${m.overtaken.length ? `${m.overtaken[0]} overtook you · ` : ""}${m.first ? "Your first Monitor report" : `Your ${month} AI visibility report`}: ${a.domain} scored ${a.score}/100`
    : `Your AI Visibility Audit: ${a.domain} scored ${a.score}/100`;
  const namedAnswers = a.grid.flat().filter((c) => c?.named).length;
  const preheader = `${a.brand} was named in ${namedAnswers} of ${a.answersRead} AI answers. ${verdict}`;
  const date = new Date(a.generatedAt).toUTCString().slice(5, 16);
  const dfy = `${SITE_URL}/contact?plan=done-for-you&domain=${encodeURIComponent(a.domain)}`;

  const counts = a.results.map((r, col) => {
    const cells = a.grid.map((row) => row[col]).filter((c) => c !== null);
    return { named: cells.filter((c) => c?.named).length, asked: cells.length };
  });
  const tones = toneCounts(a.grid);
  const toneRead = tones.positive + tones.neutral + tones.negative;
  const toneSummary = toneRead
    ? `How the ${toneRead} ${toneRead === 1 ? "answer" : "answers"} that named you talked about you: <strong style="color:${C.ink};">${tones.positive} positive</strong>, ${tones.neutral} neutral, ${
        tones.negative ? `<strong style="color:#9f2d1b;">${tones.negative} negative</strong>` : "0 negative"
      }.`
    : "";

  const rows = a.results
    .map((p, col) => {
      const l = resultLabel(p);
      const { named, asked } = counts[col];
      const badge = `<span style="display:inline-block;white-space:nowrap;font-size:12.5px;font-weight:700;padding:4px 10px;border-radius:999px;${
        l.named ? `background:${C.limeSoft};color:${C.limeInk};` : `background:${C.grey};color:${C.muted};`
      }">${esc(l.text)}</span>`;
      const detail =
        p.status === "unavailable"
          ? esc(p.note ?? "")
          : `Named you in ${named} of ${asked} questions${p.rank != null ? ` · best position #${p.rank}` : ""}.`;
      return `<tr><td style="padding:12px 0;border-bottom:1px solid ${C.line};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="font-size:15px;font-weight:700;color:${C.ink};">${esc(p.name)}</td><td align="right">${badge}</td></tr></table>
<div style="font-size:13.5px;color:${C.faint};margin-top:3px;">${detail}</div>${toneHtml(p.tone)}</td></tr>`;
    })
    .join("");

  const head = a.results
    .map((r) => `<th style="padding:6px 4px;font-size:11px;font-weight:700;color:${C.muted};text-align:center;">${esc(SHORT[r.name] ?? r.name)}</th>`)
    .join("");
  const gridRows = a.questions
    .map(
      (q, i) => `<tr><td style="padding:8px 8px 8px 0;border-top:1px solid ${C.line};font-size:12.5px;line-height:1.45;color:${C.ink};">${esc(q)}</td>${a.grid[i]
        .map((c) => `<td align="center" style="padding:8px 4px;border-top:1px solid ${C.line};">${cellHtml(c)}</td>`)
        .join("")}</tr>`,
    )
    .join("");

  const max = Math.max(1, ...a.shareOfVoice.map((s) => s.answers));
  const sov = a.shareOfVoice
    .map(
      (s) => `<tr><td style="padding:6px 10px 6px 0;font-size:13.5px;color:${C.ink};white-space:nowrap;${s.self ? "font-weight:800;" : ""}">${esc(s.name)}${s.self ? " (you)" : ""}</td>
<td style="padding:6px 0;width:100%;"><div style="background:${C.grey};border-radius:999px;height:10px;"><div style="width:${Math.max(2, Math.round((s.answers / max) * 100))}%;height:10px;border-radius:999px;background:${s.self ? C.lime : "#94a3b8"};"></div></div></td>
<td style="padding:6px 0 6px 10px;font-size:12.5px;color:${C.muted};white-space:nowrap;text-align:right;">${s.answers} · ${pct(s.share)}</td></tr>`,
    )
    .join("");

  const quotes = a.quotes
    .map(
      (q) => `<div style="margin:0 0 14px;padding:2px 0 2px 12px;border-left:3px solid ${C.lime};">
<div style="font-size:14px;line-height:1.55;color:${C.ink};font-style:italic;">“${esc(q.text)}”</div>
<div style="font-size:12px;color:${C.faint};margin-top:4px;">${esc(q.assistant)} · asked “${esc(q.question)}”</div></div>`,
    )
    .join("");

  const fixes = fixesFor(a, 5);
  const fixRows = fixes
    .map(
      (f, i) => `<tr><td style="vertical-align:top;padding:0 12px 16px 0;width:28px;">
<div style="width:26px;height:26px;line-height:26px;text-align:center;border-radius:999px;background:${C.lime};color:${C.ink};font-size:13px;font-weight:800;">${i + 1}</div></td>
<td style="vertical-align:top;padding:0 0 16px;"><div style="font-size:15px;font-weight:700;color:${C.ink};margin:2px 0 4px;">${esc(f.title)}</div>
<div style="font-size:14px;line-height:1.6;color:${C.muted};">${esc(f.body)}</div></td></tr>`,
    )
    .join("");

  const body = `${eyebrow(m ? `Monitor · ${month}` : "AI Visibility Audit")}
<div style="font-size:26px;font-weight:800;letter-spacing:-0.02em;color:${C.ink};margin:0;">${esc(a.domain)}</div>
<div style="font-size:14px;color:${C.faint};margin:4px 0 22px;">${esc(a.brand)}${hasCategory(a.category) ? ` · ${esc(a.category)}` : ""}</div>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="font-size:60px;font-weight:800;line-height:1;letter-spacing:-0.03em;color:${C.ink};padding-right:14px;vertical-align:bottom;">${a.score}</td>
<td style="vertical-align:bottom;padding-bottom:6px;"><div style="font-size:14px;color:${C.faint};">out of 100</div>
<div style="margin-top:5px;"><span style="display:inline-block;background:${C.lime};color:${C.ink};font-size:12.5px;font-weight:800;padding:3px 10px;border-radius:999px;">${esc(a.grade)}</span></div></td>
</tr></table>
<p style="font-size:16px;line-height:1.6;color:${C.ink};margin:20px 0 0;"><strong>${esc(a.brand)}</strong> was named in <strong>${namedAnswers} of ${a.answersRead}</strong> answers, across ${a.questions.length} buyer questions and ${a.checkedCount} AI assistants. ${esc(verdict)}</p>
${opts.viewUrl ? button(opts.viewUrl, "Open your audit online →") : ""}${
    opts.viewUrl || opts.pdf
      ? small(
          [
            opts.viewUrl ? "Your audit has its own page: come back to it, or forward it to whoever updates your website." : "",
            opts.pdf ? "It is attached as a PDF too, for printing or your files." : "",
          ]
            .filter(Boolean)
            .join(" "),
          "margin-top:10px;",
        )
      : ""
  }
${m ? monitorTopHtml(a, m) : ""}
${progressHtml(a, namedAnswers, Boolean(m))}
${m ? historyHtml(m.history) : ""}
${heading("How each assistant answered")}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>
${toneSummary ? small(toneSummary, "margin-top:12px;") : ""}
${heading("Question by question")}
<p style="font-size:13px;color:${C.faint};margin:-4px 0 10px;">#1 = named first · ✓ = named · — = not named · n/a = no answer this time${tones.negative ? " · red = named in a negative light" : ""}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><th style="text-align:left;padding:6px 8px 6px 0;font-size:11px;font-weight:700;color:${C.muted};">Question</th>${head}</tr>${gridRows}</table>
${heading("Share of voice")}
<p style="font-size:13px;color:${C.faint};margin:-4px 0 10px;">How many of the ${a.answersRead} answers named each business.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${sov}</table>
${quotes ? `${heading("Where you were named")}${quotes}` : ""}
${citationGapHtml(a)}
${truthHtml(a)}
${heading("Your fix plan")}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${fixRows}</table>
${kitHtml(a)}
${
  opts.recheckUrl
    ? `${heading("Your 30-day re-check")}${small(
        `In 30 days we ask the same questions again and show you what moved. Your re-check opens on <strong style="color:${C.ink};">${esc(opts.recheckFrom ?? "")}</strong> — this link starts it:`,
      )}<a href="${esc(opts.recheckUrl)}" style="font-size:14.5px;font-weight:700;color:${C.ink};">Run my 30-day re-check →</a>`
    : ""
}
${m ? monitorPlanHtml(m) : ""}
${button(dfy, "Want us to make these fixes? →")}
<div style="font-size:13.5px;color:${C.faint};margin-top:10px;">Or reply to this email with any question about your ${m ? "report" : "audit"}.</div>
${
  opts.reviewUrl
    ? `${heading("How did we do?")}${small(
        "Once you’ve had a look, tell us in two minutes. Good or bad, it helps the next owner decide, and we only publish it if you say we may.",
      )}<a href="${esc(opts.reviewUrl)}" style="font-size:14.5px;font-weight:700;color:${C.ink};">Review your audit →</a>`
    : ""
}`;

  const footer = m
    ? `Report run ${esc(date)} across ${esc(a.results.filter((r) => r.status !== "unavailable").map((r) => r.name).join(", "))}. You get this because you subscribe to ${esc(BRAND)} Monitor.${m.dashboardUrl ? ` <a href="${esc(m.dashboardUrl)}" style="color:${C.faint};">Manage or cancel your plan</a>.` : " Reply to cancel."}`
    : `Audit run ${esc(date)} across ${esc(a.results.filter((r) => r.status !== "unavailable").map((r) => r.name).join(", "))}. Answers change as the models update${a.previous ? "." : " — that is what the 30-day re-check is for."}`;

  const text = [
    m ? `${BRAND} Monitor, ${month}: ${a.domain}` : `AI Visibility Audit: ${a.domain}`,
    `Score: ${a.score}/100 (${a.grade})`,
    `${a.brand} was named in ${namedAnswers} of ${a.answersRead} answers. ${verdict}`,
    ...(m?.overtaken.length ? ["", `ALERT: ${m.overtaken.join(", ")} ${m.overtaken.length === 1 ? "was" : "were"} named in more answers than you this month, and ${m.overtaken.length === 1 ? "wasn't" : "weren't"} last month.`] : []),
    ...(m?.first ? ["", `This is your starting point. Next report: ${m.nextReport}, same questions, same assistants.`] : []),
    ...(opts.viewUrl ? ["", `Open your audit online: ${opts.viewUrl}`] : []),
    ...(opts.pdf ? [`The full audit is attached as a PDF (${opts.pdf.filename}).`] : []),
    "",
    "HOW EACH ASSISTANT ANSWERED",
    ...a.results.map((p, col) => `- ${p.name}: ${resultLabel(p).text} (${counts[col].named} of ${counts[col].asked} questions)${toneText(p.tone)}`),
    ...(toneRead ? [`How the ${toneRead} answers that named you talked about you: ${tones.positive} positive, ${tones.neutral} neutral, ${tones.negative} negative.`] : []),
    "",
    "QUESTION BY QUESTION",
    ...a.questions.map(
      (q, i) =>
        `- ${q}\n  ${a.results
          .map((r, col) => {
            const c = a.grid[i][col];
            return `${SHORT[r.name] ?? r.name}: ${!c ? "n/a" : !c.named ? "—" : c.rank != null ? `#${c.rank}` : "named"}${c?.named && c.tone === "negative" ? " (negative)" : ""}`;
          })
          .join(" · ")}`,
    ),
    "",
    "SHARE OF VOICE",
    ...a.shareOfVoice.map((s) => `- ${s.name}${s.self ? " (you)" : ""}: ${s.answers} answers (${pct(s.share)})`),
    ...(a.quotes.length ? ["", "WHERE YOU WERE NAMED", ...a.quotes.map((q) => `- ${q.assistant}: "${q.text}"`)] : []),
    ...(m && m.history.length > 1
      ? ["", "MONTH BY MONTH", ...m.history.slice(-6).map((h) => `- ${new Date(h.at).toUTCString().slice(8, 16)}: ${h.score}/100, named in ${h.named} of ${h.read}`)]
      : []),
    ...(a.previous
      ? ["", m ? "SINCE LAST MONTH" : "30 DAYS ON", `- Score: ${a.previous.score} → ${a.score}`, `- Answers naming you: ${a.previous.namedAnswers} of ${a.previous.answersRead} → ${namedAnswers} of ${a.answersRead}`]
      : []),
    ...(a.sources.length
      ? [
          "",
          "WHY THE ASSISTANTS PICK YOUR COMPETITORS (websites behind the answers)",
          ...a.sources.map(
            (s) =>
              `- ${s.domain} (×${s.count}): names you: ${s.mentionsYou === true ? "yes" : s.mentionsYou === false ? "NO" : "not checked"}${s.mentions?.length ? ` · names: ${s.mentions.join(", ")}` : ""}`,
          ),
        ]
      : []),
    ...(a.truth?.results.length
      ? [
          "",
          "WHAT THE ASSISTANTS BELIEVE ABOUT YOU",
          ...a.truth.results.flatMap((r) => [
            `${r.assistant}: ${r.summary}`,
            ...r.claims.map((c) => `  [${c.verdict === "conflicts" ? "WRONG" : c.verdict === "matches" ? "right" : "not on site"}] ${c.claim}${c.siteSays ? ` (your site: ${c.siteSays})` : ""}`),
          ]),
        ]
      : []),
    "",
    "YOUR FIX PLAN",
    ...fixes.map((f, i) => `${i + 1}. ${f.title}\n   ${f.body}`),
    ...(a.kit
      ? [
          "",
          "READY TO PASTE (also attached): llms.txt and structured-data.json",
          "",
          "FIVE ANSWERS TO PUBLISH",
          ...a.kit.faqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`),
          ...(a.kit.missingFacts.length ? ["", `MISSING FROM YOUR WEBSITE: ${a.kit.missingFacts.join(" · ")}`] : []),
        ]
      : []),
    ...(opts.recheckUrl ? ["", `YOUR 30-DAY RE-CHECK opens on ${opts.recheckFrom ?? ""}: ${opts.recheckUrl}`] : []),
    "",
    `Want us to make these fixes? ${dfy}`,
    ...(m ? ["", `Next report: ${m.nextReport}.${m.dashboardUrl ? ` Your history, and cancel any time: ${m.dashboardUrl}` : " Reply to cancel any time."}`] : []),
    ...(opts.reviewUrl ? ["", `HOW DID WE DO? Review your audit in two minutes: ${opts.reviewUrl}`] : []),
  ].join("\n");

  const attachments: NonNullable<Mail["attachments"]> = [
    ...(opts.pdf ? [{ filename: opts.pdf.filename, content: opts.pdf.content, contentType: "application/pdf" }] : []),
    ...(a.kit
      ? [
          { filename: "llms.txt", content: a.kit.llmsTxt, contentType: "text/plain; charset=utf-8" },
          {
            filename: "structured-data.html",
            content: `<script type="application/ld+json">\n${a.kit.jsonLd}\n</script>\n`,
            contentType: "text/plain; charset=utf-8",
          },
        ]
      : []),
  ];

  return { to, subject, html: shell(preheader, body, footer), text, ...(attachments.length ? { attachments } : {}) };
}
