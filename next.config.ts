import type { NextConfig } from "next";

/** Baseline security headers applied to every response. */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  /**
   * The audit PDF (src/lib/pdf/audit-pdf.ts) and the share pictures
   * (src/lib/share-card.tsx) read their fonts from disk when they draw. The
   * tracer can't follow a path built from process.cwd(), so the routes that
   * draw on request name the font files here, or they would be missing from
   * the deployed function. Every other share picture is drawn at build.
   */
  outputFileTracingIncludes: {
    "/api/audit": ["./src/lib/pdf/fonts/*.ttf"],
    "/audit/*/pdf": ["./src/lib/pdf/fonts/*.ttf"],
    "/sample-audit/pdf": ["./src/lib/pdf/fonts/*.ttf"],
    "/r/*/opengraph-image": ["./src/lib/pdf/fonts/*.ttf"],
  },
  /**
   * Permanent redirects for pages folded into others.
   *
   * Each pair below was two pages chasing one query — classic
   * cannibalisation, where neither ranks because the site competes with
   * itself. Folding them together concentrates the signal; the 301s carry
   * whatever authority the old URLs had, and stop anyone who bookmarked or
   * linked them from hitting a 404.
   */
  async redirects() {
    return [
      // "GEO vs SEO" and "AEO vs SEO" are the same comparison in different
      // acronyms. The article is the fuller treatment, so it wins.
      { source: "/resources/geo-vs-seo", destination: "/resources/aeo-vs-seo", permanent: true },
      // The hand-written guide's own structured data was titled "How to Get
      // Cited by AI Assistants" — the exact article it duplicated.
      {
        source: "/resources/ai-visibility-guide",
        destination: "/resources/how-to-get-cited-by-ai-assistants",
        permanent: true,
      },
      // What the platform does and how it works are one story, not two pages.
      { source: "/how-it-works", destination: "/platform", permanent: true },
      // Press facts belong with the company they describe.
      { source: "/press", destination: "/company", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // llms.txt is meant to be read by AI systems and humans alike.
      {
        source: "/llms.txt",
        headers: [{ key: "Content-Type", value: "text/plain; charset=utf-8" }],
      },
    ];
  },
};

export default nextConfig;
