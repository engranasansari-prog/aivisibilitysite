import { PADDLE } from "./paddle";

/**
 * Loads Paddle.js in the browser, once, only when a checkout is about to
 * open — so no page pays for a payment script it doesn't use.
 */

/** The slice of a Paddle.js v2 event this site reads. */
export type PaddleEvent = {
  name?: string;
  data?: { transaction_id?: string; status?: string; customer?: { email?: string | null } };
  detail?: string;
};

type PaddleJs = {
  Environment: { set(env: "sandbox"): void };
  Initialize(opts: { token: string; eventCallback?: (e: PaddleEvent) => void }): void;
  Checkout: { open(opts: Record<string, unknown>): void; close(): void };
};

declare global {
  interface Window {
    Paddle?: PaddleJs;
  }
}

let ready: Promise<PaddleJs> | null = null;
let initialized = false;
let listener: ((e: PaddleEvent) => void) | null = null;

/**
 * Routes Paddle's events to whichever component is on screen. Paddle.js can
 * only be initialized once per page, and the site navigates without page
 * loads, so the callback given to Paddle stays put and the listener swaps.
 */
export function onPaddleEvent(fn: (e: PaddleEvent) => void): () => void {
  listener = fn;
  return () => {
    if (listener === fn) listener = null;
  };
}

function start(): PaddleJs {
  const P = window.Paddle;
  if (!P) throw new Error("Paddle.js loaded but didn't start");
  if (!initialized) {
    if (PADDLE.sandbox) P.Environment.set("sandbox");
    // With `_ptxn` in the address (Paddle's payment links), this also opens
    // that transaction's checkout by itself.
    P.Initialize({ token: PADDLE.token, eventCallback: (e) => listener?.(e) });
    initialized = true;
  }
  return P;
}

/** Rejects if the script can't load: offline, or blocked by an ad blocker. A later call tries again. */
export function loadPaddle(timeoutMs = 15_000): Promise<PaddleJs> {
  if (ready) return ready;
  ready = new Promise<PaddleJs>((resolve, reject) => {
    const fail = (why: string) => {
      ready = null;
      reject(new Error(why));
    };
    const finish = () => {
      try {
        resolve(start());
      } catch (err) {
        fail(err instanceof Error ? err.message : String(err));
      }
    };
    if (window.Paddle) return finish();
    // A slow earlier attempt may still be loading: wait on that one rather
    // than fetch the script twice.
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${PADDLE.script}"]`);
    const s = existing ?? document.createElement("script");
    const timer = window.setTimeout(() => fail("Paddle.js took too long to load"), timeoutMs);
    s.addEventListener("load", () => {
      window.clearTimeout(timer);
      finish();
    });
    s.addEventListener("error", () => {
      window.clearTimeout(timer);
      s.remove();
      fail("Paddle.js couldn't load");
    });
    if (!existing) {
      s.src = PADDLE.script;
      s.async = true;
      document.head.appendChild(s);
    }
  });
  return ready;
}
