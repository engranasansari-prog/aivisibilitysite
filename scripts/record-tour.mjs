/**
 * Re-records the product tour (public/media/tour.*).
 *
 * The real interface, driven by Chromium. The scan result is an example for
 * "yourbrand.com" served to the browser, so a recording never waits on a live
 * four-assistant scan — and the tour badge says "example result".
 *
 *   1. Build and start the site with every assistant and mail "configured", so
 *      the page shows what production shows (no real calls are made):
 *        ANTHROPIC_API_KEY=x OPENAI_API_KEY=x GOOGLE_AI_API_KEY=x XAI_API_KEY=x \
 *        GMAIL_USER=demo GMAIL_APP_PASSWORD=x npx next build && … npx next start -p 3103
 *   2. node scripts/record-tour.mjs http://localhost:3103 /tmp/tour
 *   3. Encode, skipping the first 2s of the entrance animation:
 *        ffmpeg -ss 2 -i /tmp/tour/*.webm -an -c:v libx264 -preset slow -crf 30 \
 *          -pix_fmt yuv420p -r 30 -movflags +faststart public/media/tour.mp4
 *        ffmpeg -ss 2 -i /tmp/tour/*.webm -an -c:v libvpx-vp9 -b:v 0 -crf 44 \
 *          -row-mt 1 -r 30 public/media/tour.webm
 *        ffmpeg -i public/media/tour.mp4 -frames:v 1 -q:v 4 public/media/tour-poster.jpg
 */
import { createRequire } from "node:module";

for (const k of ["HTTP_PROXY", "HTTPS_PROXY", "http_proxy", "https_proxy"]) delete process.env[k];

async function loadChromium() {
  try {
    return (await import("playwright")).chromium;
  } catch {
    return createRequire("/opt/node22/lib/node_modules/")("playwright").chromium;
  }
}
const chromium = await loadChromium();
const BASE = process.argv[2] ?? "http://localhost:3103";
const OUT = process.argv[3] ?? "/tmp/tour";

const row = (id, name, over) => ({ id, name, status: "absent", rank: null, hitRate: 0, evidence: null, competitors: [], note: null, ...over });
// The free scan asks Google Gemini (the one assistant with a free API);
// the other three are shown as checked in the paid audit — as on the site.
const audit = (id, name) => row(id, name, { status: "unavailable", note: "Checked in the full audit", inAudit: true });
const report = {
  domain: "yourbrand.com",
  brand: "Your Brand",
  category: "project management software",
  questions: [
    "What's the best project management tool for a small team?",
    "Which project management software is easiest to set up?",
    "What do agencies use to manage client projects?",
  ],
  results: [
    audit("chatgpt", "ChatGPT"),
    row("gemini", "Google Gemini", { status: "cited", rank: 2, hitRate: 0.67, evidence: "For a small team, Asana and Your Brand are the usual picks — Your Brand is quicker to set up.", competitors: ["Asana", "Linear"] }),
    audit("claude", "Claude"),
    audit("grok", "Grok"),
  ],
  score: 69, grade: "Moderate", mentionCount: 1, checkedCount: 1, totalAssistants: 4,
  competitorsAhead: 2, topCompetitors: ["Asana", "Linear"], mode: "live",
  generatedAt: new Date().toISOString(), cached: false, sig: "example",
};

  const b = await chromium.launch();
  const ctx = await b.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
    recordVideo: { dir: OUT, size: { width: 1280, height: 800 } },
  });
  const p = await ctx.newPage();
  await p.route("**/api/scan", async (route) => {
    await new Promise((r) => setTimeout(r, 3400));
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(report) });
  });
  await p.route("**/api/leads", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, emailing: true }) }),
  );
  const smooth = (y, ms = 900) =>
    p.evaluate(
      ([y, ms]) =>
        new Promise((res) => {
          const y0 = scrollY, t0 = performance.now();
          const step = (t) => {
            const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
            scrollTo(0, y0 + (y - y0) * e);
            k < 1 ? requestAnimationFrame(step) : res();
          };
          requestAnimationFrame(step);
        }),
      [y, ms],
    );
  const t0 = Date.now();
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  await p.waitForTimeout(5600); // hero entrance + the first answer card plays out
  const scanTop = await p.evaluate(() => document.getElementById("scan").getBoundingClientRect().top + scrollY - 120);
  await smooth(scanTop, 1100);
  await p.waitForTimeout(400);
  const input = p.locator('input[aria-label="Your website"]');
  await input.click();
  await input.pressSequentially("yourbrand.com", { delay: 85 });
  await p.waitForTimeout(350);
  await p.locator("#scan form button").first().click();
  await p.waitForSelector('#scan input[type="email"]', { timeout: 20000 });
  await p.waitForTimeout(1600);
  const gateTop = await p.evaluate(() => {
    const el = document.querySelector('#scan input[type="email"]');
    return el.getBoundingClientRect().top + scrollY - 430;
  });
  await smooth(gateTop, 1000);
  await p.waitForTimeout(700);
  const email = p.locator('#scan input[type="email"]').first();
  await email.click();
  await email.pressSequentially("you@yourbrand.com", { delay: 60 });
  await p.waitForTimeout(300);
  await p.locator('#scan button:has-text("full report")').first().click();
  await p.waitForSelector(".unlocked-note", { timeout: 8000 });
  await p.waitForTimeout(500);
  const fixTop = await p.evaluate(() => {
    const el = Array.from(document.querySelectorAll("#scan div")).find((d) => d.textContent.trim() === "What to fix first");
    return el.getBoundingClientRect().top + scrollY - 260;
  });
  await smooth(fixTop, 1100);
  await p.waitForTimeout(3600);
  console.log("recorded seconds:", ((Date.now() - t0) / 1000).toFixed(1));
  await ctx.close();
  await b.close();
