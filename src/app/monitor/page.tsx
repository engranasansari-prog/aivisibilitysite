import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import Eyebrow from "@/components/motion/Eyebrow";
import FaqList from "@/components/pricing/FaqList";
import MonitorSignupForm from "@/components/monitor/MonitorSignupForm";
import { MONITOR, MONITOR_FAQS } from "@/lib/content";
import { breadcrumbLd } from "@/lib/jsonld";
import { PAYMENT_LINK_FROM, PAYMENT_LINK_WITHIN } from "@/lib/order";
import { searchTitle } from "@/lib/search-title";

export const metadata: Metadata = {
  title: searchTitle(`Monthly AI Visibility Monitoring: ${MONITOR.price} a Month`),
  description: `Every month we ask ChatGPT, Gemini, Claude and Grok your customers' questions again and email what moved, and who passed you. ${MONITOR.price} a month.`,
  alternates: { canonical: "/monitor" },
};

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none", marginTop: 2, opacity: 0.8 }} aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: MONITOR_FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

/**
 * Monitor, the monthly plan: what it is and the sign-up form. The sign-up
 * goes to /api/monitor; the plan starts once the owner confirms the first
 * payment (lib/monitor). `?domain=` prefills the website.
 */
export default function MonitorPage() {
  return (
    <>
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Pricing", path: "/pricing" }, { name: "Monitor", path: "/monitor" }]), faqLd]} />
      <div className="co-page">
        <Eyebrow>Monitor · {MONITOR.price} a month</Eyebrow>
        <h1 className="co-h1">
          Know the month <span className="gradient-text-2">AI stops naming you</span>
        </h1>
        <p className="co-lede">
          Every month we put the same ten buyer questions to ChatGPT, Google Gemini, Claude and Grok, read every answer, and email you what moved, who
          passed you, and what to fix next.
        </p>
        <div className="co-grid">
          <MonitorSignupForm price={MONITOR.price} from={PAYMENT_LINK_FROM} within={PAYMENT_LINK_WITHIN} />
          <aside className="offer-card co-summary" aria-label="What Monitor includes">
            <div className="offer-tag">{MONITOR.tag}</div>
            <div className="offer-name">{MONITOR.name}</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <span className="offer-price">{MONITOR.price}</span>
              <span className="offer-card-per" style={{ fontSize: 15 }}>
                {MONITOR.per}
              </span>
            </div>
            <ul className="offer-features" style={{ marginTop: 20 }}>
              {MONITOR.features.map((f) => (
                <li key={f}>
                  <CheckIcon />
                  {f}
                </li>
              ))}
            </ul>
            <ol className="co-steps" aria-label="How paying works">
              <li>Send this form. Nothing is charged.</li>
              <li>
                Within {PAYMENT_LINK_WITHIN} we email a secure {PAYMENT_LINK_FROM} payment link for the first month. Your first report follows within 24
                hours of payment.
              </li>
              <li>Each month, a few days before your report, the next link. Skip one and Monitor simply pauses.</li>
            </ol>
            <Link href="/sample-audit" className="offer-sample">
              Each report has everything in the sample audit&nbsp;→
            </Link>
          </aside>
        </div>
      </div>
      <section className="co-page" style={{ paddingTop: 0 }} aria-labelledby="monitor-faq">
        <h2 id="monitor-faq" className="co-h1" style={{ fontSize: "clamp(28px,4vw,40px)" }}>
          Questions about Monitor
        </h2>
        <FaqList items={MONITOR_FAQS} />
      </section>
    </>
  );
}
