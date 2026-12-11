"use client";

import { useState } from "react";
import Via from "@/components/via/Via";
import { SCAN_EVENT } from "./ScanCard";

/**
 * The homepage's closing call to action: one more scan box, on ink. It does
 * not run a scan of its own. It hands the website to the hero's scan card
 * (SCAN_EVENT), which scrolls into view and shows the result where it has
 * room, so there is one scan, one result and one place to read it.
 */
export default function HomeCta() {
  const [site, setSite] = useState("");
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const domain = site.trim();
    if (!domain) {
      setError("Type your website first, like yourbusiness.com.");
      return;
    }
    setError("");
    window.dispatchEvent(new CustomEvent(SCAN_EVENT, { detail: domain }));
    setSite("");
  };

  return (
    <section className="hm-cta" aria-labelledby="cta-title">
      <div className="hm-cta-card">
        <div className="hm-cta-copy">
          <h2 id="cta-title" className="hm-cta-title">
            Find out what AI says about you.
          </h2>
          <p className="hm-cta-sub">Free, about 30 seconds, no sign-up.</p>
          <form onSubmit={submit} className="hm-cta-form">
            <label htmlFor="cta-site" className="sr-only">
              Your website
            </label>
            <input
              id="cta-site"
              className="hm-cta-input"
              value={site}
              onChange={(e) => setSite(e.target.value)}
              placeholder="yourbusiness.com"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              spellCheck={false}
              aria-describedby={error ? "cta-error" : undefined}
            />
            <button type="submit" className="hm-cta-go">
              Scan my business
            </button>
          </form>
          {error && (
            <p id="cta-error" role="alert" className="hm-cta-error">
              {error}
            </p>
          )}
        </div>
        <span className="hm-cta-via" aria-hidden="true">
          <Via pose="celebrate" size={190} />
        </span>
      </div>
    </section>
  );
}
