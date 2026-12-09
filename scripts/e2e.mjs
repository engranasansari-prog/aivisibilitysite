/**
 * End-to-end test of every user-facing feature, driven through a real browser.
 *
 *   npm run build && npm start          # in one terminal
 *   npm run test:e2e                    # in another
 *
 *   E2E_BASE=https://aivisibilitysite-tsrf.vercel.app npm run test:e2e
 *                                       # against the live site
 *
 * Covers the scan (live when keys are configured), the report gate, every
 * interactive component, every nav and footer link, every form, the pricing
 * offers, the post-payment order page, article navigation, redirects, the
 * machine-readable routes, the 404 page and the mobile menu. Exits non-zero
 * if anything fails.
 *
 * Against a deployed site the steps that submit a form are skipped unless
 * E2E_SEND_LEADS=1: each one is a real lead, and once mail is on it lands in
 * the owner's inbox (the order step would also email an @example.com address).
 * Scans still run there, and each fresh one is a few cents of API spend.
 */
import { existsSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE_URL = process.env.E2E_BASE ?? "http://localhost:3000";
const LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(BASE_URL);
const SEND_LEADS = LOCAL || process.env.E2E_SEND_LEADS === "1";
// A remote run goes out through the session's HTTPS proxy, if there is one.
const REMOTE_PROXY = LOCAL ? null : (process.env.HTTPS_PROXY ?? process.env.https_proxy ?? null);

// A local test run must reach localhost directly, not via a corporate proxy.
for (const k of ["HTTP_PROXY", "HTTPS_PROXY", "http_proxy", "https_proxy", "ALL_PROXY", "all_proxy"]) {
  delete process.env[k];
}
process.env.NO_PROXY = "*";

// Uses the project's Playwright if it has one, else a globally installed copy.
async function loadChromium() {
  try {
    return (await import("playwright")).chromium;
  } catch {
    return createRequire("/opt/node22/lib/node_modules/")("playwright").chromium;
  }
}
const chromium = await loadChromium();
const BASE = BASE_URL;
const OUT = process.env.E2E_OUT ?? join(tmpdir(), "seenvia-e2e");

const results = [];
const ok = (name, detail = "") => results.push({ pass: true, name, detail });
const bad = (name, detail = "") => results.push({ pass: false, name, detail });
async function step(name, fn) {
  try { const d = await fn(); ok(name, d ?? ""); }
  catch (e) { bad(name, String(e.message || e).split("\n")[0].slice(0, 160)); }
}
/** A step that submits a real lead: skipped against a deployed site by default. */
async function leadStep(name, fn) {
  if (!SEND_LEADS) return ok(name, "skipped on a live site (set E2E_SEND_LEADS=1 to include)");
  return step(name, fn);
}

{
  mkdirSync(OUT, { recursive: true });
  const exe = ["/opt/pw-browsers/chromium"].find((x) => existsSync(x));
  const b = await chromium.launch({
    ...(exe ? { executablePath: exe } : {}),
    ...(REMOTE_PROXY ? { proxy: { server: REMOTE_PROXY } } : {}),
    args: ["--no-sandbox", ...(REMOTE_PROXY ? [] : ["--no-proxy-server"])],
  });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const consoleErrors = [];
  p.on("console", (m) => { if (m.type() === "error") consoleErrors.push(`${p.url().replace(BASE, "")}: ${m.text().slice(0, 140)}`); });
  p.on("pageerror", (e) => consoleErrors.push(`${p.url().replace(BASE, "")}: PAGEERROR ${String(e).slice(0, 140)}`));
  const failedReqs = [];
  p.on("response", (r) => { if (r.status() >= 400 && r.url().startsWith(BASE)) failedReqs.push(`${r.status()} ${r.url().replace(BASE, "")}`); });

  // ── 1. homepage ───────────────────────────────────────────────────────
  await step("homepage loads", async () => {
    const r = await p.goto(BASE + "/", { waitUntil: "networkidle" });
    if (r.status() !== 200) throw new Error("status " + r.status());
  });
  await step("hero answer stage deals the next assistant", async () => {
    const front = () => p.evaluate(() => document.querySelector(".st-card[data-active] .st-name")?.textContent ?? "");
    const a = await front();
    if (!a) throw new Error("no answer card in front");
    await p.waitForFunction((x) => document.querySelector(".st-card[data-active] .st-name")?.textContent !== x, a, { timeout: 15000 });
    return `${a} -> ${await front()}`;
  });
  await step("hero: the free scan is above the fold", async () => {
    const box = await p.locator("#scan input[aria-label='Your website']").boundingBox();
    const vh = p.viewportSize().height;
    if (!box || box.y + box.height > vh) throw new Error(`input bottom at ${box ? Math.round(box.y + box.height) : "?"}px, viewport ${vh}px`);
    return `input at ${Math.round(box.y)}px of ${vh}px`;
  });
  await step("hero headline marker swept", async () => {
    const t = await p.evaluate(() => getComputedStyle(document.querySelector(".gradient-text"), "::before").transform);
    if (t === "none" || t.includes("matrix(0,")) throw new Error(t);
  });
  await step("trust row says what the free scan really checks", async () => {
    const t = await p.locator(".trust-item").allInnerTexts();
    const h = await (await p.request.get(BASE + "/api/health")).json();
    const n = Number(String(h.connected).split("/")[0]);
    const free = h.freeScan ?? [];
    const want =
      n === 0 || free.length === 0
        ? /Report sent by email/
        : free.length >= 4
          ? /All 4 assistants checked live/
          : new RegExp(`${free.join(" & ")} checked free`);
    if (!t.some((x) => want.test(x))) throw new Error(JSON.stringify(t));
    return t.join(" · ");
  });

  // ── 2. the scan — whichever mode this deployment is actually in ──────
  const health = await (await p.request.get(BASE + "/api/health")).json();
  const live = health.status === "live";
  ok(`deployment mode: ${live ? "live" : "keyless"}`, `${health.connected} assistants connected`);

  if (!live) {
    await step("keyless scan: queues instead of inventing a score", async () => {
      await p.fill('input[aria-label="Your website"]', "basecamp.com");
      await p.locator("#scan form button").first().click();
      await p.waitForSelector(".queued", { timeout: 15000 });
      const t = await p.evaluate(() => document.querySelector("#scan").innerText);
      if (/\/100/.test(t)) throw new Error("a score was shown with no assistants connected");
      // The answer stage steps aside so the scan card gets the full width.
      if (!(await p.locator(".hx[data-scan='on']").count()) || (await p.locator(".st").count())) {
        throw new Error("the hero did not switch to the scan layout");
      }
    });
    await leadStep("keyless scan: email request is accepted", async () => {
      await p.locator('.queued input[type="email"]').fill("e2e-queued@example.com");
      await p.locator(".queued button[type=submit]").click();
      await p.waitForSelector("text=/scan requested/i", { timeout: 10000 });
    });
    await step("keyless scan: reset returns to the form", async () => {
      // The reset button appears once the request is sent; when that step
      // was skipped, a reload is the reset.
      if (SEND_LEADS) await p.locator('.queued button:has-text("Scan another")').click();
      else await p.goto(BASE + "/", { waitUntil: "networkidle" });
      await p.waitForSelector('input[aria-label="Your website"]', { timeout: 5000 });
    });
  }

  if (live) {
  await step("scan: runs end to end", async () => {
    await p.fill('input[aria-label="Your website"]', "basecamp.com");
    const t0 = Date.now();
    await p.locator('#scan button[type="submit"], #scan form button').first().click();
    // Wait inside #scan: the hero's example report also reads "/100".
    await p.locator("#scan").getByText(/\/100/).first().waitFor({ timeout: 70000 });
    return `${((Date.now() - t0) / 1000).toFixed(1)}s`;
  });
  await step("scan: every assistant has a state", async () => {
    const rows = await p.evaluate(() => document.querySelector("#scan").innerText);
    for (const n of ["ChatGPT", "Google Gemini", "Claude", "Grok"]) if (!rows.includes(n)) throw new Error("missing " + n);
    const named = (rows.match(/Cited #\d|Not mentioned|Mentioned|No response|Not checked|In full audit/g) || []);
    if (named.length < 4) throw new Error("only " + named.length + " assistant states shown");
    return named.join(", ");
  });
  await step("scan: no raw markdown in evidence", async () => {
    const t = await p.evaluate(() => document.querySelector("#scan").innerText);
    if (/\*\*|__\w/.test(t)) throw new Error("markdown leaked: " + (t.match(/.{0,30}\*\*.{0,30}/) || [""])[0]);
  });
  await step("scan: no env var names shown", async () => {
    const t = await p.evaluate(() => document.querySelector("#scan").innerText);
    if (/_API_KEY/.test(t)) throw new Error("env var leaked");
  });
  await step("scan: the fact-check appears, or stays out of the way", async () => {
    const shown = await p
      .locator("#scan .truth-summary")
      .first()
      .waitFor({ timeout: 45000 })
      .then(() => true)
      .catch(() => false);
    const t = await p.evaluate(() => document.querySelector("#scan").innerText);
    if (/\*\*/.test(t)) throw new Error("markdown leaked into the fact-check");
    if (!shown && /Checking what/i.test(t)) throw new Error("fact-check stuck loading");
    return shown ? "shown" : "hidden (no result)";
  });
  await p.locator("#scan").screenshot({ path: OUT + "/scan-result.png" });

  await leadStep("scan: report gate unlocks with email", async () => {
    const gate = p.locator('#scan input[type="email"]').first();
    await gate.fill("e2e-test@example.com");
    await p.locator('#scan button:has-text("full report")').first().click();
    await p.waitForSelector("text=/unlocked/i", { timeout: 10000 });
    const t = await p.evaluate(() => document.querySelector("#scan").innerText);
    if (!/What to fix first/i.test(t)) throw new Error("the promised fixes are missing");
    const emailed = /on its way to e2e-test@example\.com/.test(t);
    if (health.email?.working && !emailed) throw new Error("mail is working but the page did not say a copy is coming");
    if (!health.email?.working && emailed) throw new Error("page promised an email the site cannot send");
    return emailed ? "fixes shown, copy emailed" : "fixes shown (mail off — no email promised)";
  });
  await step("scan: run another resets", async () => {
    await p.locator('#scan button:has-text("Run another scan")').click();
    await p.waitForSelector('input[aria-label="Your website"]', { timeout: 5000 });
  });
  }

  await step("scan: invalid domain rejected cleanly", async () => {
    await p.fill('input[aria-label="Your website"]', "not a domain");
    await p.locator('#scan form button').first().click();
    await p.waitForTimeout(1500);
    const t = await p.evaluate(() => document.querySelector("#scan").innerText);
    if (!/valid domain/i.test(t)) throw new Error("no validation message shown");
  });

  // ── 3. homepage interactions ──────────────────────────────────────────
  await step("feature switcher: all tabs render", async () => {
    await p.locator(".switcher").scrollIntoViewIfNeeded();
    const tabs = await p.locator("[role=tab]").all();
    for (const t of tabs) { await t.click(); await p.waitForTimeout(250); }
    return `${tabs.length} tabs`;
  });
  await step("methodology accordion toggles", async () => {
    const btns = await p.locator(".method-btn").all();
    await btns[2].click(); await p.waitForTimeout(300);
    const open = await btns[2].getAttribute("aria-expanded");
    if (open !== "true") throw new Error("did not open");
  });
  await step("tour video plays and pauses", async () => {
    await p.locator(".tour").scrollIntoViewIfNeeded();
    await p.waitForTimeout(2500);
    const playing = await p.evaluate(() => !document.querySelector(".tour-video").paused);
    if (!playing) throw new Error("not playing");
    await p.locator(".tour").hover();
    await p.locator(".tour-toggle").click();
    const paused = await p.evaluate(() => document.querySelector(".tour-video").paused);
    if (!paused) throw new Error("pause did nothing");
  });

  // ── 4. navigation ─────────────────────────────────────────────────────
  for (const label of ["Platform", "Solutions", "Pricing", "Company"]) {
    await step(`nav: ${label}`, async () => {
      await p.goto(BASE + "/", { waitUntil: "domcontentloaded" });
      await p.locator(`.nav-center a:has-text("${label}")`).click();
      await p.waitForLoadState("networkidle");
      return p.url().replace(BASE, "");
    });
  }
  await step("footer: every link resolves", async () => {
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    const hrefs = await p.$$eval("footer a[href^='/']", (as) => [...new Set(as.map((a) => a.getAttribute("href").split("#")[0]))]);
    const broken = [];
    for (const h of hrefs) { const r = await p.request.get(BASE + h); if (r.status() >= 400) broken.push(`${h}=${r.status()}`); }
    if (broken.length) throw new Error(broken.join(", "));
    return `${hrefs.length} links`;
  });

  // ── 5. pricing ────────────────────────────────────────────────────────
  await step("pricing: four offers, each with a working button", async () => {
    await p.goto(BASE + "/pricing", { waitUntil: "networkidle" });
    const names = await p.locator(".offer-name").allInnerTexts();
    for (const n of ["Free scan", "AI Visibility Audit", "Done-for-you", "Agencies"]) {
      if (!names.some((x) => x.includes(n))) throw new Error("missing offer " + n);
    }
    const hrefs = await p.locator(".offer-card a.btn").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    if (hrefs.length !== 4 || hrefs.some((h) => !h)) throw new Error("offer buttons: " + JSON.stringify(hrefs));
    const text = await p.locator("main").innerText();
    // "14-day" alone used to mean the old SaaS trial; a 14-day money-back
    // guarantee is a real promise now, so only a trial or sign-in fails.
    if (/free trial|sign in|\b\d+-day (free )?trial/i.test(text)) throw new Error("pricing still promises a trial or sign-in");
    if (!/money-back guarantee/i.test(text)) throw new Error("pricing lost the money-back guarantee");
    return hrefs.join(" · ");
  });
  await step("pricing: the audit card links to the sample audit", async () => {
    const href = await p.locator("#audit a.offer-sample").getAttribute("href");
    if (href !== "/sample-audit") throw new Error("sample link: " + href);
  });
  await step("sample audit: every section, real files, working copy", async () => {
    await p.goto(BASE + "/sample-audit", { waitUntil: "networkidle" });
    for (const id of ["assistants", "questions", "voice", "sources", "facts", "plan", "kit", "recheck"]) {
      if (!(await p.locator("#" + id).count())) throw new Error("missing section #" + id);
    }
    const text = await p.locator("main").innerText();
    if (!/made up/i.test(text)) throw new Error("the sample doesn't say it is made up");
    const [llms, ld] = await p.locator("#kit pre").allInnerTexts();
    if (!llms.startsWith("# Northwind Coffee Roasters")) throw new Error("llms.txt: " + llms.slice(0, 40));
    const json = JSON.parse(ld.replace(/^<script[^>]*>/, "").replace(/<\/script>\s*$/, ""));
    if (json["@graph"]?.[1]?.["@type"] !== "FAQPage") throw new Error("JSON-LD has no FAQPage");
    await p.context().grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(BASE).origin }).catch(() => {});
    await p.locator("#kit .aud-copy").first().click();
    await p.waitForSelector("#kit .aud-copy.is-done", { timeout: 3000 });
    const cta = await p.locator(".aud-hero-ctas a").first().getAttribute("href");
    return `8 sections · JSON-LD parses · buy → ${cta}`;
  });
  await step("pricing: audit button pre-fills the request", async () => {
    await p.goto(BASE + "/pricing", { waitUntil: "networkidle" });
    const href = await p.locator("#audit a.btn").getAttribute("href");
    if (/^https:\/\/(buy|checkout)\.stripe\.com\//.test(href)) return "Stripe link: " + href;
    await p.locator("#audit a.btn").click();
    await p.waitForURL("**/contact?plan=audit", { timeout: 8000 });
    await p.waitForFunction(() => /AI Visibility Audit/.test(document.querySelector("#cf-message")?.value ?? ""), null, { timeout: 4000 });
    return "contact form pre-filled";
  });
  await leadStep("pricing: Monitor waitlist accepts an email", async () => {
    await p.goto(BASE + "/pricing", { waitUntil: "networkidle" });
    await p.locator('input[aria-label="Email for the Monitor waitlist"]').fill("e2e-waitlist@example.com");
    await p.locator('button:has-text("Join the waitlist")').click();
    await p.waitForSelector("text=/on the list/i", { timeout: 8000 });
  });
  await step("pricing: FAQ expands", async () => {
    if (!p.url().includes("/pricing")) await p.goto(BASE + "/pricing", { waitUntil: "networkidle" });
    const q = p.locator("details summary, [aria-expanded]").filter({ hasText: /\?/ }).first();
    await q.click(); await p.waitForTimeout(300);
  });

  // ── 5b. after payment ────────────────────────────────────────────────
  await leadStep("thanks: order form takes the website and competitors", async () => {
    await p.goto(BASE + "/thanks?offer=audit", { waitUntil: "networkidle" });
    await p.locator("#of-email").fill("e2e-order@example.com");
    await p.locator("#of-domain").fill("example.com");
    await p.locator("#of-competitors").fill("Rival One, Rival Two");
    await p.locator('button:has-text("Start my audit")').click();
    await p.waitForSelector("text=/all set/i", { timeout: 8000 });
  });
  await step("audit link: a forged token is refused", async () => {
    const r = await p.request.get(BASE + "/api/audit?t=forged.token");
    if (r.status() !== 410) throw new Error("status " + r.status());
    const post = await p.request.post(BASE + "/api/audit", { form: { t: "forged.token" } });
    if (post.status() !== 410) throw new Error("POST status " + post.status());
  });

  // ── 6. forms ──────────────────────────────────────────────────────────
  await leadStep("contact form submits", async () => {
    await p.goto(BASE + "/contact", { waitUntil: "networkidle" });
    const form = p.locator("main form").first();
    const inputs = form.locator("input:not([type=hidden]):not([tabindex='-1']), textarea");
    const n = await inputs.count();
    for (let i = 0; i < n; i++) {
      const el = inputs.nth(i);
      const type = await el.getAttribute("type");
      const name = (await el.getAttribute("name")) || "";
      if (name === "website" || (await el.getAttribute("aria-hidden")) === "true") continue;
      if (type === "email") await el.fill("e2e@example.com");
      else if ((await el.evaluate((x) => x.tagName)) === "TEXTAREA") await el.fill("End-to-end test of the contact form.");
      else await el.fill("E2E Test");
    }
    await form.locator("button[type=submit]").click();
    await p.waitForSelector("text=/thank|received|we.ll be in touch|got it|on its way|reply/i", { timeout: 10000 });
  });
  await leadStep("newsletter form submits", async () => {
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    await p.locator("footer input[type=email]").fill("e2e-news@example.com");
    await p.locator("footer button:has-text('Subscribe')").click();
    await p.waitForSelector("text=/on the list|welcome/i", { timeout: 10000 });
  });

  // ── 7. content ────────────────────────────────────────────────────────
  await step("article: TOC jumps to section", async () => {
    await p.goto(BASE + "/resources/aeo-vs-seo", { waitUntil: "networkidle" });
    const link = p.locator(".toc-link").nth(2);
    const target = (await link.getAttribute("href")).slice(1);
    await link.click(); await p.waitForTimeout(900);
    const top = await p.evaluate((id) => document.getElementById(id).getBoundingClientRect().top, target);
    if (top < -5 || top > 400) throw new Error(`section at ${Math.round(top)}px`);
  });
  await step("solutions: anchors land on cards", async () => {
    await p.goto(BASE + "/solutions#agencies", { waitUntil: "networkidle" });
    await p.waitForTimeout(600);
    const top = await p.evaluate(() => document.getElementById("agencies")?.getBoundingClientRect().top ?? -999);
    if (top < -5 || top > 500) throw new Error(`card at ${Math.round(top)}px`);
  });

  // ── 8. machine-readable + edge routes ─────────────────────────────────
  for (const [path, want] of [["/sitemap.xml", 200], ["/robots.txt", 200], ["/llms.txt", 200], ["/opengraph-image", 200], ["/api/health", 200], ["/icon.svg", 200], ["/sample-audit/email", 200], ["/this-does-not-exist", 404]]) {
    await step(`GET ${path} -> ${want}`, async () => {
      const r = await p.request.get(BASE + path);
      if (r.status() !== want) throw new Error(`got ${r.status()}`);
    });
  }
  for (const [from, to] of [["/how-it-works", "/platform"], ["/press", "/company"], ["/resources/geo-vs-seo", "/resources/aeo-vs-seo"], ["/resources/ai-visibility-guide", "/resources/how-to-get-cited-by-ai-assistants"]]) {
    await step(`redirect ${from}`, async () => {
      const r = await p.request.get(BASE + from, { maxRedirects: 0 });
      const loc = r.headers()["location"] || "";
      if (![301, 307, 308].includes(r.status()) || !loc.endsWith(to)) throw new Error(`${r.status()} -> ${loc}`);
    });
  }
  await step("404 page is branded", async () => {
    await p.goto(BASE + "/nope-nope", { waitUntil: "networkidle" });
    const t = await p.evaluate(() => document.body.innerText);
    if (!/seenvia/i.test(t)) throw new Error("unbranded 404");
  });

  // ── 8b. floating scroll controls ──────────────────────────────────────
  await step("scroll buttons: only 'down' at the top of the page", async () => {
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    const up = await p.locator('.scroll-nav button[aria-label="Back to top"]').isVisible();
    const down = await p.locator('.scroll-nav button[aria-label^="Scroll down"]').isVisible();
    if (up || !down) throw new Error(`up=${up} down=${down}`);
  });
  await step("scroll buttons: 'down' moves to the next section", async () => {
    await p.locator('.scroll-nav button[aria-label^="Scroll down"]').click();
    await p.waitForFunction(() => window.scrollY > 200, null, { timeout: 4000 });
    return `scrolled to ${await p.evaluate(() => Math.round(window.scrollY))}px`;
  });
  await step("scroll buttons: 'up' returns to the top", async () => {
    await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await p.waitForSelector('.scroll-nav button[aria-label="Back to top"][data-show="true"]', { timeout: 4000 });
    // Read the state, not the paint: the button fades out over 250ms.
    await p
      .waitForSelector('.scroll-nav button[aria-label^="Scroll down"][data-show="false"]', { timeout: 4000 })
      .catch(() => {
        throw new Error("'down' still offered at the bottom of the page");
      });
    await p.locator('.scroll-nav button[aria-label="Back to top"]').click();
    await p.waitForFunction(() => window.scrollY < 5, null, { timeout: 6000 });
  });

  // ── 9. mobile ─────────────────────────────────────────────────────────
  const m = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mp = await m.newPage();
  mp.on("pageerror", (e) => consoleErrors.push(`[mobile] PAGEERROR ${String(e).slice(0, 140)}`));
  await step("mobile: menu opens, navigates, closes", async () => {
    await mp.goto(BASE + "/", { waitUntil: "networkidle" });
    await mp.locator(".nav-burger").tap();
    await mp.waitForSelector(".nav-menu.open", { timeout: 3000 });
    await mp.locator('.nav-menu a:has-text("Pricing")').tap();
    await mp.waitForURL("**/pricing", { timeout: 8000 });
    const stillOpen = await mp.locator(".nav-menu.open").count();
    if (stillOpen) throw new Error("menu stayed open after navigating");
  });
  await step("mobile: the free scan is above the fold", async () => {
    await mp.goto(BASE + "/", { waitUntil: "networkidle" });
    const box = await mp.locator("#scan input[aria-label='Your website']").boundingBox();
    const vh = mp.viewportSize().height;
    if (!box || box.y + box.height > vh) throw new Error(`input bottom at ${box ? Math.round(box.y + box.height) : "?"}px, viewport ${vh}px`);
    return `input at ${Math.round(box.y)}px of ${vh}px`;
  });
  await step("mobile: scan CTA lives in the menu", async () => {
    await mp.locator(".nav-burger").tap();
    const cta = await mp.locator(".nav-menu-cta").isVisible();
    if (!cta) throw new Error("no CTA in mobile menu");
  });
  await step("mobile: no horizontal overflow", async () => {
    const over = [];
    for (const r of ["/", "/platform", "/pricing", "/solutions", "/company", "/resources/aeo-vs-seo"]) {
      await mp.goto(BASE + r, { waitUntil: "networkidle" });
      const w = await mp.evaluate(() => document.documentElement.scrollWidth);
      if (w > 391) over.push(`${r}=${w}px`);
    }
    if (over.length) throw new Error(over.join(", "));
  });

  // ── report ────────────────────────────────────────────────────────────
  const pass = results.filter((r) => r.pass).length;
  for (const r of results) console.log(`${r.pass ? "  ✓" : "  ✗"} ${r.name}${r.detail ? "  — " + r.detail : ""}`);
  console.log(`\n${pass}/${results.length} passed`);
  // A 404 page is *supposed* to log its own 404 — that one is the test.
  const uniqErr = [...new Set(consoleErrors)].filter((x) => !x.startsWith("/nope-nope:"));
  console.log(`console errors: ${uniqErr.length ? "\n    " + uniqErr.slice(0, 12).join("\n    ") : "none"}`);
  const uniqReq = [...new Set(failedReqs)].filter((x) => !x.includes("nope-nope") && !x.includes("this-does-not-exist") && !x.includes("not a domain"));
  console.log(`failed requests: ${uniqReq.length ? "\n    " + uniqReq.slice(0, 12).join("\n    ") : "none"}`);
  await b.close();
  process.exit(pass === results.length ? 0 : 1);
}
