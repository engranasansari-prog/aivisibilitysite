import path from "node:path";
import { createElement as h, type ReactElement, type ReactNode } from "react";
import { Circle, Document, Font, Link, Page, Path, Svg, Text, View, renderToBuffer } from "@react-pdf/renderer";
import type { Style } from "@react-pdf/types";
import { toneCounts, type AuditCell, type AuditReport } from "@/lib/scan/audit";
import { fixesFor } from "@/lib/scan/fixes";
import { resultLabel, toneLabel, verdictFor } from "@/lib/scan/verdict";
import { MARK_BUBBLE, MARK_DOT, MARK_STROKE } from "@/lib/brand-mark";
import { BRAND, BRAND_SHORT } from "@/lib/theme";
import { SITE_URL } from "@/lib/site";

/**
 * The AI Visibility Audit as a PDF: attached to every audit email, and
 * served for any audit link at /audit/<token>/pdf (and for the sample at
 * /sample-audit/pdf).
 *
 * Same data and the same sections as the email (lib/emails.ts) and the web
 * page (components/audit/AuditView.tsx), laid out for paper: US Letter, the
 * site's own fonts (OFL, in ./fonts), ink on white, the lime only as a
 * highlighter or a badge with ink on it.
 *
 * Written with createElement rather than JSX so the scan self-test can render
 * it with plain Node. Everything a model or a customer wrote goes through
 * `clean()`: the fonts have no emoji, and an unknown glyph prints as a box.
 */

const C = {
  ink: "#15171c",
  body: "#3d424b",
  muted: "#545a66",
  faint: "#646974",
  line: "#e6e2d8",
  lime: "#c8ff4d",
  limeInk: "#3f6212",
  limeSoft: "#eefbd3",
  grey: "#f1efea",
  paper: "#f7f5f0",
  bar: "#767c86",
  badBg: "#fde8e4",
  badInk: "#9f2d1b",
};

const FONT_DIR = path.join(process.cwd(), "src", "lib", "pdf", "fonts");
let fontsReady = false;

function registerFonts() {
  if (fontsReady) return;
  Font.register({
    family: "Hanken",
    fonts: [
      { src: path.join(FONT_DIR, "HankenGrotesk-Regular.ttf"), fontWeight: 400 },
      { src: path.join(FONT_DIR, "HankenGrotesk-SemiBold.ttf"), fontWeight: 600 },
      { src: path.join(FONT_DIR, "HankenGrotesk-Bold.ttf"), fontWeight: 700 },
    ],
  });
  Font.register({ family: "Bricolage", fonts: [{ src: path.join(FONT_DIR, "BricolageGrotesque-ExtraBold.ttf"), fontWeight: 800 }] });
  Font.register({ family: "SpaceMono", fonts: [{ src: path.join(FONT_DIR, "SpaceMono-Regular.ttf"), fontWeight: 400 }] });
  // No hyphenation of ordinary words; a very long token (a URL, an email
  // address) may break every 18 characters rather than run off the page.
  Font.registerHyphenationCallback((word) => (word.length > 28 ? word.match(/.{1,18}/gu) ?? [word] : [word]));
  fontsReady = true;
}

/** Text from a model or a customer, made printable: no emoji, no control characters. */
export function clean(s: unknown): string {
  return String(s ?? "")
    // Emoji, dingbats and their joiners: none of them are in the fonts.
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE00}-\u{FE0F}\u{200D}\u{20E3}\u{E0020}-\u{E007F}]/gu, "")
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "")
    .replace(/\t/g, "  ");
}

/**
 * Monospace lines wrapped at `cols` so code never runs off the page: at the
 * last space when there is one late enough in the line, else mid-word.
 * Leading spaces become no-break spaces, which the PDF keeps (it collapses
 * ordinary ones), so JSON keeps its indentation.
 */
export function wrapCode(code: string, cols: number): string[] {
  const out: string[] = [];
  for (const raw of clean(code).split("\n")) {
    let line = raw.replace(/\s+$/, "");
    while (line.length > cols) {
      const space = line.lastIndexOf(" ", cols);
      const at = space > cols * 0.6 ? space + 1 : cols;
      out.push(line.slice(0, at).trimEnd());
      line = line.slice(at);
    }
    out.push(line);
  }
  return out.map((l) => l.replace(/^ +/, (m) => "\u00a0".repeat(m.length)));
}

