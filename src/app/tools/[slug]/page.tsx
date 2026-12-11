import type { Metadata } from "next";
import { searchTitle } from "@/lib/search-title";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import ToolIcon from "@/components/tools/ToolIcon";
import FaqList from "@/components/pricing/FaqList";
import ToolRunner from "@/components/tools/ToolRunner";
import { faqLd, toolLd } from "@/lib/jsonld";
import { TOOLS, toolBySlug } from "@/lib/tools/catalog";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const t = toolBySlug((await params).slug);
  if (!t) return {};
  return { title: searchTitle(t.title), description: t.description, alternates: { canonical: `/tools/${t.slug}` } };
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const t = toolBySlug((await params).slug);
  if (!t) notFound();
  const others = TOOLS.filter((o) => o.id !== t.id);
  const path = `/tools/${t.slug}`;
  return (
    <>
      <JsonLd data={[toolLd({ name: t.name, path, description: t.description }), faqLd(t.faqs)]} />
      <section className="tl-hero">
        <Breadcrumbs
          trail={[
            { name: "Home", path: "/" },
            { name: "Free tools", path: "/tools" },
            { name: t.name, path },
          ]}
        />
        <Eyebrow>Free tool</Eyebrow>
        <Reveal as="h1" className="tl-h1">
          {t.h1}
        </Reveal>
        <Reveal as="p" className="tl-lede">
          {t.lede}
        </Reveal>
        <div className="card tl-card">
          <ToolRunner tool={t.id} button={t.button} />
        </div>
      </section>

      <section className="tl-section" aria-labelledby="checks-title">
        <h2 id="checks-title" className="home-h2">
          What it checks
        </h2>
        <div className="tl-grid">
          {t.checks.map((c) => (
            <div key={c.title} className="tl-check-card">
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="tl-section" aria-labelledby="faq-title">
        <h2 id="faq-title" className="home-h2">
          Questions
        </h2>
        <FaqList items={t.faqs} />
      </section>

      <section className="tl-section tl-more" aria-labelledby="more-title">
        <h2 id="more-title" className="home-h2">
          More free tools
        </h2>
        <div className="tl-grid tl-grid-2">
          {others.map((o) => (
            <Link key={o.id} href={`/tools/${o.slug}`} className="tl-tool-card card-hover">
              <span className="tl-tool-icon">
                <ToolIcon id={o.id} />
              </span>
              <span className="tl-tool-name">{o.name}&nbsp;→</span>
              <span>{o.short}</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
