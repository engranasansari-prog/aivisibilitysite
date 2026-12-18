"use client";

import { useRef, useState } from "react";
import { BRAND } from "@/lib/theme";

/**
 * The 48-second animated film under "How it works": someone asks an AI
 * assistant for a local business (the question flips through a plumber, a
 * lawyer and a roofer before it lands on a dentist), the answer leaves the
 * business out, then the free scan, the audit and the fixes, and the same
 * question answered with the business named. Via tells it, out loud: a
 * narrator's voice, with Via's mouth moving to it; every business in it is
 * made up and the film says so.
 *
 * It never plays by itself, on any screen: the visitor presses play, and only
 * then is the video fetched (`preload="none"`). Until then a still from the
 * film stands in, loaded lazily. play() is called inside the click, so phones
 * allow it with sound. The key words are drawn in the film, so it works
 * muted; the narration has a captions track (`explainer.vtt`, off by
 * default, made from the voiceover's own timings). Screen readers get the
 * story as text.
 *
 * Made with the animation-studio skill: sources and how to rebuild them are in
 * the project files (explainer-video). The film says "$199": re-render it if
 * the audit's price changes.
 */
export default function ExplainerFilm({ price }: { price: string }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "playing">("idle");

  const play = () => {
    const v = videoRef.current;
    if (!v) return;
    setState("loading");
    v.play().catch(() => setState("idle"));
  };

  return (
    <figure className="film">
      <div className="film-frame" data-state={state}>
        <video
          ref={videoRef}
          className="film-video"
          poster={state === "idle" ? undefined : "/media/explainer-poster.jpg"}
          preload="none"
          playsInline
          controls={state === "playing"}
          width={1920}
          height={1080}
          aria-label={`How ${BRAND} works, an animated film`}
          aria-describedby="film-story"
          onPlaying={() => setState("playing")}
        >
          {/* H.264 first (Chrome, Safari, Edge, Firefox); VP9 for browsers built without it */}
          <source src="/media/explainer.mp4" type="video/mp4" />
          <source src="/media/explainer.webm" type="video/webm" />
          <track kind="captions" src="/media/explainer.vtt" srcLang="en" label="English" />
        </video>
        {state !== "playing" && (
          <button type="button" className="film-start" onClick={play} disabled={state === "loading"}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a small, pre-sized still from the film, loaded lazily; the image optimizer would only spend its quota on it */}
            <img
              className="film-poster"
              src="/media/explainer-poster.jpg"
              alt=""
              width={1920}
              height={1080}
              loading="lazy"
              decoding="async"
            />
            <span className="film-play">
              <span className="film-play-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
                </svg>
              </span>
              {/* one flex item, so the button's gap stays between the icon and the words */}
              <span>
                {state === "loading" ? (
                  "Loading…"
                ) : (
                  <>
                    Watch the <span className="film-long">48-second </span>film
                  </>
                )}
              </span>
            </span>
          </button>
        )}
      </div>
      <figcaption className="film-cap">
        An animated example, narrated. The key words are on screen too, so it works with the sound off. Every business in it is made up.
      </figcaption>
      <p id="film-story" className="sr-only">
        Someone asks an AI assistant for the best plumber, lawyer, roofer, then dentist near them. The answer names three
        other dentists and leaves your practice out. Step one, the free scan, asks the assistant questions your customers
        ask and shows whether you are named. Step two, the {price} audit, asks ChatGPT, Gemini, Claude and Grok, 40
        answers in all: who gets named instead of you, the pages behind the answers, what AI gets wrong about you, and
        your fixes, written for you. Step three, you paste the fixes into your website yourself, or we do it, and a
        30-day re-check shows what moved. The same question is then answered with your practice named second. Be the
        business AI recommends.
      </p>
    </figure>
  );
}
