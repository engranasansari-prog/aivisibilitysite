"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";

type State = "idle" | "busy" | "done" | "error";

/** Footer newsletter signup, posting to /api/leads. */
export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");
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
        body: JSON.stringify({ kind: "newsletter", email }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setState("done");
      track("newsletter-signup");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setState("error");
    }
  };

  if (state === "done") {
    return (
      <p style={{ color: "var(--accent-ink)", fontSize: 14, fontWeight: 600, margin: "20px 0 0" }}>
        You’re on the list — welcome aboard.
      </p>
    );
  }

  return (
    <form onSubmit={submit} style={{ marginTop: 20 }} aria-label="Newsletter signup">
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
        AI visibility insights, monthly
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          aria-label="Email address"
          style={{
            flex: 1,
            minWidth: 180,
            background: "var(--surface-2)",
            border: "1px solid var(--border-soft)",
            color: "var(--fg)",
            borderRadius: 11,
            padding: "11px 14px",
            fontSize: 14,
          }}
        />
        <button
          type="submit"
          disabled={state === "busy"}
          className="btn btn-primary"
          style={{ borderRadius: 11, padding: "11px 18px", fontSize: 14 }}
        >
          {state === "busy" ? "…" : "Subscribe"}
        </button>
      </div>
      {state === "error" && (
        <p style={{ color: "var(--danger)", fontSize: 13, margin: "10px 0 0" }}>{error}</p>
      )}
    </form>
  );
}
