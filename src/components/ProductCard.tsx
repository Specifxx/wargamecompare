import Link from "@/components/Link";
import { TYPE_BY_SLUG } from "@/lib/catalog";
import type { Summary } from "@/lib/data";
import { thumb } from "@/lib/images";
import { formatPrice, type Region } from "@/lib/regions";

// The grid and the rail live in their own files; re-exported here so existing `import { ProductGrid } from "./ProductCard"` lines keep
// working.
export { ProductGrid } from "./ProductGrid";

// The tile says the type the way hobbyists do. A label not here is short already.
const SHORT_TYPE: Record<string, string> = {
  "starter-sets": "Starter set",
  "combat-patrols": "Combat Patrol",
  "army-sets": "Army set",
  books: "Book",
  "paint-sets": "Paint set",
  paints: "Paint",
  tools: "Hobby",
  terrain: "Terrain",
  accessories: "Accessory",
  miniatures: "Miniatures",
};

/** "combat-patrols" → "Combat Patrol"; a type with no short form shows its catalogue name. */
export function shortTypeLabel(type: string): string {
  return SHORT_TYPE[type] ?? TYPE_BY_SLUG.get(type)?.name ?? type;
}

/** The card's stock line, as [words, count unit]: "In stock · 12 of 15 stores", or "Sold out · all 5 stores". */
export function cardStockLabel(s: Summary): [string, string] {
  if (s.inStock > 0) return [`In stock · ${s.inStock} of ${s.stores}`, s.stores === 1 ? " store" : " stores"];
  if (s.stores === 0) return ["Not in stock", ""];
  return [`Sold out · all ${s.stores}`, s.stores === 1 ? " store" : " stores"];
}

/**
 * A product tile: the store's photo on its lit plate (the saving under RRP over it), the name, the kind of kit and its box code,
 * "From <best in-stock price>", then how many stores have it. No box around it. A plain click opens the quick view (QuickView.tsx);
 * the link itself stays for crawlers, new tabs and modified clicks.
 */
export function ProductCard({ s, region, priority = false }: { s: Summary; region: Region; priority?: boolean }) {
  const p = s.product;
  const img = thumb(p.image, 400);
  const open = s.best != null;
  const [stock, unit] = cardStockLabel(s);
  const type = shortTypeLabel(p.type);
  return (
    <Link
      href={`/${region}/p/${p.id}`}
      prefetch={false}
      data-qv={p.id}
      data-qv-region={region}
      data-qv-name={p.name}
      data-qv-img={img ?? undefined}
      data-k={p.type}
      className="kit"
    >
      {/* The photo on its plate (globals.css .kit-i): white in both themes, where multiply melts a photo's own white into it. */}
      <div className="kit-i">
        {img ? (
          <img src={img} alt={p.name} width={400} height={400} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async" className="kit-im" />
        ) : (
          <div className="kit-ph">{type}</div>
        )}
        {s.off != null && s.off >= 0.05 && (
          <span className="kit-off">{Math.round(s.off * 100)}% under RRP</span>
        )}
      </div>
      <div className="kit-b">
        <h3 className="kit-n">{p.name}</h3>
        <p className="kit-h">
          <span title={TYPE_BY_SLUG.get(p.type)?.name ?? type}>{type}</span>
          {p.code && <> · {p.code}</>}
        </p>
        <p className="kit-r">
          {open ? (
            <>
              <small>From</small> <b>{formatPrice(s.best!, region)}</b>
              {s.off != null && s.off >= 0.05 && s.rrp != null && <s>{formatPrice(s.rrp, region)}</s>}
            </>
          ) : (
            "No price while sold out"
          )}
        </p>
        <p className={open ? "kit-s" : "kit-s kit-gone"} title={`${stock}${unit}`}>
          {stock}
          {unit}
        </p>
      </div>
    </Link>
  );
}
