/**
 * The small, self-contained pages behind the owner's one-click links (run an
 * audit, re-run a scan). Plain HTML with inline styles: they open from an
 * email, need no app shell, and must never be indexed.
 */
import { BRAND, BRAND_SHORT } from "./theme";

export const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function ownerPage(title: string, body: string, status = 200): Response {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(title)} · ${esc(BRAND)}</title></head>
<body style="margin:0;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
<main style="max-width:560px;margin:0 auto;padding:56px 20px;">
<div style="font-size:17px;font-weight:800;margin-bottom:22px;">${esc(BRAND_SHORT)} <span style="background:#c4b5fd;padding:1px 5px;border-radius:4px;">AI</span></div>
<div style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:28px 26px;">
<h1 style="font-size:23px;line-height:1.25;margin:0 0 14px;">${esc(title)}</h1>${body}</div></main></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );
}

/** A paragraph. The html is trusted: escape anything that came from a visitor first. */
export const p = (html: string) => `<p style="font-size:15.5px;line-height:1.6;margin:0 0 12px;">${html}</p>`;

/** Label/value rows; values are escaped here. */
export function detailRows(rows: [string, string | null | undefined][]): string {
  return `<table style="width:100%;border-collapse:collapse;margin:6px 0 18px;font-size:14.5px;">
${rows
  .filter(([, v]) => v)
  .map(
    ([k, v], i) =>
      `<tr><td style="padding:8px 0;color:#5b6577;${i === 0 ? "width:120px;" : ""}border-top:1px solid #e2e8f0;">${esc(k)}</td><td style="padding:8px 0;border-top:1px solid #e2e8f0;">${i === 0 ? `<strong>${esc(v)}</strong>` : esc(v)}</td></tr>`,
  )
  .join("\n")}
</table>`;
}

/** A form that POSTs the token back: only a deliberate click spends money or sends mail. */
export const confirmButton = (action: string, token: string, label: string, extra: Record<string, string> = {}) =>
  `<form method="post" action="${esc(action)}"><input type="hidden" name="t" value="${esc(token)}">${Object.entries(extra)
    .map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`)
    .join("")}
<button type="submit" style="margin-top:8px;background:#0f172a;color:#fff;border:0;border-radius:11px;padding:14px 22px;font-size:15px;font-weight:700;cursor:pointer;">${esc(label)}</button></form>`;
