/**
 * Via — the TownTalk AI character: an AI answer bubble with a highlighter,
 * whose whole job is making sure the answer says your name. "Via" is its name
 * in the code only (it came from the brand's first name); what visitors read
 * or hear calls it "our mascot", never by name.
 *
 * Every pose is plain SVG markup built from the same parts, so the site, the
 * PNGs used in emails and any future social images all draw the same
 * character. No ids anywhere (several Vias can share a page), no gradients,
 * three colours. Motion lives in globals.css under `.via-anim` and is off
 * under prefers-reduced-motion.
 */

export type ViaPose = "wave" | "scan" | "celebrate" | "think" | "lost" | "avatar";

const INK = "#15171c";
const LIME = "#c8ff4d";

const BODY =
  "M92 52 H150 A46 46 0 0 1 196 98 V124 A46 46 0 0 1 150 170 H114 L74 202 L94 170 H92 A46 46 0 0 1 46 124 V98 A46 46 0 0 1 92 52 Z";

const shadow = (cls = "") =>
  `<ellipse class="via-shadow ${cls}" cx="124" cy="224" rx="56" ry="7" fill="${INK}" opacity=".1"/>`;

const body = () => `<path d="${BODY}" fill="#fff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;

const cheeks = () =>
  `<ellipse cx="86" cy="124" rx="9" ry="5.5" fill="${LIME}"/><ellipse cx="156" cy="124" rx="9" ry="5.5" fill="${LIME}"/>`;

const eyesOpen = (dx = 0, dy = 0, cls = "via-blink") => `<g class="${cls}">
  <ellipse cx="${102 + dx}" cy="${104 + dy}" rx="7.5" ry="10" fill="${INK}"/>
  <ellipse cx="${140 + dx}" cy="${104 + dy}" rx="7.5" ry="10" fill="${INK}"/>
  <circle cx="${104.5 + dx}" cy="${100 + dy}" r="2.6" fill="#fff"/>
  <circle cx="${142.5 + dx}" cy="${100 + dy}" r="2.6" fill="#fff"/>
</g>`;

const eyesHappy = () =>
  `<path d="M94 106 q8 -11 16 0 M132 106 q8 -11 16 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`;

const MOUTH = {
  smile: `<path d="M107 128 q14 12 28 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  open: `<path d="M103 124 q18 24 36 0 Z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="121" cy="134" rx="7" ry="3.6" fill="${LIME}"/>`,
  o: `<ellipse cx="121" cy="131" rx="5" ry="6" fill="${INK}"/>`,
  hmm: `<path d="M110 131 q5.5 -4 11 0 t11 0" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,
  worried: `<path d="M108 134 q13 -9 26 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
};

/** The highlighter in the right hand, held up and ready. */
const marker = (x = 218, y = 84, angle = -30) => `<g transform="rotate(${angle} ${x} ${y})">
  <rect x="${x - 9}" y="${y - 38}" width="18" height="44" rx="5" fill="${LIME}" stroke="${INK}" stroke-width="4"/>
  <rect x="${x - 9}" y="${y + 2}" width="18" height="8" rx="2" fill="${INK}"/>
  <path d="M${x - 6} ${y - 38} L${x} ${y - 50} L${x + 6} ${y - 38} Z" fill="${INK}"/>
</g>`;

const arm = (d: string, cls = "") =>
  `<path class="${cls}" d="${d}" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/>`;

const hand = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="7.5" fill="${INK}"/>`;

/** A four-point sparkle. */
const sparkle = (x: number, y: number, s: number, cls: string) =>
  `<path class="${cls}" d="M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z" fill="${LIME}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;

