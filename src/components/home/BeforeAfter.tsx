import SpotIcon, { type SpotIconName } from "@/components/art/SpotIcon";
import Reveal from "@/components/motion/Reveal";
import { BRAND } from "@/lib/theme";

/**
 * Before and after, side by side: what an owner lives with today and what
 * they have once they've seen the audit and made the fixes. Pictures first,
 * four short lines each, so it reads in a glance. It promises knowledge and
 * work, never a place in an answer: nobody can honestly promise that.
 */

const BEFORE: { icon: SpotIconName; text: string }[] = [
  { icon: "missing", text: "Left out of the answer, and you don’t know it" },
  { icon: "rivals", text: "Rivals named instead of you" },
  { icon: "factcheck", text: "AI repeats wrong hours or prices" },
  { icon: "question", text: "No idea what to change" },
];
const AFTER: { icon: SpotIconName; text: string }[] = [
  { icon: "named", text: "You know where you’re named, and where you’re not" },
  { icon: "compare", text: "You see who wins each question, and why" },
  { icon: "fixes", text: "Fixes written for you, ready to paste" },
  { icon: "chart", text: "A re-check that shows what moved" },
];

export default function BeforeAfter() {
  return (
    <section className="hm-band hm-band-white ba" aria-labelledby="ba-title">
      <div className="hm-wrap">
        <div className="hm-head">
          <h2 id="ba-title" className="hm-h2">
            Before and after
          </h2>
          <p className="hm-lede">What changes once you can see what AI says about you.</p>
        </div>
        <div className="ba-grid">
          <Reveal from="left" className="ba-col ba-before">
            <h3 className="ba-title">
              <span className="ba-pill ba-pill-before">Today</span>
              Guessing
            </h3>
            <ul>
              {BEFORE.map((b) => (
                <li key={b.text}>
                  <SpotIcon name={b.icon} size={52} />
                  <span>{b.text}</span>
                </li>
              ))}
            </ul>
          </Reveal>
          <span className="ba-arrow" aria-hidden="true">
            <svg viewBox="0 0 48 48" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 24h28M28 14l10 10-10 10" />
            </svg>
          </span>
          <Reveal from="right" delay={120} className="ba-col ba-after">
            <h3 className="ba-title">
              <span className="ba-pill ba-pill-after">With {BRAND}</span>
              Knowing
            </h3>
            <ul>
              {AFTER.map((b) => (
                <li key={b.text}>
                  <SpotIcon name={b.icon} size={52} />
                  <span>{b.text}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
