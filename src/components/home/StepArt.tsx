/**
 * The picture at the top of each "How it works" step, so the three steps
 * read at a glance: the scan (a website typed in, a score coming back), the
 * audit (four assistants, ten answers each, filling in) and the fix (the
 * ready-made fixes ticked off, the line going up). Each plays once when the
 * steps come into view (the parent wraps them in `PlayInView`) and rests on
 * its finished picture, which is also all a reduced-motion visitor sees.
 *
 * Decorative: the step's own heading and sentence say the same thing.
 * Every number in them is an example.
 */

// Which of the forty example answers name the business: a made-up pattern,
// never a measurement. Ten per assistant, read left to right.
const GRID = [
  "1011010110",
  "0100100010",
  "1101011010",
  "0010001000",
];
const BOTS = ["ChatGPT", "Gemini", "Claude", "Grok"];

export function ScanArt() {
  return (
    <div className="sa sa-scan" aria-hidden="true">
      <div className="sa-field">
        <span className="sa-url">yourbusiness.com</span>
        <span className="sa-caret" />
        <span className="sa-go">Scan</span>
      </div>
      <div className="sa-scan-out">
        <svg viewBox="0 0 60 60" width="64" height="64">
          <circle cx="30" cy="30" r="24" fill="none" stroke="var(--data-track)" strokeWidth="7" />
          <circle className="sa-ring" cx="30" cy="30" r="24" fill="none" stroke="var(--data-you)" strokeWidth="7" strokeLinecap="round" strokeDasharray="101 150.8" transform="rotate(-90 30 30)" />
          <text x="30" y="36" textAnchor="middle" className="sa-ring-num">
            67
          </text>
        </svg>
        <span className="sa-quotes">
          <span className="sa-q sa-q-0">
            <i className="sa-tick" />
            Named in answer 1
          </span>
          <span className="sa-q sa-q-1">
            <i className="sa-cross" />
            Left out of answer 2
          </span>
          <span className="sa-q sa-q-2">
            <i className="sa-tick" />
            Named in answer 3
          </span>
        </span>
      </div>
    </div>
  );
}

export function AuditArt() {
  return (
    <div className="sa sa-audit" aria-hidden="true">
      {GRID.map((row, r) => (
        <div key={BOTS[r]} className="sa-row">
          <span className="sa-bot">{BOTS[r]}</span>
          <span className="sa-dots">
            {row.split("").map((c, i) => (
              <i key={i} className={c === "1" ? "sa-dot sa-on" : "sa-dot"} style={{ animationDelay: `${300 + i * 90 + r * 120}ms` }} />
            ))}
          </span>
        </div>
      ))}
      <span className="sa-badge">40 answers</span>
    </div>
  );
}

export function FixArt() {
  const fixes = ["llms.txt file", "Schema markup", "Five answers to publish"];
  return (
    <div className="sa sa-fix" aria-hidden="true">
      <ul className="sa-list">
        {fixes.map((f, i) => (
          <li key={f} className={`sa-li sa-li-${i}`}>
            <span className="sa-box">
              <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3.5 8.5l3 3 6-6.5" />
              </svg>
            </span>
            {f}
          </li>
        ))}
      </ul>
      <svg className="sa-spark" viewBox="0 0 120 60" width="92" height="46">
        <path className="sa-spark-line" d="M4 50 L30 44 L54 46 L78 28 L104 14" pathLength={1} />
        <circle className="sa-spark-dot" cx="104" cy="14" r="5" />
      </svg>
    </div>
  );
}
