import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, softwareApplicationLd } from "@/lib/jsonld";
import type { CSSProperties } from "react";
import Link from "next/link";
import Bar from "@/components/motion/Bar";
import CountUp from "@/components/motion/CountUp";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import Stagger from "@/components/motion/Stagger";
import { CAPABILITIES, DASHBOARD_MENTION_RATE, DASHBOARD_SHARE_OF_VOICE } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/platform" },
  title: "Platform",
  description:
    "Your command center for AI visibility. See, understand and grow how AI assistants talk about your business — in one clean, fast workspace.",
};

const dashCardStyle: CSSProperties = {
  background: "var(--surface-1)",
  border: "1px solid var(--border)",
  borderRadius: 18,
  padding: 26,
};

const dashLabelStyle: CSSProperties = {
  color: "var(--muted-2)",
  fontSize: 12,
  fontFamily: "var(--font-mono)",
  letterSpacing: "0.1em",
  textTransform: "uppercase",
};

export default function PlatformPage() {
  return (
    <>
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Platform", path: "/platform" }]), softwareApplicationLd]} />
      <div style={{ padding: "170px 28px 70px", maxWidth: 1200, margin: "0 auto" }}>
        <Eyebrow>Platform</Eyebrow>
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
          Your command center for <span className="gradient-text-2">AI visibility</span>.
        </Reveal>
        <Reveal
          as="p"
          style={{
            fontSize: 19.5,
            lineHeight: 1.6,
            color: "var(--muted)",
            maxWidth: "52ch",
            margin: "22px 0 0",
          }}
        >
          Everything you need to see, understand and grow how AI assistants talk about your
          business — in one clean, fast workspace.
        </Reveal>
      </div>

      {/* dashboard mock */}
      <div style={{ padding: "0 28px" }}>
        <Reveal
          className="dash-panel"
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            background: "var(--surface-2)",
            border: "1px solid var(--border)",
            borderRadius: 28,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
            gap: 16,
            boxShadow: "var(--shadow-xl)",
          }}
        >
          <div
            style={{
              gridColumn: "1/-1",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 16,
            }}
          >
            <div
              style={{
                color: "var(--fg)",
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: 22,
              }}
            >
              Visibility overview
            </div>
            <span
              style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--muted-3)" }}
            >
              Last 30 days · all assistants
            </span>
          </div>
          <div style={dashCardStyle}>
            <div style={dashLabelStyle}>Visibility score</div>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 800,
                fontSize: 52,
                lineHeight: 1.1,
                color: "var(--data-1)",
                letterSpacing: "-0.03em",
              }}
            >
              <CountUp value={71} />
              <span style={{ fontSize: 20 }}>/100</span>
            </div>
            <div style={{ color: "var(--body-muted)", fontSize: 14 }}>
              ▲ <CountUp value={33} /> pts since baseline
            </div>
          </div>
          <div style={dashCardStyle}>
            <div style={{ ...dashLabelStyle, marginBottom: 16 }}>Mention rate by assistant</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {DASHBOARD_MENTION_RATE.map((row) => (
                <div key={row.name}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      color: "var(--fg)",
                      fontSize: 13.5,
                      marginBottom: 5,
                    }}
                  >
                    <span>{row.name}</span>
                    <CountUp
                      value={row.value}
                      suffix="%"
                      style={{ fontFamily: "var(--font-mono)" }}
                    />
                  </div>
                  <Bar value={row.value} />
                </div>
              ))}
            </div>
          </div>
          <div style={dashCardStyle}>
            <div style={{ ...dashLabelStyle, marginBottom: 16 }}>Share of voice</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {DASHBOARD_SHARE_OF_VOICE.map((row) => (
                <div
                  key={row.name}
                  style={
                    row.self
                      ? {
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "9px 12px",
                          background: "var(--accent)",
                          color: "var(--on-accent)",
                          borderRadius: 10,
                          fontWeight: 700,
                          fontSize: 14,
                          boxShadow: "var(--shadow-sm)",
                        }
                      : row.muted
                        ? {
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "9px 12px",
                            color: "var(--muted-2)",
                            fontSize: 14,
                          }
                        : {
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "9px 12px",
                            background: "var(--surface-2)",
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
        </Reveal>
      </div>

      {/* capabilities */}
      <Stagger
        style={{
          padding: "70px 28px 110px",
          maxWidth: 1200,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))",
          gap: 16,
        }}
      >
        {CAPABILITIES.map((c) => (
          <div
            key={c.tag}
            id={
              { TRACK: "tracking", BENCHMARK: "benchmarking", AEO: "aeo", GEO: "geo", LOCAL: "local", REPORT: "reporting" }[
                c.tag
              ]
            }
            className="card card-hover"
            style={{ scrollMarginTop: 110 }}
          >
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                letterSpacing: "0.14em",
                color: "var(--accent-ink)",
              }}
            >
              {c.tag}
            </div>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: 22,
                letterSpacing: "-0.01em",
                margin: "12px 0 10px",
                color: "var(--fg)",
              }}
            >
              {c.title}
            </h2>
            <p style={{ color: "var(--muted)", fontSize: 15.5, lineHeight: 1.55, margin: 0 }}>
              {c.body}
            </p>
          </div>
        ))}
      </Stagger>

      {/* CTA band */}
      <div style={{ padding: "0 28px 150px" }}>
        <Reveal
          className="cta-band-sm"
          style={{
            position: "relative",
            maxWidth: 1200,
            margin: "0 auto",
            background: "var(--surface-1)",
            border: "1px solid var(--border-soft)",
            borderRadius: 32,
            textAlign: "center",
            overflow: "hidden",
          }}
        >
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              top: -140,
              left: "50%",
              transform: "translateX(-50%)",
              width: 700,
              height: 380,
              background:
                "radial-gradient(ellipse at center, color-mix(in srgb, var(--accent-soft) 42%, transparent), transparent 65%)",
            }}
          />
          <div style={{ position: "relative" }}>
            <Reveal
              as="h2"
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 800,
                fontSize: "clamp(32px,4.6vw,54px)",
                letterSpacing: "-0.035em",
                margin: 0,
                color: "var(--fg)",
              }}
            >
              Start free. See your score today.
            </Reveal>
            <Link
              href="/pricing"
              className="btn btn-primary"
              style={{
                marginTop: 28,
                padding: "17px 32px",
                fontSize: 16,
                boxShadow: "var(--shadow-lg)",
              }}
            >
              Start free trial →
            </Link>
          </div>
        </Reveal>
      </div>
    </>
  );
}
