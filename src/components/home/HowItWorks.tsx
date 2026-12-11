import { OFFERS } from "@/lib/content";
import ExplainerFilm from "@/components/home/ExplainerFilm";

/**
 * "How it works": the three steps a customer actually takes, in order: the
 * free scan, the paid audit, the fixes. A real sequence, so it is numbered.
 * The free scan's wording comes from the scan's own configuration
 * (`freeScanAsks()` in lib/scan/engine), so it never promises more than the
 * scan asks. Under the steps, the 48-second film tells the same story
 * (`ExplainerFilm`): it plays only when the visitor presses play.
 */
export default function HowItWorks({ asks }: { asks: string }) {
  const audit = OFFERS.find((o) => o.id === "audit")!;
  const dfy = OFFERS.find((o) => o.id === "done-for-you")!;
  const steps = [
    {
      title: "Scan",
      tag: "Free, 30 seconds",
      body: `We ask ${asks} your customers really ask and show who gets named. You get a score and the quotes behind it.`,
    },
    {
      title: "Audit",
      tag: `${audit.price}, paid once`,
      body: "ChatGPT, Gemini, Claude and Grok, 40 answers in all. Why your rivals win, what AI gets wrong about you, and your fixes, written for you.",
    },
    {
      title: "Fix",
      tag: "Yourself, or with us",
      body: `Paste the ready-made fixes yourself, or have us make them for ${dfy.price} a month. A 30-day re-check shows what moved.`,
    },
  ];
  return (
    <section id="how" className="hm-band" aria-labelledby="how-title">
      <div className="hm-wrap">
        <div className="hm-head">
          <h2 id="how-title" className="hm-h2">
            How it works
          </h2>
          <p className="hm-lede">Three steps. The first is free and takes about 30 seconds.</p>
        </div>
        <ol className="hm-steps">
          {steps.map((s, i) => (
            <li key={s.title} className="hm-step">
              <div className="hm-step-top">
                <span className="hm-step-n" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="hm-step-tag">{s.tag}</span>
              </div>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
        <ExplainerFilm price={audit.price} />
      </div>
    </section>
  );
}
