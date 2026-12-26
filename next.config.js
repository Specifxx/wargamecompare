/** @type {import('next').NextConfig} */

// Safe defaults on every response. CSP is report-only: product photos are hotlinked from many store CDNs.
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Content-Security-Policy-Report-Only", value: "default-src 'self'; img-src https: data:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://riftcompare.com https://vitals.vercel-insights.com https://api.github.com https://raw.githubusercontent.com; frame-ancestors 'self'; object-src 'none'" },
];

// PAGES ARE CACHED BY VERCEL'S CDN FOR A DAY, NOT ISR (the sister sites' lesson, DECISIONS.md "Pages are CDN-cached,
// not ISR"): every data page is force-dynamic, and this header keeps its response at the CDN. The data changes only with
// a release, and a release empties the CDN. Safe because no page reads a cookie, a header or the session.
const CDN_CACHE = "public, s-maxage=86400, stale-while-revalidate=86400";
const CDN_PAGES = ["/premium/:tool", "/", "/boxing-day", "/:region(uk|au|nz|ca|us)", "/:region(uk|au|nz|ca|us)/:path*", "/sitemap.xml", "/sitemaps/:path*", "/robots.txt", "/llms.txt", "/about", "/privacy", "/terms", "/affiliate-disclosure", "/contact", "/creators", "/forum", "/forum/:path*", "/embed", "/embed/:path*", "/price-report", "/is-this-a-good-price", "/how-we-pick-stores", "/our-sites", "/premium", "/premium/return", "/account", "/account/verify", "/watches"];

module.exports = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Store photos are plain <img> tags on the stores' own CDNs: never Vercel Image Optimization, which is metered.
  images: { unoptimized: true },
  // The public data files ride with every server function, which reads them instead of a database. The per-store cache
  // (data/cache) is the importer's alone and is NOT bundled.
  experimental: { outputFileTracingIncludes: { "/**": ["./data/*.json", "./data/gold/gold-*.json", "./data/focus/*.json", "./data/family/family-cluster.json", "./data/amazon-live/*.json"] } },
  // The shared account and alert service, on THIS site's own address (owner, 2026-11-19: sign-in never sends a visitor to another
  // site). Vercel proxies these three paths to the service; the browser's address bar never leaves this site. Only these paths.
  async redirects() {
    return [
      // The Vercel project alias wargamecompare.vercel.app 308s to https://wargamecompare.com (AEO audit, 2026-12-18: it served the whole
      // site as a duplicate host). Only the project's own alias: deployment URLs keep serving, and /api/* is never redirected.
      { source: "/", has: [{ type: "host", value: "wargamecompare\\.vercel\\.app" }], destination: "https://wargamecompare.com/", permanent: true },
      { source: "/:path((?!api/).+)", has: [{ type: "host", value: "wargamecompare\\.vercel\\.app" }], destination: "https://wargamecompare.com/:path", permanent: true },
      // Names AI assistants try on every site, every day (2026-12-22): the page here that answers them.
      { source: "/llms-full.txt", destination: "/llms.txt", permanent: true },
      { source: "/:path(methodology|how-it-works|how-we-compare)", destination: "/about", permanent: true },
    ];
  },
  async rewrites() {
    return [
      { source: "/account-service/alerts/:path(confirm|manage|unsubscribe)", destination: "https://riftcompare.com/api/sister-alerts/:path" },
      { source: "/account-service/oauth/:provider(google|discord)", destination: "https://riftcompare.com/api/sister-premium/oauth/:provider" },
      { source: "/account-service/oauth/:provider(google|discord)/callback", destination: "https://riftcompare.com/api/auth/oauth/:provider/callback" },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // The embeddable widgets (DECISIONS.md, "Free price widgets", 2026-11-02) are framed on other sites: these override the
      // SAMEORIGIN and report-only frame-ancestors above, for /embed/:path+ only (never /embed itself).
      { source: "/embed/:path+", headers: [{ key: "X-Frame-Options", value: "ALLOWALL" }, { key: "Content-Security-Policy", value: "frame-ancestors *" }] },
      ...CDN_PAGES.map((source) => ({ source, headers: [{ key: "Vercel-CDN-Cache-Control", value: CDN_CACHE }] })),
    ];
  },
};
