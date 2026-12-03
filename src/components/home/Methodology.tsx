import Reveal from "@/components/motion/Reveal";
import Stagger from "@/components/motion/Stagger";

const STEPS = [
  {
    n: "01",
    title: "We build your question set",
    body: "Real buyer questions for your category and area — never questions containing your brand name. A question you only win because it names you proves nothing.",
  },
  {
    n: "02",
    title: "We ask every assistant",
    body: "The same questions go to ChatGPT, Gemini, Perplexity, Claude and Grok. They retrieve differently and disagree often, so each gets its own score rather than one blended number.",
  },
  {
    n: "03",
    title: "We read what came back",
    body: "For every answer we record whether you were named, where you appeared among the brands listed, who was named instead, and which sources the assistant cited.",
  },
  {
    n: "04",
    title: "We show you the evidence",
    body: "Every finding comes with the sentence behind it. You can check our work on any line of the report — and you should.",
  },
];

/**
 * Trust through method rather than through quotes.
 *
 * For a company whose product is measurement, showing exactly how the
 * measurement works is stronger proof than any testimonial — and it is
 * proof we can actually stand behind.
 */
export default function Methodology() {
  return (
    <div style={{ padding: "0 28px 150px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <Reveal
          as="h2"
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 700,
            fontSize: "clamp(30px,3.8vw,46px)",
            lineHeight: 1.04,
            letterSpacing: "-0.03em",
            margin: "0 0 18px",
            maxWidth: "20ch",
            color: "var(--fg)",
          }}
        >
          How we measure. No black box.
        </Reveal>
        <Reveal
          as="p"
          style={{
            fontSize: 18.5,
            lineHeight: 1.6,
            color: "var(--muted)",
            maxWidth: "58ch",
            margin: "0 0 48px",
          }}
        >
          Most visibility tools hand you a number and ask you to trust it. Here is exactly what
          ours does, so you can judge the method rather than the marketing.
        </Reveal>

        <Stagger
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(248px,1fr))",
            gap: 16,
          }}
        >
          {STEPS.map((s) => (
            <div key={s.n} className="card card-hover" style={{ padding: 30 }}>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 12.5,
                  color: "var(--accent)",
                  letterSpacing: "0.1em",
                }}
              >
                {s.n}
              </div>
              <h3
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: 19,
                  margin: "14px 0 9px",
                  color: "var(--fg)",
                  lineHeight: 1.3,
                }}
              >
                {s.title}
              </h3>
              <p style={{ color: "var(--muted)", fontSize: 15, lineHeight: 1.6, margin: 0 }}>
                {s.body}
              </p>
            </div>
          ))}
        </Stagger>

        <Reveal
          style={{
            marginTop: 20,
            padding: "26px 28px",
            borderRadius: 18,
            border: "1px solid var(--border)",
            background: "rgba(255,255,255,0.018)",
          }}
        >
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "var(--muted-2)",
              marginBottom: 10,
            }}
          >
            And what we won&rsquo;t claim
          </div>
          <p
            style={{
              color: "var(--body-muted)",
              fontSize: 16,
              lineHeight: 1.65,
              margin: 0,
              maxWidth: "76ch",
            }}
          >
            We can&rsquo;t guarantee a position in any assistant&rsquo;s answer, and nobody
            honestly can — these systems are probabilistic and they change weekly. We don&rsquo;t
            plant hidden text or try to trick models; it doesn&rsquo;t hold and it gets you
            treated as spam. What we do is raise the odds across every engine, measure the trend,
            and show you the working.
          </p>
        </Reveal>
      </div>
    </div>
  );
}
