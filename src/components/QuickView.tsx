"use client";
// The quick view (owner, 2026-10-30: "I really like the kaeyoung quick view pop ups", ported from K Young). A click on
// any product tile (a[data-qv]) opens this panel at once with what the tile already knows (photo, name), then fills in
// every store's price from /api/quick/<region>/<id>, CDN-cached for a day. Order (owner, 2026-12-28): photo, name and cheapest price on
// the left; eBay's live listings, the price history, then the price rows on the right; a phone stacks them in that order. The tile stays a real link: crawlers, new
// tabs and modified clicks go to the product page, whose server HTML keeps every price. eBay first, Amazon second, as
// on the page.
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "@/components/Link";
import type { PriceListData } from "@/lib/price-rows";
import { PriceList } from "./PriceList";
import { PriceHistory } from "./PriceHistory";
import type { WeekOfHistory } from "@/lib/price-history";
import { QuickEbayAds, type QuickEbayAdsData } from "./QuickEbayAds";
import { REGIONS, isRegion, type Region } from "@/lib/regions";
import { ShareButton } from "./ShareButton";
import { closeQuickViewUrl, onQuickViewHistory, openQuickViewUrl } from "@/lib/quick-view-url";
import { RegionSelect } from "./RegionLine";

interface Head {
  key: string;
  href: string;
  api: string;
  name: string;
  img: string | null;
}
interface Data {
  stores: number;
  inStock: number;
  rows: PriceListData;
  name: string;
  img: string | null;
  /** the product page's path and the share message (lib/share-link.ts) */
  path?: string;
  share?: string;
  /** the daily cheapest in-stock store price; absent in a response the CDN kept from before */
  id: string;
  history?: WeekOfHistory | null;
  /** The quick view's eBay listings; absent in a response the CDN kept from before. */
  ebayAds?: QuickEbayAdsData;
}

/** The region in a quick view's API path (/api/quick/<region>/<slug>). */
function regionOf(api: string): string {
  return api.split("/")[3] ?? "";
}

