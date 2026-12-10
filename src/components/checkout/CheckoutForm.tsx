"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ORDER_KEY, PADDLE } from "@/lib/paddle";
import { loadPaddle, onPaddleEvent, type PaddleEvent } from "@/lib/paddle-client";
import { track } from "@/lib/analytics";

type State = "idle" | "opening" | "open" | "paid" | "error";
type Order = { domain: string; email: string; competitors: string[] };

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

const hintStyle: React.CSSProperties = { color: "var(--muted-3)", fontSize: 13, margin: "7px 0 0" };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// The same rule the server applies (normalizeDomain), so a website accepted
// here is never one the payment webhook then refuses to audit.
const DOMAIN_RE = /^(?!-)[a-z0-9-]{1,63}(?:\.[a-z0-9-]{1,63})+$/i;
const cleanDomain = (raw: string) => {
  const d = raw.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "");
  return d && d.length <= 253 && DOMAIN_RE.test(d) ? d : null;
};

const noSubscribe = () => () => {};
const txnFromUrl = () => new URLSearchParams(window.location.search).get("_ptxn");

/**
 * The audit's checkout: asks which website and which email, then opens
 * Paddle's checkout over the page with both attached to the payment.
 *
 * What the customer typed travels with the payment as Paddle custom data, so
 * Paddle's webhook can start the audit the moment the money is in (see
 * /api/paddle). After paying, the page also posts an order lead, which tells
 * the owner and gives them a one-click run link as the fallback.
 *
 * The same page is Paddle's "default payment link": opened with `?_ptxn=…`
 * (a payment link from an invoice or the dashboard), Paddle.js opens that
 * transaction's checkout by itself and the form stays out of the way.
 */
export default function CheckoutForm({ autoDelivery, price }: { autoDelivery: boolean; price: string }) {
  const router = useRouter();
  const ptxn = useSyncExternalStore(noSubscribe, txnFromUrl, () => null);
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");
  const domainRef = useRef<HTMLInputElement | null>(null);
  const order = useRef<Order | null>(null);

  // ?domain=acme.com from a scan result or a report email. Uncontrolled
  // fields; this only fills the website if it's still empty.
  useEffect(() => {
    const d = new URLSearchParams(window.location.search).get("domain");
    if (d && domainRef.current && !domainRef.current.value) domainRef.current.value = d.slice(0, 200);
  }, []);

  // A payment link: load Paddle.js now and it opens the checkout itself.
  useEffect(() => {
    if (!ptxn) return;
    loadPaddle().catch(() => {
      setError("The secure checkout couldn’t load. Check your connection or turn off any ad blocker for this page, then refresh.");
      setState("error");
    });
  }, [ptxn]);

  useEffect(() => {
    async function paid(txn: string | null) {
      const o = order.current;
      // A payment link isn't an audit order from this form: nothing to send on.
      if (txnFromUrl() || !o) return;
      try {
        sessionStorage.setItem(ORDER_KEY, JSON.stringify({ domain: o.domain, email: o.email }));
      } catch {
        /* private mode: /thanks just says "your inbox" */
      }
      // Tells the owner and logs the order. Not proof of payment (Paddle's
      // webhook is), so it never starts the audit itself. Bounded, so a slow
      // network can't hold the customer on a finished checkout.
      await Promise.race([
        fetch("/api/leads", {
          method: "POST",
          keepalive: true,
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ kind: "order", offer: "audit", email: o.email, company: o.domain, competitors: o.competitors, txn }),
        }).catch(() => null),
        new Promise((r) => setTimeout(r, 2500)),
      ]);
      try {
        window.Paddle?.Checkout.close();
      } catch {
        /* already closed */
      }
      router.push(`/thanks?offer=audit&paid=1&domain=${encodeURIComponent(o.domain)}`);
    }

    return onPaddleEvent((e: PaddleEvent) => {
      if (e.name === "checkout.loaded") setState("open");
      else if (e.name === "checkout.closed") setState((s) => (s === "paid" ? s : "idle"));
      else if (e.name === "checkout.error") {
        setError("The checkout ran into a problem. Please try again, or email us and we’ll send a payment link.");
        setState("error");
      } else if (e.name === "checkout.completed") {
        setState("paid");
        track("checkout-paid");
        void paid(e.data?.transaction_id ?? null);
      }
    });
  }, [router]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "opening" || state === "open") return;
    const fd = new FormData(e.currentTarget);
    if (String(fd.get("website") ?? "")) return; // honeypot: a bot gets nothing
    const domain = cleanDomain(String(fd.get("domain") ?? ""));
    const email = String(fd.get("email") ?? "").trim();
    if (!domain) {
      setError("Enter the website to audit, like yourbrand.com");
      setState("error");
      return;
    }
    if (!EMAIL_RE.test(email) || email.length > 320) {
      setError("Enter a valid email address. The audit is sent there.");
      setState("error");
      return;
    }
    const competitors = String(fd.get("competitors") ?? "")
      .split(/[,\n]/)
      .map((c) => c.trim().slice(0, 80))
      .filter(Boolean)
      .slice(0, 5);
    order.current = { domain, email, competitors };
    setError("");
    setState("opening");
    track("checkout-open");
    try {
      const P = await loadPaddle();
      P.Checkout.open({
        items: [{ priceId: PADDLE.auditPriceId, quantity: 1 }],
        customer: { email },
        customData: { offer: "audit", domain, email, competitors: competitors.join(", ") },
        settings: { displayMode: "overlay", variant: "one-page", theme: "light", locale: "en" },
      });
    } catch {
      setError("The secure checkout couldn’t load. Check your connection or turn off any ad blocker for this page, then try again. Or email us and we’ll send a payment link.");
      setState("error");
    }
  };

  if (ptxn) {
    return (
      <div className="card" role="status" style={{ padding: 36 }}>
        <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 24, color: "var(--fg)", marginBottom: 10 }}>
          {state === "paid" ? "Payment received. Thank you." : state === "error" ? "The checkout didn’t open" : "Opening your secure checkout…"}
        </div>
        <p style={{ color: "var(--muted)", fontSize: 16, lineHeight: 1.6, margin: 0 }}>
          {state === "paid"
            ? "Your receipt is on its way from Paddle, our payment partner. We’ll be in touch at the same address."
            : state === "error"
              ? error
              : "It opens over this page. If nothing appears, refresh the page or reply to the email your link came in."}
        </p>
      </div>
    );
  }

  const busy = state === "opening" || state === "open" || state === "paid";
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
          The audit comes here, and so does your receipt.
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
        {state === "opening" ? "Opening secure checkout…" : state === "open" ? "Checkout is open…" : state === "paid" ? "Paid. One moment…" : `Continue to payment: ${price} →`}
      </button>
      <p style={{ ...hintStyle, textAlign: "center", marginTop: 12 }}>
        {autoDelivery ? "Usually in your inbox within minutes of paying." : "Delivered by email within 24 hours."} Secure checkout by Paddle, our
        payment partner; any sales tax is shown before you pay. By continuing you agree to our{" "}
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