const SHORT: Record<string, string> = { "Google Gemini": "Gemini" };
const pct = (n: number) => `${Math.round(n * 100)}%`;
const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`;
const dateOf = (iso: string) => new Date(iso).toUTCString().slice(5, 16);

/* ------------------------------ building blocks ------------------------------ */

const s = {
  // No lineHeight on the page (or any View): there it stops the footer's page
  // numbers from drawing at all, and on a View it is read against the wrong
  // font size (react-pdf 4.9). Every block of text sets its own; see `text`.
  page: { fontFamily: "Hanken", fontSize: 10, color: C.ink, paddingTop: 46, paddingBottom: 62, paddingHorizontal: 50 } as Style,
  eyebrow: { fontFamily: "SpaceMono", fontSize: 7.5, letterSpacing: 1.4, color: C.faint, textTransform: "uppercase" } as Style,
  p: { fontSize: 10, color: C.body, marginBottom: 6 } as Style,
  small: { fontSize: 8.5, color: C.faint } as Style,
};

type Kids = ReactNode[];
const view = (style: Style | Style[], ...kids: Kids) => h(View, { style }, ...kids);
/** A block of text, 1.45 line height unless the style says otherwise. */
const text = (style: Style, ...kids: Kids) => h(Text, { style: { lineHeight: 1.45, ...style } }, ...kids);
const bold = (t: string) => h(Text, { style: { fontWeight: 700, color: C.ink } }, clean(t));

type Tone = "good" | "bad" | "plain" | "lime";
function pill(label: string, tone: Tone, extra: Style = {}) {
  const bg = tone === "good" ? C.limeSoft : tone === "bad" ? C.badBg : tone === "lime" ? C.lime : C.grey;
  const fg = tone === "good" ? C.limeInk : tone === "bad" ? C.badInk : tone === "lime" ? C.ink : C.muted;
  return text({ fontSize: 8, fontWeight: 700, lineHeight: 1.3, color: fg, backgroundColor: bg, borderRadius: 8, paddingVertical: 2, paddingHorizontal: 6, ...extra }, clean(label));
}

const check = (color: string) =>
  h(Svg, { width: 9, height: 9, viewBox: "0 0 24 24" }, h(Path, { d: "M4 12.5l5 5L20 6.5", stroke: color, strokeWidth: 3.4, fill: "none" }));

/** A numbered section heading that never sits alone at the foot of a page. */
function heading(n: number | null, title: string) {
  return h(
    View,
    { style: { flexDirection: "row", alignItems: "center", marginTop: 20, paddingTop: 14, borderTopWidth: 1, borderTopColor: C.line, marginBottom: 10 }, minPresenceAhead: 90, wrap: false },
    n != null
      ? view(
          { width: 18, height: 18, borderRadius: 9, backgroundColor: C.ink, alignItems: "center", justifyContent: "center", marginRight: 8 },
          text({ color: "#ffffff", fontSize: 9, fontWeight: 700, lineHeight: 1 }, String(n)),
        )
      : null,
    text({ fontSize: 14, fontWeight: 700, color: C.ink }, title),
  );
}

/** The logo, a sticker like the site's menu: the lime tile, ink outline, the bubble and its dot. */
function mark() {
  return view(
    { width: 18, height: 18, borderRadius: 5.4, backgroundColor: C.lime, borderWidth: 1.2, borderColor: C.ink, marginRight: 7, alignItems: "center", justifyContent: "center" },
    h(
      Svg,
      { width: 15.6, height: 15.6, viewBox: "0 0 64 64" },
      h(Path, { d: MARK_BUBBLE, stroke: C.ink, strokeWidth: MARK_STROKE, strokeLinejoin: "round", fill: "none" }),
      h(Circle, { ...MARK_DOT, fill: C.ink }),
    ),
  );
}

function wordmark() {
  return view(
    { flexDirection: "row", alignItems: "center" },
    mark(),
    text({ fontFamily: "Bricolage", fontWeight: 800, fontSize: 13, color: C.ink }, `${BRAND_SHORT} `),
    text({ fontFamily: "Bricolage", fontWeight: 800, fontSize: 11, color: C.ink, backgroundColor: C.lime, borderRadius: 3, paddingHorizontal: 3 }, "AI"),
  );
}

/* --------------------------------- sections --------------------------------- */

function cover(a: AuditReport, opts: PdfOptions, namedAnswers: number) {
  const self = a.shareOfVoice.find((x) => x.self);
  const sovRank = self ? a.shareOfVoice.filter((x) => x.answers > self.answers).length + 1 : null;
  const read = a.sources.filter((x) => x.mentionsYou != null);
  const withYou = read.filter((x) => x.mentionsYou).length;
  const wrong = a.truth?.results.flatMap((r) => r.claims).filter((c) => c.verdict === "conflicts").length ?? 0;
  const asked = a.results.filter((r) => r.status !== "unavailable").map((r) => r.name);

  const tiles: [string, string][] = [
    [`${namedAnswers} of ${a.answersRead}`, "answers named you"],
    ...(self && sovRank ? ([[`${ordinal(sovRank)} of ${a.shareOfVoice.length}`, "businesses, by how often they’re named"]] as [string, string][]) : []),
    ...(read.length ? ([[`${withYou} of ${read.length}`, "source pages name you"]] as [string, string][]) : []),
    ...(a.truth?.results.length ? ([[String(wrong), wrong === 1 ? "claim contradicts your site" : "claims contradict your site"]] as [string, string][]) : []),
  ];

  const p = a.previous;
  const diff = p ? a.score - p.score : 0;

  return [
    view(
      { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 26 },
      wordmark(),
      text(s.small, `${opts.sample ? "Sample · " : ""}Run ${dateOf(a.generatedAt)}`),
    ),
    opts.sample
      ? view(
          { backgroundColor: C.grey, borderRadius: 6, padding: 9, marginBottom: 16 },
          text({ fontSize: 9, color: C.body }, bold("A sample audit for a made-up business. "), "The shop, its competitors and every result are invented. The format is exactly what customers get."),
        )
      : null,
    text(s.eyebrow, p ? "AI Visibility Audit · 30-day re-check" : "AI Visibility Audit"),
    text({ fontFamily: "Bricolage", fontWeight: 800, fontSize: 26, color: C.ink, marginTop: 6, lineHeight: 1.15 }, clean(a.domain)),
    text({ fontSize: 10.5, color: C.faint, marginTop: 3 }, clean(`${a.brand}${a.category && a.category !== "its category" ? ` · ${a.category}` : ""}`)),
    view(
      { flexDirection: "row", alignItems: "flex-end", marginTop: 18 },
      text({ fontFamily: "Bricolage", fontWeight: 800, fontSize: 56, color: C.ink, lineHeight: 1 }, String(a.score)),
      view(
        { marginLeft: 10, marginBottom: 6 },
        text({ fontSize: 10, color: C.faint }, "out of 100"),
        view({ flexDirection: "row", marginTop: 4 }, pill(a.grade, "lime", { fontSize: 9 })),
      ),
    ),
    text(
      { fontSize: 11.5, color: C.ink, marginTop: 14, lineHeight: 1.5 },
      bold(a.brand),
      ` was named in `,
      bold(`${namedAnswers} of ${a.answersRead}`),
      ` answers, across ${a.questions.length} buyer questions and ${a.checkedCount} AI assistants. ${verdictFor(a)}`,
    ),
    p
      ? view(
          { marginTop: 14, borderWidth: 1, borderColor: C.line, borderRadius: 8, padding: 12 },
          text({ fontSize: 11, fontWeight: 700, marginBottom: 6 }, "30 days on: what moved"),
          view(
            { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: C.line },
            text({ color: C.muted }, "Score"),
            text({ fontWeight: 700 }, `${p.score} → ${a.score} `, text({ color: diff >= 0 ? C.limeInk : C.badInk }, `(${diff > 0 ? `+${diff}` : diff})`)),
          ),
          view(
            { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
            text({ color: C.muted }, "Answers that named you"),
            text({ fontWeight: 700 }, `${p.namedAnswers} of ${p.answersRead} → ${namedAnswers} of ${a.answersRead}`),
          ),
          text({ ...s.small, marginTop: 4 }, `First audit: ${dateOf(p.at)}. Same questions, same assistants.`),
        )
      : null,
    view(
      { flexDirection: "row", marginTop: 16, marginHorizontal: -4 },
      ...tiles.map(([big, label]) =>
        view(
          { flex: 1, marginHorizontal: 4, backgroundColor: C.paper, borderRadius: 8, padding: 10 },
          text({ fontFamily: "Bricolage", fontWeight: 800, fontSize: 18, color: C.ink, lineHeight: 1.1 }, big),
          text({ fontSize: 8.5, color: C.muted, marginTop: 3 }, label),
        ),
      ),
    ),
    text({ ...s.small, marginTop: 10 }, `Asked: ${asked.join(", ")}. Each assistant got the same ${a.questions.length} questions, separately.`),
  ];
}

function assistants(a: AuditReport) {
  const counts = a.results.map((_, col) => {
    const cells = a.grid.map((row) => row[col]).filter((c) => c !== null);
    return { named: cells.filter((c) => c?.named).length, asked: cells.length };
  });
  const tones = toneCounts(a.grid);
  const toneRead = tones.positive + tones.neutral + tones.negative;
  const cell = (w: number | string, ...kids: Kids) => view({ width: w, paddingRight: 6 } as Style, ...kids);
  const headRow = view(
    { flexDirection: "row", paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.line },
    ...[["Assistant", "24%"], ["Result", "22%"], ["Named in", "24%"], ["Tone", "30%"]].map(([t, w]) => cell(w, text({ fontSize: 8, fontWeight: 700, color: C.muted }, t))),
  );
  const rows = a.results.map((r, col) => {
    const l = resultLabel(r);
    const t = toneLabel(r.tone);
    return h(
      View,
      { wrap: false, style: { flexDirection: "row", alignItems: "flex-start", paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: C.line } },
      cell("24%", text({ fontWeight: 700 }, r.name)),
      cell("22%", view({ flexDirection: "row" }, pill(l.text, l.named ? "good" : "plain"))),
      cell(
        "24%",
        text(
          { fontSize: 9, color: C.body },
          r.status === "unavailable" ? clean(r.note ?? "") : `${counts[col].named} of ${counts[col].asked} questions${r.rank != null ? ` · best #${r.rank}` : ""}`,
        ),
      ),
      cell("30%", t ? view({ flexDirection: "row" }, pill(t.text, t.kind)) : text({ fontSize: 9, color: C.faint }, l.named ? "Not read" : "—")),
    );
  });
  return [
    heading(1, "How each assistant answered"),
    headRow,
    ...rows,
    toneRead > 0
      ? text(
          { ...s.p, marginTop: 8 },
          `How the ${toneRead} answers that named you talked about you: `,
          bold(`${tones.positive} positive`),
          `, ${tones.neutral} neutral, `,
          tones.negative ? h(Text, { style: { fontWeight: 700, color: C.badInk } }, `${tones.negative} negative`) : "0 negative",
          ".",
        )
      : null,
    ...a.quotes.slice(0, 3).map((q) =>
      h(
        View,
        { wrap: false, style: { borderLeftWidth: 2.5, borderLeftColor: C.lime, paddingLeft: 9, marginTop: 8 } },
        text({ fontSize: 9.5, color: C.ink }, `“${clean(q.text)}”`),
        text({ ...s.small, marginTop: 2 }, clean(`${q.assistant} · asked “${q.question}”`)),
      ),
    ),
  ];
}

function gridCell(c: AuditCell) {
  if (!c) return text({ fontSize: 8, color: C.faint }, "n/a");
  if (!c.named) return text({ fontSize: 10, color: C.faint }, "—");
  const negative = c.tone === "negative";
  const fg = negative ? C.badInk : C.limeInk;
  return view(
    { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: negative ? C.badBg : C.limeSoft, borderRadius: 8, paddingVertical: 2, paddingHorizontal: 5 },
    c.rank != null ? text({ fontSize: 8, fontWeight: 700, color: fg }, `#${c.rank}`) : check(fg),
  );
}

