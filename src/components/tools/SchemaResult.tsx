import Link from "next/link";
import CopyButton from "./CopyButton";
import type { SchemaReport } from "@/lib/tools/schema";

const MARK = { pass: "✓", warn: "!", fail: "✕" } as const;

export default function SchemaResult({ r }: { r: SchemaReport }) {
  const site = new URL(r.url).hostname.replace(/^www\./, "");
  const order = { fail: 0, warn: 1, pass: 2 } as const;
  const checks = [...r.checks].sort((a, b) => order[a.status] - order[b.status]);
  return (
    <div className="tl-result">
      <div className="tl-head">
        <div className="tl-big">
          {r.passed}
          <span>/{r.checks.length}</span>
        </div>
        <div>
          <div className="tl-head-title">
            {r.business ? `${site} describes itself as ${r.business.types.join(", ")}.` : `${site} doesn’t describe the business in structured data.`}
          </div>
          <div className="tl-head-sub">
            {r.blocks
              ? `${r.blocks} JSON-LD block${r.blocks > 1 ? "s" : ""} on your homepage${r.entities.length ? `: ${Array.from(new Set(r.entities.flatMap((e) => e.types))).slice(0, 6).join(", ")}` : ""}.`
              : "No JSON-LD on your homepage."}
            {r.microdata.length > 0 && ` Also microdata: ${r.microdata.slice(0, 4).join(", ")}.`}
          </div>
        </div>
      </div>
      <ul className="tl-checks">
        {checks.map((c) => (
          <li key={c.id} className={`tl-c tl-c-${c.status}`}>
            <span className="tl-a-mark" aria-hidden="true">
              {MARK[c.status]}
            </span>
            <div>
              <div className="tl-a-name">
                {c.title}
                <span className="sr-only"> ({c.status === "pass" ? "passed" : c.status === "warn" ? "worth fixing" : "missing"})</span>
              </div>
              <p>{c.detail}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="tl-code">
        <div className="tl-code-bar">
          <span>Paste into your homepage’s &lt;head&gt;</span>
          <span className="tl-code-actions">
            <CopyButton text={r.suggestion} targetId="schema-block" />
          </span>
        </div>
        <pre id="schema-block" tabIndex={0}>{r.suggestion}</pre>
      </div>
      <p className="tl-fine">
        Built from your existing markup and the facts your homepage shows. Fill in anything in [brackets]; delete a line you can’t fill rather than
        guess. If a plugin already writes schema for you, change it there so you don’t end up with two blocks.
      </p>
      <div className="tl-next">
        <div>
          <div className="tl-next-title">Correct markup tells assistants who you are. It doesn’t make them pick you.</div>
          <p>The free scan shows whether Gemini names you when your customers ask, and who it names instead.</p>
        </div>
        <Link href={`/?scan=${encodeURIComponent(site)}#scan`} className="btn btn-primary" data-umami-event="tool-to-scan">
          Run the free scan&nbsp;→
        </Link>
      </div>
    </div>
  );
}
