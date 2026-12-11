import localFont from "next/font/local";

// The site's three typefaces, self-hosted from src/app/fonts (OFL texts
// beside the files). They were next/font/google, which fetches Google's
// stylesheet during every build: on 10 and 11 Dec 2026 that fetch broke the
// build twice ("next/font/google queries have exactly one entry", once on
// Vercel, once in CI) with no change to our code. Local files can't.
//
// The files are Google Fonts' own woff2 subsets (Bricolage Grotesque v10,
// Hanken Grotesk v12, Space Mono v17), declared the way Google's stylesheet
// declared them, so nothing on screen changes:
// - Latin is preloaded and carries the size-adjusted fallback (no layout
//   jump when the font arrives).
// - Latin Extended and Vietnamese download only when a page shows such a
//   letter (a business called "Phở Hòa" or "Łódź Dental"), through
//   unicode-range. Each is its own family, listed BEFORE the Latin one in
//   --font-display / --font-body (globals.css): the Latin family ends in a
//   fallback that has every letter, so anything after it is never reached.
// - Five discrete weights per file, all pointing at the same variable font,
//   so font-weight 650 picks the 700 face as it always has.
// - Space Mono is for code only (the tools' results), so it is not preloaded:
//   no page shows it at first paint, and preloading it cost every page 19 KB.
//
// Font loader options must be literals (next/font reads them at build time),
// hence the repetition.


// Bricolage Grotesque: headings (--font-display).
export const bricolage = localFont({
  src: [
    { path: "./fonts/bricolage-grotesque-latin.woff2", weight: "400" },
    { path: "./fonts/bricolage-grotesque-latin.woff2", weight: "500" },
    { path: "./fonts/bricolage-grotesque-latin.woff2", weight: "600" },
    { path: "./fonts/bricolage-grotesque-latin.woff2", weight: "700" },
    { path: "./fonts/bricolage-grotesque-latin.woff2", weight: "800" },
  ],
  variable: "--font-bricolage",
  display: "swap",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

export const bricolageExt = localFont({
  src: [
    { path: "./fonts/bricolage-grotesque-latin-ext.woff2", weight: "400" },
    { path: "./fonts/bricolage-grotesque-latin-ext.woff2", weight: "500" },
    { path: "./fonts/bricolage-grotesque-latin-ext.woff2", weight: "600" },
    { path: "./fonts/bricolage-grotesque-latin-ext.woff2", weight: "700" },
    { path: "./fonts/bricolage-grotesque-latin-ext.woff2", weight: "800" },
  ],
  variable: "--font-bricolage-ext",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF" }],
});

export const bricolageVi = localFont({
  src: [
    { path: "./fonts/bricolage-grotesque-vietnamese.woff2", weight: "400" },
    { path: "./fonts/bricolage-grotesque-vietnamese.woff2", weight: "500" },
    { path: "./fonts/bricolage-grotesque-vietnamese.woff2", weight: "600" },
    { path: "./fonts/bricolage-grotesque-vietnamese.woff2", weight: "700" },
    { path: "./fonts/bricolage-grotesque-vietnamese.woff2", weight: "800" },
  ],
  variable: "--font-bricolage-vi",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB" }],
});

// Hanken Grotesk: everything else (--font-body).
export const hanken = localFont({
  src: [
    { path: "./fonts/hanken-grotesk-latin.woff2", weight: "400" },
    { path: "./fonts/hanken-grotesk-latin.woff2", weight: "500" },
    { path: "./fonts/hanken-grotesk-latin.woff2", weight: "600" },
    { path: "./fonts/hanken-grotesk-latin.woff2", weight: "700" },
    { path: "./fonts/hanken-grotesk-latin.woff2", weight: "800" },
  ],
  variable: "--font-hanken",
  display: "swap",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

export const hankenExt = localFont({
  src: [
    { path: "./fonts/hanken-grotesk-latin-ext.woff2", weight: "400" },
    { path: "./fonts/hanken-grotesk-latin-ext.woff2", weight: "500" },
    { path: "./fonts/hanken-grotesk-latin-ext.woff2", weight: "600" },
    { path: "./fonts/hanken-grotesk-latin-ext.woff2", weight: "700" },
    { path: "./fonts/hanken-grotesk-latin-ext.woff2", weight: "800" },
  ],
  variable: "--font-hanken-ext",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF" }],
});

export const hankenVi = localFont({
  src: [
    { path: "./fonts/hanken-grotesk-vietnamese.woff2", weight: "400" },
    { path: "./fonts/hanken-grotesk-vietnamese.woff2", weight: "500" },
    { path: "./fonts/hanken-grotesk-vietnamese.woff2", weight: "600" },
    { path: "./fonts/hanken-grotesk-vietnamese.woff2", weight: "700" },
    { path: "./fonts/hanken-grotesk-vietnamese.woff2", weight: "800" },
  ],
  variable: "--font-hanken-vi",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB" }],
});

// Space Mono: code (--font-mono). Latin only.
export const spaceMono = localFont({
  src: [
    { path: "./fonts/space-mono-400-latin.woff2", weight: "400" },
    { path: "./fonts/space-mono-700-latin.woff2", weight: "700" },
  ],
  variable: "--font-space-mono",
  display: "swap",
  preload: false,
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

/** Every font's CSS variable, for the <html> element in the root layout. */
export const FONT_VARIABLES = [bricolage, bricolageExt, bricolageVi, hanken, hankenExt, hankenVi, spaceMono]
  .map((font) => font.variable)
  .join(" ");
