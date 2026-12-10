"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { SCAN_PLATFORMS } from "@/lib/content";
import ReportGate from "./ReportGate";
import Via from "@/components/via/Via";
import TruthPanel from "./TruthPanel";
import ScanQueued, { type QueuedScan } from "./ScanQueued";
import ScanShare from "./ScanShare";
import ScanCompare from "./ScanCompare";
import { resultLabel, toneLabel, verdictFor } from "@/lib/scan/verdict";
import { fixesFor } from "@/lib/scan/fixes";
import { auditBuyPath } from "@/lib/order";
import { scoreBand, track } from "@/lib/analytics";

export type ScanPhase = "idle" | "scanning" | "done" | "queued";

type AssistantStatus = "cited" | "mentioned" | "absent" | "unavailable";

type ScanResult = {
  domain: string;
  brand: string;
  category: string;
  questions: string[];
  score: number;
  grade: string;
  mentionCount: number;
  checkedCount: number;
  totalAssistants: number;
  competitorsAhead: number;
  topCompetitors: string[];
  mode: "live";
  cached: boolean;
  /** Server signature — lets /api/leads email exactly this report. */
  sig?: string;
  sources?: { domain: string; title: string; url: string; count: number }[];
  selfCited?: boolean;
  results: {
    id: string;
    name: string;
    status: AssistantStatus;
    rank: number | null;
    hitRate: number;
    evidence: string | null;
    tone?: "positive" | "neutral" | "negative" | "mixed" | null;
    competitors: string[];
    note: string | null;
    attempted?: boolean;
    inAudit?: boolean;
  }[];
};

const noSubscribe = () => () => {};
const scanFromUrl = () => {
  const d = new URLSearchParams(window.location.search).get("scan");
  return d && /^[a-z0-9.-]{3,253}$/i.test(d) ? d : null;
};

/**
 * The hero "free AI visibility scan". The stepper animation runs client-side
 * while /api/scan does the real work; the result view shows whichever
 * finishes last. A live scan queries real assistants, so it can take a while —
 * the stepper keeps cycling until the answer lands.
 */
