import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import type { Block } from "@/content/types";

/**
 * Renders article blocks.
 *
 * Inline markup supports **bold** and [label](/href). It is parsed into React
 * nodes rather than injected as HTML — no dangerouslySetInnerHTML anywhere in
 * the content path.
 */

const INLINE = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;

function inline(text: string): ReactNode[] {
  return text.split(INLINE).filter(Boolean).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      const [, label, href] = link;
      return href.startsWith("/") ? (
        <Link key={i} href={href}>
          {label}
        </Link>
      ) : (
        <a key={i} href={href} rel="noopener noreferrer" target="_blank">
          {label}
        </a>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/** Stable, readable id for a heading so it can be linked and listed. */
export const headingId = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

export default function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.t) {
          case "h2":
            return (
              <h2 key={i} id={headingId(b.text)}>
                {b.text}
              </h2>
            );
          case "h3":
            return (
              <h3 key={i} id={headingId(b.text)}>
                {b.text}
              </h3>
            );
          case "p":
            return <p key={i}>{inline(b.text)}</p>;
          case "answer":
            return (
              <div key={i} className="answer-box">
                {inline(b.text)}
              </div>
            );
          case "ul":
            return (
              <ul key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>{inline(it)}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>{inline(it)}</li>
                ))}
              </ol>
            );
          case "table":
            return (
              <div key={i} className="prose-table-wrap">
                <table>
                  <thead>
                    <tr>
                      {b.head.map((h, j) => (
                        <th key={j} scope="col">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((row, j) => (
                      <tr key={j}>
                        {row.map((cell, k) => (
                          <td key={k}>{inline(cell)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "callout":
            return (
              <aside key={i} className="callout">
                <div className="callout-title">{b.title}</div>
                <p>{inline(b.text)}</p>
              </aside>
            );
        }
      })}
    </>
  );
}
