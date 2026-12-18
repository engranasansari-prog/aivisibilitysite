"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Via from "@/components/via/Via";
import { track } from "@/lib/analytics";
import type { ToolId } from "@/lib/tools/catalog";
import Link from "next/link";
import { auditBuyPath } from "@/lib/order";
import type { CrawlerReport, LlmsReport, PageSource, SchemaResult as SchemaReport } from "@/lib/tools/run";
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
  /** The site's refusal (403…), when it turned our checker away. */
  const [blocked, setBlocked] = useState<number | null>(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasted, setPasted] = useState("");
  const canPaste = tool !== "crawlers";
  const [result, setResult] = useState<Result | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);
  const started = useRef(false);

  const run = async (value: string, html?: string) => {
    const d = value.trim();
    if (!d || busy) return;
    setBusy(true);
    setError("");
    setBlocked(null);
    setResult(null);
    track(html ? "tool-paste" : "tool-run", { tool });
    try {
      const res = await fetch(`/api/tools/${tool}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(html ? { domain: d, html } : { domain: d }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        if (typeof data.blocked === "number") {
          setBlocked(data.blocked);
          if (canPaste) setPasteOpen(true);
        }
        throw new Error(data.error ?? "That check couldn’t finish. Please try again.");
      }
      setResult({ tool, data } as Result);
      const src = (data as { source?: PageSource }).source;
      if (src?.kind === "archive") setBlocked(src.refused);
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
      {error && blocked === null && (
        <p role="alert" className="tl-error">
          {error}
        </p>
      )}
      {blocked !== null && <BlockedFinding domain={domain} status={blocked} tool={tool} />}
      {canPaste && (
        <details className="tl-paste" open={pasteOpen} onToggle={(e) => setPasteOpen((e.target as HTMLDetailsElement).open)}>
          <summary>Site blocks us? Paste your homepage’s code instead</summary>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!domain.trim()) {
                setError("Enter your website above too, so the links in the result point to it.");
                return;
              }
              void run(domain, pasted);
            }}
          >
            <ol className="tl-paste-steps">
              <li>Open your homepage in your browser.</li>
              <li>
                Choose <strong>View page source</strong> (right-click the page, or press Ctrl+U, or ⌥⌘U on a Mac).
              </li>
              <li>Select all of it, copy it, and paste it here.</li>
            </ol>
            <label htmlFor={`paste-${tool}`} className="tl-paste-label">
              Your homepage’s code
            </label>
            <textarea
              id={`paste-${tool}`}
              className="tl-paste-box"
              value={pasted}
              onChange={(e) => setPasted(e.target.value)}
              rows={6}
              spellCheck={false}
              placeholder="<!DOCTYPE html>…"
            />
            <div className="tl-paste-row">
              <button type="submit" className="btn btn-secondary" disabled={busy || !pasted.trim()}>
                Check the pasted page&nbsp;→
              </button>
              <span className="tl-fine">Read once to make your result. Never stored.</span>
            </div>
          </form>
        </details>
      )}
      {busy && (
        <div className="tl-wait" aria-live="polite">
          <Via pose="scan" size={48} />
          <span>{WAIT[tool]}</span>
        </div>
      )}
      <div ref={resultRef} tabIndex={-1} className="tl-result-wrap" aria-live="polite">
        {result && <SourceNote source={(result.data as { source?: PageSource }).source} />}
        {result?.tool === "crawlers" && <CrawlerResult r={result.data} />}
        {result?.tool === "llms" && <LlmsResult r={result.data} />}
        {result?.tool === "schema" && <SchemaResult r={result.data} />}
      </div>
    </div>
  );
}

/**
 * A site that turns our checker away is a finding in itself: whatever blocks
 * an unfamiliar visitor often blocks ChatGPT's and Google's AI crawlers too,
 * which is the problem the audit is for.
 */
function BlockedFinding({ domain, status, tool }: { domain: string; status: number; tool: ToolId }) {
  const site = domain.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "") || "Your site";
  return (
    <div className="tl-blocked" role="alert">
      <div className="tl-next-title">Your site may be hiding from AI too</div>
      <p>
        {site} turned our checker away (error {status}). A firewall, CDN or shop setting that blocks unfamiliar visitors often blocks the
        crawlers behind ChatGPT, Gemini, Claude and Perplexity as well, and a site they can’t read is one they rarely recommend.
      </p>
      <div className="tl-blocked-actions">
        {tool !== "crawlers" && (
          <Link href={`/tools/ai-crawler-checker?domain=${encodeURIComponent(site)}`} className="btn btn-secondary">
            Check which AI crawlers get in&nbsp;→
          </Link>
        )}
        <Link href={auditBuyPath(site)} className="btn btn-primary" data-umami-event="tool-blocked-to-audit">
          Get the audit, we’ll find the block&nbsp;→
        </Link>
      </div>
    </div>
  );
}

function SourceNote({ source }: { source?: PageSource }) {
  if (!source) return null;
  if (source.kind === "pasted") return <p className="tl-callout tl-callout-warn">Read from the code you pasted, not from your live site.</p>;
  const date = new Date(`${source.date}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  return (
    <p className="tl-callout tl-callout-warn">
      Your site turned us away, so this was read from the Internet Archive’s public copy of your homepage, saved {date}. If the page has
      changed since, paste its current code below for an up-to-date result.
    </p>
  );
}
