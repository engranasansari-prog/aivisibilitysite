import { AUDIT_PRICE } from "@/lib/prices";
import SpotIcon, { type SpotIconName } from "@/components/art/SpotIcon";
import type { Metadata } from "next";
import { searchTitle } from "@/lib/search-title";
import PlatformArt, { PLATFORM_SCORES } from "@/components/art/PlatformArt";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, softwareApplicationLd } from "@/lib/jsonld";
import type { CSSProperties } from "react";
import Link from "next/link";
import Bar from "@/components/motion/Bar";
import CountUp from "@/components/motion/CountUp";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import Stagger from "@/components/motion/Stagger";
import ProductTour from "@/components/home/ProductTour";
import Methodology from "@/components/home/Methodology";
import Via from "@/components/via/Via";
import { CAPABILITIES, DISCIPLINES, PROCESS_STEPS, DASHBOARD_MENTION_RATE, DASHBOARD_SHARE_OF_VOICE } from "@/lib/content";
import { BRAND } from "@/lib/theme";

export const metadata: Metadata = {
  alternates: { canonical: "/platform" },
  title: searchTitle("How It Works: AI Visibility Scan, Audit and Fixes"),
  description:
    `How ${BRAND} measures and fixes your AI visibility: tracking, competitor benchmarking, AEO, GEO and local, and how an engagement runs, step by step.`,
};

// A drawing for each card, so each reads before its words do.
const CAP_ICON: Record<string, SpotIconName> = {
  TRACK: "chart",
  BENCHMARK: "compare",
  AEO: "target",
  GEO: "assistants",
  LOCAL: "pin",
  REPORT: "report",
};
const DISC_ICON: Record<string, SpotIconName> = { "AI SEO": "robot", AEO: "named", GEO: "sparkle", Local: "listing" };
const STEP_ICON: Record<string, SpotIconName> = {
  Baseline: "search",
  Diagnose: "sources",
  Optimize: "fixes",
  Amplify: "megaphone",
  Measure: "recheck",
};

const dashCardStyle: CSSProperties = {
  background: "var(--surface-1)",
  border: "1px solid var(--line)",
  borderRadius: 18,
  padding: 26,
  boxShadow: "var(--shadow-sm)",
};

const dashLabelStyle: CSSProperties = {
  color: "var(--muted-2)",
  fontSize: 13.5,
  fontWeight: 700,
  fontFamily: "var(--font-body)",
};

const SCORE_FIRST = PLATFORM_SCORES[0];
const SCORE_LAST = PLATFORM_SCORES[PLATFORM_SCORES.length - 1];

/** The example account's score month by month, under the big number: the same
 *  six months the hero chart shows. Static, graphite, the latest month marked. */
