"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";

/** Monitor waitlist — a lead, not a sale: the product isn't built yet. */
export default function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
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
        body: JSON.stringify({ kind: "waitlist", email, message: "Monitor waitlist" }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setState("done");
      track("waitlist-join");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setState("error");
    }
  };

  if (state === "done") {
    return (
      <p role="status" style={{ color: "var(--fg)", fontWeight: 600, fontSize: 15, margin: 0 }}>
        You’re on the list — we’ll email you when Monitor opens.
      </p>
    );
  }

  return (
    <form onSubmit={submit} style={{ display: "flex", gap: 10, flexWrap: "wrap", minWidth: 0 }}>
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@company.com"
        aria-label="Email for the Monitor waitlist"
        style={{
          flex: "1 1 200px",
          minWidth: 0,
          background: "var(--surface-1)",
          border: "1px solid var(--border-soft)",
          color: "var(--fg)",
          borderRadius: 12,
          padding: "13px 15px",
          fontSize: 15,
        }}
      />
      <button type="submit" className="btn btn-primary" disabled={state === "busy"} style={{ borderRadius: 12, padding: "13px 20px" }}>
        {state === "busy" ? "Joining…" : "Join the waitlist"}
      </button>
      {state === "error" && (
        <p role="alert" style={{ color: "var(--danger)", fontSize: 13.5, margin: 0, flexBasis: "100%" }}>
          {error}
        </p>
      )}
    </form>
  );
}
