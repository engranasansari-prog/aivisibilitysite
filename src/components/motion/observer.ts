/**
 * Shared IntersectionObserver for scroll-triggered reveals.
 *
 * Mirrors the prototype's logic: an element fires once when it becomes
 * visible, but a sighting with intersectionRatio < 0.2 is ignored UNLESS the
 * element is taller than 70% of the viewport (tall sections fire as soon as
 * they touch the viewport).
 */

type RevealCallback = () => void;

let io: IntersectionObserver | null = null;
const callbacks = new WeakMap<Element, RevealCallback>();

function getObserver(): IntersectionObserver {
  if (!io) {
    io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (
            entry.intersectionRatio < 0.2 &&
            entry.boundingClientRect.height <= window.innerHeight * 0.7
          ) {
            continue;
          }
          const cb = callbacks.get(entry.target);
          if (cb) {
            callbacks.delete(entry.target);
            io?.unobserve(entry.target);
            cb();
          }
        }
      },
      { threshold: [0, 0.2, 0.5] },
    );
  }
  return io;
}

/** Observe `el`; call `cb` once when it scrolls into view. Returns a cancel fn. */
export function observeReveal(el: Element, cb: RevealCallback): () => void {
  const observer = getObserver();
  callbacks.set(el, cb);
  observer.observe(el);
  return () => {
    callbacks.delete(el);
    observer.unobserve(el);
  };
}
