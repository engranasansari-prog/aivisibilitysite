import type { Metadata } from "next";
import Link from "next/link";
import Eyebrow from "@/components/motion/Eyebrow";
import Via from "@/components/via/Via";
import { readView } from "@/lib/monitor/links";
import { getPlan, longDate, type Plan } from "@/lib/monitor/plans";
import { MONITOR } from "@/lib/content";

/**
 * A Monitor customer's plan page, from the link in every report: each month's
 * score, who gets named, links to the last few reports, and a cancel button.
 * The link is signed (lib/monitor/links.ts), so there is nothing to log in
 * to; it reads the plan from the store on every visit and is never indexed.
 */

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ token: string }>; searchParams: Promise<{ ended?: string }> };

export const metadata: Metadata = { title: "Your Monitor plan", robots: { index: false, follow: false } };

const month = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

function Gone({ title, body }: { title: string; body: string }) {
  return (
    <section className="sr-wrap">
      <div className="card sr-card sr-gone">
        <Via pose="lost" size={96} />
        <h1>{title}</h1>
        <p>{body}</p>
        <Link href="/monitor" className="btn btn-primary">
          About Monitor&nbsp;→
        </Link>
      </div>
    </section>
  );
}

function statusLine(plan: Plan): string {
  switch (plan.status) {
    case "pending":
      return "Waiting for your first payment. Your first report follows within 24 hours of it.";
    case "active":
      return plan.nextRunAt
        ? `Next report: ${longDate(plan.nextRunAt)}.${plan.credits > 0 ? " Paid." : " We email the payment link a few days before."}`
        : "Active.";
    case "lapsed":
      return "Paused: last month’s payment didn’t arrive. Reply to any report and we’ll send a new link; the report runs as soon as it’s paid.";
    case "cancelled":
      return `Ended${plan.cancelledAt ? ` on ${longDate(plan.cancelledAt)}` : ""}. No more reports or payment links. Your reports stay here.`;
  }
}

export default async function MonitorPlanPage({ params, searchParams }: Props) {
  const { token } = await params;
  const { ended } = await searchParams;
  const t = readView(token);
  if (!t) return <Gone title="This plan link has expired, or it is incomplete." body="Plan links last a year and come with every report. Check the whole link came across, or reply to your latest report and we’ll send it again." />;
  const plan = await getPlan(t.i);
  if (plan === undefined) return <Gone title="We couldn’t load your plan just now." body="Please try again in a minute." />;
  if (!plan) return <Gone title="This plan isn’t here any more." body="Reply to your latest report and we’ll sort it out." />;

  const history = plan.history.slice(-12);
  const latest = plan.history.at(-1);
  const top = latest ? latest.sov.slice(0, 6) : [];
  const maxSov = Math.max(1, ...top.map((s) => s.answers));
  const reports = plan.history.filter((h) => h.url).reverse();

  return (
    <div className="co-page mon-page">
      <Eyebrow>{MONITOR.name}</Eyebrow>
      <h1 className="co-h1" style={{ wordBreak: "break-word" }}>
        {plan.domain}
      </h1>
      <p className="co-lede" role="status">
        {ended ? "Your plan has ended. " : ""}
        {statusLine(plan)}
      </p>

      {history.length > 0 ? (
        <div className="mon-grid">
          <section className="card mon-card" aria-labelledby="mon-trend">
            <h2 id="mon-trend">Your score, month by month</h2>
            <ol className="mon-bars">
              {history.map((h, i) => (
                <li key={h.at} className={i === history.length - 1 ? "is-now" : undefined}>
                  <span className="mon-bar-label">{month(h.at)}</span>
                  <span className="mon-bar-track" aria-hidden="true">
                    <span className="mon-bar-fill" style={{ width: `${Math.max(2, h.score)}%` }} />
                  </span>
                  <span className="mon-bar-value">
                    {h.score}/100 <span className="mon-bar-sub">· named in {h.named} of {h.read}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>
          <section className="card mon-card" aria-labelledby="mon-sov">
            <h2 id="mon-sov">Who got named, {month(latest!.at)}</h2>
            <ol className="mon-bars">
              {top.map((s) => (
                <li key={s.name} className={s.self ? "is-now" : undefined}>
                  <span className="mon-bar-label">
                    {s.name}
                    {s.self ? " (you)" : ""}
                  </span>
                  <span className="mon-bar-track" aria-hidden="true">
                    <span className="mon-bar-fill" style={{ width: `${Math.max(2, Math.round((s.answers / maxSov) * 100))}%` }} />
                  </span>
                  <span className="mon-bar-value">{s.answers} answers</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      ) : (
        <div className="card mon-card">
          <p style={{ margin: 0, color: "var(--muted)" }}>Your first report will show here once it has run.</p>
        </div>
      )}

      {reports.length > 0 && (
        <section className="card mon-card" aria-labelledby="mon-reports" style={{ marginTop: 20 }}>
          <h2 id="mon-reports">Your reports</h2>
          <ul className="mon-reports">
            {reports.map((h) => (
              <li key={h.at}>
                <a href={h.url!}>
                  {longDate(h.at)}: {h.score}/100&nbsp;→
                </a>
              </li>
            ))}
          </ul>
          <p className="mon-note">The full grid, every answer, the sources and the fixes are on each report’s page.</p>
        </section>
      )}

      {plan.status !== "cancelled" && (
        <details className="mon-cancel">
          <summary>Cancel Monitor</summary>
          <p>No more reports or payment links. Your reports stay on this page.</p>
          <form method="post" action="/api/monitor/cancel">
            <input type="hidden" name="t" value={token} />
            <button type="submit" className="btn tier-cta-plain">
              Yes, cancel my plan
            </button>
          </form>
        </details>
      )}
    </div>
  );
}
