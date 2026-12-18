import { runAudit, type AuditReport } from "@/lib/scan/audit";
import { auditViewUrl } from "@/lib/scan/audit-link";
import { pdfFor } from "@/lib/scan/deliver";
import { nameKey } from "@/lib/scan/engine";
import { auditEmail, noticeEmail } from "@/lib/emails";
import { allowRecipient, leadInbox, sendMail } from "@/lib/mail";
import { reviewUrl } from "@/lib/review";
import { claimOnce } from "@/lib/store";
import { viewUrl } from "./links";
import { longDate, nextMonth, savePlan, type MonthEntry, type Plan } from "./plans";

/**
 * One month of Monitor for one customer: the audit run again on the plan's
 * own questions, compared with last month, saved to the plan and emailed.
 * A run spends one paid credit only when it measured something.
 */

/** Competitors named in more answers than you this month, who weren't last month. */
export function overtakers(now: MonthEntry, before: MonthEntry | undefined): string[] {
  if (!before) return [];
  const self = (m: MonthEntry) => m.sov.find((s) => s.self)?.answers ?? 0;
  const prior = new Map(before.sov.filter((s) => !s.self).map((s) => [nameKey(s.name), s.answers]));
  return now.sov
    .filter((s) => !s.self && s.answers > self(now) && (prior.get(nameKey(s.name)) ?? 0) <= self(before))
    .map((s) => s.name)
    .slice(0, 3);
}

export function entryFrom(r: AuditReport): MonthEntry {
  return {
    at: r.generatedAt,
    score: r.score,
    named: r.grid.flat().filter((c) => c?.named).length,
    read: r.answersRead,
    sov: r.shareOfVoice.slice(0, 10).map((s) => ({ name: s.name, answers: s.answers, ...(s.self ? { self: true as const } : {}) })),
  };
}

export type RunOutcome = "sent" | "unsent" | "failed" | "skipped";

/**
 * Runs and delivers one plan's report. `plan` is updated and saved. A run
 * already going for the same due date (two cron calls at once) is skipped.
 */
export async function runMonthly(plan: Plan): Promise<RunOutcome> {
  if (!(await claimOnce(`monitor-run:${plan.id}:${plan.nextRunAt ?? "first"}`, 15 * 60))) return "skipped";

  const before = plan.history.at(-1);
  const report = await runAudit(plan.domain, {
    competitors: plan.competitors,
    profile: plan.profile,
    previous: before ? { score: before.score, namedAnswers: before.named, answersRead: before.read, at: before.at } : undefined,
  }).catch((err: unknown) => ({ error: err instanceof Error ? err.message : "The audit stopped with an unexpected error." }));

  const owner = leadInbox();
  if ("error" in report) {
    // Nothing measured, nothing spent: the credit stays and the next cron
    // call tries again. The owner hears once per due date.
    plan.lastError = `${new Date().toISOString().slice(0, 16)}Z ${report.error}`;
    await savePlan(plan);
    console.error(`[monitor] ${plan.domain} failed: ${report.error}`);
    if (owner && (await claimOnce(`monitor-fail:${plan.id}:${plan.nextRunAt}`, 3 * 24 * 3600))) {
      await sendMail(
        noticeEmail(owner, {
          subject: `Monitor report for ${plan.domain} didn't run`,
          title: "A Monitor report couldn't run",
          rows: [
            ["Website", plan.domain],
            ["Customer", plan.email],
          ],
          lines: [report.error, "Nothing was sent and the paid month wasn't used. It is tried again every hour, and you'll get the report's copy once it goes."],
          replyTo: plan.email,
        }),
      );
    }
    return "failed";
  }

  const first = !before;
  if (first) {
    plan.profile = { brand: report.brand, category: report.category, location: null, questions: report.questions };
  }
  const entry = entryFrom(report);
  const overtaken = overtakers(entry, before);
  const runAt = Date.now();
  // The next report: a month after this one was due (not after it ran), so
  // a late run doesn't push every later month back.
  const dueWas = plan.nextRunAt ? Date.parse(plan.nextRunAt) : runAt;
  let next = nextMonth(Math.min(dueWas, runAt));
  while (next <= runAt) next = nextMonth(next);
  plan.credits = Math.max(0, plan.credits - 1);
  plan.nextRunAt = new Date(next).toISOString();
  plan.lastError = undefined;

  const pageUrl = auditViewUrl(report);
  entry.url = pageUrl;
  const dashboard = viewUrl(plan.id);
  const pdf = await pdfFor(report, pageUrl);
  const mail = auditEmail(report, plan.email, {
    viewUrl: pageUrl,
    pdf,
    reviewUrl: first ? null : reviewUrl({ d: plan.domain, e: plan.email }),
    monitor: {
      first,
      overtaken,
      history: [...plan.history, entry],
      nextReport: longDate(next),
      dashboardUrl: dashboard,
    },
  });
  const sent = allowRecipient(plan.email) && (await sendMail({ ...mail, replyTo: owner ?? undefined }));
  entry.emailed = sent;
  plan.history.push(entry);
  await savePlan(plan);

  if (owner) {
    await sendMail({
      ...mail,
      to: owner,
      subject: `${sent ? "[Sent]" : "[NOT SENT — forward this]"} ${mail.subject} → ${plan.email}`,
      replyTo: plan.email,
      text: `Next report due ${longDate(next)}.${plan.credits > 0 ? " It's already paid for." : " You'll be emailed a few days before, to send the payment request."}\n\n${mail.text}`,
    });
  }
  console.info(`TOWNTALK_MONITOR ${JSON.stringify({ id: plan.id, domain: plan.domain, score: entry.score, sent, overtaken })}`);
  return sent ? "sent" : "unsent";
}
