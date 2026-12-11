"use client";

import { useEffect, useRef, useState } from "react";
import { observeReveal } from "@/components/motion/observer";
import { prefersReducedMotion } from "@/components/motion/util";
import { BRAND } from "@/lib/theme";

/**
 * A screen recording of the real interface.
 *
 * Not a mockup, not stock footage, not an animated illustration of a product:
 * this is Chromium driving the real site, captured frame for frame. The
 * result it shows is an example, a made-up local plumber on a reserved
 * `.example` domain (see scripts/record-tour.mjs) — the badge says so — so
 * that the recording can be refreshed whenever the interface changes without
 * waiting on a live scan, and without presenting an invented number as a
 * measurement of a real business.
 *
 * It opens on the finished result, so the poster (the first frame) already
 * shows what a visitor gets, even if they never press play.
 *
 * It is also the cheapest trust we can buy. The whole asset is ~1MB, it is
 * never fetched until the section is near the viewport, and the poster is the
 * video's own first frame so the swap is invisible.
 *
 * Autoplay rules: muted and inline, which is what browsers require, and
 * never under `prefers-reduced-motion` — those visitors get the poster and a
 * play button. There is always a visible pause control, because WCAG 2.2.2
 * asks for one on anything that moves for more than five seconds.
 */
export default function ProductTour() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [armed, setArmed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [reduced] = useState(() => prefersReducedMotion());

  // Only fetch the video once the section is actually approaching.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    return observeReveal(el, () => setArmed(true));
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !armed || reduced) return;
    v.play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false)); // autoplay refused — the poster stands
  }, [armed, reduced]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play()
        .then(() => setPlaying(true))
        .catch(() => undefined);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  return (
    <div className="tour" ref={wrapRef}>
      <div className="tour-chrome">
        <span className="tour-dot" />
        <span className="tour-dot" />
        <span className="tour-dot" />
        <span className="tour-url">{BRAND} · free scan</span>
        <span className="tour-badge">Real interface, example result</span>
      </div>

      <div className="tour-frame">
        <video
          ref={videoRef}
          className="tour-video"
          poster="/media/tour-poster.jpg"
          preload={armed ? "auto" : "none"}
          muted
          loop
          playsInline
          aria-label="Screen recording of the free scan, with an example result. It opens on a finished scan: the visibility score and what Google Gemini said, then what Gemini says about the business checked against its own website, then the email unlock and what to fix first. It then shows a website being typed into the home page and the scan running."
        >
          {armed && <source src="/media/tour.webm" type="video/webm" />}
          {armed && <source src="/media/tour.mp4" type="video/mp4" />}
        </video>

        <button type="button" className="tour-toggle" onClick={toggle} aria-pressed={playing}>
          {playing ? (
            <>
              <svg width="11" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
              Pause
            </>
          ) : (
            <>
              <svg width="11" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M7 4.5v15l13-7.5z" />
              </svg>
              Play
            </>
          )}
        </button>
      </div>
    </div>
  );
}
