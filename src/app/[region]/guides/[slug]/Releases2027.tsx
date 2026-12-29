import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import type { Summary } from "@/lib/data";
import type { RegionInfo } from "@/lib/regions";
import { SYSTEMS } from "@/lib/catalog";
import { gapBySystem } from "@/lib/guides";
import { storyBars, storyFigures, storyTimeline } from "@/lib/story";

const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="art-h2">{children}</h2>;
const P = ({ children }: { children: React.ReactNode }) => <p className="art-p">{children}</p>;
const Story = ({ html }: { html: string }) => <div className="max-w-[68ch]" dangerouslySetInnerHTML={{ __html: html }} />;
const Out = ({ href, children }: { href: string; children: React.ReactNode }) => <a className="art-link" href={href} target="_blank" rel="nofollow noopener">{children}</a>;
const WC = "https://www.warhammer-community.com";

/** What Games Workshop has confirmed for 2027 (each date with its source), and how far under list price each game sells today. */
export function Releases2027({ r, all }: { r: RegionInfo; all: Summary[] }) {
  const gap = gapBySystem(all);
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  const name = (slug: string) => SYSTEMS.find((s) => s.slug === slug)?.name ?? slug;
  const buyable = (s: Summary) => s.best != null && s.stores >= 2 && s.off != null;
  const pick = (f: (s: Summary) => boolean) => all.filter((s) => buyable(s) && f(s)).sort((a, b) => b.off! - a.off!).slice(0, 4);
  const angels = pick((s) => s.product.faction === "blood-angels" && s.product.type !== "books");
  const epic = pick((s) => s.product.system === "legions-imperialis" && s.product.type === "miniatures");
  const Grid = ({ items }: { items: Summary[] }) => (
    <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">{items.map((s) => <ProductCard key={s.product.id} s={s} region={r.region} />)}</div>
  );
  return (
    <>
      <P>
        Only a few 2027 Warhammer releases have dates so far. A new edition of Legions Imperialis goes on pre-order on Saturday 2 January, and Codex: Blood Angels follows in
        spring. Games Workshop has said nothing yet about most armies, so be careful with any calendar that gives your faction a month.
      </P>
      <P>
        Below is what Games Workshop has confirmed, checked on 29 December 2026. After it come the boxes worth buying now in {r.inName}, and the ones to leave until the new
        rules are out.
      </P>
      <Story
        html={storyTimeline([
          { when: "2 January", title: "Legions Imperialis, new edition", text: "A Core Set of 120 miniatures, a new rulebook and several formation boxes go on pre-order." },
          { when: "2 January", title: "Kill Team and Middle-earth", text: "Legion of the Damned and Ork Nobz for Kill Team, and Minas Tirith boxes for the Middle-earth Strategy Battle Game." },
          { when: "Spring", title: "Codex: Blood Angels", text: "With a new Corbulo miniature. Games Workshop also promises spring releases for xenos, Chaos and Imperial armies, without naming them.", soon: true },
          { when: "1 June", title: "Some Age of Sigmar units move to Legends", text: "Check that your older kits are still in the current battle profiles before you add to them.", soon: true },
          { when: "No date yet", title: "A plastic Warhound Titan", text: "Shown on Christmas Day.", soon: true },
        ])}
      />
      <P>
        Sources: Warhammer Community on <Out href={`${WC}/ja-jp/articles/bjyfj8bc/sunday-preview-even-more-epic-warfare-with-legions-imperialis/`}>the first pre-orders of the year</Out>{" "}
        (27 December) and <Out href={`${WC}/en-gb/articles/htrydh0a/big-news-for-blood-angels/`}>Blood Angels</Out> (5 November). The June change and the Warhound are from{" "}
        <Out href="https://warhammerguild.com/guides/warhammer-release-schedule-2027/">Warhammer Guild&rsquo;s list</Out>, which cites Games Workshop&rsquo;s November battle profiles
        and its 25 December post.
      </P>

      <H2>Should you buy Warhammer now or wait for a sale?</H2>
      <P>
        For a kit that&rsquo;s already out, there&rsquo;s seldom a reason to wait. Independent stores sell under Games Workshop&rsquo;s price all year. The saving is more
        about which store you choose than which month you buy in.
      </P>
      {gap ? (
        <>
          <Story
            html={storyFigures([
              { show: pct(gap.typical), label: `typical saving at the cheapest store in ${r.inName} today` },
              { show: pct(gap.deep), label: "of products are at least 20% off somewhere" },
              { show: gap.n.toLocaleString(r.locale), label: "products compared, each at two or more stores" },
            ])}
          />
          {gap.systems.length >= 3 ? (
            <>
              <H2>Which Warhammer games have the biggest discounts?</H2>
              <P>
                Today it&rsquo;s {name(gap.systems[0].system)} in {r.inName}, at {pct(gap.systems[0].typical)} under Games Workshop&rsquo;s price in the typical case. At the other end is{" "}
                {name(gap.systems[gap.systems.length - 1].system)}, at {pct(gap.systems[gap.systems.length - 1].typical)}. Only games with 20 or more products to compare are shown.
              </P>
              <Story
                html={storyBars(
                  `Typical saving on Games Workshop's price in ${r.inName}, cheapest store, today's prices`,
                  gap.systems.map((s) => ({ label: `<a href="/${r.region}/game/${s.system}">${name(s.system)}</a>`, value: s.typical * 100, show: pct(s.typical), note: `${s.n.toLocaleString(r.locale)} products` })),
                )}
              />
            </>
          ) : null}
        </>
      ) : (
        <P>Too few stores in {r.inName} state Games Workshop&rsquo;s price today for a fair measure. The <Link className="art-link" href={`/${r.region}/deals`}>deals page</Link> lists what is cheap against the other stores.</P>
      )}

      <H2>Should you buy Blood Angels before the new codex?</H2>
      <P>
        Buy the miniatures you like and leave the codex. Models stay useful when the rules change, but a book you buy this winter will be replaced in spring. Be careful with
        the old Corbulo too, since a new one is on the way.
      </P>
      {angels.length ? <Grid items={angels} /> : null}

      <H2>Is the new Legions Imperialis Core Set worth waiting for?</H2>
      <P>
        If you&rsquo;re new to the game, yes. The box comes with the new edition and 120 miniatures, so an old starter set or rulebook is a poor buy this week. If you already
        play, existing epic-scale kits are a safer purchase than old rules. Our <Link className="art-link" href={`/${r.region}/pre-orders`}>pre-orders page</Link> will show
        the cheapest store for the new boxes once stores list them.
      </P>
      {epic.length ? <Grid items={epic} /> : null}

      <H2>Will Warhammer prices go up in 2027?</H2>
      <P>
        We expect so, but Games Workshop hasn&rsquo;t announced a rise. It has put prices up every year since 2022, and the 2025 one took effect on 6 October. We cover the
        history in <Link className="art-link" href={`/${r.region}/guides/warhammer-prices-where-they-are-heading`}>where Warhammer prices are heading</Link>.
      </P>

      <H2>When will we hear about more 2027 releases?</H2>
      <P>
        Games Workshop opened both 2025 and 2026 with a preview show in January, so that&rsquo;s the most likely time. We hadn&rsquo;t seen a date for a 2027 show when we wrote
        this. New pre-orders usually open on a Saturday, a week after they are announced.
      </P>

      <H2>What we&rsquo;d do</H2>
      <ul className="art-list">
        <li>Playing 40K already: finish the army you have, from the cheapest store, and wait for the spring list before starting another.</li>
        <li>Collecting Blood Angels: buy models now, and keep the money for the book.</li>
        <li>Curious about Legions Imperialis: wait for 2 January and compare stores on the new Core Set.</li>
        <li>New to all of it: read <Link className="art-link" href={`/${r.region}/guides/cheapest-way-to-start`}>the cheapest way to start</Link>. A Combat Patrol or Spearhead box is a complete small force today, whatever comes later.</li>
      </ul>
    </>
  );
}
