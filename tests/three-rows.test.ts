import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buyButtonClass, checkButtonLabel, DEAL_LABEL } from "../src/lib/buy-button";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

// Owner, 2 January 2027: "ALL OTHER VIEW DEALS SHOULD BE GREY - BUT THE EBAY AND TCG PLAYER AND AMAZON ONES ARE GREEN ... EVEN IF THERE ISNT A PRICE
// - THE TOP THREE ROWS SHOULD BE 1. TCGPLAYER, 2. EBAY, 3. AMAZON - AND IF THERE IS NO PRICE JUST MAKE THE BUTTON SAY "CHECK ON XXX"".
// This site has no TCGplayer, so eBay and then Amazon open the rows.
test("two green buttons, every other store grey, and the no-price words", () => {
  for (const s of ["ebay", "amazon"]) assert.equal(buyButtonClass(s), "btn-deal");
  assert.equal(buyButtonClass("some-store"), "btn-store");
  assert.equal(DEAL_LABEL, "View deal");
  assert.deepEqual(["ebay", "amazon"].map(checkButtonLabel), ["Check on eBay", "Check on Amazon"]);
  const css = read("src/app/globals.css");
  assert.match(css, /\.btn-deal[^{]*\{[^}]*#15803d/);
  assert.match(css, /\.btn-store[^{]*\{/);
});

test("the price list opens with eBay, then Amazon, and the quick view draws the same list", () => {
  const s = read("src/components/PriceList.tsx");
  assert.ok(s.indexOf("        {ebayRow}") > 0 && s.indexOf("        {ebayRow}") < s.indexOf("        {amazonRow}"));
  assert.ok(s.indexOf("        {amazonRow}") < s.indexOf("        {visibleStores.map"));
  assert.match(s, /ebay\.found \? DEAL_LABEL : checkButtonLabel\("ebay"\)/);
  assert.match(read("src/components/QuickView.tsx"), /<PriceList/);
  assert.match(read("src/components/QuickEbayAds.tsx"), /checkButtonLabel\("ebay"\)/);
});