const POSES: Record<ViaPose, () => string> = {
  // Hello: highlighter in one hand, waving with the other.
  wave: () => `${shadow()}<g class="via-bob">
  <g class="via-wave-arm">${arm("M50 116 C36 110 30 98 28 86")}${hand(28, 84)}</g>
  ${arm("M194 118 C210 112 214 100 216 90")}${marker()}
  ${body()}${cheeks()}${eyesOpen()}${MOUTH.smile}
</g>`,

  // Working: eyes scanning, "typing" above — the scan is in progress.
  scan: () => `${shadow()}<g class="via-bob">
  <circle class="via-dot via-dot1" cx="104" cy="30" r="5.5" fill="${INK}"/>
  <circle class="via-dot via-dot2" cx="121" cy="30" r="5.5" fill="${INK}"/>
  <circle class="via-dot via-dot3" cx="138" cy="30" r="5.5" fill="${INK}"/>
  ${arm("M50 120 C38 126 34 138 36 150")}${hand(36, 152)}
  ${arm("M194 118 C210 112 214 100 216 90")}${marker()}
  ${body()}${cheeks()}${eyesOpen(0, 0, "via-blink via-look")}${MOUTH.o}
</g>`,

  // Good news: both arms up, highlighter raised, sparkles.
  celebrate: () => `${shadow("via-hop-shadow")}<g class="via-hop">
  ${sparkle(30, 62, 11, "via-spark via-spark1")}
  ${sparkle(214, 150, 9, "via-spark via-spark2")}
  ${sparkle(40, 168, 7, "via-spark via-spark3")}
  ${arm("M52 98 C38 86 34 70 36 56")}${hand(36, 54)}
  ${arm("M190 92 C202 80 206 66 206 54")}${marker(208, 44, 18)}
  ${body()}${cheeks()}${eyesHappy()}${MOUTH.open}
</g>`,

  // Thinking: hand under the chin, a thought rising.
  think: () => `${shadow()}<g class="via-bob">
  <circle class="via-thought via-thought1" cx="190" cy="50" r="4.5" fill="#fff" stroke="${INK}" stroke-width="3"/>
  <circle class="via-thought via-thought2" cx="204" cy="34" r="7" fill="#fff" stroke="${INK}" stroke-width="3"/>
  <circle class="via-thought via-thought3" cx="222" cy="14" r="10" fill="#fff" stroke="${INK}" stroke-width="3"/>
  ${arm("M50 120 C38 126 34 138 36 150")}${hand(36, 152)}
  ${body()}
  ${arm("M194 128 C208 156 180 186 144 180")}${hand(140, 179)}
  ${cheeks()}${eyesOpen(3, -4)}${MOUTH.hmm}
</g>`,

  // 404: holding a map upside-down-ish, slightly worried.
  lost: () => `${shadow()}<g class="via-sway">
  <text x="200" y="50" style="font-family:var(--font-display),'Bricolage Grotesque',system-ui,sans-serif;font-weight:800" font-size="40" fill="${INK}">?</text>
  ${body()}${cheeks()}${eyesOpen(0, 4)}${MOUTH.worried}
  ${arm("M50 130 C44 150 56 168 72 172")}
  ${arm("M194 130 C200 150 188 168 172 172")}
  <g transform="rotate(-6 122 190)">
    <rect x="62" y="158" width="120" height="62" rx="6" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <path d="M102 160 V218 M142 160 V218" stroke="${INK}" stroke-opacity=".25" stroke-width="2"/>
    <path d="M74 206 C92 196 98 178 118 182 S150 202 168 172" stroke="${LIME}" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="2 9"/>
    <path d="M162 166 l10 10 M172 166 l-10 10" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  </g>
  ${hand(72, 172)}${hand(172, 172)}
</g>`,

  // Just the face — favicons, avatars, email headers.
  avatar: () => `${body()}${cheeks()}${eyesOpen()}${MOUTH.smile}`,
};

export function viaSvg(pose: ViaPose): { viewBox: string; inner: string } {
  return {
    viewBox: pose === "avatar" ? "36 42 170 170" : "0 0 240 240",
    inner: POSES[pose](),
  };
}

/** A complete standalone <svg> string, for scripts and image rendering. */
export function viaSvgDocument(pose: ViaPose, size: number): string {
  const { viewBox, inner } = viaSvg(pose);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${size}" height="${size}">${inner}</svg>`;
}