const cache = new Map<string, Promise<Data | null>>();
function load(api: string): Promise<Data | null> {
  let p = cache.get(api);
  if (!p) {
    p = fetch(api)
      .then((r) => (r.ok ? (r.json() as Promise<Data>) : null))
      .catch(() => null);
    p.then((d) => d || cache.delete(api));
    cache.set(api, p);
  }
  return p;
}
// Every link to a product page opens it (owner, 2026-10-31: "whenever I click on any item … a quick view open like K Young"):
// a tile's data-qv attributes when it has them, else the region and id read from the href (/<region>/p/<id>), with the
// link's own photo and text until the response brings the product's own. Links in the quick view, and on the product's
// own page, navigate as usual.
const PRODUCT_PATH = /^\/(uk|au|nz|ca|us)\/p\/([^/?#]+)\/?$/;
function headOf(e: Event): Head | null {
  const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download") || a.closest("[role=dialog]")) return null;
  const href = a.getAttribute("href")!;
  let region: string, id: string, name: string, img: string | null;
  if (a.dataset.qv && a.dataset.qvRegion) {
    [region, id, name, img] = [a.dataset.qvRegion, a.dataset.qv, a.dataset.qvName || "", a.dataset.qvImg || null];
  } else {
    const m = PRODUCT_PATH.exec(href);
    if (!m || window.location.pathname.replace(/\/$/, "") === href.replace(/\/$/, "")) return null;
    const pic = a.querySelector("img");
    const text = (a.textContent || "").replace(/\s+/g, " ").trim();
    [region, id, name, img] = [m[1], decodeURIComponent(m[2]), pic?.alt || (text.length <= 140 ? text : ""), pic?.currentSrc || pic?.src || null];
  }
  const api = `/api/quick/${region}/${encodeURIComponent(id)}`;
  return { key: api, href, api, name, img };
}

export function QuickView() {
  const [head, setHead] = useState<Head | null>(null);
  const [data, setData] = useState<Data | null | "loading">(null);

  // The tab's title and description follow the product while its quick view is open (Fiverr review F8, 2026-11-17: the tab kept the list's
  // title); both go back on close. Only the browser's document is touched, never the server's HTML.
  const titleName = head?.name || "";
  useEffect(() => {
    if (!head || !titleName) return;
    const prevTitle = document.title;
    const suffix = prevTitle.includes(" | ") ? prevTitle.slice(prevTitle.lastIndexOf(" | ")) : "";
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const prevDesc = meta?.content;
    document.title = `${titleName} prices${suffix}`;
    if (meta) meta.content = `Compare every store's price for ${titleName}, cheapest first.`;
    return () => {
      document.title = prevTitle;
      if (meta && prevDesc != null) meta.content = prevDesc;
    };
  }, [head, titleName]);
  const closeRef = useRef<HTMLButtonElement>(null);
  // Closing steps back to the list's own URL (lib/quick-view-url.ts); the details link only hides it, and lands on the URL already shown.
  const close = useCallback(() => {
    setHead(null);
    closeQuickViewUrl();
  }, []);
  const hide = useCallback(() => setHead(null), []);

  /** The API address the panel waits for: a slow answer for a region since left is dropped. */
  const wanted = useRef("");
  /** The region picked inside the panel, where the product may have no prices. */
  const [moved, setMoved] = useState<Region | null>(null);
  const show = useCallback((h: Head | null) => {
    wanted.current = h?.api ?? "";
    setHead(h);
    if (!h) return;
    setData("loading");
    load(h.api).then((d) => wanted.current === h.api && setData(d));
  }, []);
  // Another region's prices for the same product, in place: the list behind and the saved region stay as they are.
  const move = (to: Region) => {
    if (!head) return;
    const id = head.api.split("/").pop()!;
    const api = `/api/quick/${to}/${id}`;
    const h: Head = { ...head, key: api, api, href: `/${to}/p/${id}` };
    show(h);
    openQuickViewUrl(h.href, h);
    setMoved(to);
  };

  useEffect(() => {
    // Capture phase on the document: runs before Next's Link, which then sees the click already handled.
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const h = headOf(e);
      if (!h) return;
      e.preventDefault();
      setMoved(null);
      show(h);
      // The product's own link in the address bar while it is open (owner, 2026-11-03), so it can be copied, shared or bookmarked.
      openQuickViewUrl(h.href, h);
    }
    // Back closes the pop-up, Forward reopens it.
    const offHistory = onQuickViewHistory<Head>(show);
    // Warm the response when a mouse rests on a tile, so most opens are instant.
    function onOver(e: PointerEvent) {
      const h = e.pointerType === "mouse" ? headOf(e) : null;
      if (h) load(h.api);
    }
    document.addEventListener("click", onClick, true);
    document.addEventListener("pointerover", onOver, { passive: true });
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("pointerover", onOver);
      offHistory();
    };
  }, [show]);

  useEffect(() => {
    if (!head) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [head, close]);

  if (!head) return null;
  const got = data && data !== "loading" ? data : null;
  const name = got?.name || head.name;
  const img = head.img || got?.img || null;
  const region = regionOf(head.api);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={name}>
      <button type="button" aria-label="Close" tabIndex={-1} className="qv-backdrop absolute inset-0 bg-black/55 backdrop-blur-[2px]" onClick={close} />
      <div className="qv-panel relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-2xl border border-line bg-surface shadow-lift sm:rounded-2xl">
        <button ref={closeRef} type="button" onClick={close} aria-label="Close" className="absolute right-2 top-2 z-10 grid h-11 w-11 place-items-center rounded-full bg-surface/90 text-muted hover:bg-raised hover:text-ink">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <div className="min-h-0 flex-1 overflow-y-auto lg:grid lg:grid-cols-[280px_minmax(0,1fr)]">
          <div className="flex items-start gap-4 border-b border-line p-4 pr-14 sm:p-5 sm:pr-14 lg:block lg:border-b-0 lg:border-r lg:pr-5">
            <div className="plate relative h-24 w-24 shrink-0 lg:aspect-square lg:h-auto lg:w-full">
              {img ? <img src={img} alt="" className="absolute inset-0 h-full w-full object-contain p-2 mix-blend-multiply" /> : <div className="flex h-full items-center justify-center text-xs text-sold">No photo</div>}
            </div>
            <div className="min-w-0 flex-1 lg:mt-4">
              <h2 className="break-words font-display text-lg font-bold leading-snug tracking-tight lg:text-xl">{name || <span className="qv-shimmer inline-block h-5 w-48 rounded" />}</h2>
              {got ? <CheapestLine rows={got.rows} /> : data === "loading" && <span className="qv-shimmer mt-1.5 block h-7 w-36 rounded" aria-hidden />}
              {got && (
                <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${got.inStock > 0 ? "bg-open-soft text-open" : "bg-sold-soft text-sold"}`}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                    {got.inStock > 0 ? `In stock at ${got.inStock} of ${got.stores} ${got.stores === 1 ? "store" : "stores"}` : got.stores ? `Sold out at all ${got.stores} ${got.stores === 1 ? "store" : "stores"}` : "Not in stock"}
                  </span>
                </p>
              )}
            </div>
          </div>
          <div className="min-w-0 p-4 sm:p-5">
            {data === "loading" ? (
              <Skeleton />
            ) : data ? (
              <>
                {data.ebayAds && isRegion(region) && <QuickEbayAds data={data.ebayAds} region={region} />}
                {data.history && isRegion(region) && <PriceHistory history={data.history} id={data.id} region={region} compact />}
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold">Every store&rsquo;s price</h3>
                  {isRegion(region) && <RegionSelect region={region} place="quickview" onPick={move} />}
                </div>
                <PriceList {...data.rows} compact />
                {data.share && data.path && <ShareButton title={name} path={data.path} text={data.share} className="mt-4" />}
              </>
            ) : (
              <>
                <p className="rounded-xl border border-line p-4 text-sm text-muted lg:mr-12">{moved ? `No prices in ${REGIONS[moved].inName} for this yet. Pick another region.` : <>Prices did not load. The full page has every store&rsquo;s price.</>}</p>
                <div className="mt-3">{isRegion(region) && <RegionSelect region={region} place="quickview" onPick={move} />}</div>
              </>
            )}
          </div>
        </div>
        <div className="border-t border-line p-4 sm:px-5">
          <Link href={head.href} onClick={hide} data-quickview-fullpage className="btn-primary flex min-h-12 w-full justify-center px-5 py-3 text-base">
            See full page: price history and details <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

/** The cheapest price beside the name: the row the table below calls the cheapest. Nothing when no row carries it. */
function CheapestLine({ rows }: { rows: PriceListData }) {
  const store = rows.stores.find((r) => r.cheapest);
  const best = rows.ebay.cheapest ? { price: rows.ebay.price } : store ? { price: store.price } : null;
  if (!best?.price) return null;
  return (
    <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
      <span className="text-xs text-muted">From</span>
      <span className="tabular text-xl font-bold leading-7">{best.price}</span>
    </p>
  );
}

function Skeleton() {
  return (
    <div aria-label="Loading prices" aria-busy="true">
      {/* the listings and the chart keep their place */}
      <div className="mb-5 flex gap-2 overflow-hidden pt-11">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="qv-shimmer h-56 min-w-[140px] flex-1 rounded-lg" />
        ))}
      </div>
      <div className="qv-shimmer mb-5 h-36 rounded-lg" />
      <div className="divide-y divide-line overflow-hidden rounded-xl border border-line">
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-4">
          <div className="flex-1 space-y-1.5">
            <div className="qv-shimmer h-3.5 w-1/3 rounded" />
            <div className="qv-shimmer h-2.5 w-1/2 rounded" />
          </div>
          <div className="qv-shimmer h-10 w-24 rounded-full" />
        </div>
      ))}
      </div>
    </div>
  );
}