function grid(a: AuditReport) {
  const colW = a.results.length ? `${Math.floor(44 / a.results.length)}%` : "11%";
  const anyNegative = a.grid.flat().some((c) => c?.named && c.tone === "negative");
  return [
    heading(2, "Question by question"),
    text({ ...s.small, marginBottom: 6 }, `#1 = named first · tick = named, position unclear · — = not named · n/a = no answer this time${anyNegative ? " · red = named in a negative light" : ""}`),
    view(
      { flexDirection: "row", paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.line },
      view({ width: "56%" }, text({ fontSize: 8, fontWeight: 700, color: C.muted }, "Question")),
      ...a.results.map((r) => view({ width: colW, alignItems: "center" }, text({ fontSize: 8, fontWeight: 700, color: C.muted }, SHORT[r.name] ?? r.name))),
    ),
    ...a.questions.map((q, i) =>
      h(
        View,
        { wrap: false, style: { flexDirection: "row", alignItems: "center", paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: C.line } },
        view({ width: "56%", paddingRight: 8 }, text({ fontSize: 9, color: C.ink }, clean(q))),
        ...(a.grid[i] ?? []).map((c) => view({ width: colW, alignItems: "center" }, gridCell(c))),
      ),
    ),
  ];
}

function voice(a: AuditReport) {
  const max = Math.max(1, ...a.shareOfVoice.map((x) => x.answers));
  return [
    heading(3, "Share of voice"),
    text({ ...s.p }, `How many of the ${a.answersRead} answers named each business.`),
    ...a.shareOfVoice.map((x) =>
      h(
        View,
        { wrap: false, style: { flexDirection: "row", alignItems: "center", paddingVertical: 3.5 } },
        view({ width: "34%", paddingRight: 8 }, text({ fontSize: 9.5, fontWeight: x.self ? 700 : 400, color: C.ink }, clean(`${x.name}${x.self ? " (you)" : ""}`))),
        view(
          { width: "50%", height: 9, backgroundColor: C.grey, borderRadius: 5 },
          view({
            width: `${Math.max(2, Math.round((x.answers / max) * 100))}%`,
            height: 9,
            borderRadius: 5,
            backgroundColor: x.self ? C.lime : C.bar,
            ...(x.self ? { borderWidth: 0.75, borderColor: C.ink } : {}),
          }),
        ),
        view({ width: "16%", alignItems: "flex-end" }, text({ fontSize: 9, color: C.muted }, `${x.answers} · ${pct(x.share)}`)),
      ),
    ),
  ];
}

