import { after } from "next/server";
import { signToken, verifyToken } from "@/lib/scan/sign";
import { runAudit } from "@/lib/scan/audit";
import { auditEmail } from "@/lib/emails";
import { leadInbox, mailMode, sendMail } from "@/lib/mail";
import { SITE_URL } from "@/lib/site";

/**
 * The owner's one-click audit delivery.
 *
 * GET shows what is about to happen and asks for a click; only POST runs the
 * audit. Mail scanners and link previewers follow links in emails, and a GET
 * that spent money and emailed a customer would fire the moment one did.
 *
 * The token in the link is signed by this server (lib/scan/sign.ts) and
 * expires after 14 days, so no password or extra setup is needed.
 *
 * Every audit includes a re-check 30 days later. Its link goes to the
 * customer (and the owner's copy) with the first audit's numbers signed into
 * it; it opens on day 30, runs the same audit again and shows then-vs-now.
 * No database: the token carries everything.
 */

export const dynamic = "force-dynamic";
// The audit asks forty questions; it is budgeted to finish well inside this.
export const maxDuration = 60;

/** p: the first audit's numbers (re-check only) · nb: not before (ms since epoch). */
type RunToken = { d: string; e: string; c?: string[]; o?: string; p?: { s: number; n: number; a: number; t: string }; nb?: number };

const DAY = 24 * 60 * 60 * 1000;
const RECHECK_AFTER = 30 * DAY;
const RECHECK_VALID = 45 * DAY;
const dateOf = (ms: number) => new Date(ms).toUTCString().slice(5, 16);

const used = new Set<string>();

const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function page(title: string, body: string, status = 200) {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(title)} · SeenVia AI</title></head>
<body style="margin:0;background:#f7f5f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#15171c;">
<main style="max-width:560px;margin:0 auto;padding:56px 20px;">
<div style="font-size:17px;font-weight:800;margin-bottom:22px;">SeenVia <span style="background:#c8ff4d;padding:1px 5px;border-radius:4px;">AI</span></div>
<div style="background:#fff;border:1px solid #e6e2d8;border-radius:16px;padding:28px 26px;">
<h1 style="font-size:23px;line-height:1.25;margin:0 0 14px;">${esc(title)}</h1>${body}</div></main></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );
}

const p = (html: string) => `<p style="font-size:15.5px;line-height:1.6;margin:0 0 12px;">${html}</p>`;

function details(t: RunToken) {
  return `<table style="width:100%;border-collapse:collapse;margin:6px 0 18px;font-size:14.5px;">
<tr><td style="padding:8px 0;color:#7c818c;width:120px;border-top:1px solid #e6e2d8;">Website</td><td style="padding:8px 0;border-top:1px solid #e6e2d8;"><strong>${esc(t.d)}</strong></td></tr>
<tr><td style="padding:8px 0;color:#7c818c;border-top:1px solid #e6e2d8;">Send it to</td><td style="padding:8px 0;border-top:1px solid #e6e2d8;">${esc(t.e)}</td></tr>
${t.c?.length ? `<tr><td style="padding:8px 0;color:#7c818c;border-top:1px solid #e6e2d8;">Competitors</td><td style="padding:8px 0;border-top:1px solid #e6e2d8;">${esc(t.c.join(", "))}</td></tr>` : ""}
</table>`;
}

const expired = () =>
  page(
    "This link has expired or isn't valid",
    p("Audit links work for 14 days, and re-check links until 45 days after the first audit. If you still need yours, reply to the audit email and we'll take it from there."),
    410,
  );

const tooEarly = (t: RunToken) =>
  page(
    "Your re-check isn’t open yet",
    `${details(t)}${p(`It opens on <strong>${esc(dateOf(t.nb!))}</strong> — 30 days after the first audit, so the changes you made have had time to reach the assistants. Open this link again then.`)}`,
    425,
  );

