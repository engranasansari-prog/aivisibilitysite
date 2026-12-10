"use client";

import { useState } from "react";

/** Copies text, and says so; falls back to selecting it where the clipboard is refused. */
export default function CopyButton({ text, label = "Copy", targetId }: { text: string; label?: string; targetId?: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), 1800);
    } catch {
      const el = targetId ? document.getElementById(targetId) : null;
      if (el) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    }
  };
  return (
    <button type="button" className="tl-btn" onClick={copy} aria-live="polite">
      {done ? "Copied ✓" : label}
    </button>
  );
}
