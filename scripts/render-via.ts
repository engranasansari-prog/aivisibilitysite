/**
 * Renders Via, and the logo, to PNG for places that can't draw SVG — email
 * clients above all (Gmail strips SVG). Transparent background, 2x (the logo
 * 3x) for sharp screens.
 *
 *   node --experimental-strip-types --import ./scripts/ts-resolve-register.mjs scripts/render-via.ts
 *
 * Writes public/media/via-avatar.png (Via's face), public/media/via-wave.png
 * (full character, for social images) and public/media/brand-mark.png (the
 * logo as the menu shows it, for the email header). Re-run after changing
 * `via.ts` or `brand-mark.ts`.
 */
import { createRequire } from "node:module";
import { markSvgDocument } from "@/lib/brand-mark";
import { viaSvgDocument, type ViaPose } from "@/lib/via";

for (const k of ["HTTP_PROXY", "HTTPS_PROXY", "http_proxy", "https_proxy"]) delete process.env[k];

const require = createRequire(import.meta.url);
type Shot = { screenshot(o: { path: string; omitBackground: boolean }): Promise<unknown> };
type Page = { setContent(html: string): Promise<void>; locator(sel: string): Shot; close(): Promise<void> };
type Browser = {
  newPage(o: { viewport: { width: number; height: number }; deviceScaleFactor: number }): Promise<Page>;
  close(): Promise<void>;
};
let chromium: { launch: () => Promise<Browser> };
try {
  chromium = require("playwright").chromium;
} catch {
  chromium = createRequire("/opt/node22/lib/node_modules/")("playwright").chromium;
}

const jobs: { pose: ViaPose; size: number; file: string }[] = [
  { pose: "avatar", size: 96, file: "public/media/via-avatar.png" },
  { pose: "wave", size: 240, file: "public/media/via-wave.png" },
];

const browser = await chromium.launch();
for (const j of jobs) {
  const page = await browser.newPage({ viewport: { width: j.size, height: j.size }, deviceScaleFactor: 2 });
  await page.setContent(
    `<!doctype html><html><body style="margin:0;background:transparent">${viaSvgDocument(j.pose, j.size)}</body></html>`,
  );
  await page.locator("svg").screenshot({ path: j.file, omitBackground: true });
  await page.close();
  console.log("wrote", j.file);
}

// The logo, the menu's sticker: a 30px lime tile, 2px ink outline, 2px hard
// ink shadow, the drawing inside. 32px with its shadow; the email shows it at 32.
{
  const file = "public/media/brand-mark.png";
  const page = await browser.newPage({ viewport: { width: 32, height: 32 }, deviceScaleFactor: 3 });
  await page.setContent(
    `<!doctype html><html><body style="margin:0;background:transparent"><div id="m" style="position:relative;width:32px;height:32px">` +
      `<div style="position:absolute;left:0;top:0;box-sizing:border-box;width:30px;height:30px;border-radius:9px;background:#c8ff4d;` +
      `border:2px solid #15171c;box-shadow:2px 2px 0 #15171c;display:flex;align-items:center;justify-content:center">` +
      `${markSvgDocument(26)}</div></div></body></html>`,
  );
  await page.locator("#m").screenshot({ path: file, omitBackground: true });
  await page.close();
  console.log("wrote", file);
}
await browser.close();
