// "Compare [thing] prices" landing pages (SEO, 2026-12-02, following DexCompare's
// /<region>/compare-pokemon-card-prices): one page per region per head keyword,
// every product from the site's own data only. No invented prices, counts,
// volumes or testimonials; the "Popular now" rows are the site's own
// most-viewed/most-stocked ranking, never a search-volume claim (lib/home-demand.ts).
// "Warhammer" is what people search, not "wargame": the head page is
// /compare-warhammer-prices. The brand, domain and logo never contain GW marks
// (tests/ip.test.ts); these page slugs and product names only describe what the
// stores sell, as the existing /game/warhammer-40k hubs already do.
import { mediansFor, summariesFor, type Summary } from "./data";
import { deals } from "./deals";
import { homeFloor, dearer } from "./home";
import { rankSummaries } from "./home-demand";
import { hubIndexable } from "./index-tiers";
import { formatPrice, REGIONS, type Region, type RegionInfo } from "./regions";
import { STORE_BY_KEY, storesInMarket } from "./stores";

export interface ComparePageDef {
  /** URL slug under /<region>/ (no leading slash). */
  slug: string;
  /** Game system slug, or null for every system (the head page). */
  system: string | null;
  /** Short name for copy, e.g. "Warhammer" / "Warhammer 40,000". */
  name: string;
}

export const COMPARE_PAGES: ComparePageDef[] = [
  { slug: "compare-warhammer-prices", system: null, name: "Warhammer" },
  { slug: "compare-warhammer-40000-prices", system: "warhammer-40k", name: "Warhammer 40,000" },
  { slug: "compare-age-of-sigmar-prices", system: "age-of-sigmar", name: "Age of Sigmar" },
];

export const COMPARE_PAGE_BY_SLUG = Object.fromEntries(COMPARE_PAGES.map((p) => [p.slug, p])) as Record<string, ComparePageDef>;

/** The summaries a page compares in a region. */
export function compareItems(def: ComparePageDef, region: Region): Summary[] {
  const all = summariesFor(region);
  return def.system ? all.filter((s) => s.product.system === def.system) : all;
}

export interface ComparePageData {
  def: ComparePageDef;
  r: RegionInfo;
  path: string;
  title: string;
  total: number;
  inStock: number;
  stores: number;
  popular: Summary[];
  deals: Summary[];
  dearest: Summary[];
  systems: { href: string; label: string; n: number }[];
  indexable: boolean;
  faq: [string, string][];
}

export function loadComparePage(slug: string, region: Region): ComparePageData {
  const def = COMPARE_PAGE_BY_SLUG[slug];
  if (!def) throw new Error(`unknown compare page: ${slug}`);
  const r = REGIONS[region];
  const items = compareItems(def, region);
  const inStockItems = items.filter((s) => s.inStock > 0);
  const floor = homeFloor(items);
  const popular = rankSummaries(dearer(inStockItems, floor)).slice(0, 12);
  const dealItems = deals(items, mediansFor(region)).map((d) => d.s).slice(0, 12);
  const dearest = [...inStockItems]
    .filter((s) => s.best != null)
    .sort((a, b) => (b.best as number) - (a.best as number) || a.product.name.localeCompare(b.product.name))
    .slice(0, 12);
  const cheapest = [...inStockItems].filter((s) => s.best != null).sort((a, b) => (a.best as number) - (b.best as number))[0] ?? null;
  const stores = storesInMarket(r.market).length;
  const systems = COMPARE_PAGES.map((p) => ({ href: `/${region}/${p.slug}`, label: p.name, n: compareItems(p, region).length })).filter((x) => x.n > 0);
  const title = `Compare ${def.name} prices in ${r.inName}`;
  const faq: [string, string][] = [
    [
      `How many ${def.name} products does WargameCompare compare in ${r.inName}?`,
      `${items.length.toLocaleString("en")} ${def.name} products, ${inStockItems.length.toLocaleString("en")} of them in stock today, across the independent stores WargameCompare checks in ${r.inName}.`,
    ],
    ...(cheapest
      ? ([
          [
            `What is the cheapest ${def.name} product in stock in ${r.inName}?`,
            `${cheapest.product.name} from ${formatPrice(cheapest.best as number, region)} at ${STORE_BY_KEY.get(cheapest.bestStore as string)?.name ?? cheapest.bestStore}, the cheapest in-stock price at the latest price check.`,
          ],
        ] as [string, string][])
      : []),
    [
      "How much can I save on RRP?",
      "The biggest savings today are listed below, each one the cheapest in-stock price against the product's stated RRP or the stores' median price, whichever the page shows.",
    ],
    [
      "Is WargameCompare affiliated with Games Workshop?",
      "No. WargameCompare is an independent price comparison site. It is not affiliated with, endorsed or sponsored by Games Workshop Limited, and Warhammer, Warhammer 40,000, Age of Sigmar and Citadel are trademarks of Games Workshop Limited, used here only to describe the products the stores sell.",
    ],
  ];
  return {
    def,
    r,
    path: `/${region}/${slug}`,
    title,
    total: items.length,
    inStock: inStockItems.length,
    stores,
    popular,
    deals: dealItems,
    dearest,
    systems,
    indexable: hubIndexable(items),
    faq,
  };
}

/** Metadata title (absolute) and description, both length-checked in tests/compare-pages.test.ts. */
export function compareMetadata(slug: string, region: Region): { title: string; description: string } {
  const page = loadComparePage(slug, region);
  return {
    title: page.title,
    description: `${page.total.toLocaleString("en")} ${page.def.name} products compared across independent stores in ${page.r.inName}, each with its cheapest in-stock price and the saving on RRP.`,
  };
}
