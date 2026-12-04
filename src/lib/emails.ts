import type { ScanReport } from "./scan/types";
import { fixesFor } from "./scan/fixes";
import { resultLabel, verdictFor } from "./scan/verdict";
import { SITE_URL } from "./site";
import type { Mail } from "./mail";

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
  bg: "#f7f5f0",
  card: "#ffffff",
  ink: "#15171c",
  muted: "#545a66",
  faint: "#7c818c",
  line: "#e6e2d8",
  lime: "#c8ff4d",
  limeInk: "#3f6212",
  limeSoft: "#eefbd3",
  grey: "#f1efea",
};
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";
const HOST = SITE_URL.replace(/^https?:\/\//, "");

function shell(preheader: string, body: string, footer: string): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>SeenVia AI</title></head>
<body style="margin:0;padding:0;background:${C.bg};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.bg};">
<tr><td align="center" style="padding:28px 12px 36px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
<tr><td style="padding:0 6px 16px;font-family:${FONT};font-size:17px;font-weight:800;color:${C.ink};letter-spacing:-0.01em;">
<a href="${SITE_URL}" style="color:${C.ink};text-decoration:none;">SeenVia <span style="background:${C.lime};padding:1px 5px;border-radius:4px;">AI</span></a></td></tr>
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
<div style="font-size:13.5px;line-height:1.5;color:${C.faint};margin-top:3px;">${detail}</div>${quote}</td></tr>`;
    })
    .join("");
}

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

/** The report a visitor asked for — the same findings they saw on screen. */
export function reportEmail(r: ScanReport, to: string, opts: { requested?: boolean } = {}): Mail {
  const verdict = verdictFor(r);
  const subject = `Your AI visibility report: ${r.domain} scored ${r.score}/100`;
  const preheader = `${r.brand} is named by ${r.mentionCount} of ${r.checkedCount} AI assistants. ${verdict}`;
  const contact = `${SITE_URL}/contact?ref=report&domain=${encodeURIComponent(r.domain)}`;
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
<p style="font-size:16px;line-height:1.6;color:${C.ink};margin:20px 0 0;"><strong>${esc(r.brand)}</strong> is named by <strong>${r.mentionCount} of ${r.checkedCount}</strong> AI assistants we checked. ${esc(verdict)}</p>
${heading("How each assistant answered")}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${assistantRows(r)}</table>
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
${button(contact, "Get help moving this score →")}
<div style="font-size:13.5px;color:${C.faint};margin-top:10px;">Or <a href="${SITE_URL}/#scan" style="color:${C.limeInk};">re-run the scan</a> any time — it’s free.</div>`;

  const footer = `Scanned ${esc(date)}: ${esc(checkedNames.join(", "))}${
    r.questions.length ? `, each asked the same ${r.questions.length} questions` : ""
  }. Answers change as the models update, so a re-scan next month may differ.<br><br>
You’re getting this because you asked for this report on <a href="${SITE_URL}" style="color:${C.faint};">${esc(HOST)}</a>. It’s a one-off email — you are not on a mailing list. Reply if you’d like to talk it through with a person.`;

  const text = [
    `AI visibility report: ${r.domain}`,
    `Score: ${r.score}/100 (${r.grade})`,
    `${r.brand} is named by ${r.mentionCount} of ${r.checkedCount} AI assistants we checked. ${verdict}`,
    "",
    "HOW EACH ASSISTANT ANSWERED",
    ...r.results.map((p) => {
      const l = resultLabel(p);
      return `- ${p.name}: ${l.text}${p.status === "cited" || p.status === "mentioned" ? ` (named in ${pct(p.hitRate)} of questions)` : ""}`;
    }),
    "",
    "WHAT TO FIX FIRST",
    ...fixesFor(r).map((f, i) => `${i + 1}. ${f.title}\n   ${f.body}`),
    ...(r.questions.length ? ["", "THE QUESTIONS WE ASKED", ...r.questions.map((q) => `- ${q}`)] : []),
    ...(r.topCompetitors.length ? ["", "RECOMMENDED INSTEAD OF YOU", r.topCompetitors.join(", ")] : []),
    "",
    `Get help moving this score: ${contact}`,
    `Re-run the scan any time: ${SITE_URL}/#scan`,
    "",
    `You asked for this report on ${HOST}. It's a one-off email — you are not on a mailing list.`,
  ].join("\n");

  return { to, subject, html: shell(preheader, body, footer), text };
}

export type LeadKind = "newsletter" | "contact" | "scan_report" | "scan_request";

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
};

/**
 * The owner's copy of a lead. Reply-To is the visitor, so answering the lead
 * is one click from the inbox.
 */
export function leadEmail(
  lead: LeadForEmail,
  to: string,
  extra: { report?: ScanReport | null; visitorEmailed?: boolean; note?: string | null } = {},
): Mail {
  const r = extra.report ?? null;
  const subject =
    lead.kind === "scan_report"
      ? `🔥 Report unlocked: ${lead.company || "a domain"}${r ? ` scored ${r.score}/100` : ""} · ${lead.email}`
      : lead.kind === "scan_request"
        ? `🔥 Scan requested: ${lead.company || "a domain"} · ${lead.email}`
        : lead.kind === "contact"
          ? `New enquiry from ${lead.name || lead.email}${lead.company ? ` (${lead.company})` : ""}`
          : `Newsletter signup: ${lead.email}`;

  const fields: [string, string][] = [
    ["Email", `<a href="mailto:${esc(lead.email)}" style="color:${C.limeInk};">${esc(lead.email)}</a>`],
    ...(lead.name ? ([["Name", esc(lead.name)]] as [string, string][]) : []),
    ...(lead.company
      ? ([[lead.kind.startsWith("scan") ? "Domain" : "Company", esc(lead.company)]] as [string, string][])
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
<div style="font-size:22px;font-weight:800;letter-spacing:-0.01em;color:${C.ink};margin:0 0 18px;">${esc(LEAD_TITLE[lead.kind])}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${table}</table>
${summary}
${lead.kind === "newsletter" ? "" : button(`mailto:${lead.email}`, `Reply to ${lead.name || lead.email} →`)}`;

  const text = [
    LEAD_TITLE[lead.kind],
    "",
    `Email: ${lead.email}`,
    ...(lead.name ? [`Name: ${lead.name}`] : []),
    ...(lead.company ? [`${lead.kind.startsWith("scan") ? "Domain" : "Company"}: ${lead.company}`] : []),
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
