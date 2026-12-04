"use client";

import { useState } from "react";

type Props = {
  domain: string;
  score: number;
  /** Revealed once the visitor gives an email. */
  children: React.ReactNode;
};

/**
 * Trades the detailed half of the report for an email address.
 *
 * The visitor already has real value above this (their score and which
 * assistants name them), so this is an honest upgrade rather than a wall in
 * front of nothing: below it are the exact questions asked, the quotes, the
 * full competitor list and what to fix.
 */
export default function ReportGate({ domain, score, children }: Props) {
  const [unlocked, setUnlocked] = useState(false);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === "busy") return;
    setState("busy");
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind: "scan_report",
          email,
          company: domain,
          message: `Requested full AI visibility report for ${domain} (score ${score}/100).`,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setUnlocked(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setState("error");
    }
  };

  if (unlocked) {
    return (
      <>
        <div className="unlocked-note">
          <span className="unlocked-check" aria-hidden="true">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </span>
          <span>
            Full report unlocked below. We have your details at <strong>{email}</strong> and
            will follow up once with the three fixes that would move your score most.
          </span>
        </div>
        {children}
      </>
    );
  }

  return (
    <div
      style={{
        marginTop: 20,
        padding: "26px 24px",
        borderRadius: 18,
        border: "1px solid color-mix(in srgb, var(--accent-ink) 24%, transparent)",
        background:
          "linear-gradient(180deg, color-mix(in srgb, var(--accent-soft) 26%, transparent), var(--surface-1))",
      }}
    >
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontSize: 19,
          color: "var(--fg)",
          marginBottom: 6,
        }}
      >
        See your full report
      </div>
      <p style={{ color: "var(--muted)", fontSize: 15, lineHeight: 1.55, margin: "0 0 18px" }}>
        The exact questions we asked, the sentences where you were named, every competitor
        recommended ahead of you, and what to fix first.
      </p>
      <form onSubmit={submit} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          aria-label="Work email"
          style={{
            flex: 1,
            minWidth: 210,
            background: "var(--surface-2)",
            border: "1px solid var(--border-soft)",
            color: "var(--fg)",
            borderRadius: 13,
            padding: "14px 16px",
            fontSize: 15.5,
          }}
        />
        <button
          type="submit"
          disabled={state === "busy"}
          className="btn btn-primary"
          style={{ borderRadius: 13, padding: "14px 24px", fontSize: 15.5 }}
        >
          {state === "busy" ? "Unlocking…" : "Show my full report →"}
        </button>
      </form>
      {state === "error" && (
        <p role="alert" style={{ color: "#ff9a8a", fontSize: 13.5, margin: "12px 0 0" }}>
          {error}
        </p>
      )}
      <p style={{ color: "var(--muted-3)", fontSize: 12.5, margin: "12px 0 0" }}>
        No spam. We’ll send the report and occasional AI-visibility insights — unsubscribe anytime.
      </p>
    </div>
  );
}