function sources(a: AuditReport) {
  if (!a.sources.length) return [];
  const read = a.sources.filter((x) => x.mentionsYou != null);
  const withYou = read.filter((x) => x.mentionsYou).length;
  const lead = a.topCompetitors[0];
  const leadOn = lead ? read.filter((x) => x.mentions?.includes(lead)).length : 0;
  return [
    heading(4, "Why the assistants pick your competitors"),
    text(
      s.p,
      "These are the websites the assistants read before answering your buyers. ",
      ...(read.length
        ? [bold(`${withYou} of ${read.length}`), " we opened name you", ...(lead && leadOn > withYou ? ["; ", bold(lead), ` is on ${leadOn}`] : []), ". "]
        : []),
      "Getting onto the pages that don’t name you is the most direct way to change what the assistants say.",
    ),
    view(
      { flexDirection: "row", paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.line, marginTop: 4 },
      view({ width: "40%" }, text({ fontSize: 8, fontWeight: 700, color: C.muted }, "Website (answers it fed)")),
      view({ width: "20%" }, text({ fontSize: 8, fontWeight: 700, color: C.muted }, "Names you?")),
      view({ width: "40%" }, text({ fontSize: 8, fontWeight: 700, color: C.muted }, "Names instead")),
    ),
    ...a.sources.map((x) =>
      h(
        View,
        { wrap: false, style: { flexDirection: "row", alignItems: "flex-start", paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: C.line } },
        view({ width: "40%", paddingRight: 6 }, text({ fontSize: 9.5, fontWeight: 700 }, clean(x.domain), text({ fontWeight: 400, color: C.faint }, `  ×${x.count}`))),
        view(
          { width: "20%", flexDirection: "row" },
          x.mentionsYou === true ? pill("Yes", "good") : x.mentionsYou === false ? pill("No", "bad") : text({ fontSize: 8.5, color: C.faint }, "Not checked"),
        ),
        view({ width: "40%" }, text({ fontSize: 9, color: C.body }, x.mentions?.length ? clean(x.mentions.join(", ")) : "—")),
      ),
    ),
    text({ ...s.small, marginTop: 6 }, a.selfCited ? "Your own website was also one of the sources: keep it current, the assistants are reading it." : "Your own website wasn’t among the sources for any answer."),
  ];
}

