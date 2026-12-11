"use client";

import { useEffect, useState } from "react";

/**
 * Remounts on every navigation, giving each page a fade-up entrance — but
 * only after a click from one page to another, never on the first load.
 *
 * Why not on the first load: the fade starts from opacity 0, and the browser
 * does not count an invisible page's text as painted. Every page's largest
 * paint (LCP, the speed figure Google reports) then waited for the fade, and
 * on a slowed phone the home page measured 4.9 s instead of about 1.3 s. A
 * visitor arriving from search sees the content at once; a visitor clicking
 * around the site still gets the entrance.
 *
 * The server and the first client render both leave `page-enter` off, so
 * hydration matches; `page` is always there, for layout rules such as the
 * last band meeting the footer. `navigated` turns true once the first page has mounted;
 * each later mount (a new page) reads it and plays the fade. Pure CSS
 * (`.page-enter`), so reduced-motion users get an instant page via the
 * global media query.
 */
let navigated = false;

export default function Template({ children }: { children: React.ReactNode }) {
  const [animate] = useState(() => navigated);
  useEffect(() => {
    navigated = true;
  }, []);
  return <div className={animate ? "page page-enter" : "page"}>{children}</div>;
}
