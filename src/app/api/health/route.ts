import { NextResponse } from "next/server";
import { canonicalOrigin } from "@/lib/canonical";
import { PROVIDERS, checkAssistants, freeScanProviders, publicNote } from "@/lib/scan/providers";
import { mailMode, verifyMail } from "@/lib/mail";
import { PAYMENT_LINK_FROM } from "@/lib/order";
import { readRecord, storeWorks } from "@/lib/store";
import { UMAMI_ID } from "@/lib/analytics";
import { privateAddress } from "@/lib/scan/web";
import { stripeMode, stripeOn } from "@/lib/stripe";
import { PAYMENT_PROVIDER } from "@/lib/legal";
import { TESTIMONIALS } from "@/lib/testimonials";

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

  // Which deployment is answering. The same code has run on several Vercel
  // projects and moves to Hostinger in Dec 2026, so "the key is set" and "the
  // key is set *here*" are different facts — and without this, a health
  // check cannot tell them apart. The fields are ordered so that even a
  // truncated copy-paste identifies the deployment it came from.
  const deployment = {
    host: req.headers.get("host"),
    platform: process.env.VERCEL ? "vercel" : "node",
    project: process.env.VERCEL_PROJECT_PRODUCTION_URL ?? null,
    env: process.env.VERCEL_ENV ?? process.env.NODE_ENV ?? "development",
    commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 8) ?? null,
  };

  // The per-visitor limits (scans, leads, free tools, shares) count by the
  // first address in x-forwarded-for, which Vercel sets to the visitor's.
  // Behind another host's proxy it may be missing, or (Next fills it in from
  // the connection when it is missing) the proxy's own private address, and
  // then every visitor shares one allowance. Says which, and through how
  // many proxies, never the address itself.
  const forwarded = req.headers.get("x-forwarded-for");
  const firstHop = forwarded?.split(",")[0].trim() ?? "";
  const hops = forwarded ? forwarded.split(",").length : 0;
  const visitorIp = !forwarded
    ? { seen: false, hops, note: "No x-forwarded-for header: every visitor shares one set of per-visitor limits." }
    : privateAddress(firstHop)
      ? { seen: false, hops, note: "The first x-forwarded-for address is a private one (a proxy's, not the visitor's): every visitor shares one set of per-visitor limits." }
      : { seen: true, hops };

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
    "KV_REST_API_URL",
    "KV_REST_API_TOKEN",
    "NEXT_PUBLIC_UMAMI_WEBSITE_ID",
    "STRIPE_SECRET_KEY",
    "STRIPE_WEBHOOK_SECRET",
    "MONITOR_CRON_SECRET",
  ];
  // Other names the same settings may go by: a database made in the Upstash
  // console hands out UPSTASH_*, and any mail host but Gmail uses SMTP_*.
  // Listed under `present` when set, never as unset.
  const ALTERNATES = ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "SMTP_HOST", "SMTP_USER", "SMTP_PASS"];
  const isSet = (k: string) => Boolean(process.env[k]);
  const present = [...REQUIRED, ...OPTIONAL, ...ALTERNATES].filter(isSet);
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

  // The permanent copy of every lead and order (lib/store.ts).
  const stored = await storeWorks();
  const store =
    stored == null
      ? {
          working: false,
          note: "Off. Leads live only in your inbox (and the server logs). Create a free Upstash Redis database and set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN where the site is hosted, to keep every lead and order.",
        }
      : {
          working: stored,
          note: stored
            ? "Every lead and order is saved (Upstash → Data Browser → towntalk:leads and towntalk:orders)."
            : "Connected but not answering. Check the Upstash URL and token in the hosting settings.",
        };

  // Taking orders (lib/order.ts): there is no card checkout. Buy buttons
  // open /order; each order emails the owner the details and a run link, and
  // the owner sends the payment request. So orders depend on email working.
  const card = stripeOn();
  const orders = card
    ? {
        page: "/order",
        payment: `Card, through Stripe (${stripeMode()} mode)`,
        working: true,
        note: `On. Customers pay on Stripe's page and the audit runs by itself.${email.working ? "" : " But email isn't working, so the audit can't be delivered: fix email first."}${
          (PAYMENT_PROVIDER.name as string) === "Stripe" ? "" : ` The legal pages still name ${PAYMENT_PROVIDER.name}: change LEGAL_NAME, SELLER and PAYMENT_PROVIDER in src/lib/legal.ts.`
        }`,
      }
    : {
    page: "/order",
    payment: `${PAYMENT_LINK_FROM} payment request, sent by you`,
    working: email.working,
    note: email.working
      ? `On. Each order emails you the details and a run link. Send the customer a ${PAYMENT_LINK_FROM} payment request, and press the link once it's paid.`
      : `Orders are taken on /order, but email isn't working, so you won't hear about them${stored ? " (they are saved under towntalk:orders in Upstash)" : ": they exist only in an hour of logs"}. Fix email first.`,
  };

  // Monitor, the monthly plan (lib/monitor): plans live in the store, and
  // /api/monitor/cron must be called hourly for reports to go out.
  const clockSet = (process.env.MONITOR_CRON_SECRET ?? "").trim().length >= 16;
  const lastClock = stored ? await readRecord<{ at?: string; active?: number; pending?: number; due?: number }>("monitor:cron") : null;
  const clockAge = lastClock?.at ? Date.now() - Date.parse(lastClock.at) : null;
  const clockTicking = clockAge != null && clockAge < 3 * 60 * 60 * 1000;
  const monitor = {
    page: "/monitor",
    working: Boolean(stored) && clockSet && clockTicking,
    lastClock: lastClock?.at ?? null,
    plans: lastClock ? { active: lastClock.active ?? 0, pending: lastClock.pending ?? 0, due: lastClock.due ?? 0 } : null,
    note: !stored
      ? "Off: Monitor keeps its plans in the store. Connect Upstash first."
      : !clockSet
        ? "Sign-ups work, but no monthly report will run: set MONITOR_CRON_SECRET (16+ characters) where the site is hosted and in the GitHub repo's Actions secrets, with MONITOR_SITE_URL as an Actions variable."
        : !clockTicking
          ? `Sign-ups work, but /api/monitor/cron ${lastClock?.at ? `last ran ${lastClock.at}` : "has never run"}. Check the Monitor clock workflow in GitHub Actions (or your cron job).`
          : `On. The clock last ran ${lastClock!.at}.${email.working ? "" : " Email is off, so reports run but can't be emailed."}`,
  };

  // Visitor stats (lib/analytics.ts). Baked in at build.
  const analytics = UMAMI_ID
    ? { on: true, note: "Umami counts visits and the scan, report and order steps (cloud.umami.is)." }
    : { on: false, note: "Off. Set NEXT_PUBLIC_UMAMI_WEBSITE_ID in the hosting settings and redeploy to count visitors." };

  // What still stands between a visitor and a delivered, paid audit, in the
  // order to fix it. The assistants' own problems show only after a
  // ?check=assistants run, since finding them costs a real question each.
  const checked = wantsCheck ? await checkAssistants() : null;
  const blockers = [
    ...(email.working ? [] : ["Email: set GMAIL_USER and GMAIL_APP_PASSWORD, so orders reach you and audits reach customers."]),
    ...(stored ? [] : ["Store: connect Upstash, so no lead or order is lost."]),
    ...(checked ?? []).filter((a) => !a.ok).map((a) => `${a.name}: ${a.problem ?? "not answering"}`),
  ];
  const readyToSell = {
    ready: blockers.length === 0 && Boolean(checked),
    blockers,
    reviews: TESTIMONIALS.length,
    note: !checked
      ? "Add ?check=assistants to this URL to include each assistant's own problems."
      : blockers.length
        ? `${blockers.length} thing${blockers.length === 1 ? "" : "s"} to fix before a paid audit is complete.`
        : "Everything a paid audit needs is working.",
  };

  return NextResponse.json(
    {
      status: live.length ? "live" : "not-configured",
      readyToSell,
      deployment,
      diagnostics: {
        present,
        missing,
        optionalUnset: OPTIONAL.filter((k) => !isSet(k)),
        visitorIp,
        hint:
          missing.length === 0
            ? "Every assistant key is reaching this deployment."
            : present.length === 0
              ? "Not one variable is reaching this deployment. They were saved somewhere else: another project, or not for production. Check the environment variables of the hosting that serves this exact address."
              : `${REQUIRED.length - missing.length} of ${REQUIRED.length} assistant keys are reaching this deployment, so the place is right — the ones under \`missing\` are misnamed or were not saved for production.`,
      },
      connected: `${live.length}/${measurable.length}`,
      // What a free scan actually asks (free API tiers only); the paid audit
      // asks every connected assistant.
      freeScan: freeScanProviders().map((p) => p.name),
      siteUrl: canonicalOrigin(),
      email,
      orders,
      store,
      monitor,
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
      ...(checked
        ? { assistantsCheck: checked }
        : { assistantsCheckHint: "Add ?check=assistants to this URL to send each assistant one real question and see exactly why any of them fails." }),
      checkedAt: new Date().toISOString(),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