function facts(a: AuditReport) {
  const t = a.truth;
  if (!t?.results.length) return [];
  const order = { conflicts: 0, not_on_site: 1, matches: 2 } as const;
  const wrong = t.results.flatMap((r) => r.claims).filter((c) => c.verdict === "conflicts").length;
  return [
    heading(5, "What the assistants believe about you"),
    text(
      s.p,
      t.siteRead
        ? wrong
          ? `We asked each assistant to describe your business, then checked every claim against your website. ${wrong} ${wrong === 1 ? "claim contradicts" : "claims contradict"} your site: that is what buyers are being told.`
          : "We asked each assistant to describe your business, then checked every claim against your website. Nothing contradicted it."
        : "We asked each assistant to describe your business. Your homepage couldn’t be read, so these claims are unchecked: read them for anything wrong.",
    ),
    ...t.results.map((r, i) =>
      view(
        { marginTop: i ? 10 : 4 },
        h(
          View,
          { wrap: false, minPresenceAhead: 40 },
          text({ fontSize: 10.5, fontWeight: 700 }, clean(r.assistant)),
          text({ fontSize: 9.5, color: C.body, marginTop: 2, marginBottom: 4 }, clean(r.summary)),
        ),
        ...[...r.claims]
          .sort((x, y) => order[x.verdict] - order[y.verdict])
          .slice(0, 6)
          .map((c) =>
            h(
              View,
              { wrap: false, style: { flexDirection: "row", paddingVertical: 3 } },
              view(
                { width: 72, flexDirection: "row" },
                c.verdict === "conflicts" ? pill("Wrong", "bad") : c.verdict === "matches" ? pill("Right", "good") : pill("Not on site", "plain"),
              ),
              view(
                { flex: 1 },
                text({ fontSize: 9.5, color: C.ink }, clean(c.claim)),
                c.verdict === "conflicts" && c.siteSays ? text({ fontSize: 8.5, color: C.muted, marginTop: 1 }, clean(`Your site says: ${c.siteSays}`)) : null,
              ),
            ),
          ),
      ),
    ),
  ];
}

