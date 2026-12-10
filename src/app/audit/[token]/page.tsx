import type { Metadata } from "next";
import Link from "next/link";
import Eyebrow from "@/components/motion/Eyebrow";
import Via from "@/components/via/Via";
import AuditView, { AUDIT_SECTIONS } from "@/components/audit/AuditView";
import CopyButton from "@/components/audit/CopyButton";
import { auditPdfName } from "@/lib/pdf/name";
import { readAuditView, type AuditView as Audit } from "@/lib/scan/audit-link";
import { SITE_URL } from "@/lib/site";

/**
 * A customer's own audit, from the link in their audit email: the same view
 * as /sample-audit, with the PDF one click away. The link carries the audit
 * itself (lib/scan/audit-link.ts), so there is nothing to look up and nothing
 * to log in to; it is never indexed.
 */

type Props = { params: Promise<{ token: string }> };

const when = (iso: string) => new Date(iso).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = readAuditView((await params).token);
  const robots = { index: false, follow: false };
  return a ? { title: `AI Visibility Audit: ${a.domain}`, robots } : { title: "AI Visibility Audit", robots };
}

/** The table of contents, without the sections this audit doesn't have. */
function sections(a: Audit) {
  return AUDIT_SECTIONS.filter(
    (s) => (s.id !== "sources" || a.sources.length > 0) && (s.id !== "facts" || Boolean(a.truth?.results.length)) && (s.id !== "kit" || Boolean(a.kit)),
  );
}

export default async function OwnAudit({ params }: Props) {
  const { token } = await params;
  const a = readAuditView(token);
  if (!a) {
    return (
      <section className="sr-wrap">
        <div className="card sr-card sr-gone">
          <Via pose="lost" size={96} />
          <h1>This audit link has expired, or it is incomplete.</h1>
          <p>Audit links last a year. If you copied it from your email, check the whole link came across, or reply to your audit email and we’ll send it again.</p>
          <Link href="/#scan" className="btn btn-primary">
            Run a free scan&nbsp;→
          </Link>
        </div>
      </section>
    );
  }

  const named = a.grid.flat().filter((c) => c?.named).length;
  const p = a.previous;
  const diff = p ? a.score - p.score : 0;
  const pdfHref = `/audit/${token}/pdf`;

  return (
    <>
      <div className="aud-hero">
        <Eyebrow>{p ? "Your 30-day re-check" : "Your AI Visibility Audit"}</Eyebrow>
        <h1 className="aud-h1 aud-h1-own">{a.domain}</h1>
        <p className="aud-hero-lede">
          Run on {when(a.generatedAt)} for {a.brand}. This page is yours to keep: come back to it, or send the link to whoever looks after your website.
        </p>
        <div className="aud-hero-ctas">
          <a className="btn btn-primary" href={pdfHref} download={auditPdfName(a)} data-umami-event="audit-pdf">
            Download the PDF
          </a>
          <CopyButton text={`${SITE_URL}/audit/${token}`} label="Copy this page’s link" />
        </div>
        {p && (
          <div className="aud-then" role="group" aria-label="30 days on: what moved">
            <div>
              <span>Score</span>
              <strong>
                {p.score} → {a.score} <em className={diff >= 0 ? "is-up" : "is-down"}>({diff > 0 ? `+${diff}` : diff})</em>
              </strong>
            </div>
            <div>
              <span>Answers that named you</span>
              <strong>
                {p.namedAnswers} of {p.answersRead} → {named} of {a.answersRead}
              </strong>
            </div>
            <p>First audit: {when(p.at)}. Same questions, same assistants.</p>
          </div>
        )}
        {a.trimmed?.includes("kit") && (
          <p className="aud-trim-note">Your ready-to-paste fixes are in your audit email: llms.txt and the structured data are attached to it as files.</p>
        )}
      </div>

      <nav className="aud-toc" aria-label="Sections of your audit">
        {sections(a).map((s, i) => (
          <a key={s.id} href={`#${s.id}`}>
            <span>{i + 1}</span>
            {s.label}
          </a>
        ))}
      </nav>

      <div className="aud-wrap">
        <AuditView report={a} />
      </div>

      <div className="aud-compare-wrap aud-own-end">
        <div className="aud-final">
          <Via pose="wave" size={88} />
          <div>
            <h2>Want us to make these fixes?</h2>
            <p>That is our done-for-you service: we publish the fixes, earn the mentions and re-check every month.</p>
          </div>
          <Link className="btn btn-primary" href={`/contact?plan=done-for-you&domain=${encodeURIComponent(a.domain)}`}>
            Talk to us&nbsp;→
          </Link>
        </div>
      </div>
    </>
  );
}
