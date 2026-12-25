import Link from "@/components/Link";
import { meta, type Summary } from "@/lib/data";
import { productIndexable, detailIndexed } from "@/lib/index-tiers";
import { listAnswer, mostStocked, stockedKits } from "@/lib/list-answer";
import { formatPrice, type RegionInfo } from "@/lib/regions";
import { FACTIONS, SYSTEMS, TYPES } from "@/lib/catalog";
import { ebaySearchUrl } from "@/lib/affiliate";
import { fanOf } from "@/lib/list-fan";
import { ListLinks, type ListLink } from "./list/ListLinks";
import { PageHead } from "./PageHead";
import { ProductGrid } from "./ProductCard";
import { Search } from "./Search";
import { Empty, Section } from "./Section";

const SHOWN = 96;

/** A game, army or product-type page: what is in stock first, then the rest, capped, with a link to search for all. */
export function HubPage({
  r,
  title,
  about,
  intro,
  items,
  searchHref,
  chips,
  chipsTitle = "Narrow it down",
  fixed,
  more,
  path,
}: {
  r: RegionInfo;
  /** This page's path, for its BreadcrumbList. */
  path: string;
  title: string;
  /** What the list is of, for the first line: "Necrons", "Warhammer paints". */
  about: string;
  intro: string;
  items: Summary[];
  searchHref: string;
  chips?: ListLink[];
  chipsTitle?: string;
  /** What this hub is a list of, for its filter bar. */
  fixed: { system?: string; faction?: string; type?: string };
  /** Labelled rows of related hubs (this army's game, this game's kinds of kit): where to go next from here. Not in the BreadcrumbList. */
  more?: { title: string; chips: ListLink[]; here?: ListLink; after?: boolean }[];
}) {
  const inStock = items.filter((s) => s.inStock > 0);
  // A bounded second shelf for deeper comparisons, without another image grid.
  const moreKits = detailIndexed(r.region) ? inStock.slice(SHOWN)
    .filter(s => productIndexable(s) && s.best != null)
    .sort((a, b) => b.inStock - a.inStock || a.best! - b.best!).slice(0, 48) : [];
  const sold = items.filter((s) => s.inStock === 0);
  const answer = listAnswer(`Cheapest prices for ${about} in ${r.inName}`, meta().updatedAt, stockedKits(mostStocked(items), r.region));
  return (
    <div className="page py-6 sm:py-8">
      <PageHead
        ld
        crumbs={[
          { path: `/${r.region}`, label: r.name },
          { path, label: title },
        ]}
        title={title}
        fan={fanOf(inStock.slice(0, 40).map((s) => s.product))}
        lead={
          <>
            {answer && <p data-answer="" className="mb-2 text-ink">{answer}</p>}
            <p>{intro}</p>
          </>
        }
      >
        {/* The page's ways onward: kinds of kit as drawn pills, armies and games as one quiet row each. Plain links in the HTML. */}
        {chips && chips.length > 0 && <ListLinks title={chipsTitle} links={chips} />}
        {more?.map((row) => !row.after && row.chips.length > 0 && <ListLinks key={row.title} title={row.title} links={row.chips} here={row.here} />)}
      </PageHead>
      <Search
        region={r.region}
        fixed={fixed}
        total={`${items.length.toLocaleString("en")} ${items.length === 1 ? "product" : "products"}`}
        systems={SYSTEMS.map((x) => [x.slug, x.name])}
        factions={fixed.system && !["warhammer-40k", "age-of-sigmar", "kill-team"].includes(fixed.system) ? [] : FACTIONS.filter((f) => !fixed.system || items.some((s) => s.product.faction === f.slug)).map((f) => [f.slug, f.name])}
        types={TYPES.filter((t) => items.some((s) => s.product.type === t.slug)).map((t) => [t.slug, t.name])}
        ebayBase={ebaySearchUrl("QUERY", r.region, "browse-empty")}
        ebayBrowse={ebaySearchUrl("QUERY", r.region, "browse-ebay")}
        suggest={[{ href: `/${r.region}/deals`, label: "Today’s deals" }, { href: `/${r.region}/new-releases`, label: "New releases" }, { href: `/${r.region}/search`, label: "Search every kit" }]}
      >
      <Section title={`In stock (${inStock.length.toLocaleString("en")})`} href={inStock.length > SHOWN ? searchHref : undefined} linkLabel={`See all ${inStock.length.toLocaleString("en")} in stock`}>
        {inStock.length ? (
          <ProductGrid items={inStock.slice(0, SHOWN)} region={r.region} eager={4} />
        ) : (
          <Empty actions={[{ href: `/${r.region}/deals`, label: "Today’s deals" }, { href: `/${r.region}/new-releases`, label: "New releases" }, { href: `/${r.region}/search`, label: "Search every kit" }]}>
            Nothing in stock at the stores we compare today.
          </Empty>
        )}
      </Section>
      {moreKits.length > 0 && (
        <details className="mt-8 rounded-xl border border-line px-4">
          <summary className="cursor-pointer py-3 font-semibold">More in-stock comparisons ({moreKits.length})</summary>
          <ul className="grid gap-x-6 pb-2 sm:grid-cols-2">
            {moreKits.map(({ product, best, inStock: count }) => (
              <li key={product.id} className="border-t border-line">
                <Link href={`/${r.region}/p/${product.id}`} prefetch={false}
                  data-qv={product.id} data-qv-region={r.region} data-qv-name={product.name}
                  className="flex min-h-12 items-center justify-between gap-3 py-3 text-sm">
                  <span className="min-w-0 font-medium">{product.name}
                    <span className="block text-xs text-muted">{count} {count === 1 ? "store" : "stores"} in stock</span>
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums">{formatPrice(best!, r.region)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </details>
      )}
      {sold.length > 0 && (
        <Section title={`Sold out everywhere today (${sold.length.toLocaleString("en")})`}>
          <ProductGrid items={sold.slice(0, 24)} region={r.region} />
        </Section>
      )}
      </Search>
      {/* Where to go next, once this list is read: other games, other armies. */}
      {more?.map((row) => row.after && row.chips.length > 0 && <ListLinks key={row.title} title={row.title} links={row.chips} />)}
    </div>
  );
}
