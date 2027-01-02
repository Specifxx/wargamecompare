// One region's price list as plain data, shared by the product page and the quick view (/api/quick/<region>/<id>), so
// both draw the same rows: eBay pinned first and Amazon second (labelled ads, owner 2026-10-28 and 2026-10-30), then
// the stores sorted by price, in stock first, then Wayland. Paid rows are never counted as a store, never "Cheapest",
// and never re-rank the stores. Server-only (reads data/).
import {
  amazonItemUrl,
  amazonLabel,
  amazonSearchUrl,
  ebayAffiliateUrl,
  ebayLabel,
  ebaySearchUrl,
  storeUrl,
  WAYLAND_REGIONS,
  waylandSearchUrl,
  type Placement,
} from "./affiliate";
import { AMAZON_CLOCK, amazonLive, storeFor } from "./amazon-live";
import { ebayFor, meta, offersFor } from "./data";
import { formatPrice, REGIONS, type Region } from "./regions";
import { STORE_BY_KEY } from "./stores";
import { activeStoreCode, dealForHost, type ActiveStoreCode } from "./store-partner-deals";
import type { Product } from "./types";

export interface PaidRow {
  label: string;
  href: string;
  placement: Placement;
}
export interface StoreRow {
  key: string;
  name: string;
  title: string;
  inStock: boolean;
  cheapest: boolean;
  /** null for a sold-out book: its last price is not one anyone can pay (visitor feedback, 2026-10-31). */
  price: string | null;
  was: string | null;
  code: ActiveStoreCode | null;
  href: string;
  placement: Placement;
  /** the store's own listing URL, for the shared thumbs up / down (components/StoreVote.tsx) */
  vote: string;
  /** The cart list (components/cart, owner 2026-11-06): an in-stock row's product name, price and currency. */
  cart?: { title: string; image: string | null; priceCents: number; currency: string };
}
/** Amazon's own price from the Creators API at this build (lib/amazon-live.ts): shown with its time, 24 hours at most. */
export interface AmazonLiveRow {
  price: string;
  at: string;
  timeZone: string;
  zoneLabel: string;
}
/** The cart list's line for an eBay or Amazon row (owner, 2026-11-06: they work like a store row): a manual line on its tagged link. */
export interface PaidCart {
  title: string;
  image: string | null;
  priceCents: number;
  currency: string;
  /** The listing's own page, for the thumbs' domain and the cart list. */
  productUrl: string;
}

export interface PriceListData {
  ebay: PaidRow & { title: string | null; price: string | null; ship: string | null; vs: string | null; found: boolean; cheapest: boolean; /** when the eBay listing was last checked */ at: string | null; cart?: PaidCart };
  /** `found`: Amazon's own listing of this exact barcode (a /dp/ link), else a tagged search. */
  amazon: (PaidRow & { found: boolean; live: AmazonLiveRow | null; cheapest: boolean; cart?: PaidCart }) | null;
  stores: StoreRow[];
  wayland: PaidRow | null;
  /** The site's last price check (meta.updatedAt): the stock pill reads "In stock as of X hours ago", never a bare "In stock". */
  checkedAt: string | null;
}

/** An eBay price more than 25% under the cheapest store is a wrong product, never the cheapest. */
export const EBAY_MAX_UNDER_STORES = 0.75;

/** An eBay price read longer ago than this may have sold: its row stays, with its age, but never as the cheapest (2026-12-22). */
export const EBAY_BEST_MAX_AGE_MS = 72 * 3_600_000;
export const ebayFreshForBest = (at: string, now: number = Date.now()): boolean => now - Date.parse(at) <= EBAY_BEST_MAX_AGE_MS;

