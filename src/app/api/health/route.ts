import { NextResponse } from "next/server";
import { canonicalOrigin } from "@/lib/canonical";
import { PROVIDERS, publicNote } from "@/lib/scan/providers";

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

export async function GET() {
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
  const measurable = assistants.filter((a) => a.id !== "copilot");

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
  // Optional: the site works correctly without either. The canonical origin
  // has a pinned default, and leads are logged when no webhook is set.
  const OPTIONAL = ["NEXT_PUBLIC_SITE_URL", "LEADS_WEBHOOK_URL"];
  const isSet = (k: string) => Boolean(process.env[k]);
  const present = [...REQUIRED, ...OPTIONAL].filter(isSet);
  const missing = REQUIRED.filter((k) => !isSet(k));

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
      siteUrl: canonicalOrigin(),
      leadDelivery: process.env.LEADS_WEBHOOK_URL ? "webhook" : "log-only",
      summary: live.length
        ? `${live.length} of ${measurable.length} assistants connected — scans run live.`
        : "No assistant APIs connected. Scans are queued for email delivery instead of being faked.",
      assistants,
      checkedAt: new Date().toISOString(),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
