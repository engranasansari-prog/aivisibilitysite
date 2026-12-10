import { resultLabel } from "@/lib/scan/verdict";

type Side = {
  domain: string;
  score: number;
  grade: string;
  results: { id: string; name: string; status: string; rank: number | null; attempted?: boolean; inAudit?: boolean }[];
};

/**
 * The visitor's result next to a competitor's, from the same free scan, so
 * the difference is like for like. Graphite for them, the lime only for the
 * visitor's own bar.
 */
export default function ScanCompare({ mine, theirs }: { mine: Side; theirs: Side }) {
  const diff = theirs.score - mine.score;
  const live = (s: Side) => s.results.filter((r) => !r.inAudit && r.status !== "unavailable");
  const named = (s: Side) => live(s).some((r) => r.status === "cited" || r.status === "mentioned");
  const who = live(theirs).map((r) => r.name)[0] ?? "The assistant";
  const line =
    diff > 0
      ? `${theirs.domain} scores ${diff} point${diff === 1 ? "" : "s"} higher than you.${named(theirs) && !named(mine) ? ` ${who} names them and not you: the audit shows which pages put them there.` : ""}`
      : diff < 0
        ? `You’re ${-diff} point${diff === -1 ? "" : "s"} ahead of ${theirs.domain}.${!named(mine) ? "" : " The audit checks whether that holds on ChatGPT, Claude and Grok too."}`
        : `You and ${theirs.domain} are level.`;
  const rows: [string, Side, boolean][] = [
    ["You", mine, true],
    ["Them", theirs, false],
  ];
  return (
    <div className="cmp" aria-label="Your result compared with the competitor’s">
      <div className="cmp-title">You vs a competitor</div>
      {rows.map(([label, s, you]) => (
        <div key={label} className="cmp-row">
          <div className="cmp-who">
            <span className="cmp-label">{label}</span>
            <span className="cmp-domain">{s.domain}</span>
          </div>
          <div className="cmp-bar" aria-hidden="true">
            <span style={{ width: `${Math.max(2, s.score)}%`, background: you ? "var(--data-you)" : "var(--data-2)" }} />
          </div>
          <div className="cmp-score">
            {s.score}
            <small>/100</small>
          </div>
          <div className="cmp-badges">
            {live(s).map((r) => (
              <span key={r.id} className={resultLabel(r).named ? "cmp-badge cmp-badge-yes" : "cmp-badge"}>
                {r.name}: {resultLabel(r).text}
              </span>
            ))}
          </div>
        </div>
      ))}
      <p className="cmp-line">{line}</p>
    </div>
  );
}
