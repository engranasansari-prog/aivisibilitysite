@AGENTS.md

# TownTalk AI — project guide

Marketing site for **TownTalk AI**, an AI-visibility platform and managed
service. It tracks how often four AI assistants (ChatGPT, Google Gemini,
Claude, Grok) mention and cite a business, shows why competitors win instead,
and fixes it with AEO, GEO, AI SEO and local SEO.

Live: https://aivisibilitysite-tsrf.vercel.app (moving to Hostinger at towntalkai.com from Dec 2026: see "Hosting on Hostinger")
Repo: https://github.com/engranasansari-prog/aivisibilitysite (deploys from `main`)

## Commands

```bash
npm install
npm run dev                    # http://localhost:3000
npm run build && npm start     # production build
npx eslint src                 # lint — must be clean
npx tsc --noEmit               # types — run AFTER a build (needs generated route types)
npm run test:scan              # scan-engine self-test — no keys, no network, no cost
npm run test:e2e               # every feature through a real browser (needs `npm start` running)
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
- **One look on every page: "bright and friendly" (Dec 2026).** The homepage
  has its own block (`BRIGHT HOMEPAGE`); every other page wears the same look
  through the `BRIGHT PAGES` block at the very end of `globals.css`, which
  overrides surfaces only, so each page keeps its layout rules. Since 17 Dec
  2026 cards are soft, not stickers: white, a 1px `--line` hairline and a
  layered `--shadow-*` (a card inside a card stays flat), hairline-ruled
  bands, the homepage's indigo buttons (16px corners, lift straight up on
  hover), numbers in violet or ink circles in the display face. Since 18 Dec 2026 a colour pass (`COLOUR PASS` block, last in
  `globals.css`) adds soft washes behind every hero and home band, a pastel
  per trade card, step and fact, and `--grad-words` (indigo to violet to
  rose) on the words that matter: backgrounds only, text stays ink. Never bring
  back `2px solid var(--fg)` outlines or hard offset shadows (`6px 6px 0`). `.card-hover` only on a
  card that is itself a link. Because the block comes last, a reduced-motion
  override for anything it adds must come after it too.
- **Labels are sentence case in the body face.** No spaced-out monospace
  capitals: the eyebrow is a soft violet chip (`Eyebrow`, a plain server
  component now, no motion), form labels are 14px bold ink, article tags go
  through `tagLabel()` ("How-to", not "HOW-TO"). Monospace is for code only
  (llms.txt, JSON-LD, the share link).
- **Single light theme, chosen for the audience.** The buyers are SMB owners —
  dentists, HVAC firms, shops — not developers, and a dark UI reads as
  developer/gaming to them. Cool near-white ground (#f8fafc), slate ink
  (#0f172a), white cards, indigo for actions (17 Dec 2026, replacing warm
  paper, black buttons and lime).
- **The soft violet is a highlighter, never a colour for text on white.**
  `--accent` (#c4b5fd) on white is ~1.8:1. It marks a word (`.mark-sweep`,
  `.gradient-text`) or fills a small badge with ink on top. For text or icons
  use `--accent-ink` (#5b21b6); for actions use `--primary` (indigo #4338ca,
  hover `--primary-hover`). On dark surfaces (`--deep`, #1e1b4b: the top
  strip, the featured offer, `.band-ink`) the violet can be text.
- **Charts are graphite, not green.** `--data-1…4` plus `--data-track`, with
  `--data-you` (indigo) reserved for the one row that is the customer.
- Pages are **server components** by default. Add `"use client"` only for
  genuine interactivity (forms, toggles, motion).
- **Blur: write `-webkit-backdrop-filter` first, then `backdrop-filter`.** The
  CSS build keeps only the last of the pair, and Chrome and Firefox ignore the
  prefixed one: in the other order the floating header had no blur outside
  Safari.
- **Line breaks.** h1–h3 balance (`text-wrap: balance`) and paragraphs avoid a
  one-word last line (`pretty`), site-wide in `globals.css`. A two-sentence
  headline puts each sentence in `<span className="h-line">`. A link's
  trailing arrow is bound to its last word, `&nbsp;→` in JSX or `\u00a0→` in a
  string, so it never wraps onto a line alone. `KeepHyphens` keeps words like
  "e-commerce" whole in headings.
- **Fonts are self-hosted, never `next/font/google`.** `src/app/site-fonts.ts`
  loads Plus Jakarta Sans (headings), Inter (body) and Space Mono
  (code) from `src/app/fonts/` (Google Fonts' own woff2 subsets, OFL texts
  beside them). `next/font/google` fetches Google's stylesheet during every
  build, and twice (10 and 11 Dec 2026, once on Vercel, once in CI) that
  fetch failed the build with "next/font/google queries have exactly one
  entry". Latin is preloaded and carries the fallback metrics; Latin Extended
  and Vietnamese are their own families listed before it in `--font-display`
  / `--font-body`, loaded only for such letters; five discrete weights per
  file, so `font-weight: 650` renders as 700, as it always did. Space Mono is
  not preloaded: no page shows it at first paint.
- **Search basics on every page.** Each page sets its own
  `alternates.canonical`; the root layout has none on purpose (pages inherit
  the layout's, so a root canonical of "/" marked the 404 and every page
  without one as a copy of the home page). Titles lead with what an owner
  types ("AI SEO for Dentists: Get Recommended by ChatGPT", "Pricing: Free
  Scan and $199 AI Visibility Audit") and the template adds the brand where
  it fits: a long or generated title goes through `searchTitle()`
  (`src/lib/search-title.ts`), which keeps " · TownTalk AI" only while the
  whole stays inside the ~600px Google shows (Arial 20px widths) and
  otherwise drops the brand, never the owner's words. Descriptions stay
  under ~155 characters, where Google cuts them. The free scan asks only
  `freeScanWho()`, so no title or description says the free scan checks four
  assistants. Sitemap `LAST_MODIFIED` is bumped by hand when pages change,
  never set to the build time. `template.tsx` fades a page in only after a
  click from another page: on a first load the content shows at first paint
  (the fade from opacity 0 held the home page's LCP at 4.9 s on a slowed
  phone; without it, about 1.5 s).

## Key files

| Path | What it holds |
| --- | --- |
| `src/lib/theme.ts` | `BRAND_SHORT` ("TownTalk") and `BRAND` (it plus " AI"), accent palette. **Rename the brand here**: it reaches every page, email, PDF and share picture. Outside it: `public/llms.txt`, the docs, and the two videos (re-render the film from the project files' `explainer-video/`, re-record the tour). The name was SeenVia AI until 12 Dec 2026 (seenvia.com belongs to another company in this niche); `seenvia-report-v1` in `sign.ts` keeps it on purpose, since a new salt breaks every link already sent. In anything visitors read or hear, Via is "our mascot", never by name. |
| `src/lib/site.ts` | Canonical origin, tagline, site description. Drives metadata, sitemap, robots, JSON-LD. `OG_BASE` is all the root layout's `openGraph` holds (type, site name, locale): each page's og:title and og:description come from its own title and description, and X's tags follow. **Never put a title, description or url back in the layout's `openGraph`**: every page without its own would share the home page's, and LinkedIn would preview the home page. A page that sets `openGraph` itself spreads `OG_BASE` first. |
| `src/lib/prices.ts` | **Every price, in one place** (`AUDIT_USD`/`AUDIT_PRICE`, `DFY_*`, `MONITOR_*`). `OFFERS`, the order page, the Stripe checkout, emails, comparison and trade pages, refunds and FAQs all read it: change a price here, then re-render the film and edit `public/llms.txt` by hand. Never type a price into copy. |
| `src/lib/testimonials.ts` + `src/components/Testimonials.tsx` | "What owners say" on home and pricing: **real customer reviews only**, empty and hidden until there is one. Each entry is pasted from the owner's "New review" email, as written, bad ones too (FTC fake-review rule, 16 CFR 465); `free: true` shows "Got the audit free in return for an honest review". An average shows from three reviews. No review JSON-LD (self-serving stars). |
| `src/lib/review.ts` + `src/app/review/[token]/` + `src/app/api/review/` | How reviews arrive: every audit email (and its re-check) links to `/review/<token>` (signed `review` token, a year, holds website + email, `f: 1` for a free audit). The form posts to `/api/review`: logged as `TOWNTALK_REVIEW`, stored under `towntalk:reviews`, emailed to the owner with the `TESTIMONIALS` entry written out when they ticked "you may publish". No link, no form. The owner's run page (`/api/audit`) has a second button, "Run it free, for an honest review", which sets `f`. |
| `src/lib/stripe.ts` + `src/app/api/checkout/` + `src/app/api/stripe/webhook/` + `src/app/order/paid/` | Card checkout for the audit, **off until `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` are set** (waits for the owner's US LLC). On: `/order` sends the customer to Stripe Checkout (price from `AUDIT_USD`, order in the session metadata, no dashboard product needed); the signed `checkout.session.completed` / `async_payment_succeeded` webhook runs `deliverAudit` once per session (`claimOnce`), no owner click. REST over fetch, no SDK. Before switching on, `LEGAL_NAME`, `SELLER` and `PAYMENT_PROVIDER` in `legal.ts` must name the LLC and Stripe; `/api/health` → `orders` warns until they do. |
| `src/lib/content.ts` | All marketing copy and data (nav, pricing tiers, FAQs, testimonials, solutions, and `HUB_FAQS`: the questions the /tools, /for and /compare hubs answer, marked up as FAQPage). Edit copy here, not in components. |
| `src/lib/jsonld.ts` | Structured-data builders. |
| `src/lib/legal.ts` | Who the customer buys from (legal name, postal address), the refund window and the payment provider (`PAYMENT_PROVIDER`: Payoneer, with its privacy link). Terms, Privacy, `/refunds`, the pricing guarantee and the refund FAQ all quote it. |
| `src/components/motion/` | `Reveal`, `Stagger`, `Bar`, `CountUp`, `Mark`, `Rule` — all share ONE IntersectionObserver in `observer.ts`. `Eyebrow` lives here too but no longer moves: it is the static label chip over a heading. |
| `src/components/TableOfContents.tsx` | Sticky article rail; built from the article's own H2 blocks, so it cannot drift. |
| `src/components/Breadcrumbs.tsx` | The trail on pages one level down (a trade, a tool, a comparison, an article, the glossary, the sample audit), under the menu, and from the same list the page's `BreadcrumbList` structured data, so the two can't differ. Names follow the menu ("Who it’s for", "Learn"). Top-level pages have none: the menu marks where they are. `ArticleShell` takes a `crumbs` list, `TradeHero` a `crumbs` slot above both columns. |
| `src/components/company/AnswerMosaic.tsx` | Company-page hero visual: the brand marked in the four assistants' answers. |
| `src/content/` | The nine long-form articles, as typed `Block[]` — not MDX, not HTML. Inline `[label](/href)` links work in their text. Each article's `next` lists where it leads on the site (a free tool, a trade page, an offer), shown as "Put it to work" after its FAQs: the guides are how search engines reach the pages that sell. |
| `src/app/api/scan/` | The real scan: `src/lib/scan/` queries each assistant, reads the answers, scores. With no keys, the day's allowance spent, or no assistant answering (`reason`: `not-configured` / `budget` / `busy`) it returns a `queued` state that asks for an email — never a number, never a dead-end error. |
| `src/app/api/health/` | Which assistants this deployment can query. Public, no auth, no key values. Open it in a browser to see whether the product works. `deployment` names the host and platform that answered; `diagnostics.visitorIp` says whether visitor addresses arrive, which the per-visitor limits need. |
| `src/components/home/ProductTour.tsx` | The screen recording. Lazy, poster-first, pausable, never autoplays under reduced motion. Shown on "How it works" (`/platform`), with `Methodology` under it; the homepage no longer carries either. |
| `src/components/ArticleMotif.tsx` | Per-tag SVG diagrams for resource cards and article heads. `variant` (from `motifVariant(href)` in `src/content`) draws each same-tag article differently, the same on its card and its page. `/resources` ends on a closing card that fills whatever its last row leaves empty. |
| `src/components/learn/LearnGrid.tsx` + `LEARN_ITEMS` in `src/content` | Learn (`/resources`): every card (the glossary, the articles, then the comparison pages, which the menu counts under Learn) is rendered on the server; a topic button only hides the others, and `?topic=` keeps the choice in the address. `LEARN_TOPICS` names the buttons; a topic with nothing in it gets none. `motifVariant` counts over `LEARN_ITEMS`, so add new entries at the end or existing drawings change. |
| `src/app/api/leads/` | Lead capture — validates, honeypot, rate limit. Logs every lead, then (after the response, via `after()`) stores it, emails the visitor their report, emails the owner the lead, and posts the webhook. A requested scan that still can't run gives the owner a one-click re-run link (`/api/rescan`). An order (`kind: "order"`, from `/order` with `unpaid: true` or from `/thanks`) emails the owner a signed audit run link and the customer a confirmation, and is stored under `towntalk:orders`. |
| `src/lib/store.ts` | The permanent copy of every lead and order: Upstash Redis over its REST API, no SDK. Lists `towntalk:leads` / `towntalk:orders` (orders paid or awaiting payment, `unpaid: true`), newest first, last 10,000 kept. `claimOnce` dedupes owner alerts across instances. Off without its variables; never throws, fails open. |
| `src/lib/alerts.ts` | `alertOwner`: emails the owner when the product stops working for visitors (no assistant answered, Gemini's free quota spent, the day's scans used up). Each kind at most every few hours; never holds a scan up more than 4s. Always logged as `TOWNTALK_ALERT`. |
| `src/app/api/rescan/` + `src/lib/owner-page.ts` | The owner's re-run of a visitor's queued free scan: signed `scan-run` token (7 days), GET confirms, POST runs the scan and emails the visitor. `owner-page.ts` is the plain page both owner links (`/api/audit`, `/api/rescan`) render. |
| `src/lib/analytics.ts` | Visitor stats with Umami Cloud (cookie-free), loaded in `layout.tsx` only when `NEXT_PUBLIC_UMAMI_WEBSITE_ID` is set and only counted on the canonical host, query strings dropped. `track()` events: `scan-start`, `scan-result` (score band only), `scan-queued`, `scan-error`, `report-unlock`, `queued-email`, `scan-share`, `scan-compare`, `tool-run`, `tool-paste`, `tool-result`, `tool-error`, `contact-sent`, `order-sent`, `checkout-start`, `review-sent` (stars only), `newsletter-signup`, `waitlist-join`; buy buttons carry `data-umami-event` (trade and comparison pages add `data-umami-event-trade` / `-rival`). Never send what a visitor typed. |
| `src/lib/mail.ts`, `src/lib/mail-config.ts` | SMTP via nodemailer (Gmail app password or any SMTP host), per-address/day send caps, login check for `/api/health`. `mail-config.ts` is the nodemailer-free half pages may import. |
| `src/lib/emails.ts` | Every email the site sends: the visitor's report, the owner's lead notification, the order confirmation, the audit, and `noticeEmail` for anything that needs the owner (a payment the site can't deliver by itself). Table layout, inline styles, everything escaped. |
| `src/lib/scan/sign.ts` | HMAC over each report `/api/scan` returns. `/api/leads` only emails a report carrying a valid, recent signature — without it the endpoint would be an open mail relay. |
| `src/lib/scan/fixes.ts` | "What to fix first": up to three actions derived from the scan itself (who left you out, who names you in a bad light, who ranks you low, who's named instead). Shown on the card and in the email. |
| Tone (`reason.ts`, `engine.ts`, `verdict.ts`) | How each answer talks about the business when it names it: `positive` / `neutral` / `negative`, read in the same model call that finds the mentions (no extra cost), `null` when not named or not read, never guessed. `foldTone` makes one per assistant: any negative answer among others is `mixed`, and then the quote shown is the criticism. `toneLabel` words it the same on the card, the shared page, both emails, the audit page and the PDF. Tone never changes the score; a negative tone changes the verdict and puts "Change how X talks about you" near the top of the fixes. The audit grid keeps each answer's tone (`toneCounts`). |
| `src/lib/scan/audit.ts` | The paid AI Visibility Audit: 10 questions × 4 assistants, question-by-question grid, share of voice (name variants merged by `nameKey`; customer-named competitors counted from the answer text), quotes — plus the three things nobody gets by asking an assistant themselves: the **citation gap** (the source pages behind the answers, each opened and checked for the brand and its competitors), the **fact-check** (`truth.ts`) and the **fix kit** (`kit.ts`). Everything not needing the answers runs while the 40 asks are out; optional parts give up on a deadline, so it fits one 60s invocation (~15s measured). |
| `src/lib/scan/kit.ts` | Ready-to-paste fixes: llms.txt, schema.org JSON-LD (Organization/LocalBusiness + FAQPage) and five FAQ answers for the questions the assistants left the business out of. A model drafts from the homepage; `finishKit` keeps only what the page backs up (phone/email/city must appear on it, URLs must be links on it) and leaves `[brackets]` for missing facts. Never invent facts here. |
| `src/lib/scan/truth.ts` | The fact-check: each assistant describes the business from its own knowledge, Gemini compares every claim with the homepage (`matches` / `conflicts` / `not_on_site`). Free scan: Gemini only, via `/api/truth` (24h cache per domain, 5/min per IP, `TRUTH_DAILY_LIMIT`, default 150/day). Audit: all four. |
| `src/lib/scan/web.ts` | The only code that fetches pages a visitor or model pointed at. SSRF-safe: every hop (redirects included) is DNS-resolved and refused if private; size/time capped; HTML only. Use `fetchPage`/`fetchSite`, never raw `fetch`, for such URLs. |
| `src/lib/scan/sources.ts` | Groups the sources behind the answers (Gemini grounding chunks, Claude web-search results) by website. Gemini's search grounding has its own, often zero, free quota: after one 429 it is switched off for an hour and sources simply don't show. |
| `src/app/api/audit/` | Audit delivery. The order email carries a signed 14-day link; GET shows a confirmation page (mail scanners follow links), POST runs the audit in `after()` and emails customer + owner copy (llms.txt and JSON-LD attached). A first audit's email also carries the **30-day re-check** link: signed, holding the first audit's numbers, opening on day 30 and valid to day 45 — it re-runs the audit and the email shows then-vs-now. No database: the token carries everything. |
| `src/app/sample-audit/` + `src/lib/sample-audit.ts` + `src/components/audit/` | The public sample audit for a made-up business (reserved `.example` domain, 555-01xx phone). Typed as a real `AuditReport`, its fixes produced by the real `finishKit`, and the self-test checks its score/grade/hit rates against the real scoring — so it can't drift from what customers get. `/sample-audit/email` renders the same data as the email, and `/sample-audit/pdf` as the PDF. Linked from pricing, the scan result, the fact-check panel and the report email. |
| `src/lib/order.ts` + `src/app/order/` + `src/components/order/AuditOrderForm.tsx` | Taking orders. **There is no card checkout**: Stripe doesn't accept Pakistan-based businesses and Paddle refused the account (Dec 2026: "marketing/consulting services"), so Paddle was removed. Every "buy the audit" button points where `auditBuyPath()` says: `/order` (`?domain=` prefills). The form posts `kind: "order", unpaid: true` to `/api/leads`; the owner gets the order with a one-click run link, sends a Payoneer payment request (within `PAYMENT_LINK_WITHIN`), and presses the link once paid. The customer is emailed that the payment link is coming. A future card checkout plugs in at `auditBuyPath()` and calls `deliverAudit` on payment. **Orders reach the owner only by email** (plus the store and logs). |
| `src/lib/scan/deliver.ts` | `deliverAudit`: runs one customer's audit and emails it, customer plus owner copy, with the audit's own page linked and its PDF attached (a PDF that fails or takes over 12s is left out, never holding the audit back). Used by the owner's run link (`/api/audit`). |
| `src/lib/scan/audit-link.ts` + `src/app/audit/[token]/` | The customer's audit as a web page: `/audit/<token>`, and `/audit/<token>/pdf`. No database: the link carries the audit, deflated and signed (`audit-view`, a year), like shared scans. Kept under 9,000 characters: an audit too big first loses the ready-to-paste fixes (attached to the email anyway, and the page says so), then extra quotes, claims and sources; one that still won't fit gets no link. `noindex`, no top strip. |
| `src/lib/pdf/audit-pdf.ts` + `src/lib/pdf/fonts/` | The audit as a PDF (`@react-pdf/renderer`): attached to every audit email, drawn on request for audit links and once at build for `/sample-audit/pdf`. The site's own fonts as TTF (OFL texts beside them), read from disk, so `next.config.ts` `outputFileTracingIncludes` names them for the routes that draw PDFs. Written with `createElement`, not JSX, so the self-test renders it with plain Node. **Never put `lineHeight` on the Page or a View** (react-pdf 4.9): on the page it stops the footer's page numbers drawing, on a View it is read against the wrong size; `text()` sets it per block. Model and customer text goes through `clean()` (the fonts have no emoji). `name.ts` names the file without loading the renderer. |
| `src/app/thanks/` + `src/components/OrderForm.tsx` | After a payment made by link without ordering first (done-for-you, or an audit paid directly): website + competitors, posted as a `kind: "order"` lead that emails the owner a one-click run link. |
| `src/components/pricing/Offers.tsx` | The pricing page: Free scan / Audit $199 / Done-for-you $499/mo / Agencies, the plan helper, then the Monitor band (`#monitor`, copy in `MONITOR` in `content.ts`). Offers live in `OFFERS` in `content.ts`. |
| `src/lib/monitor/` + `src/app/monitor/` + `src/app/api/monitor/` | **Monitor, $39 a month** (see "Monitor" below). `plans.ts`: one plan per store record, credits, dates, reminder and pause rules. `run.ts`: one month = `runAudit` on the plan's own saved questions, compared with last month (overtakes), saved and emailed (`auditEmail` with `monitor`). `links.ts`: the owner's signed start / paid / cancel links and the customer's plan page link. `/monitor` is the sign-up, `/monitor/<token>` the customer's plan page (history, report links, cancel). |
| `src/components/pricing/PlanFinder.tsx` | "Not sure which one fits?" under the offers (the pricing hero links to it): up to three questions (`PLAN_FINDER` in `content.ts`), ending on one offer with its own button and why (`PLAN_RESULTS`; `{asks}` is `freeScanAsks()`). Answers are buttons, nothing is sent; focus follows each step. A new offer needs a path here and a result. |
| `src/components/home/Hero.tsx` | The first screen: "Sample" pill → headline ("Be the business AI recommends.") → the free scan card (above the fold on every screen size) on the left, `HeroPhone` on the right. **No entrance animation**: it is server-rendered and visible at first paint (an old one left phones blank for ~3s until JavaScript loaded); the motion lives in the phone. The handwritten "free, 30 seconds" note uses Caveat, self-hosted in `src/app/fonts/` (OFL) and loaded only by the home page. While a scan is on screen (`data-scan="on"`) the headline and phone step aside and the card takes the hero; each time a scan starts, the hero scrolls the card under the nav unless it is already there. |
| `src/components/home/HeroPhone.tsx` | The hero picture: an ink phone on a lime sticker card (the card is the frame's two-layer `box-shadow`) asking an AI assistant for a local business, playing a 14s CSS loop: the question typed, the assistant thinking, the answer naming three others one by one and a red alert that yours is missing (`--danger`, the only red on the page), then after the fix: yours named second, lifted and highlighted, a "Named, after the fix" sticker popping out of the screen's left edge with a burst, and Via switching from `scan` to `celebrate` (two stacked Vias, crossfaded in the loop). The resting state of every part is the answer after the fix, sticker and celebrating Via included. Each loop asks for a different trade (`TRADES` in `src/lib/hero-trades.ts`, shared with the home page's share picture: dentist, family lawyer, place to eat, roofer), switched on the screen's `animationiteration` while it is faded out (an event that comes more than 250ms into the loop, as after a background tab, is ignored, so the words never change in view; the answer's rows are keyed by place, not name, so a new trade never restarts their entrance out of step), so the hero never reads as one trade's site. "Before" / "After the fix" (`aria-pressed`) hold one answer; paused off screen; under reduced motion nothing moves and it rests on the first trade's answer after the fix. Every name is made up and it says so. |
| `src/app/page.tsx` | Home, in the "bright and friendly" look (Dec 2026): hero → the problem ("Ten links became one answer.", `OneAnswer`, played once when 60% of it is in view: a search page whose search box lights up while its ten links feed into it, a "10 links" sticker that pops to "1 answer", then one assistant's answer card naming three made-up plumbers one by one and a red alert, with a shake, that "Your company" is not in it; the page and the answer share one grid cell so nothing below moves; only uniform transforms and fades, never a squash, which distorts the text; "Play again" rewinds and replays; under reduced motion it rests on the answer) → `HowItWorks` (scan, audit, fix: three real steps, the free scan's reach from `freeScanAsks()`, then the film) → `WhatYouGet` (a sticker card built from `SAMPLE_AUDIT`: score, share of voice, the first fixes) → `WhoItsFor` (seven trades, each with its `TradeArt` drawing, linking to `/for/<trade>`) → `PricingPreview` (three offers from `OFFERS`) → five FAQs (`HOME_FAQS`) → `HomeCta`. Its look is the `BRIGHT HOMEPAGE` block at the end of `globals.css`: `.hm-*` bands with ink rules, white sticker cards with a 2px ink border and a hard ink shadow, Bricolage 800 headings. Copy is `WHO_FOR`, `AUDIT_GETS`, `HOME_FAQS` in `content.ts`. |
| `src/lib/share-card.tsx` + `src/lib/share-cards.ts` + every `opengraph-image.tsx` | Share pictures: what a link shows in WhatsApp, LinkedIn, X or Slack. Every public page has its own `opengraph-image.tsx` (the root one is the home page's, and the default for pages without one: thanks, a customer's audit). `share-cards.ts` holds each card's words (the page's own heading, prices from `OFFERS`) and its picture: Via in a pose, a trade's drawing, the offers, the three steps, the sample audit, or the home page's example answer (`hero-trades.ts`). `share-card.tsx` draws them all alike at 1200×630 with `ImageResponse`: paper, the site's fonts (read from `src/lib/pdf/fonts`), sticker cards, an ink rule along the bottom. Drawn at build (the `[slug]` ones list their own `generateStaticParams`); only `/r/[token]`'s is drawn on request, so `next.config.ts` traces the fonts for it. Satori draws them: every `div` with more than one child needs `display: flex`, `transform: none` is refused (leave the key out), and the trade drawings go in as SVG data URIs, never with CSS variables. The e2e checks that each page's title and picture are its own. |
| `src/components/home/ExplainerFilm.tsx` + `public/media/explainer.*` | The 48-second animated film under "How it works": a question flipping through trades, the answer without you, the free scan, the audit, the fixes, then you named; Via tells it, every business is made up and labelled. **It never plays by itself**: a lazy still and a play button; the video is fetched only on play (`preload="none"`), and `play()` runs inside the click so phones allow sound. Since 18 Dec 2026 it is narrated: a voiceover (offline text-to-speech, Kokoro's `af_heart` voice) over ducked music, Via's mouth moving with it, captions in `explainer.vtt` (off by default; the key words are also drawn in the film, so it still works muted), and screen readers get the story as text. In the site's violet palette, rendered natively (not hue-shifted). Since 18 Dec 2026 it also has a slow camera push and punch-ins on the big moments, a violet highlighter stroke that wipes between the steps, the key word of each caption highlighted, and doodles drifting in the margins (site mp4 at crf 29 to stay near 3 MB). Made with the animation-studio skill; sources, the 16:9 master and the 9:16 cut for Reels are in the project files (`explainer-video/`). The film says "$199": re-render it if the audit price changes. |
| `src/components/home/HomeCta.tsx` | The closing scan box, on ink with Via celebrating. It runs no scan of its own: it hands the website to the hero's `ScanCard` with a `towntalk:scan` window event (`SCAN_EVENT`), so there is one scan and one result, in the hero. |
| `src/components/art/SpotIcon.tsx` | The visual layer (18 Dec 2026): 31 small drawings in `TradeArt`'s hand (ink lines, white fills, one violet detail, soft violet disc), one per idea the site explains (assistants, rivals, sources, fact-check, fixes, re-check, pin, listing, robot, schema…). Cards lead with one so they read before anyone reads: the audit list (`AUDIT_GETS[].icon`), the trade pages' "What decides" cards (`Industry.why[].icon`), platform, solutions, company, pricing and the tools hub. Always decorative (`aria-hidden`), always beside words that say the same. |
| `src/components/home/AskFour.tsx`, `StepArt.tsx` + `src/components/motion/PlayInView.tsx` | Home, after the problem: "One question. Four assistants. One score." (a question wired to the four assistants, each answer named or not, into a score, then four facts with icons); a small animated picture on each "How it works" step. ("Before and after" was cut on 18 Dec 2026 to shorten the page: it repeated "What the audit gives you".) The trade pages' "Where the answers come from" draws the trade's `cites` into one answer. These play once each time they come into view: `PlayInView` sets `data-play` and restarts the loops, and the CSS (VISUAL LAYER block at the end of `globals.css`) pauses them off screen. Each element's own resting style is the finished picture, which is all reduced motion and no-JS visitors see. Every result in them is an example and says so. |
| `src/components/value/MissedValue.tsx` + `src/lib/missed-value.ts` | "What is one missed customer worth?" (18 Dec 2026): two sliders (what one new customer is worth, how many a month ask AI and pick someone else), people walking away, the year's total and a bar beside the audit's one price, "win back N and the audit has paid for itself", then the free scan (`#scan`) and the audit. Home (with trade chips, before the prices) and every trade page (`.tr-cost`, fixed trade, beside `HeroPhone` asking that trade's question from `TRADE_PHONES` in `hero-trades.ts`). Starting values in `MISSED_TRADES` are only where the sliders start, and the card says so: never present them as statistics. Worked out in the browser; nothing is sent. |
| `src/components/art/TradeArt.tsx` | One line drawing per trade (tooth, van, scales, cup, clipboard, house and sign, roof and ladder) on a soft lime disc: ink strokes, white fills, lime accents. Used by the homepage's trade cards, the trades index, "Other trades" and, as a sticker on the scan card's corner, each trade page's hero. Keyed by the trade's slug (`Industry.slug` is a `TradeArtName`). |
| `src/components/pricing/FaqList.tsx` | Every FAQ on the site: rows split by rules, the question a button inside an `h3` (`aria-expanded`, `aria-controls`), a plus that turns into a cross, the first answer open. Styles are `.faq*` in the `BRIGHT HOMEPAGE` block. |
| `src/components/Nav.tsx` | A white sticker pill (2px ink border, hard ink shadow) with the brand mark as the logo (`BrandMark.tsx`: the favicon's speech bubble holding one dot on a lime sticker tile, drawn from `src/lib/brand-mark.ts`, also in the footer, the share pictures, the email header and the audit PDF; hovering the home link tilts it and the dot hops) and one button, "Free scan" (`/#scan`); "Book a call" stays in the phone menu and on the done-for-you offer. Plus the dark top strip pointing to `/sample-audit` (not on home, the sample, order or thanks); while the strip shows, the floating header sits 38px lower. Five places from `NAV_ITEMS` in `content.ts` (How it works, Who it’s for, Free tools, Pricing, Learn), each lit on the pages under it (`navActive`, its `match` paths); Company, Solutions and Compare live in the footer. On phones the menu is a full-screen sheet with a line under each item (`hint`); it sits outside the header in the markup because the header is transformed, locks the page's scroll, and closes on Escape. |
| `src/components/PhoneScanBar.tsx` | Phones only (under 700px): a bar at the bottom of the screen offering the free scan once the page's own scan box (`#scan` holding a field: the home and trade-page heroes) has scrolled off the top, or after most of a screen on pages without one. Measured on scroll, not with an IntersectionObserver, which misses a jump past the box. Not on order, thanks, audit or shared-result pages. While it shows, `html[data-scanbar]` lifts the scroll buttons and `--footer-end` gives the footer room. |
| `src/components/art/` | One illustration per page hero (`PlatformArt`, `PricingArt`, `ResourcesArt`), in the site's line-drawing style, sitting in the two-column `.ph` page hero. Pure SVG/CSS, Via included; numbers in them are labelled examples. The platform page's monthly report reads `PLATFORM_SCORES` from `PlatformArt`, so its example score always matches the hero chart. The solutions diagram (`SolutionsDiagram`: five kinds of business drawn like the trade drawings, ink lines, white fills, one lime detail each, all wired into one answer) and the company note carry Via too. The platform page ends on a sticker card (`.pl-end`) with Via celebrating and the two next steps. |
| `vercel.json` + `scripts/vercel-ignore.sh` | Ignored Build Step: only the live Vercel project (`aivisibilitysite-tsrf`) builds. It skipped the three spare projects, deleted on 12 Dec 2026; both files go once the site has moved to Hostinger and `-tsrf` is retired. Fails safe — anything it can't positively identify as a spare builds. |
| `src/lib/via.ts` + `src/components/via/Via.tsx` | Via, the brand character: an AI answer bubble with a highlighter. One SVG source, six poses (`wave`, `scan`, `celebrate`, `think`, `lost`, `avatar`); motion in globals.css under `.via-anim`, off under reduced motion. Placed in the footer's giant name (`wave`), the hero phone, scan wait, result (pose follows the score), queued state, the homepage's problem section, trade cards and closing scan box, contact, thanks and 404. |
| `scripts/render-via.ts` | Renders Via to `public/media/via-avatar.png` and `via-wave.png`, and the logo to `brand-mark.png` (the email header). Re-run after changing `via.ts` or `brand-mark.ts`. |
| `scripts/record-tour.mjs` | Re-records `public/media/tour.*` — see "Re-recording the product tour". |
| `src/components/ScrollNav.tsx` | Floating up/down buttons on every page. Down snaps to the next block when one starts within ~1.25 screens, else pages one screen. |
| `src/lib/tools/` + `src/app/tools/` + `src/app/api/tools/[tool]/` + `src/components/tools/` | The three free tools: **AI crawler checker** (`robots.ts` reads robots.txt the way crawlers do, RFC 9309; `run.ts` adds the homepage's noindex and a firewall probe as each answer engine's crawler, then says per assistant open / partial / blocked), **llms.txt generator** (`llms.ts`, from the homepage and the pages it links to; nothing invented) and **business schema checker** (`schema.ts` checks the JSON-LD, `suggestBlock` writes the missing block with `[brackets]` for facts the page doesn't state). Copy and FAQs in `catalog.ts`. Every fetch goes through `fetchResource`/`fetchPage` in `web.ts` (SSRF-safe). `guard.ts`: same-site only, 8/min per IP, `TOOLS_DAILY_LIMIT` a day, 10-minute cache. `?domain=` runs a tool on arrival. **A site that turns us away** (403 etc.; many Cloudflare and Shopify sites do) is never fetched as a disguised browser: the visitor gets "Your site may be hiding from AI too" with links to the crawler check and the audit; the llms.txt and schema tools then read the Internet Archive's newest copy (`archivedHome`, the snapshot's `id_` HTML, links read against the real address, the date shown above the result), and both take pasted homepage code (`html` in the POST, up to `PASTE_MAX`, never cached or stored). The crawler check never reads a copy: it is about the live site. |
| `src/lib/scan/share.ts` + `src/app/api/share/` + `src/app/r/[token]/` | "Share this result": `/api/share` only links a report carrying a valid signature (`verifyReport`); the link is the result itself, packed and signed (`signPacked`, 90 days), so there is no database. `/r/[token]` shows it read-only, dated and `noindex`, with its own preview image (`opengraph-image.tsx`) for WhatsApp and LinkedIn; a bad or expired link explains itself. |
| `src/components/home/ScanShare.tsx`, `ScanCompare.tsx` | Under a scan result: share (share sheet on phones, else copy), and "Compare with a competitor" (keeps your result, scans theirs, shows both side by side). `?scan=domain` fills the scan box; it never starts a scan by itself. |
| `src/lib/industries.ts` + `src/app/for/` + `src/components/industry/TradeHero.tsx` | One page per trade (`/for/dentists`, home services, law firms, restaurants, clinics, real estate, roofers): what customers ask, where answers come from, what decides who gets named, six fixes, the audit, three FAQs. The real free scan sits in the hero (`TradeHero`, same re-layout as the homepage). Written to be true for any business in the trade: no statistics, no promised placement. Each trade's drawing is `TradeArt`, keyed by its slug. |
| `src/lib/compare.ts` + `src/app/compare/` | Comparisons with HubSpot's AI Search Grader, BrightLocal and Otterly.AI. Every fact about a rival is from its own pages, read on `CHECKED` and linked (`nofollow`); where their pages don't say, the cell says so instead of "No"; each page says when the rival is the better choice. Re-check facts and the date before changing a price or claim. Our column's free-scan wording comes from `freeScanAsks()` / `freeScanWho()` in `engine.ts`, so it follows `SCAN_FREE_ASSISTANTS` and `SCAN_MAX_QUESTIONS`. |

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
| `NEXT_PUBLIC_SITE_URL` | Optional. Overrides the pinned canonical in `src/lib/canonical.ts` (currently the `-tsrf` Vercel host). **Set it when a custom domain is added**, and only once the domain itself opens the site: the old `-tsrf` host then sends every request, path and query kept, to the same page on the domain (`src/proxy.ts`, a permanent 308), so the links it earned count for the domain. Baked in at build, so redeploy after setting. On the move to Hostinger, set it there and on the `-tsrf` Vercel project, so the old host redirects to the domain. |
| `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION` | Optional. The ownership codes Google Search Console and Bing Webmaster Tools give for the HTML-tag method (the `content` value only). Written into every page's head by the root layout; public, not secrets. Redeploy after setting. With a custom domain, Search Console's DNS method (a TXT record at the registrar) needs no code at all. |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | **Set these.** Switches on email: visitors get their report in their inbox, and every lead (report unlocks, scan requests, contact, newsletter) is emailed to the owner with Reply-To set to the visitor. The password is a Google **app password** (myaccount.google.com/apppasswords, needs 2-Step Verification) — not the account password; spaces are fine. `/api/health` → `email.working` confirms the login. |
| `LEADS_TO` | Optional. Where lead emails go; defaults to the sending address. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Optional alternative to Gmail — any SMTP provider (Resend, Postmark, Brevo, SES…). Port 465 uses TLS, anything else STARTTLS. |
| `SCAN_FREE_ASSISTANTS` | Which assistants the **free** scan asks. Default `gemini` — the only one with a free API tier — so a free scan costs nothing; ChatGPT, Claude and Grok show as "In full audit" and are asked only by the paid audit, which the customer's $199 covers. `gemini,chatgpt,claude,grok` restores all four (and their cost). |
| `SCAN_REASONING` | Which model does the scan's own thinking (profiling the business, reading the answers). Default Gemini (free tier; Flash-Lite first for its larger free quota). `claude` switches to Claude Haiku. Without either, it falls back to generic questions and name-matching. |
| `SCAN_CLAUDE_MODEL` | Optional. Model used for the Claude leg of scans and audits; default `claude-sonnet-5-5` (Opus was most of a scan's cost). |
| `TOOLS_DAILY_LIMIT` | Free-tool runs per day per instance (each fetches a few pages of someone's site). Default 2000. |
| `SCAN_PER_IP_DAILY` | Fresh (uncached) scans per visitor IP per day per instance. Default 8. |
| `TRUTH_DAILY_LIMIT` | Free-scan fact-checks per day per instance (two free Gemini calls each). Default 150; over it the panel just doesn't appear. |
| `REPORT_SIGNING_SECRET` | Optional. Key for report signatures; defaults to a hash of an assistant API key already set, so it needs no configuration. |
| `MAIL_DAILY_LIMIT`, `SCAN_DEFERRED_DAILY_LIMIT` | Abuse/cost caps. Defaults 300 mails/day/instance (Gmail allows ~500) and 25 background scans/day for visitors who asked to be emailed once the daily scan budget was spent. |
| `LEADS_WEBHOOK_URL` | Optional extra copy of every lead. Where `/api/leads` forwards submissions. Paste a Slack or Discord incoming-webhook URL as-is — the body is shaped per service (`src/lib/leads.ts`); anything else (Zapier, Make, n8n, a CRM) gets `text`, `content` and the structured lead. With neither mail, the store nor a webhook, leads exist only as `TOWNTALK_LEAD` lines in runtime logs, which Vercel Hobby keeps for one hour. |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | **Set these** (Vercel → Storage → Create → Upstash for Redis, free; connecting it adds them). The permanent copy of every lead and order, and cross-instance dedupe of owner alerts. `UPSTASH_REDIS_REST_URL` / `_TOKEN` work too: a database made in the Upstash console itself (Create Database, region US East, free) hands out those, and they are the way on Hostinger. `/api/health` → `store`. |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Optional, off by default. Switch on card checkout for the audit (`src/lib/stripe.ts`). The webhook endpoint in Stripe is `<site>/api/stripe/webhook`, events `checkout.session.completed` and `checkout.session.async_payment_succeeded`. Read per request: `/order` changes without a rebuild. Needs a Stripe account for a business in a supported country, and `legal.ts` updated first. |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Visitor stats (Umami Cloud, free Hobby plan: Settings → Websites → Add website → Website ID). Baked in at build, so redeploy after setting. Unset = no script loads. The privacy page mentions Umami only when it is set. |
| `ANTHROPIC_API_KEY` | Powers the real scan (profiling, answer analysis, Claude as an assistant). Unset = profiling falls back to generic questions. |
| `OPENAI_API_KEY`, `GOOGLE_AI_API_KEY`, `XAI_API_KEY` | One per assistant. Each missing key makes that assistant report `unavailable` — never a fabricated result. |
| `OPENAI_MODEL`, `XAI_MODEL` | Optional overrides, tried first. Otherwise ChatGPT tries `gpt-4.1-mini` → `gpt-4o-mini` → `gpt-4.1` → `gpt-4o`, and Grok `grok-4-fast-non-reasoning` → `grok-3-mini` → `grok-3` → `grok-4`, each inside one 26s budget; if every name is retired the account's own `/models` list is used. **Never put a slow reasoning model first** — `grok-4` first in line was why Grok never answered. When an assistant shows "No response", open `/api/health?check=assistants`: it sends each one real question and says why it failed (no credit, rejected key, retired models, timeout). |
| `GOOGLE_AI_MODEL` | Optional override. The provider otherwise tries `gemini-flash-latest` then `gemini-flash-lite-latest`; **never pin a dated model here** — Google retires them and a retired model answers a valid key with 404, which reads as a broken key. |
| `SCAN_MAX_QUESTIONS`, `SCAN_DAILY_LIMIT`, `SCAN_CACHE_TTL_MS` | Cost controls. Defaults 3 / 100 / 24h. |
| `MONITOR_CRON_SECRET` | **Needed for Monitor reports to go out.** 16+ random characters, set where the site is hosted **and** as a GitHub Actions secret, with the Actions variable `MONITOR_SITE_URL` (the site's address). The `Monitor clock` workflow then calls `/api/monitor/cron` hourly. `/api/health` → `monitor` says whether the clock is ticking. |
| `MONITOR_PER_RUN` | Optional. Monitor reports run per clock call, default 1 (one audit is forty assistant calls; Gemini's free tier counts per minute). Hourly calls make 24 a day. |

### The scan has a time budget, not just a cost budget

`/api/scan` must return inside one serverless invocation — 60s on Vercel
Hobby (Hostinger cuts every request at 120s), and an overrun is killed with no error the visitor can read. Measured
end-to-end: ~19-25s. The budget is kept by three things, and breaking any one
of them brings the timeouts back:

- **Profiling is one Haiku call with web search**, not Opus-then-Haiku. The
  two-call version cost 13s of the budget before any assistant was asked.
- **Every assistant is asked in parallel** (`pooled(jobs, min(len, 24))`).
  At the old concurrency of 4, four assistants meant three sequential waves.
- **18s per provider call** (`TIMEOUT_MS`). Gemini has been observed hanging
  the full old 45s ceiling twice in one run, turning a 25s scan into 53s on
  its own. The slowest *successful* call measured is 7s.

## Vercel projects

Until 12 Dec 2026 this repo was connected to four Vercel projects
(`aivisibilitysite`, `-tsrf`, `-su46`, `-uiw4`), so every push published the
same site to four hostnames, each with its own environment variables: exactly
how an API key could look "set" while the site reported it missing. The
three spares were deleted that day; only `-tsrf`, the live site, remains.
Environment variables are still per deployment: check `/api/health` on the
exact hostname you care about (`deployment.host` says which one answered).

`src/proxy.ts` serves `X-Robots-Tag: noindex` on every Vercel preview build
and on any host in `COPY_HOST_SUFFIXES` (`*.vercel.app`, and Hostinger's
temporary `*.hostingersite.com`) that is not the canonical one. It never
touches a custom domain, so a mistake here cannot drop the real site. Once
`NEXT_PUBLIC_SITE_URL` names a custom domain, the old `-tsrf` host is
redirected instead.

## Hosting on Hostinger (from Dec 2026)

The owner chose on 12 Dec 2026 to move the site off Vercel: Vercel's Hobby
plan is for personal, non-commercial use only (its terms, section 4), Pro is
$20 a month, and Hostinger's web hosting runs Next.js with its server parts
(SSR, API routes, `after()`) for a few dollars a month, with the domain and a
mailbox. Vercel stays live until the Hostinger copy has passed every check.

- **Set-up** (Hostinger dashboard → Websites → Create site → Web App): import
  this repo from GitHub, branch `main`, framework preset Next.js, build Node
  22.x, `npm run build`, auto-deployment on, so every push to `main`
  redeploys, as on Vercel. Server location: USA, where the customers are.
- **Environment variables** in the web app's settings: the four assistant
  keys, `GMAIL_USER` + `GMAIL_APP_PASSWORD` (or `SMTP_*` with the plan's own
  mailbox), `UPSTASH_REDIS_REST_URL` + `_TOKEN`, and, once the domain opens the
  site, `NEXT_PUBLIC_SITE_URL=https://towntalkai.com`. Server values apply
  after a restart; `NEXT_PUBLIC_*` values are baked in, so redeploy.
- **Limits** (Hostinger's Node.js limits page): every request is cut at 120s.
  Single has 1 CPU, 1 GB of memory and 40 processes or threads (one Next.js
  app uses about 10-11); Premium has 2 GB, Business 3 GB. Measured locally on
  12 Dec 2026 during the full e2e (a PDF and a share picture drawn on
  request): the server peaked at ~290 MB, ~360 MB with npm's wrapper. npm
  can't be run over SSH there; builds run under their own, larger limits.
- **Check the first deploy** on its temporary address (noindexed by the
  proxy): `/api/health` shows `deployment.platform` "node", every key under
  `present`, and `diagnostics.visitorIp.seen` true. The per-visitor limits
  count by the first `x-forwarded-for` address; send a request carrying a
  made-up one, and if `hops` goes up, Hostinger's proxy appends rather than
  replaces, so count by the last address instead. Then the e2e against it
  (`E2E_BASE=…`), a real scan, an order and both emails.
- **Switching**: connect towntalkai.com to the web app, set
  `NEXT_PUBLIC_SITE_URL` there and on the `-tsrf` Vercel project (the old host
  then 308s every path to the domain), redeploy both, then Search Console and
  Bing by DNS record. Retire `-tsrf`, `vercel.json` and
  `scripts/vercel-ignore.sh` once nothing links to the old host.

## Monitor (the monthly plan)

Built 18 Dec 2026. Needs the store (Upstash): each plan is a record
`towntalk:monitor:<id>`, listed in `towntalk:monitor:ids`.

1. **Sign-up** on `/monitor` → `/api/monitor`: plan saved as `pending`, the
   owner emailed the sign-up with "First payment is in: start Monitor", the
   customer told a payment link is coming. Nothing is charged.
2. **Each payment buys one monthly report (a credit).** The owner's link
   (`/api/monitor/admin`, GET confirms, POST acts, a payment counts once)
   adds the credit; the first one starts the plan and runs its first report
   at once. That report's questions are saved, so every later month asks the
   same ten.
3. **The clock**, `/api/monitor/cron` (secret in `MONITOR_CRON_SECRET`), runs
   hourly from GitHub Actions (`.github/workflows/monitor.yml`; Hostinger's
   cron jobs or cron-job.org work too, nothing is Vercel-only). Each call:
   pauses plans unpaid 10 days past their date (owner and customer told),
   emails the owner 5 days before a report to send the payment request (with
   a "Payment is in" link), and runs the most overdue paid report. A failed
   run keeps its credit, tells the owner once, and is retried next hour.
4. **The report** is the audit (all four assistants, ~$0.60) with a monthly
   frame: an alert when a competitor named in more answers than you wasn't
   last month, "since last month", month-by-month bars, the PDF, and the
   plan page link. Next date: the same day next month.
5. **Cancel**: the customer's plan page, or the owner's cancel link.

## Re-recording the product tour

`public/media/tour.{mp4,webm}` is Chromium driving the real interface. The
scan result and the fact-check in it are an example served to the browser (a
made-up local plumber, Harlow Creek Plumbing, on a reserved `.example` domain,
with made-up rivals), and the tour badge says "Real interface, example result" — so
it can be refreshed after any visual change without a live scan, and without
presenting an invented number as a measurement of a real business. The video
**opens on the finished result** (the recording is rotated, cross-faded where
it wraps), so the poster already shows what a visitor gets. Steps and the exact
ffmpeg commands are at the top of `scripts/record-tour.mjs`. Keep it under
~1.5MB and keep the poster as the video's own first frame.

## Before shipping

1. `npx eslint src` clean
2. `npx next build` succeeds
3. `npx tsc --noEmit` clean (after the build)
3b. `npm run test:scan` and `npm run test:e2e` both pass (start the server with
   `REPORT_SIGNING_SECRET=selftest-share-key` so the self-test's shared-result
   link opens; the e2e serves the free tools real results from the self-test's
   simulated website; to test mail, point
   `SMTP_HOST`/`SMTP_PORT` at a local catcher such as the `smtp-server` npm
   package with STARTTLS disabled and insecure auth allowed) — it covers the fold and scoring on the live
   path, which no amount of clicking around a keyless deployment will reach
4. Check desktop **and** 390px mobile — no horizontal overflow
5. Contrast audit: every text node ≥ 4.5:1 (≥ 3:1 for large), excluding
   `aria-hidden` decoration
6. Reduced-motion run reports zero running animations, and the hero's live
   panel is frozen on a finished answer rather than typing
7. Decorative SVGs carry `aria-hidden="true"`; the ones that carry meaning
   (SolutionsDiagram, the tour video) carry `role="img"` and a real label
8. Push to `main`; it deploys automatically (Vercel today, Hostinger once the move is done)

**Driving the site with Playwright in this sandbox:** use `localhost`, not
`127.0.0.1` — Next dev 403s the latter as a cross-origin dev resource, which
kills every JS chunk, so the page renders but never hydrates and the QA looks
deceptively fine. Also clear `HTTP(S)_PROXY` from the script's env.

## Known placeholders — replace before selling against them

- **The audit is paid by Payoneer payment request, sent by hand.** A customer
  orders on `/order`; the owner is emailed the order and a run link, sends the
  payment request, and runs the audit once paid. Nothing is automatic, and
  nothing reaches the owner while email is off. Done-for-you and agency work
  stay on the site, agreed on a call and billed the same way. Paddle rejected
  the account for those services, so it was removed; Stripe needs a company
  in a supported country (the owner's own, never a client's account).
- **Monitor ($39/mo) is paid by hand, month by month**, like the audit: the
  owner sends each Payoneer request and presses "Payment is in". Nothing
  renews by itself; a card subscription (Stripe) would call `applyPayment`
  from its webhook instead.
- **Perplexity and Copilot were removed** from `PROVIDERS` at the owner's
  request — Perplexity had no key, Copilot has no public API at all. The site
  claims four assistants everywhere; keep `content.ts`, `llms.txt`, JSON-LD
  and `site.ts` in step if that changes. Perplexity was It is still a major answer engine, and the adapter is a
  a four-line `openAiCompatible()` entry — add it back when a key exists.
  `PerplexityBot` stays allowed in robots.txt either way: being crawled by it
  matters whether or not we measure it.
- **The company page has no photograph.** `AnswerMosaic` stands in deliberately
  rather than borrowing stock imagery of people who do not work here. Swap it
  for a real team photo the day there is one.
- **No testimonials yet.** The invented ones were removed; `Methodology`
  earns trust by showing the method instead. The reviews section
  (`lib/testimonials.ts`) stays hidden until a real customer's review is
  pasted in from the review email. Never add quotes, names or stars nobody
  gave, and never leave out the bad ones.
- **The scan never invents a number.** `src/lib/scan/demo.ts` used to return a
  seeded random score and made-up competitor names; it is deleted and
  `ScanReport.mode` is now only `"live"`. With no providers connected a scan
  returns a `queued` state and asks for an email. Do not reintroduce a demo
  mode: the one number this product sells is the one it must never fake.
- An assistant it could not reach is `unavailable`, not zero, and a scan that
  reached none errors rather than reporting 0/100.

## Cost model (owner's rule: never pay for something given away free)

The free scan runs entirely on Google's free Gemini tier — asking, profiling
and analysis — so it costs nothing. Free-tier quotas are per Google project
and per model: when `gemini-flash` runs out (it did during testing, at a few
hundred requests a day) calls fall over to `gemini-flash-lite`, and an
exhausted model is skipped for 10 minutes. The paid audit asks all four
assistants; OpenAI and xAI need prepaid credit for that (about $0.60 per
audit across all four), which the owner tops up from audit revenue. The
audit's extras (fact-check comparison, fix kit, reading source pages) run on
the free Gemini tier or cost nothing; Claude Haiku is only their fallback.

## Open items (as of 2026-12-12)

State: `main` deploys to `aivisibilitysite-tsrf` (the live site). It carries
the audit upgrade (citation gap, fact-check, fix kit, 30-day re-check,
`/sample-audit`), the "bright and friendly" redesign, the SEO foundations and,
since 12 Dec 2026, the TownTalk AI name. The owner is buying a Hostinger plan
with towntalkai.com (the move is under "Hosting on Hostinger"); until the
domain opens the site, the canonical stays on the `-tsrf` host (see
`NEXT_PUBLIC_SITE_URL`), and no directory listing or Search Console property
should be made for the old host.
All four assistant keys are set, but ChatGPT's OpenAI account has no credit
and Grok's xAI key is rejected (`/api/health?check=assistants` says so), so a
paid audit currently measures Gemini and Claude only. Gemini's free search
grounding quota is used up on the owner's Google project, so the free scan's
"where the answers came from" row stays hidden until it resets. **Email is
off** (`GMAIL_USER` / `GMAIL_APP_PASSWORD` unset), so until it and the store
are switched on every lead exists only as a `TOWNTALK_LEAD` log line (kept one
hour on Hobby), paid audits cannot be delivered and scan alerts go nowhere.
When Gemini's free quota runs out the free scan now asks for an email
instead of failing, and the owner gets an alert and a re-run link. There is
no card checkout: Stripe is not an option from Pakistan and Paddle refused
the account, so the audit is ordered on `/order` and paid by Payoneer link.

The three spare Vercel projects were deleted on 12 Dec 2026; only `-tsrf`,
the live site, remains until the move.

Waiting on the owner:
1. Gmail app password → the two variables above, where the site is hosted →
   redeploy → `/api/health` shows `email.working: true`.
2. A Payoneer account that can send payment requests (card and bank
   transfer), ready before the first order; `/api/health` → `orders` shows
   whether orders reach the inbox.
3. OpenAI credit and a new xAI key, for the audit's ChatGPT and Grok results
   (can wait until the first sale).
4. An Upstash Redis database (he made the Upstash account on 12 Dec): its
   `UPSTASH_REDIS_REST_URL` / `_TOKEN` where the site is hosted, and an Umami
   Cloud website ID as
   `NEXT_PUBLIC_UMAMI_WEBSITE_ID`; redeploy; `/api/health` → `store` and
   `analytics`.
5. A Hostinger web hosting plan with towntalkai.com as its free domain, then
   the set-up under "Hosting on Hostinger" (he pastes the keys),
   `NEXT_PUBLIC_SITE_URL`, and Search Console and Bing Webmaster Tools by DNS
   record, each with the sitemap submitted.
6. A postal address for `LEGAL_ADDRESS` in `src/lib/legal.ts`, and a
   calendar link and a photo for a founder card.

For the next session (needs a cloud environment with **Full** network access —
the previous one could not reach `vercel.app`, OpenAI, xAI or any competitor
site, so everything was tested locally with Gemini only):
1. Test production: `E2E_BASE=https://aivisibilitysite-tsrf.vercel.app npm run test:e2e`
   (form steps are skipped on a live site unless `E2E_SEND_LEADS=1`).
2. Competitor teardown, with real page visits: HubSpot AI Search Grader (free,
   the direct alternative to our free scan), Otterly.AI, Peec AI, Profound,
   Semrush AI Visibility Toolkit, Ahrefs Brand Radar, Rankscale. Compare the
   free-tool flow, report depth, pricing pages, messaging and trust signals,
   then turn the findings into specific changes here.
3. Once email works, run a real scan on production with the owner's address
   and confirm the report email arrives; then place one order on `/order` and
   confirm the owner's order email (with its run link) and the customer's
   "payment link on its way" email arrive.
4. Optional: re-record the tour from production with a real scan, after which
   the badge can say "real result".
