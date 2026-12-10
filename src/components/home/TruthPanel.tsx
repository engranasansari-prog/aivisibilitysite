"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Via from "@/components/via/Via";

type Claim = { claim: string; verdict: "matches" | "conflicts" | "not_on_site"; siteSays: string | null };
type Truth = { siteRead: boolean; results: { assistant: string; summary: string; claims: Claim[] }[] };

const ORDER: Record<Claim["verdict"], number> = { conflicts: 0, not_on_site: 1, matches: 2 };

/**
 * "What Gemini says about you", checked against the business's own homepage.
 * Loads after the scan result, so the scan stays fast; a failure hides it
 * rather than showing an error next to a good result.
 */
export default function TruthPanel({ domain, brand }: { domain: string; brand: string }) {
  const [state, setState] = useState<"loading" | "done" | "hidden">("loading");
  const [truth, setTruth] = useState<Truth | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/truth", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ domain, brand }),
    })
      .then((r) => (r.ok ? (r.json() as Promise<Truth>) : null))
      .then((t) => {
        if (cancelled) return;
        if (t && t.results?.length) {
          setTruth(t);
          setState("done");
        } else setState("hidden");
      })
      .catch(() => !cancelled && setState("hidden"));
    return () => {
      cancelled = true;
    };
  }, [domain, brand]);

  if (state === "hidden") return null;

  if (state === "loading" || !truth) {
    return (
      <div className="truth" aria-live="polite">
        <div className="truth-head">
          <Via pose="scan" size={40} />
          <div>
            <div className="truth-title">Checking what Gemini says about {brand}…</div>
            <div className="truth-sub">and comparing it with your own website</div>
          </div>
        </div>
      </div>
    );
  }

  const r = truth.results[0];
  const claims = [...r.claims].sort((a, b) => ORDER[a.verdict] - ORDER[b.verdict]).slice(0, 5);
  const conflicts = claims.filter((c) => c.verdict === "conflicts").length;

  return (
    <div className="truth" aria-live="polite">
      <div className="truth-head">
        <Via pose={conflicts ? "think" : "wave"} size={40} />
        <div>
          <div className="truth-title">What {r.assistant} says about {brand}</div>
          <div className="truth-sub">
            {truth.siteRead
              ? conflicts
                ? `${conflicts} thing${conflicts > 1 ? "s" : ""} don’t match your website`
                : "Checked against your website"
              : "We couldn’t read your website, so nothing could be checked against it"}
          </div>
        </div>
      </div>
      <p className="truth-summary">“{r.summary}”</p>
      {claims.length > 0 && (
        <ul className="truth-claims">
          {claims.map((c) => (
            <li key={c.claim} className={`truth-${c.verdict}`}>
              <span className="truth-mark" aria-hidden="true">
                {c.verdict === "matches" ? "✓" : c.verdict === "conflicts" ? "✕" : "?"}
              </span>
              <span>
                {c.claim}
                {c.verdict === "conflicts" && c.siteSays && <em> Your site says: {c.siteSays}</em>}
                {c.verdict === "not_on_site" && <em> Not on your website.</em>}
                <span className="sr-only">
                  {c.verdict === "matches" ? " (matches your website)" : c.verdict === "conflicts" ? " (doesn’t match your website)" : ""}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="truth-foot">
        The full audit runs this check on ChatGPT, Claude and Grok too. <Link href="/sample-audit#facts">See an example&nbsp;→</Link>
      </p>
    </div>
  );
}
