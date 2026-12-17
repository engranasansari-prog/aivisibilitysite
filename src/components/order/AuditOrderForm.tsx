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
// here is never one /api/leads then refuses.
const DOMAIN_RE = /^(?!-)[a-z0-9-]{1,63}(?:\.[a-z0-9-]{1,63})+$/i;
const cleanDomain = (raw: string) => {
  const d = raw.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "");
  return d && d.length <= 253 && DOMAIN_RE.test(d) ? d : null;
};

/**
 * The audit's order form: which website, which email, which competitors.
 *
 * With card payment off (today), nothing is paid here. The order goes to
 * /api/leads (`kind: "order"`, `unpaid: true`), which emails the owner the
 * order with a one-click run link and tells the customer a payment link is
 * coming. The owner sends the payment request and presses the link once the
 * money is in.
 *
 * With `card` (Stripe switched on, lib/stripe.ts), the same fields go to
 * /api/checkout and the customer is sent to Stripe's page to pay; Stripe's
 * confirmation runs the audit by itself.
 */
export default function AuditOrderForm({ price, from, within, card = false }: { price: string; from: string; within: string; card?: boolean }) {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");
  const [sent, setSent] = useState<{ domain: string; email: string } | null>(null);
  const domainRef = useRef<HTMLInputElement | null>(null);

  // ?domain=acme.com from a scan result or a report email. Uncontrolled
  // fields; this only fills the website if it's still empty.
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
      setError("Enter the website to audit, like yourbrand.com");
      setState("error");
      return;
    }
    if (!EMAIL_RE.test(email) || email.length > 320) {
      setError("Enter a valid email address. The payment link and the audit are sent there.");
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
    if (card) {
      try {
        const res = await fetch("/api/checkout", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ email, domain, competitors, website }),
        });
        const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
        if (!res.ok || !data.url) throw new Error(data.error ?? "Something went wrong. Please try again.");
        track("checkout-start", { offer: "audit" });
        window.location.assign(data.url);
      } catch (err) {
        setError(err instanceof TypeError ? "We couldn’t reach the server. Check your connection and try again." : err instanceof Error ? err.message : "Something went wrong. Please try again.");
        setState("error");
      }
      return;
    }
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind: "order", offer: "audit", unpaid: true, email, company: domain, competitors, website }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
      setSent({ domain, email });
      setState("done");
      track("order-sent", { offer: "audit" });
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
          Thank you. Your order is in.
        </div>
        <p style={{ color: "var(--muted)", fontSize: 16, lineHeight: 1.6, margin: 0 }}>
          Here’s what happens next for <strong style={{ color: "var(--fg)" }}>{sent.domain}</strong>:
        </p>
        <ol className="co-done-steps">
          <li>
            Within {within} we email a secure {from} payment link to <strong>{sent.email}</strong>. Pay by card or bank transfer, no account
            needed.
          </li>
          <li>Once it’s paid, we put ten real buyer questions to ChatGPT, Google Gemini, Claude and Grok and read every answer.</li>
          <li>Your audit arrives within 24 hours of payment, with the fixes written out ready to paste.</li>
          <li>30 days later you get a free re-check, so you can see what changed.</li>
        </ol>
        <p style={{ ...hintStyle, fontSize: 14, marginTop: 18 }}>
          Nothing has been charged. Not in your inbox within {within}? Check spam, or{" "}
          <Link href="/contact" className="link-quiet" style={{ fontSize: 14 }}>
            message us
          </Link>
          . Meanwhile,{" "}
          <Link href="/sample-audit" className="link-quiet" style={{ fontSize: 14 }}>
            see a complete sample audit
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
        <label htmlFor="co-domain" style={labelStyle}>
          Website to audit *
        </label>
        <input ref={domainRef} id="co-domain" name="domain" required autoComplete="url" inputMode="url" placeholder="yourbrand.com" style={fieldStyle} />
      </div>
      <div style={{ marginTop: 18 }}>
        <label htmlFor="co-email" style={labelStyle}>
          Your email *
        </label>
        <input id="co-email" name="email" type="email" required autoComplete="email" placeholder="you@company.com" style={fieldStyle} aria-describedby="co-email-hint" />
        <p id="co-email-hint" style={hintStyle}>
          {card ? "Your receipt and the audit come here." : "The payment link comes here, and so does the audit."}
        </p>
      </div>
      <div style={{ marginTop: 18 }}>
        <label htmlFor="co-competitors" style={labelStyle}>
          Competitors to compare (optional, up to 5)
        </label>
        <input id="co-competitors" name="competitors" placeholder="e.g. Rival Co, Other Brand" style={fieldStyle} />
      </div>
      <div aria-hidden="true" style={{ position: "absolute", left: -9999, top: "auto" }}>
        <label htmlFor="co-website">Website</label>
        <input id="co-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <button
        type="submit"
        disabled={busy}
        className="btn btn-primary hov-lift-1"
        style={{ borderRadius: 13, padding: "16px 28px", fontSize: 16, marginTop: 24, width: "100%", justifyContent: "center" }}
      >
        {busy ? (card ? "Opening the secure checkout…" : "Sending your order…") : card ? `Pay ${price} by card\u00a0→` : `Order the audit: ${price}\u00a0→`}
      </button>
      <p style={{ ...hintStyle, textAlign: "center", marginTop: 12 }}>
        {card
          ? "You pay on Stripe’s secure page; we never see your card. The audit usually arrives within minutes, always within 24 hours."
          : `No payment now. Within ${within} we email you a secure ${from} payment link (card or bank transfer, no account needed), and your audit arrives within 24 hours of payment.`}{" "}
        By ordering you agree to our{" "}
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
