// Navigation from the first page (owner, 2026-10-28) and eBay across the site: every menu link is a real page, and every region
// page carries the eBay strip above its footer.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FACTION_BY_SLUG, SYSTEM_BY_SLUG, TYPE_BY_SLUG } from "../src/lib/catalog";
import { navGroups, retargetHref } from "../src/lib/nav";
import { GUIDE_BY_SLUG } from "../src/lib/guides";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("every menu link is a page that exists", () => {
  for (const g of navGroups("uk")) {
    for (const l of g.links) {
      const m = /^\/uk\/(game|faction|type)\/([a-z0-9-]+)$/.exec(l.href);
      if (m) {
        const map = { game: SYSTEM_BY_SLUG, faction: FACTION_BY_SLUG, type: TYPE_BY_SLUG }[m[1] as "game" | "faction" | "type"];
        assert.ok(map.has(m[2]), l.href);
      } else if (l.href.startsWith("/uk/guides/")) assert.ok(GUIDE_BY_SLUG.has(l.href.slice("/uk/guides/".length)), l.href);
      else assert.match(l.href, /^\/uk\/(deals|pre-orders|new-releases|black-friday|cyber-monday|stores)$|^\/(about|contact|creators|forum|feedback)$/, l.href);
    }
  }
  assert.equal(retargetHref("/uk/deals", "nz"), "/nz/deals");
  assert.equal(retargetHref("/about", "nz"), "/about");
});

test("no 'continue to region' step: the landing page has shortcuts and the full menu", () => {
  assert.doesNotMatch(read("src/components/RegionSuggest.tsx"), /Compare prices in/);
  // No sidebar since the 2026-12-18 redesign: the header menus (HeaderNav) and the phone menu carry every group.
  assert.doesNotMatch(read("src/app/(site)/layout.tsx"), /SideNav/);
  assert.match(read("src/components/Header.tsx"), /HeaderNav/);
  assert.match(read("src/components/Header.tsx"), /MobileMenu/);
});

test("the one ad block: below every page's content and above the footer, labelled Ad, never a store's photo, no other strip or box (owner, 2026-11-13)", () => {
  const layout = read("src/app/[region]/layout.tsx");
  assert.match(layout, /<InlineAds tiles=\{tiles\} \/>/);
  assert.ok(layout.indexOf("<InlineAds ") > layout.indexOf("{children}") && layout.indexOf("<InlineAds ") < layout.indexOf("<Footer"));
  assert.match(read("src/app/(site)/layout.tsx"), /<SoftInlineAds all=\{all\} \/>/);
  const block = read("src/components/InlineAds.tsx");
  assert.match(block, /ad-pill/);
  assert.doesNotMatch(block, /product\.image|p\.image/);
  for (const f of ["src/app/[region]/page.tsx", "src/components/HubPage.tsx", "src/app/[region]/p/[slug]/page.tsx", "src/app/[region]/deals/page.tsx", "src/app/[region]/new-releases/page.tsx", "src/app/[region]/guides/[slug]/page.tsx"]) assert.doesNotMatch(read(f), /<EbayStrip|<EbayBox|<InlineAds/, f);
});

