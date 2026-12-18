import PlayInView from "@/components/motion/PlayInView";
import SpotIcon from "@/components/art/SpotIcon";
import { REFUND_DAYS } from "@/lib/legal";

/**
 * "One question, four assistants, one score": the whole product in one
 * picture, for anyone who won't read a paragraph. A customer's question goes
 * out to the four assistants, each answer comes back named or not, and the
 * answers become a score. It plays once each time it scrolls into view
 * (`PlayInView`) and rests on the finished picture; under reduced motion it
 * never moves. Every result in it is an example, and it says so.
 *
 * Under it, four plain facts about the service with their icons.
 */

const ANSWERS = [
  { name: "ChatGPT", named: true, note: "Named 2nd" },
  { name: "Gemini", named: false, note: "Not named" },
  { name: "Claude", named: true, note: "Named 1st" },
  { name: "Grok", named: false, note: "Not named" },
];
// The middle of each assistant's row, in px down the four rows (58px rows,
// 12px gaps), so the wires end on the rows' middles.
const ROWS = [29, 99, 169, 239];
const SCORE = 50;
const RING = 2 * Math.PI * 34;

export default function AskFour() {
  const facts = [
    { icon: "assistants" as const, big: "4", label: "AI assistants checked" },
    { icon: "answers" as const, big: "40", label: "answers read in every audit" },
    { icon: "stopwatch" as const, big: "30s", label: "for the free scan" },
    { icon: "shield" as const, big: `${REFUND_DAYS}`, label: "days to ask for a refund" },
  ];
  return (
    <section className="hm-band hm-band-sunk af" aria-labelledby="af-title">
      <div className="hm-wrap">
        <div className="hm-head af-head">
          <h2 id="af-title" className="hm-h2">
            One question. Four assistants. <span className="h-line">One score.</span>
          </h2>
          <p className="hm-lede">We ask what your customers ask, read every answer, and count how often you’re named.</p>
        </div>

        <PlayInView className="af-stage">
          <figure className="af-flow" aria-label="Example: a customer’s question goes to ChatGPT, Gemini, Claude and Grok. Two name the business and two don’t, which makes a score of 50 out of 100.">
            <div className="af-ask" aria-hidden="true">
              <span className="af-ask-who">A customer asks</span>
              <span className="af-ask-q">“Who’s the best plumber near me?”</span>
            </div>

            <svg className="af-wires" viewBox="0 0 100 268" preserveAspectRatio="none" aria-hidden="true">
              {ROWS.map((y, i) => (
                <path key={y} className={`af-wire af-wire-${i}`} d={`M0 134 C 50 134, 50 ${y}, 100 ${y}`} pathLength={1} />
              ))}
            </svg>

            <ul className="af-bots" aria-hidden="true">
              {ANSWERS.map((a, i) => (
                <li key={a.name} className={`af-bot af-bot-${i}`}>
                  <span className="af-bot-name">{a.name}</span>
                  <span className="af-dots">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className={a.named ? "af-res af-yes" : "af-res af-no"}>
                    {a.named ? (
                      <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3.5 8.5l3 3 6-6.5" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                        <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
                      </svg>
                    )}
                    {a.note}
                  </span>
                </li>
              ))}
            </ul>

            <svg className="af-wires af-wires-in" viewBox="0 0 100 268" preserveAspectRatio="none" aria-hidden="true">
              {ROWS.map((y, i) => (
                <path key={y} className={`af-wire af-win-${i}`} d={`M0 ${y} C 50 ${y}, 50 134, 100 134`} pathLength={1} />
              ))}
            </svg>

            <div className="af-score" aria-hidden="true">
              <svg viewBox="0 0 80 80" width="112" height="112">
                <circle cx="40" cy="40" r="34" fill="none" stroke="var(--data-track)" strokeWidth="9" />
                <circle
                  className="af-ring"
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke="var(--data-you)"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={`${((SCORE / 100) * RING).toFixed(1)} ${RING.toFixed(1)}`}
                  transform="rotate(-90 40 40)"
                />
              </svg>
              <span className="af-score-num">{SCORE}</span>
              <span className="af-score-label">Your score</span>
            </div>
            <figcaption className="af-note">Example. Real scans show real answers.</figcaption>
          </figure>
        </PlayInView>

        <ul className="af-facts">
          {facts.map((f) => (
            <li key={f.label}>
              <SpotIcon name={f.icon} size={60} />
              <span>
                <b>{f.big}</b>
                {f.label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
