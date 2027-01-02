# Working in this repo

WargameCompare (wargamecompare.com) compares Games Workshop product prices across independent stores in the UK, AU, NZ,
CA and US. A sister site of RiftCompare (`Specifxx/TCGEmpire`), MTG Compare and DexCompare. Read `README.md`, then
`DEPLOY.md`, then `DECISIONS.md`.

## Deploys are gated: do not add `[deploy]` to commit subjects

**One production build per 12 hours, and production only (owner, 2026-11-02: Vercel spend capped at $5–6 a
day).** `scripts/vercel-ignore-build.sh` skips a `[deploy]` commit within 12 hours of the last production
deployment (it rides the next release); `[urgent]` in the subject shortens that to 8 hours (never less: 2026-11-19, a network ceiling of 57 builds a day), only when the owner says
so. `vercel.json` disables every branch except production (`"**": false`), so no preview is ever built.
Never dispatch a manual release just to ship a merge. DECISIONS.md, 2026-11-02.

Production builds only a commit whose SUBJECT carries `[deploy]` (`scripts/vercel-ignore-build.sh`,
`tests/vercel-ignore-build.test.ts`). **RELAUNCHED 2026-12-19 (owner's "Pokemon push + Warhammer relaunch" card; idle weekly
19 Nov to 19 Dec):** `refresh-prices.yml` imports DAILY and its data commit (`data: daily prices … [deploy]`) is the one production
build a day (~A$1 a day of hosting, accepted by the owner); the subject always builds (owner, 2026-12-04: price releases ignore the
gap). The scheduled eBay pass stays WEEKLY, on a Pacific Monday or Tuesday (`lib/import/ebay-week.ts`; the "API4" keyset is TCG Prices' on the other days). The ops monitor runs every six
hours again. On trial: results read at two weeks (~2 Jan 2027) and month three (~19 Mar 2027) against the baseline of A$0.21 per paid
click. The growth piece is `/<region>/pre-orders` (this Saturday's Games Workshop pre-orders, cheapest shop per kit;
`lib/preorder-week.ts`, `data/preorders-seen.json` from `scripts/record-preorders.ts`). Board games and manga stay unbuilt.
Never put `[deploy]` in a code commit's subject on your own initiative; "ship it" means land on `main`. Use
`release.yml` only when the owner says it is urgent, and say so. Previews build only with `[preview]` in the subject,
when the owner asks. `claude/*` and `ccr-*` branches never deploy (`vercel.json`).

## No database, ever, for public data

Everything the site serves is committed JSON under `data/`, written by GitHub Actions and read by `src/lib/data.ts`.
Never write anything private to `data/` (it is public with the source). Never edit `data/` by hand. `data/cache/` is the
importer's, git-ignored and kept in the Actions cache; never bundle it with the site.

## Price alerts: RiftCompare's shared service (owner, 2026-11-02)

The product page's "Email me when the price drops" form (`src/components/PriceAlertForm.tsx`) posts to
`https://riftcompare.com/api/sister-alerts`; RiftCompare keeps the address, confirms it and emails, reading this site's
static `/alert-feed.json` (`src/lib/alert-feed.ts`, `force-static`) once a day. This site never stores an address or
holds a mail key. Keep the feed's price the cheapest in-stock store price (never eBay, Amazon or Wayland).

## Cost rules (from the sister sites, where breaking them ran up the bills)

- Pages are `force-dynamic` and cached by Vercel's CDN for a day (`next.config.js` `CDN_PAGES`), never ISR, and no
  page reads a cookie, a header or the session (`tests/cache.test.ts`). A new page gets a CDN rule.
- No `generateStaticParams` prewarming. No `next/image` (store photos are plain hotlinked `<img>`).
- The search index is one CDN-cached JSON per region (`/api/index/<region>`); keystrokes never reach a function.

## Games Workshop's IP

- The brand, domain and logo never contain "Warhammer", "40K", "Citadel", "Games Workshop" or "Sigmar"
  (`tests/ip.test.ts`). Product names are used only to describe what stores sell.
- No Games Workshop artwork of our own: product photos are the stores' own listing photos, hotlinked. The share image
  is text only.
- `GW_DISCLAIMER` (`src/lib/site.ts`) stays in the footer, `/about` and `/terms`.

## Guide thumbnails: a real product photo, always (owner, 2026-12-18)

"Make sure all the guides we output have an image thumbnail of an actual product or card or item ... a requirement for any guide
or blog we write in the future." Every guide names its kinds of box in `GUIDE_TYPES` (`src/lib/guide-photos.ts`); its picture is the
stores' own photos (hotlinked) of the most-stocked in-stock box of each kind in that region today (`guidePhotos`, drawn by
`GuideThumb`): its card on the home page and the guides index, its header picture, og:image and JSON-LD image. This is the one
place a share image carries a product photo (the site's own share image stays text only). Never a drawn cover or AI art.
`tests/guide-photos.test.ts`. The home page's guides row sits right after the savings row and shows on phones (owner, 2026-12-20).

## Identity: a wrong merge is worse than a missing price

`src/lib/identify.ts` joins listings only by Games Workshop's codes (box code in brackets, item number, barcode), and
`src/lib/listing-filter.ts` refuses second-hand, painted, bits, merch, store bundles and other brands. Rules may only
refuse more, never loosen. Add a real store title to `tests/identify.test.ts` or `tests/listing-filter.test.ts` for
every rule you change.

## Affiliates (how the site earns)

- Every paid link goes through `src/lib/affiliate.ts` with a `wgc-<region>-<placement>` tag, and is `rel="sponsored"`.
- eBay (owner, 2026-10-28) is pinned FIRST in every product price list, tagged "Ad" (no "Shown first" wording, owner 2026-10-30), with an eBay
  button beside the best price and an eBay row above search results and the lists' first grid. Amazon is pinned second
  (owner, 2026-10-30), Wayland stays under the stores. The rows live in `src/lib/price-rows.ts` / `PriceList.tsx`,
  shared by the product page and the tile quick view (`QuickView.tsx`, `/api/quick/<region>/<id>`, CDN-cached). None is ever counted as a store, given the "Cheapest" badge, the best price or a deal;
  the store rows stay sorted by price and the real cheapest keeps its badge.
  Owner, 2026-12-05: paid rows blend in as ordinary price rows at the top; only the Best price tag and a small Ad tag remain; no tinted or larger pinned rows. The ad strips are labelled "Ad", not "Sponsored".
- Store partner codes (`src/lib/store-partner-deals.ts`) are a label beside a price, never a re-rank.
- **Louder ads since 2026-12-28 (owner: "For our non-TCG websites, I think we need to go hard on the ads"):** `TopShelf` (one eBay row under the header, every
  page, phone and computer) and `SuggestPanel` ("Suggested for you", a tab at the side that opens itself on pages 2, 5, 9 and 14, and on a computer's first
  page after a screen of scrolling), wired in `src/components/MoreAds.tsx`, rules in `src/lib/suggest-panel.ts` (the same file on the six non-card sites:
  change all six). The panel never opens itself on a phone's first page (Google marks that down), has no timer, backdrop or lock, gives way to buy buttons
  and typing, is eBay only and never for Premium members. This wins over any older "no pop-ups" or "no strip at the top" line here. `tests/more-ads.test.ts`.
- The ad block above the footer (`InlineAds.tsx`, owner 2026-11-13; the side rails and every eBay strip and box are gone): a native horizontal card of up to six live eBay tiles above the footer, browser-only with its height reserved, never in the server HTML, never counted as a store. The phone dock (`DockAds.tsx`) stays.
- The quick view (owner, 2026-12-28: the listings "should be at the very, very top"): photo, name and cheapest price on the left; on the right eBay's live listings (`QuickEbayAds.tsx`, this kit's own first), then the small price history, then the price rows.
- Product pages the same (owner, 2026-12-30): left photo and name, the alert, facts; right eBay's live listings, price history, the price rows. No best-price box.
  `tests/item-page-order.test.ts`.

