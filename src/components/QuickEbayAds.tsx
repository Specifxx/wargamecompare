"use client";
// The quick view's eBay listings, the first thing in its right column (owner, 2026-12-28: "at the very, very top of the quick view"):
// this kit's own live listing, then other kits of its game, up to eight, and a tagged "Check on eBay" button. With no listing it is one
// slim search row and claims no price. The quick view opens only after a visitor clicks a product, so this is never in a crawled
// page's HTML. Labelled "Ad", rel sponsored, tagged `quickview-ebay-more`; never a price row, never "the cheapest", never Amazon.
// Tiles come from /api/quick (lib/ebay-tiles.ts), no eBay call.
import { QUICK_EBAY_ADS_ON } from "@/lib/quick-ebay-ads";
import { buyButtonClass, checkButtonLabel } from "@/lib/buy-button";
import { EBAY_DISCLOSURE, REL_PAID } from "@/lib/affiliate";
import type { Tile } from "@/lib/ebay-tiles";
import { formatPrice, type Region } from "@/lib/regions";
import { OutboundLink } from "./OutboundLink";

export interface QuickEbayAdsData {
  label: string;
  /** the tagged eBay search for this kit; absent in a response the CDN kept from before */
  search?: string;
  tiles: Tile[];
}

/** `page`: the product page's copy (owner, 2026-12-30), its own heading and placement, `item-ebay`. */
export function QuickEbayAds({ data, region, page = false }: { data: QuickEbayAdsData; region: Region; page?: boolean }) {
  const placement = page ? "item-ebay" : "quickview-ebay-more";
  if (!QUICK_EBAY_ADS_ON || (!data.tiles.length && !data.search)) return null;
  const priceRegion: Region = region === "nz" ? "au" : region;
  const search = data.search && (
    <OutboundLink href={data.search} rel={REL_PAID} retailer={data.label} placement={placement} className={`${buyButtonClass("ebay")} ml-auto min-h-10 shrink-0 text-sm`}>
      {checkButtonLabel("ebay")}
    </OutboundLink>
  );
  return (
    <aside data-ad={page ? "item" : "quickview"} aria-label={`Ad listings on ${data.label}`} className={page ? "px-3 pb-3 pt-2 sm:px-4" : "mb-5"}>
      <div className={`flex min-h-10 items-center gap-2 text-sm ${page ? "" : "lg:pr-12"}`}>
        {page ? <h2 className="font-display text-xl font-bold">Live listings on {data.label}</h2> : <span className="font-bold">{data.label}</span>}
        <span className="ad-pill">Ad</span>
        <span className={page ? "hidden" : "truncate text-xs text-muted"}>{data.tiles.length ? "listings" : "new, Buy It Now"}</span>
        {search}
      </div>
      {data.tiles.length > 0 && (
        <>
          <ul role="list" className="scroller mt-1 items-stretch gap-2">
            {data.tiles.map((t) => (
              <li key={t.id} className="w-[140px] sm:w-[calc((100%-1.5rem)/4)] sm:min-w-[140px]">
                <OutboundLink href={t.href} rel={REL_PAID} retailer={data.label} placement={placement} className="group flex h-full flex-col rounded-lg border border-line bg-surface p-1.5 transition-colors hover:border-ink/40">
                  <span className="plate relative block aspect-square w-full">
                    {t.image && <img src={t.image} alt={`${t.name} on eBay`} width={160} height={160} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-contain p-1" />}
                  </span>
                  <span className="mt-1.5 line-clamp-2 h-10 text-xs font-semibold leading-5 group-hover:text-brand">{t.name}</span>
                  <span className="tabular block truncate text-base font-bold">{t.price != null ? formatPrice(t.price, priceRegion) : ""}</span>
                </OutboundLink>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs leading-4 text-muted">{EBAY_DISCLOSURE} New, Buy It Now, prices include postage.</p>
        </>
      )}
    </aside>
  );
}
