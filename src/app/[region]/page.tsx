import type { Metadata } from "next";
import Link from "@/components/Link";
import { ChristmasBanner } from "@/components/ChristmasBanner";
import { Flag } from "@/components/Flag";
import { CategoryTiles } from "@/components/HomeVisuals";
import { HomeStory, heroTries } from "@/components/home/HomeStory";
import { SearchTries } from "@/components/home/SearchTries";
import { Hero, HeroHand, WaysIn } from "@/components/home/Hero";
import { HomePeek } from "@/components/plans/HomePeek";
import { ProductGrid } from "@/components/ProductCard";
import { RegionChips } from "@/components/RegionChips";
import { SearchBox } from "@/components/SearchBox";
import { Section } from "@/components/Section";
import { FACTIONS, SYSTEMS } from "@/lib/catalog";
import { mediansFor, meta, offersFor, releasesFor, summariesFor } from "@/lib/data";
import { deals } from "@/lib/deals";
import { categoryTiles, dearer, heroPicks, homeFloor } from "@/lib/home";
import { homeAnswer, wantedKits } from "@/lib/list-answer";
import { regionOr404 } from "@/lib/page";
import { homeAlternates, ogFor } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { storesInMarket } from "@/lib/stores";
import { rankSummaries } from "@/lib/home-demand";

export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { region: string } }): Metadata {
  const r = regionOr404(params.region);
  const n = storesInMarket(r.market).length;
  const title = `Warhammer prices in ${r.inName}: compare ${n} stores`;
  const description = `Compare Warhammer 40,000, Age of Sigmar, Kill Team and Citadel paint prices across ${n} independent stores in ${r.inName}, with live stock and the saving on RRP.`;
  return {
    title: { absolute: title },
    description,
    alternates: homeAlternates(`${SITE_URL}/${r.region}`),
    openGraph: ogFor(`/${r.region}`, title, description),
  };
}

