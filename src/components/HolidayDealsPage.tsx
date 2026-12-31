import type { Metadata } from "next";
import Link from "next/link";
import { FamilyCluster } from "@/components/FamilyCluster";
import { meta, mediansFor, summariesFor } from "@/lib/data";
import { deals } from "@/lib/deals";
import { blackFriday, cyberMonday, holidayFaq, longDate, seasonYear, type HolidayEvent } from "@/lib/black-friday";
import { thumb } from "@/lib/images";
import { regionOr404 } from "@/lib/page";
import { formatPrice, REGION_LIST } from "@/lib/regions";
import { ogFor, regionAlternates } from "@/lib/seo";
import { STORE_BY_KEY } from "@/lib/stores";
import { googleRobots, pathInGoogleCore } from "@/lib/google-core";

// The Black Friday and Cyber Monday pages (DECISIONS.md, "Black Friday page", 2026-11-02, and "Black Friday strip and Cyber
// Monday page", 2026-11-07): today's deals at one URL each, kept every year.

const today = () => (meta().updatedAt || new Date().toISOString()).slice(0, 10);

export function holidayMetadata(event: HolidayEvent, region: string): Metadata {
  const r = regionOr404(region);
  const year = seasonYear(today());
  const title = event === "black-friday"
    ? `Warhammer Black Friday deals ${year} in ${r.inName}: store prices under RRP`
    : `Warhammer Cyber Monday deals ${year} in ${r.inName}: store prices under RRP`;
  const description = event === "black-friday"
    ? `Black Friday and Cyber Monday ${year} Warhammer deals in ${r.inName}: kits, Combat Patrols and paints at least 10% under RRP or the median store price today, updated every day.`
    : `Cyber Monday ${year} Warhammer deals in ${r.inName}: kits, Combat Patrols and paints that online stores sell at least 10% under RRP or the median store price today, updated every day.`;
  return { title: { absolute: title }, description, ...googleRobots(pathInGoogleCore(`/${r.region}/${event}`)), alternates: regionAlternates(r.region, `/${event}`, REGION_LIST.map((x) => x.region)), openGraph: ogFor(`/${r.region}/${event}`, title, description) };
}

export function HolidayDealsPage({ event, region }: { event: HolidayEvent; region: string }) {
  const r = regionOr404(region);
  const now = today();
  const year = seasonYear(now);
  const bf = blackFriday(year);
  const list = deals(summariesFor(r.region), mediansFor(r.region)).slice(0, 100);
  return (
    <div className="page py-6 sm:py-8">
      <h1 className="ph-title">Warhammer {event === "black-friday" ? "Black Friday" : "Cyber Monday"} deals in {r.inName}, {year}</h1>
      <p className="ph-lead">
        {event === "black-friday"
          ? <>Black Friday is {longDate(bf)} and Cyber Monday is {longDate(cyberMonday(year))} {year}.{now < bf ? " Many stores start their sales earlier." : ""}</>
          : <>Cyber Monday is {longDate(cyberMonday(year))} {year}, the Monday after Black Friday ({longDate(bf)}).{now < cyberMonday(year) ? " Many stores start their sales earlier." : ""}</>}{" "}Below is every
        in-stock product at least 10% under the RRP stores state, or under the median price of three or more stores, today. The page updates every day through the
        sales, so bookmark it. We only see what a store asks when we read its prices: check the store&rsquo;s page before you buy. Item price; shipping extra.
      </p>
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
      <FamilyCluster region={r.region} />
      <p className="link-line mt-8">
        <Link href={`/${r.region}/${event === "black-friday" ? "cyber-monday" : "black-friday"}`} className="art-link">{event === "black-friday" ? "Cyber Monday deals" : "Black Friday deals"}</Link> ·{" "}
        <Link href={`/${r.region}/deals`} className="art-link">Today&rsquo;s deals</Link> · <Link href={`/${r.region}/guides/discount-stores-vs-rrp`} className="art-link">Store savings vs RRP</Link> ·{" "}
        <Link href={`/${r.region}/stores`} className="art-link">Stores we compare</Link> ·{" "}
        <Link href={`/${r.region}/guides/warhammer-black-friday-2026`} className="art-link">Black Friday: the prices to beat</Link>
      </p>
      <section className="mt-14">
        <h2 className="sec-title">{event === "black-friday" ? "Black Friday" : "Cyber Monday"} {year}: questions</h2>
        {holidayFaq(event, year, r.inName).map((f) => (
          <div key={f.q} className="mt-5 max-w-[68ch]">
            <h3 className="font-semibold leading-snug">{f.q}</h3>
            <p className="mt-1 text-[15px] leading-7 text-muted">{f.a}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
