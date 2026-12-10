import { Fragment } from "react";

/**
 * Keeps hyphenated words whole when a heading wraps, so "e-commerce" never
 * breaks into "e-" at the end of one line and "commerce" on the next. Only
 * the wrapping changes: the text itself is the same string for copying,
 * search and screen readers.
 */
export default function KeepHyphens({ text }: { text: string }) {
  const parts = text.split(/(\S+-\S+)/g);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 ? (
          <span key={i} className="nowrap">
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}