function ScoreTrend() {
  const W = 260;
  const H = 70;
  const PAD = 7;
  const lo = Math.min(...PLATFORM_SCORES) - 4;
  const hi = Math.max(...PLATFORM_SCORES) + 4;
  const n = PLATFORM_SCORES.length;
  const x = (i: number) => PAD + (i * (W - PAD * 2)) / (n - 1);
  const y = (v: number) => PAD + ((hi - v) * (H - PAD * 2)) / (hi - lo);
  const line = PLATFORM_SCORES.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const last = n - 1;
  return (
    <figure className="dash-trend">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Score by month: ${PLATFORM_SCORES.join(", ")}.`}
      >
        <line x1={PAD} x2={W - PAD} y1={H - 1} y2={H - 1} stroke="var(--data-track)" strokeWidth="2" />
        <path d={line} fill="none" stroke="var(--data-1)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {PLATFORM_SCORES.map((v, i) => (
          <circle
            key={i}
            cx={x(i)}
            cy={y(v)}
            r={i === last ? 5.5 : 3.2}
            fill={i === last ? "var(--data-you)" : "var(--surface-1)"}
            stroke="var(--data-1)"
            strokeWidth="2"
          />
        ))}
      </svg>
      <figcaption aria-hidden="true">
        {PLATFORM_SCORES.map((_, i) => (
          <span key={i}>M{i + 1}</span>
        ))}
      </figcaption>
    </figure>
  );
}

export default function PlatformPage() {
  return (
    <>
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "How it works", path: "/platform" }]), softwareApplicationLd]} />
      <div className="ph">
        <div className="ph-copy">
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
          Measure it. Fix it. <span className="gradient-text-2" style={{ whiteSpace: "nowrap" }}>Prove it</span>.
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
          A free scan to see where you stand, a full audit to see why, and a team to fix it — with
          a monthly report that shows the score moving.
        </Reveal>
        </div>
        <div className="ph-art">
          <PlatformArt />
        </div>
      </div>

      {/* dashboard mock */}
      <div style={{ padding: "0 28px" }}>
        <Reveal
          className="dash-panel"
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            background: "var(--surface-2)",
            border: "1px solid var(--line)",
            borderRadius: 28,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
            gap: 16,
            boxShadow: "var(--shadow-lg)",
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
              Monthly report
            </div>
            <span style={{ fontSize: 14, color: "var(--muted)" }}>
              An example of what done-for-you clients get each month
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
              <CountUp value={SCORE_LAST} />
              <span style={{ fontSize: 20 }}>/100</span>
            </div>
            <div style={{ color: "var(--body-muted)", fontSize: 14 }}>
              ▲ <CountUp value={SCORE_LAST - SCORE_FIRST} /> pts since month 1
            </div>
            <ScoreTrend />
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
                      style={{ fontVariantNumeric: "tabular-nums", fontWeight: 700 }}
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
                          border: "1px solid var(--line)",
                          fontWeight: 700,
                          fontSize: 14,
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
                    style={{ fontVariantNumeric: "tabular-nums", fontWeight: 700 }}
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
          padding: "60px 28px 96px",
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
            className="card"
            style={{ scrollMarginTop: 110 }}
          >
            <SpotIcon name={CAP_ICON[c.tag] ?? "chart"} size={64} className="pl-icon" />
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 800,
                fontSize: 22,
                letterSpacing: "-0.015em",
                margin: "0 0 10px",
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

      {/* The four disciplines — folded in from /how-it-works, which was the
          same story told on a second page. */}
      <div className="band band-sunk" style={{ padding: "92px 28px 100px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <Eyebrow>The disciplines</Eyebrow>
          <Reveal
            as="h2"
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 800,
              fontSize: "clamp(30px,4.2vw,50px)",
              lineHeight: 1.04,
              letterSpacing: "-0.03em",
              color: "var(--fg)",
              margin: "22px 0 0",
              maxWidth: "18ch",
            }}
          >
            <span className="h-line">Four disciplines.</span>{" "}
            <span className="h-line">One visibility engine.</span>
          </Reveal>
          <Reveal
            as="p"
            style={{
              fontSize: 18.5,
              lineHeight: 1.6,
              color: "var(--muted)",
              maxWidth: "54ch",
              margin: "20px 0 44px",
            }}
          >
            AI visibility isn’t a single trick — it’s four disciplines working together. We run
            all of them so your business shows up wherever answers are generated.
          </Reveal>
          <Stagger
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
              gap: 16,
            }}
          >
            {DISCIPLINES.map((d) => (
              <div key={d.abbr} className="card" style={{ padding: 32 }}>
                <SpotIcon name={DISC_ICON[d.abbr] ?? "target"} size={64} className="pl-icon" />
                <div
                  style={{
                    display: "inline-block",
                    fontSize: 13,
                    fontWeight: 800,
                    background: "var(--accent)",
                    color: "var(--on-accent)",
                    padding: "5px 11px",
                    borderRadius: 999,
                  }}
                >
                  {d.abbr}
                </div>
                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 700,
                    fontSize: 22,
                    letterSpacing: "-0.015em",
                    margin: "18px 0 10px",
                    color: "var(--fg)",
                  }}
                >
                  {d.title}
                </h3>
                <p style={{ color: "var(--muted)", fontSize: 15.5, lineHeight: 1.6, margin: 0 }}>
                  {d.body}
                </p>
              </div>
            ))}
          </Stagger>
        </div>
      </div>

      {/* How an engagement runs */}
      <div
        id="the-engagement"
        style={{ padding: "92px 28px 36px", maxWidth: 1200, margin: "0 auto", scrollMarginTop: 90 }}
      >
        <Eyebrow>The engagement</Eyebrow>
        <Reveal
          as="h2"
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: "clamp(30px,4.2vw,50px)",
            lineHeight: 1.04,
            letterSpacing: "-0.03em",
            color: "var(--fg)",
            margin: "22px 0 44px",
            maxWidth: "22ch",
          }}
        >
          How an engagement runs.
        </Reveal>
        <Stagger
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
            gap: 24,
          }}
        >
          {PROCESS_STEPS.map((pr) => (
            <div key={pr.num} className="pl-step">
              <span className="pl-step-pic" aria-hidden="true">
                <SpotIcon name={STEP_ICON[pr.title] ?? "chart"} size={72} />
                <span className="pl-step-n">{Number(pr.num)}</span>
              </span>
              <h3
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 800,
                  fontSize: 20,
                  color: "var(--fg)",
                  margin: "8px 0 8px",
                }}
              >
                {pr.title}
              </h3>
              <p style={{ color: "var(--muted)", fontSize: 14.5, lineHeight: 1.5, margin: 0 }}>
                {pr.body}
              </p>
            </div>
          ))}
        </Stagger>
      </div>

      {/* The product on video, and how the measurement works: the proof
          that it is a real thing that works, without invented quotes. */}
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
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 800,
                  fontSize: "clamp(28px,3.6vw,44px)",
                  lineHeight: 1.01,
                  letterSpacing: "-0.04em",
                  margin: "20px 0 0",
                  color: "var(--fg)",
                }}
              >
                From website to fix list in 30 seconds.
              </Reveal>
            </div>
            <Link href="/#scan" className="btn btn-primary" style={{ padding: "13px 24px" }}>
              Try it yourself
            </Link>
          </div>
          <Reveal>
            <ProductTour />
          </Reveal>
        </div>
      </div>

      <Methodology />

      {/* The closing card: the two next steps, with Via celebrating. */}
      <div style={{ padding: "0 28px 100px" }}>
        <Reveal className="pl-end">
          <Via pose="celebrate" size={132} className="pl-end-via" />
          <div className="pl-end-copy">
            <h2 className="pl-end-title">
              <span className="h-line">Start free.</span>{" "}
              <span className="h-line">See your score today.</span>
            </h2>
            <p className="pl-end-sub">
              The free scan takes about 30 seconds. The {AUDIT_PRICE} audit asks all four assistants and writes your fixes.
            </p>
          </div>
          <div className="pl-end-actions">
            <Link href="/#scan" className="btn btn-primary">
              Run the free scan
            </Link>
            <Link href="/pricing" className="btn btn-secondary">
              See pricing
            </Link>
          </div>
        </Reveal>
      </div>
    </>
  );
}
