"use client";

import Link from "next/link";
import { useState } from "react";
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
  fontFamily: "inherit",
};
const labelStyle: React.CSSProperties = { display: "block", fontSize: 14, fontWeight: 700, color: "var(--fg)", marginBottom: 8 };
const hintStyle: React.CSSProperties = { color: "var(--muted-3)", fontSize: 13, margin: "7px 0 0" };

const WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

/**
 * The customer's review: stars, a few sentences, who they are, and whether
 * we may publish it. Posts to /api/review with the signed token from their
 * audit email; the owner reads it before anything goes on the site.
 */
export default function ReviewForm({ token, domain, min, max }: { token: string; domain: string; min: number; max: number }) {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");
  const [published, setPublished] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "busy") return;
    const fd = new FormData(e.currentTarget);
    const rating = Number(fd.get("rating") ?? 0);
    const quote = String(fd.get("quote") ?? "").trim();
    if (!rating) {
      setError("Choose from 1 to 5 stars.");
      setState("error");
      return;
    }
    if (quote.length < min) {
      setError(`Write a sentence or two (at least ${min} characters).`);
      setState("error");
      return;
    }
    const publish = fd.get("publish") === "on";
    setError("");
    setState("busy");
    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          t: token,
          rating,
          quote,
          name: fd.get("name"),
          role: fd.get("role"),
          business: fd.get("business"),
          city: fd.get("city"),
          publish,
          website: fd.get("website"),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
      setPublished(publish);
      setState("done");
      track("review-sent", { stars: rating });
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

  if (state === "done") {
    return (
      <div className="card rv-form" role="status">
        <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 26, color: "var(--fg)", marginBottom: 8 }}>Thank you.</div>
        <p style={{ color: "var(--muted)", fontSize: 16, lineHeight: 1.6, margin: 0 }}>
          {published
            ? "We read every review ourselves. Yours will go on the site as you wrote it, good or bad."
            : "We read every review ourselves. Yours stays private, just between us."}{" "}
          If something needs fixing, reply to your audit email and a real person will answer.
        </p>
        <p style={{ ...hintStyle, fontSize: 14, marginTop: 16 }}>
          <Link href="/" className="link-quiet" style={{ fontSize: 14 }}>
            Back to the home page
          </Link>
        </p>
      </div>
    );
  }

  const busy = state === "busy";
  return (
    <form onSubmit={submit} className="card rv-form" noValidate>
      <fieldset className="rv-stars">
        <legend>How was your audit for {domain}? *</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="rv-star">
            <input type="radio" name="rating" value={n} required aria-label={`${n} out of 5: ${WORDS[n]}`} />
            <span aria-hidden="true">
              {n} ★
            </span>
          </label>
        ))}
      </fieldset>
      <p style={hintStyle}>1 is poor, 5 is excellent.</p>

      <div style={{ marginTop: 22 }}>
        <label htmlFor="rv-quote" style={labelStyle}>
          In a few sentences, what did it do for you? *
        </label>
        <textarea id="rv-quote" name="quote" required rows={5} maxLength={max} style={{ ...fieldStyle, resize: "vertical" }} aria-describedby="rv-quote-hint" />
        <p id="rv-quote-hint" style={hintStyle}>
          What you found, what you changed, what didn’t help. Honest beats polite.
        </p>
      </div>
      <div className="rv-two" style={{ display: "grid", gap: 18, gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))", marginTop: 18 }}>
        <div>
          <label htmlFor="rv-name" style={labelStyle}>
            Your name *
          </label>
          <input id="rv-name" name="name" required autoComplete="name" placeholder="Sarah K." style={fieldStyle} />
        </div>
        <div>
          <label htmlFor="rv-role" style={labelStyle}>
            Your role
          </label>
          <input id="rv-role" name="role" autoComplete="organization-title" placeholder="Owner" style={fieldStyle} />
        </div>
        <div>
          <label htmlFor="rv-business" style={labelStyle}>
            Business name *
          </label>
          <input id="rv-business" name="business" required autoComplete="organization" style={fieldStyle} />
        </div>
        <div>
          <label htmlFor="rv-city" style={labelStyle}>
            City
          </label>
          <input id="rv-city" name="city" autoComplete="address-level2" style={fieldStyle} />
        </div>
      </div>
      <label className="rv-check" style={{ marginTop: 22 }}>
        <input type="checkbox" name="publish" />
        <span>You may publish this review on the website with my name, role, business and city.</span>
      </label>
      <p style={{ ...hintStyle, marginLeft: 32 }}>Leave it unticked to keep it just between us. Either way, we read every word.</p>
      <div aria-hidden="true" style={{ position: "absolute", left: -9999, top: "auto" }}>
        <label htmlFor="rv-website">Website</label>
        <input id="rv-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <button
        type="submit"
        disabled={busy}
        className="btn btn-primary hov-lift-1"
        style={{ borderRadius: 13, padding: "16px 28px", fontSize: 16, marginTop: 24, width: "100%", justifyContent: "center" }}
      >
        {busy ? "Sending…" : "Send my review\u00a0→"}
      </button>
      {state === "error" && (
        <p role="alert" style={{ color: "var(--danger)", fontSize: 14, margin: "14px 0 0" }}>
          {error}
        </p>
      )}
    </form>
  );
}
