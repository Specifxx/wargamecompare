// The takeover pop-up's tiles (components/SiteTakeover.tsx; owner, 2026-12-18: "make it target the more popular sealed products").
// Server-only (reads data/ through lib/data.ts), computed once per region at render and handed to the browser as props: the pop-up
// never fetches. eBay only (Games Workshop has no TCGplayer, and never Amazon in a pop-up).
//
//   • Sealed boxes only: the top army sets, battleforces, bundles and starter sets first (the dearest boxes, the biggest commission),
//     then Combat Patrols and Spearheads, then the other boxes. Never a single miniature, a paint, a tool, a book or terrain.
//   • Inside each tier, the home pages' demand order (lib/home-demand.ts: visitors' views and buy clicks, then value), in stock at a
//     store in the region, and only with a live eBay listing (its photo and delivered Buy It Now price), tagged `takeover-ebay`.
import { ebayFor, summariesFor, type Summary } from "./data";
import { ebayAffiliateUrl } from "./affiliate";
import { rankSummaries } from "./home-demand";
import { formatPrice, REGIONS, type Region } from "./regions";
import { KIT } from "./takeover-kit";

export interface TakeoverTile {
  key: string;
  href: string;
  image: string | null;
  name: string;
  price?: string | null;
}

/** The product types the pop-up shows, best first: boxes and bundles, then patrols. Anything else is never shown. */
export const TAKEOVER_TIERS: readonly (readonly string[])[] = [["army-sets", "starter-sets"], ["combat-patrols"]];

/** The tier of a product type (0 = boxes and bundles), or -1 when the pop-up never shows it. Pure. */
export function takeoverTier(type: string): number {
  return TAKEOVER_TIERS.findIndex((t) => t.includes(type));
}

/** How many of the first tiles go to boxes and bundles before the patrols get a turn. */
export const BOX_SLOTS = 5;

/**
 * Sealed summaries in stock: the top BOX_SLOTS boxes and bundles first, then the patrols, then the other boxes, each in the order
 * given (already demand-ranked). Pure.
 */
export function takeoverOrder(ranked: readonly Summary[]): Summary[] {
  const sealed = ranked.filter((s) => s.inStock > 0 && takeoverTier(s.product.type) >= 0);
  const boxes = sealed.filter((s) => takeoverTier(s.product.type) === 0);
  const rest = sealed.filter((s) => takeoverTier(s.product.type) > 0);
  return [...boxes.slice(0, BOX_SLOTS), ...rest, ...boxes.slice(BOX_SLOTS)];
}

const cache = new Map<Region, TakeoverTile[]>();
export function takeoverTilesFor(region: Region): TakeoverTile[] {
  const hit = cache.get(region);
  if (hit) return hit;
  const out: TakeoverTile[] = [];
  for (const s of takeoverOrder(rankSummaries(summariesFor(region)))) {
    const e = ebayFor(s.product.id, region);
    if (!e || !e.i) continue;
    out.push({
      key: s.product.id,
      href: ebayAffiliateUrl(e.u, region, "takeover-ebay"),
      image: e.i,
      name: s.product.name,
      price: formatPrice(e.p + (e.sh ?? 0), region),
    });
    if (out.length >= KIT.SHOW) break;
  }
  cache.set(region, out);
  return out;
}

export function allTakeoverTiles(): Record<Region, TakeoverTile[]> {
  return Object.fromEntries((Object.keys(REGIONS) as Region[]).map((r) => [r, takeoverTilesFor(r)])) as Record<Region, TakeoverTile[]>;
}
