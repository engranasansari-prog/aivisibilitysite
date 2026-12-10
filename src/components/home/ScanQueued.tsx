"use client";

import { useState } from "react";
import Via from "@/components/via/Via";
import { track } from "@/lib/analytics";

export type QueuedScan = {
  state: "queued";
  domain: string;
  brand: string;
  willCheck: string[];
  cannotCheck: { name: string; note: string }[];
  reason: "not-configured" | "budget" | "busy";
};

/**
 * What a visitor sees when we cannot scan their domain this second.
 *
 * This replaces a fabricated score. The old behaviour invented a number, made
 * up two competitor names, and apologised for it in 12px grey type below the
 * fold of the card. That is the worst trade a measurement product can make:
 * the one number it sells is the one number it faked, and anyone who knows
 * their own category spots it instantly.
 *
 * So this shows no numbers at all. It names exactly which assistants will be
 * queried and which cannot be, takes an address, and says plainly why it is
 * not guessing. That is a better funnel as well as an honest one — it
 * captures the lead instead of burning the visit, and a genuine four-assistant
 * scan still takes ~30 seconds, longer than many first visits last.
 */
export default function ScanQueued({
  scan,
  onReset,
}: {
  scan: QueuedScan;
  onReset: () => void;
}) {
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
        body: JSON.stringify({
          kind: "scan_request",
          email,
          company: scan.domain,
          message: `Requested a full AI visibility scan for ${scan.domain}.`,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setState("done");
      track("queued-email", { reason: scan.reason });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setState("error");
    }
  };

  if (state === "done") {
    return (
      <div className="queued">
        <div className="queued-eyebrow">
          <span className="queued-tick" aria-hidden="true">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </span>
          Scan requested
        </div>
        <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
          <h3 className="queued-title" style={{ flex: 1 }}>
            We’ll run the scan for {scan.domain} and send it to {email}.
          </h3>
          <Via pose="celebrate" size={72} />
        </div>
        <p className="queued-body">
          You’ll get the real figures: which assistants named you, where you ranked, the exact
          questions we asked, and who got recommended instead. One email, no sequence.
        </p>
        <button type="button" className="btn btn-secondary queued-reset" onClick={onReset}>
          Scan another domain
        </button>
      </div>
    );
  }

  return (
    <div className="queued">
      <div className="queued-eyebrow">
        <span className="queued-dot live-dot" aria-hidden="true" />
        Ready to scan {scan.domain}
      </div>

      <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
        <h3 className="queued-title" style={{ flex: 1 }}>
          We’ll ask {scan.willCheck.length === 1 ? scan.willCheck[0] : "every assistant"} what{" "}
          {scan.willCheck.length === 1 ? "it recommends" : "they recommend"} in your category — then tell
          you whether your name came up.
        </h3>
        <Via pose="think" size={72} />
      </div>

      <div className="queued-grid">
        <div>
          <div className="queued-label">Will be checked</div>
          <ul className="queued-list">
            {scan.willCheck.map((name) => (
              <li key={name}>
                <span className="queued-ok" aria-hidden="true">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </span>
                {name}
              </li>
            ))}
          </ul>
        </div>
        {scan.cannotCheck.length > 0 && (
          <div>
            <div className="queued-label">Cannot be checked</div>
            <ul className="queued-list">
              {scan.cannotCheck.map((c) => (
                <li key={c.name} className="queued-off">
                  <span className="queued-dash" aria-hidden="true" />
                  {c.name}
                  <span className="queued-why">{c.note}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <form onSubmit={submit} className="queued-form">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          aria-label="Where to send your report"
          className="queued-input"
        />
        <button type="submit" className="btn btn-primary queued-submit" disabled={state === "busy"}>
          {state === "busy" ? "Sending…" : "Send me the report\u00a0→"}
        </button>
      </form>

      {error && <p className="queued-error">{error}</p>}

      <p className="queued-note">
        {scan.reason === "budget"
          ? "We’ve hit today’s scan budget, so yours goes in the queue — we’ll run it and email you the measured numbers rather than guess at them."
          : scan.reason === "busy"
            ? "The AI assistants didn’t answer just now, so yours goes in the queue — we’ll run it again and email you the measured numbers rather than guess at them."
            : "Live scanning isn’t switched on here yet, so we’ll run yours and email you the measured numbers rather than show you an estimate."}
      </p>
    </div>
  );
}
