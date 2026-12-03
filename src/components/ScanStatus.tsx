"use client";

import { useEffect, useState } from "react";

type Health = {
  status: "live" | "not-configured";
  summary: string;
  assistants: { id: string; name: string; configured: boolean; note: string | null }[];
};

/**
 * The product's real state, live, on a public page.
 *
 * Every competitor in this category claims to measure five assistants. None
 * of them lets you check. This reads /api/health and shows which ones this
 * deployment can genuinely query right now — including, when that is the
 * answer, none of them.
 *
 * Publishing that is not a risk, it is the position. The entire pitch is
 * "we report what we measured"; a company that says so while hiding whether
 * its own pipes are connected is making exactly the claim it tells customers
 * to distrust. When everything is live this reads as proof. When something
 * is down it reads as candour. Both beat a logo wall.
 */
export default function ScanStatus() {
  const [data, setData] = useState<Health | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/health", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: Health) => alive && setData(d))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, []);

  if (failed) return null;

  return (
    <div className="status" aria-live="polite">
      <div className="status-head">
        <span className={data?.status === "live" ? "status-dot on" : "status-dot"} aria-hidden="true" />
        <span className="status-label">
          {data ? (data.status === "live" ? "Connected now" : "Not connected") : "Checking…"}
        </span>
        <a className="status-link" href="/api/health">
          Raw status →
        </a>
      </div>

      <div className="status-grid">
        {(data?.assistants ?? Array.from({ length: 6 }, () => null)).map((a, i) => (
          <div key={a?.id ?? i} className={a?.configured ? "status-item on" : "status-item"}>
            <span className="status-mark" aria-hidden="true" />
            <span className="status-name">{a?.name ?? "—"}</span>
            {a && !a.configured && <span className="status-note">{a.note}</span>}
          </div>
        ))}
      </div>

      <p className="status-foot">
        {data?.summary ??
          "Reading the live status of this deployment…"}{" "}
        An assistant we cannot reach is reported as unavailable in your scan, never estimated.
      </p>
    </div>
  );
}