## Amazon's price on the Amazon row (owner, 2026-11-05)

`scripts/amazon-asins.ts` (daily refresh; getItems takes ASINs only, 2026-11-06) finds each product's ASIN with
searchItems (the EAN, then the name) and keeps it only when Amazon's own externalIds carry our EAN; ASINs and misses
are committed in `data/amazon/` (prices never). `scripts/fetch-amazon-prices.ts` runs first in every Vercel build and
asks getItems for those ASINs, in every Amazon store with a tag (US, UK, CA, AU; NZ reads AU's), into the git-ignored
`data/amazon-live/`; the product page's Amazon row (`lib/price-rows.ts`, product surface only) shows Amazon's own
listing and price with its time for 24 hours (`lib/amazon-live.ts`, `AmazonPrice.tsx`). Never committed, never a
sort, the cheapest badge, a deal, the feed or the quick view. Credentials `AMAZON_CREATORS_<US|UK|CA|AU>_*` (GitHub
secrets + Vercel Production): each country's own (a credential works only for its own account's tags; AU is the
fallback). A store without API access yet (Amazon wants 10 qualifying sales in 30 days) is skipped and its row keeps
the search link; the ops check "Amazon ASINs" shows it. `tests/amazon-api.test.ts` pins it.

## eBay

Only `scripts/ebay.ts` (GitHub Actions) calls eBay. The keyset is on the owner's second eBay account (5,000 calls a
day), shared with FigureCompare and no other site: 2,500 each, capped by `EBAY_DAILY_CAP` (default 2,500). Never raise
it on your own initiative, and never use a card site's keyset. The website holds no eBay credential. `/api/ebay/account-deletion` must stay
deployed while the keyset exists.

