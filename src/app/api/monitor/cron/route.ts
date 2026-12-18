import { NextResponse, after } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { customerNoteEmail, noticeEmail } from "@/lib/emails";
import { allowRecipient, leadInbox, mailMode, sendMail } from "@/lib/mail";
import { MONITOR_PRICE } from "@/lib/prices";
import { PAYMENT_LINK_FROM } from "@/lib/order";
import { esc } from "@/lib/owner-page";
import { writeRecord } from "@/lib/store";
import { adminUrl, viewUrl } from "@/lib/monitor/links";
import { allPlans, isDue, longDate, needsReminder, savePlan, shouldLapse } from "@/lib/monitor/plans";
import { runMonthly } from "@/lib/monitor/run";

/**
 * Monitor's clock. Call it once an hour with the secret:
 *
 *   curl -H "Authorization: Bearer $MONITOR_CRON_SECRET" https://<site>/api/monitor/cron
 *
 * (or ?key=<secret>, for schedulers that can't set a header). The repo's
 * GitHub Actions workflow `.github/workflows/monitor.yml` does it; Hostinger's
 * cron jobs or cron-job.org work just as well, and nothing here depends on
 * Vercel. Each call:
 *  1. pauses plans left unpaid LAPSE_AFTER past their date (owner and customer told);
 *  2. reminds the owner to send the payment request for reports due within
 *     REMIND_BEFORE (once per month per plan), with a "payment is in" link;
 *  3. runs the most overdue paid report(s), at most MONITOR_PER_RUN (default
 *     1: one audit is forty assistant calls, and Gemini's free tier counts
 *     requests per minute), after the response.
 */

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function authorised(req: Request): boolean {
  const secret = (process.env.MONITOR_CRON_SECRET ?? "").trim();
  if (secret.length < 16) return false;
  const given = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim() || new URL(req.url).searchParams.get("key") || "";
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(secret).digest();
  return timingSafeEqual(a, b);
}

async function tick(req: Request) {
  if (!(process.env.MONITOR_CRON_SECRET ?? "").trim()) {
    return NextResponse.json({ error: "Set MONITOR_CRON_SECRET (16+ characters) where the site is hosted." }, { status: 503 });
  }
  if (!authorised(req)) return NextResponse.json({ error: "Not authorised." }, { status: 401 });

  const plans = await allPlans();
  if (!plans) return NextResponse.json({ error: "The store is off or didn't answer." }, { status: 503 });

  const now = Date.now();
  const owner = leadInbox();
  const mailOn = mailMode() !== "off";
  let lapsed = 0;
  let reminded = 0;

  for (const plan of plans) {
    if (shouldLapse(plan, now)) {
      plan.status = "lapsed";
      if (!(await savePlan(plan))) continue;
      lapsed += 1;
      const restart = adminUrl(plan.id, "paid");
      if (owner) {
        await sendMail(
          noticeEmail(owner, {
            subject: `Monitor for ${plan.domain} paused: unpaid`,
            title: "A Monitor plan paused itself",
            rows: [
              ["Website", plan.domain],
              ["Customer", plan.email],
              ["Report was due", longDate(plan.nextRunAt!)],
            ],
            lines: ["No payment was counted for this month's report, so no more reports run. The customer has been told. If they pay after all, press the button and the report runs straight away."],
            ...(restart ? { action: { href: restart, label: "They paid: restart →" } } : {}),
            replyTo: plan.email,
          }),
        );
      }
      if (mailOn && allowRecipient(plan.email)) {
        const page = viewUrl(plan.id);
        await sendMail(
          customerNoteEmail(plan.email, {
            subject: `Your Monitor plan for ${plan.domain} is paused`,
            eyebrow: "Monitor",
            title: "Your Monitor plan is paused.",
            paragraphs: [
              `We didn’t receive this month’s payment for <strong>${esc(plan.domain)}</strong>, so the monthly report is paused. Nothing more will be charged.`,
              "Want it back? Reply to this email and we’ll send a new payment link; the report runs as soon as it’s paid. Your earlier reports stay on your plan page.",
            ],
            ...(page ? { action: { href: page, label: "Open your plan page →" } } : {}),
          }),
        );
      }
      continue;
    }
    if (needsReminder(plan, now) && owner) {
      const paid = adminUrl(plan.id, "paid");
      const ok = await sendMail(
        noticeEmail(owner, {
          subject: `Send the Monitor payment request: ${plan.domain} (${MONITOR_PRICE}, report due ${longDate(plan.nextRunAt!)})`,
          title: "Time to send a Monitor payment request",
          rows: [
            ["Website", plan.domain],
            ["Customer", plan.email],
            ["Amount", MONITOR_PRICE],
            ["Report due", longDate(plan.nextRunAt!)],
          ],
          lines: [
            `Send ${plan.email} a ${PAYMENT_LINK_FROM} payment request for next month's report. Once it's paid, press the button; the report then runs by itself on its date.`,
            "Not paid within 10 days of the date, the plan pauses itself and tells them.",
          ],
          ...(paid ? { action: { href: paid, label: "Payment is in →" } } : {}),
          replyTo: plan.email,
        }),
      );
      if (ok) {
        plan.remindedFor = plan.nextRunAt;
        await savePlan(plan);
        reminded += 1;
      }
    }
  }

  const perRun = Math.max(1, Math.min(5, Number(process.env.MONITOR_PER_RUN) || 1));
  const due = plans
    .filter((p) => isDue(p, now))
    .sort((a, b) => Date.parse(a.nextRunAt!) - Date.parse(b.nextRunAt!));
  const running = due.slice(0, perRun);
  if (running.length) {
    after(async () => {
      for (const plan of running) await runMonthly(plan);
    });
  }

  const summary = {
    at: new Date(now).toISOString(),
    plans: plans.length,
    active: plans.filter((p) => p.status === "active").length,
    pending: plans.filter((p) => p.status === "pending").length,
    due: due.length,
    running: running.map((p) => p.domain),
    reminded,
    lapsed,
  };
  await writeRecord("monitor:cron", summary);
  return NextResponse.json(summary, { headers: { "cache-control": "no-store" } });
}

export const GET = tick;
export const POST = tick;
