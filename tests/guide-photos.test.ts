import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { GUIDES } from "../src/lib/guides";
import { GUIDE_TYPES, guidePhotos } from "../src/lib/guide-photos";
import { REGION_LIST } from "../src/lib/regions";
import { allProducts } from "../src/lib/data";

// Every guide shows a real product photo (owner, 2026-12-18), never a drawn text-only cover.

test("every guide names its kinds of box and has a real store photo in every region with data", () => {
  const hasData = allProducts().length > 0;
  for (const g of GUIDES) {
    assert.ok(GUIDE_TYPES[g.slug]?.length, `${g.slug} names no box types in lib/guide-photos.ts`);
    if (!hasData) continue;
    for (const r of REGION_LIST) {
      const photos = guidePhotos(g.slug, r.region);
      assert.ok(photos.length >= 1, `${g.slug} has no photo in ${r.region}`);
      for (const ph of photos) assert.match(ph.src, /^https:\/\//);
    }
  }
});

test("the home page, the guides index and the guide page draw GuideThumb; the link preview is the photo", () => {
  for (const f of ["src/app/(site)/page.tsx", "src/app/[region]/guides/page.tsx", "src/app/[region]/guides/[slug]/page.tsx"]) {
    assert.match(fs.readFileSync(f, "utf8"), /<GuideThumb/, `${f} does not draw GuideThumb`);
  }
  const page = fs.readFileSync("src/app/[region]/guides/[slug]/page.tsx", "utf8");
  assert.match(page, /ogFor\([^)]*guidePhotos\(g\.slug, r\.region\)\[0\]\?\.src\)/);
  assert.doesNotMatch(page, /g\.image\)/);
});

test("the home guides row sits right after the savings row, before the categories, and shows on phones (owner, 2026-12-20)", () => {
  const src = fs.readFileSync("src/app/(site)/page.tsx", "utf8");
  const guides = src.indexOf("Warhammer guides for");
  assert.ok(guides > src.indexOf("Biggest savings in"), "guides before the savings");
  assert.ok(guides < src.indexOf('title="Shop by category"'), "guides after the categories");
  assert.ok(src.indexOf('<div className="hidden sm:block">') > guides, "guides inside a phone-hidden block");
});