test("the cheapest row leads the list and the paid rows sit at the top of the same list, with no Sponsored box (owner, 2026-12-05)", () => {
  const page = read("src/app/[region]/p/[slug]/page.tsx");
  // The rows are drawn by PriceList (shared with the quick view) from lib/price-rows.ts.
  assert.match(page, /<PriceList \{\.\.\.priceRows\(p, region, "product"\)\} \/>/);
  const list = read("src/components/PriceList.tsx");
  // The cheapest row overall leads (a paid winner or the cheapest store); the paid rows that are not the cheapest
  // render at the top of the same list, right after the leading row, with the big BEST PRICE badge on the cheapest.
  assert.match(list, /const leadPaid = ebay\.cheapest \? "ebay" : amazon\?\.cheapest \? "amazon" : null;/);
  assert.doesNotMatch(list, /aria-label="Sponsored"/);
  assert.ok(list.indexOf("paidRows.map") < list.indexOf("tailStores.map"), "paid rows before the other stores");
  assert.match(list, /★ Best price/);
  assert.doesNotMatch(list, />Cheapest</);
  for (const s of [page, list]) assert.doesNotMatch(s, /Shown first/); // owner, 2026-10-30: no wording about the order
  assert.match(page, /<QuickEbayAds page data=\{ebayListings\(p, region, "item-ebay"\)\}/);
  assert.match(read("src/lib/price-rows.ts"), /cheapest: o\.in && i === 0 && !ebayWins && !amazonWins,/);
  assert.match(read("src/components/Search.tsx"), /placement="browse-ebay"/);
});

test("header: Games, Armies and Products dropdowns, seven items at most, every dropdown link a real hub (Bill, 2026-11-09)", async () => {
  const { headerNavItems } = await import("../src/components/Header");
  for (const today of ["2026-06-01", "2026-11-20"]) {
    const items = headerNavItems("uk", today);
    // Below xl the xl-only items hide, and the row must stay short enough to hold the search box.
    assert.ok(items.length <= 8 && items.filter((i) => !i.xl).length <= 7, `${today}: ${items.map((i) => i.label)}`);
    for (const label of ["Games", "Armies", "Products"]) {
      const it = items.find((i) => i.label === label);
      assert.ok(it?.menu?.[0]?.links.length, label);
      assert.equal(it.href, it.menu[0].links[0].href, `${label} goes to its first hub`);
    }
  }
});

test("menus link only hubs that hold products (no dead ends)", () => {
  const live = { game: new Set(["warhammer-40k"]), faction: new Set(["necrons"]), type: new Set(["paints"]) };
  const links = navGroups("au", live).flatMap((g) => g.links.map((l) => l.href));
  assert.ok(links.includes("/au/game/warhammer-40k") && links.includes("/au/faction/necrons") && links.includes("/au/type/paints"));
  assert.ok(!links.includes("/au/game/warcry") && !links.includes("/au/faction/orks") && !links.includes("/au/type/terrain"));
  assert.ok(navGroups("au").flatMap((g) => g.links).length > links.length, "no filter: the whole list");
});

test("hub pages say where to go next: the game, the other armies, the kinds of kit", () => {
  assert.match(read("src/app/[region]/faction/[faction]/page.tsx"), /title: "Game"/);
  assert.match(read("src/app/[region]/game/[system]/page.tsx"), /By kind of kit/);
  assert.match(read("src/app/[region]/type/[type]/page.tsx"), /By game/);
  assert.match(read("src/components/HubPage.tsx"), /more\?\.map/);
});

test("header: Deals and Guides open dropdowns of real links; no link is lost from the Deals & more group (Bill, 2026-11-09)", async () => {
  const { headerNavItems } = await import("../src/components/Header");
  const items = headerNavItems("au", "2026-06-01");
  const labels = items.map((i) => i.label);
  assert.deepEqual(labels, ["Games", "Armies", "Products", "Deals", "Guides", "Stores"]);
  const hrefs = items.flatMap((i) => i.menu?.flatMap((c) => c.links.map((l) => l.href)) ?? []);
  for (const h of ["/au/deals", "/au/new-releases", "/au/guides/cheapest-way-to-start", "/creators", "/about", "/contact"]) assert.ok(hrefs.includes(h), h);
});

test("NavMenu: hover intent, click toggle, Escape, arrow keys, focus-out and aria, one file for the family", () => {
  const src = read("src/components/NavMenu.tsx");
  for (const needle of ["OPEN_MS", "CLOSE_MS", 'e.key === "Escape"', "ArrowDown", "aria-expanded", "aria-controls", "pointerdown", "onBlur", "usePathname"]) assert.ok(src.includes(needle), needle);
});
