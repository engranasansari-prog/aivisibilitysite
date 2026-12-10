import { NextResponse } from "next/server";
import { canonicalOrigin } from "@/lib/canonical";
import { PROVIDERS, checkAssistants, freeScanProviders, publicNote } from "@/lib/scan/providers";
import { mailMode, verifyMail } from "@/lib/mail";
import { CHECKOUT_ON, PADDLE } from "@/lib/paddle";
import { storeWorks } from "@/lib/store";
import { UMAMI_ID } from "@/lib/analytics";

/**
 * GET /api/health
 *
 * Says which assistants this deployment can actually query, so that whether
 * the product works is a fact anyone can check in a browser rather than
 * something you discover by not trusting a result.
 *
 * It reports only whether a key is *present*, never any part of its value,
 * and it is deliberately readable without auth: there is nothing here an
 * attacker learns that a single scan would not already reveal.
 */

export const dynamic = "force-dynamic";
// ?check=assistants waits on real answers from every connected assistant.
export const maxDuration = 60;

export async function GET(req: Request) {
  const wantsCheck = new URL(req.url).searchParams.get("check") === "assistants";
  // The provider's own missingNote names the environment variable, which is
  // useful in a log and wrong on a public page: it leaks stack detail and
  // reads as an error rather than a state. Only the structural reason — an
  // assistant with no public API at all — is worth saying out loud.
  const assistants = PROVIDERS.map((p) => ({
    id: p.id,
    name: p.name,
    configured: p.configured(),
    note: p.configured() ? null : publicNote(p.missingNote),
  }));

  const live = assistants.filter((a) => a.configured);
  const measurable = assistants;

  // Which deployment is answering. This repo is wired to several Vercel
  // projects, so "the key is set" and "the key is set *here*" are different
  // facts — and without this, a health check cannot tell them apart. The
  // fields are ordered so that even a truncated copy-paste identifies the
  // deployment it came from.
  const deployment = {
    project: process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "local",
    env: process.env.VERCEL_ENV ?? "development",
    commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 8) ?? null,
  };

  // Which of the variables this app reads are actually visible here, and how
  // many custom variables the function can see at all.
  //
  // "No key is set" and "no variable of any kind is reaching this project"
  // look identical from outside and have completely different fixes — the
  // first is a typo, the second means the variables were saved somewhere
  // else. Three rounds of checking went by without being able to tell them
  // apart, so the endpoint now says which.
  //
  // Names only, never values, and nothing secret: this repository is public,
  // so the variable names are already readable by anyone.
  const REQUIRED = ["ANTHROPIC_API_KEY", "OPENAI_API_KEY", "GOOGLE_AI_API_KEY", "XAI_API_KEY"];
  // Optional: the site works without any of these. Mail switches on report
  // emails and lead notifications; the webhook copies leads to Slack, Discord,
  // Zapier or a CRM; the canonical origin has a pinned default.
  const OPTIONAL = [
    "GMAIL_USER",
    "GMAIL_APP_PASSWORD",
    "LEADS_WEBHOOK_URL",
    "NEXT_PUBLIC_SITE_URL",
    "NEXT_PUBLIC_PADDLE_CLIENT_TOKEN",
    "PADDLE_WEBHOOK_SECRET",
    "KV_REST_API_URL",
    "KV_REST_API_TOKEN",
    "NEXT_PUBLIC_UMAMI_WEBSITE_ID",
  ];
  const isSet = (k: string) => Boolean(process.env[k]);
  const present = [...REQUIRED, ...OPTIONAL].filter(isSet);
  const missing = REQUIRED.filter((k) => !isSet(k));

  // Logs in to the mail server (no message is sent), so a wrong app password
  // shows up here rather than as reports that silently never arrive.
  const mode = mailMode();
  const login = await verifyMail();
  const email =
    mode === "off"
      ? {
          mode,
          working: false,
          note: "Off. Set GMAIL_USER and GMAIL_APP_PASSWORD to email visitors their reports and send every lead to your inbox.",
        }
      : {
          mode,
          working: Boolean(login?.ok),
          note: login?.ok
            ? "Signed in. Visitors get their report by email; every lead is emailed to you."
            : (login?.error ?? "Could not check the mail login."),
        };

  // Taking money: whether the buy buttons open Paddle's checkout (decided at
  // build, so a token added later needs a redeploy), and whether a paid audit
  // is then delivered by itself.
  const webhook = Boolean((process.env.PADDLE_WEBHOOK_SECRET ?? "").trim());
  const payments = {
    checkout: CHECKOUT_ON ? (PADDLE.sandbox ? "sandbox" : "live") : "off",
    autoDelivery: CHECKOUT_ON && webhook && email.working,
    note: !CHECKOUT_ON
      ? "Off. Buy buttons go to the contact form. Set NEXT_PUBLIC_PADDLE_CLIENT_TOKEN in Vercel and redeploy to switch the checkout on."
      : !email.working
        ? "Checkout is on but email isn't working, so a paid audit can't be delivered. Fix email first."
        : webhook
          ? "Checkout is on, and Paddle's webhook delivers each paid audit by itself."
          : "Checkout is on. Paid audits are delivered from the link in the order email; set PADDLE_WEBHOOK_SECRET to make that automatic.",
  };

  // The permanent copy of every lead and paid order (lib/store.ts).
  const stored = await storeWorks();
  const store =
    stored == null
      ? {
          working: false,
          note: "Off. Leads live only in your inbox (and an hour of logs). Connect Upstash for Redis in Vercel → Storage (free) to keep every lead and order.",
        }
      : {
          working: stored,
          note: stored
            ? "Every lead and paid order is saved (Upstash → Data Browser → seenvia:leads and seenvia:orders)."
            : "Connected but not answering. Check KV_REST_API_URL and KV_REST_API_TOKEN in Vercel.",
        };

  // Visitor stats (lib/analytics.ts). Baked in at build, like the checkout.
  const analytics = UMAMI_ID
    ? { on: true, note: "Umami counts visits and the scan, report and checkout steps (cloud.umami.is)." }
    : { on: false, note: "Off. Set NEXT_PUBLIC_UMAMI_WEBSITE_ID in Vercel and redeploy to count visitors." };

  return NextResponse.json(
    {
      status: live.length ? "live" : "not-configured",
      deployment,
      diagnostics: {
        present,
        missing,
        optionalUnset: OPTIONAL.filter((k) => !isSet(k)),
        hint:
          missing.length === 0
            ? "Every assistant key is reaching this deployment."
            : present.length === 0
              ? "Not one variable is reaching this deployment. They were saved on a different Vercel project, or saved without the Production environment ticked. Open the project whose Settings > Domains lists this exact hostname, and check its Environment Variables there."
              : `${REQUIRED.length - missing.length} of ${REQUIRED.length} assistant keys are reaching this deployment, so the project is right — the ones under \`missing\` are misnamed or were not ticked for Production.`,
      },
      connected: `${live.length}/${measurable.length}`,
      // What a free scan actually asks (free API tiers only); the paid audit
      // asks every connected assistant.
      freeScan: freeScanProviders().map((p) => p.name),
      siteUrl: canonicalOrigin(),
      email,
      payments,
      store,
      analytics,
      leadDelivery: [
        ...(email.working ? ["email"] : []),
        ...(stored ? ["database"] : []),
        ...(process.env.LEADS_WEBHOOK_URL ? ["webhook"] : []),
        "log",
      ].join(" + "),
      summary: live.length
        ? `${live.length} of ${measurable.length} assistants connected — scans run live.`
        : "No assistant APIs connected. Scans are queued for email delivery instead of being faked.",
      assistants,
      ...(wantsCheck
        ? { assistantsCheck: await checkAssistants() }
        : { assistantsCheckHint: "Add ?check=assistants to this URL to send each assistant one real question and see exactly why any of them fails." }),
      checkedAt: new Date().toISOString(),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
