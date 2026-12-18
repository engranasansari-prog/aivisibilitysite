import { signToken } from "./sign";
import { runAudit, type AuditReport } from "./audit";
import { auditViewUrl } from "./audit-link";
import { auditPdfName, renderAuditPdf } from "@/lib/pdf/audit-pdf";
import { auditEmail } from "@/lib/emails";
import { leadInbox, sendMail } from "@/lib/mail";
import { SITE_URL } from "@/lib/site";
import { reviewUrl } from "@/lib/review";

/**
 * Runs one customer's audit and emails it: to the customer, with a copy to
 * the owner. The owner's one-click link (/api/audit) calls it today; a card
 * checkout's payment confirmation should call the same function when one is
 * added (see lib/order.ts), so every paid order is delivered the same way.
 */

/**
 * What an audit run needs. p: the first audit's numbers (re-check only) · nb:
 * not before (ms since epoch) · f: given free in return for an honest review
 * (the owner's choice on the run page), so a review from it says so.
 */
export type RunToken = { d: string; e: string; c?: string[]; o?: string; p?: { s: number; n: number; a: number; t: string }; nb?: number; f?: 1 };

export const DAY = 24 * 60 * 60 * 1000;
export const RECHECK_AFTER = 30 * DAY;
export const RECHECK_VALID = 45 * DAY;
export const dateOf = (ms: number) => new Date(ms).toUTCString().slice(5, 16);

const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/**
 * The audit as a PDF for the email, or null if it can't be drawn in time:
 * the email carries everything without it, so a PDF problem never holds an
 * audit back.
 */
export async function pdfFor(report: AuditReport, viewUrl: string | null): Promise<{ filename: string; content: Buffer } | null> {
  try {
    const content = await Promise.race([
      renderAuditPdf(report, { viewUrl }),
      new Promise<null>((r) => setTimeout(() => r(null), 12_000)),
    ]);
    if (!content) {
      console.error(`[audit] ${report.domain}: the PDF took too long, sent without it`);
      return null;
    }
    return { filename: auditPdfName(report), content };
  } catch (err) {
    console.error(`[audit] ${report.domain}: the PDF failed, sent without it`, err);
    return null;
  }
}

/** "sent": the customer has it · "unsent": it ran but their copy didn't go (the owner's copy says so) · "failed": nothing was sent. */
export type Delivery = "sent" | "unsent" | "failed";

/**
 * On failure the owner gets an email saying so — with `retryUrl` to try
 * again, when there is one — and the customer gets nothing. Never throws.
 */
export async function deliverAudit(t: RunToken, opts: { retryUrl?: string | null } = {}): Promise<Delivery> {
  const owner = leadInbox();
  const failed = async (reason: string) => {
    console.error(`[audit] ${t.d} failed: ${reason}`);
    if (!owner) return "failed" as const;
    const retry = opts.retryUrl
      ? `Nothing was sent to ${t.e}. Retry here (it opens a confirmation page first): ${opts.retryUrl}`
      : `Nothing was sent to ${t.e}. Open the link in the order email again to retry.`;
    await sendMail({
      to: owner,
      subject: `Audit for ${t.d} didn't run — nothing was sent`,
      text: `${reason}\n\n${retry}`,
      html: `<p>${esc(reason)}</p><p>${
        opts.retryUrl
          ? `Nothing was sent to ${esc(t.e)}. <a href="${esc(opts.retryUrl)}">Retry the audit</a> (it opens a confirmation page first).`
          : `Nothing was sent to ${esc(t.e)}. Open the link in the order email again to retry.`
      }</p>`,
      replyTo: t.e,
    });
    return "failed" as const;
  };

  try {
    const report = await runAudit(t.d, {
      competitors: t.c,
      previous: t.p ? { score: t.p.s, namedAnswers: t.p.n, answersRead: t.p.a, at: t.p.t } : undefined,
    });
    if ("error" in report) return await failed(report.error);

    // The first audit carries the link for its re-check; a re-check doesn't get another.
    const namedAnswers = report.grid.flat().filter((c) => c?.named).length;
    const recheck = t.p
      ? null
      : signToken(
          "audit-run",
          {
            d: t.d,
            e: t.e,
            c: t.c,
            p: { s: report.score, n: namedAnswers, a: report.answersRead, t: report.generatedAt },
            nb: Date.now() + RECHECK_AFTER,
            ...(t.f ? { f: 1 } : {}),
          },
          RECHECK_VALID,
        );
    // Its own web page (the link carries the audit, signed) and a PDF.
    const viewUrl = auditViewUrl(report);
    const pdf = await pdfFor(report, viewUrl);
    const mail = auditEmail(report, t.e, {
      ...(recheck ? { recheckUrl: `${SITE_URL}/api/audit?t=${recheck}`, recheckFrom: dateOf(Date.now() + RECHECK_AFTER) } : {}),
      viewUrl,
      pdf,
      reviewUrl: reviewUrl({ d: t.d, e: t.e, free: t.f === 1 }),
    });
    const sent = await sendMail({ ...mail, replyTo: owner ?? undefined });
    if (owner) {
      await sendMail({
        ...mail,
        to: owner,
        subject: `${sent ? "[Sent]" : "[NOT SENT — forward this]"} ${mail.subject} → ${t.e}`,
        replyTo: t.e,
      });
    }
    return sent ? "sent" : "unsent";
  } catch (err) {
    console.error("[audit] unhandled failure", err);
    return await failed("The audit stopped with an unexpected error (details are in the server logs).");
  }
}
