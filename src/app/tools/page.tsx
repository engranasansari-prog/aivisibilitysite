import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import SpotIcon from "@/components/art/SpotIcon";
import FaqList from "@/components/pricing/FaqList";
import { HUB_FAQS } from "@/lib/content";
import { breadcrumbLd, faqLd } from "@/lib/jsonld";
import { freeScanWho } from "@/lib/scan/engine";
import { TOOLS } from "@/lib/tools/catalog";

export const metadata: Metadata = {
  alternates: { canonical: "/tools" },
  title: "Free AI SEO Tools for Small Businesses",
  description:
    "Free tools for small businesses: check whether ChatGPT, Gemini, Claude and Grok can read your website, write your llms.txt, and check your business schema.",
};

export default function ToolsIndex() {
  const faqs = HUB_FAQS.tools.map((f) => ({ ...f, a: f.a.replace("{who}", freeScanWho()) }));
  return (
    <>
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Free tools", path: "/tools" }]), faqLd(faqs)]} />
      <section className="tl-hero">
        <Eyebrow>Free tools</Eyebrow>
        <Reveal as="h1" className="tl-h1">
          Free checks for the basics.
        </Reveal>
        <Reveal as="p" className="tl-lede">
          Before an assistant can recommend you, it has to be able to read your site and understand who you are. These take a minute, need no
          sign-up, and never invent anything about your business.
        </Reveal>
      </section>
      <section className="tl-section" aria-label="The tools">
        <div className="tl-grid tl-grid-3">
          {TOOLS.map((t) => (
            <Link key={t.id} href={`/tools/${t.slug}`} className="tl-tool-card card-hover">
              <span className="tl-tool-pic">
                <SpotIcon name={({ crawlers: "robot", llms: "file", schema: "schema" } as const)[t.id]} size={84} />
              </span>
              <span className="tl-tool-name">{t.name}&nbsp;→</span>
              <span>{t.short}</span>
            </Link>
          ))}
        </div>
        <div className="tl-next tl-next-wide">
          <div>
            <div className="tl-next-title">Want to know if the assistants actually name you?</div>
            <p>The free scan asks Gemini the questions your customers ask, and shows who it recommends.</p>
          </div>
          <Link href="/#scan" className="btn btn-primary" data-umami-event="tools-to-scan">
            Run the free scan&nbsp;→
          </Link>
        </div>
      </section>
      <section className="tl-section tl-more" aria-labelledby="faq-title">
        <h2 id="faq-title" className="home-h2">
          Questions
        </h2>
        <FaqList items={faqs} />
      </section>
    </>
  );
}
