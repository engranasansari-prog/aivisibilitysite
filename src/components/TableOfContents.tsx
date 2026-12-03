"use client";

import { useEffect, useState } from "react";

export type TocItem = { id: string; text: string };

/**
 * Sticky "on this page" rail for long-form articles.
 *
 * Two jobs. The obvious one is navigation: a 2,000-word guide is unusable
 * without a way to jump. The quieter one is orientation - the active marker
 * moving as you read tells you how far through you are, which is the kind of
 * feedback that keeps someone on the page.
 *
 * The highlight follows the last heading to cross the upper third of the
 * viewport, which is where a reader's eye actually sits - not the top edge.
 */
export default function TableOfContents({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");

  useEffect(() => {
    if (!items.length) return;
    const nodes = items
      .map((i) => document.getElementById(i.id))
      .filter((n): n is HTMLElement => Boolean(n));
    if (!nodes.length) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.33;
      let current = nodes[0];
      for (const n of nodes) {
        if (n.getBoundingClientRect().top <= line) current = n;
      }
      setActive(current.id);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  if (items.length < 3) return null;

  return (
    <nav className="toc" aria-label="On this page">
      <div className="toc-title">On this page</div>
      <ul className="toc-list">
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} className={active === i.id ? "toc-link active" : "toc-link"}>
              {i.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