export function priceRows(p: Product, region: Region, surface: "product" | "quickview"): PriceListData {
  const offers = offersFor(p.id, region);
  const best = offers.find((o) => o.in) ?? null;
  const ebay = ebayFor(p.id, region);
  const ebayRegion: Region = region === "nz" ? "au" : region;
  // eBay's row shows the DELIVERED price (item + postage; visitor feedback 2026-10-31), the stores' rows their item
  // price, so the comparison line says which it compares.
  const total = ebay ? ebay.p + (ebay.sh ?? 0) : 0;
  const vs =
    ebay && best && ebayRegion === region
      ? total > best.p
        ? `+${Math.round(((total - best.p) / best.p) * 100)}% vs cheapest store`
        : total < best.p
          ? `${Math.round(((best.p - total) / best.p) * 100)}% under the cheapest store`
          : "same as the cheapest store"
      : null;
  // The eBay row carries "Cheapest" when its delivered price is genuinely under the cheapest in-stock store (owner, 2026-11-18, withdrawing "eBay is
  // never the cheapest"): a new listing only (the import takes new Buy It Now), in the store's own currency, and never more than 25% under it
  // (a wrong product, not a deal). Then the store row loses the badge, and the cheapest row leads the list (PriceList.tsx).
  const ebayCheapest = !!(ebay && ebayFreshForBest(ebay.at) && best && ebayRegion === region && total < best.p && total >= best.p * EBAY_MAX_UNDER_STORES);
  const at = <T extends string>(x: T) => `${surface}-${x}` as Placement;
  // The Creators API's own listing when this build fetched one (owner, 2026-11-05), else the tagged search; the price is
  // Amazon's row's alone, never a sort, the cheapest badge, a deal or the feed. The quick view carries the same tagged
  // link (owner, 2026-11-06: a visitor-opened view of this one product is the Associates policy's "pop-up windows in
  // conjunction with your Site promoting Products closely associated with the materials on your Site"), but never
  // Amazon's price: that stays on the product page (24-hour licence, CLAUDE.md).
  const found = amazonLive(p.ean, region);
  const liveHref = found && amazonItemUrl(found.asin, region, at("amazon"));
  const live = surface === "quickview" ? null : found;
  // Always a row (owner, 2027-01-02): Amazon's own page for this item where we know it, else a tagged search. Without a live price it claims none.
  const amazon = liveHref || amazonSearchUrl(p.name, region, at("amazon"));
  // Amazon's live price can be the cheapest too (DexCompare mobile review, 2026-12-02): the same 25% guard, and only when its
  // price is in the region's own currency (NZ shows Amazon Australia's A$ price, never compared). One cheapest badge only:
  // the cheaper of the two paid rows wins it, and the cheapest row leads the list (PriceList.tsx).
  const amazonP = live && liveHref && storeFor(region) === region ? live.p : null;
  const amazonCheapest = !!(amazonP != null && best && amazonP < best.p && amazonP >= best.p * EBAY_MAX_UNDER_STORES);
  const ebayWins = ebayCheapest && (amazonP == null || total <= amazonP);
  const amazonWins = amazonCheapest && (!ebay || total >= amazonP);
  const clock = AMAZON_CLOCK[storeFor(region)];
  const wayland = WAYLAND_REGIONS.includes(region) ? waylandSearchUrl(p.name) : null;
  const isBook = p.system === "black-library";
  const storeName = (k: string) => STORE_BY_KEY.get(k)?.name ?? k;
  return {
    ebay: {
      label: ebayLabel(region),
      href: ebay ? ebayAffiliateUrl(ebay.u, region, at("ebay")) : ebaySearchUrl(p.name, region, at("ebay")),
      placement: at("ebay"),
      found: !!ebay,
      cheapest: ebayWins,
      title: ebay ? ebay.t : null,
      price: ebay ? formatPrice(total, ebayRegion) : null,
      ship: ebay ? (ebay.sh ? `Delivered, incl. ${formatPrice(ebay.sh, ebayRegion)} postage` : ebay.sh === 0 ? "Delivered, free postage" : "plus postage") : null,
      vs,
      // The listing's own last-checked time: a stale pick keeps its last price and says how old it is (owner, 2026-12-02).
      at: ebay ? ebay.at : null,
      // The price the row shows (delivered), in the eBay site's currency.
      // Every price row has an Add to cart (owner, 2026-11-17): the search row's line opens this tagged link and says "See today's price".
      cart: { title: p.name, image: p.image ?? null, priceCents: ebay ? total : 0, currency: REGIONS[ebayRegion].currency, productUrl: ebay ? ebay.u : ebaySearchUrl(p.name, region, at("ebay")) },
    },
    amazon: amazon
      ? {
          label: amazonLabel(region),
          href: amazon,
          placement: at("amazon"),
          found: !!liveHref,
          cheapest: amazonWins,
          live: live && liveHref ? { price: formatPrice(live.p, storeFor(region)), at: live.at, timeZone: clock.timeZone, zoneLabel: clock.label } : null,
          cart: { title: p.name, image: p.image ?? null, priceCents: live && liveHref ? live.p : 0, currency: REGIONS[storeFor(region)].currency, productUrl: amazon },
        }
      : null,
    stores: offers.map((o, i) => ({
      key: o.s,
      name: storeName(o.s),
      title: o.t,
      inStock: o.in,
      cheapest: o.in && i === 0 && !ebayWins && !amazonWins,
      price: o.in || !isBook ? formatPrice(o.p, region) : null,
      was: o.w && o.w > o.p && (o.in || !isBook) ? formatPrice(o.w, region) : null,
      code: activeStoreCode(o.u),
      href: storeUrl(o.u, dealForHost(new URL(o.u).hostname)?.ref, { checkout: o.in }),
      placement: at("table"),
      vote: o.u,
      ...(o.in ? { cart: { title: p.name, image: p.image ?? null, priceCents: o.p, currency: REGIONS[region].currency } } : {}),
    })),
    wayland: wayland ? { label: "Wayland Games", href: wayland, placement: at("wayland") } : null,
    checkedAt: meta().updatedAt || null,
  };
}
