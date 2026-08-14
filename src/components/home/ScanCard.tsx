"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SCAN_PLATFORMS } from "@/lib/content";

type ScanPhase = "idle" | "scanning" | "done";

/**
 * The hero "free AI visibility scan" — a mocked/simulated demo, exactly like
 * the prototype: idle form → 460ms-interval progress rows → hardcoded 38/100
 * sample result.
 */
export default function ScanCard() {
  const [phase, setPhase] = useState<ScanPhase>("idle");
  const [step, setStep] = useState(0);
  const [query, setQuery] = useState("");
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  const runScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase === "scanning") return;
    setPhase("scanning");
    setStep(0);
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => {
      setStep((s) => {
        const next = s + 1;
        if (next >= 5) {
          if (timer.current) clearInterval(timer.current);
          setPhase("done");
          return 5;
        }
        return next;
      });
    }, 460);
  };

  const resetScan = () => {
    if (timer.current) clearInterval(timer.current);
    setPhase("idle");
    setStep(0);
  };

  return (
    <>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 18,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 9,
            fontFamily: "var(--font-mono)",
            fontSize: 11.5,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: "var(--muted)",
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: "var(--accent)",
              boxShadow: "0 0 10px var(--accent)",
              animation: "cig-pulse 1.6s ease-in-out infinite",
              flex: "none",
            }}
          />
          Free AI visibility scan
        </div>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--muted-3)" }}>
          ~30 sec
        </span>
      </div>

      {phase === "idle" && (
        <div>
          <form onSubmit={runScan} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="yourbrand.com"
              aria-label="Your website"
              style={{
                flex: 1,
                minWidth: 220,
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.12)",
                color: "var(--fg)",
                borderRadius: 14,
                padding: "16px 18px",
                fontSize: 16,
              }}
            />
            <button
              type="submit"
              className="btn btn-primary hov-lift-1"
              style={{ borderRadius: 14, padding: "16px 26px", fontSize: 16 }}
            >
              Run free scan →
            </button>
          </form>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              marginTop: 16,
              flexWrap: "wrap",
              color: "var(--muted-3)",
              fontSize: 13,
            }}
          >
            <span>No credit card</span>
            <span style={{ opacity: 0.4 }}>·</span>
            <span>All 5 major assistants</span>
            <span style={{ opacity: 0.4 }}>·</span>
            <span>Instant baseline</span>
          </div>
        </div>
      )}

      {phase === "scanning" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }} aria-live="polite">
          <div style={{ color: "var(--fg)", fontSize: 15, fontWeight: 600, marginBottom: 4 }}>
            Querying assistants for your category…
          </div>
          {SCAN_PLATFORMS.map((p, i) => {
            const st = i < step ? "done" : i === step ? "active" : "pending";
            return (
              <div
                key={p.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 14px",
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  borderRadius: 12,
                  opacity: st === "pending" ? 0.45 : 1,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: "50%",
                      flex: "none",
                      background: st === "pending" ? "rgba(255,255,255,0.15)" : "var(--accent)",
                      ...(st !== "pending" ? { boxShadow: "0 0 10px var(--accent)" } : null),
                      ...(st === "active"
                        ? { animation: "cig-pulse 1s ease-in-out infinite" }
                        : null),
                    }}
                  />
                  <span style={{ color: "var(--fg)", fontSize: 15, fontWeight: 600 }}>{p.name}</span>
                </div>
                <span
                  style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--muted)" }}
                >
                  {st === "done" ? "Analyzed" : st === "active" ? "Querying…" : "Queued"}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {phase === "done" && (
        <div style={{ animation: "cig-rise .4s ease both" }}>
          <div
            style={{
              display: "flex",
              gap: 24,
              alignItems: "center",
              flexWrap: "wrap",
              paddingBottom: 20,
              borderBottom: "1px solid rgba(255,255,255,0.08)",
              marginBottom: 18,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                className="gradient-text-2"
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 800,
                  fontSize: 56,
                  lineHeight: 1,
                }}
              >
                38<span style={{ fontSize: 22 }}>/100</span>
              </span>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 11,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: "var(--muted)",
                  marginTop: 6,
                }}
              >
                Visibility score · Low
              </span>
            </div>
            <div
              style={{
                flex: 1,
                minWidth: 220,
                color: "var(--body-muted)",
                fontSize: 15,
                lineHeight: 1.5,
              }}
            >
              You’re mentioned by <strong style={{ color: "var(--fg)" }}>2 of 5</strong> assistants
              — and <strong style={{ color: "var(--fg)" }}>3 competitors</strong> are cited ahead
              of you. There’s a lot of upside here.
            </div>
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            {SCAN_PLATFORMS.map((p) => (
              <div
                key={p.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "11px 14px",
                  background: "rgba(255,255,255,0.03)",
                  borderRadius: 11,
                }}
              >
                <span style={{ color: "var(--fg)", fontSize: 15, fontWeight: 600 }}>{p.name}</span>
                <span
                  style={
                    p.mention
                      ? {
                          background: "var(--accent)",
                          color: "#0B0C0D",
                          fontSize: 12.5,
                          fontWeight: 700,
                          padding: "5px 11px",
                          borderRadius: 999,
                          boxShadow: "0 2px 14px -4px var(--accent)",
                        }
                      : {
                          background: "rgba(255,255,255,0.06)",
                          color: "var(--muted-2)",
                          border: "1px solid rgba(255,255,255,0.1)",
                          fontSize: 12.5,
                          fontWeight: 700,
                          padding: "5px 11px",
                          borderRadius: 999,
                        }
                  }
                >
                  {p.mention ? `Cited ${p.rank}` : "Not mentioned"}
                </span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 20 }}>
            <Link
              href="/pricing"
              className="btn btn-primary"
              style={{ borderRadius: 12, padding: "14px 24px", fontSize: 15 }}
            >
              Start free trial to climb →
            </Link>
            <button
              type="button"
              onClick={resetScan}
              className="btn"
              style={{
                background: "rgba(255,255,255,0.04)",
                color: "var(--fg)",
                border: "1px solid rgba(255,255,255,0.14)",
                borderRadius: 12,
                padding: "14px 20px",
                fontWeight: 600,
                fontSize: 15,
              }}
            >
              Run another scan
            </button>
          </div>
          <p style={{ color: "var(--muted-3)", fontSize: 12, margin: "16px 0 0" }}>
            Sample result shown for illustration.
          </p>
        </div>
      )}
    </>
  );
}
