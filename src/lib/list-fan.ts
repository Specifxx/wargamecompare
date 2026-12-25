import type { Product } from "./types";
import { thumb } from "./images";

/** The three boxes fanned beside a list's title: its first products with a photo, one per kind of kit first. */
export function fanOf(products: readonly Product[]): { img: string; name: string }[] {
  const withPhoto = products.filter((p) => thumb(p.image));
  const kinds = new Set<string>();
  const first = withPhoto.filter((p) => !kinds.has(p.type) && kinds.add(p.type));
  return [...first, ...withPhoto.filter((p) => !first.includes(p))].slice(0, 3).map((p) => ({ img: thumb(p.image, 300)!, name: p.name }));
}
