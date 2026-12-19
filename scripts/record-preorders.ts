// Records which products are on pre-order in each market today into data/preorders-seen.json (src/lib/preorder-week.ts): the
// first import day each one was seen on pre-order, so /<region>/pre-orders can say which kits opened this Saturday. Runs in
// refresh-prices.yml after the import; the day is the import's own (data/meta.json updatedAt, UTC). A re-run the same day is harmless.
import fs from "node:fs";
import path from "node:path";
import { releasesFor } from "../src/lib/data";
import { emptySeen, recordPreorders, type PreorderSeenFile } from "../src/lib/preorder-week";
import { REGION_LIST } from "../src/lib/regions";
import type { Meta } from "../src/lib/types";

const DATA = path.join(process.cwd(), "data");
const read = <T>(f: string, fallback: T): T => {
  try {
    return JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8")) as T;
  } catch {
    return fallback;
  }
};

const meta = read<Meta>("meta.json", { updatedAt: "", stores: {}, products: 0 });
const day = (meta.updatedAt || new Date().toISOString()).slice(0, 10);
let file = read<PreorderSeenFile>("preorders-seen.json", emptySeen());
const counts: string[] = [];
for (const r of REGION_LIST) {
  const ids = releasesFor(r.region, day).preorders.map((it) => it.product.id);
  const before = file.m[r.market] ?? {};
  file = recordPreorders(file, r.market, ids, day);
  const fresh = ids.filter((id) => !before[id]).length;
  counts.push(`${r.region} ${ids.length} (${fresh} new)`);
}
fs.writeFileSync(path.join(DATA, "preorders-seen.json"), JSON.stringify(file));
console.log(`pre-orders ${day}: ${counts.join(", ")}${file.seeded === day ? " — seeding day: opening days start from the next import" : ""}`);
