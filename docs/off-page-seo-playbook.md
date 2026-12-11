# Off-page & local SEO playbook

Everything in this file happens **outside the codebase**. The site is now
technically sound; what follows is the work that builds authority, and it has
to be done by a person with access to accounts, email and a phone.

Work top to bottom. Items are ordered by impact per hour, not by how
interesting they are.

---

## 0. Before anything else (15 minutes, highest impact)

| Task | Why it matters | Done |
| --- | --- | --- |
| Set `NEXT_PUBLIC_SITE_URL` in Vercel | Canonicals, sitemap and structured data currently point at a fallback domain | ☐ |
| Set `LEADS_WEBHOOK_URL` in Vercel | Every lead from the scan gate, contact form and newsletter is otherwise written to a log nobody reads | ☐ |
| Add `ANTHROPIC_API_KEY` | Until then the hero scan is labelled "simulated", which undercuts the whole page | ☐ |
| Verify the domain in Google Search Console | You cannot see what is working without it | ☐ |
| Verify in Bing Webmaster Tools | Bing feeds Copilot; most people skip this and shouldn't | ☐ |

---

## 1. Fix the entity before promoting it

Models trust businesses the web agrees about. Disagreement is the single most
common reason an assistant hedges and names a competitor instead.

**Write your canonical facts down once, then never deviate:**

```
Business name:   TownTalk AI
Website:         https://towntalkai.com
Category:        AI visibility software and services
Short desc:      (use the 25-word boilerplate from /press)
Email:           
Phone:           
Address:         
Founded:         2026
```

Keep this block somewhere you can copy from. Every listing you create must use
it **character for character** — "Street" vs "St" genuinely matters. Create no
listing before towntalkai.com opens the site: a listing that points at the
`vercel.app` address has to be found and edited again later.

> The `/press` page on the site is the public version of this. Point people at
> it rather than retyping facts.

---

## 2. Google Business Profile

Only applicable if you serve customers from a location or a defined service
area. If you do, this is the highest-leverage local asset there is.

- ☐ Claim and verify the profile
- ☐ Primary category set precisely; secondary categories added
- ☐ Every service listed explicitly, in customer language
- ☐ Service areas defined if you travel to clients
- ☐ Hours correct, including holidays
- ☐ Description written from the `/press` boilerplate
- ☐ 10+ photos, real ones
- ☐ Products/services with prices where you can publish them
- ☐ Q&A section seeded with the questions you actually get asked
- ☐ Weekly posts for the first month, then monthly

**Then keep it alive.** An abandoned profile signals an abandoned business.

---

## 3. Core citations (do these in one sitting)

Each listing is a place your facts get corroborated. Use the canonical block.

**Universal**
- ☐ Google Business Profile
- ☐ Bing Places
- ☐ Apple Business Connect
- ☐ LinkedIn company page
- ☐ Crunchbase
- ☐ Clutch (agencies/services)
- ☐ Trustpilot or G2, depending on whether you sell service or software

**Software/SaaS specific**
- ☐ G2
- ☐ Capterra / GetApp / Software Advice (one submission covers all three)
- ☐ Product Hunt launch
- ☐ AlternativeTo
- ☐ SaaSHub

**Local specific (if applicable)**
- ☐ Yelp
- ☐ Chamber of Commerce
- ☐ Industry association directories
- ☐ Two or three local business directories for your city

---

## 4. Find out which sources actually get cited

This is the step that makes the rest efficient, and almost nobody does it.

1. Run scans for your category (use the site's own scan).
2. For each question you lose, note **which sources the assistant cited**.
3. Tally them. Three or four domains will keep reappearing.
4. Those domains are your outreach list — getting included there is worth more
   than fifty random directory submissions.

Do this monthly. The list changes.

---

## 5. Earn the comparison content

"Best X for Y" and "alternatives to Z" articles are retrieved constantly for
commercial questions. Being absent from them is structural invisibility.

- ☐ Search the 10 highest-intent questions from your prompt set
- ☐ List every roundup/comparison article that ranks
- ☐ For each: find the author, check whether they accept additions
- ☐ Pitch inclusion with a specific, honest reason you fit a gap in their list
- ☐ Track responses; follow up once after 10 days, then stop

**Pitch template:**

> Subject: Addition for your [article title]?
>
> Hi [name] — your piece on [topic] is the one that keeps coming up when I
> research this, so I'll be brief.
>
> You cover [X] and [Y] well. One gap: readers looking for [specific use case]
> don't have an option in the list. [Your product] fits that specifically
> because [one concrete, checkable reason].
>
> Happy to send a free account or a data point you could cite either way — no
> obligation to include us.
>
> [name]

Keep it short, name a real gap, and make the free thing genuinely free.

---

## 6. Publish things worth citing

Models cite sources that say something specific. Options, roughly in order of
effort:

- **Original data.** Run scans across a category and publish the aggregate —
  "we measured 200 dental practices across 5 assistants; here's what we found".
  This is the single most citable thing you can make, and you already own the
  tooling to produce it.
- **A free tool.** The scan already is one. Make it easy to link to.
- **Definitive explainers.** The nine articles are a start; keep adding.

---

## 7. Reviews

- ☐ Ask every customer at the point they're happiest, not at month-end
- ☐ Ask for specifics: what problem, what changed — descriptive reviews carry
      far more weight than "great service"
- ☐ Reply to every review, including negatives
- ☐ Aim for steady flow, not bursts; recency is a signal

---

## 8. Monthly rhythm

| Week | Do |
| --- | --- |
| 1 | Re-run scans; log mention rate and share of voice per assistant |
| 2 | Work the top 5 lost questions — a page, a fix, a listing |
| 3 | Outreach: 5 pitches from the cited-sources list |
| 4 | Publish one article; refresh GBP; request reviews |

---

## What this playbook will not do

Backlinks cannot be bought safely, authority cannot be rushed, and nobody can
guarantee an assistant names you. What this does is make you the business the
web agrees about — which is the only durable input you control.

Expect four to eight weeks before retrieval-driven engines reflect your work,
and longer for knowledge the models carry from training.
