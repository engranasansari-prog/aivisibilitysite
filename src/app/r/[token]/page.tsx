import { AUDIT_PRICE } from "@/lib/prices";
import type { Metadata } from "next";
import Link from "next/link";
import Via from "@/components/via/Via";
import { auditBuyPath } from "@/lib/order";
import { readShare, type SharedScan } from "@/lib/scan/share";
import { resultLabel, toneLabel, verdictFor } from "@/lib/scan/verdict";
import { OG_BASE } from "@/lib/site";
import { BRAND } from "@/lib/theme";

type Props = { params: Promise<{ token: string }> };

const when = (iso: string) => new Date(iso).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function summary(s: SharedScan): string {
  const live = s.results.filter((r) => !r.inAudit && r.status !== "unavailable").map((r) => r.name);
  const who = live.length === 1 ? live[0] : "the assistants checked";
  return s.mentionCount > 0
    ? `${s.brand} scores ${s.score}/100 for AI visibility: ${who} named it, alongside ${s.topCompetitors.slice(0, 2).join(" and ") || "others"}.`
    : `${s.brand} scores ${s.score}/100 for AI visibility: ${who} recommended ${s.topCompetitors.slice(0, 2).join(" and ") || "other businesses"} instead.`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = readShare((await params).token);
  const robots = { index: false, follow: true };
  if (!s) return { title: "Shared scan result", robots };
  return {
    title: `${s.domain}: AI visibility ${s.score}/100`,
    description: summary(s),
    robots,
    openGraph: { ...OG_BASE, title: `${s.domain}: AI visibility ${s.score}/100`, description: summary(s) },
    twitter: { card: "summary_large_image" },
  };
}

export default async function SharedResult({ params }: Props) {
  const { token } = await params;
  const s = readShare(token);
  if (!s) {
    return (
      <section className="sr-wrap">
        <div className="card sr-card sr-gone">
          <Via pose="lost" size={96} />
          <h1>This result has expired, or the link is incomplete.</h1>
          <p>Shared results last 90 days. Run a fresh scan to see where the business stands today.</p>
          <Link href="/#scan" className="btn btn-primary">
            Run a free scan&nbsp;→
          </Link>
        </div>
      </section>
    );
  }
  const live = s.results.filter((r) => !r.inAudit && r.status !== "unavailable");
  return (
    <section className="sr-wrap">
      <p className="sr-kicker">Shared AI visibility result · scanned {when(s.scannedAt)}</p>
      <div className="card sr-card">
        <div className="sr-top">
          <div>
            <div className="sr-score">
              <span className="gradient-text-2">{s.score}</span>
              <small>/100</small>
            </div>
            <div className="sr-grade">Visibility score · {s.grade}</div>
          </div>
          <div className="sr-sum">
            <h1>{s.domain}</h1>
            <p>
              {s.mentionCount > 0 ? (
                <>
                  <strong>{s.brand}</strong> is named by <strong>{live.map((r) => r.name).join(", ") || "the assistants checked"}</strong>
                  {s.topCompetitors.length > 0 && (
                    <>
                      {" "}
                      alongside <strong>{s.topCompetitors.slice(0, 2).join(", ")}</strong>
                    </>
                  )}
                  .{" "}
                </>
              ) : (
                <>
                  <strong>{live.map((r) => r.name).join(", ") || "The assistants checked"}</strong> didn’t name <strong>{s.brand}</strong>
                  {s.topCompetitors.length > 0 && (
                    <>
                      , and recommended <strong>{s.topCompetitors.slice(0, 2).join(", ")}</strong> instead
                    </>
                  )}
                  .{" "}
                </>
              )}
              {verdictFor({ mentionCount: s.mentionCount, checkedCount: s.checkedCount, results: s.results })}
            </p>
          </div>
          <Via pose={s.score >= 75 ? "celebrate" : s.score >= 55 ? "wave" : "think"} size={78} className="sr-via" />
        </div>
        <ul className="sr-rows">
          {s.results.map((r) => {
            const label = resultLabel(r);
            const tone = toneLabel(r.tone);
            return (
              <li key={r.id} className={r.inAudit ? "sr-row sr-row-audit" : "sr-row"}>
                <div>
                  <span className="sr-name">{r.name}</span>
                  {tone && <span className={`tone-tag tone-${tone.kind}`}>{tone.text}</span>}
                  {r.inAudit && <span className="sr-note">Checked in the {AUDIT_PRICE} audit</span>}
                  {r.evidence && <q className="sr-quote">{r.evidence}</q>}
                  {!r.inAudit && r.hitRate > 0 && r.hitRate < 1 && <span className="sr-note">Named in {Math.round(r.hitRate * 100)}% of the questions asked</span>}
                </div>
                <span className={label.named ? "sr-badge sr-badge-yes" : "sr-badge"}>{label.text}</span>
              </li>
            );
          })}
        </ul>
        {s.questions.length > 0 && (
          <div className="sr-block">
            <div className="sr-label">Questions asked</div>
            <ul className="sr-qs">
              {s.questions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          </div>
        )}
        {s.topCompetitors.length > 0 && (
          <div className="sr-block">
            <div className="sr-label">{s.mentionCount > 0 ? "Also recommended" : "Recommended instead"}</div>
            <div className="sr-chips">
              {s.topCompetitors.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </div>
          </div>
        )}
        <p className="sr-fine">
          A snapshot from {when(s.scannedAt)}, measured live by {BRAND}’s free scan. Assistants change their answers over time, so a scan run today
          may differ.
        </p>
      </div>
      <div className="sr-ctas">
        <Link href="/#scan" className="btn btn-primary" data-umami-event="share-to-scan">
          Scan your own business, free&nbsp;→
        </Link>
        <Link href={auditBuyPath(s.domain)} className="btn btn-secondary" data-umami-event="share-to-audit">
          Full audit for {s.domain}: {AUDIT_PRICE}
        </Link>
      </div>
    </section>
  );
}
