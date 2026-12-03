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
  Shared classes: `.card`, `.card-hover`, `.btn`, `.eyebrow`, `.grad`.
- **Single dark theme by deliberate choice.** Don't add a light mode without
  being asked; every color is painted explicitly.
- Pages are **server components** by default. Add `"use client"` only for
  genuine interactivity (forms, toggles, motion).

## Key files

| Path | What it holds |
| --- | --- |
| `src/lib/theme.ts` | `BRAND`, `BRAND_SHORT`, accent palette. **Rename the brand here only** — it propagates everywhere. |
| `src/lib/site.ts` | Canonical origin, site description. Drives metadata, sitemap, robots, JSON-LD. |
| `src/lib/content.ts` | All marketing copy and data (nav, pricing tiers, FAQs, testimonials, solutions). Edit copy here, not in components. |
| `src/lib/jsonld.ts` | Structured-data builders. |
| `src/components/motion/` | `Reveal`, `Stagger`, `Eyebrow`, `Bar`, `CountUp` — all share ONE IntersectionObserver in `observer.ts`. |
| `src/app/api/scan/` | Demo scan endpoint (deterministic, simulated). |
| `src/app/api/leads/` | Lead capture — validates, honeypot, rate limit, optional webhook. |

## Motion rules

Transform/opacity only, 300–600ms, `cubic-bezier(0.22,1,0.36,1)`. Everything
must be disabled under `prefers-reduced-motion` — check `prefersReducedMotion()`
from `src/components/motion/util.ts` before animating.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin. **Set this in Vercel.** Without it, canonicals/sitemap/JSON-LD fall back to a default and SEO degrades. |
| `LEADS_WEBHOOK_URL` | Optional. Where `/api/leads` forwards submissions. Unset = log only. |

## Before shipping

1. `npx eslint src` clean
2. `npx next build` succeeds
3. `npx tsc --noEmit` clean (after the build)
4. Check desktop **and** 390px mobile — no horizontal overflow
5. Push to `main`; Vercel deploys automatically

## Known placeholders — replace before selling against them

- **Testimonials** in `src/lib/content.ts` (Maya R., David L., Priya N.) are
  invented. Publishing them as real customer quotes is a genuine problem.
- **`/api/scan`** simulates results with a seeded PRNG; it does not query any
  AI assistant. The response shape is the contract the UI depends on, so a
  real pipeline can drop in behind it.
- Pricing numbers are illustrative.
