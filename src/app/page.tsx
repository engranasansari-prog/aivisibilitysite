import type { CSSProperties } from "react";
import Link from "next/link";
import Hero from "@/components/home/Hero";
import Ticker from "@/components/home/Ticker";
import ProductPreview from "@/components/home/ProductPreview";
import ProductTour from "@/components/home/ProductTour";
import FeatureSwitcher from "@/components/home/FeatureSwitcher";
import Methodology from "@/components/home/Methodology";
import ShiftDiagram from "@/components/home/ShiftDiagram";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import ScrollTopButton from "@/components/ScrollTopButton";

const h2Style: CSSProperties = {
  fontFamily: "var(--font-display)",
  fontWeight: 700,
  fontSize: "clamp(34px,4.8vw,60px)",
  lineHeight: 1.01,
  letterSpacing: "-0.035em",
  margin: "22px 0 0",
  color: "var(--fg)",
};

export default function Home() {
  return (
    <>
      <Hero />
      <Ticker />

      {/* The product, on video. Placed immediately after the hero because the
          first question a stranger has is not "what is AI visibility" — it is
          "is this a real thing that works". */}
      <div className="band band-raise" style={{ padding: "84px 28px 92px" }}>
        <div style={{ maxWidth: 1060, margin: "0 auto" }}>
          <div
            style={{
              display: "flex",
              alignItems: "end",
              justifyContent: "space-between",
              gap: 20,
              flexWrap: "wrap",
              marginBottom: 32,
            }}
          >
            <div>
              <Eyebrow>See it work</Eyebrow>
              <Reveal
                as="h2"
                style={{ ...h2Style, fontSize: "clamp(28px,3.6vw,44px)", margin: "20px 0 0" }}
              >
                Nineteen seconds, no sign-up.
              </Reveal>
            </div>
            <ScrollTopButton className="btn btn-primary" style={{ padding: "13px 24px" }}>
              Try it yourself
            </ScrollTopButton>
          </div>
          <Reveal>
            <ProductTour />
          </Reveal>
        </div>
      </div>

      {/* 001 — The shift */}
      <div style={{ position: "relative", padding: "96px 28px", overflow: "hidden" }}>
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 0,
            left: "50%",
            transform: "translateX(-50%)",
            width: 1100,
            height: 400,
            background: "radial-gradient(ellipse at top, rgba(85,214,245,0.06), transparent 65%)",
          }}
        />
        <div style={{ position: "relative", maxWidth: 1200, margin: "0 auto" }}>
          <Eyebrow>001 — The shift</Eyebrow>
          <Reveal as="h2" style={{ ...h2Style, maxWidth: "17ch" }}>
            Search didn’t disappear. It moved inside the answer.
          </Reveal>
          <Reveal
            as="p"
            style={{
              fontSize: 18.5,
              lineHeight: 1.6,
              color: "var(--muted)",
              maxWidth: "56ch",
              margin: "20px 0 0",
            }}
          >
            Your buyers now ask an assistant before they ever open a browser tab. If the model
            doesn’t know you, recommend you, or cite you — you’re not in the running.
          </Reveal>
          <ShiftDiagram />
        </div>
      </div>

      {/* The product itself — shown, not described */}
      <div className="band band-raise" style={{ padding: "92px 28px 100px" }}>
        <div style={{ maxWidth: 1060, margin: "0 auto" }}>
          <Eyebrow>The dashboard</Eyebrow>
          <Reveal as="h2" style={{ ...h2Style, maxWidth: "19ch", marginBottom: 18 }}>
            Watch the score climb, assistant by assistant.
          </Reveal>
          <Reveal
            as="p"
            style={{
              fontSize: 18.5,
              lineHeight: 1.6,
              color: "var(--muted)",
              maxWidth: "54ch",
              margin: "0 0 44px",
            }}
          >
            Every scan is stored, so you see the trend rather than a snapshot — which
            questions you started winning, and which assistant moved first.
          </Reveal>
          <ProductPreview />
        </div>
      </div>

      {/* 002 — The platform (bento) */}
      <div style={{ padding: "0 28px 100px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div
            style={{
              display: "flex",
              alignItems: "end",
              justifyContent: "space-between",
              gap: 20,
              flexWrap: "wrap",
              marginBottom: 56,
            }}
          >
            <div>
              <Eyebrow>002 — The platform</Eyebrow>
              <Reveal as="h2" style={{ ...h2Style, maxWidth: "15ch" }}>
                Everything you need to win the answer.
              </Reveal>
            </div>
            <Link href="/platform" className="link-quiet">
              Explore the platform →
            </Link>
          </div>
          <FeatureSwitcher />
        </div>
      </div>

      {/* Trust through method, not invented quotes */}
      <Methodology />

      {/* CTA band */}
      <div style={{ padding: "0 28px 100px" }}>
        <Reveal
          className="cta-band"
          style={{
            position: "relative",
            maxWidth: 1200,
            margin: "0 auto",
            background: "var(--primary)",
            border: "1px solid var(--primary)",
            borderRadius: 32,
            textAlign: "center",
            overflow: "hidden",
          }}
        >
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              top: -160,
              left: "50%",
              transform: "translateX(-50%)",
              width: 800,
              height: 420,
              background:
                "radial-gradient(ellipse at center, color-mix(in srgb, var(--accent) 26%, transparent), transparent 66%)",
              filter: "blur(26px)",
            }}
          />
          <div style={{ position: "relative" }}>
            <Reveal
              as="h2"
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 800,
                fontSize: "clamp(36px,5.4vw,68px)",
                lineHeight: 0.99,
                letterSpacing: "-0.035em",
                margin: 0,
                color: "var(--on-primary)",
              }}
            >
              See how AI <span className="mark-on-ink">sees you</span>.
            </Reveal>
            <p
              style={{
                fontSize: 18.5,
                lineHeight: 1.55,
                color: "rgba(252,251,248,0.74)",
                maxWidth: "44ch",
                margin: "20px auto 34px",
              }}
            >
              Run your free scan, get a full visibility baseline, and start your trial — no credit
              card required.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <ScrollTopButton className="btn btn-primary hov-lift-2">
                Run free scan
              </ScrollTopButton>
              <Link href="/contact" className="link-quiet" style={{ fontSize: 15.5 }}>
                or book a strategy call →
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </>
  );
}
