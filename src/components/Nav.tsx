"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV_ITEMS } from "@/lib/content";
import { BRAND } from "@/lib/theme";
import SparkMark from "./SparkMark";
import { EASE, prefersReducedMotion } from "./motion/util";

export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);
  const ctaRef = useRef<HTMLAnchorElement | null>(null);

  // Close the mobile menu on navigation (state derived during render).
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }

  // Magnetic hover on the "Start free trial" pill (skipped under reduced motion).
  useEffect(() => {
    const m = ctaRef.current;
    if (!m || prefersReducedMotion()) return;
    const onMove = (ev: MouseEvent) => {
      const r = m.getBoundingClientRect();
      const dx = Math.max(-5, Math.min(5, (ev.clientX - r.left - r.width / 2) * 0.22));
      const dy = Math.max(-4, Math.min(4, (ev.clientY - r.top - r.height / 2) * 0.35));
      m.style.transform = `translate(${dx}px,${dy}px)`;
      m.style.boxShadow =
        "0 6px 34px -6px var(--accent), 0 0 20px -4px var(--accent)";
    };
    const onLeave = () => {
      try {
        m.animate(
          [
            { transform: m.style.transform || "translate(0,0)" },
            { transform: "translate(0,0)" },
          ],
          { duration: 350, easing: EASE },
        );
      } catch {
        /* WAAPI unavailable — snap back */
      }
      m.style.transform = "";
      m.style.boxShadow = "";
    };
    m.addEventListener("mousemove", onMove);
    m.addEventListener("mouseleave", onLeave);
    return () => {
      m.removeEventListener("mousemove", onMove);
      m.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <div className="nav-pill">
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10 }} aria-label={`${BRAND} home`}>
            <SparkMark />
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 800,
                fontSize: 18,
                letterSpacing: "-0.02em",
                color: "var(--fg)",
              }}
            >
              {BRAND}
            </span>
          </Link>
          <nav className="nav-center" aria-label="Main">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={pathname === item.href ? "nav-link active" : "nav-link"}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="nav-right">
            <Link href="/contact" className="nav-signin">
              Sign in
            </Link>
            <Link href="/pricing" className="nav-cta" ref={ctaRef}>
              Start free trial
            </Link>
            <button
              type="button"
              className="nav-burger"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M4 8h16M4 16h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
        <nav className={open ? "nav-menu open" : "nav-menu"} aria-label="Mobile">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className={pathname === item.href ? "nav-menu-link active" : "nav-menu-link"}
            >
              {item.label}
            </Link>
          ))}
          <div className="nav-menu-divider" />
          <Link href="/contact" className="nav-menu-link">
            Sign in
          </Link>
        </nav>
      </div>
    </header>
  );
}
