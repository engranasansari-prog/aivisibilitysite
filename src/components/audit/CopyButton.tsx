"use client";

import { useState } from "react";

/** Copies `text` to the clipboard; says "Copied" for a moment. */
export default function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 1800);
  }
  return (
    <button type="button" className={`aud-copy${state === "done" ? " is-done" : ""}`} onClick={copy}>
      <span aria-live="polite">{state === "done" ? "Copied ✓" : state === "failed" ? "Select and copy" : label}</span>
    </button>
  );
}
