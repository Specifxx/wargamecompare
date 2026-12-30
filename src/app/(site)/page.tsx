import { DayBar } from "@/components/plans/DayBar";
import type { Metadata } from "next";
import Link from "@/components/Link";
import { ChristmasBanner } from "@/components/ChristmasBanner";
import { CreatorsTeaser } from "@/components/creators/CreatorsTeaser";
import { Flag } from "@/components/Flag";
import { Hero, HeroHand } from "@/components/home/Hero";
import { HomePeek } from "@/components/plans/HomePeek";
import { CategoryTiles } from "@/components/HomeVisuals";
import { ProductGrid } from "@/components/ProductCard";
import { RegionSuggest, RegionWays } from "@/components/RegionSuggest";
import { Section } from "@/components/Section";
import { mediansFor, meta, offersFor, summariesFor } from "@/lib/data";
import { deals } from "@/lib/deals";
import { GUIDES, fill } from "@/lib/guides";
import { GuideThumb } from "@/components/GuideThumb";
import { categoryTiles, dearer, heroPicks, homeFloor } from "@/lib/home";
import { rankSummaries } from "@/lib/home-demand";
import { productIndexable } from "@/lib/index-tiers";
import { homeAnswer, wantedKits } from "@/lib/list-answer";
import { REGION_LIST, REGIONS } from "@/lib/regions";
import { faqLd, homeAlternates, jsonLd, ogFor } from "@/lib/seo";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { storesInMarket } from "@/lib/stores";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  // 60 characters, keyword first, brand last (SEO audit, 2026-11-03).
  title: { absolute: `Warhammer Price Comparison: Discount Stores | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  alternates: homeAlternates(SITE_URL),
  openGraph: ogFor("/", SITE_NAME, SITE_DESCRIPTION),
};

const FAQ: [string, string][] = [
  [
    "Where is the cheapest place to buy Warhammer?",
    "It changes from kit to kit. Independent discount stores usually sell Games Workshop products 10 to 25% under RRP, and a different store is cheapest for different boxes, so we compare every store's own price for each product every day and sort them cheapest first.",
  ],
  [
    "Are these Games Workshop prices with shipping?",
    "No. They are each store's listed item price in your own currency. Shipping and free-shipping thresholds differ by store, so check the store's checkout before you buy, especially on a big order.",
  ],
  [
    "Which countries do you compare?",
    "The United Kingdom, Australia, New Zealand, Canada and the United States. Each country only compares stores that charge in its own currency, and prices are never converted.",
  ],
  [
    "Is WargameCompare part of Games Workshop?",
    "No. WargameCompare is an independent price comparison site, not affiliated with or endorsed by Games Workshop. Product photos belong to the stores that list them.",
  ],
];

export default function Landing() {
  // Every region's pictures are in this one CDN copy; CSS shows the visitor's (HOME_REGION_SCRIPT). Hidden blocks' images are
  // lazy, so a visitor downloads only their own region's photos.
  const blocks = REGION_LIST.map((r) => {
    const all = summariesFor(r.region);
    // Most likely to earn first (owner, 2026-11-18; lib/home-rank.ts): demand × value, the saving order breaking ties.
    const top = rankSummaries(deals(all, mediansFor(r.region)).map((d) => d.s));
    const hero = heroPicks(all, top, 5);
    const shown = new Set(hero.map((s) => s.product.id));
    const savings = top.filter((s) => !shown.has(s.product.id) && productIndexable(s)).slice(0, 12);
    const wanted = rankSummaries(dearer(all.filter((s) => s.inStock > 0), homeFloor(all)));
    const answer = homeAnswer(r.region, meta().updatedAt, wantedKits(wanted, (id) => offersFor(id, r.region), r.region));
    return { r, hero, savings, answer, tiles: categoryTiles(all, r.region) };
  });
  return (
    <div className="home-flow">
      {/* One full screen (owner, 2026-12-25; components/home/Hero.tsx): the words, the search and the country, then the visitor's own
          country's best savings in a hand (every region's are in the HTML, CSS shows one). */}
      <Hero
        hand={blocks.map(({ r, hero }) => (
          <div key={r.region} className={`hr hr-${r.region}`}>
            <HeroHand items={hero} region={r.region} eager={false} />
          </div>
        ))}
        ways={<RegionWays />}
      >
        <div className="hero-pill">Stop paying full price for plastic</div>
        <h1 className="hero-h1 hero-h1-long">
          Compare Warhammer prices across the <span className="show-ink">discount stores</span>
        </h1>
        {/* A price first (lib/list-answer.ts): an assistant's index keeps about 200 characters from the heading on. */}
        <div className="hero-sub hidden sm:block">
          {blocks.map(({ r, answer }) =>
            answer ? (
              <p key={r.region} data-answer="" className={`hr hr-${r.region}`}>
                {answer}
              </p>
            ) : null,
          )}
          <p>{SITE_NAME} matches every kit by its box code across independent stores, cheapest in stock first. Free, and no account needed.</p>
        </div>
        <RegionSuggest />
      </Hero>

      <div className="page">
        {/* Christmas only (1 November to Boxing Day; hidden by CSS otherwise). */}
        <div className="mt-8">
          <ChristmasBanner
            title="Christmas gifts for the hobby"
            href="/us/guides/warhammer-gift-guide"
            cta="Gifts at every budget, priced today"
          />
        </div>

        {/* A free day of Premium for coming back (owner, 2026-12-30; components/plans/DayBar.tsx): one slim row, as tall in every state. */}
        <DayBar place="home" className="pl-daily-home pl-daily-gap" />
        {/* Real prices and product links in the landing page's server HTML, every region's (crawl-audit-sites, 2026-10-30). */}
        {blocks.map(({ r, savings }) =>
          savings.length ? (
            <div key={r.region} className={`hr hr-${r.region}`}>
              <Section title={`Biggest savings in ${r.inName} today`} kicker="In stock now, furthest under RRP, every store's own price" href={`/${r.region}/deals`} linkLabel="All deals">
                <ProductGrid items={savings} region={r.region} rail />
              </Section>
            </div>
          ) : null,
        )}

        {/* The look inside Premium (owner, 2026-12-25), after the first products. */}
        <div className="mt-14">
          <HomePeek />
        </div>

        {/* Guides high on the page, on phones too (owner, 2026-12-20: "blogs and guides are our biggest lever to get visitors"):
            right after the savings row (products first), each with real box photos (lib/guide-photos.ts). A sideways row on a
            phone, a grid from sm up. Until then they were a text list near the bottom, hidden on phones. */}
        {REGION_LIST.map((r) => (
          <div key={r.region} className={`hr hr-${r.region}`}>
            <Section title={`Warhammer guides for ${r.inName}`} kicker="Written around today's store prices" href={`/${r.region}/guides`} linkLabel="All guides">
              <ul role="list" className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
                {[...GUIDES].sort((a, b) => b.published.localeCompare(a.published)).slice(0, 4).map((g) => (
                  <li key={g.slug} className="w-[78%] shrink-0 snap-start sm:w-auto">
                    <Link href={`/${r.region}/guides/${g.slug}`} prefetch={false} className="guide-card group overflow-hidden !p-0">
                      <GuideThumb slug={g.slug} region={r.region} title={fill(g.h1, r.inName)} className="border-b border-line" />
                      <span className="block p-4 font-semibold leading-snug group-hover:text-brand">{fill(g.h1, r.inName)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          </div>
        ))}

        <Section title="Shop by category" kicker="Every game and every kind of box, each with its own cheapest-first list">
          {blocks.map(({ r, tiles }) => (
            <div key={r.region} className={`hr hr-${r.region}`}>
              <CategoryTiles tiles={tiles} />
            </div>
          ))}
        </Section>

        {/* The creators teaser, the country cards and the explainer with its guide links show from sm up (2026-11-19): on a
            phone the header picks the country and the menu and footer reach the rest. */}
        <div className="hidden sm:block">
        <CreatorsTeaser />

        <Section title="Prices in your country" kicker="Each country compares only the stores that charge in its own currency">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {REGION_LIST.map((r) => {
              const n = storesInMarket(r.market).length;
              const products = summariesFor(r.region).filter((s) => s.inStock > 0).length;
              return (
                <Link key={r.region} href={`/${r.region}`} prefetch={false} data-region-pick={r.region} className="card p-5 transition-all hover:-translate-y-0.5 hover:shadow-lift">
                  <p className="flex items-center gap-2 font-display text-xl font-bold">
                    <Flag code={r.region} /> {r.name}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {n} stores · {products.toLocaleString("en")} in stock · {REGIONS[r.region].currency}
                  </p>
                </Link>
              );
            })}
          </div>
        </Section>
        </div>

        <section className="prose-wg mt-14 max-w-3xl">
          <div className="hidden sm:block">
          <h2>Why compare?</h2>
          <p>
            Independent stockists sell the same boxes for 10 to 25% under RRP, and which one is cheapest changes from kit to kit. We read their catalogues every day so
            you don&rsquo;t have to open twenty tabs. Prices stay in your own currency and are never converted.
          </p>
          <h2>How it works</h2>
          <p>
            Every listing is matched to a Games Workshop product by its box code, item number or barcode, never by a guess at the title, so a Combat Patrol is only
            ever compared with the same Combat Patrol. Second-hand, painted, bits and store-made bundles are left out. The stores are sorted by price, in stock first;
            eBay and Amazon sit above them as labelled ads and are never counted as a store; an eBay row is marked Cheapest only when its delivered price is genuinely below every store&apos;s.
          </p>
          <h2>Guides</h2>
          {REGION_LIST.map((r) => (
            <ul key={r.region} className={`hr hr-${r.region}`}>
              {GUIDES.map((g) => (
                <li key={g.slug}>
                  <Link href={`/${r.region}/guides/${g.slug}`} prefetch={false}>
                    {fill(g.h1, r.inName)}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={`/${r.region}/deals`} prefetch={false}>
                  Warhammer deals in {r.inName} today
                </Link>
              </li>
              <li>
                <Link href={`/${r.region}/stores`} prefetch={false}>
                  Every store we compare in {r.inName}
                </Link>
              </li>
            </ul>
          ))}
          </div>
          <h2>Questions</h2>
          {FAQ.map(([q, a]) => (
            <div key={q}>
              <h3>{q}</h3>
              <p>{a}</p>
            </div>
          ))}
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqLd(FAQ)) }} />
      </div>
    </div>
  );
}
