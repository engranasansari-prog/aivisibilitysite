"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ORDER_KEY } from "@/lib/paddle";

const noSubscribe = () => () => {};
const emailFromSession = (): string | null => {
  try {
    const o = JSON.parse(sessionStorage.getItem(ORDER_KEY) ?? "null") as { email?: unknown } | null;
    return typeof o?.email === "string" ? o.email : null;
  } catch {
    return null;
  }
};

/**
 * What happens after paying through the site's checkout. The email address
 * comes from this tab's session storage, where the checkout left it, so it
 * never sits in the address bar or the server's logs.
 */
export default function PaidNote({ domain, autoDelivery }: { domain: string | null; autoDelivery: boolean }) {
  const email = useSyncExternalStore(noSubscribe, emailFromSession, () => null);
  const where = email ?? "the email you gave us";
  const site = domain ?? "your website";
  const steps = [
    "Paddle, our payment partner, emails your receipt.",
    `We put ten real buyer questions about ${site} to ChatGPT, Google Gemini, Claude and Grok, and read every answer.`,
    autoDelivery
      ? `Your audit goes to ${where}, usually within minutes. If it isn’t there within an hour, check your spam folder, then contact us.`
      : `Your audit goes to ${where} within 24 hours.`,
    "Thirty days later, the re-check link in it shows what moved.",
  ];
  return (
    <div className="card" role="status" style={{ padding: 36 }}>
      <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 24, color: "var(--fg)", marginBottom: 16 }}>What happens now</div>
      <ol style={{ margin: 0, paddingLeft: 22, display: "grid", gap: 10, color: "var(--body-muted)", fontSize: 16, lineHeight: 1.55 }}>
        {steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 26 }}>
        <Link href="/sample-audit" className="btn btn-secondary" style={{ borderRadius: 12, padding: "13px 20px", fontSize: 15 }}>
          See what’s in an audit
        </Link>
        <Link href="/contact" className="btn" style={{ borderRadius: 12, padding: "13px 20px", fontSize: 15 }}>
          Contact us
        </Link>
      </div>
    </div>
  );
}
