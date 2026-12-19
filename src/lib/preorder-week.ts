// THIS SATURDAY'S PRE-ORDERS (owner, 2026-12-19: WargameCompare relaunch, "Pokemon push + Warhammer relaunch" card). Games
// Workshop opens a new batch of pre-orders every Saturday morning; /<region>/pre-orders shows that batch, with the cheapest shop
// per kit, then everything else still on pre-order. Which products are on pre-order is lib/releases.ts (the stores' own titles);
// this file adds WHEN each one went on pre-order, from data/preorders-seen.json, which scripts/record-preorders.ts writes on every
// daily import: the first import day a product was on pre-order in a market. Facts only: a product the very first run found
// already on pre-order is never claimed as "this Saturday's" (its opening day is unknown), unless the import first saw the product
// itself this week (Product.firstSeen; the import's own first day, 2026-10-28, is long past). Pure (no data read): tests/preorder-week.test.ts.
import type { Market } from "./regions";
import type { Offer, Product } from "./types";
import type { ReleaseItem } from "./releases";

export interface PreorderSeenFile {
  /** The first day the recorder ran: everything on pre-order that day has an unknown opening day. */
  seeded: string | null;
  /** Market → product id → the first import day it was on pre-order there. */
  m: Partial<Record<Market, Record<string, string>>>;
}

export const emptySeen = (): PreorderSeenFile => ({ seeded: null, m: {} });

/** The most recent Saturday on or before `today` (ISO day, UTC). */
export function lastSaturday(today: string): string {
  const t = Date.parse(`${today}T00:00:00Z`);
  const dow = new Date(t).getUTCDay(); // 0 Sun … 6 Sat
  const back = (dow + 1) % 7; // Sat 0, Sun 1, Mon 2 … Fri 6
  return new Date(t - back * 86_400_000).toISOString().slice(0, 10);
}

/**
 * Today's pre-order ids in a market into the file: a new one gets today; one no longer on pre-order is dropped (so a kit that
 * comes back on pre-order months later counts as opening again). Returns a new file.
 */
export function recordPreorders(file: PreorderSeenFile, market: Market, ids: Iterable<string>, today: string): PreorderSeenFile {
  const before = file.m[market] ?? {};
  const now: Record<string, string> = {};
  for (const id of ids) now[id] = before[id] && before[id] <= today ? before[id] : today;
  return { seeded: file.seeded ?? today, m: { ...file.m, [market]: now } };
}

/** The day a product went on pre-order, when that is known (never the seeding day's "already there"). */
export function openedOn(product: Pick<Product, "id" | "firstSeen">, seen: Record<string, string> | undefined, seeded: string | null, saturday: string): string | null {
  const day = seen?.[product.id];
  if (day && day !== seeded) return day;
  // The import first saw the product itself this week: it is new, whatever the recorder knew.
  const first = product.firstSeen.slice(0, 10);
  if (first >= saturday) return first;
  return null;
}

/** The cheapest shop for a kit: the cheapest orderable listing (pre-order or in stock), else the cheapest listing at all. */
export function cheapestShop(offers: readonly Offer[]): Offer | null {
  if (!offers.length) return null;
  const open = offers.filter((o) => o.in);
  const pool = open.length ? open : offers;
  return pool.reduce((a, b) => (b.p < a.p ? b : a));
}

export interface WeekRow extends ReleaseItem {
  opened: string | null;
}

/**
 * A region's pre-orders split into this Saturday's batch (opened on or after the last Saturday) and the rest still on pre-order.
 * Both keep releases()' order (soonest stated release first).
 */
export function weekBatch(preorders: readonly ReleaseItem[], seen: Record<string, string> | undefined, seeded: string | null, today: string): { saturday: string; batch: WeekRow[]; earlier: WeekRow[] } {
  const saturday = lastSaturday(today);
  const batch: WeekRow[] = [];
  const earlier: WeekRow[] = [];
  for (const it of preorders) {
    const opened = openedOn(it.product, seen, seeded, saturday);
    (opened && opened >= saturday ? batch : earlier).push({ ...it, opened });
  }
  return { saturday, batch, earlier };
}