function plan(a: AuditReport) {
  return [
    heading(6, "Your fix plan"),
    text({ ...s.p }, "In order: the change that moves the most answers first."),
    ...fixesFor(a, 5).map((f, i) =>
      h(
        View,
        { wrap: false, style: { flexDirection: "row", marginTop: i ? 8 : 2 } },
        view(
          { width: 18, height: 18, borderRadius: 9, backgroundColor: C.lime, alignItems: "center", justifyContent: "center", marginRight: 9 },
          text({ fontSize: 9, fontWeight: 700, color: C.ink, lineHeight: 1 }, String(i + 1)),
        ),
        view({ flex: 1 }, text({ fontSize: 10.5, fontWeight: 700 }, clean(f.title)), text({ fontSize: 9.5, color: C.body, marginTop: 2 }, clean(f.body))),
      ),
    ),
  ];
}

const CODE_SIZE = 7.5;
/** Space Mono advances 0.612em; the page is 512pt wide inside its margins, the block pads 10pt a side. */
const CODE_COLS = Math.floor((612 - 100 - 20) / (CODE_SIZE * 0.612));

function code(src: string) {
  return view(
    { backgroundColor: C.grey, borderWidth: 1, borderColor: C.line, borderRadius: 6, paddingVertical: 8, paddingHorizontal: 10, marginTop: 5 },
    ...wrapCode(src, CODE_COLS).map((line) => text({ fontFamily: "SpaceMono", fontSize: CODE_SIZE, lineHeight: 1.45, color: C.ink }, line || " ")),
  );
}

