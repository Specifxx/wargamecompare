import { FACTIONS, SYSTEMS, TYPES } from "@/lib/catalog";
import { COMPARE_PAGES, compareItems } from "@/lib/compare-pages";
import { demandProductIds, lastMoved, meta, product, summariesFor } from "@/lib/data";
import { GUIDES } from "@/lib/guides";
import { detailIndexed, hubIndexable, sitemapProducts } from "@/lib/index-tiers";
import { REGION_LIST, isRegion, type Region } from "@/lib/regions";
import { SITE_URL } from "@/lib/site";
import { storesInMarket } from "@/lib/stores";
import { withoutOffSeasonSales } from "@/lib/sale-seasons";
import { offeredToGoogle } from "@/lib/sitemap-rules";
import { pathInGoogleCore, productInGoogleCore } from "@/lib/google-core";

// Only pages that pass their index tier (lib/index-tiers.ts): a new domain should spend Google's crawl on real comparisons.
// One file per region plus one for the site pages, listed by the index at /sitemap.xml (SEO audit 2026-11-03: the single
// file had 14,000+ URLs; every part stays well under 10,000 and Google's 50,000 limit).

export interface SitemapUrl {
  url: string;
  lastModified?: string;
}

/** The parts the index lists: `site`, then one per region. */
export function sitemapParts(): string[] {
  return ["site", ...REGION_LIST.map((r) => r.region)];
}

export function sitemapPart(part: string): SitemapUrl[] | null {
  const today = new Date().toISOString().slice(0, 10);
  return everyPage(part)?.filter((e) => offeredToGoogle(new URL(e.url).pathname, today)) ?? null;
}

/** What Google reads of a part: the core (lib/google-core.ts). /sitemaps/<part>.xml serves this; IndexNow sends the others the full part. */
export function googleSitemapPart(part: string): SitemapUrl[] | null {
  return sitemapPart(part)?.filter((e) => {
    const path = new URL(e.url).pathname;
    const [region, section, id] = path.split("/").filter(Boolean);
    return pathInGoogleCore(path) && (section !== "p" || productInGoogleCore(region, product(id)?.type));
  }) ?? null;
}

function everyPage(part: string): SitemapUrl[] | null {
  const lastModified = meta().updatedAt || undefined;
  if (part === "site") {
    return [
      { url: SITE_URL, lastModified },
      ...["/about", "/creators", "/embed", "/price-report", "/is-this-a-good-price", "/affiliate-disclosure", "/how-we-pick-stores", "/list-your-store"].map((p) => ({ url: `${SITE_URL}${p}` })),
    ];
  }
  if (!isRegion(part)) return null;
  const region: Region = part;
  const r = REGION_LIST.find((x) => x.region === region)!;
  const out: SitemapUrl[] = [];
  const all = summariesFor(region);
  // Only the lists rebuilt from each day's prices carry the import's date. A product is dated the day its cheapest price here last
  // moved, a hub by its newest product, and a guide or shop page not at all: "today" on every address teaches Google to ignore dates.
  const at = (p: string, date: string | undefined = lastModified) => out.push({ url: `${SITE_URL}/${region}${p}`, ...(date ? { lastModified: date } : {}) });
  const undated = (p: string) => out.push({ url: `${SITE_URL}/${region}${p}` });
  const moved = (s: (typeof all)[number]) => lastMoved(s.product.id, region);
  const hub = (p: string, items: typeof all) => {
    if (!hubIndexable(items)) return;
    const newest = items.map(moved).filter((d): d is string => !!d).sort().at(-1);
    if (newest) at(p, newest);
    else undated(p);
  };
  at("");
  at("/deals");
  at("/pre-orders");
  at("/new-releases");
  at("/black-friday");
  at("/cyber-monday");
  for (const p of withoutOffSeasonSales(["/boxing-day", "/january-sales"], new Date().toISOString().slice(0, 10))) at(p);
  undated("/stores");
  undated("/guides");
  // Product and guide pages only where they are indexed (INDEXED_DETAIL_REGIONS, 2026-11-08).
  if (detailIndexed(region)) for (const g of GUIDES) undated(`/guides/${g.slug}`);
  for (const s of storesInMarket(r.market)) if (all.filter((x) => x.bestStore === s.key && x.stores >= 2).length >= 6) undated(`/stores/${s.key}`);
  for (const s of SYSTEMS) hub(`/game/${s.slug}`, all.filter((x) => x.product.system === s.slug));
  // "Compare [thing] prices" landing pages (lib/compare-pages.ts): a hub earns its place the same way a game hub does.
  for (const p of COMPARE_PAGES) if (hubIndexable(compareItems(p, region))) at(`/${p.slug}`);
  for (const f of FACTIONS) hub(`/faction/${f.slug}`, all.filter((x) => x.product.faction === f.slug));
  for (const t of TYPES) hub(`/type/${t.slug}`, all.filter((x) => x.product.type === t.slug));
  // At most SITEMAP_PRODUCTS per region (SEO-5): demand first, then the most widely stocked.
  if (detailIndexed(region)) for (const s of sitemapProducts(all, demandProductIds())) {
    const day = moved(s);
    if (day) at(`/p/${s.product.id}`, day);
    else undated(`/p/${s.product.id}`);
  }
  return out;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function urlsetXml(urls: SitemapUrl[]): string {
  const rows = urls.map((u) => `<url><loc>${esc(u.url)}</loc>${u.lastModified ? `<lastmod>${esc(u.lastModified)}</lastmod>` : ""}</url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`;
}

export function sitemapIndexXml(): string {
  const lastModified = meta().updatedAt || undefined;
  const rows = sitemapParts().map((p) => `<sitemap><loc>${SITE_URL}/sitemaps/${p}.xml</loc>${lastModified ? `<lastmod>${esc(lastModified)}</lastmod>` : ""}</sitemap>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</sitemapindex>\n`;
}
