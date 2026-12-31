import type { Metadata } from "next";
import Link from "next/link";
import { meta, mediansFor, offersFor, summariesFor } from "@/lib/data";
import { deals } from "@/lib/deals";
import { rankSummaries } from "@/lib/home-demand";
import { listAnswer, wantedKits } from "@/lib/list-answer";
import { saleAbout, saleWhen, saleYear, SALE_SEASONS, type SaleSlug, saleIndexable } from "@/lib/sale-seasons";
import { thumb } from "@/lib/images";
import { regionOr404 } from "@/lib/page";
import { formatPrice, REGION_LIST } from "@/lib/regions";
import { ogFor, regionAlternates } from "@/lib/seo";
import { STORE_BY_KEY } from "@/lib/stores";
import { googleRobots, pathInGoogleCore } from "@/lib/google-core";

// The seasonal sale pages, /<region>/boxing-day, /<region>/january-sales and /<region>/lunar-new-year (DECISIONS.md, "Seasonal
// sale pages", 2026-11-02): one URL per region kept every year, with the Black Friday page's rows (in stock, 10%+ under RRP or the
// median of three or more stores, today). Never a "was" price, a countdown or an invented sale. Every region has its own page.

const today = () => (meta().updatedAt || new Date().toISOString()).slice(0, 10);

export function saleMetadata(slug: SaleSlug, { params }: { params: { region: string } }): Metadata {
  const r = regionOr404(params.region);
  const year = saleYear(slug, today());
  const name = SALE_SEASONS[slug].name;
  const title = `Warhammer ${name} deals ${year} in ${r.inName}: store prices under RRP`;
  const description = `${name} ${year} Warhammer deals in ${r.inName}: kits, Combat Patrols and paints at least 10% under RRP or the median store price today, updated every day.`;
  return { title: { absolute: title }, description, alternates: regionAlternates(r.region, `/${slug}`, REGION_LIST.map((x) => x.region)), openGraph: ogFor(`/${r.region}/${slug}`, title, description), ...(saleIndexable(slug, new Date().toISOString().slice(0, 10)) ? googleRobots(pathInGoogleCore(`/${r.region}/${slug}`)) : { robots: { index: false, follow: true } }) };
}

export function SaleSeasonPage({ slug, params }: { slug: SaleSlug; params: { region: string } }) {
  const r = regionOr404(params.region);
  const now = today();
  const year = saleYear(slug, now);
  const all = deals(summariesFor(r.region), mediansFor(r.region));
  const list = all.slice(0, 100);
  // The deals people want most, not the widest gaps: those are on /deals, and are the likeliest to be a shop's wrong price.
  const answer = listAnswer(`Top Warhammer deals in ${r.inName}`, meta().updatedAt, wantedKits(rankSummaries(all.map((d) => d.s)), (id) => offersFor(id, r.region), r.region));
  return (
    <div className="page py-6 sm:py-8">
      <h1 className="ph-title">Warhammer {SALE_SEASONS[slug].name} deals in {r.inName}, {year}</h1>
      <div className="ph-lead">
        {answer && <p data-answer="" className="mb-2 text-ink">{answer}</p>}
        <p>
          {saleWhen(slug, year)} Below are the {list.length} biggest savings in stock today, at least 10% under the RRP stores state or the median price of three or
          more stores. Item price; shipping extra.
        </p>
      </div>
      <div className="card mt-6 divide-y divide-line overflow-hidden">
        {list.map((d) => (
          <Link key={d.s.product.id} href={`/${r.region}/p/${d.s.product.id}`} className="lr group">
            <div className="plate h-14 w-14 shrink-0">{d.s.product.image && <img src={thumb(d.s.product.image, 120) ?? undefined} alt={d.s.product.name} width={56} height={56} loading="lazy" className="h-full w-full object-contain p-1 mix-blend-multiply" />}</div>
            <div className="min-w-0 flex-1">
              <p className="lr-name group-hover:text-brand">{d.s.product.name}</p>
              <p className="lr-sub">
                at {STORE_BY_KEY.get(d.s.bestStore ?? "")?.name ?? d.s.bestStore} · {d.basis === "rrp" ? "RRP" : "median"} <span className="tabular">{formatPrice(d.ref, r.region)}</span>
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="tabular font-display text-lg font-bold leading-6">{formatPrice(d.s.best!, r.region)}</p>
              <p className="tabular text-xs font-bold text-open">−{Math.round(d.saving * 100)}%</p>
            </div>
          </Link>
        ))}
        {!list.length && <p className="px-5 py-6 text-muted">No product is 10% under RRP or the median store price in {r.inName} today.</p>}
      </div>
      <p className="mt-6 max-w-2xl text-sm text-muted">
        {saleAbout(slug, year)} The page updates every day through the sales. We only see what a store asks when we read its prices: check the store&rsquo;s page before you buy.
      </p>
      <p className="link-line mt-8">
        <Link href={`/${r.region}/deals`} className="art-link">Today&rsquo;s deals</Link> · <Link href={`/${r.region}/black-friday`} className="art-link">Black Friday deals</Link> · <Link href={`/${r.region}/guides/discount-stores-vs-rrp`} className="art-link">Store savings vs RRP</Link> ·{" "}
        <Link href={`/${r.region}/stores`} className="art-link">Stores we compare</Link>
      </p>
    </div>
  );
}
