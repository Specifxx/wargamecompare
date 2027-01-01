import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { googleRobots, NOT_FOR_GOOGLE, pathInGoogleCore, productInGoogleCore } from "../src/lib/google-core";
import { regionAlternates } from "../src/lib/seo";
import { googleSitemapPart, sitemapPart, sitemapParts } from "../src/lib/sitemap";
import { SITE_URL } from "../src/lib/site";

test("Google is asked to read the US pages, each country's home and Black Friday page, and nothing else (owner, 2026-12-31: less is more)", () => {
  for (const p of ["/", "/price-report", "/us", "/uk", "/au", "/nz", "/nz/black-friday", "/us/deals", "/us/pre-orders", "/us/guides/cheapest-way-to-start", "/us/game/kill-team", "/us/faction/orks", "/us/compare-warhammer-prices"])
    assert.equal(pathInGoogleCore(p), true, p);
  for (const p of ["/uk/deals", "/au/pre-orders", "/uk/guides/cheapest-way-to-start", "/ca/p/x", "/uk/game/kill-team", "/us/stores/x", "/au/stores/goodgames", "/uk/compare-warhammer-prices", "/us/search"])
    assert.equal(pathInGoogleCore(p), false, p);
});

test("products: the US page of a combat patrol, starter set or army box; what it is, never today's stock", () => {
  assert.equal(productInGoogleCore("us", "combat-patrols"), true);
  assert.equal(productInGoogleCore("us", "miniatures"), false);
  assert.equal(productInGoogleCore("uk", "combat-patrols"), false);
  assert.equal(productInGoogleCore("us", null), false);
});

test("hidden from Google by name only, and a hidden copy advertises no other copy", () => {
  assert.deepEqual(NOT_FOR_GOOGLE, { index: true, follow: true, googleBot: "none" });
  assert.deepEqual(googleRobots(true), {});
  assert.equal(regionAlternates("uk", "/deals", ["uk", "us"])!.languages, undefined);
  assert.equal(regionAlternates("us", "/deals", ["uk", "us"])!.languages, undefined);
  assert.equal(Object.keys(regionAlternates("us", "/black-friday", ["uk", "us"])!.languages!).length, 3);
});

test("the sitemap Google reads is the core of the full list; IndexNow keeps the full list", () => {
  let google = 0;
  let full = 0;
  for (const part of sitemapParts()) {
    const urls = googleSitemapPart(part)!;
    assert.ok(urls.length > 0, `${part} is never an empty file`);
    for (const u of urls) assert.ok(pathInGoogleCore(u.url.slice(SITE_URL.length) || "/"), u.url);
    google += urls.length;
    full += sitemapPart(part)!.length;
  }
  assert.ok(google < 350 && google < full, `${google} of ${full}`);
  assert.equal(googleSitemapPart("xx"), null);
});

test("the Google-only tag never spells out noindex: Brave (Claude's search) drops a page whose <head> holds the word", () => {
  const files = ["src/lib/google-core.ts"];
  for (const f of files) {
    const code = readFileSync(f, "utf8").split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    assert.match(code, /googleBot: "none"/, f);
    assert.doesNotMatch(code, /googleBot: \{ index: false|name="googlebot" content="noindex/, f);
  }
});
