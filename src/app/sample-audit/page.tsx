import { AUDIT_PRICE } from "@/lib/prices";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import Eyebrow from "@/components/motion/Eyebrow";
import Via from "@/components/via/Via";
import AuditView, { AUDIT_SECTIONS } from "@/components/audit/AuditView";
import { OFFERS } from "@/lib/content";
import { SAMPLE_AUDIT } from "@/lib/sample-audit";

const audit = OFFERS.find((o) => o.id === "audit")!;

export const metadata: Metadata = {
  alternates: { canonical: "/sample-audit" },
  title: "Sample AI Visibility Audit",
  description: `See the whole ${audit.price} AI Visibility Audit: 40 answers from ChatGPT, Gemini, Claude and Grok, the sites behind them, a fact-check and ready-to-paste fixes.`,
};

const COMPARE: [string, string, string][] = [
  ["Assistants asked", "Google Gemini", "ChatGPT, Gemini, Claude and Grok"],
  ["Buyer questions", "3", "10 — 40 answers read"],
  ["How each assistant talks about you", "Gemini’s tone", "The tone of every answer, all four assistants"],
  ["Where the answers came from", "The main websites", "Every page opened and checked for your name and your competitors’"],
  ["Fact-check against your website", "Gemini", "All four assistants"],
  ["Fixes", "What to fix first", "Written for you: llms.txt, JSON-LD and five answers to publish"],
  ["Competitors of your choice", "—", "Up to 5, tracked in every answer"],
  ["30-day re-check", "—", "Included: then vs now"],
  ["How you get it", "On screen, and by email if you ask", "By email, as a PDF and on its own page"],
];

export default function SampleAuditPage() {
  return (
    <>
      <div className="aud-hero">
        <Breadcrumbs
          trail={[
            { name: "Home", path: "/" },
            { name: "Pricing", path: "/pricing" },
            { name: "Sample audit", path: "/sample-audit" },
          ]}
        />
        <Eyebrow>A sample audit of a made-up business</Eyebrow>
        <h1 className="aud-h1">This is what {AUDIT_PRICE} gets you.</h1>
        <p className="aud-hero-lede">
          A complete AI Visibility Audit for a coffee roaster we invented: every section a real customer gets within 24 hours of payment, by email, as a PDF and on its own page.
        </p>
        <div className="aud-hero-ctas">
          <a className="btn btn-primary" href={audit.href}>
            Get your audit — {AUDIT_PRICE}
          </a>
          <Link className="btn btn-secondary" href="/#scan">
            Run the free scan first
          </Link>
        </div>
        <div className="aud-fiction">
          <Via pose="think" size={64} />
          <p>
            <strong>Everything below is made up</strong> — the shop, its competitors and their results. The format is exactly what you get.{" "}
            <a href="/sample-audit/email" target="_blank" rel="noopener">
              See it as the email&nbsp;→
            </a>{" "}
            <a href="/sample-audit/pdf" target="_blank" rel="noopener" data-umami-event="sample-pdf">
              Or as the PDF&nbsp;→
            </a>
          </p>
        </div>
      </div>

      <nav className="aud-toc" aria-label="Sections of the sample audit">
        {AUDIT_SECTIONS.map((s, i) => (
          <a key={s.id} href={`#${s.id}`}>
            <span>{i + 1}</span>
            {s.label}
          </a>
        ))}
      </nav>

      <div className="aud-wrap">
        <AuditView report={SAMPLE_AUDIT} notes />
      </div>

      <div className="aud-compare-wrap">
        <h2 className="aud-compare-title">The free scan vs. the audit</h2>
        <div className="aud-scroll">
          <table className="aud-compare">
            <thead>
              <tr>
                <th scope="col" />
                <th scope="col">Free scan</th>
                <th scope="col" className="is-audit">
                  Audit · {AUDIT_PRICE}
                </th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map(([row, free, paid]) => (
                <tr key={row}>
                  <th scope="row">{row}</th>
                  <td>{free}</td>
                  <td className="is-audit">{paid}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="aud-final">
          <Via pose="celebrate" size={88} />
          <div>
            <h2>Get this for your business.</h2>
            <p>{AUDIT_PRICE}, once. Delivered by email within 24 hours of payment, with the 30-day re-check included.</p>
          </div>
          <a className="btn btn-primary" href={audit.href}>
            Get your audit — {AUDIT_PRICE}
          </a>
        </div>
      </div>
    </>
  );
}