function kit(a: AuditReport, opts: PdfOptions) {
  const k = a.kit;
  if (!k) {
    return opts.kitElsewhere
      ? [heading(7, "Your fixes, written and ready to paste"), text(s.p, "They are in your audit email: llms.txt and the structured data are attached to it as files, and the five answers are in the email itself.")]
      : [];
  }
  const sub = (t: string) => h(Text, { style: { fontSize: 11, fontWeight: 700, color: C.ink, marginTop: 12, lineHeight: 1.45 }, minPresenceAhead: 60 }, t);
  return [
    heading(7, "Your fixes, written and ready to paste"),
    text(
      s.p,
      k.fromSite
        ? "Written from your own website, nothing invented. Anything in [brackets] needs a fact only you have."
        : "We couldn’t read your homepage, so these are templates: fill in the [brackets].",
    ),
    sub("1. llms.txt"),
    text({ ...s.small }, `Upload as ${clean(a.domain)}/llms.txt: a plain summary written for AI assistants.`),
    code(k.llmsTxt),
    sub("2. Structured data (JSON-LD)"),
    text({ ...s.small }, "Paste into your homepage’s <head>. It tells machines who you are and answers your buyers’ questions."),
    code(`<script type="application/ld+json">\n${k.jsonLd}\n</script>`),
    sub("3. Five answers to publish on your site"),
    text({ ...s.small, marginBottom: 4 }, "The questions the assistants most often left you out of, answered from your site."),
    ...k.faqs.map((f) =>
      h(
        View,
        { wrap: false, style: { marginTop: 6 } },
        text({ fontSize: 10, fontWeight: 700 }, clean(f.question)),
        text({ fontSize: 9.5, color: C.body, marginTop: 1 }, clean(f.answer)),
      ),
    ),
    ...(k.missingFacts.length
      ? [sub("4. Missing from your website"), text(s.p, "Buyers ask about these and your site doesn’t say: ", bold(k.missingFacts.join(" · ")), ". Add them and the assistants have something to quote.")]
      : []),
  ];
}

function recheck(a: AuditReport, opts: PdfOptions) {
  const contact = `${SITE_URL}/contact`;
  return [
    heading(8, a.previous ? "What next" : "Your 30-day re-check"),
    a.previous
      ? text(s.p, "This was your 30-day re-check: the same questions to the same assistants, compared with your first audit on the first page.")
      : text(
          s.p,
          "30 days after this audit, one click re-runs the same questions on the same assistants and shows you then vs now: score, answers, sources. The link is in your audit email, and it opens on day 30, once your fixes have had time to reach the assistants.",
        ),
    text(s.p, "Rather we made these fixes for you? That is our done-for-you service. Reply to your audit email, or write to us at ", h(Link, { src: contact, style: { color: C.limeInk } }, contact.replace(/^https?:\/\//, "")), "."),
    opts.viewUrl
      ? text({ ...s.small, marginTop: 4 }, "This audit online, to share or come back to: ", h(Link, { src: opts.viewUrl, style: { color: C.limeInk } }, "open it in your browser"), ".")
      : null,
  ];
}

/* --------------------------------- document --------------------------------- */

export type PdfOptions = {
  /** The audit's own web page, linked from the last section. */
  viewUrl?: string | null;
  /** The made-up sample: says so on the first page and in the footer. */
  sample?: boolean;
  /** The fixes were left out of this copy (a trimmed link); say where they are. */
  kitElsewhere?: boolean;
};

export function auditDocument(a: AuditReport, opts: PdfOptions = {}): ReactElement {
  const namedAnswers = a.grid.flat().filter((c) => c?.named).length;
  const title = `AI Visibility Audit: ${a.domain}`;
  const footer = h(
    View,
    { fixed: true, style: { position: "absolute", left: 50, right: 50, bottom: 26, flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: C.line, paddingTop: 7 } },
    text({ fontSize: 7.5, color: C.faint }, clean(`${BRAND} · ${opts.sample ? "Sample " : ""}AI Visibility Audit · ${a.domain} · ${dateOf(a.generatedAt)}`)),
    h(Text, { style: { fontSize: 7.5, color: C.faint }, render: ({ pageNumber, totalPages }: { pageNumber: number; totalPages: number }) => `Page ${pageNumber} of ${totalPages}` }),
  );
  return h(
    Document,
    { title, author: BRAND, subject: `How ChatGPT, Gemini, Claude and Grok answer buyers' questions about ${a.domain}`, creator: BRAND, producer: BRAND, language: "en-US" },
    h(
      Page,
      { size: "LETTER", style: s.page, wrap: true },
      ...cover(a, opts, namedAnswers),
      ...assistants(a),
      ...grid(a),
      ...voice(a),
      ...sources(a),
      ...facts(a),
      ...plan(a),
      ...kit(a, opts),
      ...recheck(a, opts),
      footer,
    ),
  );
}

/** The audit as PDF bytes. Throws if it can't be drawn: callers decide whether that matters. */
export async function renderAuditPdf(a: AuditReport, opts: PdfOptions = {}): Promise<Buffer> {
  registerFonts();
  return renderToBuffer(auditDocument(a, opts) as Parameters<typeof renderToBuffer>[0]);
}

export { auditPdfName } from "./name";