export default function ScanCard({
  connected,
  emailOn,
  freeNames,
  onPhase,
}: {
  connected: number;
  emailOn: boolean;
  /** The assistants the free scan asks (the ones with a free API). */
  freeNames: string[];
  /** Told when the card leaves or returns to its idle form (the hero re-lays itself out). */
  onPhase?: (phase: ScanPhase) => void;
}) {
  const liveNames = freeNames.length ? freeNames : SCAN_PLATFORMS.map((p) => p.name);
  const [phase, setPhase] = useState<ScanPhase>("idle");
  // The hero re-lays itself out around the card while a scan is on screen.
  useEffect(() => {
    onPhase?.(phase);
  }, [phase, onPhase]);
  const [step, setStep] = useState(0);
  // A link can hand over a website to scan (the free tools end with "Run the
  // free scan" for the site just checked). It only fills the box: a scan is
  // spent when the visitor presses the button, never on page load.
  const urlScan = useSyncExternalStore(noSubscribe, scanFromUrl, () => null);
  const [typed, setQuery] = useState<string | null>(null);
  const query = typed ?? urlScan ?? "";
  const [result, setResult] = useState<ScanResult | null>(null);
  // The visitor's own result, kept while they scan a competitor to compare with.
  const [baseline, setBaseline] = useState<ScanResult | null>(null);
  const [queued, setQueued] = useState<QueuedScan | null>(null);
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
  // API has answered — whichever finishes last flips the phase. A live scan
  // queries real assistants, so the stepper holds on the last row and counts
  // seconds rather than pretending to be finished.
  const stepRef = useRef(0);
  const resultRef = useRef<ScanResult | null>(null);
  const [elapsed, setElapsed] = useState(0);

  const runScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phase === "scanning") return;
    track("scan-start");
    setPhase("scanning");
    setStep(0);
    setResult(null);
    setQueued(null);
    setError("");
    stepRef.current = 0;
    resultRef.current = null;
    setElapsed(0);
    const startedAt = Date.now();
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => {
      setElapsed(Math.round((Date.now() - startedAt) / 1000));
      const next = Math.min(5, stepRef.current + 1);
      stepRef.current = next;
      setStep(next);
      if (next >= 5 && resultRef.current) {
        if (timer.current) clearInterval(timer.current);
        setPhase("done");
      }
    }, 460);
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ domain: query || "yourbrand.com" }),
      });
      const data = (await res.json()) as (ScanResult | QueuedScan) & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Scan failed — try again.");

      // Nothing to measure with, or the budget is spent: go to the queued
      // state immediately rather than running a stepper over work we are not
      // actually doing.
      if ("state" in data && data.state === "queued") {
        if (timer.current) clearInterval(timer.current);
        setQueued(data);
        setPhase("queued");
        track("scan-queued", { reason: data.reason });
        return;
      }

      const report = data as ScanResult;
      resultRef.current = report;
      setResult(report);
      track("scan-result", { score: scoreBand(report.score), named: report.mentionCount > 0 });
      if (stepRef.current >= 5) {
        if (timer.current) clearInterval(timer.current);
        setPhase("done");
      }
    } catch (err) {
      if (timer.current) clearInterval(timer.current);
      track("scan-error");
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
    setQueued(null);
    setError("");
    setBaseline(null);
  };

  // "Compare with a competitor": keep this result, empty the box for theirs.
  const startCompare = () => {
    if (!result) return;
    track("scan-compare");
    const mine = result;
    resetScan();
    setBaseline(mine);
    setQuery("");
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
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "var(--muted)",
            whiteSpace: "nowrap",
            minWidth: 0,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: "var(--accent)",
              animation: "cig-pulse 1.6s ease-in-out infinite",
              flex: "none",
            }}
          />
          Free visibility scan
        </div>
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: 11,
            color: "var(--muted-3)",
            whiteSpace: "nowrap",
            flex: "none",
          }}
        >
          ~30 sec
        </span>
      </div>

      {phase === "idle" && (
        <div>
          {baseline && (
            <p className="cmp-note">
              Now a competitor’s website. We’ll put it next to <strong>{baseline.domain}</strong> ({baseline.score}/100).{" "}
              <button type="button" className="scan-mini" onClick={() => setBaseline(null)}>
                Cancel
              </button>
            </p>
          )}
          <form onSubmit={runScan} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={baseline ? "competitor.com" : placeholder}
              aria-label={baseline ? "Competitor’s website" : "Your website"}
              style={{
                flex: 1,
                minWidth: 220,
                background: "var(--surface-2)",
                border: "1px solid var(--border-soft)",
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
              Run free scan&nbsp;→
            </button>
          </form>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px 18px",
              marginTop: 16,
              flexWrap: "wrap",
              color: "var(--muted-3)",
              fontSize: 13,
            }}
          >
            {[
              "Free, no sign-up",
              // Says what the free scan genuinely asks, not what the category
              // or the paid audit covers. Promising four and checking one is
              // the overclaim this product exists to call out.
              freeNames.length === 0 || connected === 0
                ? "Report sent by email"
                : freeNames.length >= 4
                  ? "All 4 assistants checked live"
                  : `${freeNames.join(" & ")} checked free`,
              ...(freeNames.length > 0 && freeNames.length < 4 ? ["All four in the audit"] : []),
              "Measured, never made up",
            ].map((t) => (
              <span key={t} className="trust-item">
                <svg className="trust-tick" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3.5 8.5l3 3 6-6.5" />
                </svg>
                {t}
              </span>
            ))}
          </div>
          {error && (
            <p role="alert" style={{ color: "var(--danger)", fontSize: 13.5, margin: "12px 0 0" }}>
              {error}
            </p>
          )}
        </div>
      )}

      {phase === "scanning" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }} aria-live="polite">
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
            <Via pose="scan" size={54} />
            <div style={{ color: "var(--fg)", fontSize: 15, fontWeight: 600 }}>
              {step >= 5
                ? `Reading what ${liveNames.length === 1 ? liveNames[0] : "each assistant"} said… ${elapsed}s`
                : liveNames.length === 1
                  ? `Asking ${liveNames[0]} what it recommends…`
                  : "Asking each assistant what it recommends…"}
            </div>
          </div>
          {[...SCAN_PLATFORMS].sort((a, b) => Number(!liveNames.includes(a.name)) - Number(!liveNames.includes(b.name))).map((p) => {
            // Only the assistants the free scan really asks are animated; the
            // others are said to be in the audit, never shown as "querying".
            const i = liveNames.indexOf(p.name);
            const inAudit = i < 0;
            const liveStep = Math.min(liveNames.length, Math.floor((step * liveNames.length) / 4));
            const st = inAudit ? "audit" : i < liveStep ? "done" : i === liveStep ? "active" : "pending";
            return (
              <div
                key={p.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 14px",
                  background: "var(--surface-1)",
                  border: "1px solid var(--border)",
                  borderRadius: 12,
                  opacity: st === "pending" ? 0.45 : st === "audit" ? 0.7 : 1,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: "50%",
                      flex: "none",
                      background: st === "pending" || st === "audit" ? "var(--border-soft)" : "var(--accent)",
                      ...(st !== "pending" ? {} : null),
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
                  {st === "audit" ? "In full audit" : st === "done" ? "Analyzed" : st === "active" ? "Querying…" : "Queued"}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {phase === "queued" && queued && (
        <div style={{ animation: "cig-rise .4s ease both" }}>
          <ScanQueued scan={queued} onReset={resetScan} />
        </div>
      )}

      {phase === "done" && result && (
        <div style={{ animation: "cig-rise .4s ease both" }}>
          {baseline && baseline.domain !== result.domain && <ScanCompare mine={baseline} theirs={result} />}
          <div
            style={{
              display: "flex",
              gap: 24,
              alignItems: "center",
              flexWrap: "wrap",
              paddingBottom: 20,
              borderBottom: "1px solid var(--border)",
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
              className="result-summary"
              style={{
                flex: 1,
                minWidth: 220,
                color: "var(--body-muted)",
                fontSize: 15,
                lineHeight: 1.5,
              }}
            >
              <strong style={{ color: "var(--fg)" }}>{result.brand}</strong>{" "}
              {result.checkedCount === 1 ? (
                <>
                  is {result.mentionCount ? "named" : "not named"} by{" "}
                  <strong style={{ color: "var(--fg)" }}>
                    {result.results.find((r) => r.status !== "unavailable")?.name}
                  </strong>
                  {" "}(the free scan checks it live; the audit checks all four)
                </>
              ) : (
                <>
                  is named by{" "}
                  <strong style={{ color: "var(--fg)" }}>
                    {result.mentionCount} of {result.checkedCount}
                  </strong>{" "}
                  assistants we could check
                </>
              )}
              {result.topCompetitors.length > 0 && (
                <>
                  {" "}— alongside{" "}
                  <strong style={{ color: "var(--fg)" }}>
                    {result.topCompetitors.slice(0, 2).join(", ")}
                  </strong>
                </>
              )}
              . {verdictFor(result)}
            </div>
            <Via
              pose={result.score >= 75 ? "celebrate" : result.score >= 55 ? "wave" : "think"}
              size={84}
              className="result-via"
            />
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            {result.results.map((p) => {
              const label = resultLabel(p);
              const badge = { text: label.text, tone: label.named ? ("accent" as const) : ("muted" as const) };
              const tone = p.note ? null : toneLabel(p.tone);
              return (
                <div
                  key={p.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    padding: "11px 14px",
                    background: "var(--surface-1)",
                    borderRadius: 11,
                    opacity: p.inAudit ? 0.85 : p.status === "unavailable" ? 0.55 : 1,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <span style={{ color: "var(--fg)", fontSize: 15, fontWeight: 600 }}>
                      {p.name}
                    </span>
                    {tone && <span className={`tone-tag tone-${tone.kind}`}>{tone.text}</span>}
                    {p.inAudit ? (
                      <Link href="/pricing#audit" className="in-audit-link">
                        Checked in the $199 audit&nbsp;→
                      </Link>
                    ) : (
                      p.note && (
                        <div style={{ color: "var(--muted-3)", fontSize: 12, marginTop: 2 }}>
                          {p.note}
                        </div>
                      )
                    )}
                    {!p.note && p.evidence && (
                      <div
                        style={{
                          color: "var(--body-muted)",
                          fontSize: 12.5,
                          marginTop: 4,
                          paddingLeft: 9,
                          borderLeft: "2px solid color-mix(in srgb, var(--accent-ink) 34%, transparent)",
                          lineHeight: 1.45,
                        }}
                      >
                        “{p.evidence}”
                      </div>
                    )}
                    {!p.note && !p.evidence && p.competitors.length > 0 && (
                      <div style={{ color: "var(--muted-3)", fontSize: 12, marginTop: 2 }}>
                        Recommends instead: {p.competitors.slice(0, 3).join(", ")}
                      </div>
                    )}
                    {!p.note && p.hitRate > 0 && p.hitRate < 1 && (
                      <div style={{ color: "var(--muted-3)", fontSize: 11.5, marginTop: 3 }}>
                        Named in {Math.round(p.hitRate * 100)}% of the questions asked
                      </div>
                    )}
                  </div>
                  <span
                    style={
                      badge.tone === "accent"
                        ? {
                            background: "var(--accent)",
                            color: "var(--on-accent)",
                            fontSize: 12.5,
                            fontWeight: 700,
                            padding: "5px 11px",
                            borderRadius: 999,
                            whiteSpace: "nowrap",
                            boxShadow: "var(--shadow-sm)",
                          }
                        : {
                            background: "var(--surface-2)",
                            color: "var(--muted-2)",
                            border: "1px solid var(--border-soft)",
                            fontSize: 12.5,
                            fontWeight: 700,
                            padding: "5px 11px",
                            borderRadius: 999,
                            whiteSpace: "nowrap",
                          }
                    }
                  >
                    {p.inAudit && (
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ marginRight: 5, verticalAlign: "-1px" }}>
                        <rect x="5" y="11" width="14" height="10" rx="2" />
                        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                      </svg>
                    )}
                    {badge.text}
                  </span>
                </div>
              );
            })}
          </div>
          {result.sources && result.sources.length > 0 && (
            <div className="src-row">
              <div className="src-label">
                Where {liveNames.length === 1 ? `${liveNames[0]}’s` : "the"} answers came from
              </div>
              <div className="src-chips">
                {result.sources.slice(0, 4).map((s) => (
                  <span key={s.domain} className="src-chip">
                    {s.domain}
                    {s.count > 1 && <b>×{s.count}</b>}
                  </span>
                ))}
                {result.sources.length > 4 && <span className="src-more">+{result.sources.length - 4} more in your report</span>}
              </div>
              <div className={result.selfCited ? "src-verdict src-yes" : "src-verdict src-no"}>
                {result.selfCited
                  ? "✓ Your own website is one of them."
                  : `${result.domain} isn’t one of them. The audit shows exactly which pages to get onto.`}
              </div>
            </div>
          )}
          <TruthPanel domain={result.domain} brand={result.brand} />
          <ReportGate domain={result.domain} score={result.score} report={result} emailOn={emailOn}>
            <div style={{ marginTop: 16 }}>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 11,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "var(--muted-3)",
                  marginBottom: 10,
                }}
              >
                What to fix first
              </div>
              <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 12 }}>
                {fixesFor(result).map((f, i) => (
                  <li key={f.title} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                    <span
                      aria-hidden="true"
                      style={{
                        flex: "none",
                        width: 24,
                        height: 24,
                        borderRadius: 999,
                        background: "var(--accent)",
                        color: "var(--on-accent)",
                        fontSize: 12.5,
                        fontWeight: 800,
                        display: "grid",
                        placeItems: "center",
                        marginTop: 1,
                      }}
                    >
                      {i + 1}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ color: "var(--fg)", fontSize: 15, fontWeight: 650 }}>{f.title}</div>
                      <p style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.6, margin: "3px 0 0" }}>
                        {f.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            {result.questions.length > 0 && (
            <div style={{ marginTop: 18 }}>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 11,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "var(--muted-3)",
                  marginBottom: 8,
                }}
              >
                Questions we asked
              </div>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: 18,
                  color: "var(--muted)",
                  fontSize: 14,
                  lineHeight: 1.6,
                }}
              >
                {result.questions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </div>
            )}
            {result.topCompetitors.length > 0 && (
              <div style={{ marginTop: 18 }}>
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 11,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: "var(--muted-3)",
                    marginBottom: 8,
                  }}
                >
                  Recommended ahead of you
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {result.topCompetitors.map((c) => (
                    <span
                      key={c}
                      style={{
                        border: "1px solid var(--border-soft)",
                        borderRadius: 999,
                        padding: "6px 13px",
                        fontSize: 13.5,
                        color: "var(--body-muted)",
                        background: "var(--card-bg)",
                      }}
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </ReportGate>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 20 }}>
            {/* Straight to the order form with this website filled in. */}
            <Link href={auditBuyPath(result.domain)} className="btn btn-primary" data-umami-event="scan-buy-audit" style={{ borderRadius: 12, padding: "14px 20px", fontSize: 15 }}>
              Get the full audit — $199
            </Link>
            <Link href="/sample-audit" className="btn btn-secondary" data-umami-event="scan-sample-audit" style={{ borderRadius: 12, padding: "14px 20px", fontSize: 15 }}>
              See a sample audit
            </Link>
          </div>
          <div className="scan-more">
            <ScanShare report={result} />
            <button type="button" className="scan-mini" onClick={startCompare}>
              Compare with a competitor
            </button>
            <button type="button" className="scan-mini" onClick={resetScan}>
              Run another scan
            </button>
          </div>
          <p style={{ color: "var(--muted-3)", fontSize: 12, margin: "16px 0 0" }}>
            {`Live scan of ${result.domain}${result.cached ? " (cached result)" : ""} — we asked ${
              result.results.filter((r) => r.status !== "unavailable" || r.attempted).map((r) => r.name).join(", ") || "the assistants"
            } the questions above and read every answer.`}
          </p>
        </div>
      )}
    </>
  );
}
