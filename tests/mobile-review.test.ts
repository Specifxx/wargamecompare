// DexCompare mobile review (owner, 2026-12-02): the cheapest row leads with a big BEST PRICE badge, paid rows sit
// in a labelled Sponsored area below the stores, a checkout link says "Go to checkout", and stock reads "In stock
// as of X", never a bare "In stock".
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import React, { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PriceList } from "../src/components/PriceList";
import type { PriceListData, StoreRow } from "../src/lib/price-rows";

// tsx compiles the components with the classic JSX transform (tsconfig "preserve"): give them React.
(globalThis as unknown as { React: typeof React }).React = React;

const store = (over: Partial<StoreRow>): StoreRow => ({
  key: "shop",
  name: "Plain Shop",
  title: "Combat Patrol",
  inStock: true,
  cheapest: false,
  price: "$100.00",
  was: null,
  code: null,
  href: "https://plainshop.example.com/p",
  placement: "table" as StoreRow["placement"],
  vote: "https://plainshop.example.com/p",
  ...over,
});
const ebayRow = (over: Record<string, unknown> = {}) => ({
  label: "eBay",
  href: "https://www.ebay.com/sch/i.html?_nkw=x",
  placement: "ebay" as never,
  title: "New, Buy It Now listings",
  price: "$90.00",
  ship: "Free postage",
  vs: null,
  found: true,
  cheapest: false,
  at: "2026-12-02",
  ...over,
});
const data = (over: Partial<PriceListData>): PriceListData => ({
  ebay: ebayRow(),
  amazon: null,
  stores: [],
  wayland: null,
  checkedAt: "2026-12-02T00:00:00.000Z",
  ...over,
});
const html = (d: PriceListData) => renderToStaticMarkup(createElement(PriceList, d));

test("the cheapest store leads with the big BEST PRICE badge; the other stores follow; eBay and Wayland sit in the Sponsored area below them", () => {
  const out = html(
    data({
      stores: [store({ key: "dear", name: "Dear Store", price: "$40.00" }), store({ key: "cheap", name: "Cheap Store", price: "$30.00", cheapest: true })],
      wayland: { label: "Wayland Games", href: "https://www.waylandgames.co.uk/search?q=x", placement: "wayland" as never },
    }),
  );
  assert.match(out, /★ Best price/);
  assert.ok(out.indexOf("Cheap Store") < out.indexOf("Dear Store"), "cheapest store first");
  assert.ok(out.indexOf("Dear Store") < out.indexOf('aria-label="Sponsored"'), "stores before the Sponsored area");
  // The sort caption above the rows also names eBay ("eBay shows its delivered price"), so the paid row is found
  // by its last occurrence, after the Sponsored label.
  assert.ok(out.indexOf("Sponsored") < out.lastIndexOf("eBay"), "the Sponsored label heads the paid rows");
});

test("eBay leads with the big BEST PRICE badge when its delivered price is genuinely cheapest", () => {
  const out = html(
    data({
      ebay: ebayRow({ cheapest: true, price: "$80.00" }),
      stores: [store({ price: "$100.00" })],
      wayland: { label: "Wayland Games", href: "https://www.waylandgames.co.uk/search?q=x", placement: "wayland" as never },
    }),
  );
  assert.match(out, /★ Best price/);
  assert.ok(out.indexOf('data-row="ebay"') < out.indexOf("Plain Shop"), "the eBay row leads the stores");
  assert.ok(out.indexOf('data-row="ebay"') < out.indexOf('aria-label="Sponsored"'), "the cheapest paid row is not in Sponsored");
});

test("a checkout link says Go to checkout on its button; a product link still says View deal", () => {
  const out = html(
    data({
      stores: [store({ key: "checkout", name: "Shopify Store", href: "https://shop.example.com/cart/44123456789012:1" }), store({ key: "plain", name: "Plain Store", href: "https://plain.example.com/products/x" })],
    }),
  );
  assert.match(out, /Go to checkout/);
  assert.match(out, /View deal/);
});

test("stock reads In stock as of the last check, never a bare In stock", () => {
  const out = html(data({ stores: [store({})] }));
  assert.match(out, /In stock as of/);
  const bare = html(data({ stores: [store({})], checkedAt: null, ebay: ebayRow({ found: false, at: null }) }));
  assert.match(bare, /In stock/);
  assert.doesNotMatch(bare, /In stock as of/);
});

test("the search box expands on focus, the search filters hide behind a Filters button, and the quick view ads are bigger", () => {
  const box = readFileSync(new URL("../src/components/SearchBox.tsx", import.meta.url), "utf8");
  assert.match(box, /focused \? "h-12 px-3\.5 shadow-lift"/);
  assert.match(box, /big \|\| focused \? "py-2 text-base"/);
  assert.match(readFileSync(new URL("../src/components/Header.tsx", import.meta.url), "utf8"), /xl:focus-within:w-80/);
  const search = readFileSync(new URL("../src/components/Search.tsx", import.meta.url), "utf8");
  assert.match(search, /filtersOpen/);
  assert.match(search, /Filters\{activeFilterCount/);
  assert.match(readFileSync(new URL("../src/components/QuickEbayAds.tsx", import.meta.url), "utf8"), /w-\[140px\]/);
});

test("the hero and the phone buy bar follow the cheapest price, and a checkout link says Go to checkout", () => {
  const page = readFileSync(new URL("../src/app/[region]/p/[slug]/page.tsx", import.meta.url), "utf8");
  assert.match(page, /const paidHero =/);
  assert.match(page, /heroCheckout \? "Go to checkout" : `Buy at \$\{storeName\(b\.offer\.s\)\}`/);
  assert.match(page, /Buy on eBay/);
  assert.match(readFileSync(new URL("../src/components/StickyBuyBar.tsx", import.meta.url), "utf8"), /isCheckoutLink\(href\) \? "Go to checkout" : "View deal"/);
});

test("a stale eBay listing keeps its last price, and Premium keeps the ads", () => {
  const imp = readFileSync(new URL("../scripts/ebay.ts", import.meta.url), "utf8");
  assert.doesNotMatch(imp, /delete items\[c\.product\.id\]/);
  assert.doesNotMatch(imp, /96 \* 3_600_000/);
  assert.match(imp, /keep the last price/);
  assert.match(readFileSync(new URL("../src/lib/premium-member.ts", import.meta.url), "utf8"), /ADFREE_BOOT_SCRIPT = ``;/);
});

test("the Amazon row uses the same button as the other rows, never its own amber", () => {
  const list = readFileSync(new URL("../src/components/PriceList.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(list, /btn-amazon/);
  assert.match(list, /btn-soft/);
});
