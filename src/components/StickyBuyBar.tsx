import { storeRel } from "@/lib/affiliate";
import { isCheckoutLink } from "@/lib/checkout-link";
import { OutboundLink } from "./OutboundLink";
import { BuyBarReveal } from "./BuyBarReveal";

/**
 * A phone's buy bar (the engine's, from MTG Compare): the best price and the store's button at the bottom of the screen, slid
 * up only once the visitor has scrolled past the price table (#prices), never over it or the hero (owner, 2026-12-22: calmer
 * pages). One line, one button, no paid-alternative line. Hidden from lg, where the best-price card is always in view.
 */
export function StickyBuyBar({ price, store, href }: { price: string; store: string; href: string }) {
  // BUG-01 (DexCompare mobile review, 2026-12-02): a link that opens the store's checkout says so on the button.
  const label = isCheckoutLink(href) ? "Go to checkout" : "View deal";
  return (
    <BuyBarReveal anchor="#prices" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-4 py-1.5 shadow-lift backdrop-blur lg:hidden" style={{ paddingBottom: "max(0.375rem, env(safe-area-inset-bottom))" }}>
      <div className="mx-auto flex max-w-page items-center gap-3" data-sticky-buy="">
        <p className="min-w-0 flex-1 truncate text-sm text-muted">
          <span className="tabular font-display text-base font-bold text-ink">{price}</span> at {store}
        </p>
        <OutboundLink href={href} rel={storeRel(href)} retailer={store} placement="product-sticky" className="btn-primary min-h-10 shrink-0 px-4">
          {label} <span aria-hidden="true">↗</span>
        </OutboundLink>
      </div>
    </BuyBarReveal>
  );
}
