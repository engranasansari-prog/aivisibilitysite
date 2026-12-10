import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import ToolIcon from "@/components/tools/ToolIcon";
import { breadcrumbLd } from "@/lib/jsonld";
import { TOOLS } from "@/lib/tools/catalog";

export const metadata: Metadata = {
  alternates: { canonical: "/tools" },
  title: "Free AI visibility tools",
  description:
    "Free tools for small businesses: check whether ChatGPT, Gemini, Claude and Grok can read your website, write your llms.txt, and check your business schema.",
};

export default function ToolsIndex() {
  return (
    <>
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Free tools", path: "/tools" }])]} />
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
              <span className="tl-tool-icon">
                <ToolIcon id={t.id} />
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
    </>
  );
}
