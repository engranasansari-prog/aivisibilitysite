"use client";

import { useState, useSyncExternalStore } from "react";
import { track } from "@/lib/analytics";

type State = "idle" | "busy" | "done" | "error";
type Offer = "audit" | "done-for-you";

const fieldStyle: React.CSSProperties = {
  width: "100%",
  background: "var(--surface-2)",
  border: "1px solid var(--border-soft)",
  color: "var(--fg)",
  borderRadius: 13,
  padding: "14px 16px",
  fontSize: 15.5,
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontFamily: "var(--font-mono)",
  fontSize: 11,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  color: "var(--muted)",
  marginBottom: 8,
};

/**
 * On /thanks, after a payment made by link (a payment request sent by email,
 * done-for-you): asks the two things the audit needs — which website, and
 * which competitors — and hands them to /api/leads as an order, which emails
 * the owner a one-click link that runs the audit and sends it. Audit orders
 * placed on /order (AuditOrderForm) gave the website before paying, so those
 * customers never see this form.
 */
const noSubscribe = () => () => {};
const offerFromUrl = (): Offer =>
  new URLSearchParams(window.location.search).get("offer") === "done-for-you" ? "done-for-you" : "audit";

export default function OrderForm() {
  // Which offer was paid for comes from the link (?offer=…). Read as an
  // external store so the server render (which has no URL) and the client
  // agree, then the client switches to what the URL says.
  const offer = useSyncExternalStore<Offer>(noSubscribe, offerFromUrl, () => "audit");
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "busy") return;
    const fd = new FormData(e.currentTarget);
    setState("busy");
    setError("");
    try {
      const competitors = String(fd.get("competitors") ?? "")
        .split(/[,\n]/)
        .map((c) => c.trim())
        .filter(Boolean);
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind: "order",
          offer,
          email: fd.get("email"),
          name: fd.get("name"),
          company: fd.get("domain"),
          competitors,
          message: String(fd.get("notes") ?? ""),
          website: fd.get("website"), // honeypot
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setSentTo(String(fd.get("email") ?? ""));
      setState("done");
      track("order-sent", { offer });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setState("error");
    }
  };

  if (state === "done") {
    return (
      <div className="card" role="status" style={{ textAlign: "center", padding: 48 }}>
        <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 26, color: "var(--fg)", marginBottom: 10 }}>
          You’re all set.
        </div>
        <p style={{ color: "var(--muted)", fontSize: 16, lineHeight: 1.6, margin: 0 }}>
          {offer === "audit"
            ? `Your audit will arrive at ${sentTo} within 24 hours. A confirmation is on its way now.`
            : `We’ll be in touch at ${sentTo} within one business day to get started.`}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card" style={{ padding: 36 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 18 }}>
        <div>
          <label htmlFor="of-email" style={labelStyle}>
            Email you paid with *
          </label>
          <input id="of-email" name="email" type="email" required autoComplete="email" placeholder="you@company.com" style={fieldStyle} />
        </div>
        <div>
          <label htmlFor="of-domain" style={labelStyle}>
            Website to audit *
          </label>
          <input id="of-domain" name="domain" required autoComplete="url" placeholder="yourbrand.com" style={fieldStyle} />
        </div>
        <div>
          <label htmlFor="of-name" style={labelStyle}>
            Your name
          </label>
          <input id="of-name" name="name" autoComplete="name" style={fieldStyle} />
        </div>
      </div>
      <div style={{ marginTop: 18 }}>
        <label htmlFor="of-competitors" style={labelStyle}>
          Competitors to watch (up to 5, comma-separated)
        </label>
        <input id="of-competitors" name="competitors" placeholder="e.g. Rival Co, Other Brand" style={fieldStyle} />
      </div>
      <div style={{ marginTop: 18 }}>
        <label htmlFor="of-notes" style={labelStyle}>
          Anything we should know?
        </label>
        <textarea
          id="of-notes"
          name="notes"
          rows={3}
          placeholder="e.g. We only serve Austin, TX — or: our main service is emergency plumbing."
          style={{ ...fieldStyle, resize: "vertical" }}
        />
      </div>
      <div aria-hidden="true" style={{ position: "absolute", left: -9999, top: "auto" }}>
        <label htmlFor="of-website">Website</label>
        <input id="of-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 24, flexWrap: "wrap" }}>
        <button
          type="submit"
          disabled={state === "busy"}
          className="btn btn-primary hov-lift-1"
          style={{ borderRadius: 13, padding: "15px 28px", fontSize: 15.5 }}
        >
          {state === "busy" ? "Sending…" : offer === "audit" ? "Start my audit\u00a0→" : "Send\u00a0→"}
        </button>
        <span style={{ color: "var(--muted-3)", fontSize: 13 }}>
          {offer === "audit" ? "Delivered by email within 24 hours." : "We reply within one business day."}
        </span>
      </div>
      {state === "error" && (
        <p role="alert" style={{ color: "var(--danger)", fontSize: 14, margin: "14px 0 0" }}>
          {error}
        </p>
      )}
    </form>
  );
}
