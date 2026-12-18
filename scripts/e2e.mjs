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
 * offers, the audit order form, the post-payment order page, article
 * navigation, redirects, the machine-readable routes, the 404 page and the
 * mobile menu. Exits non-zero if anything fails.
 *
 * The free tools, the shared-result page and the compare flow are driven with
 * real results from the tools' own code, which the scan self-test produces
 * against its simulated website (this sandbox has no outbound network, and a
 * live website would make the run depend on someone else's server). Locally,
 * start the server with REPORT_SIGNING_SECRET=selftest-share-key so the
 * self-test's share link opens.
 *
 * Against a deployed site the steps that submit a form are skipped unless
 * E2E_SEND_LEADS=1: each one is a real lead, and once mail is on it lands in
 * the owner's inbox (the order step would also email an @example.com address).
 * Scans still run there, and each fresh one is a few cents of API spend.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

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
const OUT = process.env.E2E_OUT ?? join(tmpdir(), "towntalk-e2e");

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
  await step("hero phone: Before and After the fix hold that answer", async () => {
    const shown = () =>
      p.evaluate(() => {
        const op = (s) => getComputedStyle(document.querySelector(s)).opacity;
        return `${op(".hp-before")}/${op(".hp-after")}`;
      });
    if ((await p.locator(".hp[data-mode='play']").count()) !== 1) throw new Error("the phone isn't playing on arrival");
    await p.locator('.hp-switch button:has-text("Before")').click();
    if ((await shown()) !== "1/0") throw new Error(`Before shows ${await shown()} (before/after opacity)`);
    await p.locator('.hp-switch button:has-text("After the fix")').click();
    if ((await shown()) !== "0/1") throw new Error(`After shows ${await shown()} (before/after opacity)`);
    if ((await p.locator('.hp-switch button[aria-pressed="true"]').innerText()) !== "After the fix") throw new Error("the switch doesn't say which is shown");
    return "play → before → after";
  });
  await step("hero: the free scan is above the fold", async () => {
    const box = await p.locator("#scan input[aria-label='Your website']").boundingBox();
    const vh = p.viewportSize().height;
    if (!box || box.y + box.height > vh) throw new Error(`input bottom at ${box ? Math.round(box.y + box.height) : "?"}px, viewport ${vh}px`);
    return `input at ${Math.round(box.y)}px of ${vh}px`;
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
      // The phone steps aside so the scan card gets the full width.
      if (!(await p.locator(".hx[data-scan='on']").count()) || (await p.locator(".hp").count())) {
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
  await step("home: ten links fold into one answer, and it plays again", async () => {
    await p.locator(".oa").scrollIntoViewIfNeeded();
    await p.waitForSelector(".oa-stage.on", { timeout: 5000 });
    await p.locator('.oa button:has-text("Play again")').click();
    await p.waitForSelector(".oa-stage:not(.on)", { timeout: 2000 });
    await p.waitForSelector(".oa-stage.on", { timeout: 4000 });
  });
  await step("home: the FAQ opens and closes", async () => {
    // The first answer starts open; the second starts closed.
    const q = p.locator(".hm-faq .faq-q").nth(1);
    await q.scrollIntoViewIfNeeded();
    await q.click();
    if ((await q.getAttribute("aria-expanded")) !== "true") throw new Error("did not open");
    const panel = p.locator("#" + (await q.getAttribute("aria-controls")));
    if ((await panel.getAttribute("aria-hidden")) !== "false" || !(await panel.innerText()).trim()) throw new Error("the answer isn't shown");
    await q.click();
    if ((await q.getAttribute("aria-expanded")) !== "false") throw new Error("did not close");
  });
  // The methodology and the tour live on "How it works" (/platform).
  await step("methodology accordion toggles", async () => {
    await p.goto(BASE + "/platform", { waitUntil: "networkidle" });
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
  for (const [label, path] of [
    ["How it works", "/platform"],
    ["Who it’s for", "/for"],
    ["Free tools", "/tools"],
    ["Pricing", "/pricing"],
    ["Learn", "/resources"],
  ]) {
    await step(`nav: ${label}`, async () => {
      await p.goto(BASE + "/", { waitUntil: "domcontentloaded" });
      await p.locator(`.nav-center a:has-text("${label}")`).click();
      await p.waitForURL("**" + path, { timeout: 10000 });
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
  // There is no card checkout: the audit button opens the order form, and
  // the owner emails a payment link (lib/order.ts).
  await step("pricing: the audit button opens the order form", async () => {
    await p.goto(BASE + "/pricing", { waitUntil: "networkidle" });
    const href = await p.locator("#audit a.btn").getAttribute("href");
    if (href !== "/order") throw new Error("audit button: " + href);
    await p.locator("#audit a.btn").click();
    await p.waitForURL("**/order", { timeout: 8000 });
    await p.waitForSelector("#co-domain", { timeout: 4000 });
    const text = await p.locator("main").innerText();
    if (!/Payoneer/.test(text) || !/Nothing is charged/i.test(text)) throw new Error("the order page doesn't say how paying works");
    if (/Paddle|Stripe/.test(text)) throw new Error("the order page still names an old payment provider");
    return "order page · says how paying works";
  });

  // ── 5a. ordering the audit ────────────────────────────────────────────
  {
    // Every post the order form makes is caught and checked, then goes
    // through to /api/leads like any order. Locally it comes from an address
    // of its own (a documentation range), so it doesn't use up the per-IP
    // lead allowance the later form steps need; Vercel overwrites the header.
    const posts = [];
    await p.route("**/api/leads", (route) => {
      posts.push(route.request().postDataJSON());
      if (!SEND_LEADS) return route.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true }) });
      return route.continue(LOCAL ? { headers: { ...route.request().headers(), "x-forwarded-for": "203.0.113.9" } } : undefined);
    });
    await step("order: the website from a scan arrives filled in", async () => {
      await p.goto(BASE + "/order?domain=acme-e2e.com", { waitUntil: "networkidle" });
      const v = await p.locator("#co-domain").inputValue();
      if (v !== "acme-e2e.com") throw new Error("website field: " + v);
    });
    await step("order: a bad website or email is caught before anything is sent", async () => {
      await p.locator("#co-domain").fill("not a website");
      await p.locator("#co-email").fill("e2e-buyer@example.com");
      await p.locator('button:has-text("Order the audit")').click();
      await p.waitForSelector('.co-form [role="alert"]', { timeout: 3000 });
      await p.locator("#co-domain").fill("acme-e2e.com");
      await p.locator("#co-email").fill("not-an-email");
      await p.locator('button:has-text("Order the audit")').click();
      await p.waitForFunction(() => /valid email/i.test(document.querySelector('.co-form [role="alert"]')?.textContent ?? ""), null, { timeout: 3000 });
      if (posts.length) throw new Error("sent anyway: " + JSON.stringify(posts));
    });
    await leadStep("order: sends the order and says what happens next", async () => {
      await p.locator("#co-domain").fill("https://www.Acme-E2E.com/");
      await p.locator("#co-email").fill("e2e-buyer@example.com");
      await p.locator("#co-competitors").fill("Rival One, Rival Two");
      await p.locator('button:has-text("Order the audit")').click();
      await p.waitForSelector("text=/Your order is in/i", { timeout: 8000 });
      const text = await p.locator(".co-grid").innerText();
      for (const want of ["acme-e2e.com", "e2e-buyer@example.com", "Payoneer", "within 24 hours of payment"]) {
        if (!text.includes(want)) throw new Error(`the confirmation doesn't mention "${want}"`);
      }
      const o = posts.at(-1);
      const sent = { kind: o?.kind, offer: o?.offer, unpaid: o?.unpaid, company: o?.company, email: o?.email, competitors: o?.competitors };
      const want = { kind: "order", offer: "audit", unpaid: true, company: "acme-e2e.com", email: "e2e-buyer@example.com", competitors: ["Rival One", "Rival Two"] };
      if (JSON.stringify(sent) !== JSON.stringify(want)) throw new Error("order sent: " + JSON.stringify(o));
      return "order posted as unpaid · next steps shown";
    });
    await p.unroute("**/api/leads");
  }
  await step("the old checkout and payment webhook are gone", async () => {
    const statuses = await Promise.all(["/checkout", "/api/paddle"].map(async (u) => (await p.request.get(BASE + u, { maxRedirects: 0 })).status()));
    if (statuses.some((s) => s !== 404)) throw new Error("statuses: " + statuses.join(", "));
    return statuses.join(" · ");
  });
  // ── Monitor, the monthly plan ─────────────────────────────────────────
  await step("pricing: the Monitor button opens its sign-up page", async () => {
    await p.goto(BASE + "/pricing", { waitUntil: "networkidle" });
    const link = p.locator('#monitor a[href="/monitor"]');
    await link.click();
    await p.waitForURL("**/monitor", { timeout: 8000 });
    const text = await p.locator("main").innerText();
    if (!/\$39/.test(text) || !/Payoneer/.test(text)) throw new Error("the Monitor page doesn't say the price or how paying works");
    return "pricing → /monitor";
  });
  {
    // The sign-up is caught and answered here: a real one needs the store
    // (Upstash), which a local run doesn't have.
    const posts = [];
    await p.route("**/api/monitor", (route) => {
      posts.push(route.request().postDataJSON());
      return route.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true }) });
    });
    await step("monitor: a bad website is caught, a good sign-up says what happens next", async () => {
      await p.goto(BASE + "/monitor?domain=acme-e2e.com", { waitUntil: "networkidle" });
      if ((await p.locator("#mo-domain").inputValue()) !== "acme-e2e.com") throw new Error("?domain= didn't fill the website");
      await p.locator("#mo-domain").fill("not a website");
      await p.locator("#mo-email").fill("e2e-monitor@example.com");
      await p.locator('button:has-text("Start Monitor")').click();
      await p.waitForSelector('.co-form [role="alert"]', { timeout: 3000 });
      if (posts.length) throw new Error("sent anyway");
      await p.locator("#mo-domain").fill("https://www.Acme-E2E.com/");
      await p.locator("#mo-competitors").fill("Rival One, Rival Two");
      await p.locator('button:has-text("Start Monitor")').click();
      await p.waitForSelector("text=/You’re signed up/i", { timeout: 8000 });
      const o = posts.at(-1);
      const want = { email: "e2e-monitor@example.com", domain: "acme-e2e.com", competitors: ["Rival One", "Rival Two"], website: "" };
      if (JSON.stringify(o) !== JSON.stringify(want)) throw new Error("sign-up sent: " + JSON.stringify(o));
      return "sign-up posted · next steps shown";
    });
    await p.unroute("**/api/monitor");
  }
  await step("monitor: the clock refuses a call without the secret", async () => {
    const r = await p.request.get(BASE + "/api/monitor/cron");
    if (![401, 503].includes(r.status())) throw new Error("status " + r.status());
    return String(r.status());
  });
  await step("monitor: a made-up plan link explains itself", async () => {
    await p.goto(BASE + "/monitor/not-a-real-token", { waitUntil: "networkidle" });
    await p.waitForSelector("text=/expired, or it is incomplete/i", { timeout: 5000 });
  });
  await step("pricing: FAQ expands", async () => {
    if (!p.url().includes("/pricing")) await p.goto(BASE + "/pricing", { waitUntil: "networkidle" });
    const q = p.locator("details summary, [aria-expanded]").filter({ hasText: /\?/ }).first();
    await q.click(); await p.waitForTimeout(300);
  });
  await step("pricing: the helper asks up to three questions and lands on one offer", async () => {
    await p.goto(BASE + "/pricing", { waitUntil: "networkidle" });
    const pf = p.locator("#plan-finder");
    await p.locator('a[href="#plan-finder"]').click();
    const paths = [
      [["My own business", "Not yet"], /^\/#scan$/],
      [["My own business", "Yes, I’ve looked", "Me, or my web person"], /^\/order/],
      [["My own business", "Yes, I’ve looked", "I’d like you to do it"], /plan=done-for-you$/],
      [["My clients. I run an agency"], /plan=agency$/],
    ];
    for (const [answers, href] of paths) {
      const restart = pf.getByRole("button", { name: "Start over" });
      if (await restart.count()) await restart.click();
      else if (await pf.getByRole("button", { name: "Back" }).count()) await pf.getByRole("button", { name: "Back" }).click();
      for (const a of answers) {
        await pf.getByRole("button", { name: a, exact: true }).click();
        await p.waitForFunction(() => document.activeElement?.className === "pf-q", null, { timeout: 3000 }).catch(() => {
          throw new Error(`focus stayed behind after "${a}"`);
        });
      }
      const got = await pf.locator(".pf-actions a.btn").getAttribute("href");
      if (!href.test(got ?? "")) throw new Error(`${answers.join(" > ")} -> ${got}`);
    }
    return "free scan, audit, done-for-you and agencies each reachable; focus follows every answer";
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
  await step("scan re-run link: a forged token is refused", async () => {
    const r = await p.request.get(BASE + "/api/rescan?t=forged.token");
    if (r.status() !== 410) throw new Error("status " + r.status());
    const post = await p.request.post(BASE + "/api/rescan", { form: { t: "forged.token" } });
    if (post.status() !== 410) throw new Error("POST status " + post.status());
  });
  await step("health says whether orders reach the owner, leads are stored and visits counted", async () => {
    const h = await (await p.request.get(BASE + "/api/health")).json();
    if (typeof h.store?.working !== "boolean" || typeof h.analytics?.on !== "boolean" || h.orders?.page !== "/order" || h.orders.working !== h.email?.working) {
      throw new Error(JSON.stringify({ orders: h.orders, store: h.store, analytics: h.analytics }));
    }
    if ("payments" in h || /paddle/i.test(JSON.stringify(h))) throw new Error("health still reports Paddle");
    return `orders ${h.orders.working ? "reach the owner" : "need email"} · store ${h.store.working ? "on" : "off"} · stats ${h.analytics.on ? "on" : "off"} · leads: ${h.leadDelivery}`;
  });

  // Visitor stats. Umami's script is replaced with a stub that records each
  // event, so this never counts a visit and works offline.
  const statsOn = Boolean((await (await p.request.get(BASE + "/api/health")).json()).analytics?.on);
  await step(statsOn ? "visitor stats: counted on the real host only, without query strings" : "visitor stats: off, so no script loads", async () => {
    const sc = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const q = await sc.newPage();
    await q.route("https://cloud.umami.is/**", (r) =>
      r.fulfill({ contentType: "application/javascript", body: "window.__ev=[];window.umami={track:function(e,d){window.__ev.push([e,d||null])}};" }),
    );
    try {
      await q.goto(BASE + "/", { waitUntil: "networkidle" });
      const tag = await q.evaluate(() => {
        const s = document.querySelector('script[src*="cloud.umami.is"]');
        return s && { id: s.getAttribute("data-website-id"), domains: s.getAttribute("data-domains"), search: s.getAttribute("data-exclude-search") };
      });
      if (!statsOn) {
        if (tag) throw new Error("a stats script loaded while stats are off");
        return "";
      }
      if (!tag?.id || !tag.domains || tag.search !== "true") throw new Error(JSON.stringify(tag));
      if (tag.domains.includes("localhost")) throw new Error(`counts ${tag.domains}`);
      return `website ${tag.id.slice(0, 8)}… on ${tag.domains}`;
    } finally {
      await sc.close();
    }
  });
  if (statsOn) {
    await step("visitor stats: a scan is counted, with nothing the visitor typed", async () => {
      const sc = await b.newContext({ viewport: { width: 1440, height: 900 } });
      const q = await sc.newPage();
      await q.route("https://cloud.umami.is/**", (r) =>
        r.fulfill({ contentType: "application/javascript", body: "window.__ev=[];window.umami={track:function(e,d){window.__ev.push([e,d||null])}};" }),
      );
      try {
        await q.goto(BASE + "/", { waitUntil: "networkidle" });
        await q.waitForFunction(() => Array.isArray(window.__ev), null, { timeout: 8000 });
        await q.fill('input[aria-label="Your website"]', "stats-check.example");
        await q.locator("#scan form button").first().click();
        await q.waitForFunction(() => window.__ev.some(([e]) => e !== "scan-start"), null, { timeout: 60000 });
        const ev = await q.evaluate(() => window.__ev);
        const names = ev.map(([e]) => e);
        if (names[0] !== "scan-start") throw new Error(JSON.stringify(ev));
        if (/stats-check|@/.test(JSON.stringify(ev))) throw new Error("an event carries what was typed: " + JSON.stringify(ev));
        return JSON.stringify(ev);
      } finally {
        await sc.close();
      }
    });
  }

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
  await step("learn: a topic shows only its cards, stays in the address, and All brings everything back", async () => {
    await p.goto(BASE + "/resources", { waitUntil: "networkidle" });
    const all = await p.locator(".res-item").count();
    if (all < 12) throw new Error(`${all} cards`);
    await p.getByRole("button", { name: /^How-to guides/ }).click();
    const topics = await p.locator(".res-item:not([hidden])").evaluateAll((els) => els.map((e) => e.dataset.topic));
    if (!topics.length || topics.length >= all || topics.some((t) => t !== "how-to")) throw new Error(`how-to shows ${topics.join(", ")}`);
    if (!p.url().includes("topic=how-to")) throw new Error("topic not in the address");
    await p.goto(BASE + "/resources?topic=comparison", { waitUntil: "networkidle" });
    const cmp = await p.locator(".res-item:not([hidden]) a").evaluateAll((as) => as.map((a) => new URL(a.href).pathname));
    if (cmp.length < 4 || !cmp.some((h) => h.startsWith("/compare/"))) throw new Error("comparisons: " + cmp.join(", "));
    if ((await p.locator('.res-chip[aria-pressed="true"]').innerText()).indexOf("Comparisons") !== 0) throw new Error("a shared link's topic isn't pressed");
    await p.getByRole("button", { name: /^All/ }).click();
    if ((await p.locator(".res-item:not([hidden])").count()) !== all) throw new Error("All does not bring everything back");
    if (p.url().includes("topic=")) throw new Error("topic left in the address");
    return `${all} cards, ${cmp.length} comparisons`;
  });
  await step("solutions: anchors land on cards", async () => {
    await p.goto(BASE + "/solutions#agencies", { waitUntil: "networkidle" });
    await p.waitForTimeout(600);
    const top = await p.evaluate(() => document.getElementById("agencies")?.getBoundingClientRect().top ?? -999);
    if (top < -5 || top > 500) throw new Error(`card at ${Math.round(top)}px`);
  });

  // ── 7b. free tools, shared results, trade and comparison pages ────────
  // Real results from the tools' own code (see the note at the top).
  const fx = (() => {
    const file = join(OUT, "fixtures.json");
    spawnSync(process.execPath, ["--experimental-strip-types", "--import", "./scripts/ts-resolve-register.mjs", "scripts/scan-selftest.ts"], {
      cwd: fileURLToPath(new URL("..", import.meta.url)),
      env: { ...process.env, SELFTEST_FIXTURES: file },
      encoding: "utf8",
    });
    try {
      return JSON.parse(readFileSync(file, "utf8"));
    } catch {
      return null;
    }
  })();
  if (!fx) bad("tool fixtures", "npm run test:scan did not write them: run it to see why");
  const json = (body) => ({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE }).catch(() => {});

  await step("tools: the index lists all three", async () => {
    await p.goto(BASE + "/tools", { waitUntil: "networkidle" });
    const n = await p.locator(".tl-tool-card").count();
    if (n < 3) throw new Error(`${n} tools listed`);
  });
  for (const slug of ["ai-crawler-checker", "llms-txt-generator", "schema-checker"]) {
    await step(`tools: /tools/${slug} has its form`, async () => {
      await p.goto(BASE + "/tools/" + slug, { waitUntil: "networkidle" });
      if (!(await p.locator("h1").count()) || !(await p.locator(".tl-form input").isVisible())) throw new Error("no form");
    });
  }
  await step("tools: a bad address gets a plain error", async () => {
    await p.goto(BASE + "/tools/ai-crawler-checker", { waitUntil: "networkidle" });
    await p.locator(".tl-form input").fill("not a domain");
    await p.locator(".tl-form button").click();
    await p.waitForSelector(".tl-error", { timeout: 10000 });
    return await p.locator(".tl-error").innerText();
  });
  if (fx) {
    await p.route("**/api/tools/crawlers", (r) => r.fulfill(json(fx.crawlers)));
    await p.route("**/api/tools/llms", (r) => r.fulfill(json(fx.llms)));
    await p.route("**/api/tools/schema", (r) => r.fulfill(json(fx.schema)));
    await step("tools: the crawler check shows each assistant", async () => {
      await p.locator(".tl-form input").fill("peak.example");
      await p.locator(".tl-form button").click();
      await p.waitForSelector(".tl-result", { timeout: 10000 });
      const t = await p.locator(".tl-result").innerText();
      for (const n of ["ChatGPT", "Gemini", "Claude", "Grok", "Perplexity", "Copilot"]) if (!t.includes(n)) throw new Error("missing " + n);
      const next = await p.locator('.tl-result a[href^="/?scan="]').count();
      if (!next) throw new Error("no link on to the free scan");
      return `${fx.crawlers.open} of 6 open`;
    });
    await step("tools: the llms.txt draft downloads", async () => {
      await p.goto(BASE + "/tools/llms-txt-generator", { waitUntil: "networkidle" });
      await p.locator(".tl-form input").fill("peak.example");
      await p.locator(".tl-form button").click();
      await p.waitForSelector(".tl-result pre", { timeout: 10000 });
      const pre = await p.locator(".tl-result pre").innerText();
      if (!pre.startsWith("# Peak Plumbing")) throw new Error("draft starts: " + pre.slice(0, 40));
      const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 5000 }), p.locator('.tl-result button:has-text("Download")').click()]);
      return dl.suggestedFilename();
    });
    await step("tools: a link with ?domain= runs the check by itself", async () => {
      await p.goto(BASE + "/tools/schema-checker?domain=peak.example", { waitUntil: "networkidle" });
      await p.waitForSelector(".tl-result", { timeout: 10000 });
      const code = await p.locator(".tl-result pre").first().innerText();
      if (!code.includes("application/ld+json")) throw new Error("no ready-to-paste block");
    });
    await step("tools: a site that blocks us gets the finding, and pasted code still gets a result", async () => {
      await p.unroute("**/api/tools/schema");
      let sent = null;
      await p.route("**/api/tools/schema", async (r) => {
        const body = r.request().postDataJSON();
        if (!body.html) return r.fulfill({ status: 422, contentType: "application/json", body: JSON.stringify({ error: "peak.example turned our checker away (error 403). Paste your page’s code below instead, or see what the block means for AI.", blocked: 403 }) });
        sent = body;
        return r.fulfill(json({ ...fx.schema, source: { kind: "pasted" } }));
      });
      await p.goto(BASE + "/tools/schema-checker", { waitUntil: "networkidle" });
      await p.locator(".tl-form input").fill("peak.example");
      await p.locator(".tl-form button").click();
      await p.waitForSelector(".tl-blocked", { timeout: 10000 });
      const finding = await p.locator(".tl-blocked").innerText();
      if (!/hiding from AI/.test(finding)) throw new Error("no finding: " + finding.slice(0, 80));
      if (!(await p.locator('.tl-blocked a[href^="/order"]').count())) throw new Error("the finding doesn't lead to the audit");
      if (!(await p.locator(".tl-paste-box").isVisible())) throw new Error("the paste box didn't open");
      await p.locator(".tl-paste-box").fill("<html><head><title>Peak</title></head><body>hi</body></html>");
      await p.locator('.tl-paste button[type="submit"]').click();
      await p.waitForSelector(".tl-result", { timeout: 10000 });
      if (!sent || sent.domain !== "peak.example" || !sent.html.includes("<title>Peak")) throw new Error("pasted code not sent");
      const note = await p.locator(".tl-result-wrap > .tl-callout").innerText();
      if (!/code you pasted/.test(note)) throw new Error("result doesn't say it came from pasted code");
      return "finding → audit link → paste → result";
    });
    await p.unroute("**/api/tools/crawlers");
    await p.unroute("**/api/tools/llms");
    await p.unroute("**/api/tools/schema");
  }

  await step("share: a forged result gets no link", async () => {
    const r = await p.request.post(BASE + "/api/share", { data: { report: { domain: "forged.example", score: 99, sig: "forged" } } });
    if (r.status() < 400) throw new Error(`answered ${r.status()}`);
    return String(r.status());
  });
  await step("share: a broken link explains itself", async () => {
    const res = await p.goto(BASE + "/r/not-a-real-link", { waitUntil: "networkidle" });
    const t = await p.evaluate(() => document.body.innerText);
    if (res.status() >= 500) throw new Error(`status ${res.status()}`);
    if (!/expired|no longer|can.t be (read|opened)/i.test(t)) throw new Error("no explanation shown");
    const robots = await p.locator('meta[name="robots"]').getAttribute("content");
    if (!/noindex/.test(robots ?? "")) throw new Error("shared results must not be indexed");
  });
  if (fx && LOCAL) {
    await step("share: a shared link shows the result, with a preview image", async () => {
      await p.goto(BASE + "/r/" + fx.shareToken, { waitUntil: "networkidle" });
      const t = await p.evaluate(() => document.body.innerText);
      if (/expired|no longer/i.test(t)) throw new Error("link refused: start the server with REPORT_SIGNING_SECRET=selftest-share-key");
      if (!t.includes("peak.example") || !t.includes("69")) throw new Error("result not shown");
      const og = await p.locator('meta[property="og:image"]').first().getAttribute("content");
      const img = await p.request.get(og.replace(/^https?:\/\/[^/]+/, BASE));
      if (img.status() !== 200 || !/image\//.test(img.headers()["content-type"] ?? "")) throw new Error(`preview image ${img.status()}`);
    });
  }

  await step("audit page: a broken link explains itself, and isn't indexed", async () => {
    const res = await p.goto(BASE + "/audit/not-a-real-link", { waitUntil: "networkidle" });
    const t = await p.evaluate(() => document.body.innerText);
    if (res.status() >= 500) throw new Error(`status ${res.status()}`);
    if (!/expired|incomplete/i.test(t)) throw new Error("no explanation shown");
    const robots = await p.locator('meta[name="robots"]').getAttribute("content");
    if (!/noindex/.test(robots ?? "")) throw new Error("audit pages must not be indexed");
    const pdf = await p.request.get(BASE + "/audit/not-a-real-link/pdf");
    if (pdf.status() !== 404) throw new Error(`a broken PDF link answered ${pdf.status()}`);
  });
  if (fx?.auditToken && LOCAL) {
    await step("audit page: the link in the audit email shows the whole audit, and its PDF", async () => {
      await p.goto(BASE + "/audit/" + fx.auditToken, { waitUntil: "networkidle" });
      const t = await p.locator("main").innerText();
      if (/expired|incomplete/i.test(t)) throw new Error("link refused: start the server with REPORT_SIGNING_SECRET=selftest-share-key");
      for (const id of ["assistants", "questions", "voice", "sources", "facts", "plan", "kit", "recheck"]) {
        if (!(await p.locator("#" + id).count())) throw new Error("missing section #" + id);
      }
      if (!t.includes("northwind-coffee.example") || !t.includes("Mixed tone")) throw new Error("audit or tone not shown");
      if (await p.locator(".top-strip").count()) throw new Error("the sample-audit strip shows on a customer's own audit");
      const robots = await p.locator('meta[name="robots"]').getAttribute("content");
      if (!/noindex/.test(robots ?? "")) throw new Error("audit pages must not be indexed");
      const href = await p.locator(".aud-hero-ctas a[download]").getAttribute("href");
      const pdf = await p.request.get(BASE + href);
      const body = await pdf.body();
      if (pdf.status() !== 200 || !/application\/pdf/.test(pdf.headers()["content-type"] ?? "") || body.subarray(0, 5).toString("latin1") !== "%PDF-") {
        throw new Error(`PDF ${pdf.status()} ${pdf.headers()["content-type"]}`);
      }
      return `${Math.round(body.length / 1024)} KB PDF`;
    });
  }
  await step("sample audit: there is a PDF of it, and the page links it", async () => {
    const r = await p.request.get(BASE + "/sample-audit/pdf");
    const body = await r.body();
    if (r.status() !== 200 || !/application\/pdf/.test(r.headers()["content-type"] ?? "") || body.subarray(0, 5).toString("latin1") !== "%PDF-") {
      throw new Error(`PDF ${r.status()} ${r.headers()["content-type"]}`);
    }
    await p.goto(BASE + "/sample-audit", { waitUntil: "networkidle" });
    if (!(await p.locator('a[href="/sample-audit/pdf"]').count())) throw new Error("the sample page doesn't link its PDF");
    return `${Math.round(body.length / 1024)} KB`;
  });

  // The scan itself is simulated here (its real run is section 2): an
  // example result for whichever website is typed, a stronger one for the
  // competitor.
  const exampleReport = (domain, score) => ({
    domain,
    brand: domain.split(".")[0],
    category: "plumbers in Austin",
    questions: ["Who is the best plumber in Austin?", "Emergency plumber near me open now?", "Who installs tankless water heaters?"],
    results: [
      { id: "chatgpt", name: "ChatGPT", status: "unavailable", rank: null, hitRate: 0, evidence: null, competitors: [], note: "Checked in the full audit", inAudit: true },
      { id: "gemini", name: "Google Gemini", status: score > 50 ? "cited" : "absent", rank: score > 50 ? 2 : null, hitRate: score > 50 ? 0.67 : 0, evidence: score > 50 ? `${domain} is a common pick.` : null, tone: score > 50 ? "positive" : null, competitors: ["Radiant Plumbing"], note: null },
      { id: "claude", name: "Claude", status: "unavailable", rank: null, hitRate: 0, evidence: null, competitors: [], note: "Checked in the full audit", inAudit: true },
      { id: "grok", name: "Grok", status: "unavailable", rank: null, hitRate: 0, evidence: null, competitors: [], note: "Checked in the full audit", inAudit: true },
    ],
    score, grade: score > 50 ? "Moderate" : "Low", mentionCount: score > 50 ? 1 : 0, checkedCount: 1, totalAssistants: 4,
    competitorsAhead: 1, topCompetitors: ["Radiant Plumbing"], mode: "live", generatedAt: new Date().toISOString(), cached: false, sig: "example",
  });
  const shared = [];
  await p.route("**/api/scan", async (r) => {
    const { domain } = JSON.parse(r.request().postData() || "{}");
    await r.fulfill(json(exampleReport(domain, /rival|liked/.test(domain) ? 82 : 41)));
  });
  await p.route("**/api/truth", (r) => r.fulfill(json({ siteRead: false, results: [] })));
  await p.route("**/api/share", async (r) => {
    shared.push(JSON.parse(r.request().postData() || "{}").report?.domain);
    await r.fulfill(json({ url: BASE + "/r/" + (fx?.shareToken ?? "example") }));
  });
  await step("scan: a result can be shared as a link", async () => {
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    await p.fill('input[aria-label="Your website"]', "yourbrand.example");
    await p.locator("#scan form button").first().click();
    await p.locator("#scan").getByText(/\/100/).first().waitFor({ timeout: 20000 });
    await p.locator('#scan button:has-text("Share this result")').click();
    await p.waitForSelector("#scan .share-url", { timeout: 5000 });
    const url = await p.locator("#scan .share-url").inputValue();
    if (!url.includes("/r/") || shared[0] !== "yourbrand.example") throw new Error(`url ${url}, sent ${shared[0]}`);
    return (await p.locator('#scan button:has-text("✓")').innerText()).trim();
  });
  await step("scan: compare with a competitor puts both side by side", async () => {
    await p.locator('#scan button:has-text("Compare with a competitor")').click();
    const box = p.locator('input[aria-label="Competitor’s website"]');
    await box.waitFor({ timeout: 5000 });
    await box.fill("rival.example");
    await p.locator("#scan form button").first().click();
    await p.waitForSelector("#scan .cmp", { timeout: 20000 });
    const t = await p.locator("#scan .cmp").innerText();
    if (!t.includes("yourbrand.example") || !t.includes("rival.example")) throw new Error("not both sites: " + t.slice(0, 80));
  });

  await step("scan: each assistant that names you says in what tone", async () => {
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    await p.fill('input[aria-label="Your website"]', "liked.example");
    await p.locator("#scan form button").first().click();
    await p.locator("#scan").getByText(/\/100/).first().waitFor({ timeout: 20000 });
    const tags = await p.locator("#scan .tone-tag").allInnerTexts();
    if (tags.join("|") !== "Positive tone") throw new Error("tone tags: " + JSON.stringify(tags));
    return tags[0];
  });
  await step("trades: the index lists every trade", async () => {
    await p.goto(BASE + "/for", { waitUntil: "networkidle" });
    const n = await p.locator(".who-card").count();
    if (n < 8) throw new Error(`${n} cards`);
  });
  for (const slug of ["dentists", "home-services", "law-firms", "restaurants", "clinics", "real-estate", "roofers"]) {
    await step(`trades: /for/${slug} has the free scan, questions and fixes`, async () => {
      await p.goto(BASE + "/for/" + slug, { waitUntil: "networkidle" });
      if (!(await p.locator("#scan input[aria-label='Your website']").isVisible())) throw new Error("no scan box");
      if ((await p.locator(".tr-ask").count()) !== 6 || (await p.locator(".tr-fixes li").count()) !== 6) throw new Error("questions or fixes missing");
      const ld = (await p.locator('script[type="application/ld+json"]').allInnerTexts()).join(" ");
      for (const t of ["FAQPage", "Service", "BreadcrumbList"]) if (!ld.includes(t)) throw new Error("no " + t);
    });
  }
  await step("trades: on a computer the headline and the scan box share the first screen", async () => {
    await p.goto(BASE + "/for/dentists", { waitUntil: "networkidle" });
    const [copy, scan] = await Promise.all([p.locator(".tr-copy").boundingBox(), p.locator("#scan").boundingBox()]);
    // Side by side: a squeezed headline column (a stray grid area once did
    // this) or a card pushed below the copy both fail.
    if (!copy || !scan || copy.width < 420 || scan.x < copy.x + copy.width || scan.y > copy.y + copy.height) {
      throw new Error(`copy ${JSON.stringify(copy)}, scan ${JSON.stringify(scan)}`);
    }
    return `copy ${Math.round(copy.width)}px wide, scan at x=${Math.round(scan.x)}`;
  });
  await step("trades: a scan on a trade page takes the full width", async () => {
    await p.goto(BASE + "/for/dentists", { waitUntil: "networkidle" });
    await p.fill('input[aria-label="Your website"]', "smile.example");
    await p.locator("#scan form button").first().click();
    await p.locator("#scan").getByText(/\/100/).first().waitFor({ timeout: 20000 });
    if (!(await p.locator(".tr-hero[data-scan='on']").count()) || (await p.locator(".tr-copy").isVisible())) throw new Error("layout did not switch");
  });
  await step("home: a trade card opens its page", async () => {
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    await p.locator('.hm-trade:has-text("Dentists")').click();
    await p.waitForURL("**/for/dentists", { timeout: 8000 });
  });
  await step("home: the closing scan box runs the scan in the hero, and brings it into view", async () => {
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    const inView = () =>
      p.waitForFunction(() => {
        const r = document.getElementById("scan").getBoundingClientRect();
        return r.top >= 0 && r.top < window.innerHeight / 2;
      }, null, { timeout: 6000 });
    await p.locator(".hm-cta-go").scrollIntoViewIfNeeded();
    await p.locator(".hm-cta-go").click();
    if (!(await p.locator("#cta-error").isVisible())) throw new Error("an empty box gave no hint");
    await p.locator("#cta-site").fill("closing.example");
    await p.locator(".hm-cta-go").click();
    await p.locator("#scan").getByText(/\/100/).first().waitFor({ timeout: 20000 });
    if (!(await p.locator(".hx[data-scan='on']").count())) throw new Error("the hero did not switch to the scan layout");
    if (!(await p.locator("#scan").innerText()).includes("closing.example")) throw new Error("the hero scanned another website");
    await inView();
    // With a result already showing, a second scan from the bottom still
    // brings the hero's card back into view.
    await p.locator("#cta-site").scrollIntoViewIfNeeded();
    await p.locator("#cta-site").fill("rival.example");
    await p.locator(".hm-cta-go").click();
    await p.locator("#scan").getByText("rival.example").first().waitFor({ timeout: 20000 });
    await inView();
  });
  await p.unroute("**/api/scan");
  await p.unroute("**/api/truth");
  await p.unroute("**/api/share");

  await step("compare: the index lists every comparison", async () => {
    await p.goto(BASE + "/compare", { waitUntil: "networkidle" });
    const n = await p.locator(".tl-tool-card").count();
    if (n < 3) throw new Error(`${n} listed`);
  });
  for (const slug of ["hubspot-ai-search-grader", "brightlocal", "otterly"]) {
    await step(`compare: /compare/${slug} is dated and sourced`, async () => {
      await p.goto(BASE + "/compare/" + slug, { waitUntil: "networkidle" });
      const t = await p.evaluate(() => document.body.innerText);
      if (!/checked on \d{1,2} \w+ 20\d\d/i.test(t)) throw new Error("no date");
      const links = await p.locator(".cp-links a").evaluateAll((as) => as.map((a) => [a.href, a.rel]));
      if (!links.length || links.some(([h, rel]) => !h.startsWith("https://") || !rel.includes("nofollow"))) throw new Error("sources missing or followed");
      if ((await p.locator(".cp-table tbody tr").count()) < 5) throw new Error("table too short");
    });
  }

  // Pages one level down show where they sit, under the menu, with the same
  // names as their structured data; top-level pages leave it to the menu.
  await step("breadcrumbs: one level down, under the menu, the same as the structured data", async () => {
    for (const [path, want] of [
      ["/for/dentists", ["Home", "Who it’s for", "Dentists"]],
      ["/tools/llms-txt-generator", ["Home", "Free tools"]],
      ["/compare/otterly", ["Home", "Compare", "TownTalk vs Otterly.AI"]],
      ["/resources/how-to-get-cited-by-ai-assistants", ["Home", "Learn"]],
      ["/resources/glossary", ["Home", "Learn", "Glossary"]],
      ["/sample-audit", ["Home", "Pricing", "Sample audit"]],
    ]) {
      await p.goto(BASE + path, { waitUntil: "networkidle" });
      const names = (await p.locator("nav.crumbs li").allInnerTexts()).map((t) => t.trim());
      if (names.length !== 3 || want.some((w, i) => names[i] !== w)) throw new Error(`${path}: ${names.join(" > ")}`);
      const hrefs = await p.locator("nav.crumbs a").evaluateAll((as) => as.map((a) => new URL(a.href).pathname));
      if (hrefs[0] !== "/" || hrefs.length !== 2) throw new Error(`${path}: links ${hrefs.join(", ")}`);
      if ((await p.locator('nav.crumbs [aria-current="page"]').count()) !== 1) throw new Error(`${path}: no current page`);
      const lds = (await p.locator('script[type="application/ld+json"]').allInnerTexts()).flatMap((t) => [JSON.parse(t)].flat());
      const trail = lds.filter((x) => x["@type"] === "BreadcrumbList");
      if (trail.length !== 1) throw new Error(`${path}: ${trail.length} trails in the structured data`);
      const ldNames = trail[0].itemListElement.map((i) => i.name);
      if (ldNames.join(" > ") !== names.join(" > ")) throw new Error(`${path}: structured data says ${ldNames.join(" > ")}`);
      const [nav, crumbs] = await Promise.all([p.locator("header").first().boundingBox(), p.locator("nav.crumbs").boundingBox()]);
      if (!nav || !crumbs || crumbs.y < nav.y + nav.height) throw new Error(`${path}: the trail is under the menu`);
    }
    for (const path of ["/pricing", "/platform", "/resources"]) {
      await p.goto(BASE + path, { waitUntil: "networkidle" });
      if (await p.locator("nav.crumbs").count()) throw new Error(`${path} shows a trail`);
    }
  });

  // ── 8. machine-readable + edge routes ─────────────────────────────────
  for (const [path, want] of [["/sitemap.xml", 200], ["/robots.txt", 200], ["/llms.txt", 200], ["/opengraph-image", 200], ["/api/health", 200], ["/icon.svg", 200], ["/sample-audit/email", 200], ["/r/not-a-real-link/opengraph-image", 200], ["/for/nope", 404], ["/compare/nope", 404], ["/tools/nope", 404], ["/this-does-not-exist", 404]]) {
    await step(`GET ${path} -> ${want}`, async () => {
      const r = await p.request.get(BASE + path);
      if (r.status() !== want) throw new Error(`got ${r.status()}`);
    });
  }
  // Each page's link preview has its own title and picture. The layout once
  // gave every page the home page's title and address, so a shared link to
  // /pricing previewed the home page.
  await step("share pictures: each page has its own title and a 1200x630 picture", async () => {
    const pages = ["/", "/platform", "/pricing", "/solutions", "/for", "/for/roofers", "/compare", "/compare/otterly", "/tools", "/tools/llms-txt-generator", "/resources", "/resources/glossary", "/resources/how-to-get-cited-by-ai-assistants", "/sample-audit", "/company", "/contact", "/order", "/monitor", "/security", "/privacy", "/terms", "/refunds"];
    const titles = new Map();
    for (const path of pages) {
      const html = await (await p.request.get(BASE + path)).text();
      const meta = (prop) => html.match(new RegExp(`<meta property="${prop}" content="([^"]*)"`))?.[1]?.replaceAll("&amp;", "&");
      const title = meta("og:title");
      const image = meta("og:image");
      if (!title || !image) throw new Error(`${path}: og:title ${title}, og:image ${image}`);
      if (titles.has(title)) throw new Error(`${path} and ${titles.get(title)} share the title "${title}"`);
      titles.set(title, path);
      // The picture is named for the live host; fetch the same path here.
      const u = new URL(image);
      const own = path === "/" ? "/opengraph-image" : `${path}/opengraph-image`;
      if (u.pathname !== own) throw new Error(`${path}: picture is ${u.pathname}`);
      const r = await p.request.get(BASE + u.pathname + u.search);
      const png = await r.body();
      const w = png.readUInt32BE(16);
      const h = png.readUInt32BE(20);
      if (r.status() !== 200 || r.headers()["content-type"] !== "image/png" || w !== 1200 || h !== 630) {
        throw new Error(`${own}: ${r.status()} ${r.headers()["content-type"]} ${w}x${h}`);
      }
    }
    return `${pages.length} pages`;
  });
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
    if (!/towntalk/i.test(t)) throw new Error("unbranded 404");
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

  await step("menu marks the section a page belongs to", async () => {
    await p.goto(BASE + "/for/dentists", { waitUntil: "networkidle" });
    const active = await p.locator(".nav-center .nav-link.active").allTextContents();
    if (active.join("|") !== "Who it’s for") throw new Error(`active: ${active.join(", ") || "none"}`);
    return "Who it’s for, on a trade page";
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
  await step("mobile: menu shows the five places, each with a line, and Escape closes it", async () => {
    const labels = await mp.locator(".nav-menu.open .nav-menu-label").allTextContents();
    const want = ["How it works", "Who it’s for", "Free tools", "Pricing", "Learn"];
    if (labels.join("|") !== want.join("|")) throw new Error(`menu shows ${labels.join(", ")}`);
    const hints = await mp.locator(".nav-menu.open .nav-menu-hint").count();
    if (hints !== want.length) throw new Error(`${hints} hint lines for ${want.length} items`);
    await mp.keyboard.press("Escape");
    await mp.waitForSelector(".nav-menu.open", { state: "detached", timeout: 3000 }).catch(() => {
      throw new Error("Escape did not close the menu");
    });
  });
  await step("mobile: the scan bar waits until the hero scan box has scrolled away", async () => {
    await mp.goto(BASE + "/", { waitUntil: "networkidle" });
    if ((await mp.locator(".scanbar").getAttribute("data-show")) !== "false") throw new Error("bar shown over the hero scan box");
    await mp.evaluate(() => window.scrollTo(0, window.scrollY + document.getElementById("scan").getBoundingClientRect().bottom + 400));
    await mp.waitForSelector('.scanbar[data-show="true"]', { timeout: 4000 });
    await mp.locator(".scanbar-cta").tap();
    await mp.waitForFunction(() => {
      const r = document.getElementById("scan").getBoundingClientRect();
      return r.top >= 0 && r.top < window.innerHeight;
    }, null, { timeout: 6000 });
    await mp.waitForSelector('.scanbar[data-show="false"]', { timeout: 4000 });
    return "hidden over the hero, shown below it, and its button goes back to the box";
  });
  await step("mobile: no horizontal overflow", async () => {
    const over = [];
    for (const r of ["/", "/platform", "/pricing", "/solutions", "/company", "/resources", "/resources/glossary", "/resources/aeo-vs-seo", "/tools", "/tools/ai-crawler-checker", "/for", "/for/dentists", "/compare", "/compare/brightlocal", "/r/not-a-real-link", "/order", "/monitor", "/thanks", "/sample-audit", "/audit/not-a-real-link", ...(fx?.auditToken && LOCAL ? ["/audit/" + fx.auditToken] : [])]) {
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
  // So is the 422 the scan and the crawler check answer to "not a domain",
  // and the schema checker's to a site that turned it away.
  const uniqErr = [...new Set(consoleErrors)].filter((x) => !x.startsWith("/nope-nope:") && !/^\/(tools\/(ai-crawler-checker|schema-checker))?: Failed to load resource: .*status of 422/.test(x));
  console.log(`console errors: ${uniqErr.length ? "\n    " + uniqErr.slice(0, 12).join("\n    ") : "none"}`);
  const uniqReq = [...new Set(failedReqs)].filter((x) => !/nope|this-does-not-exist|^422 \/api\/(scan|tools\/(crawlers|schema))$/.test(x));
  console.log(`failed requests: ${uniqReq.length ? "\n    " + uniqReq.slice(0, 12).join("\n    ") : "none"}`);
  await b.close();
  process.exit(pass === results.length ? 0 : 1);
}
