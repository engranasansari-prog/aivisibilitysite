import { verifyToken } from "@/lib/scan/sign";
import { runScan } from "@/lib/scan/engine";
import { isError, isQueued } from "@/lib/scan/types";
import { reportEmail } from "@/lib/emails";
import { mailMode, sendMail } from "@/lib/mail";
import { confirmButton, detailRows, esc, ownerPage, p } from "@/lib/owner-page";

/**
 * The owner's one-click re-run of a free scan that couldn't run when a
 * visitor asked for it (assistants down, free quota spent, the day's scans
 * used up). The lead email carries the link; GET confirms, POST runs the
 * scan and emails the visitor their report, then says how it went.
 *
 * Signed by this server (purpose "scan-run", 7 days), like the audit link,
 * so no login is needed and nobody else can mint one.
 */

export const dynamic = "force-dynamic";
// A free scan takes ~20-25s; it runs before the page answers.
export const maxDuration = 60;

type ScanToken = { d: string; e: string };

const used = new Set<string>();

const details = (t: ScanToken) =>
  detailRows([
    ["Website", t.d],
    ["Send it to", t.e],
  ]);

const expired = () =>
  ownerPage("This link has expired or isn't valid", p("Scan links work for 7 days. Run the scan from the homepage instead, then reply to the visitor."), 410);

export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("t");
  const t = verifyToken<ScanToken>("scan-run", token);
  if (!t || !token) return expired();
  if (mailMode() === "off") {
    return ownerPage("Email isn't switched on", p("The report is sent by email, so set GMAIL_USER and GMAIL_APP_PASSWORD first, then open this link again."), 503);
  }
  return ownerPage(
    "Run this visitor’s free scan again?",
    `${details(t)}${p("Their scan couldn’t run when they asked. This runs it now (about 30 seconds) and emails them the report. If the assistants still don’t answer, nothing is sent and you can try again later.")}
${confirmButton("/api/rescan", token, "Run the scan and email it →")}`,
  );
}

export async function POST(req: Request) {
  let token = "";
  try {
    token = String((await req.formData()).get("t") ?? "");
  } catch {
    /* fall through to the invalid-token page */
  }
  const t = verifyToken<ScanToken>("scan-run", token);
  if (!t) return expired();

  const mac = token.split(".")[1];
  if (used.has(mac)) return ownerPage("Already done", `${details(t)}${p("This scan was run from this link already.")}`);
  used.add(mac);

  const outcome = await runScan(t.d, { deferred: true });
  if (isError(outcome) || isQueued(outcome)) {
    used.delete(mac);
    const why = isError(outcome)
      ? outcome.error
      : outcome.reason === "busy"
        ? "The assistants still didn't answer."
        : outcome.reason === "budget"
          ? "The free quota or today's scan allowance is still used up."
          : "No assistant is connected on this deployment.";
    return ownerPage("The scan couldn't run yet", `${details(t)}${p(`${esc(why)} Nothing was sent. Try this link again later.`)}`, 503);
  }
  const sent = await sendMail(reportEmail(outcome, t.e, { requested: true }));
  if (!sent) used.delete(mac);
  return ownerPage(
    sent ? "Sent" : "The scan ran, but the email didn't go",
    `${details(t)}${p(
      sent
        ? `${esc(outcome.domain)} scored <strong>${outcome.score}/100</strong>. The report is on its way to ${esc(t.e)}.`
        : "Check the email settings (open /api/health), then use this link again.",
    )}`,
    sent ? 200 : 502,
  );
}
