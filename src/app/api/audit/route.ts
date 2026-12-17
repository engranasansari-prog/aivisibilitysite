import { after } from "next/server";
import { verifyToken } from "@/lib/scan/sign";
import { dateOf, deliverAudit, type RunToken } from "@/lib/scan/deliver";
import { mailMode } from "@/lib/mail";
import { SITE_URL } from "@/lib/site";
import { confirmButton, detailRows, esc, ownerPage, p } from "@/lib/owner-page";
import { stripeOn } from "@/lib/stripe";
import { PAYMENT_LINK_FROM } from "@/lib/order";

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
 *
 * There is no card checkout to confirm a payment by itself (see
 * lib/order.ts), so this link is how every paid audit is delivered: the owner
 * checks the payment arrived, then presses it.
 */

export const dynamic = "force-dynamic";
// The audit asks forty questions; it is budgeted to finish well inside this.
export const maxDuration = 60;

const used = new Set<string>();

const page = ownerPage;

function details(t: RunToken) {
  return detailRows([
    ["Website", t.d],
    ["Send it to", t.e],
    ["Competitors", t.c?.length ? t.c.join(", ") : null],
  ]);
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
${confirmButton("/api/audit", token!, "Run the re-check →")}`,
    );
  }
  return page(
    "Run this customer’s audit?",
    `${details(t)}${p(`Check the payment has arrived${stripeOn() ? "" : ` in ${esc(PAYMENT_LINK_FROM)}`} first. The audit takes about a minute: ten buyer questions to all four assistants. The customer gets it by email, and you get a copy.`)}
${confirmButton("/api/audit", token!, "Run the audit and email it →")}
${p(`<br>Giving it free in return for an honest review? Use this button instead: their review link then says so, and so will their review if it goes on the site.`)}
${confirmButton("/api/audit", token!, "Run it free, for an honest review →", { free: "1" })}`,
  );
}

export async function POST(req: Request) {
  let token: string | null = null;
  let free = false;
  try {
    const form = await req.formData();
    token = String(form.get("t") ?? "");
    free = form.get("free") === "1";
  } catch {
    /* fall through to the invalid-token page */
  }
  const signed = verifyToken<RunToken>("audit-run", token);
  if (!signed || !token) return expired();
  // A free audit in return for a review: only a first audit can be marked so
  // (a re-check carries the mark from its first audit).
  const t: RunToken = free && !signed.p ? { ...signed, f: 1 } : signed;
  if (t.nb && Date.now() < t.nb) return tooEarly(t);

  const mac = token.split(".")[1];
  if (used.has(mac)) {
    return page("Already running", `${details(t)}${p("This audit was started a moment ago. The customer will have it within a couple of minutes, and you'll get a copy.")}`);
  }
  used.add(mac);

  after(async () => {
    // The same link is the retry: a failed run frees it for another click.
    const outcome = await deliverAudit(t, { retryUrl: `${SITE_URL}/api/audit?t=${token}` });
    if (outcome === "failed") used.delete(mac);
  });

  return page(
    t.p ? "Running the re-check now" : t.f ? "Running the free audit now" : "Running the audit now",
    `${details(t)}${p(`It takes about a minute. <strong>${esc(t.e)}</strong> will get it by email, and a copy is coming to your inbox — if anything goes wrong you'll get an email saying so instead, and nothing will have been sent.`)}`,
  );
}
