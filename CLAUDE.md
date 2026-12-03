@AGENTS.md

# SeenVia AI — project guide

Marketing site for **SeenVia AI**, an AI-visibility platform and managed
service. It tracks how often AI assistants (ChatGPT, Gemini, Perplexity,
Claude, Copilot, Grok) mention and cite a business, shows why competitors win
instead, and fixes it with AEO, GEO, AI SEO and local SEO.

Live: https://aivisibilitysite-tsrf.vercel.app
Repo: https://github.com/engranasansari-prog/aivisibilitysite (deploys from `main`)

## Commands

```bash
npm install
npm run dev                    # http://localhost:3000
npm run build && npm start     # production build
npx eslint src                 # lint — must be clean
npx tsc --noEmit               # types — run AFTER a build (needs generated route types)
```

## Stack and conventions

- **Next.js 16 App Router**, TypeScript, React 19. No UI framework, no CSS
  framework — plain CSS with custom properties.
- Read `node_modules/next/dist/docs/` before using unfamiliar Next APIs; this
  version differs from older training data (see AGENTS.md).
- **Styling**: design tokens live in `:root` in `src/app/globals.css`. Use
  `var(--accent)`, `var(--muted)` etc. — never hard-code a brand color.
  Shared classes: `.card`, `.card-hover`, `.btn`, `.eyebrow`, `.band-raise`,
  `.band-sunk`, `.mark-sweep`.
- **Single light theme, chosen for the audience.** The buyers are SMB owners —
  dentists, HVAC firms, shops — not developers, and a dark UI reads as
  developer/gaming to them. Warm paper ground, ink type, white cards.
- **The lime is a highlighter, never a surface for text.** `#c8ff4d` on white
  is ~1.3:1. It marks a word (`.mark-sweep`, `.gradient-text`) or fills a
  small badge with ink on top. For text or icons use `--accent-ink` (#3f6212);
  for actions use `--primary` (ink). The single exception is the inverted
  closing CTA, where the lime finally sits on dark.
- **Charts are graphite, not green.** `--data-1…4` plus `--data-track`, with
  `--data-you` (lime) reserved for the one row that is the customer.
- Pages are **server components** by default. Add `"use client"` only for
  genuine interactivity (forms, toggles, motion).

## Key files

| Path | What it holds |
| --- | --- |
| `src/lib/theme.ts` | `BRAND`, `BRAND_SHORT`, accent palette. **Rename the brand here only** — it propagates everywhere. |
| `src/lib/site.ts` | Canonical origin, site description. Drives metadata, sitemap, robots, JSON-LD. |
| `src/lib/content.ts` | All marketing copy and data (nav, pricing tiers, FAQs, testimonials, solutions). Edit copy here, not in components. |
| `src/lib/jsonld.ts` | Structured-data builders. |
| `src/components/motion/` | `Reveal`, `Stagger`, `Eyebrow`, `Bar`, `CountUp`, `Mark`, `Rule` — all share ONE IntersectionObserver in `observer.ts`. |
| `src/components/TableOfContents.tsx` | Sticky article rail; built from the article's own H2 blocks, so it cannot drift. |
| `src/components/company/AnswerMosaic.tsx` | Company-page hero visual: the brand marked in five assistants' answers. |
| `src/content/` | The nine long-form articles, as typed `Block[]` — not MDX, not HTML. |
| `src/app/api/scan/` | The real scan: `src/lib/scan/` queries each assistant, reads the answers, scores. Falls back to a labelled demo when no keys are set. |
| `src/app/api/leads/` | Lead capture — validates, honeypot, rate limit, optional webhook. |

## Motion rules

Transform/opacity/shadow only, 300–800ms, `cubic-bezier(0.22,1,0.36,1)` (the
`--ease` token). Reveal travel is 26–34px: anything smaller reads as a
rendering hiccup rather than as motion.

Everything must be off under `prefers-reduced-motion`. The global guard at the
top of `globals.css` collapses durations, but any effect defined by its
*resting* state (a `scaleX(0)` marker, a ping ring, a hover lift) must also be
neutralised explicitly in the reduced-motion block at the end of the motion
layer. Verify with Playwright's `reducedMotion: "reduce"` context: the page
should report zero running animations.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin. **Set this in Vercel.** Without it, canonicals/sitemap/JSON-LD fall back to a default and SEO degrades. |
| `LEADS_WEBHOOK_URL` | **Set this.** Where `/api/leads` forwards submissions. Unset = leads land in a log nobody reads. |
| `ANTHROPIC_API_KEY` | Powers the real scan (profiling, answer analysis, Claude as an assistant). Unset = the scan is labelled a simulation. |
| `OPENAI_API_KEY`, `GOOGLE_AI_API_KEY`, `PERPLEXITY_API_KEY`, `XAI_API_KEY` | One per assistant. Each missing key makes that assistant report `unavailable` — never a fabricated result. |
| `SCAN_MAX_QUESTIONS`, `SCAN_DAILY_LIMIT`, `SCAN_CACHE_TTL_MS` | Cost controls. Defaults 3 / 100 / 24h. |

## Before shipping

1. `npx eslint src` clean
2. `npx next build` succeeds
3. `npx tsc --noEmit` clean (after the build)
4. Check desktop **and** 390px mobile — no horizontal overflow
5. Contrast audit: every text node ≥ 4.5:1 (≥ 3:1 for large), excluding
   `aria-hidden` decoration
6. Reduced-motion run reports zero running animations
7. Push to `main`; Vercel deploys automatically

**Driving the site with Playwright in this sandbox:** use `localhost`, not
`127.0.0.1` — Next dev 403s the latter as a cross-origin dev resource, which
kills every JS chunk, so the page renders but never hydrates and the QA looks
deceptively fine. Also clear `HTTP(S)_PROXY` from the script's env.

## Known placeholders — replace before selling against them

- **Pricing numbers** are illustrative.
- **The company page has no photograph.** `AnswerMosaic` stands in deliberately
  rather than borrowing stock imagery of people who do not work here. Swap it
  for a real team photo the day there is one.
- **No testimonials anywhere.** The invented ones were removed; `Methodology`
  earns trust by showing the method instead. Do not re-add quotes that nobody
  said.
- **The scan reports `unavailable`, not zero,** for any assistant it could not
  reach, and errors rather than returning 0/100 when it reached none. Keep it
  that way: the product's whole claim is that the number is measured.
