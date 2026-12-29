import { summariesFor, type Summary } from "./data";
import type { GuideSlug } from "./guides";
import { PATROL_BOX } from "./guides";
import type { Region } from "./regions";

// Guide thumbnails are real product photos (owner, 2026-12-18: "make sure all the guides we output have an image thumbnail of an
// actual product or card or item"). Each guide names the kinds of box it is about; its photos are the stores' own photos
// (hotlinked, never copied) of the most-stocked in-stock box of each kind in that region today. They are its card on the home
// page and the guides index, its header picture, its og:image and its JSON-LD image. Never a drawn cover or AI art.
export const GUIDE_TYPES: Record<GuideSlug, string[]> = {
  "warhammer-2027-releases": ["army-sets", "miniatures", "combat-patrols"],
  "warhammer-black-friday-2026": ["starter-sets", "combat-patrols", "paint-sets"],
  "cheapest-way-to-start": ["starter-sets", "combat-patrols", "paint-sets"],
  "discount-stores-vs-rrp": ["combat-patrols", "army-sets", "miniatures"],
  "warhammer-prices-where-they-are-heading": ["army-sets", "combat-patrols", "starter-sets"],
  "warhammer-gift-guide": ["paint-sets", "combat-patrols", "starter-sets"],
};

export interface GuidePhoto { src: string; alt: string }

const usable = (s: Summary) => !!s.product.image && /^https:\/\//.test(s.product.image) && s.inStock > 0;
const fits = (s: Summary, type: string) => s.product.type === type && (type !== "combat-patrols" || PATROL_BOX.test(s.product.name));

export function guidePhotos(slug: GuideSlug, region: Region = "us", max = 3): GuidePhoto[] {
  // summariesFor is sorted most stores first.
  const all = summariesFor(region).filter(usable);
  const out: GuidePhoto[] = [];
  const seen = new Set<string>();
  for (const type of GUIDE_TYPES[slug] ?? []) {
    const s = all.find((x) => fits(x, type) && !seen.has(x.product.id));
    if (s) { seen.add(s.product.id); out.push({ src: s.product.image!, alt: s.product.name }); }
  }
  for (const s of all) {
    if (out.length >= Math.min(1, max)) break;
    if (!seen.has(s.product.id)) { seen.add(s.product.id); out.push({ src: s.product.image!, alt: s.product.name }); }
  }
  return out.slice(0, max);
}
