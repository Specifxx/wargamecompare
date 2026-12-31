import { PremiumLine } from "@/components/plans/PremiumLine";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { FamilyCluster } from "@/components/FamilyCluster";
import { mediansFor, meta, summariesFor } from "@/lib/data";
import { deals } from "@/lib/deals";
import { thumb } from "@/lib/images";
import { listAnswer } from "@/lib/list-answer";
import { regionOr404 } from "@/lib/page";
import { formatPrice, REGION_LIST } from "@/lib/regions";
import { ogFor, regionAlternates } from "@/lib/seo";
import { STORE_BY_KEY } from "@/lib/stores";
import { ShareButton } from "@/components/ShareButton";
import { KitTile } from "@/components/list/KitTile";
import { WallView } from "@/components/list/WallView";
import { fanOf } from "@/lib/list-fan";
import { googleRobots, pathInGoogleCore } from "@/lib/google-core";

export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { region: string } }): Metadata {
  const r = regionOr404(params.region);
  const title = `Warhammer deals in ${r.inName} today: biggest savings on RRP`;
  const description = `Warhammer kits, Combat Patrols and paints at least 10% under RRP (or under the median store price) in ${r.inName} today, from the stores we compare.`;
  return { title: { absolute: title }, description, ...googleRobots(pathInGoogleCore(`/${r.region}/deals`)), alternates: regionAlternates(r.region, "/deals", REGION_LIST.map((x) => x.region)), openGraph: ogFor(`/${r.region}/deals`, title, description, `/${r.region}/deals/opengraph-image`) };
}

export default function DealsPage({ params }: { params: { region: string } }) {
  const r = regionOr404(params.region);
  const list = deals(summariesFor(r.region), mediansFor(r.region)).slice(0, 150);
  const answer = listAnswer(
    `Biggest Warhammer savings in ${r.inName}`,
    meta().updatedAt,
    list.map((d) => ({ name: d.s.product.name, price: formatPrice(d.s.best!, r.region), note: `${Math.round(d.saving * 100)}% under ${d.basis === "rrp" ? "the RRP" : "the median"} of ${formatPrice(d.ref, r.region)}` })),
  );
  return (
    <div className="page py-6 sm:py-8">
      <PageHead
        crumbs={[{ path: `/${r.region}`, label: r.name }, { path: `/${r.region}/deals`, label: "Deals" }]}
        fan={fanOf(list.map((d) => d.s.product))}
        title={<>Warhammer deals in {r.inName} today</>}
        lead={
          <>
            {answer && <p data-answer="" className="mb-2 text-ink">{answer}</p>}
            <p>
              In stock today at least 10% under the RRP two or more stores state, or under the median price of three or more stores. Item price; shipping extra.
            </p>
          </>
        }
      />
      <ShareButton title={`Warhammer deals in ${r.inName} today`} path={`/${r.region}/deals`} medium="deals" text={`${list.length} Warhammer products under RRP or the median store price in ${r.inName} today`} className="mt-4" />
      <p className="mt-3 text-sm"><Link href="/is-this-a-good-price" className="font-bold text-brand hover:underline">Is this a good price? Check a kit against its stores</Link></p>
      <div className="deck-status">
        <p><b>{list.length}</b> {list.length === 1 ? "kit" : "kits"} at least 10% under</p>
        <div><WallView /></div>
      </div>
      <div className="deck-list">
        {list.length ? (
          <div className="kit-wall">
            {list.map((d) => (
              <KitTile
                key={d.s.product.id}
                href={`/${r.region}/p/${d.s.product.id}`}
                img={thumb(d.s.product.image, 300)}
                name={d.s.product.name}
                type={d.s.product.type}
                badge={`−${Math.round(d.saving * 100)}%`}
                sub={`at ${STORE_BY_KEY.get(d.s.bestStore ?? "")?.name ?? d.s.bestStore}`}
                price={formatPrice(d.s.best!, r.region)}
                note={<small>{d.basis === "rrp" ? "RRP" : "median"} {formatPrice(d.ref, r.region)}</small>}
              />
            ))}
          </div>
        ) : (
          <p className="deck-none">No deals today.</p>
        )}
      </div>
      <PremiumLine at="deals" region={r.region} />
      <FamilyCluster region={r.region} />
    </div>
  );
}
