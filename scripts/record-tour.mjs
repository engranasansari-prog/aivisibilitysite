/**
 * Re-records the product tour (public/media/tour.*).
 *
 * The real interface, driven by Chromium. The scan result and the fact-check
 * are an example served to the browser, so a recording never waits on a live
 * scan, and the tour badge says "example result". The example is a made-up
 * local plumber on a reserved .example domain, with made-up rivals: the site
 * is for local businesses, and no real business gets an invented score.
 *
 *   1. Build and start the site with every assistant and mail "configured", so
 *      the page shows what production shows (no real calls are made):
 *        ANTHROPIC_API_KEY=x OPENAI_API_KEY=x GOOGLE_AI_API_KEY=x XAI_API_KEY=x \
 *        GMAIL_USER=demo GMAIL_APP_PASSWORD=x npx next build && … npx next start -p 3103
 *   2. node scripts/record-tour.mjs http://localhost:3103 /tmp/tour
 *      It prints RESULT_AT, roughly the second at which the score has finished
 *      drawing, and LOADED_AT, the second the home page had painted. The video
 *      clock runs a little behind the script's, so check a frame at each
 *      (ffmpeg -ss <t> -i … -frames:v 1 f.png) before encoding; the recording
 *      of 12 Dec 2026 (the rename to TownTalk AI) printed RESULT_AT 13.61 and
 *      LOADED_AT 0.94, and used R=13.6 and L=0.9 (D=27.28).
 *   3. Encode so the video OPENS ON THE RESULT (the poster is the first frame,
 *      so a visitor who never presses play still sees a finished scan): play
 *      from RESULT_AT to the end, cross-fade into the recording from LOADED_AT,
 *      and stop where the score is about to finish again — a seamless loop.
 *        R=<RESULT_AT> L=<LOADED_AT> D=<duration>; A=$(echo "$D-$R" | bc)
 *        ffmpeg -i /tmp/tour/*.webm -filter_complex \
 *          "[0:v]trim=start=$R,setpts=PTS-STARTPTS,fps=30[a];\
 *           [0:v]trim=start=$L:end=$R,setpts=PTS-STARTPTS,fps=30[b];\
 *           [a][b]xfade=transition=fade:duration=0.5:offset=$(echo "$A-0.5" | bc),format=yuv420p[v]" \
 *          -map "[v]" -an -c:v libx264 -preset slow -crf 30 -movflags +faststart public/media/tour.mp4
 *        ffmpeg -i public/media/tour.mp4 -an -c:v libvpx-vp9 -b:v 0 -crf 44 -row-mt 1 public/media/tour.webm
 *        ffmpeg -i public/media/tour.mp4 -frames:v 1 -q:v 4 public/media/tour-poster.jpg
 *      Keep both files under ~1.5MB.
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
const DOMAIN = "harlowcreek-plumbing.example";
const report = {
  domain: DOMAIN,
  brand: "Harlow Creek Plumbing",
  category: "plumber",
  questions: [
    "Who's the best emergency plumber near me?",
    "Which local plumber has the best reviews?",
    "Who can fix a leaking water heater today?",
  ],
  results: [
    audit("chatgpt", "ChatGPT"),
    row("gemini", "Google Gemini", { status: "cited", rank: 2, hitRate: 0.67, evidence: "For a fast call-out, Thistlebrook Plumbing and Harlow Creek Plumbing both have strong reviews, and Harlow Creek does same-day repairs.", competitors: ["Thistlebrook Plumbing", "Marrowfield Plumbing & Heating"] }),
    audit("claude", "Claude"),
    audit("grok", "Grok"),
  ],
  score: 69, grade: "Moderate", mentionCount: 1, checkedCount: 1, totalAssistants: 4,
  competitorsAhead: 2, topCompetitors: ["Thistlebrook Plumbing", "Marrowfield Plumbing & Heating"], mode: "live",
  generatedAt: new Date().toISOString(), cached: false, sig: "example",
};
// The free scan's fact-check panel, for the same made-up business.
const truth = {
  siteRead: true,
  results: [
    {
      assistant: "Google Gemini",
      summary: "Harlow Creek Plumbing is a local plumber known for same-day emergency repairs.",
      claims: [
        { claim: "Open 24 hours, seven days a week.", verdict: "conflicts", siteSays: "Open 7am to 9pm, seven days a week." },
        { claim: "Repairs water heaters and burst pipes.", verdict: "matches", siteSays: null },
        { claim: "In business since 1998.", verdict: "not_on_site", siteSays: null },
      ],
    },
  ],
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
  await p.route("**/api/truth", async (route) => {
    await new Promise((r) => setTimeout(r, 700));
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(truth) });
  });
  // Seconds since the recording started (the video starts with the page).
  const t0 = Date.now();
  const at = () => ((Date.now() - t0) / 1000).toFixed(2);
  const scrollToEl = async (selector, offset, ms) => {
    const y = await p.evaluate(
      ([sel, off]) => {
        const el = typeof sel === "string" ? document.querySelector(sel) : null;
        return el ? el.getBoundingClientRect().top + scrollY - off : scrollY;
      },
      [selector, offset],
    );
    await smooth(y, ms);
  };
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  console.log("LOADED_AT", at());
  // The scan card is on the first screen: let the answer stage play its first
  // card, then type straight into it.
  await p.waitForTimeout(5200);
  const input = p.locator('input[aria-label="Your website"]');
  await input.click();
  await input.pressSequentially(DOMAIN, { delay: 70 });
  await p.waitForTimeout(350);
  await p.locator("#scan form button").first().click();
  // The hero hands the screen to the card and the scan runs (3.4s here).
  await p.waitForSelector('#scan input[type="email"]', { timeout: 20000 });
  await p.waitForTimeout(1100); // the score finishes drawing
  console.log("RESULT_AT", at());
  await p.waitForTimeout(1500);
  // The fact-check: what Gemini says about the business vs its own website.
  await p.waitForSelector(".truth-claims", { timeout: 8000 });
  await scrollToEl(".truth", 250, 1100);
  await p.waitForTimeout(2600);
  await scrollToEl('#scan input[type="email"]', 430, 900);
  await p.waitForTimeout(500);
  const email = p.locator('#scan input[type="email"]').first();
  await email.click();
  await email.pressSequentially(`you@${DOMAIN}`, { delay: 45 });
  await p.waitForTimeout(300);
  await p.locator('#scan button:has-text("full report")').first().click();
  await p.waitForSelector(".unlocked-note", { timeout: 8000 });
  await p.waitForTimeout(500);
  const fixTop = await p.evaluate(() => {
    const el = Array.from(document.querySelectorAll("#scan div")).find((d) => d.textContent.trim() === "What to fix first");
    return el.getBoundingClientRect().top + scrollY - 260;
  });
  await smooth(fixTop, 1100);
  await p.waitForTimeout(3400);
  console.log("recorded seconds:", ((Date.now() - t0) / 1000).toFixed(1));
  await ctx.close();
  await b.close();
