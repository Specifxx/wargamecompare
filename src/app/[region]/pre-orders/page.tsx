import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { FamilyCluster } from "@/components/FamilyCluster";
import { OutboundLink } from "@/components/OutboundLink";
import { meta, offersFor, preorderSeenFor, releasesFor, rrpFor } from "@/lib/data";
import { storeRel, storeUrl } from "@/lib/affiliate";
import { thumb } from "@/lib/images";
import { listAnswer, releaseKits } from "@/lib/list-answer";
import { regionOr404 } from "@/lib/page";
import { cheapestShop, weekBatch, type WeekRow } from "@/lib/preorder-week";
import { formatPrice, REGION_LIST, type Region } from "@/lib/regions";
import { ogFor, regionAlternates } from "@/lib/seo";
import { dealForHost } from "@/lib/store-partner-deals";
import { STORE_BY_KEY } from "@/lib/stores";

// THIS SATURDAY'S PRE-ORDERS (owner, 2026-12-19; lib/preorder-week.ts, DECISIONS.md): Games Workshop's weekly pre-order batch with
// the cheapest shop per kit, then everything else still on pre-order. Every price is a store's own, in the region's currency; a
// release date is one a store's own title states. Cached by the CDN like every region page (next.config.js).
export const dynamic = "force-dynamic";

const dayMonth = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const longDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function generateMetadata({ params }: { params: { region: string } }): Metadata {
  const r = regionOr404(params.region);
  const title = `This Saturday's Warhammer pre-orders in ${r.inName}: cheapest shop per kit`;
  const description = `Games Workshop's new pre-orders this week in ${r.inName}, and which shop is cheapest for each kit, from the stores we compare. Store prices in ${r.currency}, checked daily.`;
  return { title: { absolute: title }, description, alternates: regionAlternates(r.region, "/pre-orders", REGION_LIST.map((x) => x.region)), openGraph: ogFor(`/${r.region}/pre-orders`, title, description) };
}

function Row({ it, region }: { it: WeekRow; region: Region }) {
  const offers = offersFor(it.product.id, region);
  const best = cheapestShop(offers);
  const store = best ? STORE_BY_KEY.get(best.s) : null;
  const rrp = rrpFor(it.product.id, region);
  const saving = best && rrp && rrp > best.p ? Math.round(((rrp - best.p) / rrp) * 100) : 0;
  const href = best ? storeUrl(best.u, dealForHost(new URL(best.u).hostname)?.ref, { checkout: best.in }) : null;
  const pre = it.preorder!;
  return (
    <div className="lr">
      <Link href={`/${region}/p/${it.product.id}`} prefetch={false} className="group flex min-w-0 flex-1 items-center gap-3">
        <div className="plate h-14 w-14 shrink-0">{it.product.image && <img src={thumb(it.product.image, 120) ?? undefined} alt={it.product.name} width={56} height={56} loading="lazy" className="h-full w-full object-contain p-1 mix-blend-multiply" />}</div>
        <div className="min-w-0 flex-1">
          <p className="lr-name group-hover:text-brand">{it.product.name}</p>
          <p className="lr-sub">
            {pre.releaseDate ? `Out ${longDate(pre.releaseDate)} · ` : ""}
            {it.stores} {it.stores === 1 ? "shop" : "shops"} · compare all
          </p>
        </div>
      </Link>
      <div className="shrink-0 text-right">
        {best && href && store ? (
          <>
            <p className="tabular font-display text-lg font-bold leading-6">{formatPrice(best.p, region)}</p>
            {saving >= 1 && rrp ? <p className="tabular text-xs font-bold text-open">−{saving}% on RRP {formatPrice(rrp, region)}</p> : null}
            <OutboundLink href={href} rel={storeRel(href)} retailer={store.name} placement="preorders-best" className="btn-soft mt-1 inline-flex min-h-9 items-center px-3 text-sm">
              {store.name}
            </OutboundLink>
          </>
        ) : (
          <p className="text-sm text-muted">No price yet</p>
        )}
      </div>
    </div>
  );
}

export default function PreordersPage({ params }: { params: { region: string } }) {
  const r = regionOr404(params.region);
  const today = new Date().toISOString().slice(0, 10);
  const { preorders } = releasesFor(r.region, today);
  const { seen, seeded } = preorderSeenFor(r.region);
  const { saturday, batch, earlier } = weekBatch(preorders, seen, seeded, today);
  // The first line: this Saturday's batch, or what is still on pre-order before a shop has listed it.
  const kits = (list: readonly WeekRow[]) => releaseKits(list, (id) => offersFor(id, r.region), r.region);
  const answer =
    listAnswer(`Cheapest shops for this Saturday's Warhammer pre-orders in ${r.inName}`, meta().updatedAt, kits(batch)) ??
    listAnswer(`Cheapest shops for Warhammer kits still on pre-order in ${r.inName}`, meta().updatedAt, kits(earlier));
  return (
    <div className="page py-6 sm:py-8">
      <PageHead
        crumbs={[{ path: `/${r.region}`, label: r.name }, { path: `/${r.region}/pre-orders`, label: "This Saturday's pre-orders" }]}
        title={<>This Saturday&rsquo;s Warhammer pre-orders in {r.inName}</>}
        lead={
          <>
            {answer && <p data-answer="" className="mb-2 text-ink">{answer}</p>}
            <p>
              Games Workshop opens new pre-orders most Saturdays. Here is this week&rsquo;s batch with the cheapest shop for each kit, checked every day. Item price;
              shipping is extra. Release dates are the ones the shops state.
            </p>
          </>
        }
      />

      <section className="mt-10">
        <h2 className="sec-title">Opened {dayMonth(saturday)}</h2>
        {batch.length ? (
          <div className="card mt-4 divide-y divide-line overflow-hidden">
            {batch.map((it) => (
              <Row key={it.product.id} it={it} region={r.region} />
            ))}
          </div>
        ) : (
          <p className="card mt-4 px-5 py-6 text-muted">
            No new pre-orders seen at shops in {r.inName} since {dayMonth(saturday)} yet. Shops list a new batch on Saturday or in the days after, and we check every day.
          </p>
        )}
      </section>

      <section className="mt-14">
        <h2 className="sec-title">Still on pre-order</h2>
        <p className="mt-1 text-sm text-muted">Earlier batches the shops are still taking pre-orders for, soonest release first.</p>
        {earlier.length ? (
          <div className="card mt-4 divide-y divide-line overflow-hidden">
            {earlier.slice(0, 80).map((it) => (
              <Row key={it.product.id} it={it} region={r.region} />
            ))}
          </div>
        ) : (
          <p className="card mt-4 px-5 py-6 text-muted">Nothing else on pre-order in {r.inName} right now.</p>
        )}
        <p className="mt-6 text-sm">
          <Link href={`/${r.region}/new-releases`} prefetch={false} className="link">
            New releases and just-arrived kits
          </Link>
        </p>
      </section>
      <FamilyCluster region={r.region} />
    </div>
  );
}
