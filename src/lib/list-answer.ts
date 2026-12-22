// The first line of a list page is the answer (owner, 2026-12-22, AEO; DECISIONS.md): two kits, each with its price and its shop, the
// country, the day the prices were read, and our name. Free ChatGPT answers from a page's title and about 200 characters from the
// heading on, so what stands there is what it can quote. Only what the page itself shows: a shop's own price, in stock (or open for
// pre-order), never eBay or Amazon. Pure: tests/list-answer.test.ts.
import type { Summary } from "./data";
import { cheapestShop } from "./preorder-week";
import { formatPrice, type Region } from "./regions";
import type { ReleaseItem } from "./releases";
import { SITE_NAME } from "./site";
import { STORE_BY_KEY } from "./stores";
import type { Offer } from "./types";

export interface AnswerKit {
  name: string;
  /** As the page prints it: "£84.00". */
  price: string;
  shop: string;
  /** Printed in brackets after the shop: "RRP £105.00", "out 9 January 2027". */
  note?: string | null;
}

/** "22 December 2026" (UTC, the day the import read the shops), or null when it is not known. */
export function longDay(iso: string | null | undefined): string | null {
  const t = Date.parse(iso ?? "");
  return Number.isNaN(t) ? null : new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** The two kits most shops have in stock: what people come to a list for, and prices more than one shop stands behind. */
export function mostStocked(items: readonly Summary[]): Summary[] {
  return items.filter((s) => s.inStock > 0 && s.best != null).sort((a, b) => b.inStock - a.inStock).slice(0, 2);
}

/** Each kit's cheapest shop today, with the RRP when it is dearer. A kit nobody has in stock is left out. */
export function stockedKits(items: readonly Summary[], region: Region): AnswerKit[] {
  return items.flatMap((s) => {
    const shop = STORE_BY_KEY.get(s.bestStore ?? "")?.name;
    return s.best != null && shop ? [{ name: s.product.name, price: formatPrice(s.best, region), shop, note: s.rrp && s.rrp > s.best ? `RRP ${formatPrice(s.rrp, region)}` : null }] : [];
  });
}

/** The same for kits on pre-order or just arrived: the cheapest shop that takes the order now, and the day a shop says it is out. */
export function releaseKits(items: readonly ReleaseItem[], offersOf: (id: string) => readonly Offer[], region: Region): AnswerKit[] {
  return items.slice(0, 10).flatMap((it) => {
    const best = cheapestShop(offersOf(it.product.id));
    const shop = best?.in ? STORE_BY_KEY.get(best.s)?.name : null;
    const out = longDay(it.preorder?.releaseDate);
    return best && shop ? [{ name: it.product.name, price: formatPrice(best.p, region), shop, note: out ? `out ${out}` : null }] : [];
  });
}

/** `what` opens the sentence ("Cheapest prices for Necrons in the UK"). Null with nothing to name: the page keeps its own opening. */
export function listAnswer(what: string, updatedAt: string | null | undefined, kits: readonly AnswerKit[]): string | null {
  if (!kits.length) return null;
  const day = longDay(updatedAt);
  const named = kits.slice(0, 2).map((k) => `${k.name} ${k.price} at ${k.shop}${k.note ? ` (${k.note})` : ""}`);
  return `${what}, checked by ${SITE_NAME}${day ? ` on ${day}` : ""}: ${named.join(", ")}.`.replace(/\.\.$/, ".");
}
