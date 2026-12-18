"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";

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
  fontSize: 14,
  fontWeight: 700,
  color: "var(--fg)",
  marginBottom: 8,
};

const hintStyle: React.CSSProperties = { color: "var(--muted-3)", fontSize: 13, margin: "7px 0 0" };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// The same rule the server applies (normalizeDomain), so a website accepted
// here is never one /api/monitor then refuses.
const DOMAIN_RE = /^(?!-)[a-z0-9-]{1,63}(?:\.[a-z0-9-]{1,63})+$/i;
const cleanDomain = (raw: string) => {
  const d = raw.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "");
  return d && d.length <= 253 && DOMAIN_RE.test(d) ? d : null;
};

/**
 * Monitor's sign-up form: which website, which email, which competitors.
 * Posts to /api/monitor; nothing is charged. The owner is emailed the
 * sign-up and sends the first month's payment link, and the plan starts
 * once it's paid (lib/monitor).
 */
export default function MonitorSignupForm({ price, from, within }: { price: string; from: string; within: string }) {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");
  const [sent, setSent] = useState<{ domain: string; email: string } | null>(null);
  const domainRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const d = new URLSearchParams(window.location.search).get("domain");
    if (d && domainRef.current && !domainRef.current.value) domainRef.current.value = d.slice(0, 200);
  }, []);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "busy") return;
    const fd = new FormData(e.currentTarget);
    const website = String(fd.get("website") ?? "");
    const domain = cleanDomain(String(fd.get("domain") ?? ""));
    const email = String(fd.get("email") ?? "").trim();
    if (!domain) {
      setError("Enter the website to watch, like yourbrand.com");
      setState("error");
      return;
    }
    if (!EMAIL_RE.test(email) || email.length > 320) {
      setError("Enter a valid email address. The payment link and your reports are sent there.");
      setState("error");
      return;
    }
    const competitors = String(fd.get("competitors") ?? "")
      .split(/[,\n]/)
      .map((c) => c.trim().slice(0, 80))
      .filter(Boolean)
      .slice(0, 5);
    setError("");
    setState("busy");
    try {
      const res = await fetch("/api/monitor", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, domain, competitors, website }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
      setSent({ domain, email });
      setState("done");
      track("monitor-signup");
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "We couldn’t reach the server. Check your connection and try again."
          : err instanceof Error
            ? err.message
            : "Something went wrong. Please try again.",
      );
      setState("error");
    }
  };

  if (state === "done" && sent) {
    return (
      <div className="card co-form" role="status">
        <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 26, color: "var(--fg)", marginBottom: 8 }}>
          Thank you. You’re signed up.
        </div>
        <p style={{ color: "var(--muted)", fontSize: 16, lineHeight: 1.6, margin: 0 }}>
          Here’s what happens next for <strong style={{ color: "var(--fg)" }}>{sent.domain}</strong>:
        </p>
        <ol className="co-done-steps">
          <li>
            Within {within} we email a secure {from} payment link for the first month to <strong>{sent.email}</strong>. Pay by card or bank
            transfer, no account needed.
          </li>
          <li>Your first report arrives within 24 hours of payment. It’s your starting point.</li>
          <li>Every month after, a few days before your next report, we email the next payment link. Nothing renews by itself.</li>
        </ol>
        <p style={{ ...hintStyle, fontSize: 14, marginTop: 18 }}>
          Nothing has been charged. Not in your inbox within {within}? Check spam, or{" "}
          <Link href="/contact" className="link-quiet" style={{ fontSize: 14 }}>
            message us
          </Link>
          .
        </p>
      </div>
    );
  }

  const busy = state === "busy";
  return (
    <form onSubmit={submit} className="card co-form" noValidate>
      <div>
        <label htmlFor="mo-domain" style={labelStyle}>
          Website to watch *
        </label>
        <input ref={domainRef} id="mo-domain" name="domain" required autoComplete="url" inputMode="url" placeholder="yourbrand.com" style={fieldStyle} />
      </div>
      <div style={{ marginTop: 18 }}>
        <label htmlFor="mo-email" style={labelStyle}>
          Your email *
        </label>
        <input id="mo-email" name="email" type="email" required autoComplete="email" placeholder="you@company.com" style={fieldStyle} aria-describedby="mo-email-hint" />
        <p id="mo-email-hint" style={hintStyle}>
          The payment link comes here, and so does every report.
        </p>
      </div>
      <div style={{ marginTop: 18 }}>
        <label htmlFor="mo-competitors" style={labelStyle}>
          Competitors to watch (optional, up to 5)
        </label>
        <input id="mo-competitors" name="competitors" placeholder="e.g. Rival Co, Other Brand" style={fieldStyle} />
      </div>
      <div aria-hidden="true" style={{ position: "absolute", left: -9999, top: "auto" }}>
        <label htmlFor="mo-website">Website</label>
        <input id="mo-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <button
        type="submit"
        disabled={busy}
        className="btn btn-primary hov-lift-1"
        style={{ borderRadius: 13, padding: "16px 28px", fontSize: 16, marginTop: 24, width: "100%", justifyContent: "center" }}
      >
        {busy ? "Signing you up…" : `Start Monitor: ${price} a month\u00a0→`}
      </button>
      <p style={{ ...hintStyle, textAlign: "center", marginTop: 12 }}>
        No payment now. Within {within} we email you a secure {from} payment link for the first month, and your first report arrives within 24
        hours of payment. By signing up you agree to our{" "}
        <Link href="/terms" className="link-quiet" style={{ fontSize: 13 }}>
          terms
        </Link>
        .
      </p>
      {state === "error" && (
        <p role="alert" style={{ color: "var(--danger)", fontSize: 14, margin: "14px 0 0" }}>
          {error}
        </p>
      )}
    </form>
  );
}