export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("t");
  const t = verifyToken<RunToken>("audit-run", token);
  if (!t) return expired();
  if (t.nb && Date.now() < t.nb) return tooEarly(t);
  if (mailMode() === "off") {
    return page("Email isn't switched on", p("The audit is delivered by email, so set GMAIL_USER and GMAIL_APP_PASSWORD first, then open this link again."), 503);
  }
  if (t.p) {
    return page(
      "Run the 30-day re-check?",
      `${details(t)}${p(`The first audit (${esc(dateOf(Date.parse(t.p.t)))}) scored <strong>${t.p.s}/100</strong>, named in ${t.p.n} of ${t.p.a} answers. This asks the same assistants again and emails the before and after. It takes about a minute.`)}
<form method="post" action="/api/audit"><input type="hidden" name="t" value="${esc(token)}">
<button type="submit" style="margin-top:8px;background:#15171c;color:#fff;border:0;border-radius:11px;padding:14px 22px;font-size:15px;font-weight:700;cursor:pointer;">Run the re-check →</button></form>`,
    );
  }
  return page(
    "Run this customer’s audit?",
    `${details(t)}${p("Check the payment arrived in Stripe first. The audit takes about a minute: ten buyer questions to all four assistants. The customer gets it by email, and you get a copy.")}
<form method="post" action="/api/audit"><input type="hidden" name="t" value="${esc(token)}">
<button type="submit" style="margin-top:8px;background:#15171c;color:#fff;border:0;border-radius:11px;padding:14px 22px;font-size:15px;font-weight:700;cursor:pointer;">Run the audit and email it →</button></form>`,
  );
}

export async function POST(req: Request) {
  let token: string | null = null;
  try {
    token = String((await req.formData()).get("t") ?? "");
  } catch {
    /* fall through to the invalid-token page */
  }
  const t = verifyToken<RunToken>("audit-run", token);
  if (!t || !token) return expired();
  if (t.nb && Date.now() < t.nb) return tooEarly(t);

  const mac = token.split(".")[1];
  if (used.has(mac)) {
    return page("Already running", `${details(t)}${p("This audit was started a moment ago. The customer will have it within a couple of minutes, and you'll get a copy.")}`);
  }
  used.add(mac);

  after(async () => {
    const owner = leadInbox();
    try {
      const report = await runAudit(t.d, {
        competitors: t.c,
        previous: t.p ? { score: t.p.s, namedAnswers: t.p.n, answersRead: t.p.a, at: t.p.t } : undefined,
      });
      if ("error" in report) {
        used.delete(mac);
        console.error(`[audit] ${t.d} failed: ${report.error}`);
        if (owner) {
          await sendMail({
            to: owner,
            subject: `Audit for ${t.d} didn't run — nothing was sent`,
            text: `${report.error}\n\nThe customer has not been emailed. Open the link in the order email again to retry.`,
            html: `<p>${esc(report.error)}</p><p>The customer has not been emailed. Open the link in the order email again to retry.</p>`,
          });
        }
        return;
      }
      // The first audit carries the link for its re-check; a re-check doesn't get another.
      const namedAnswers = report.grid.flat().filter((c) => c?.named).length;
      const recheck = t.p
        ? null
        : signToken(
            "audit-run",
            { d: t.d, e: t.e, c: t.c, p: { s: report.score, n: namedAnswers, a: report.answersRead, t: report.generatedAt }, nb: Date.now() + RECHECK_AFTER },
            RECHECK_VALID,
          );
      const mail = auditEmail(report, t.e, recheck ? { recheckUrl: `${SITE_URL}/api/audit?t=${recheck}`, recheckFrom: dateOf(Date.now() + RECHECK_AFTER) } : {});
      const sent = await sendMail({ ...mail, replyTo: owner ?? undefined });
      if (owner) {
        await sendMail({
          ...mail,
          to: owner,
          subject: `${sent ? "[Sent]" : "[NOT SENT — forward this]"} ${mail.subject} → ${t.e}`,
          replyTo: t.e,
        });
      }
    } catch (err) {
      used.delete(mac);
      console.error("[audit] unhandled failure", err);
    }
  });

  return page(
    t.p ? "Running the re-check now" : "Running the audit now",
    `${details(t)}${p(`It takes about a minute. <strong>${esc(t.e)}</strong> will get it by email, and a copy is coming to your inbox — if anything goes wrong you'll get an email saying so instead, and nothing will have been sent.`)}`,
  );
}
