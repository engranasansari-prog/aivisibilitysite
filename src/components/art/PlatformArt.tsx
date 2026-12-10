import Via from "@/components/via/Via";

/**
 * Platform hero art: "Measure it. Fix it. Prove it." as a chart — an example
 * account's AI visibility score over six months, with the three steps marked
 * where they happen. Labelled as an example; the numbers are illustrative.
 * Pure SVG + CSS; the line draws in once, and nothing moves under reduced
 * motion.
 */

/** The example account's score by month. The platform page's monthly report
 *  shows the same account, so it reads these too and the two never disagree. */
export const PLATFORM_SCORES = [38, 40, 47, 55, 64, 72] as const;
const SCORES = PLATFORM_SCORES;
const FIRST = SCORES[0];
const LAST = SCORES[SCORES.length - 1];
const X0 = 24;
const STEP = 70;
const y = (s: number) => 150 - (s - 30) * 2.6;
const PTS = SCORES.map((s, i) => [X0 + i * STEP, y(s)] as const);
const LINE = PTS.map(([x, py], i) => `${i ? "L" : "M"}${x} ${py.toFixed(1)}`).join(" ");
const AREA = `${LINE} L${PTS[PTS.length - 1][0]} 156 L${X0} 156 Z`;
const MILESTONES = [
  { i: 0, label: "Measure" },
  { i: 2, label: "Fix" },
  { i: 5, label: "Prove" },
];

export default function PlatformArt() {
  return (
    <div
      className="art art-platform"
      role="img"
      aria-label={`Example: an AI visibility score rising from ${FIRST} to ${LAST} over six months — measured first, fixed in month three, then proved by monthly re-audits.`}
    >
      <div className="art-glow" aria-hidden="true" />
      <div className="art-dots" aria-hidden="true" />

      <div className="art-card pa-card" aria-hidden="true">
        <div className="pa-head">
          <span className="art-label">AI visibility score</span>
          <span className="art-tag">Example</span>
        </div>
        <div className="pa-score">
          <b>{LAST}</b>
          <span>/100</span>
          <em>▲ {LAST - FIRST} since month 1</em>
        </div>
        <svg className="pa-chart" viewBox="0 0 400 176">
          <defs>
            <linearGradient id="pa-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--accent)" stopOpacity="0.55" />
              <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[40, 80, 120].map((gy) => (
            <line key={gy} x1="16" x2="392" y1={gy} y2={gy} stroke="var(--border)" strokeDasharray="3 5" />
          ))}
          <path d={AREA} fill="url(#pa-fill)" className="pa-area" />
          <path d={LINE} fill="none" stroke="var(--fg)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="pa-line" pathLength={1} />
          {PTS.map(([x, py], i) => (
            <circle key={i} cx={x} cy={py} r={i === PTS.length - 1 ? 6.5 : 4.5} fill={i === PTS.length - 1 ? "var(--accent)" : "var(--surface-1)"} stroke="var(--fg)" strokeWidth="2.5" className="pa-pt" style={{ animationDelay: `${0.35 + i * 0.14}s` }} />
          ))}
          {MILESTONES.map(({ i, label }) => {
            const [x, py] = PTS[i];
            const w = label.length * 7.4 + 18;
            const bx = Math.min(Math.max(x - w / 2, 4), 396 - w);
            return (
              <g key={label} className="pa-mile" style={{ animationDelay: `${0.6 + i * 0.14}s` }}>
                <line x1={x} x2={x} y1={py - 9} y2={py - 22} stroke="var(--fg)" strokeWidth="1.5" />
                <rect x={bx} y={py - 44} width={w} height="22" rx="11" fill={label === "Prove" ? "var(--fg)" : "var(--surface-1)"} stroke="var(--fg)" strokeWidth="1.5" />
                <text x={bx + w / 2} y={py - 29} textAnchor="middle" className="pa-mile-text" fill={label === "Prove" ? "var(--accent)" : "var(--fg)"}>
                  {label}
                </text>
              </g>
            );
          })}
          {PTS.map(([x], i) => (
            <text key={i} x={x} y="172" textAnchor="middle" className="pa-month">
              M{i + 1}
            </text>
          ))}
        </svg>
      </div>

      <div className="art-chip pa-chip-fix" aria-hidden="true">
        <span className="art-check">✓</span>
        <span>
          <b>Fixes live</b>
          <small>llms.txt · JSON-LD · 5 answers</small>
        </span>
      </div>
      <div className="art-chip pa-chip-ai" aria-hidden="true">
        <span className="pa-dots">
          <i style={{ background: "#10a37f" }} />
          <i style={{ background: "linear-gradient(135deg,#4285f4,#9b72cb)" }} />
          <i style={{ background: "#d97757" }} />
          <i style={{ background: "#15171c" }} />
        </span>
        <span>
          <b>Re-checked monthly</b>
          <small>same questions, all four assistants</small>
        </span>
      </div>
      <div className="pa-via" aria-hidden="true">
        <Via pose="celebrate" size={108} />
      </div>
    </div>
  );
}
