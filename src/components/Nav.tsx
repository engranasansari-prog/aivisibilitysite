"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV_ITEMS, navActive } from "@/lib/content";
import { BRAND } from "@/lib/theme";
import Via from "./via/Via";

/**
 * Pages that skip the top strip: the homepage already points at the sample
 * audit from its hero, the sample audit is where it points, and the order
 * and thank-you pages shouldn't pull a buyer anywhere else.
 */
const NO_STRIP = /^\/($|sample-audit|audit\/|order|thanks)/;

export default function Nav() {
  const pathname = usePathname();
  const strip = !NO_STRIP.test(pathname);
  const [open, setOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);
  const burgerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLElement | null>(null);
  const [scrolled, setScrolled] = useState(false);

  // The sticker's shadow shortens once the page has moved, as if pressed
  // down onto it.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu on navigation (state derived during render).
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }

  // The phone menu covers the screen: while it is open the page behind it
  // must not scroll, Escape closes it, and focus goes into it and comes
  // back to the button that opened it.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    menuRef.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    const burger = burgerRef.current;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key !== "Escape") return;
      setOpen(false);
      burger?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = before;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);


  return (
    <>
      {strip && (
        <Link href="/sample-audit" className="top-strip" data-umami-event="top-strip-sample">
          <span className="top-strip-new">New</span>
          <span>See a full sample audit, every section</span>
          <span aria-hidden="true">→</span>
        </Link>
      )}
    <header className={strip && !scrolled ? "site-header below-strip" : "site-header"}>
      <div className="nav-wrap">
        <div className={scrolled ? "nav-pill scrolled" : "nav-pill"}>
          <Link href="/" className="nav-brand" aria-label={`${BRAND} home`}>
            <Via pose="avatar" size={36} animate={false} />
            <span>{BRAND}</span>
          </Link>
          <nav className="nav-center" aria-label="Main">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={navActive(item, pathname) ? "nav-link active" : "nav-link"}
                aria-current={pathname === item.href ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="nav-right">
            <Link href="/#scan" className="nav-cta">
              Free scan
            </Link>
            <button
              type="button"
              ref={burgerRef}
              className="nav-burger"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 8h16M4 16h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
    <nav
      id="site-menu"
      ref={menuRef}
      className={open ? "nav-menu open" : "nav-menu"}
      aria-label="Mobile"
    >
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          className={navActive(item, pathname) ? "nav-menu-link active" : "nav-menu-link"}
          aria-current={pathname === item.href ? "page" : undefined}
          onClick={() => setOpen(false)}
        >
          <span className="nav-menu-label">{item.label}</span>
          <span className="nav-menu-hint">{item.hint}</span>
        </Link>
      ))}
      <div className="nav-menu-actions">
        <Link href="/#scan" className="nav-menu-cta" onClick={() => setOpen(false)}>
          Run free scan
        </Link>
        <Link href="/contact" className="nav-menu-call" onClick={() => setOpen(false)}>
          Book a call
        </Link>
      </div>
    </nav>
    </>
  );
}
