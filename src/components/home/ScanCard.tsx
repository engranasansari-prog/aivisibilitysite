"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SCAN_PLATFORMS } from "@/lib/content";

type ScanPhase = "idle" | "scanning" | "done";

type ScanResult = {
  score: number;
  grade: string;
  mentionCount: number;
  totalAssistants: number;
  competitorsAhead: number;
  results: { name: string; mention: boolean; rank: string | null }[];
};

/**
 * The hero "free AI visibility scan": the stepper animation runs client-side
 * while /api/scan computes a deterministic per-domain demo result; the result
 * view shows whichever finishes last.
 */
export default function ScanCard() {
  const [phase, setPhase] = useState<ScanPhase>("idle");
  const [step, setStep] = useState(0);
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState("");
  const [placeholder, setPlaceholder] = useState("yourbrand.com");
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  // Typing placeholder: cycles example domains character by character.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const samples = ["yourbrand.com", "acme-dental.com", "shopglow.co", "peakhvac.com"];
    let sample = 0;
    let len = samples[0].length;
    let dir: "hold" | "del" | "type" = "hold";
    let holdTicks = 24;
    const t = setInterval(() => {
      if (dir === "hold") {
        if (--holdTicks <= 0) dir = "del";
      } else if (dir === "del") {
        len -= 1;
        if (len <= 0) {
          sample = (sample + 1) % samples.length;
          dir = "type";
        }
      } else {
        len += 1;
        if (len >= samples[sample].length) {
          dir = "hold";
          holdTicks = 24;
        }
      }
      setPlaceholder(samples[sample].slice(0, Math.max(0, len)) || " ");
    }, 90);
    return () => clearInterval(t);
  }, []);

  // The result appears once the stepper has visited every assistant AND the
  // API has answered — whichever finishes last flips the phase.
  const stepRef = useRef(0);
  const resultRef = useRef<ScanResult | null>(null);

  const runScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phase === "scanning") return;
    setPhase("scanning");
    setStep(0);
    setResult(null);
    setError("");
    stepRef.current = 0;
    resultRef.current = null;
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => {
      const next = Math.min(5, stepRef.current + 1);
      stepRef.current = next;
      setStep(next);
      if (next >= 5) {
        if (timer.current) clearInterval(timer.current);
        if (resultRef.current) setPhase("done");
      }
    }, 460);
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ domain: query || "yourbrand.com" }),
      });
      const data = (await res.json()) as ScanResult & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Scan failed — try again.");
      resultRef.current = data;
      setResult(data);
      if (stepRef.current >= 5) setPhase("done");
    } catch (err) {
      if (timer.current) clearInterval(timer.current);
      setPhase("idle");
      setStep(0);
      setError(err instanceof Error ? err.message : "Scan failed — try again.");
    }
  };

  const resetScan = () => {
    if (timer.current) clearInterval(timer.current);
    setPhase("idle");
    setStep(0);
    setResult(null);
    setError("");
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
              placeholder={placeholder}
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
          {error && (
            <p role="alert" style={{ color: "#ff9a8a", fontSize: 13.5, margin: "12px 0 0" }}>
              {error}
            </p>
          )}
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

      {phase === "done" && result && (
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
                {result.score}
                <span style={{ fontSize: 22 }}>/100</span>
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
                Visibility score · {result.grade}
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
              You’re mentioned by{" "}
              <strong style={{ color: "var(--fg)" }}>
                {result.mentionCount} of {result.totalAssistants}
              </strong>{" "}
              assistants — and{" "}
              <strong style={{ color: "var(--fg)" }}>
                {result.competitorsAhead} competitors
              </strong>{" "}
              are cited ahead of you. There’s a lot of upside here.
            </div>
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            {result.results.map((p) => (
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
