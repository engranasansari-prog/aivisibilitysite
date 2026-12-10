import type { CSSProperties } from "react";
import Link from "next/link";
import localFont from "next/font/local";
import Hero from "@/components/home/Hero";
import { configuredProviders, freeScanProviders } from "@/lib/scan/providers";
import Ticker from "@/components/home/Ticker";
import ProductTour from "@/components/home/ProductTour";
import FeatureSwitcher from "@/components/home/FeatureSwitcher";
import Methodology from "@/components/home/Methodology";
import ShiftDiagram from "@/components/home/ShiftDiagram";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import ScrollTopButton from "@/components/ScrollTopButton";
import WhoItsFor from "@/components/home/WhoItsFor";
import WhatYouGet from "@/components/home/WhatYouGet";
import PricingPreview from "@/components/home/PricingPreview";
import FaqList from "@/components/pricing/FaqList";
import { HOME_FAQS } from "@/lib/content";
import { mailMode } from "@/lib/mail-config";

// Handwriting for the note beside the scan button, and nothing else. Self-
// hosted (Caveat, OFL, Latin only, 17 KB) and called here, not in the root
// layout, so only the homepage loads it.
const hand = localFont({
  src: "./fonts/caveat-600-latin.woff2",
  weight: "600",
  variable: "--font-hand",
  display: "swap",
});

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
      <div className={hand.variable}>
        <Hero
          connected={configuredProviders().length}
          emailOn={mailMode() !== "off"}
          freeNames={freeScanProviders().map((p) => p.name)}
        />
      </div>
      <Ticker />

      {/* Who it's for: the owner has to see their own trade before anything
          else on the page is worth reading. */}
      <WhoItsFor />

      {/* The product, on video. Placed immediately after the hero because the
          first question a stranger has is not "what is AI visibility" — it is
          "is this a real thing that works". */}
      <div className="band band-ink" style={{ padding: "84px 28px 92px" }}>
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
                From domain to fix list in 30 seconds.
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

      {/* What the $199 buys, shown rather than described. */}
      <WhatYouGet />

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
          <Eyebrow>The shift</Eyebrow>
          <Reveal as="h2" style={{ ...h2Style, maxWidth: "22ch" }}>
            <span className="h-line">Search didn’t disappear.</span>{" "}
            <span className="h-line">It moved inside the answer.</span>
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
              <Eyebrow>The platform</Eyebrow>
              <Reveal as="h2" style={{ ...h2Style, maxWidth: "15ch" }}>
                Everything you need to win the answer.
              </Reveal>
            </div>
            <Link href="/platform" className="link-quiet">
              Explore the platform&nbsp;→
            </Link>
          </div>
          <FeatureSwitcher />
        </div>
      </div>

      {/* Trust through method, not invented quotes */}
      <Methodology />

      {/* The three prices, so nobody has to leave the page to find them. */}
      <PricingPreview />

      {/* The five questions that stop a purchase; the rest are on /pricing. */}
      <section className="home-faq" aria-labelledby="home-faq-title">
        <Eyebrow>Questions</Eyebrow>
        <Reveal as="h2" id="home-faq-title" className="home-h2" style={{ marginBottom: 28 }}>
          What owners ask us.
        </Reveal>
        <FaqList items={HOME_FAQS} />
        <Link href="/pricing#faq" className="link-quiet home-faq-more">
          More questions&nbsp;→
        </Link>
      </section>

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
              See your score free in 30 seconds. Want the full picture? The $199 audit puts ten
              questions to every assistant and tells you exactly what to fix.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <ScrollTopButton className="btn btn-primary hov-lift-2">
                Run free scan
              </ScrollTopButton>
              <Link href="/pricing#audit" className="link-quiet" style={{ fontSize: 15.5 }}>
                or get the full audit&nbsp;→
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </>
  );
}
