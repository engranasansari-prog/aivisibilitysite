import Reveal from "@/components/motion/Reveal";

/**
 * The thesis in one picture: a page of links you had to climb, versus an
 * answer that names three brands. Shows why "page one" stopped being the
 * finish line.
 */
export default function ShiftDiagram() {
  return (
    <Reveal className="shift-grid">
      {/* then */}
      <div className="shift-panel">
        <div className="shift-tag">Then — a page of links</div>
        <div className="shift-links">
          {[90, 74, 82, 68, 78, 60, 71, 55].map((w, i) => (
            <div className="shift-link" key={i} style={{ opacity: 1 - i * 0.1 }}>
              <span className="shift-link-title" style={{ width: `${w}%` }} />
              <span className="shift-link-url" style={{ width: `${w * 0.45}%` }} />
            </div>
          ))}
        </div>
        <div className="shift-note">Ten results. The buyer picks.</div>
      </div>

      <div className="shift-arrow" aria-hidden="true">
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="var(--muted-3)" strokeWidth="1.6" aria-hidden="true">
          <path d="M4 12h15M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      {/* now */}
      <div className="shift-panel shift-panel-now">
        <div className="shift-tag shift-tag-now">Now — one answer</div>
        <div className="shift-answer">
          <p className="shift-answer-text">
            For a practice like yours, the three most recommended are{" "}
            <mark className="shift-mark">Northstar Dental</mark>,{" "}
            <mark className="shift-mark">Brightpath Care</mark> and{" "}
            <mark className="shift-mark">Meridian Clinic</mark>.
          </p>
          <div className="shift-cites">
            <span>3 sources cited</span>
          </div>
        </div>
        <div className="shift-note shift-note-now">
          Three names. If you&rsquo;re not one, you were never considered.
        </div>
      </div>
    </Reveal>
  );
}
