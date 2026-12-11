import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import Eyebrow from "@/components/motion/Eyebrow";
import FaqList from "@/components/pricing/FaqList";
import { CHECKED, RIVALS, compareFaqs, ourCell, rivalBySlug, type FreeScan } from "@/lib/compare";
import { faqLd } from "@/lib/jsonld";
import { freeScanAsks, freeScanWho } from "@/lib/scan/engine";
import { OG_BASE } from "@/lib/site";
import { BRAND, BRAND_SHORT } from "@/lib/theme";

export const dynamicParams = false;

export function generateStaticParams() {
  return RIVALS.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = rivalBySlug((await params).slug);
  if (!r) return {};
  return {
    title: r.title,
    description: r.description,
    alternates: { canonical: `/compare/${r.slug}` },
    openGraph: { ...OG_BASE, title: r.title, description: r.description, url: `/compare/${r.slug}` },
  };
}

export default async function ComparePage({ params }: { params: Promise<{ slug: string }> }) {
  const r = rivalBySlug((await params).slug);
  if (!r) notFound();
  const free: FreeScan = { asks: freeScanAsks(), names: freeScanWho() };
  const faqs = compareFaqs(r);
  const others = RIVALS.filter((o) => o.slug !== r.slug);
  const path = `/compare/${r.slug}`;

  return (
    <>
      <JsonLd data={faqLd(faqs)} />

      <section className="tl-hero">
        <Breadcrumbs
          trail={[
            { name: "Home", path: "/" },
            { name: "Compare", path: "/compare" },
            { name: `${BRAND_SHORT} vs ${r.name}`, path },
          ]}
        />
        <Eyebrow>Compare</Eyebrow>
        <h1 className="tl-h1">{r.h1}</h1>
        <p className="tl-lede">{r.lede}</p>
        <p className="cp-checked">
          Facts about {r.short} checked on {CHECKED} from {r.links.length > 1 ? "their own pages" : "its own page"}, linked
          below. Prices change: check theirs before you buy.
        </p>
      </section>

      <section className="tl-section" aria-labelledby="about-title">
        <h2 id="about-title" className="home-h2">
          {r.name}, in short
        </h2>
        <p className="cp-about">{r.about}</p>
        <ul className="cp-links">
          {r.links.map((l) => (
            <li key={l.url}>
              <a href={l.url} target="_blank" rel="nofollow noopener noreferrer">
                {l.label}
                <span className="sr-only"> (opens in a new tab)</span> ↗
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="tl-section" aria-labelledby="side-title">
        <h2 id="side-title" className="home-h2">
          Side by side
        </h2>
        <div className="cp-table-wrap">
          <table className="cp-table">
            <caption className="sr-only">
              {r.short} and {BRAND}, compared
            </caption>
            <thead>
              <tr>
                <td />
                <th scope="col">{r.short}</th>
                <th scope="col" className="cp-us">
                  {BRAND}
                </th>
              </tr>
            </thead>
            <tbody>
              {r.rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  <td data-label={r.short}>{row.them}</td>
                  <td data-label={BRAND} className="cp-us">
                    {ourCell(row, free)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="tl-section" aria-labelledby="choose-title">
        <h2 id="choose-title" className="home-h2">
          Which one is for you
        </h2>
        <div className="tl-grid">
          <div className="tl-check-card cp-choose">
            <h3>Choose {r.short} if</h3>
            <ul>
              {r.chooseThem.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
          <div className="tl-check-card cp-choose cp-choose-us">
            <h3>Choose {BRAND} if</h3>
            <ul>
              {r.chooseUs.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="tl-next tl-next-wide">
          <div>
            <div className="tl-next-title">See for yourself, free</div>
            <p>
              The free scan asks {free.asks} about your business and shows who gets named. No account, about 30
              seconds.
            </p>
          </div>
          <div className="cp-next-actions">
            <Link href="/#scan" className="btn btn-primary" data-umami-event="compare-to-scan" data-umami-event-rival={r.slug}>
              Run the free scan
            </Link>
            <Link href="/sample-audit" className="btn btn-secondary" data-umami-event="compare-to-sample" data-umami-event-rival={r.slug}>
              See a sample audit
            </Link>
          </div>
        </div>
      </section>

      <section className="tl-section" aria-labelledby="faq-title">
        <h2 id="faq-title" className="home-h2">
          Questions
        </h2>
        <FaqList items={faqs} />
        <p className="cp-fix">
          Spotted something out of date? <Link href="/contact">Tell us</Link> and we’ll correct it.
        </p>
      </section>

      <section className="tl-section tl-more" aria-labelledby="more-title">
        <h2 id="more-title" className="home-h2">
          Other comparisons
        </h2>
        <div className="tl-grid tl-grid-2">
          {others.map((o) => (
            <Link key={o.slug} href={`/compare/${o.slug}`} className="tl-tool-card card-hover">
              <span className="tl-tool-name">{BRAND_SHORT} vs {o.short}&nbsp;→</span>
              <span>{o.blurb}</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
