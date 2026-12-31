import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { FamilyCluster } from "@/components/FamilyCluster";
import { meta, offersFor, releasesFor } from "@/lib/data";
import { thumb } from "@/lib/images";
import { listAnswer, releaseKits } from "@/lib/list-answer";
import { regionOr404 } from "@/lib/page";
import { formatPrice, REGION_LIST } from "@/lib/regions";
import type { ReleaseItem } from "@/lib/releases";
import { ogFor, regionAlternates } from "@/lib/seo";
import { KitTile } from "@/components/list/KitTile";
import { fanOf } from "@/lib/list-fan";
import { googleRobots, pathInGoogleCore } from "@/lib/google-core";

// New releases and pre-orders (lib/releases.ts): what stores are taking pre-orders for, with the release date their own titles
// state, then what the import first saw in the last 45 days. Cached by the CDN like every region page (next.config.js).
export const dynamic = "force-dynamic";

const longDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function generateMetadata({ params }: { params: { region: string } }): Metadata {
  const r = regionOr404(params.region);
  const title = `New Warhammer releases and pre-orders in ${r.inName}: prices compared`;
  const description = `This week's Warhammer pre-orders and new releases in ${r.inName}: release dates, and the lowest price of each, from the stores we compare.`;
  return { title: { absolute: title }, description, ...googleRobots(pathInGoogleCore(`/${r.region}/new-releases`)), alternates: regionAlternates(r.region, "/new-releases", REGION_LIST.map((x) => x.region)), openGraph: ogFor(`/${r.region}/new-releases`, title, description) };
}

function Rows({ items, region, kind }: { items: ReleaseItem[]; region: Parameters<typeof formatPrice>[1]; kind: "pre" | "new" }) {
  return (
    <div className="deck-list mt-5">
      <div className="kit-wall">
        {items.map((it) => (
          <KitTile
            key={it.product.id}
            href={`/${region}/p/${it.product.id}`}
            img={thumb(it.product.image, 300)}
            name={it.product.name}
            type={it.product.type}
            sub={
              kind === "pre"
                ? `${it.preorder!.releaseDate ? `Out ${longDate(it.preorder!.releaseDate)} · ` : ""}${it.preorder!.stores} ${it.preorder!.stores === 1 ? "store" : "stores"} taking pre-orders`
                : `First seen ${longDate(it.product.firstSeen.slice(0, 10))} · ${it.stores} ${it.stores === 1 ? "store" : "stores"}`
            }
            price={`from ${formatPrice(kind === "pre" ? it.preorder!.cents : it.cents, region)}`}
          />
        ))}
      </div>
    </div>
  );
}

export default function NewReleasesPage({ params }: { params: { region: string } }) {
  const r = regionOr404(params.region);
  const { preorders, arrivals } = releasesFor(r.region);
  const kits = (list: readonly ReleaseItem[]) => releaseKits(list, (id) => offersFor(id, r.region), r.region);
  const answer =
    listAnswer(`Cheapest prices for Warhammer pre-orders in ${r.inName}`, meta().updatedAt, kits(preorders)) ??
    listAnswer(`Cheapest prices for new Warhammer kits in ${r.inName}`, meta().updatedAt, kits(arrivals));
  return (
    <div className="page py-6 sm:py-8">
      <PageHead
        crumbs={[{ path: `/${r.region}`, label: r.name }, { path: `/${r.region}/new-releases`, label: "New releases" }]}
        fan={fanOf([...preorders, ...arrivals].map((it) => it.product))}
        title={<>New Warhammer releases and pre-orders in {r.inName}</>}
        lead={
          <>
            {answer && <p data-answer="" className="mb-2 text-ink">{answer}</p>}
            <p>
              Games Workshop opens pre-orders most Saturdays. Here is everything the stores we compare are taking pre-orders for, with the release date they
              state, then what has just arrived. Item price; shipping is extra.
            </p>
          </>
        }
      />

      <section className="mt-12">
        <h2 className="sec-title">On pre-order now</h2>
        <p className="mt-1 text-sm">
          <Link href={`/${r.region}/pre-orders`} prefetch={false} className="link">
            This Saturday&rsquo;s batch, with the lowest price for each kit
          </Link>
        </p>
        {preorders.length ? (
          <Rows items={preorders.slice(0, 120)} region={r.region} kind="pre" />
        ) : (
          <p className="deck-none mt-5">No store in {r.inName} is taking pre-orders right now. New ones usually open on Saturday.</p>
        )}
      </section>

      <section className="mt-14">
        <h2 className="sec-title">Just arrived</h2>
        <p className="mt-1 text-sm text-muted">Products the stores listed for the first time in the last 45 days, newest first.</p>
        {arrivals.length ? <Rows items={arrivals.slice(0, 120)} region={r.region} kind="new" /> : <p className="deck-none mt-5">Nothing new in the last 45 days.</p>}
      </section>
      <FamilyCluster region={r.region} />
    </div>
  );
}
