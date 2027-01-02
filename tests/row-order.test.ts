// Owner, 2027-01-02: eBay, then Amazon, are always the first two rows; the stores follow cheapest first and the big BEST PRICE badge stays on
// the cheapest row, whoever it is. Wayland, a search with no price, closes the list. Source guard.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("eBay, Amazon, the stores, then Wayland, in one list with no Sponsored box", () => {
  const s = readFileSync(new URL("../src/components/PriceList.tsx", import.meta.url), "utf8");
  const at = ["        {ebayRow}", "        {amazonRow}", "        {visibleStores.map", "        {waylandRow}"].map((x) => s.indexOf(x));
  assert.ok(at.every((n, i) => n > 0 && (i === 0 || n > at[i - 1])), at.join());
  assert.doesNotMatch(s, /aria-label="Sponsored"/);
  assert.match(s, /const BEST_BADGE = "or-best";/);
  assert.match(s, /★ Best price/);
  // One cheapest badge only: a store loses it when a paid row wins it (lib/price-rows.ts).
  assert.match(readFileSync(new URL("../src/lib/price-rows.ts", import.meta.url), "utf8"), /cheapest: o\.in && i === 0 && !ebayWins && !amazonWins,/);
});
