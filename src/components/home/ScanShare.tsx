"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";

/**
 * "Share this result": asks the server for a signed link to this exact
 * result (/r/…), then hands it to the phone's share sheet or copies it.
 * The link shows only what this scan measured, with its date.
 */
export default function ScanShare({ report }: { report: { domain: string; score: number } }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [url, setUrl] = useState("");
  const [msg, setMsg] = useState("");

  const deliver = async (u: string) => {
    const touch = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
    if (touch && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: `${report.domain}: AI visibility ${report.score}/100`, url: u });
        setState("done");
        setMsg("Shared");
        return;
      } catch {
        // Closed the sheet: fall back to copying.
      }
    }
    try {
      await navigator.clipboard.writeText(u);
      setMsg("Link copied");
    } catch {
      setMsg("Copy the link below");
    }
    setState("done");
  };

  const share = async () => {
    if (state === "busy") return;
    if (url) return deliver(url);
    setState("busy");
    try {
      const res = await fetch("/api/share", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ report }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? "Couldn’t make a link just now.");
      setUrl(data.url);
      track("scan-share");
      await deliver(data.url);
    } catch (e) {
      setState("error");
      setMsg(e instanceof Error ? e.message : "Couldn’t make a link just now.");
    }
  };

  return (
    <>
      <button type="button" className="scan-mini" onClick={share} aria-live="polite">
        {state === "busy" ? "Making a link…" : state === "done" ? `${msg} ✓` : "Share this result"}
      </button>
      {url && (
        <input
          className="share-url"
          readOnly
          value={url}
          aria-label="Link to this result"
          onFocus={(e) => e.currentTarget.select()}
        />
      )}
      {state === "error" && (
        <span role="alert" className="share-err">
          {msg}
        </span>
      )}
    </>
  );
}
