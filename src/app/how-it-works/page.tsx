import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd } from "@/lib/jsonld";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import Stagger from "@/components/motion/Stagger";
import { DISCIPLINES, PROCESS_STEPS } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/how-it-works" },
  title: "How it works",
  description:
    "Four disciplines. One visibility engine. AI SEO, AEO, GEO and local SEO working together so your business shows up wherever answers are generated.",
};

export default function HowItWorksPage() {
  return (
    <>
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "How it works", path: "/how-it-works" }])]} />
      <div style={{ padding: "170px 28px 50px", maxWidth: 1200, margin: "0 auto" }}>
        <Eyebrow>How it works</Eyebrow>
        <Reveal
          as="h1"
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: "clamp(42px,6vw,78px)",
            lineHeight: 0.98,
            letterSpacing: "-0.04em",
            margin: "22px 0 0",
            maxWidth: "16ch",
            color: "var(--fg)",
          }}
        >
          Four disciplines. One <span className="gradient-text-2">visibility</span> engine.
        </Reveal>
        <Reveal
          as="p"
          style={{
            fontSize: 19.5,
            lineHeight: 1.6,
            color: "var(--muted)",
            maxWidth: "54ch",
            margin: "22px 0 0",
          }}
        >
          AI visibility isn’t a single trick — it’s four disciplines working together. We run all
          of them so your business shows up wherever answers are generated.
        </Reveal>
      </div>

      <Stagger
        style={{
          padding: "40px 28px 40px",
          maxWidth: 1200,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))",
          gap: 16,
        }}
      >
        {DISCIPLINES.map((d) => (
          <div key={d.abbr} className="card card-hover" style={{ padding: 34 }}>
            <div
              style={{
                display: "inline-block",
                fontFamily: "var(--font-mono)",
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: "0.08em",
                background: "var(--accent)",
                color: "#0B0C0D",
                padding: "6px 12px",
                borderRadius: 8,
                boxShadow: "0 4px 18px -6px var(--accent)",
              }}
            >
              {d.abbr}
            </div>
            <h3
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: 24,
                letterSpacing: "-0.015em",
                margin: "20px 0 10px",
                color: "var(--fg)",
              }}
            >
              {d.title}
            </h3>
            <p style={{ color: "var(--muted)", fontSize: 16, lineHeight: 1.6, margin: 0 }}>
              {d.body}
            </p>
          </div>
        ))}
      </Stagger>

      <div style={{ padding: "60px 28px 110px", maxWidth: 1200, margin: "0 auto" }}>
        <Reveal
          className="panel-pad"
          style={{
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 28,
          }}
        >
          <Reveal
            as="h2"
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: "clamp(26px,3.4vw,40px)",
              letterSpacing: "-0.025em",
              color: "var(--fg)",
              margin: "0 0 40px",
            }}
          >
            How an engagement runs
          </Reveal>
          <Stagger
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
              gap: 24,
            }}
          >
            {PROCESS_STEPS.map((p) => (
              <div
                key={p.num}
                style={{
                  borderTop: "1px solid color-mix(in srgb, var(--accent) 55%, transparent)",
                  paddingTop: 18,
                }}
              >
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 12,
                    color: "var(--accent)",
                    letterSpacing: "0.1em",
                  }}
                >
                  {p.num}
                </div>
                <h4
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 700,
                    fontSize: 19,
                    color: "var(--fg)",
                    margin: "8px 0 8px",
                  }}
                >
                  {p.title}
                </h4>
                <p style={{ color: "var(--muted)", fontSize: 14.5, lineHeight: 1.5, margin: 0 }}>
                  {p.body}
                </p>
              </div>
            ))}
          </Stagger>
        </Reveal>
      </div>
    </>
  );
}
