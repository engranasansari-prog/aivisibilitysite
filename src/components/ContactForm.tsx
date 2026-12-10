"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";

/** What to pre-fill when a pricing button sends someone here. */
const PLAN_MESSAGES: Record<string, string> = {
  audit: "I'd like the $199 AI Visibility Audit for my website.",
  "done-for-you": "I'd like to talk about done-for-you AI visibility work.",
  agency: "I run an agency and want to offer AI visibility to our clients.",
};

type State = "idle" | "busy" | "done" | "error";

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

/** Contact / strategy-call form posting to /api/leads. */
export default function ContactForm() {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");
  const messageRef = useRef<HTMLTextAreaElement | null>(null);
  const companyRef = useRef<HTMLInputElement | null>(null);

  // ?plan=audit&domain=acme.com from a pricing button or a report email.
  // The fields stay uncontrolled; this only fills them if they're empty.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const plan = PLAN_MESSAGES[q.get("plan") ?? ""];
    if (plan && messageRef.current && !messageRef.current.value) messageRef.current.value = plan;
    const domain = q.get("domain");
    if (domain && companyRef.current && !companyRef.current.value) companyRef.current.value = domain.slice(0, 200);
  }, []);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "busy") return;
    const form = e.currentTarget;
    const fd = new FormData(form);
    setState("busy");
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind: "contact",
          name: fd.get("name"),
          email: fd.get("email"),
          company: fd.get("company"),
          message: fd.get("message"),
          website: fd.get("website"), // honeypot
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setState("done");
      track("contact-sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setState("error");
    }
  };

  if (state === "done") {
    return (
      <div
        className="card"
        style={{
          borderColor: "color-mix(in srgb, var(--accent-ink) 30%, transparent)",
          textAlign: "center",
          padding: 48,
        }}
      >
        <div
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 700,
            fontSize: 26,
            color: "var(--fg)",
            marginBottom: 10,
          }}
        >
          Got it — talk soon. ✦
        </div>
        <p style={{ color: "var(--muted)", fontSize: 16, margin: 0 }}>
          We’ll reply within one business day with next steps (and usually a first-pass look at
          your visibility).
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card" style={{ padding: 36 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 18 }}>
        <div>
          <label htmlFor="cf-name" style={labelStyle}>
            Name
          </label>
          <input id="cf-name" name="name" autoComplete="name" style={fieldStyle} />
        </div>
        <div>
          <label htmlFor="cf-email" style={labelStyle}>
            Work email *
          </label>
          <input
            id="cf-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@company.com"
            style={fieldStyle}
          />
        </div>
        <div>
          <label htmlFor="cf-company" style={labelStyle}>
            Company / website
          </label>
          <input id="cf-company" name="company" autoComplete="organization" ref={companyRef} style={fieldStyle} />
        </div>
      </div>
      <div style={{ marginTop: 18 }}>
        <label htmlFor="cf-message" style={labelStyle}>
          What do you need? *
        </label>
        <textarea
          id="cf-message"
          name="message"
          required
          rows={5}
          ref={messageRef}
          placeholder="e.g. We're invisible in ChatGPT for our category — competitors get recommended instead."
          style={{ ...fieldStyle, resize: "vertical" }}
        />
      </div>
      {/* Honeypot — hidden from real users, tempting to bots. */}
      <div aria-hidden="true" style={{ position: "absolute", left: -9999, top: "auto" }}>
        <label htmlFor="cf-website">Website</label>
        <input id="cf-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 24, flexWrap: "wrap" }}>
        <button
          type="submit"
          disabled={state === "busy"}
          className="btn btn-primary hov-lift-1"
          style={{ borderRadius: 13, padding: "15px 28px", fontSize: 15.5 }}
        >
          {state === "busy" ? "Sending…" : "Book my strategy call →"}
        </button>
        <span style={{ color: "var(--muted-3)", fontSize: 13 }}>
          No spam, no obligation. We reply within one business day.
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
