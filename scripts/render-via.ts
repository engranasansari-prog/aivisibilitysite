/**
 * Renders Via to PNG for places that can't draw SVG — email clients above
 * all (Gmail strips SVG). Transparent background, 2x for sharp screens.
 *
 *   node --experimental-strip-types --import ./scripts/ts-resolve-register.mjs scripts/render-via.ts
 *
 * Writes public/media/via-avatar.png (face, for email headers) and
 * public/media/via-wave.png (full character, for social images).
 */
import { createRequire } from "node:module";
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
await browser.close();
