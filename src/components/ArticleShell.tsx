import type { ReactNode } from "react";
import type { Route } from "next";
import Link from "next/link";
import Breadcrumbs, { type Crumb } from "@/components/Breadcrumbs";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";

type ArticleShellProps = {
  eyebrow: string;
  title: ReactNode;
  lede: string;
  children: ReactNode;
  /** Optional CTA under the article body. */
  cta?: { label: string; href: Route };
  /** Small line under the lede, e.g. "HOW-TO · 7 min read". */
  meta?: string;
  /** Sticky right rail (table of contents, CTA). Desktop only. */
  aside?: ReactNode;
  /** Small diagram under the lede, keyed to the article's kind. */
  motif?: ReactNode;
  /** Breadcrumb trail over the label, for pages one level down (articles, the glossary). */
  crumbs?: Crumb[];
};

/** Shared layout for resource guides and legal pages. */
export default function ArticleShell({
  eyebrow,
  title,
  lede,
  children,
  cta,
  meta,
  aside,
  motif,
  crumbs,
}: ArticleShellProps) {
  return (
    <>
      <div className="article-head">
        {crumbs && <Breadcrumbs trail={crumbs} />}
        <Eyebrow>{eyebrow}</Eyebrow>
        <Reveal
          as="h1"
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: "clamp(36px,5vw,62px)",
            lineHeight: 1.0,
            letterSpacing: "-0.035em",
            margin: "22px 0 0",
            color: "var(--fg)",
            textWrap: "balance",
          }}
        >
          {title}
        </Reveal>
        <Reveal
          as="p"
          style={{
            fontSize: 19,
            lineHeight: 1.6,
            color: "var(--muted)",
            margin: "22px 0 0",
            maxWidth: "62ch",
          }}
        >
          {lede}
        </Reveal>
        {meta && <div className="article-meta">{meta}</div>}
        {motif}
      </div>
      <div className={aside ? "article-layout has-aside" : "article-layout"}>
        <div>
          <article className="prose">{children}</article>
          {cta && (
            <div style={{ marginTop: 48 }}>
              <Link
                href={cta.href}
                className="btn btn-primary hov-lift-2"
                style={{ padding: "15px 28px", fontSize: 15.5 }}
              >
                {cta.label}
              </Link>
            </div>
          )}
        </div>
        {aside && <div className="article-aside">{aside}</div>}
      </div>
    </>
  );
}
