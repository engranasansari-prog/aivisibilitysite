# SeenVia AI — AI Visibility Platform

Production marketing site for **SeenVia AI**, an AI visibility platform and managed
service: track how often ChatGPT, Gemini, Perplexity, Claude, Copilot and Grok
mention a business, see why competitors get cited instead, and fix it with AEO,
GEO, AI SEO and local SEO.

Built with **Next.js 16 (App Router)**, TypeScript and zero UI dependencies.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run build && npm start   # production build
npx eslint src && npx tsc --noEmit   # lint + typecheck
```

## Environment variables

Copy `.env.example` to `.env.local`. Both are optional for local development.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin for metadata, canonical tags, sitemap, robots and JSON-LD. Falls back to the Vercel deployment URL. |
| `LEADS_WEBHOOK_URL` | Where `/api/leads` forwards contact + newsletter submissions (Slack webhook, Zapier/Make, CRM endpoint). Unset = log only. |

## Routes

| Route | Notes |
| --- | --- |
| `/` | Hero with the live free-scan demo, bento capability grid, process, testimonials |
| `/platform` | Product dashboard visual and capability cards (anchored sections) |
| `/how-it-works` | The four disciplines and the engagement process |
| `/solutions` | Six business-type segments |
| `/pricing` | Animated monthly/annual toggle, four tiers, FAQ accordion |
| `/company` | Mission, values, expansion roadmap |
| `/contact` | Lead form posting to `/api/leads` |
| `/resources`, `/resources/*` | AI Visibility Guide, GEO vs SEO, Glossary |
| `/privacy`, `/terms`, `/security` | Legal |
| `/api/scan` | `POST { domain }` → deterministic demo visibility result |
| `/api/leads` | `POST { kind, email, … }` → validated, rate-limited lead capture |

## SEO / AEO / GEO

Everything an answer engine needs is generated at build time:

- **Metadata** — per-page titles, descriptions, canonicals, OpenGraph + Twitter cards
- **`opengraph-image`** — brand social card rendered by `next/og`
- **`sitemap.xml`** and **`robots.txt`** — generated from `src/app/sitemap.ts` / `robots.ts`; AI crawlers (GPTBot, ClaudeBot, Google-Extended, PerplexityBot) are explicitly allowed
- **`llms.txt`** — curated plain-text site summary for AI systems
- **JSON-LD** — Organization, WebSite, SoftwareApplication + Offers, FAQPage, Service, Article, DefinedTermSet and BreadcrumbList
- **Answer-first content** — question-led headings with direct answers, so models can excerpt cleanly

## Motion

A small motion layer in `src/components/motion/` (`Reveal`, `Stagger`,
`Eyebrow`, `Bar`, `CountUp`) drives scroll reveals through one shared
`IntersectionObserver`. Everything animates transform/opacity only and is fully
disabled under `prefers-reduced-motion`.

## Deploying to Vercel

1. Push this repo to GitHub.
2. Import it at [vercel.com/new](https://vercel.com/new) — Next.js is detected automatically, no build config needed.
3. Set `NEXT_PUBLIC_SITE_URL` (and optionally `LEADS_WEBHOOK_URL`) in **Project → Settings → Environment Variables**.
4. Deploy. Subsequent pushes to `main` deploy automatically.

## Notes

Testimonials, statistics and the scan results are realistic **placeholders** —
`/api/scan` returns a deterministic simulated result rather than querying real
AI assistants. Swap its internals for a real scanning pipeline when one exists;
the response shape is the contract the UI depends on.
