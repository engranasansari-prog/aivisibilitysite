import type { CSSProperties } from "react";
import Link from "next/link";
import Hero from "@/components/home/Hero";
import Ticker from "@/components/home/Ticker";
import Bar from "@/components/motion/Bar";
import CountUp from "@/components/motion/CountUp";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import Stagger from "@/components/motion/Stagger";
import ScrollTopButton from "@/components/ScrollTopButton";
import {
  BENTO_BENCHMARK,
  BENTO_COPY,
  BENTO_TRACKING,
  HOW_IT_WORKS_STEPS,
  TESTIMONIALS,
} from "@/lib/content";

const h2Style: CSSProperties = {
  fontFamily: "var(--font-display)",
  fontWeight: 700,
  fontSize: "clamp(34px,4.8vw,60px)",
  lineHeight: 1.01,
  letterSpacing: "-0.035em",
  margin: "22px 0 0",
  color: "var(--fg)",
};

const bentoTagStyle: CSSProperties = {
  fontFamily: "var(--font-mono)",
  fontSize: 11,
  letterSpacing: "0.14em",
  color: "var(--accent)",
};

export default function Home() {
  return (
    <>
      <Hero />
      <Ticker />

      {/* 001 — The shift */}
      <div style={{ position: "relative", padding: "110px 28px", overflow: "hidden" }}>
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
          <Stagger
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",
              gap: 16,
              marginTop: 56,
            }}
          >
            {[
              {
                stat: "Zero-click",
                gradient: "linear-gradient(95deg, var(--accent), var(--accent-2))",
                body: "More journeys start and end inside an AI answer. No tab. No visit. Just a recommendation.",
              },
              {
                stat: "A handful",
                gradient: "linear-gradient(95deg, var(--accent-2), var(--accent-3))",
                body: "AI answers cite just a few sources. Page one isn’t enough — you need to be one of the few.",
              },
              {
                stat: "Invisible",
                gradient: "linear-gradient(95deg, var(--accent-3), var(--accent))",
                body: "Most businesses have no idea what AI says about them — or their competitors. You can’t fix what you can’t see.",
              },
            ].map((c) => (
              <div key={c.stat} className="card card-hover">
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 800,
                    fontSize: 42,
                    letterSpacing: "-0.02em",
                    background: c.gradient,
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    color: "transparent",
                  }}
                >
                  {c.stat}
                </div>
                <p
                  style={{
                    color: "var(--muted)",
                    fontSize: 16,
                    lineHeight: 1.55,
                    margin: "12px 0 0",
                  }}
                >
                  {c.body}
                </p>
              </div>
            ))}
          </Stagger>
        </div>
      </div>

      {/* 002 — The platform (bento) */}
      <div style={{ padding: "0 28px 110px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div
            style={{
              display: "flex",
              alignItems: "end",
              justifyContent: "space-between",
              gap: 20,
              flexWrap: "wrap",
              marginBottom: 44,
            }}
          >
            <div>
              <Eyebrow>002 — The platform</Eyebrow>
              <Reveal as="h2" style={{ ...h2Style, maxWidth: "15ch" }}>
                Everything you need to win the answer.
              </Reveal>
            </div>
            <Link
              href="/platform"
              className="btn btn-outline hov-accent"
              style={{ padding: "13px 22px", fontWeight: 600 }}
            >
              Explore the platform →
            </Link>
          </div>
          <Stagger className="bento">
            <div className="card card-hover bento-7">
              <div style={bentoTagStyle}>{BENTO_COPY.track.tag}</div>
              <h3
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: 24,
                  letterSpacing: "-0.015em",
                  margin: "12px 0 8px",
                  color: "var(--fg)",
                }}
              >
                {BENTO_COPY.track.title}
              </h3>
              <p
                style={{
                  color: "var(--muted)",
                  fontSize: 15.5,
                  lineHeight: 1.55,
                  margin: "0 0 24px",
                }}
              >
                {BENTO_COPY.track.body}
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {BENTO_TRACKING.map((row, i) => (
                  <div key={row.name}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        color: "var(--body-muted)",
                        fontSize: 13,
                        marginBottom: 6,
                      }}
                    >
                      <span>{row.name}</span>
                      <CountUp
                        value={row.value}
                        suffix="%"
                        style={{ fontFamily: "var(--font-mono)" }}
                      />
                    </div>
                    <Bar value={row.value} glow={i === 0} />
                  </div>
                ))}
              </div>
            </div>
            <div className="card card-hover bento-5">
              <div style={bentoTagStyle}>{BENTO_COPY.benchmark.tag}</div>
              <h3
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: 24,
                  letterSpacing: "-0.015em",
                  margin: "12px 0 8px",
                  color: "var(--fg)",
                }}
              >
                {BENTO_COPY.benchmark.title}
              </h3>
              <p
                style={{
                  color: "var(--muted)",
                  fontSize: 15.5,
                  lineHeight: 1.55,
                  margin: "0 0 22px",
                }}
              >
                {BENTO_COPY.benchmark.body}
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {BENTO_BENCHMARK.map((row) => (
                  <div
                    key={row.name}
                    style={
                      row.self
                        ? {
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "9px 14px",
                            background: "var(--accent)",
                            color: "#0B0C0D",
                            borderRadius: 10,
                            fontWeight: 700,
                            fontSize: 14,
                            boxShadow: "0 4px 20px -6px var(--accent)",
                          }
                        : {
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "9px 14px",
                            background: "rgba(255,255,255,0.04)",
                            borderRadius: 10,
                            color: "var(--body-muted)",
                            fontSize: 14,
                          }
                    }
                  >
                    <span>{row.name}</span>
                    <CountUp
                      value={row.value}
                      suffix="%"
                      style={{ fontFamily: "var(--font-mono)" }}
                    />
                  </div>
                ))}
              </div>
            </div>
            {BENTO_COPY.cells.map((cell) => (
              <div key={cell.tag} className="card card-hover bento-4">
                <div style={bentoTagStyle}>{cell.tag}</div>
                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 700,
                    fontSize: 21,
                    letterSpacing: "-0.01em",
                    margin: "12px 0 8px",
                    color: "var(--fg)",
                  }}
                >
                  {cell.title}
                </h3>
                <p style={{ color: "var(--muted)", fontSize: 15, lineHeight: 1.55, margin: 0 }}>
                  {cell.body}
                </p>
              </div>
            ))}
            <div
              className="card card-hover-accent35 bento-12"
              style={{
                padding: "26px 32px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 24,
                flexWrap: "wrap",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    background: "var(--accent)",
                    boxShadow: "0 0 14px var(--accent)",
                    animation: "cig-pulse 1.8s ease-in-out infinite",
                    flex: "none",
                  }}
                />
                <div>
                  <div
                    style={{
                      fontFamily: "var(--font-display)",
                      fontWeight: 700,
                      fontSize: 19,
                      color: "var(--fg)",
                    }}
                  >
                    {BENTO_COPY.alerts.title}
                  </div>
                  <div style={{ color: "var(--muted)", fontSize: 14.5 }}>
                    {BENTO_COPY.alerts.body}
                  </div>
                </div>
              </div>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 12,
                  color: "var(--muted-3)",
                  whiteSpace: "nowrap",
                }}
              >
                {BENTO_COPY.alerts.channels}
              </span>
            </div>
          </Stagger>
        </div>
      </div>

      {/* 003 — How it works */}
      <div style={{ padding: "0 28px 110px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <Eyebrow>003 — How it works</Eyebrow>
          <Reveal as="h2" style={{ ...h2Style, margin: "22px 0 48px", maxWidth: "18ch" }}>
            From invisible to cited, in four moves.
          </Reveal>
          <Stagger
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))",
              gap: 16,
            }}
          >
            {HOW_IT_WORKS_STEPS.map((step) => (
              <div
                key={step.num}
                style={{ borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: 22 }}
              >
                <div
                  style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--accent)" }}
                >
                  {step.num}
                </div>
                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 700,
                    fontSize: 21,
                    margin: "12px 0 8px",
                    color: "var(--fg)",
                  }}
                >
                  {step.title}
                </h3>
                <p style={{ color: "var(--muted)", fontSize: 15.5, lineHeight: 1.55, margin: 0 }}>
                  {step.body}
                </p>
              </div>
            ))}
          </Stagger>
        </div>
      </div>

      {/* hybrid model */}
      <div style={{ padding: "0 28px 110px" }}>
        <Stagger
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))",
            gap: 16,
          }}
        >
          <div className="card card-hover-line" style={{ borderRadius: 26, padding: 42 }}>
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 11.5,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: "var(--muted)",
              }}
            >
              Self-serve
            </div>
            <h3
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: 30,
                letterSpacing: "-0.02em",
                margin: "14px 0 12px",
                color: "var(--fg)",
              }}
            >
              The Platform
            </h3>
            <p
              style={{ color: "var(--muted)", fontSize: 16.5, lineHeight: 1.6, margin: "0 0 24px" }}
            >
              Full visibility tracking, benchmarking and optimization playbooks. Perfect if you
              have a team ready to run with the insights.
            </p>
            <Link
              href="/platform"
              className="btn btn-outline btn-outline-strong hov-accent"
              style={{ padding: "12px 20px", fontWeight: 600 }}
            >
              See the platform →
            </Link>
          </div>
          <div
            style={{
              position: "relative",
              overflow: "hidden",
              background:
                "linear-gradient(180deg, color-mix(in srgb, var(--accent) 9%, transparent), rgba(255,255,255,0.02))",
              border: "1px solid color-mix(in srgb, var(--accent) 35%, transparent)",
              borderRadius: 26,
              padding: 42,
              boxShadow: "0 0 70px -30px color-mix(in srgb, var(--accent) 50%, transparent)",
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 11.5,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: "var(--accent)",
              }}
            >
              Done-for-you
            </div>
            <h3
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: 30,
                letterSpacing: "-0.02em",
                margin: "14px 0 12px",
                color: "var(--fg)",
              }}
            >
              Managed Service
            </h3>
            <p
              style={{
                color: "var(--body-muted)",
                fontSize: 16.5,
                lineHeight: 1.6,
                margin: "0 0 24px",
              }}
            >
              A dedicated AI-visibility strategist and content team who do the work —
              implementation, production and reporting — while you run your business.
            </p>
            <Link
              href="/pricing"
              className="btn btn-primary"
              style={{ padding: "12px 22px", boxShadow: "0 8px 30px -10px var(--accent)" }}
            >
              Explore managed →
            </Link>
          </div>
        </Stagger>
      </div>

      {/* testimonials */}
      <div style={{ padding: "0 28px 110px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <Reveal
            as="h2"
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: "clamp(30px,3.8vw,46px)",
              lineHeight: 1.04,
              letterSpacing: "-0.03em",
              margin: "0 0 44px",
              maxWidth: "22ch",
              color: "var(--fg)",
            }}
          >
            Brands are already climbing the answers.
          </Reveal>
          <Stagger
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))",
              gap: 16,
            }}
          >
            {TESTIMONIALS.map((t) => (
              <div
                key={t.initials}
                className="card card-hover-soft"
                style={{ display: "flex", flexDirection: "column" }}
              >
                <p
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 500,
                    fontSize: 19.5,
                    lineHeight: 1.42,
                    letterSpacing: "-0.005em",
                    margin: "0 0 26px",
                    flex: 1,
                    color: "var(--quote)",
                  }}
                >
                  “{t.quote}”
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: "50%",
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid color-mix(in srgb, var(--accent) 45%, transparent)",
                      color: "var(--accent)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 700,
                      fontSize: 14,
                      flex: "none",
                    }}
                  >
                    {t.initials}
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: "var(--fg)" }}>{t.name}</div>
                    <div style={{ color: "var(--muted-2)", fontSize: 13.5 }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </Stagger>
        </div>
      </div>

      {/* CTA band */}
      <div style={{ padding: "0 28px 110px" }}>
        <Reveal
          className="cta-band"
          style={{
            position: "relative",
            maxWidth: 1200,
            margin: "0 auto",
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.1)",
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
                "radial-gradient(ellipse at center, color-mix(in srgb, var(--accent) 20%, transparent), transparent 65%)",
              filter: "blur(8px)",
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
                color: "var(--fg)",
              }}
            >
              See how AI <span className="gradient-text-2">sees you</span>.
            </Reveal>
            <p
              style={{
                fontSize: 18.5,
                lineHeight: 1.55,
                color: "var(--muted)",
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
              <Link
                href="/company"
                className="btn btn-outline btn-outline-strong hov-border30"
                style={{ padding: "17px 28px", fontWeight: 600, fontSize: 16 }}
              >
                Book a strategy call
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </>
  );
}
