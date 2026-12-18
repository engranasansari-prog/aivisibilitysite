import { NextResponse, after } from "next/server";
import { customerNoteEmail, noticeEmail } from "@/lib/emails";
import { allowRecipient, leadInbox, mailMode, sendMail } from "@/lib/mail";
import { esc } from "@/lib/owner-page";
import { readView } from "@/lib/monitor/links";
import { getPlan, savePlan } from "@/lib/monitor/plans";

/**
 * The customer's own cancel button, on their plan page (/monitor/<token>).
 * The signed page token is the proof it's theirs. Cancelling stops every
 * future report at once; the owner is told not to send another payment
 * request. Back to the plan page, which then says it has ended.
 */

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let token = "";
  try {
    token = String((await req.formData()).get("t") ?? "");
  } catch {
    /* invalid below */
  }
  const t = readView(token);
  if (!t) return NextResponse.json({ error: "This link has expired." }, { status: 410 });
  const plan = await getPlan(t.i);
  if (plan === undefined) return NextResponse.json({ error: "Please try again in a minute." }, { status: 503 });
  if (!plan) return NextResponse.json({ error: "No such plan." }, { status: 404 });

  if (plan.status !== "cancelled") {
    plan.status = "cancelled";
    plan.cancelledAt = new Date().toISOString();
    if (!(await savePlan(plan))) return NextResponse.json({ error: "Please try again in a minute." }, { status: 503 });
    console.info(`TOWNTALK_MONITOR_CANCELLED ${JSON.stringify({ id: plan.id, domain: plan.domain })}`);
    after(async () => {
      const owner = leadInbox();
      if (owner) {
        await sendMail(
          noticeEmail(owner, {
            subject: `Monitor cancelled: ${plan.domain}`,
            title: "A customer cancelled Monitor",
            rows: [
              ["Website", plan.domain],
              ["Customer", plan.email],
              ["Credits left", String(plan.credits)],
            ],
            lines: [
              "They cancelled from their plan page. No more reports will run; don't send another payment request.",
              ...(plan.credits > 0 ? ["They had paid for a report that hadn't run yet: refund it, or offer to run it."] : []),
            ],
            replyTo: plan.email,
          }),
        );
      }
      if (mailMode() !== "off" && allowRecipient(plan.email)) {
        await sendMail(
          customerNoteEmail(plan.email, {
            subject: `Your Monitor plan for ${plan.domain} has ended`,
            eyebrow: "Monitor",
            title: "Your Monitor plan has ended.",
            paragraphs: [
              `You cancelled Monitor for <strong>${esc(plan.domain)}</strong>. No more reports will be sent, and you won’t get another payment request.`,
              "Your earlier reports stay on your plan page. If you change your mind, just reply.",
            ],
          }),
        );
      }
    });
  }
  return NextResponse.redirect(new URL(`/monitor/${token}?ended=1`, req.url), 303);
}
