import { historyFor, offersFor, type Summary } from "@/lib/data";
import { pickStory, storyLine, storyRows, tryWords, type Story } from "@/lib/price-story";
import { formatPrice, REGIONS, type Region } from "@/lib/regions";
import { SITE_NAME } from "@/lib/site";
import { STORE_BY_KEY } from "@/lib/stores";
import { storyFinds, storyQuery } from "@/lib/story-words";
import { PriceStory } from "./PriceStory";

/** Kits read before the scene settles for one whose price never moved. */
const TRIES = 6;

function storyOf(s: Summary, region: Region, all: Summary[]): Story | null {
  const cash = (cents: number) => formatPrice(cents, region);
  const open = offersFor(s.product.id, region).filter((o) => o.in && STORE_BY_KEY.has(o.s));
  const rows = storyRows(open.map((o) => ({ store: STORE_BY_KEY.get(o.s)!.name, cents: o.p })), cash);
  if (!rows) return null;
  const query = storyQuery(s.product.name, all.map((x) => x.product.name));
  const others = storyFinds(query, all.map((x) => ({ x, name: x.product.name }))).filter(({ x }) => x !== s && x.best);
  return {
    name: s.product.name,
    img: s.product.image,
    href: `/${region}/p/${s.product.id}`,
    query,
    hits: [s, ...others.slice(0, 4).map((o) => o.x)].map((x) => ({ name: x.product.name, img: x.product.image, price: cash(x.best!) })),
    rows,
    stores: s.inStock,
    place: REGIONS[region].inName,
    line: storyLine(historyFor(s.product.id, region).map((p) => p.cents), cash),
  };
}

/** The scroll story under the hero (owner, 2026-12-29): what the site does, on one real kit. `wanted` is most wanted first. */
export function HomeStory({ region, wanted }: { region: Region; wanted: Summary[] }) {
  const found: Story[] = [];
  for (const s of wanted) {
    const story = s.product.image && s.best ? storyOf(s, region, wanted) : null;
    if (story && found.push(story) >= TRIES) break;
  }
  const story = pickStory(found);
  if (!story) return null;
  return <PriceStory stories={{ [region]: story }} only={region} first={region} site={SITE_NAME} hint="Type a kit, an army or a paint. Today's cheapest price shows before you press Enter." />;
}

export const heroTries = () => tryWords(["Combat Patrol", "Space Marines", "Intercessors", "Contrast"]);
