import { BuyBarReveal } from "./BuyBarReveal";

/**
 * A phone's bar at the bottom of the screen: the lowest price, how many stores have the product, and a way back to the price table
 * (#prices). It slides up only once the visitor has scrolled past the table, never over it or the hero (owner, 2026-12-22: calmer
 * pages). It names no store and sends nobody to one (owner, 2026-12-30: no spotlight on one store's price; the rows are the
 * comparison). Hidden from lg.
 */
export function StickyBuyBar({ price, stores }: { price: string; stores: number }) {
  return (
    <BuyBarReveal anchor="#prices" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-4 py-1.5 shadow-lift backdrop-blur lg:hidden" style={{ paddingBottom: "max(0.375rem, env(safe-area-inset-bottom))" }}>
      <div className="mx-auto flex max-w-page items-center gap-3" data-sticky-buy="">
        <p className="min-w-0 flex-1 truncate text-sm text-muted">
          From <span className="tabular font-display text-base font-bold text-ink">{price}</span> · {stores} {stores === 1 ? "store" : "stores"} in stock
        </p>
        <a href="#prices" className="btn-primary min-h-10 shrink-0 px-4">
          See all prices
        </a>
      </div>
    </BuyBarReveal>
  );
}
