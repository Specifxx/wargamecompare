import { test } from "node:test";
import assert from "node:assert/strict";
import { BOX_SLOTS, takeoverOrder, takeoverTier } from "../src/lib/takeover-tiles";
import type { Summary } from "../src/lib/data";

const s = (id: string, type: string, inStock = 3): Summary =>
  ({ product: { id, name: id, system: "warhammer-40k", faction: null, type, ean: null, codes: [], code: null, image: null, firstSeen: "2026-01-01" }, best: 1000, bestStore: "x", inStock, stores: inStock, rrp: null, off: null }) as Summary;

test("takeover tiles: sealed boxes only, never minis, paints, tools, books or terrain", () => {
  for (const t of ["army-sets", "starter-sets", "combat-patrols"]) assert.ok(takeoverTier(t) >= 0, t);
  for (const t of ["miniatures", "paints", "paint-sets", "tools", "books", "terrain", "accessories"]) assert.equal(takeoverTier(t), -1, t);
});

test("takeover tiles: the top boxes and bundles first, then patrols, demand order kept, sold out left out", () => {
  const ranked = [s("mini", "miniatures"), s("cp1", "combat-patrols"), ...Array.from({ length: 7 }, (_, i) => s(`box${i}`, i % 2 ? "starter-sets" : "army-sets")), s("cp2", "combat-patrols"), s("gone", "army-sets", 0)];
  const ids = takeoverOrder(ranked).map((x) => x.product.id);
  assert.deepEqual(ids.slice(0, BOX_SLOTS), ["box0", "box1", "box2", "box3", "box4"]);
  assert.deepEqual(ids.slice(BOX_SLOTS), ["cp1", "cp2", "box5", "box6"]);
  assert.ok(!ids.includes("mini") && !ids.includes("gone"));
});
