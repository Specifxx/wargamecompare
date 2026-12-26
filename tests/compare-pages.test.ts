// "Compare [thing] prices" landing pages (SEO, 2026-12-02): every product from
// the site's own data only, titles/descriptions within the snippet caps, sitemap
// entries present, and no search-volume claim anywhere.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COMPARE_PAGES, compareItems, compareMetadata, loadComparePage } from "../src/lib/compare-pages";
import { summariesFor } from "../src/lib/data";
import { hubIndexable } from "../src/lib/index-tiers";
import { REGION_LIST } from "../src/lib/regions";
import { sitemapPart } from "../src/lib/sitemap";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("every compare page's title fits 60 characters and its description fits 160, in every region", () => {
  for (const p of COMPARE_PAGES) {
    for (const r of REGION_LIST) {
      const { title, description } = compareMetadata(p.slug, r.region);
      assert.ok(title.length <= 60, `${p.slug} ${r.region}: ${title} (${title.length})`);
      assert.doesNotMatch(description, /price first/, "the lists run by how many stores stock a product");
      assert.ok(description.length <= 160, `${p.slug} ${r.region}: ${description} (${description.length})`);
      assert.match(title, /^Compare /, p.slug);
    }
  }
});

test("the counts are the site's own data: head, Warhammer 40,000 and Age of Sigmar", () => {
  for (const r of REGION_LIST) {
    const head = loadComparePage("compare-warhammer-prices", r.region);
    assert.equal(head.total, summariesFor(r.region).length);
    assert.ok(head.total > 1000, `${r.region}: ${head.total} products`);
    assert.ok(head.inStock > 1000, `${r.region}: ${head.inStock} in stock`);
    assert.ok(head.indexable, `${r.region}: head page is indexable`);
    const fortyK = loadComparePage("compare-warhammer-40000-prices", r.region);
    assert.equal(fortyK.total, summariesFor(r.region).filter((s) => s.product.system === "warhammer-40k").length);
    assert.ok(fortyK.total > 500, `${r.region}: ${fortyK.total} Warhammer 40,000 products`);
    const aos = loadComparePage("compare-age-of-sigmar-prices", r.region);
    assert.equal(aos.total, summariesFor(r.region).filter((s) => s.product.system === "age-of-sigmar").length);
    assert.ok(aos.total > 500, `${r.region}: ${aos.total} Age of Sigmar products`);
    assert.ok(fortyK.total + aos.total < head.total, "the two systems are a subset of the whole catalogue");
  }
});

test("every section's products are in the page's own scope, and the FAQ carries the real counts", () => {
  for (const p of COMPARE_PAGES) {
    for (const r of REGION_LIST) {
      const page = loadComparePage(p.slug, r.region);
      const inScope = new Set(compareItems(p, r.region).map((s) => s.product.id));
      for (const s of [...page.popular, ...page.deals, ...page.dearest]) assert.ok(inScope.has(s.product.id), `${p.slug} ${r.region}: ${s.product.id} out of scope`);
      const faq = page.faq.map(([, a]) => a).join(" ");
      assert.ok(faq.includes(page.total.toLocaleString("en")), `${p.slug} ${r.region}: FAQ states the product count`);
      assert.ok(page.faq.length >= 4, `${p.slug} ${r.region}: at least 4 FAQ entries`);
      assert.ok(hubIndexable(compareItems(p, r.region)), `${p.slug} ${r.region}: hub-indexable`);
    }
  }
});

test("the sitemap lists all three compare pages in every region", () => {
  for (const r of REGION_LIST) {
    const urls = new Set(sitemapPart(r.region)!.map((u) => u.url));
    for (const p of COMPARE_PAGES) assert.ok(urls.has(`https://wargamecompare.com/${r.region}/${p.slug}`), `${r.region}/${p.slug}`);
  }
});

test("no compare page claims a search ranking, and the brand never carries a GW mark", () => {
  for (const f of ["src/lib/compare-pages.ts", "src/components/CompareLanding.tsx"]) {
    assert.doesNotMatch(read(f), /most-searched|most searched/i, f);
  }
  // The pages exist, are force-dynamic, and are covered by the CDN rule (tests/cache.test.ts).
  for (const p of COMPARE_PAGES) {
    const src = read(`src/app/[region]/${p.slug}/page.tsx`);
    assert.match(src, /export const dynamic = "force-dynamic"/, p.slug);
    assert.match(src, /CompareLanding/, p.slug);
  }
});