## Google reads a short list (owner, 2026-12-31: "less is more")

`lib/google-core.ts` decides which pages Google is asked to read, for the page's robots tag (`googleRobots`), hreflang and `/sitemaps/*` alike. The rest
say noindex to Google by name only and stay in the full list (IndexNow). A new page type gets a line there. The rule never reads stock or price.
Off switch `GOOGLE_CORE_ONLY`. `tests/google-core.test.ts`.

## The site watches itself

`ops-monitor.yml` runs `scripts/ops-monitor.ts` every six hours (weekly while idle, 19 Nov to 19 Dec 2026; checks in `src/lib/ops.ts`,
tests in `tests/ops.test.ts`). A new scheduled job, external API or limit gets a check there.

## URL freeze, and no surprise navigation (owner, 2026-11-17; Grok growth report, items 5 and 9)

- **Public URLs are frozen.** No mass path change (renaming a path pattern, moving a folder of pages, a new slug scheme) ships
  without a redirect map that 301s every old URL to its new one, and a test that pins it. An old URL never 404s.
- **Hosts never change.** An agent never flips a site's host or domain. The one change in force is DexCompare's move to
  dexcompare.io (owner); every other host stays as it is.
- **No pop-unders, no `window.open` on load, no cross-host redirects, no interstitials, no ad-network pop scripts.** The only
  automatic navigation is a same-host market choice, and a click never opens anything but what it names.
- **Two sides, one footer link.** The trading-card and wargame sites (tcgprices, Rift, OP, MTG, Dex, Gundam, Lorcana, YGO, Cyberpunk,
  Bandai, Wargame) are one side of the network; Scent, KaeYoung, Motor, Cam, Figure, Sports cards and Compare Empire are the other.
  A site never lists, tiles, searches or links a site on the other side (`sameSide` in `lib/family-network.ts`, the same file in every
  repo). A page carries at most ONE link to another site of ours, in the footer, to `/our-sites` (brand names, one URL each).
  A contextual link from a guide to another game is allowed when it is natural; a block repeated on every page is not.

## Price history is a Premium feature (owner, 2026-12-30)

Everyone sees 1D and 7D, 7D first; 30D, 3M and All are locked and a press opens a quiet Premium line in place, never by itself
(`lib/history-access.ts`, `components/HistoryRanges.tsx`). Never send more than the free week in a page or the quick view's data. A paid
range draws the shops' own prices only, never eBay's or Amazon's. `tests/history-access.test.ts`.

## No best-price spotlight (owner, 2026-12-30)

"We should not have like an area ... spotlighting the best price, like buy from, like cheapest at this site ... It should be like a non-biased price row where
you have all the price rows, and we still just have eBay and TCG Play at the very top." No box, sticky bar, button, tile, sentence, title or link picture
names ONE store as the cheapest or the place to buy. Say "From $X · N stores" and link to the rows. Only the rows name stores, with their small tag; a list
of deals on several products may name each row's store. `tests/no-price-spotlight.test.ts`.

## Two rows first, one button (owner, 2027-01-02)

"CAN WE MAKE THE BUTTON THE SAME - View Deal ... ALL OTHER VIEW DEALS SHOULD BE GREY - BUT THE EBAY AND TCG PLAYER AND AMAZON ONES ARE GREEN"; "EVEN IF THERE ISNT A
PRICE - THE TOP THREE ROWS SHOULD BE 1. TCGPLAYER, 2. EBAY, 3. AMAZON - AND IF THERE IS NO PRICE JUST MAKE THE BUTTON SAY "CHECK ON XXX"". No TCGplayer on this
site, so every price table and quick view opens with eBay, then Amazon, always (where that programme pays us in the region). A price: "View deal". None: a tagged link
with "Check on eBay / Amazon" and never an invented number. Those two buttons are green, every other store's is grey (`lib/buy-button.ts`). Amazon only ever shows its API's price.
Replaces every older line on button words and colours and on hiding an unpriced row. `tests/three-rows.test.ts`.

## Visitor counting waits for a person (owner, 2027-01-02)

Vercel bills every page view and event, and a bot flood cost US$25 in a day. `components/HumanAnalytics.tsx` (the same file on every site) sends nothing until the
visitor's first tap, key, scroll or mouse move. Never mount `<Analytics>` itself. `tests/human-analytics.test.ts`.
**Buy clicks only (owner, 2027-01-02: "only the buy-click events"):** `KEEP_EVENTS` in `lib/human-visit.ts` is all Vercel receives, no page views; any other
`track()` is dropped in the browser, and there is no server-side `track()`. Adding one to the list costs money: the owner's call.

## Checks

```
npm run typecheck
npm run lint
npm test
```

Record non-obvious decisions in `DECISIONS.md` (newest at the bottom).
