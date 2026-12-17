"use client";

import { AUDIT_PRICE } from "@/lib/prices";
import Link from "next/link";
import CopyButton from "./CopyButton";
import type { LlmsReport } from "@/lib/tools/run";

export default function LlmsResult({ r }: { r: LlmsReport }) {
  const site = new URL(r.url).hostname.replace(/^www\./, "");
  const brackets = (r.draft.match(/\[[^\]]+\]/g) ?? []).length;
  const download = () => {
    const url = URL.createObjectURL(new Blob([r.draft], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "llms.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className="tl-result">
      <div className="tl-head">
        <div>
          <div className="tl-head-title">Your llms.txt, written from {site}</div>
          <div className="tl-head-sub">
            From your homepage and {r.pages} page{r.pages === 1 ? "" : "s"} it links to.{" "}
            {brackets > 0 ? `Fill in the ${brackets} [bracket${brackets > 1 ? "s" : ""}] before you publish it.` : "Read it through before you publish it."}
          </div>
        </div>
      </div>
      {r.existing.found && (
        <p className="tl-callout tl-callout-warn">
          You already have an <a href={r.existing.url} rel="nofollow noopener" target="_blank">llms.txt</a> ({r.existing.lines} lines). Compare the two before replacing yours.
        </p>
      )}
      <div className="tl-code">
        <div className="tl-code-bar">
          <span>llms.txt</span>
          <span className="tl-code-actions">
            <CopyButton text={r.draft} targetId="llms-draft" />
            <button type="button" className="tl-btn" onClick={download}>
              Download
            </button>
          </span>
        </div>
        <pre id="llms-draft" tabIndex={0}>{r.draft}</pre>
      </div>
      {r.missing.length > 0 && (
        <div className="tl-missing">
          <div className="tl-next-title">Your site would give a better file with:</div>
          <ul>
            {r.missing.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      )}
      <ol className="tl-steps">
        <li>Fill in anything in [brackets], and cut pages you’d rather not point to.</li>
        <li>
          Save it as <code>llms.txt</code> in the top folder of your website, so it opens at <code>{site}/llms.txt</code>.
        </li>
        <li>
          Check it opens, then run the <Link href={`/tools/ai-crawler-checker?domain=${encodeURIComponent(site)}`}>AI crawler check</Link> to see it found.
        </li>
      </ol>
      <div className="tl-next">
        <div>
          <div className="tl-next-title">The {AUDIT_PRICE} audit writes the rest.</div>
          <p>A fuller llms.txt, your business schema and answers to the questions the assistants left you out of, from your whole site.</p>
        </div>
        <Link href="/sample-audit#kit" className="btn btn-secondary" data-umami-event="tool-to-sample">
          See an example&nbsp;→
        </Link>
      </div>
    </div>
  );
}
