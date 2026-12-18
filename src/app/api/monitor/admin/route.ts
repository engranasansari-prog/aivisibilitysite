import { after } from "next/server";
import { confirmButton, detailRows, esc, ownerPage, p } from "@/lib/owner-page";
import { customerNoteEmail } from "@/lib/emails";
import { allowRecipient, mailMode, sendMail } from "@/lib/mail";
import { MONITOR_PRICE } from "@/lib/prices";
import { PAYMENT_LINK_FROM } from "@/lib/order";
import { readAdmin, viewUrl, type AdminToken } from "@/lib/monitor/links";
import { applyPayment, getPlan, isDue, longDate, savePlan, type Plan } from "@/lib/monitor/plans";
import { runMonthly } from "@/lib/monitor/run";

/**
 * The owner's Monitor links, from the sign-up and reminder emails: the first
 * payment is in (start), a month's payment is in (paid), or cancel. GET shows
 * what is about to happen; only the POST acts, so a mail scanner following
 * the link changes nothing. A payment is counted once however often the
 * same link is pressed.
 */

export const dynamic = "force-dynamic";
// Starting a plan runs its first report (the audit) after the response.
export const maxDuration = 60;

const gone = () =>
  ownerPage("This link has expired or isn't valid", p("Monitor links work for 30 days. The next reminder email carries a fresh one."), 410);
const storeDown = () => ownerPage("The store didn't answer", p("Monitor plans live in Upstash, which didn't answer just now. Try again in a minute; nothing was changed."), 503);

const STATUS: Record<Plan["status"], string> = {
  pending: "Waiting for the first payment",
  active: "Active",
  lapsed: "Paused (unpaid)",
  cancelled: "Cancelled",
};

function details(plan: Plan) {
  return detailRows([
    ["Website", plan.domain],
    ["Customer", plan.email],
    ["Plan", STATUS[plan.status]],
    [
      "Next report",
      plan.status === "active" && plan.nextRunAt
        ? Date.parse(plan.nextRunAt) <= Date.now() && plan.credits > 0
          ? "Due now (paid)"
          : `${longDate(plan.nextRunAt)}${plan.credits > 0 ? " (paid)" : " (not paid yet)"}`
        : null,
    ],
    ["Reports sent", plan.history.length ? String(plan.history.length) : null],
    ["Competitors", plan.competitors.length ? plan.competitors.join(", ") : null],
  ]);
}

async function load(token: unknown): Promise<{ t: AdminToken; plan: Plan } | Response> {
  const t = readAdmin(token);
  if (!t) return gone();
  const plan = await getPlan(t.i);
  if (plan === undefined) return storeDown();
  if (!plan) return ownerPage("No such plan", p("This plan isn't in the store any more."), 404);
  return { t, plan };
}

const noMail = () =>
  mailMode() === "off" ? p("<strong>Email is off</strong>, so the report can't be emailed yet. It still runs and shows on the customer's plan page; send them the link below yourself.") : "";

export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("t");
  const got = await load(token);
  if (got instanceof Response) return got;
  const { t, plan } = got;

  if (t.a === "cancel") {
    if (plan.status === "cancelled") return ownerPage("Already cancelled", details(plan));
    return ownerPage(
      "Cancel this Monitor plan?",
      `${details(plan)}${p("No more reports run, and the customer gets an email saying the plan has ended. Don't send them another payment request.")}${confirmButton("/api/monitor/admin", token!, "Cancel the plan →")}`,
    );
  }
  if (plan.status === "cancelled") return ownerPage("This plan was cancelled", `${details(plan)}${p("A payment can't be counted on a cancelled plan. If they want to restart, ask them to sign up again on /monitor.")}`);
  if (plan.paidMarks.includes(t.m)) return ownerPage("Already counted", `${details(plan)}${p("This payment was counted when the link was first pressed.")}`);

  const first = plan.status === "pending" || !plan.history.length;
  return ownerPage(
    first ? "Start this Monitor plan?" : plan.status === "lapsed" ? "Restart this Monitor plan?" : "Count this month's payment?",
    `${details(plan)}${p(`Check the ${esc(MONITOR_PRICE)} has arrived in ${esc(PAYMENT_LINK_FROM)} first.`)}${p(
      first || plan.status === "lapsed"
        ? "The report runs now: ten buyer questions to every assistant, about a minute. The customer gets it by email, and you get a copy."
        : "This pays for their next report, which runs by itself on its date.",
    )}${noMail()}${confirmButton("/api/monitor/admin", token!, first ? "Payment is in: start Monitor →" : plan.status === "lapsed" ? "Payment is in: restart →" : "Payment is in →")}`,
  );
}

export async function POST(req: Request) {
  let token = "";
  try {
    token = String((await req.formData()).get("t") ?? "");
  } catch {
    /* falls through to the invalid-link page */
  }
  const got = await load(token);
  if (got instanceof Response) return got;
  const { t, plan } = got;

  if (t.a === "cancel") {
    if (plan.status !== "cancelled") {
      plan.status = "cancelled";
      plan.cancelledAt = new Date().toISOString();
      if (!(await savePlan(plan))) return storeDown();
      const page = viewUrl(plan.id);
      after(async () => {
        if (mailMode() === "off" || !allowRecipient(plan.email)) return;
        await sendMail(
          customerNoteEmail(plan.email, {
            subject: `Your Monitor plan for ${plan.domain} has ended`,
            eyebrow: "Monitor",
            title: "Your Monitor plan has ended.",
            paragraphs: [
              `No more monthly reports will be sent for <strong>${esc(plan.domain)}</strong>, and you won’t get another payment request.`,
              "Every report you had stays on your plan page. Thank you for trying Monitor; if you want it back, just reply.",
            ],
            ...(page ? { action: { href: page, label: "Open your plan page →" } } : {}),
          }),
        );
      });
    }
    return ownerPage("Plan cancelled", `${details(plan)}${p("No more reports will run. The customer has been told.")}`);
  }

  if (!applyPayment(plan, t.m)) {
    return ownerPage(plan.status === "cancelled" ? "This plan was cancelled" : "Already counted", details(plan));
  }
  if (!(await savePlan(plan))) return storeDown();
  const runNow = isDue(plan);
  if (runNow) after(() => runMonthly(plan).then(() => undefined));
  const page = viewUrl(plan.id);
  return ownerPage(
    runNow ? "Payment counted. The report is running" : "Payment counted",
    `${details(plan)}${p(
      runNow
        ? `It takes about a minute. <strong>${esc(plan.email)}</strong> gets it by email and you get a copy; if it can't run, you'll get an email saying so and it's tried again every hour.`
        : `Their next report runs by itself on <strong>${esc(longDate(plan.nextRunAt!))}</strong>.`,
    )}${page ? p(`The customer's plan page: <a href="${esc(page)}">${esc(page.slice(0, 60))}…</a>`) : ""}`,
  );
}
