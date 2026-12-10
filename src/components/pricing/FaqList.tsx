"use client";

import { useState } from "react";
import Stagger from "@/components/motion/Stagger";
import { EASE } from "@/components/motion/util";
import { FAQS } from "@/lib/content";

/** Every FAQ by default; the homepage passes the five it answers. */
export default function FaqList({ items = FAQS }: { items?: { q: string; a: string }[] }) {
  const [open, setOpen] = useState(0);

  return (
    <Stagger style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <div
            key={f.q}
            style={{
              background: "var(--card-bg)",
              border: "1px solid var(--border)",
              borderRadius: 16,
              overflow: "hidden",
            }}
          >
            <button
              type="button"
              onClick={() => setOpen(isOpen ? -1 : i)}
              aria-expanded={isOpen}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
                background: "none",
                border: "none",
                padding: "22px 24px",
                cursor: "pointer",
                textAlign: "left",
                fontFamily: "var(--font-display)",
                fontWeight: 600,
                fontSize: 18,
                color: "var(--fg)",
              }}
            >
              {f.q}
              <span
                aria-hidden="true"
                style={{
                  fontFamily: "var(--font-body)",
                  fontWeight: 400,
                  fontSize: 24,
                  color: "var(--muted-2)",
                  transition: `transform .3s ${EASE}`,
                  flex: "none",
                  transform: `rotate(${isOpen ? 45 : 0}deg)`,
                }}
              >
                +
              </span>
            </button>
            <div
              style={{
                display: "grid",
                gridTemplateRows: isOpen ? "1fr" : "0fr",
                transition: `grid-template-rows .4s ${EASE}`,
              }}
            >
              <div style={{ overflow: "hidden", minHeight: 0 }}>
                <div
                  style={{
                    padding: "0 24px 24px",
                    color: "var(--muted)",
                    fontSize: 16,
                    lineHeight: 1.6,
                  }}
                >
                  {f.a}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </Stagger>
  );
}
