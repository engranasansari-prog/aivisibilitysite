"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { prefersReducedMotion } from "./motion/util";

/**
 * Pages where the bar would pull a buyer away (order, thanks) or that are a
 * customer's own report (audit, shared result).
 */
const HIDE = /^\/(order|thanks|monitor|audit\/|r\/)/;

/**
 * The page's own scan box: `#scan` when it holds the website field (the home
 * and trade-page heroes). The pricing page's free-scan offer card shares the
 * id as an anchor but has no field, so it doesn't count.
 */
function scanBox(): HTMLElement | null {
  const el = document.getElementById("scan");
  return el && el.querySelector("input") ? el : null;
}

/**
 * Phones only: a bar at the bottom of the screen that offers the free scan
 * once the page's own scan box has scrolled away. Below 520px the scan
 * button leaves the header for the menu, so without this a visitor halfway
 * down a page is two taps from the one thing the site wants them to do.
 *
 * It stays hidden until the page's scan box has scrolled off the top, because
 * two scan boxes at once is clutter. On pages without one it appears after
 * most of a screen of scrolling.
 */
export default function PhoneScanBar() {
  const pathname = usePathname();
  const hidden = HIDE.test(pathname);
  const [show, setShow] = useState(false);
  const [barPath, setBarPath] = useState(pathname);

  // A new page starts with the bar down (state derived during render).
  if (barPath !== pathname) {
    setBarPath(pathname);
    setShow(false);
  }

  useEffect(() => {
    if (hidden) return;
    const scan = scanBox();
    // Measured on scroll rather than with an IntersectionObserver: a jump
    // (restoring the scroll position on Back, an anchor link) can carry the
    // box from below the screen to above it without ever crossing it, and
    // an observer reports nothing for that.
    let raf = 0;
    const check = () => {
      raf = 0;
      setShow(scan ? scan.getBoundingClientRect().bottom < 0 : window.scrollY > window.innerHeight * 0.7);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname, hidden]);

  // Lets the floating scroll buttons step up out of the bar's way.
  useEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-scanbar", show);
    return () => root.removeAttribute("data-scanbar");
  }, [show]);

  if (hidden) return null;
  return (
    <div className="scanbar" data-show={show ? "true" : "false"}>
      <span className="scanbar-text">Is AI naming you? Find out free.</span>
      <Link
        href="/#scan"
        className="scanbar-cta"
        data-umami-event="scanbar"
        onClick={(ev) => {
          // On a page with its own scan box, go to it and open the keyboard
          // there, rather than leaving for the homepage.
          const box = scanBox();
          if (!box) return;
          ev.preventDefault();
          box.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
          box.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
        }}
      >
        Free scan
      </Link>
    </div>
  );
}
