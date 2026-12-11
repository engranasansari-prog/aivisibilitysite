"use client";

import { useId, useState } from "react";
import { FAQS } from "@/lib/content";

/**
 * Questions and answers, one open at a time (the first, to start). A plain
 * list of rows split by rules, the question in bold with a plus that turns
 * into a cross; the answer slides open. Every FAQ by default; the homepage
 * passes the five it answers.
 */
export default function FaqList({ items = FAQS }: { items?: { q: string; a: string }[] }) {
  const [open, setOpen] = useState(0);
  const id = useId();

  return (
    <div className="faq">
      {items.map((f, i) => {
        const isOpen = open === i;
        const panel = `${id}-a${i}`;
        const button = `${id}-q${i}`;
        return (
          <div key={f.q} className="faq-item" data-open={isOpen ? "" : undefined}>
            <h3 className="faq-h">
              <button type="button" id={button} className="faq-q" onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen} aria-controls={panel}>
                <span>{f.q}</span>
                <svg className="faq-plus" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                  <path d="M11 4v14M4 11h14" />
                </svg>
              </button>
            </h3>
            <div id={panel} className="faq-a" role="region" aria-labelledby={button} aria-hidden={!isOpen}>
              <div className="faq-a-in">
                <p>{f.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
