// One shared render for the "Compare [thing] prices" landing pages (lib/compare-pages.ts):
// intro with real counts, Popular now / Biggest savings / Highest-priced rows,
// a compare-by-system row, and a printed FAQ with FAQPage JSON-LD. One region per
// page, as on the /game/[system] hubs.
import Link from "@/components/Link";
import { fanOf } from "@/lib/list-fan";
import { LinkRow } from "./list/ListLinks";
import { PageHead } from "./PageHead";
import { ProductGrid } from "./ProductCard";
import { Empty, Section } from "./Section";
import { meta } from "@/lib/data";
import { listAnswer, stockedKits } from "@/lib/list-answer";
import { faqLd, jsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import type { ComparePageData } from "@/lib/compare-pages";

export function CompareLanding({ page }: { page: ComparePageData }) {
  const { def, r, path, title, total, inStock, stores, popular, deals, dearest, systems, faq } = page;
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: popular.slice(0, 10).map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.product.name, url: `${SITE_URL}/${r.region}/p/${s.product.id}` })),
  };
  const answer = listAnswer(`Cheapest prices for ${def.name} in ${r.inName}`, meta().updatedAt, stockedKits(popular, r.region));
  return (
    <div className="page py-6 sm:py-8">
      <PageHead
        ld
        crumbs={[
          { path: `/${r.region}`, label: r.name },
          { path, label: title },
        ]}
        title={title}
        fan={fanOf(popular.map((s) => s.product))}
        lead={
          <>
            {answer && <p data-answer="" className="mb-2 text-ink">{answer}</p>}
            <p>
              {total.toLocaleString("en")} {def.name} products, {inStock.toLocaleString("en")} of them in stock today, compared across {stores} independent stores in {r.inName}.
              {r.taxNote}
            </p>
          </>
        }
      >
        <LinkRow title="Compare by game" label="By game" links={systems.map((s) => ({ href: s.href, label: `Compare ${s.label} prices`, n: s.n }))} />
      </PageHead>
      {popular.length > 0 && (
        <Section title="Popular now" kicker="Most-viewed and most-stocked, most likely to sell first">
          <ProductGrid items={popular} region={r.region} eager={4} />
        </Section>
      )}
      {deals.length > 0 && (
        <Section title="Biggest savings today" kicker="Cheapest in-stock price furthest under RRP or the stores' median" href={`/${r.region}/deals`} linkLabel="All deals">
          <ProductGrid items={deals} region={r.region} />
        </Section>
      )}
      {dearest.length > 0 && (
        <Section title="Highest-priced in stock" kicker="The dearest kits the stores have in stock today">
          <ProductGrid items={dearest} region={r.region} />
        </Section>
      )}
      {popular.length === 0 && deals.length === 0 && dearest.length === 0 && (
        <Section title="Nothing in stock">
          <Empty actions={[{ href: `/${r.region}/deals`, label: "Today’s deals" }, { href: `/${r.region}/search`, label: "Search every kit" }]}>Nothing in stock at the stores we compare today.</Empty>
        </Section>
      )}
      <Section title="Frequently asked questions">
        <dl>
          {faq.map(([q, a]) => (
            <div key={q} className="mb-4">
              <dt className="font-semibold">{q}</dt>
              <dd className="mt-1 text-muted">{a}</dd>
            </div>
          ))}
        </dl>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqLd(faq)) }} />
        {popular.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(itemList) }} />}
      </Section>
    </div>
  );
}
