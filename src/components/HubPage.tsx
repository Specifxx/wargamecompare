import Link from "@/components/Link";
import { meta, type Summary } from "@/lib/data";
import { productIndexable, detailIndexed } from "@/lib/index-tiers";
import { listAnswer, mostStocked, stockedKits } from "@/lib/list-answer";
import { formatPrice, type RegionInfo } from "@/lib/regions";
import { PageHead } from "./PageHead";
import { ProductGrid } from "./ProductCard";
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
  chips?: { href: string; label: string; n: number }[];
  /** Labelled rows of related hubs (this army's game, this game's kinds of kit): where to go next from here. Not in the BreadcrumbList. */
  more?: { title: string; chips: { href: string; label: string; n?: number }[] }[];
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
        lead={
          <>
            {answer && <p data-answer="" className="mb-2 text-ink">{answer}</p>}
            <p>{intro}</p>
          </>
        }
      >
        {/* The page's ways onward, as a compact toolbar: one sideways row each on a phone, wrapped from lg (globals.css .chip-row). */}
        {chips && chips.length > 0 && (
          <nav aria-label="Narrow it down" className="chip-row mt-5">
            <div className="scroller gap-2">
              {chips.map((c) => (
                <Link key={c.href} href={c.href} className="chip min-h-10">
                  {c.label} <span className="tabular text-faint">{c.n}</span>
                </Link>
              ))}
            </div>
          </nav>
        )}
        {more?.map(
          (row) =>
            row.chips.length > 0 && (
              <nav key={row.title} aria-label={row.title} className="chip-row">
                <p>{row.title}</p>
                <div className="scroller gap-2">
                  {row.chips.map((c) => (
                    <Link key={c.href} href={c.href} className="chip min-h-10">
                      {c.label} {c.n != null && <span className="tabular text-faint">{c.n}</span>}
                    </Link>
                  ))}
                </div>
              </nav>
            ),
        )}
      </PageHead>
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
        <details className="mt-4 rounded-xl border border-line px-4">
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
    </div>
  );
}
