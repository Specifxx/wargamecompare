// What the Gold tools read on THIS site (lib/gold-file.ts): the listed products, each store's row today, and how a product is
// linked. Independent stores only, in the market's own currency. Server-only.
import { SYSTEM_BY_SLUG, FACTION_BY_SLUG } from "./catalog";
import { allProducts, offersFor } from "./data";
import type { GoldProduct } from "./gold-file";
import { REGION_LIST, type Market } from "./regions";
import { STORE_BY_KEY } from "./stores";

export type GoldMarket = Market;
export interface GoldOffer {
  source: string;
  market: GoldMarket;
  cents: number;
  inStock: boolean;
}
export const GOLD_MARKETS: readonly GoldMarket[] = REGION_LIST.map((r) => r.market);
export const GOLD_CURRENCY = Object.fromEntries(REGION_LIST.map((r) => [r.market, r.currency])) as Record<GoldMarket, string>;
/** A single paint pot is not what the tools are for. */
export const GOLD_KIND_MIN = 1000;
/** The market's own path goes in front in the browser (lib/plan-config.ts itemHref). */
export const GOLD_HREF = (id: string) => `/p/${id}`;
export const goldStoreName = (key: string) => STORE_BY_KEY.get(key)?.name ?? key;

export function goldProducts(): GoldProduct[] {
  return allProducts().map((p) => ({
    id: p.id,
    name: p.name,
    image: p.image,
    set: (p.faction && FACTION_BY_SLUG.get(p.faction)?.name) || (p.system && SYSTEM_BY_SLUG.get(p.system)?.name) || null,
    offers: REGION_LIST.flatMap((r) => offersFor(p.id, r.region).filter((o) => STORE_BY_KEY.has(o.s)).map((o) => ({ source: o.s, market: r.market, cents: o.p, inStock: o.in }))),
  }));
}