export default function RegionHome({ params }: { params: { region: string } }) {
  const r = regionOr404(params.region);
  const all = summariesFor(r.region);
  const stores = storesInMarket(r.market);
  const inStock = all.filter((s) => s.inStock > 0).length;
  const floor = homeFloor(all);
  // Most likely to earn first (owner, 2026-11-18; lib/home-rank.ts): demand × value, the saving order breaking ties.
  const dealt = rankSummaries(dearer(deals(all, mediansFor(r.region)).map((d) => d.s), floor));
  const hero = heroPicks(dearer(all, floor), dealt, 5);
  const inHero = new Set(hero.map((s) => s.product.id));
  const top = dealt.filter((s) => !inHero.has(s.product.id)).slice(0, 12);
  const tiles = categoryTiles(all, r.region);
  const wanted = rankSummaries(dearer(all.filter((s) => s.inStock > 0), floor));
  const popular = wanted.slice(0, 12);
  const count = (pred: (s: (typeof all)[number]) => boolean) => all.filter(pred).length;
  const systems = SYSTEMS.map((s) => ({ s, n: count((x) => x.product.system === s.slug) })).filter((x) => x.n > 0);
  const factions = FACTIONS.map((f) => ({ f, n: count((x) => x.product.faction === f.slug) }))
    .filter((x) => x.n >= 5)
    .sort((a, b) => b.n - a.n)
    .slice(0, 24);
  const updated = meta().updatedAt;
  const answer = homeAnswer(r.region, updated, wantedKits(wanted, (id) => offersFor(id, r.region), r.region));
  // New releases and pre-orders (lib/releases.ts): the soonest pre-orders, else the newest arrivals, as product tiles.
  const rel = releasesFor(r.region);
  const ids = new Set([...rel.preorders, ...rel.arrivals].slice(0, 6).map((x) => x.product.id));
  const fresh = dearer(all.filter((s) => ids.has(s.product.id)), floor, 2);
  const freshOrder = [...rel.preorders, ...rel.arrivals].map((x) => x.product.id);
  fresh.sort((a, b) => freshOrder.indexOf(a.product.id) - freshOrder.indexOf(b.product.id));

  return (
    <div className="home-flow">
      {/* One full screen (owner, 2026-12-25; components/home/Hero.tsx). The H1, the answer and every link are the ones the page always had. */}
      <Hero
        hand={<HeroHand items={hero} region={r.region} />}
        ways={
          <WaysIn
            label="Jump to"
            links={[
              { href: `/${r.region}/compare-warhammer-prices`, label: "Compare Warhammer prices", icon: "search" },
              { href: `/${r.region}/deals`, label: "Deals", icon: "tag" },
              { href: `/${r.region}/pre-orders`, label: "This Saturday\u2019s pre-orders", icon: "calendar" },
              { href: `/${r.region}/type/combat-patrols`, label: "Combat Patrols", icon: "box" },
              { href: `/${r.region}/type/starter-sets`, label: "Starter sets", icon: "star" },
              { href: `/${r.region}/type/paints`, label: "Paints", icon: "brush" },
            ]}
          />
        }
      >
        <div className="hero-pill">
          <Flag code={r.region} /> {r.name} · prices in {r.currency}
        </div>
        <h1 className="hero-h1 hero-h1-long">
          Warhammer prices in <span className="show-ink">{r.inName}</span>, compared across {stores.length} independent stores
        </h1>
        <p data-answer="" className="hero-sub hidden sm:block">
          {answer ?? `${all.length.toLocaleString("en")} products tracked, ${inStock.toLocaleString("en")} in stock somewhere today.`} {SITE_NAME} shows each store&rsquo;s own
          price, in {r.currency}. {r.taxNote}
        </p>
        <div className="hero-search">
          <SearchBox region={r.region} size="lg" />
          <SearchTries words={heroTries()} />
        </div>
        {/* The region row, on phones too (owner, 2027-01-01): one line under the search, globals.css `region-strip`. */}
        <div className="region-strip">
          <RegionChips region={r.region} className="hero-markets" />
        </div>
        <p className="hero-meta">
          <span className="h-2 w-2 shrink-0 rounded-full bg-open motion-safe:animate-pulse" aria-hidden="true" />
          <Link href={`/${r.region}/stores`} prefetch={false} className="hover:underline">
            <b className="tabular font-semibold text-ink">{stores.length.toLocaleString("en")}</b> stores
          </Link>
          <span>
            <b className="tabular font-semibold text-ink">{inStock.toLocaleString("en")}</b> in stock
          </span>
          <span>checked daily</span>
        </p>
      </Hero>

      <div className="page">
        {/* Christmas only (1 November to Boxing Day; hidden by CSS otherwise). */}
        <div className="mt-8">
          <ChristmasBanner
            title="Christmas gifts for the hobby"
            href={`/${r.region}/guides/warhammer-gift-guide`}
            cta="Gifts at every budget, priced today"
          />
        </div>
        {top.length > 0 && (
          <Section title="Biggest savings today" kicker="In stock now, furthest under RRP, every store's own price" href={`/${r.region}/deals`} linkLabel="All deals">
            <ProductGrid items={top} region={r.region} eager={4} />
          </Section>
        )}

        {/* The look inside Premium (owner, 2026-12-25), after the first products. */}
        <div className="mt-14">
          <HomePeek />
        </div>

        {fresh.length > 0 && (
          <Section title={rel.preorders.length ? "New releases and pre-orders" : "Just arrived"} kicker="What the stores have just listed, cheapest first" href={`/${r.region}/new-releases`} linkLabel="All new releases">
            <ProductGrid items={fresh} region={r.region} />
          </Section>
        )}

        {tiles.length > 0 && (
          <Section title="Shop by category" kicker="Every game and every kind of box, each with its own cheapest-first list">
            <CategoryTiles tiles={tiles} />
          </Section>
        )}

        <Section title="Browse by game">
          <div className="flex flex-wrap gap-2">
            {systems.map(({ s, n }) => (
              <Link key={s.slug} href={`/${r.region}/game/${s.slug}`} className="chip">
                {s.name} <span className="text-faint">{n}</span>
              </Link>
            ))}
          </div>
        </Section>

        {factions.length > 0 && (
          <Section title="Popular armies">
            <div className="flex flex-wrap gap-2">
              {factions.map(({ f, n }) => (
                <Link key={f.slug} href={`/${r.region}/faction/${f.slug}`} className="chip">
                  {f.name} <span className="text-faint">{n}</span>
                </Link>
              ))}
            </div>
          </Section>
        )}

        {popular.length > 0 && (
          <Section title="Stocked by the most stores" kicker="The kits you can buy almost anywhere, so the comparison matters most">
            <ProductGrid items={popular} region={r.region} />
          </Section>
        )}
        {/* What the site does, shown while the page scrolls: after the ads, the prices and the guides, which stay the page's
            main focus (owner, 2026-12-29). */}
        <div className="mt-12">
          <HomeStory region={r.region} wanted={wanted} />
        </div>

        <section className="prose-wg mt-14 max-w-3xl">
          <h2>How WargameCompare works</h2>
          <p>
            We read each store&rsquo;s public catalogue once a day and match every listing to one product by the code printed on the box (for example 48-75), so a
            price is only ever compared with the same kit. Second-hand, painted and on-sprue listings are left out. The best price is the cheapest store that has it in
            stock; the saving is measured against the RRP the stores themselves state. Shipping is not included: check the store&rsquo;s checkout.
          </p>
          <p>
            Missing a store? <Link href="/contact">Tell us</Link> and we will add it if its catalogue can be read.
          </p>
        </section>
      </div>
    </div>
  );
}
