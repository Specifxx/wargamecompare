import type { ReactNode } from "react";
import Link from "@/components/Link";

/**
 * A kit as a tile of the deals and release lists: the photo on its plate, the name, one line of facts, the price. `foot` holds what is
 * its own link (the shop's button on the pre-order page), outside the tile's link.
 */
export function KitTile({ href, img, name, type, badge, sub, price, note, foot }: { href: string; img: string | null; name: string; type: string; badge?: string; sub: ReactNode; price: string | null; note?: ReactNode; foot?: ReactNode }) {
  return (
    <div className="kit-cell" data-k={type}>
      <Link href={href} prefetch={false} className="kit">
        <div className="kit-i">
          {img ? <img src={img} alt={name} width={300} height={300} loading="lazy" decoding="async" className="kit-im" /> : <div className="kit-ph">No photo yet</div>}
          {badge && <span className="kit-off">{badge}</span>}
        </div>
        <div className="kit-b">
          <p className="kit-n">{name}</p>
          <p className="kit-h">{sub}</p>
          <p className="kit-r">
            {price ? <b>{price}</b> : "No price yet"} {note}
          </p>
        </div>
      </Link>
      {foot}
    </div>
  );
}
