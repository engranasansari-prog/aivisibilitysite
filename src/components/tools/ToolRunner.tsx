"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Via from "@/components/via/Via";
import { track } from "@/lib/analytics";
import type { ToolId } from "@/lib/tools/catalog";
import type { CrawlerReport, LlmsReport } from "@/lib/tools/run";
import type { SchemaReport } from "@/lib/tools/schema";
import CrawlerResult from "./CrawlerResult";
import LlmsResult from "./LlmsResult";
import SchemaResult from "./SchemaResult";

type Result = { tool: "crawlers"; data: CrawlerReport } | { tool: "llms"; data: LlmsReport } | { tool: "schema"; data: SchemaReport };

const WAIT: Record<ToolId, string> = {
  crawlers: "Reading your robots.txt and asking for your homepage as each crawler…",
  llms: "Reading your homepage and the pages it links to…",
  schema: "Reading the structured data on your homepage…",
};

/**
 * The form and result for one free tool. A `?domain=` in the address fills
 * the form and runs it, so other pages (the scan result, the other tools)
 * can link straight to a finished check.
 */
const noSubscribe = () => () => {};
const domainFromUrl = () => new URLSearchParams(window.location.search).get("domain")?.slice(0, 200) ?? null;

export default function ToolRunner({ tool, button }: { tool: ToolId; button: string }) {
  const urlDomain = useSyncExternalStore(noSubscribe, domainFromUrl, () => null);
  const [typed, setDomain] = useState<string | null>(null);
  const domain = typed ?? urlDomain ?? "";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);
  const started = useRef(false);

  const run = async (value: string) => {
    const d = value.trim();
    if (!d || busy) return;
    setBusy(true);
    setError("");
    setResult(null);
    track("tool-run", { tool });
    try {
      const res = await fetch(`/api/tools/${tool}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ domain: d }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error ?? "That check couldn’t finish. Please try again.");
      setResult({ tool, data } as Result);
      track("tool-result", { tool });
      requestAnimationFrame(() => resultRef.current?.focus({ preventScroll: true }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "That check couldn’t finish. Please try again.");
      track("tool-error", { tool });
    } finally {
      setBusy(false);
    }
  };

  // Opened from another page with ?domain=: run the check straight away.
  useEffect(() => {
    if (started.current || !urlDomain) return;
    started.current = true;
    void run(urlDomain);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlDomain]);

  return (
    <div className="tl-runner">
      <form
        className="tl-form"
        onSubmit={(e) => {
          e.preventDefault();
          void run(domain);
        }}
      >
        <input
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          placeholder="yourbusiness.com"
          aria-label="Your website"
          inputMode="url"
          autoComplete="url"
          spellCheck={false}
          className="tl-input"
        />
        <button type="submit" className="btn btn-primary tl-go" disabled={busy}>
          {busy ? "Checking…" : `${button}\u00a0→`}
        </button>
      </form>
      <p className="tl-fine">Free, no sign-up. We read only public pages of the site you enter.</p>
      {error && (
        <p role="alert" className="tl-error">
          {error}
        </p>
      )}
      {busy && (
        <div className="tl-wait" aria-live="polite">
          <Via pose="scan" size={48} />
          <span>{WAIT[tool]}</span>
        </div>
      )}
      <div ref={resultRef} tabIndex={-1} className="tl-result-wrap" aria-live="polite">
        {result?.tool === "crawlers" && <CrawlerResult r={result.data} />}
        {result?.tool === "llms" && <LlmsResult r={result.data} />}
        {result?.tool === "schema" && <SchemaResult r={result.data} />}
      </div>
    </div>
  );
}
