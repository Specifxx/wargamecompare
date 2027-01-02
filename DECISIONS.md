# Decisions

Newest at the bottom. Each entry: what was decided, why, and what it rules out.

## 2026-10-28 — Launch: Games Workshop sealed product, five countries, no database

**Decided.** WargameCompare compares new Games Workshop product (every system, Citadel paints and tools, Black Library
books) at independent Shopify stores in the UK, Australia, New Zealand, Canada and the US. No EU at launch.

**Why.** The owner chose the miniatures niche after research (project memory "Next niche"): about 125 independent
discounters sell Games Workshop below RRP, the only established comparison site is US-only, and the product is high
ticket (a Combat Patrol is £100+), so a buyer saves real money and an affiliate click is worth more than a card's.
The UK is Games Workshop's home market and the most competitive; AU/NZ and CA have the highest RRPs and the most
shopping around. The EU would need per-country VAT handling and stores in many currencies.

**Rules out.** A database for public data, accounts, alerts and price history at launch: the sister sites showed
those cost money before there is any traffic (RiftCompare's Neon egress, ISR writes). Data is JSON on GitHub; the site
is CDN-cached.

## 2026-10-28 — Identity by Games Workshop's codes, never by fuzzy titles

**Decided.** Listings are grouped only by Games Workshop's own codes (bracketed box code, 11-digit item number,
5011921 barcode or ISBN), with guards against a store's ambiguous code, conflicting codes and title outliers. A
listing without a code joins only by an exact cleaned title held by one group.

**Why.** The probe of 35 stores (2026-10-28) found codes on most listings at most stores; GW reuses names across
editions ("Combat Patrol: Space Marines" exists in three versions), so a title match would merge different boxes.

**Rules out.** Fuzzy title matching to raise the match count.

## 2026-10-28 — Pages cached by Vercel's CDN for a day; one build a day

**Decided.** Every data page is `force-dynamic` with `Vercel-CDN-Cache-Control: s-maxage=86400`; the daily data commit
is the only production build; previews are off; `claude/*` never deploys.

**Why.** The sister sites' bills: ISR made every visited page a billed write after each release, and a build per push
exhausted RiftCompare's transfer allowance every three days (RiftCompare DECISIONS.md, 2026-09-11 and 2026-10-17).

## 2026-10-28 — Affiliates: eBay, Amazon, Wayland and store partner codes, all labelled, none ranked

**Decided.** Every product page pins three marketplace rows under the stores, each labelled "Ad": eBay (cheapest
matching new Buy It Now listing when known, else a tagged search; `wgc-<region>-<placement>` customid), Amazon (a
tagged search, only where a tag exists), and Wayland Games (UK only, a tagged search, only once
`WAYLAND_SEARCH_TEMPLATE` is set). Store partner codes are copied from OP Compare's program.

**Why.** Stores pay nothing; marketplaces do. Wayland is the UK's biggest discounter, runs its own store (not Shopify)
and pays 5% for 30 days. Pinning instead of ranking keeps the comparison honest, which is what earns repeat visits.

**Rules out.** Ranking a paid row with the stores, calling it "best price", or putting it in deals.

## 2026-10-28 — eBay: WargameCompare's own keyset

**Decided.** A new eBay developer keyset on the owner's second eBay account, 5,000 calls a day, capped at 4,000 by
default, split UK 35%, AU 25%, US 25%, CA 15% (NZ shows eBay AU). Products under 15 in the local currency get no call.

**Why.** The card sites' shared keysets are fully allocated (Gundam/Lorcana/YGO 4,500 of 5,000; MTG and RiftCompare
share another). A separate account keeps one site from silently spending another's quota.

## 2026-10-28 — Store reads kept in the Actions cache, not git

**Decided.** Each store's last good read (`data/cache/*.json.gz`) is git-ignored and carried between runs by
`actions/cache`; a store that fails keeps its listings for 72 hours.

**Why.** Committing tens of MB of gzip a day would bloat the repository and every clone (Vercel clones on each build).
Losing the cache only means one day where a failing store's rows drop out, which the ops monitor reports.

## 2026-10-28 — One product, several codes: join code groups by exact title (trial import)

**Decided.** After the code join, groups whose listings share an exact cleaned title (two words or more) become one
product, unless that would put two different box codes in it. In a group of three or more stores, a listing must use
at least one of the words most stores use for the kit itself (not faction or game words), else it is dropped.

**Why.** The first trial import of all 208 stores (347,700 listings) made 10,888 products, of which about 4,600 were
the same product split by code generation: stores carry different barcodes and item numbers for one paint or kit (a
Citadel paint has had three pots and four barcodes). Joining by exact title brought it to 6,141 products with the
comparisons whole (Bullgryns: 11 UK stores, 17 AU, 19 CA, 22 US). Box codes still keep editions apart ("Combat Patrol:
Space Marines" exists with several box codes). The core-word check drops a store's mis-coded listing ("Astra
Militarum: Kasrkin" filed under the Bullgryns' code).

**Also refused** from that run: Magic: The Gathering's Warhammer 40,000 and Lord of the Rings cards, which many stores
file in their "Warhammer" collections (about 110,000 listings), and other languages' editions ("(FR)", "Usagé").

**Known limit.** Codexes and battletomes keep their box code across editions (48-01 is every Space Marines codex), so
a store still listing an old edition joins the current one. Few do, and none in stock at scale; revisit if a report
comes in.

## 2026-10-28 — Navigation from the first page, and eBay strips across the site

**Decided (owner).** As on MTG Compare and DexCompare: no "Compare prices in <country>" step on the landing page. Every
page, the landing page included, has the full header, a phone menu listing every game, product type, popular army and
deal page plus the countries, and from xl a sticky left sidebar with the same list (`lib/nav.ts`). Pages with no region
are built for the UK and moved to the visitor's region in the browser from the time zone (`SoftRegion.tsx`): one CDN
copy, no redirect, nothing sent.

eBay is the main commission until Wayland approves us, so eBay strips (`EbayStrip.tsx`) sit on the region home, every
game, army and type page, every product page, the deals page and above every region page's footer, with an eBay link
in the sidebar and phone menu. A tile is the cheapest matching new listing when the eBay pass has one (its photo and
price), else a tagged search for that product: never a store's photo and never a price we did not see. Each placement
has its own customid (`ebay-strip-*`, `menu-ebay`, `landing-ebay`) so the EPN report shows which earn. Labelled Ad,
outside the store comparison, never a pop-up.

## 2026-10-28 — eBay shown first, never hidden

**Decided (owner).** Until Wayland and the other programmes approve us, eBay is the commission that pays, so it goes
first, as on the card sites: every product price list starts with the eBay row (the cheapest matching new listing, or
a tagged search when the eBay pass has none), tagged "Ad" and "Shown first", with "+N% vs cheapest store" when it is
dearer. The best price card gets an eBay button beside "Buy at", the search page an eBay row above the results, and
the home, army, game, type and deals pages carry their eBay strip above their first grid instead of under it.

**What did not change.** The store rows under eBay stay sorted by price, in stock first, and the cheapest keeps its
"Cheapest" badge; eBay is never counted as a store, never the "Best price", never in deals or the share image, and
nothing is behind a toggle or a pop-up. Amazon and Wayland stay under the stores until they earn. Each surface has
its own customid (`product-ebay`, `product-best-ebay`, `browse-ebay`) so the EPN report shows which earn.

## 2026-10-28 — 392 stores, the US first

**Decided (owner).** Before the launch posts, read every Warhammer stockist we can. A wide search (search engines for
stores' Games Workshop collection pages, the r/Warhammer40k retailer list, the sister sites' registries) gave 395 new
candidate shops; probed with the first 711, 184 more carry 40+ Games Workshop products in a readable Shopify feed
in one of our five currencies: 113 US, 30 CA, 27 UK, 11 AU, 3 NZ. The registry is now 392 stores (US 165, CA 90, UK 78,
AU 50, NZ 9). The first registry kept only the 50 biggest US stores; that cap is gone. The import's timeout is 300
minutes, still two stores at a time (Shopify throttles by IP).

Still unreadable, so still missing: Element Games, Firestorm, Wayland, Miniature Market, Noble Knight and the other
custom-built big discounters. The same identity rules apply to every new store: a wrong merge is worse than a gap.

## 2026-10-29 — The eBay keyset is shared with FigureCompare, 2,500 calls each

**Decided (owner).** The production keyset on the owner's second eBay account (5,000 Browse calls a day) serves
WargameCompare and FigureCompare, 2,500 a day each: `EBAY_DAILY_CAP` now defaults to 2,500 (was 4,000) here and in
the ops monitor. The run still never spends past the app's own remaining count minus 300, so a sister's spend is
respected. One app has one Marketplace Account Deletion endpoint; both sites keep theirs deployed and answer the same
way, and whichever is registered on eBay must stay deployed while the keyset exists.

## 2026-10-29 — One EPN campaign for WargameCompare and FigureCompare

**Decided (owner).** Both sites use EPN campaign 5339155911, now the code default here (`src/lib/affiliate.ts`, also
used by the eBay import's affiliate header) and in FigureCompare. The customid (`wgc-…` / `figure-…`) tells the sites
apart in EPN's report, so no second campaign is needed.

## 2026-10-30 — One eBay campaign for every Compare site, hard-coded

**Decided (owner).** Every Compare site now sends eBay clicks to ONE EPN campaign, 5339155912 (RiftCompare's,
already set up), hard-coded in the code: no variable overrides it any more, so a forgotten secret or Vercel
value can't split the sites again. The sites are told apart by the `customid` prefix alone, which comes first
in every tag; this site's is `wgc-<region>`. Supersedes "One EPN campaign for WargameCompare and FigureCompare" (2026-10-29). Stored listings are re-tagged at render.
Replaced: 5339155911 (WargameCompare, FigureCompare, Compare Empire, K Young), 5339231473 (Lorcana),
5339231474 (Gundam), 5339234013 (YGO). Old secrets/variables (`EBAY_AFFILIATE_CAMPAIGN`,
`NEXT_PUBLIC_EBAY_CAMPAIGN_ID`, `EBAY_CAMPAIGN_ID`) are no longer read and can be deleted.

## 2026-10-30: quick view on every product tile (from K Young), Amazon pinned second

Owner: "I really like the kaeyoung quick view pop ups, can we do that for … all the other sites". A plain click on a
product tile now opens K Young's quick view at once with what the tile shows (photo, name), and the region's price
rows load from `/api/quick/<region>/<id>`, a function response Vercel's CDN keeps for a day like every page (the data
only changes with a release); it is fetched ahead when a mouse rests on a tile. The rows are the product page's own
(`lib/price-rows.ts`, drawn by `PriceList.tsx`), so the two cannot drift. Amazon moves up to the second row, under
eBay, as on every sister site (owner, 2026-10-30: eBay first, Amazon second); Wayland stays under the stores. The tile
is still a real link, so crawlers, new tabs and modified clicks reach the product page, whose server HTML keeps every
price.

## 2026-10-31: wrong-price reports and store suggestions go to a private GitHub repo

**Owner:** "for all of these websites … we must have the ability to report any prices that are wrong, for users to
suggest a store … it's just stored within the GitHub … a daily job that checks for that."

* Every Compare Empire site now has the same two forms: **Report a wrong price** (a quiet link under the price table
  that opens in place, never a pop-up) and **Suggest a store**. Both POST to `/api/report`
  (`src/lib/reports-github.ts`, `src/components/ReportForms.tsx`: the same two files in every site repo).
* They are filed in ONE **private** repository, `Specifxx/compare-reports`: one new JSON file per report at
  `inbox/<site>/<day>/…json`, created through GitHub's contents API with `REPORTS_GITHUB_TOKEN` (a fine-grained token
  with Contents read/write on that repo only, Vercel only). Private because the site repos are public and a note is a
  stranger's free text; the K Young reviews branch is public because reviews are meant to be read.
* Nothing about the visitor is stored: no email field, no IP, no hash of one (the per-visitor limit, 6 an hour, lives
  in the function's memory), and email addresses, IP addresses and phone-like numbers in a note are blanked before
  the write. A honeypot field swallows bots.
* Each write creates a new file (no read, no sha), so reports never race, and the commit subject never carries
  `[deploy]`/`[preview]`. The route is POST only: no page view or crawler runs it, so it costs nothing at rest.
* A daily job in that repo (`triage.yml`) keeps one issue per site listing what is still open, flags repeat
  reports of the same product and store, and warns before the token expires. A handled report is moved to
  `done/<site>/`. Until the token is set the route answers 503 and the form says to email the site's address.

## Visitor reports live on each site's own `reports` branch, not a private repo — 2026-10-31

**Owner:** "we don't need a private repo for this … just build it into each site … inside the public GitHub, it's
fine. As long as it's not reflected on the front end." This replaces the private `Specifxx/compare-reports` repo
of the entry before it; everything else in that entry (the forms, no email/IP, redaction, new file per report,
POST only, 503 until the token is set) still holds.

* Each site writes its reports to **its own repo**, on an orphan branch named `reports` (`SITE_REPOS` in
  `src/lib/reports-github.ts`): `inbox/<site>/<day>/…json`, moved to `done/<site>/…` once handled. The branch is
  never merged into `main` and never deploys: `git.deploymentEnabled.reports = false` in `main`'s `vercel.json`
  (pinned by `tests/reports-github.test.ts`) and the branch's own `vercel.json` turns deploys off as well.
* Nothing on any site reads the branch, so no report ever shows on a page. The branch is public with the source,
  which is why nothing about the visitor is stored and notes are redacted before the write.
* One token, `REPORTS_GITHUB_TOKEN` (fine-grained, Contents read/write on the twelve site repos only), set in each
  Vercel project for Production.
* The daily triage moved to RiftCompare (`Specifxx/TCGEmpire`): `.github/workflows/reports-triage.yml` reads all
  twelve `reports` branches through the API and keeps one issue per site there, plus a once-a-day "Reports digest"
  comment. Those issues are public, so they link to each report's file and never quote a note. It fails (and
  GitHub emails the owner) when a site has no `reports` branch, or the token stops working or expires within 14
  days (checked only when the token is also a TCGEmpire Actions secret). The ops monitor's job list watches it.

## 2026-10-31 — Every product link opens the quick view, on every page

Owner, 2026-10-31: "Whenever I click on any item … I want a quick view open like K Young." Only `ProductCard` carried
`data-qv`, and the quick view was mounted in `[region]/layout.tsx`, so the home page (`/`), the deals rows, search
results and other product links went straight to the product page. `QuickView` is now mounted in the root layout and
opens for any plain click on a link to `/<region>/p/<id>`, reading the region and id from the href when the link has no
`data-qv`; `/api/quick` also returns `name` and `img` for those. Links inside the quick view and on the product's own
page, and modified, middle and new-tab clicks, navigate as before.

## Visitor feedback: local eBay sellers, a working phone menu, honest book prices (2026-10-31)

A wargamer's feedback (via the owner, Instagram): eBay rows often carried overseas postage ("a lot of wasted clicks"),
the phone menu "doesn't work" (tapping 40K, Paints or Black Library went nowhere), and Black Library books showed
sold-out prices from shops that never update stock, and audiobook prices.

- **eBay: local sellers, delivered price.** The Browse search is limited to items located in and delivered to the
  market's own country (`itemLocationCountry`, `deliveryCountry`), with a central postcode in `contextualLocation` so
  eBay quotes real postage; a listing with unknown postage is never kept (`pickBest`). The row and the eBay tiles show
  the delivered price (item + postage), and the "vs cheapest store" line compares that. New rows carry the seller's
  country (`l`). Rows from the older worldwide search are shown only when their postage is known and local-sized
  (`LOCAL_POSTAGE_MAX`, `src/lib/ebay-rows.ts`) and are searched again first; they age out in 96 h anyway. eBay search
  links add `LH_PrefLoc=1` (located in that country).
- **Phone menu.** It did navigate, but the `<details>` panel stayed open over the new page (client navigation keeps the
  header), so it looked dead. `MenuCloser` closes every `details[data-menu]` on a route change, a link tap inside it,
  or a tap outside it; the country picker gets the same.
- **Books.** Audiobooks, audio dramas, e-books and other digital editions are refused (`digital`). A novel group keeps
  one format: the format most stores name (paperback / hardback / limited), others dropped (SKUs had joined A$17
  paperbacks with A$40 hardbacks); an unlabelled listing must sit within 0.7x-1.4x of the labelled ones. Stores that
  report 97%+ of 50+ GW listings available do not track stock (one: 1,539 of 1,539) and are left out of book offers.
  Sold-out book rows stay (who stocks it matters to rare-book hunters) but never show their old price ("No price").

## Featured creators page (/creators), hobbyhaz first (2026-10-31)

Owner: feature hobbyhaz (Harrison, "Bolters & Booster packs", Instagram) "just like the other websites", i.e. MTG Compare's
and Gundam Compare's /creators. Same shape: a static list in `src/lib/creators.ts` (newest `since` is the spotlight), round
320px webp avatars in `public/img/creators/` (never `public/creators/`, which a route could shadow), a spotlight card with
the platform buttons, a "get featured" mailto, an FAQ, CollectionPage and FAQPage JSON-LD. Linked from the landing page
(`CreatorsTeaser`, under the search), the footer, the menu ("Deals & more") and the sitemap. The page reads no price data:
it prerenders as a static page and sits in `CDN_PAGES` anyway. No follower counts (owner). Creator links are followed and
keep the referrer (`rel="noopener"` only) so their analytics see us. His spotlight mentions the book feedback he gave
(PR #20), with his consent implied by the owner's request. To add a creator: append to `CREATORS` with a circle-cut webp.

## Christmas theme: 1 November to Boxing Day (2026-11-01)

Owner, 2026-11-01: every Compare site gets a Christmas theme after the Halloween one, each its own take. No hero band here, so the home pages get a winter-night `ChristmasBanner` ("Christmas gifts for the hobby", to deals), a candy-cane stripe under the sticky header, holly-red brand colour and a Santa hat on the logo. Halloween stays year-specific; Christmas repeats every year (`CHRISTMAS_FROM`/`CHRISTMAS_TO`).

The season window is fixed in `src/lib/season.ts`: 1 November to 26 December, every year, by the visitor's own
date, stamped on `<html data-season>` by an inline boot script before first paint. `?season=christmas` previews it out
of season and `?season=off` hides it in season. Every decoration is CSS-gated on that attribute, `aria-hidden`,
`pointer-events: none`, painted under the content (never over a price or a button), animated with `transform`
only, and stopped under `prefers-reduced-motion`. The page's content and links stay in the server HTML; the season
adds no request, no script beyond the boot line and no database or data read. The shared rules sit between
`xmas-common:start` and `xmas-common:end` in `globals.css` (identical on every sister site); this site's colours sit in
the `xmas-site` block after it. Art is eight small SVGs in `public/xmas/`. To end it early, move the `to` date; after
Boxing Day it switches itself off.

## 2026-11-01: A beta community forum, no accounts, posts in this repo

The owner asked for "user forums ... you don't need to be able to sign in ...
put your name down ... it'll save your name ... all of this is public data ...
keep it within each website's repository", on every site, to give the sites a
reason to come back that search rankings alone don't. `/forum` (docs/forum.md):

- **Storage:** `forum.json` on this repo's public orphan branch `forum`
  (never deployed: its own vercel.json, plus `deploymentEnabled.forum: false`
  here). Written only by `POST /api/forum` with the visitor-reports token;
  a write reads the file's sha and retries when two posts race.
- **Cost:** pages read the file from raw.githubusercontent.com inside their
  normal cache life, never per visit; the browser fetches the newest copy from
  GitHub directly, so a new post shows in minutes with no deploy, no function
  and no database. Rebuilding pages for posts would have meant a build per post.
- **Spam:** honeypot, a 2.5 s minimum on the form, per-visitor limits (4 per
  10 min, 20 a day, 4 threads a day) and a per-instance cap, all in memory; no
  IP, email or hash is stored, and emails/IPs/phone numbers in posts are
  blanked. Links to other sites and slurs or strong profanity are HELD (filed
  under `held/` and flagged in the daily reports triage), never published.
- **Not dead when empty:** the site's topics with a line and a few prompts;
  never an invented post.
- **SEO:** threads are in the server HTML; a thread is noindex until it has a
  reply, the forum page until any thread has one; indexed threads carry
  DiscussionForumPosting JSON-LD.
- **Moderation:** the owner asks Claude; a post is removed by an edit to
  `forum.json` (`removeFromForum` in `src/lib/forum/core.ts`).

## 2026-11-01: Creators, "How to work with us"

Creators kept asking the owner how we'd like the site promoted, so /creators
now answers it in a "How to work with us" section (`#work-with-us`). Owner's
terms: flexible, low expectations, no contract, script or quota; any one of
three is plenty: link the site (plus their creator code where the site has
codes, RiftCompare only), a shout-out in their normal content, or a
walkthrough/review of the site. They call us their **partner**, never
"sponsor": we don't pay them for a mention. On our own pages they stay
"featured creators" ("partners" here still means affiliate links). The
section asks them to say it's a partnership (FTC/ASA), lightly. The
owner's ready-to-send replies live in the project's creators playbook, not
in the repo.

## 2026-11-01 — The visitor's own region by default, the US when unknown

Owner, 2026-11-01: "the default region is the region that the visitor is located in. And if they can't determine it,
then the default should be the US … It's probably better for US to be on the indexing." The US has the most stores
(160) and products, but the landing page, the region-less pages and hreflang x-default were built for the UK.

* `X_DEFAULT_REGION` is now `us`: the landing page, About and the legal pages render for the US on the server (the
  browser still moves them to the visitor's time zone), x-default points at the US copy, and the share card's
  example is a US product.
* `REGION_BOOT_SCRIPT` (`lib/region-boot.ts`, inline in the root layout, before paint) moves a person, never a crawler,
  link preview or audit tool, from a regional page of another region to the same page in theirs. Their region is the
  one they last picked (a click on any `[data-region-pick]` country link, `wgc-region` in localStorage), else their
  time zone's, else the US. The target is the page's own hreflang alternate, so a page with no copy in their region
  stays. `<main>` is hidden for at most 1.5 s while it decides. No request, no cookie: one CDN copy per page still.

## 2026-11-01 — Region guides written around today's prices

Bill asked for one or two new guides per site. WargameCompare had hubs (game, faction, type, store) but no guides, so
`/<region>/guides/cheapest-way-to-start` and `/<region>/guides/discount-stores-vs-rrp` (lib/guides.ts) answer two
questions no hub does: which first box to buy for the least money, and how much each store typically sells under RRP.
Every number is computed from the day's data (no typed price). Boxes that a type's regex catches but nobody starts with
(roleplaying starter sets, the Combat Patrol companion book, Spearhead gaming packs, Battlezone terrain, a single unit
sold "(Combat Patrol)") are left out, and starter sets need three stores so a duplicate listing doesn't make the list.
A store's saving is the median over its in-stock products with a stated RRP, 20 products at least. Pages follow the
cost rules (force-dynamic, CDN-cached by the existing `/:region/:path*` rule) and are in the sitemap and the menu.

## 2026-11-01: eBay and Amazon rows look like the other price rows

The owner: "the ebay and amazon links should blend in and look exactly the same as the other price rows … reflect that
change on the other sites that require it." Paid marketplace rows (eBay, Amazon, and TCGplayer where it is pinned) keep
their place and their "Ad"/paid-link label, but lose their brand tints and brand-coloured buttons: they use the same row
and the same button as a store. They are still never counted as a store and never re-ranked by commission. This
reverses the 2026-10-30 "bright, catchy colour" pinned rows; eBay ad strips and panels outside the price rows keep
their own look.

## 2026-11-01 — The US comes first in the eBay plan

Owner, 2026-11-01: "the eBay API for all websites should also prioritise the US." The plan led with the UK (35%, the
biggest Warhammer market we compare), the US had 25%, and slots a site could not use (nothing due there) were not spent.
`SHARE` is now US 35%, UK 30%, AU 20%, CA 15%; the US's searches are planned and run first, so a quota stop cuts another
site, never the US; and spare slots go to the US's remaining due products first, then to every other site's by score.
Floors and intervals are unchanged; the day's cap is still `EBAY_DAILY_CAP` (2,500).

## 2026-11-02 — Black Friday page

`/<region>/black-friday` shows today's deals (`lib/deals.ts`, the same rows as `/deals`) under a Black Friday heading,
at one URL kept every year so links and rankings carry over. It has to be indexed weeks before the day (27 November
2026), so it ships now; the nav, footer and sitemap link it all year. Never a "was" price of our own, a countdown,
"ends soon" or an invented sale. Dates are pure (`src/lib/black-friday.ts`, `tests/black-friday.test.ts`). Part of the
passive-growth plan (owner, 2026-11-02: no daily Reddit posts).

## 2026-11-02 — Free price widgets

`/embed/p/<id>?region=` is a live kit price badge any hobby blog, club or store can put in an `<iframe>`: the
cheapest in-stock independent store price in the region and how many stores have it. It reads
only the public data files through `summaryOf`, is noindex, and is kept a day by the CDN like every data page.
Only `/embed/:path+` may be framed. `/embed` shows the snippet (iframe plus one plain text link, the part search
engines credit) with a real kit on offer, and a plain-HTML store badge. The daily outreach offers the widget instead
of asking for a link (owner, 2026-11-02: growth must be passive). RiftCompare and the card sites have the same.

## 2026-11-02: IndexNow after each daily release, with a committed key

Every sister site already pinged IndexNow except this one. Bing's index also feeds ChatGPT and Copilot search, so
the daily release now sends every sitemap URL (about 14,000, in requests of 10,000) to IndexNow
(`scripts/indexnow-submit.ts`, last step of `refresh-prices.yml`). The key is public by design, IndexNow reads it from
the site, so it is committed as `src/lib/indexnow.ts` plus the static file `public/<key>.txt`: no secret, no function,
no setup step for the owner. A refusal is logged, never fatal, because the release has already landed.

## 2026-11-02 — Self-updating price report

`/price-report` is one page, kept at one URL, that rebuilds itself from each day's prices: per region, how many stores
and products are in stock, the share sold under RRP and the median saving, and the most widely stocked products. It is
the citable asset the daily outreach offers hobby writers (passive-growth plan, owner 2026-11-02), with a quote line.
Pure numbers in `src/lib/price-report.ts` (tested); force-dynamic and CDN-cached a day like every page.
## 2026-11-02 — The monitor reports to Empire HQ; only red mails

The owner asked for one Monday email instead of a mail per site (the control tower, approved 2026-11-02). The ops
monitor now writes every result to `ops-status.json`, and its workflow force-pushes it as `status.json`, one orphan
commit, to this repo's public `ops-status` branch (never deployed, `vercel.json`). RiftCompare's ops monitor reads it
every three hours for Empire HQ (riftcompare.com/admin/hq) and the one Monday report, and mails the owner itself if
the file goes quiet for a day (a stopped monitor cannot mail). Only a FAILED check fails the run, which is GitHub's
email to the owner; warnings wait for HQ and Monday. The file carries status and the monitor's own sentences only,
the same as the public Actions log.

## 2026-11-02 — Seasonal sale pages

`/<region>/boxing-day`, `/<region>/january-sales` and `/<region>/lunar-new-year` (owner-approved growth plan,
2026-11-02): one URL per region, kept every year like `/<region>/black-friday`, built weeks ahead so they are
indexed before the day, with the same rows (in stock, at least 10% under RRP or the median of three or more
stores, today) from one component, `src/components/SaleSeasonPage.tsx`. Each region has its own page; the intro
states where the day is a sale day as a fact. Dates, the year a page is about (it rolls over a week after the
event) and the intro are pure in `src/lib/sale-seasons.ts` (`tests/sale-seasons.test.ts`); Lunar New Year is a
published-date table to 2040 (6 February 2027). Footer and sitemap, not the nav. CDN-cached by the existing
region rule. Never a "was" price, a countdown or an invented sale.

## 2026-11-02 — Price alerts through RiftCompare's shared service

The owner chose "Yes, one shared service" for email price alerts on the sister sites. The site still has no
database, no accounts and no mail key; the product page gains an "Email me when the price drops" form.

- **The form** (`components/PriceAlertForm.tsx`, the same file on every sister site) posts
  `{site, productId, region, email, targetCents}` straight to `https://riftcompare.com/api/sister-alerts`.
  RiftCompare keeps the address (its own Neon project, private tables), sends one confirmation email (double opt-in)
  and checks daily. This site stores nothing and holds no key.
- **The prices** come from this site's own static `/alert-feed.json` (`lib/alert-feed.ts`, `force-static`, built with
  each release from the loaders the pages read): each product's `Summary.best` per region (the cheapest in-stock store
  price, never eBay, Amazon or Wayland, never converted), with `u` = `/{r}/p/<id>` (the service fills in the region),
  plus the deals page's top three per region (RRP or store median, labelled). Another hobby site's alert email
  (FigureCompare) may end with one of them.
- The privacy page says what the form sends and links to RiftCompare's. RiftCompare's `sister-alerts.yml` fails (and
  its ops monitor reports it) when a site with alerts serves no fresh feed.

## 2026-11-02 — Share buttons

The owner wants word of mouth to be a big growth driver on every site (RiftCompare's DECISIONS has the twelve-site
entry). Product pages and the quick view get a Share button: the phone's share sheet, else the link and message
copied. No pop-up, no reward. The message names the real gap in the region (`lib/share-link.ts`: cheapest and
dearest in-stock store, never converted). Each kit's share image (`[region]/p/[slug]/opengraph-image.tsx`) draws the
same gap and the RRP the stores state, text only like every share card here; it is force-dynamic and held by the CDN
for a day like the page, so only shared links cost a render. Every shared link carries
`utm_source=share&utm_medium=product`; `share` and `share_visit` join `buy_click` as the only Vercel events
(`lib/track.ts`): the button sends one, `ShareArrival` one per tab when a shared link brings someone, and
RiftCompare's weekly growth report counts both. No shared-list page: the site has no list to share yet.


## Sites that grow each other: the family feed, cluster blocks and short footers (2026-11-02)

Owner, 2026-11-02: "We need each site to help each other grow as a team effort", and the
footer family lists were "a bit convoluted … I'm wondering if it actually helps". Plan:
"Sites that grow each other" in the consolidation doc (https://claude.ai/artifact/QjrWGrfBqH4sKctwdjwptK).

- **Three clusters** (`src/lib/family-network.ts`, the same file in every repo): card games
  (Rift, OP, Dex, MTG, Gundam, Lorcana, YGO, Cyberpunk), hobby (Wargame, Figure, Gunpla on
  Gundam Compare) and tech (Compare Empire, CamCompare). KaeYoung stays out.
- **The family feed.** Each site's own daily data job writes `family-feed.json` (its best real
  deals and pre-orders today, per region) beside the data it already commits, and copies its
  cluster sisters' feeds from raw.githubusercontent.com into `family-cluster.json`. Pages read
  the committed file: no database of another site, no request-time fetch, no new function. A
  feed older than four days, from the wrong site, with a link off its own host or a saving that
  isn't the arithmetic of its two prices is dropped (`validFeed`), so a block shows less, never a guess.
- **One block per page**, on the deals, Black Friday and pre-order pages: one tile per sister with
  its best item in the visitor's region, else the US price in its own currency. Labels never name
  a country. Plain followed links inside a cluster.
- **Footers: one short line.** The sites of our own cluster by name, then one "A Compare Empire
  site" link to https://compareempire.com/network, which lists every site. Why: nothing counts
  footer clicks, footer links get few, and Google gives little weight to sitewide links between
  one owner's look-alike sites (12 sites all cross-linked in every footer is the pattern it can
  read as a link scheme). Cross-traffic should come from the price blocks, which people have a
  reason to click.
- Here: `src/lib/family.ts` (deals per region from `deals()`, the RRP or median basis kept), `scripts/family-sync.ts` in `refresh-prices.yml` before the data commit, files in `data/family/` (only `family-cluster.json` is traced into functions), the hobby block (Gunpla on Gundam Compare, FigureCompare) on `/[region]/deals` and `/[region]/black-friday`, a "Family feed" ops check (warns only), and a footer list of the two hobby sisters plus the network page. `SISTER_SITES` is gone.

## 2026-11-02 — Amazon Associates: following the Operating Agreement's Dos and Don'ts

The owner sent Amazon's own "Operating Agreement: Top Dos and Don'ts" page (2026-11-02: "make sure you
are following these instructions for all amazon affiliates"), and every site was audited against it.
The rules we keep, on every Compare Empire site:

- **Disclosure beside every Amazon link** ("Ad" / "Paid link"), and Amazon's statement "As an Amazon
  Associate I (we) earn from qualifying purchases." in the footer of every page.
- **Amazon's trademark notice** in the footer of every page: "Amazon and the Amazon logo are trademarks
  of Amazon.com, Inc. or its affiliates." No Amazon logo, screenshot, review or Amazon's own colours
  (its orange): the page "Don't use style or color of Amazon site which may cause confusion".
- **Links lead to a specific product** (an ASIN, or a search for that exact product's name), never a
  category or generic search: "All the links or buttons on your site should take customers to specific
  products on Amazon."
- **No Amazon link in a pop-up or layer**: the quick views show none; product pages carry the row.
- **Never Amazon prices in price tracking or alerts** ("Don't track prices or set price alerts"), and no
  Amazon link or trademark in any email, SMS or printed material.
- Every link tagged, rel="sponsored nofollow"; no incentive (cashback, discount) for buying through it.
- Here: the quick view has no Amazon row; `.btn-amazon` is no longer Amazon's orange; the footer carries
  the trademark line.

## 2026-11-02 — The country chooser in the hero, with drawn flags

Owner: "the region switcher must be more prevalent on all sites, on the main home page hero etc … and have
the flags as well". Every region home has a "Prices for" row of flag chips under its search, and the landing
page has the same row above its search, marking the visitor's region (`RegionChips`: plain links to each
region home with `data-region-pick`, so region-boot remembers the pick). The header's country menu shows
the flag and code, its list, the phone menu, the footer and the landing grid carry flags too.

- **Flags are inline SVG (`src/components/Flag.tsx`), never emoji and never image files.** Windows draws a
  flag emoji as two letters; image files would be new requests and hosting. No ids or clip paths, so a flag
  works inside the closed `<details>` menu. The same file is in every Compare Empire repo that has a region
  switcher; keep the copies identical. No Games Workshop artwork is involved: flags only.


## 2026-11-02: Nobody is moved to another region on a guess

Since 2026-11-01 `lib/region-boot.ts` moved every visitor on another region's page to their time zone's copy in the
browser. Crawlers were excluded, but Search Console then read regional copies as duplicates on Compare Empire, which has
the same script, and Google's guidance is not to redirect automatically on a guessed location. Now only a visitor who
PICKED a region (any `[data-region-pick]` link, kept in localStorage) is moved; everyone else stays on the URL they opened
and gets one line at the top, "This page shows <X> prices. Switch to <Y> prices · Stay", linking the page's own hreflang
alternate ("Stay" remembers the page's region). Crawlers never see the line. The script is byte-identical on MTG Compare,
DexCompare, WargameCompare and CamCompare.

## 2026-11-02 — At most one production build every 12 hours, and no branch but production deploys

**Why.** The owner capped Vercel spend at $5–6 a day across every site. 1 November cost $11.82 (normally
$2–4), and Build CPU was the largest line ($4.26), followed by CDN requests and ISR writes, which every
build multiplies (a deploy empties the page cache, so the next crawl re-renders and re-writes every page).
The `[deploy]` gate itself held; its premise did not: sessions landed 7–14 `[deploy]` commits a day per site
(manual "release now" runs and `[deploy]` in merge subjects), RiftCompare, OP, MTG and DexCompare alike.
Compare Empire's site built on every push to its production branch (84 commits that day) and CamCompare on
every three-hourly price commit, because neither had the gate.

**What.**
- `scripts/vercel-ignore-build.sh` skips a production `[deploy]` commit when the last production
  deployment (`VERCEL_GIT_PREVIOUS_SHA`, set by Vercel in that step) is under 12 hours old; the commit
  rides the next release. `[urgent]` in the SUBJECT overrides it, and only when the owner says a release
  cannot wait. An unset or unreadable last deployment builds (fail open). `tests/deploy-gap.test.ts` pins it,
  and the file is the same in every Compare Empire repo.
- `vercel.json` `git.deploymentEnabled` starts with `"**": false` and enables only the production branch
  (Vercel: when a branch matches several rules, any `true` wins). No preview is built for any branch or pull
  request, `[preview]` included; the older per-branch `false` entries stay for orphan commits' own copies.
- So "push to prod" means land on the production branch; the release reaches visitors within a day.

## 2026-11-03 — Footers link only card sites to card sites; every other site lists no sisters

The owner asked whether linking every Compare Empire site together helps or is a risk for search and for how the
sites look. Verdict: a sitewide footer link between sites one person owns carries little ranking value (Google
discounts it), and a mesh of unrelated sites (camera, appliance and figure sites in a card site's footer) can read
as a link network and looks odd to a reader. The owner said do it.

- `footerSisters()` in `lib/family-network.ts` (same file in every repo) now returns the other card sites for a card
  site and nothing for any other site. Gundam's Gunpla side no longer pulls WargameCompare and FigureCompare into its
  footer; the engine footer's heading is "Other card games".
- WargameCompare, FigureCompare, CamCompare and Compare Empire show no sister list in their footers, only one
  "A Compare Empire site" link to compareempire.com/network (Compare Empire: its own /network), the one page that
  lists every site. KaeYoung still links none.
- Anchors stay the brand name only, and links stay plain followed links: they are honest links between sites with
  one owner, not paid, so no `sponsored`/`nofollow`.
- Kept: the "Other card games" / hobby / tech price blocks on deals, Black Friday and pre-order pages
  (`clusterSisters`). They sit on a few pages, show real prices a reader of that page may want, and are not sitewide.

## 2026-11-03: home pages lead with product photos

Owner: "the front page can look much better. It needs images of products." The landing page and every region home now open
with a wall of six real kits (stores' own photos, the day's biggest savings in stock, one per faction, price and saving on
each), then image tiles per category (each with its most-stocked product's photo), then the savings grid. The landing page
has no region, so its one CDN copy carries every region's blocks and `HOME_REGION_SCRIPT` (lib/regions.ts) sets
`<html data-hr>` before paint so CSS shows the visitor's (their pick, else time zone, else the US); hidden blocks' images are
lazy and never fetched. No image proxy, no new function, no request-time work. Product tiles stopped prefetching
(`prefetch={false}`), one RSC render fewer per tile in view.

## 2026-11-03 — The quick view shows the product's own link

**Why.** Owner: "quickview popup should have a link change as well for all sites, instead of using the same link". The
pop-up kept the list page's URL, so a copied or bookmarked link lost the product, and Back left the page instead of
closing the pop-up.

**What.** Opening a quick view pushes the product page's own existing URL (/<region>/p/<id>) with `history.pushState`
(`src/lib/quick-view-url.ts`, the same file on every site). Back closes it and restores the list's URL, Forward reopens it,
closing it (×, Escape, the backdrop) steps back, so the history never fills with pop-ups. "See price history and details"
only hides the pop-up and navigates to the URL already shown, which Next turns into a replace: Back from the product page
goes to the list. The entry copies Next's own history state (`__NA` and the router tree), so the app router passes the
push through and the page under the pop-up never re-renders.

**SEO.** No new URL exists: the link is the canonical product page, which a reload, a share or a crawler gets in full
server HTML. Never a `?view=` or `#` variant (duplicate URLs, extra CDN copies). Pinned by `tests/quick-view-url.test.ts`.

## 2026-11-03 SEO audit: split sitemap, landing title, structured data, llms.txt

Bill's network SEO audit (homepages only) found a 14,241-URL single sitemap, a soft-404 `/llms.txt`, a landing description
that never says "Warhammer", no hreflang on the landing page, empty `alt` on product photos and no BreadcrumbList.
`/sitemap.xml` is now an index (route handler) of `/sitemaps/site.xml` and one file per region (`src/lib/sitemap.ts`,
each under 4,000 URLs today); `/llms.txt` is generated from the same data as the pages. The landing and region homes carry
reciprocal hreflang with the chooser at `/` as x-default (`homeAlternates`). Product, hub, guide and store pages emit a
BreadcrumbList matching their visible trail. Product photos' `alt` is the product name. The landing title is
"Warhammer Price Comparison: Discount Stores | WargameCompare" (60 characters, keyword first). `tests/seo.test.ts` pins it.

## Rate us and "What people say", run by RiftCompare (2026-11-03)

The owner wanted RiftCompare's rating pop-up on every site, each site's reviews public, and every written review approved in
RiftCompare's admin; star ratings count at once. This site stores nothing: the corner card (`components/site-reviews/RateCard.tsx`,
in the root layout) posts cross-origin to `https://riftcompare.com/api/site-reviews`, and the region home's "What people say"
reads the score and approved reviews from `https://riftcompare.com/api/site-reviews/wargame` in the browser (public JSON, CDN six
hours): no function, no data read. The card copies RiftCompare's corner card, not its rating drive: never on arrival, after 4
pages and 3 minutes or on return from a store tab, at most three times 14 days apart, always closable; "Rate us" in the footer
opens it. While no ad script is on the page it says "We don't run banner ads, so if this helped, please leave us a review."
No email asked for, never review markup. RiftCompare's DECISIONS.md, "Every site's reviews, approved in one queue".

## 2026-11-03 — New releases and pre-orders page, from the stores' own pre-order titles

The owner (2026-11-03): "We need a fresh pipeline of new products for all our sites, that's where our demand is."
Games Workshop opens pre-orders most Saturdays and buyers search for them, but the site had no page for them.

**What.** `/<region>/new-releases` (`src/lib/releases.ts`, `releasesFor` in `data.ts`), linked first under "Deals &
more", in the sitemap, and a "New releases and pre-orders" tile row on the region home above the savings.

- On pre-order: a store's title says pre-order AND either a release date a title states is still to come, or two or
  more stores say pre-order with no date. A stated date that has passed is a store that never edited its title
  ("Pre-Order For 10/17/2026" still up in November), so it is not shown. US and Canadian titles read month first,
  the others day first; an impossible date is read the other way; only dates from 60 days ago to a year ahead count.
  The date shown is the latest any store states, so a delayed batch is never shown early.
- Just arrived: first seen by the import in the last 45 days, never on the import's first day (2026-10-28, when
  every product was "new").
- First read (2026-11-03): Da Red Gobbo's Squigmobile (7 November) and the Necromunda Orlock wave (14 November);
  US 11 pre-orders, AU 7, CA 13, UK 1, NZ 0. Pinned by `tests/releases.test.ts`. No new data, no new job: it reads
  the daily import's files.

## 2026-11-03 — The home pages look like RiftCompare's: a centred hero, gold on blue-slate, Plus Jakarta Sans and Inter

The owner (2026-11-03): "wargamecompare also needs to look better. the home page is just a wall of text with no actual
images. Also the font and colouring can be way better and more inviting", with RiftCompare as the reference and "make sure
with all these redesigns that the seo is still 100% good". (The photo wall and tiles of the morning's entry had not yet
reached the live site: they ride the evening release.)

**What.** Both home pages open with RiftCompare's hero (`components/HomeHero.tsx`): centred, the title with a soft gold
glow over the living sparks canvas (`HeroSparks.tsx`, the card engine's), the search and the country row under it, then the
six-kit photo wall full width, and every section after it under one title row (`SectionHead`). Cards and tiles lift on
hover, the category tiles carry their label over the photo, and sections ease in on scroll (CSS view timelines, transform
only, nothing hidden). The palette moved from near-black and brass to a deep blue-slate night with gold and a crimson spark,
the light theme to warm paper and bronze; every text pair stays WCAG AA. The fonts are the family's since today: Plus Jakarta
Sans for headings and Inter for text, bundled as the latin subsets of the variable fonts (75 KB together, OFL,
`src/app/fonts`), no font request at runtime, `display: swap` with next/font's metric-matched fallback.

**SEO unchanged, checked.** The two builds (`main` and this one) were compared page by page with scripts off: title, meta
description, Open Graph, canonical, hreflang, every JSON-LD block, the h1, the set of internal links and the headings are
identical on `/`, `/au`, `/uk` and `/us`; the only differences are the order of two h2s (the eBay box now follows "Stocked by
the most stores") and the one-line section subtitles. Images keep their alt text and dimensions; only the first row of the
photo wall loads eagerly. eBay's strip stays above the first product grid (owner, 2026-10-28; `tests/nav.test.ts`).

## 2026-11-03 — The whole site runs the Dex/MTG engine's look, as a before-and-after test

The owner (2026-11-03): "I want to do a test. Can we completely redesign wargamecompare and make it follow the same engine as
dexcompare and mtgcompare? To do A/B testing". That overrides the morning's "no engine switches" note for this site only.

**What "the same engine" means here.** WargameCompare already shared the engine's token system and navigation model, so the
port is the presentation layer of DexCompare's sealed app and MTG Compare on WargameCompare's own data layer (`lib/data.ts`,
`lib/price-rows.ts`, the committed JSON): the neutral stylesheet and its light and dark themes (`globals.css`, from MTG, with the
site's claret as the one brand colour), Bricolage Grotesque for display and Inter for text (latin subsets, OFL, `src/app/fonts`;
Plus Jakarta Sans is gone), the one-row sticky header with the Browse dropdown, the typeahead `SearchBox` over `/api/index`,
the `<details>` country switcher and the `<dialog>` phone menu, the xl sidebar with active marking, the product card (type pill
over the photo, stock pill, "From", "Compare N prices"), the grid-row price table with the "Cheapest" badge and a "Show more"
fold after eight stores, the quick view, the `Section`/`Empty`/`Breadcrumbs` pieces, the phone sticky buy bar, and the footer
with a brand column. The hero band keeps the morning's photo wall (owner, 2026-11-03: "it needs images of products") as its
aside, and the category tiles stay. `HomeHero`, `HeroSparks`, `HomeVisuals`'s picks (now `lib/home.ts`), `HeaderBar`,
`SoftHeader`, `SoftSideNav` and `MenuCloser` are replaced.

**SEO unchanged, checked.** Both builds (`main` and this one) were compared page by page with scripts off on the landing page,
two region homes, two product pages, a game, an army and a type hub, deals, new releases, stores, search, about, creators, a
guide and Black Friday: title, meta description, robots, canonical, hreflang, Open Graph, every JSON-LD block, the h1 and the
h2 outline are identical. Internal links only grew: the country switcher now links every region's copy of the same page, the
Browse item links `/<region>/search`, and the product page's related rail shows eight kits instead of six. Every URL is the
same. The cost rules hold: every page is still `force-dynamic` under the CDN rules, nothing reads a cookie or header, no new
JavaScript on the server, the client bundle is 87 KB shared (`tests/cache.test.ts`).

**The test is before-and-after, not a split.** A cookie or edge traffic split would break the one-CDN-copy-per-URL rule
(two variants means two cache misses per page, double the function work), and serving crawlers a different page than visitors
risks a cloaking judgement. So: the seven days before the release are the baseline, the seven to fourteen days after are the
treatment, measured on Vercel Web Analytics (`buy_click` by retailer and placement, page views, visitors, the pages-per-visit)
and Search Console (clicks and CTR per page, which the identical metadata keeps comparable). The redesign rides the next
daily `[deploy]` data commit after the merge (about 4 November, 19:20 UTC); judge it around 18 November. If clicks per visitor
fall, `git revert` of the one merge commit restores the old look in the same release cadence.

## 2026-11-04: 19 stores from the big-store gap research, and a WooCommerce reader

Owner: "ensure all big stores are captured with no gaps … I don't have domain knowledge outside of Australia". A
research pass per region (r/Warhammer40k's retailer wiki, the Warhamateur and Warhammer Guild discount lists, Spikey
Bits, store locators) named 79 Games Workshop retailers not on the list. A runner probe read each one the way the
import does; 18 Shopify stores priced Games Workshop product in their market's currency and were added with their
Games Workshop collections (a trial import read all of them): Australia Hobbytech Toys, War and Peace Games,
WarGamers Hub, West Coast Games; Canada Battle Ready Games, Double Star, Imperial Hobbies, JR Toy Company, Kingdom
of the Titans, Maple Airbrush Supplies (Citadel paints), Fenris Workshop, Tabletop Renaissance; New Zealand Game
Corner, Hobby City (Citadel paints), Kapiti Hobbies; UK A Fistful of Dice, Castle Comics, Wargames Emporium.

**Mind Games (m-g.com.au), the national Australian chain, runs WooCommerce**, so the import now has a second reader,
`src/lib/import/woocommerce.ts`: the WordPress Store API, checked against robots.txt, category slugs or (with
`collections: []`) a keyword search per Games Workshop range, products returned in the Shopify shape so the same
listing filter, identity and pricing rules apply. `platform: "woocommerce"` in `stores.json` selects it. Waroffice
(UK) is also WooCommerce but showed seven Warhammer products: not added.

**The biggest names cannot be read, and stay off the list until an adapter exists:** Element Games, Dark Sphere,
Firestorm Games, Hobby Workshop, The Outpost, 4TK, Magic Madhouse (BigCommerce), Chaos Cards, Wayland (all custom
or behind Cloudflare, no feed); Mighty Ape AU/NZ (Kogan platform, 403); The Gamesmen, War for Less, Aetherworks,
Area 52, Milsims (custom); Sentry Box, MiniWarGaming, Meeplemart (custom); US Miniature Market (Magento), Game
Kastle (Shopify, but its feed holds no Games Workshop collection and robots.txt blocks the catalogue), Noble Knight,
GameNerdz, Discount Games Inc, CoolStuffInc, The Warstore, Atomic Empire (custom). Shopify stores whose robots.txt
disallows the feed are honoured and left out: Black Hole Gaming, Leodis, Sprues & Brews, Board Game Extras, Emerald
Hobbies, Elemental Games, Tin Soldier, Ocean Wargames, Boardlandia, Mission Fun & Games. Games Paradise and Hobbyco
(AU) run Shopify but their Games Workshop stock is not in any collection the probe could find. Bad Moon Cafe (UK)
lists events and pre-orders only.

## 2026-11-04 — The engine's eBay side rails, on both sides

The owner (2026-11-04, moving Gundam Compare onto the Dex / MTG Compare engine): "we should have the ads, the new ad change
that we had for that MTG Dex compare engine … make sure that we are using as much juice out of the eBay API as possible."
Checked against the engine's ad layout, WargameCompare already had everything but the side rails: eBay pinned first and
Amazon second in every price list and quick view (Amazon never in the quick view), the eBay strip above every first grid and
above the footer, the eBay row beside the best price. The one gap was the two fixed rails outside the 1480px shell on a wide
screen.

Ported (`src/components/SideAds.tsx`, geometry in `src/lib/rails.ts`, tiles in `src/lib/side-rails.ts`, mounted by the region
layout): left rail the most widely stocked kits, right rail today's deals, both eBay (Games Workshop has no TCGplayer, which
is the engine's right rail), each tile a live Buy It Now listing the import already matched (photo and delivered price; a rail
of bare searches is noise), never a product in both rails. Browser-only from 1864px wide, as many tiles as the window's height
fits, nothing in the server HTML (no SEO or layout change), every link `rel="sponsored"` under its own tag (`side-ebay`,
`side-ebay-deals`), labelled Ad, outside the store comparison and never counted as a store. No extra eBay call: the rails
read `data/ebay.json` like the strips. One lesson pinned in `tests/side-rails.test.ts`: a value imported from a `"use client"`
module into server code is a client reference, not the value (it emptied the rails once), so the geometry lives in a plain
module.

## 2026-11-04 — List your store: stores come to us

The owner stopped cold email outreach ("not really doing anything") and set the aim: be popular enough that stores
ask us, and encourage the ones that do. Every Compare Empire site now has `/list-your-store` (shared
`ListYourStore.tsx` + the `ListStore` form in `ReportForms.tsx`), linked from the footer, `/contact` and the stores
page: what a store gets (free, no contract, never pays to rank), what we need (a readable shop, own currency,
established), and what happens next (checked within a few days, reply through the store's own contact details).
The request is filed as a `suggest-store` report with `issue: "owner"`; RiftCompare's daily reports triage puts
those first and asks for a reply within two days. No email is asked for (the reports branch is public); no pop-up,
no cold email. RiftCompare and OP Compare keep their `/stores/suggest` page (now the owner pitch) and redirect
`/list-your-store` to it.

## 2026-11-05 — Amazon's own price on the Amazon row, from the Creators API at build

The owner (2026-11-05): "We need all the sites especially compare empire showing the API prices as price rows." The
owner's Associates accounts (AU approved 2026-11-03, US 2026-11-05) give ONE Creators API credential that serves every
Amazon store, but each store opens only once its own account has qualifying sales, so the site must switch on by itself
per store and keep working without it.

Every product with an EAN (4,238 of them) is looked up by barcode: `scripts/fetch-amazon-prices.ts` runs first in the
build script, before `next build`, in each store we tag (US, UK, CA, AU; NZ shows Amazon AU's price in A$ like its eBay
row), ten products a call, the most widely stocked kits first, 30 calls a store (`AMAZON_BUILD_CALLS`). It writes
`data/amazon-live/<store>.json`, git-ignored and traced into the functions, never committed: Amazon's licence lets a
price be kept for 24 hours and shown with the time it was fetched, so each build fetches its own and a price older than
24 hours is not read (`lib/amazon-live.ts`), and the browser hides it again past 24 hours (`AmazonPrice.tsx`) since the
CDN serves the page for a day. A price under 60% or over 160% of the store median is dropped (a different product behind
the barcode, or a marketplace seller's fantasy). Without credentials, or with a store Amazon refuses (401/403/429), the
script logs and moves on; the build never fails on it and the row keeps the tagged search link and "Amazon's own price".

The price lives on the Amazon row alone (`priceRows`, product surface): a `/dp/<ASIN>` link with the region's tag and
sub id, "View" instead of "Search", the required "accurate as of" disclaimer under the list. It is never a sort, the
cheapest badge, a deal, the alert feed, metadata or the quick view (no Amazon link in a pop-up). The credentials are
Vercel Production variables only (`AMAZON_CREATORS_AU_*`, a store's own `AMAZON_CREATORS_<STORE>_*` overriding), never
in the repo; `tests/amazon-api.test.ts` keeps the client build-side and the live file out of git.

## 2026-11-06 — Awin: a store that accepts us pays from the next build, with no step by hand

**Decision (owner: "check if we are making the most of Awin, and if it's not there, just do it"):** the family's Awin
account (Compare Empire, publisher 3144410) is read each morning by Compare Empire's `scripts/awin-sync.ts`, which
publishes the programmes that accepted us, with their tracked domains, in its public `data/awin/programmes.json`. This
site copies it first in every build (`scripts/fetch-awin.ts` → `src/lib/awin-programmes.json`; the committed copy is an
empty list). `storeUrl` turns a link to a joined advertiser's own domain (Element Games, Firestorm, Wayland…, whichever
accept) into its Awin deep link to the same page, unless a store partner code applies; `storeRel` makes it "sponsored"
and the price list marks it "Paid link". Order, the Cheapest badge and prices never change.

## 2026-11-06 — Side rails on every regular screen, scrolling through ten popular products

**Decision (owner: "I do not see those ads on the left and right side of the screen … it should appear on regular 16:9
screens … 16:10 even … scrollable … up to 10 products … popular products"):** the side rails now show from 1280px wide,
not 1864px. Below 1864px the shell gives up 160px a side for them (`globals.css`: `.max-w-shell` and `xl:max-w-shell` are
`min(1480px, 100vw - 320px)` from 1280px), so a 1280, 1366, 1440, 1536, 1600 or 1680px window gets a 136px rail on each
side, 12px from the window and from the page; from 1864px the shell is its full 1480px and the rails sit just outside it as
before. Each rail runs from under the header to the window's foot and its list scrolls through up to ten tiles, popular
first, instead of as many as the height fitted (at most six). A window too short for one whole tile shows none.

**Still true:** browser-only (mounted after a matchMedia check, nothing in the server HTML, so no SEO change), fixed (CLS
0; the shell rule is CSS, identical in the server HTML, so nothing moves when the rails mount), labelled Ad, rel
sponsored under their own placements, never a store, never Amazon.

**Cost:** the content column is narrower between 1280 and 1864px (960px at 1280). Pages already lay out at those
widths (a 1024px laptop gets the same), so nothing breaks; revisit if clicks per visit fall on laptops.

## 2026-11-06 — Store thumbs up and down, one tally shared by every site

**Decision (owner: "a little mini area where you can rate a shop … thumbs up a store or thumbs down a store … across all
the sites you can now see that these stores are trusted"):** every store row carries two tiny thumbs beside the store's
name (`src/components/StoreVote.tsx`, the same file on every Compare Empire site), with counts once a store has votes and
a green "Trusted" mark from 3 thumbs up and 80% of the votes. RiftCompare keeps the votes and serves one public tally
(`riftcompare.com/api/store-votes`, CDN six hours), keyed by the store's host without "www.", so a shop listed on several
sites shares its thumbs; this site stores nothing and fetches the tally in the browser only (no function, no build
step). One vote per browser per store, a few per network, marketplaces (eBay, Amazon, TCGplayer…) get none. Votes never
order prices, hide a store or decide the cheapest. RiftCompare's DECISIONS.md, 2026-11-06, has the rules; change the
component there first and copy it.

**Addendum (owner, 2026-11-06: "the home page must have this as well"):** the home page gets the same rails, in the
visitor's suggested or picked region (`SoftSideAds`, the way its header and sidebar follow the visitor).

## 2026-11-06 — Buy links open the store's checkout

**Decision (owner: "for all the sites that we can, send them directly to the checkout page, with the item in the
basket"):** an in-stock Shopify store row opens that store's checkout with the item in the cart, through Shopify's cart
permalink (`/cart/<variant id>:1`), as RiftCompare (#340) and OP Compare (#99) do. `scripts/import.ts` now names the
variant on every Shopify listing URL (before, only on multi-variant products), and `storeUrl(…, { checkout })` returns
the cart link, with `utm_source` and `utm_content=checkout`, for in-stock rows on the product page, its best-price
button and the quick view (`price-rows.ts`). A store with a partner code or on Awin keeps its product page (their
tracking runs there); eBay, Amazon and Wayland are unchanged. `buy_click` carries `link_type`.
`lib/checkout-link.ts`, `tests/checkout-link.test.ts`.

## 2026-11-06 — The phone dock: the side rails' ads on screens too narrow for them

Owner: "how can we have those [eBay and TCGplayer side rail ads] on mobile phone … like I have a Z Fold 7 … but also iPhones.
How do we get those ads to show on phones in the best way that doesn't interrupt user experience, but will also potentially
get a couple of clicks."

**Pattern:** below the rails' width, one bar along the foot of the screen (`AdDock.tsx`, fed by the rails' own tiles in
`SideAds.tsx`), the phone buy bar's size and rules: 64px plus the safe area, slides on transform only (CLS 0), never on the
first screen (only after 60% of a screen is scrolled), hidden while any other ad unit, the footer, a dialog, the menu or the
keyboard is in view, never on a page with the buy bar (product pages keep their own units), ✕ for the visit. On a phone it
shows one tile at a time with a View button, eBay and TCGplayer taking turns: the next tile peeks at the edge and swipes, and
each time the dock comes back it shows the next one (nothing animates on its own). From 640px (tablets) both sides at once.
Nothing is in the server HTML and nothing is requested until the visitor scrolls a third of a screen: no SEO change.
Placements `listings-dock` / `tcgplayer-strip-dock` (or the site's equivalents) so its clicks can be read on their own.

**Why this pattern (viewport simulation, Playwright, a local build):** Galaxy Z Fold cover screen (411×960, ~21:9), iPhone SE,
iPhone 16 (393×852), iPhone 16 Pro Max (440×956), iPad (820×1180); home, browse, a guide and a product page, stopping every
half screen. Without the dock an ad unit was in view at 8–20% of stops; with it 75–90% on the home page and guides, ~70% on
browse, 0% on product pages (by design). Never two units in a phone screen because of the dock, layout shift unchanged, the
bar is 7% of the Fold cover screen and 10% of an iPhone SE (Better Ads' "large sticky ad" line is 30%). Rejected: an extra
in-flow strip (the pages already have one unit per screen at most and in-flow ads are what the visitor already scrolls past),
a corner chip that opens a sheet (an overlay, and a tap before any product shows), a ticker under the header (covers the top
of the page, where searchers land). Split halves (eBay | TCGplayer) were tried on phones first: at 375px each title was cut to
a word, so phones show one at a time.

**Measure:** the dock's placements against the strips' in the ~11-10 / ~11-17 checks. If pages per visit drop on phones,
raise DOCK_ARM or drop the dock from that site first.

## 2026-11-06 — A cart list on every site

**Decision (owner: "I really like the cart feature … all of our websites"; built on RiftCompare first, TCGEmpire
#346):** every store price row gets an "Add to cart" button, and the header a cart with its count on every width.
`/cart` (static, noindexed, out of the sitemap) groups the lines by store with ONE "Check out at <store>" button per
store: Shopify's cart permalink `/cart/<variant>:<qty>,…`, which fills that store's cart and opens its checkout. The
list lives in the visitor's browser only (`localStorage` `ce_cart_v1`): no account, no database, no function. The page
re-checks each line's price and stock from the store's own `/products/<handle>.js` in the browser (Shopify serves it
with CORS open) and leaves a sold-out line out. A line is cartable only when the row's own buy link already is a cart
permalink (the single-click checkout links), so Awin and partner stores, and rows whose variant we don't know, stay
"manual" lines on their own tracked links; eBay, Amazon, TCGplayer and Cardmarket are never lines. Shared files, the
same in every site (port fixes by hand): `src/lib/cart-list.ts`, `src/components/cart/*` (`cart-config.ts` is the
one per-site file; styles imported once from the root layout), `tests/cart-list.test.ts`.

## 2026-11-06: Amazon prices find ASINs by EAN first (ported from ScentCompare #20)

The 2026-11-05 build fetch asked getItems with `itemIdType: "EAN"`. The Creators API documents ASIN as the only
itemIdType, so it could never have priced anything, even once Amazon opened access. Now `scripts/amazon-asins.ts`
runs in the daily refresh: per Amazon store, products with the most in-stock stores first, one searchItems by the
EAN and, failing that, one by the product's name, kept only when the result's own `externalIds` list our EAN (a
wrong merge is worse than a missing price; products without an EAN are never searched). Up to 300 calls a store a
day (`AMAZON_SEARCH_BUDGET`), misses retried after 30 days, `data/amazon/asins-<store>.json` committed (ASINs may be
stored, prices may not; not bundled with functions). The build prices those ASINs, ten a call, still within 60–160%
of the store median. Credentials are per country (the AU credential answers US and UK calls with 400
InvalidAssociate, found on Compare Empire), and InvalidAssociate / AssociateNotEligible now stop a store at once.


## 2026-11-06 — Every visitor lands on their own region, the US when we can't tell

The owner, for every site: "all of our websites … should default to the US version, unless it detects the user's
country." `lib/region-boot.ts` (byte-identical in MTG Compare, DexCompare, WargameCompare and CamCompare) now moves
every person, never a crawler, on a regional page of another region to the same page in theirs: the region they picked
(localStorage), else their time zone's, else the US. This reverses the 2026-11-02 rule that moved only visitors who had
picked and offered everyone else a "Switch to <X> prices" line; Compare Empire made the same reversal earlier the same
day. Crawlers still see every regional page as it is, and URLs, titles, canonicals and hreflang are unchanged, so
indexing is untouched. A pick always beats the time zone. `tests/region-boot.test.ts` pins it.

## 2026-11-06 — eBay and Amazon rows are full price rows, on top, outlined

**Decision (owner: "eBay prices and Amazon prices should function exactly like a normal store price row. So you can also
add to cart … if it's in stock … it just sits on the very top. And it has a different colored outline"):** the eBay row
is always the first row, with a green outline, and Amazon the second, with an amber one. Both carry everything a store
row has: the stock line, the store thumbs (one tally per eBay / Amazon domain, `ebay.com.au`, `amazon.com`…) and the
cart button. They are "manual" cart lines on their own tagged links (`src/lib/cart-list.ts`), never a Shopify checkout;
an Amazon line's price is dropped from the visitor's list after 24 hours (Amazon's licence), and the cart then says to
see today's price on Amazon. With no Amazon price the row reads "Also check on Amazon", a tagged link. Unchanged: neither
is counted as a store, "Best price", a deal, an alert price or the reference price; TCGplayer and Cardmarket stay
references (no thumbs, no cart line); no Amazon link in a pop-up.
WargameCompare: the eBay row's pill now reads "In stock" (was "Listed"); its cart line carries the delivered price the row shows. Wayland stays a search row under the stores.

## 2026-11-06: one box code, two editions; odd box codes beside one item number

A shopper review found the AU "Spearhead Starter Set" page showing Mperor's 3rd-edition Extremis set at A$199 as "44% under
RRP (A$355)", the 4th-edition set's RRP: Games Workshop reuses box code 80-01 for every edition's starter set, and the box
code joined them. `groupListings` step 2b now drops the box code from a group holding two item numbers whose titles name
the kit differently (a word most of one side uses and none of the other's), and 4c joins a group known only by its box
code to ONE product it shares a title with, never two. The other way round, a store's odd box code beside one item
number and barcode ("73-441" for Combat Patrol: Dark Angels) no longer splits the kit into two pages with the same
barcode. A bare box code at a title's start or end is no longer a title word. Rulebooks that name a box ("Combat Patrol
Companion") are books, battleforces and Apocalypse detachments that name a spearhead are army sets. The product page's
eBay button shows the delivered price when postage is known, as the eBay row does. Real titles in `tests/identify.test.ts`
and `tests/catalog.test.ts`. Pages pick it up at the next import.

## 2026-11-06: The quick view carries the tagged Amazon link (owner)

Since 2026-11-02 the quick view showed no Amazon link (or, on KaeYoung and ScentCompare, an "Amazon" row that opened our
own product page), read as Amazon's ban on links in pop-ups. The owner noticed the quick view sends nobody to Amazon and
chose (2026-11-06) to put the product page's own tagged Amazon link there. Amazon's Participation Requirements, item
(o): "You will not post or serve any Special Links … within any pop-up or pop-under windows, transitional page ads, or
layer ads, except for pop-up windows in conjunction with your Site promoting Products closely associated with the
materials on your Site." A quick view the visitor opens for one product, showing that same product, fits the exception;
the owner accepted the remaining risk. The quick view shows the link only (the item's own page where the ASIN is known,
else the tagged search), never Amazon's price: that stays on the product page under the 24-hour licence. Uninvited
overlays (a phone ad dock, a corner card, an exit pop-up) still never carry Amazon, and an Amazon page is never framed
(item (n)).

## 2026-11-07 — Black Friday strip and Cyber Monday page (owner: "capture all of the Black Friday SEO")

Black Friday is 27 November 2026 and Cyber Monday 30 November. Three additions, every Compare site:

- **`/<region>/cyber-monday`**, its own URL for its own searches ("<game> cyber monday deals"), kept every year like
  `/black-friday`, listing the same real store deals. In the sitemap and footer; the two pages link each other.
- **The holiday strip**: one line under the header on every page, in the server HTML, linking `/black-friday`
  from 1 November to the Saturday after it, then `/<region>/cyber-monday` to the day after Cyber Monday, then nothing
  (`saleStrip` in `lib/black-friday.ts`, tested). The same link leads the nav while it shows. A link, never a
  pop-up (pop-up policy: no uninvited interruption on a visit's first page), never a countdown or "ends soon".
- **More on both pages, nothing taken away**: the URL, title and h1 of `/<region>/black-friday` are unchanged;
  below the existing rows come four visible questions (the dates, whether stores have sales, shipping, how often it updates). No FAQ rich-result markup:
  Google shows those only for government and health sites since 2023, so the text is what ranks.

## 2026-11-07: Three stores to index a product page; hreflang only between indexable copies

The owner's Search Console and Bing audit (2026-11-07): the family's region sites put the same product at five region
URLs, and a copy one or two stores list reads as thin, so Google samples instead of indexing. `productIndexable`
(`src/lib/index-tiers.ts`) now needs three stores listing a product in a market, one in stock (`MIN_INDEX_STORES`; was
two). Below that the page is noindex, follow, out of the sitemap and out of other pages' hreflang; a noindex page now
advertises no hreflang itself. Indexable product pages 14,477 → 12,971 on today's data (NZ 1,358 → 739). Hubs count
indexable products, so a hub's tier follows. Every page stays live; URLs unchanged. Recheck Search Console ~25 Nov.
## 2026-11-07 — The low-traction cull: a product needs two in-stock stores in one region

Owner, 2026-11-07: apply Compare Empire's focus cull to every site. On 2026-11-07, 1,464 of 6,701 products were in stock at no
store and 1,578 at one store only; Search Console (56 days) put 22 product pages over a click or 10 impressions. `lib/focus.ts`
(read by `lib/data.ts`, so every page, list, search index and the sitemap follow it) keeps a product with search demand
(`data/focus/demand.json`, refreshed daily from the `demand` branch by `scripts/focus-demand.ts`), on pre-order, newly arrived
and in stock somewhere, or in stock at two or more stores in one region. ≈6,700 → 4,000 products. Nothing is deleted from the
data files; a culled product's URL 301s to its type page and comes back by itself when it qualifies.

## 2026-11-07 — The ops monitor checks the live site again

`scripts/ops-monitor.ts` checked the live site only when the repository variable `SITE_URL` was set, and it never was,
so "Live site" said "unknown" on every run: the monitor would not have noticed the site going down. Found in the
all-keys check. It now falls back to the site's canonical origin (`SITE_URL` in `src/lib/site.ts`).

## Black Friday guide (2026-11-07)

Owner: get the Black Friday pages indexed and ranking. The sale pages were already in the sitemap and the daily IndexNow
run (every sitemap URL). Added the region guide `warhammer-black-friday-2026`: the dates, each store's typical saving under RRP
today (`storeSavings`, top ten), the cheapest Combat Patrols, Spearheads and starter sets in stock at two or more stores,
and five checks. The sale pages link it. Its point is that independents already sell under RRP, so a code is a deal only
when it beats the cheapest store's ordinary price. It makes no claim about what stores will do on the day.

## 2026-11-08 — One Our sites page instead of footer cross-links

From the owner's Search Console audit of DexCompare: its only links from other sites were ~9,000 site-wide footer
links from our own sites, all to its home page, with the brand or a keyword as the anchor. They pass no authority,
and a network of same-owner sites linking each other from every page is the pattern Google's link-spam policy warns
about. CamCompare indexes well with more of them, so they are not what holds a site back, but they buy nothing.
DexCompare's footer went first (CompareEmpire #153); every other site now does the same: the footer links one
internal page, `/our-sites`, and that page links each other family site once, by its plain name, from
`FAMILY_SITES` (`lib/family-network.ts`, unchanged; `footerSisters` stays for the shared test). Every other footer
link, page URL and title is unchanged. Cross-traffic still comes from the price blocks on the deals and pre-order pages.

## 2026-11-08 — New Zealand product and guide pages noindex

Ported from DexCompare (CompareEmpire #153), after the owner's Search Console audit there: a new site with no outside
links offering a near-identical copy of every product and guide in every region gets cautious treatment.
`INDEXED_DETAIL_REGIONS` (`lib/index-tiers.ts`) is uk, au, ca, us. New Zealand keeps every page for visitors, but its
product and guide pages are `noindex`, out of its sitemap part and out of every hreflang set (739 NZ product pages and
every NZ guide copy, on the day); its home, game, faction, type, store and sale hubs stay. The 3-store product rule
(`MIN_INDEX_STORES`) is unchanged. Add New Zealand back once the core is indexed (recheck ~2026-11-25).

## 2026-11-08 — Christmas is one quiet line, not a costume

Owner: "some of the christmas themes on our websites are a bit too much - the theme must match the domain". The
2026-11-01 Christmas look (falling snow, a strand of lights, trees, presents, candy canes, stockings, a Santa hat on the
logo, candy-cane stripes and seasonal palette swaps) is gone, with its art in `public/xmas/`. The season keeps at most ONE
touch, drawn in the site's own colours: the home pages' gifts line (`ChristmasBanner`, now a plain `.xmas-pill` instead of a winter-night card), and the brand keeps its own red instead of turning holly red. It still starts and ends by itself (`lib/season.ts`, 1 November to
Boxing Day), and the tests pin that nothing else comes back. Black Friday and Cyber Monday (strip, pages, nav) are
unchanged. The same rule went to every sister site: the site's own identity first.

## 2026-11-08 — Full-width shell and a featured-product hero

Owner, 2026-11-08: KaeYoung and ScentCompare's hero ("feature some products on the hero … uses the full screen") on the Dex / MTG
engine family (DexCompare #154, MTG Compare #104, YGO Compare #125, Gundam Compare #118), ported by hand:

- From 1280px the shell runs from the eBay rail's edge to the right rail's (`.max-w-shell` margins of 136px, not a max-width:
  `100vw` counts a desktop scrollbar), the sidebar flush against the left rail; `.page` 1440px.
- The hero's six-photo wall is now two big product cards (`HeroCards` in `components/HomeVisuals.tsx`: photo, saving on RRP,
  faction or type, cheapest in-stock price, in-stock store count), the first two of `heroPicks` (`n = 2`, so the deals grid below
  keeps the rest). Region home and landing alike (the landing's per-region blocks unchanged). Nothing in the cards is a heading;
  URLs, titles and metadata unchanged. Seasonal decor unchanged.

## 2026-11-08 — The alert form asks, unticked, for a weekly price drops email

Owner, on the 2026-11-08 competitor scan: "implement all of this" (gap #5, a weekly email of the biggest price drops).
The shared `PriceAlertForm.tsx` (byte-identical on every sister site) gains one UNTICKED box, "Also email me this site's
biggest price drops once a week", sent as `weekly` beside the alert. RiftCompare's alert service does the rest
(TCGEmpire DECISIONS.md, "A weekly biggest-drops email for the sister sites"): it rides the same double opt-in, builds
one edition a week from this site's own `/alert-feed.json`, links only to this site's pages (no eBay or Amazon), and
every email has a one-click stop. This site still stores no address and holds no mail key, and nothing new pops up.

## 2026-11-08 — Store badges, free price data and My collection (competitor scan)

The owner approved the competitor scan's ideas (Collectr and PriceCharting keep people coming back with "what is my
collection worth"; Scryfall grew on free data credited with a link; price sites earn links from the stores they list).
- **Store badge.** `/list-your-store` ends with "Already listed? Add our badge": the site's plain-HTML "prices compared on"
  badge (an ordinary link: no iframe, script, image or tracking) and its code to copy. `ListYourStore.tsx` takes it as the
  optional `badge` prop and stays the same file in every site. Stores see it when they come to us; nobody is emailed about it
  (cold outreach stays stopped).
- **Per-store badge.** A store's own page ends with "Add this badge to <store>'s site" (`components/StoreBadgeBox.tsx`): the
  same badge, pointing at that store's page here (`storeBadge(…, path)`), so a store that adds it links to its own listing.

## 2026-11-08 — "Is this a good price?": paste a store link

Owner, 2026-11-08 (the competitor scan's gap #7, "implement all of this"), ported from MTG Compare (mtgcompare #106): a visitor
pastes a store's product link at `/is-this-a-good-price` (`components/LinkChecker.tsx`, `lib/link-check.ts`)
and sees whether it is a good price.

- The browser asks `/api/check/<host>` for that store's listings: our own stored rows, only for a store in `src/data/stores.json`
  (anything else is a 404), force-dynamic and kept by the CDN for a day, never ISR. It never fetches the pasted
  page. Each listed product comes with its cheapest and median in-stock store price in that region (eBay, Amazon and Wayland never count).
- A link is keyed by host and path (`linkPath`: a Shopify product is `/products/<handle>` from any collection or market prefix); two
  products under one path need the `?variant=` to tell them apart, or there is no answer (a wrong product is worse than none).
- Verdict (`priceVerdict`): within 1% of the cheapest in stock is the best price; under the median fair; within 3% of it typical;
  above it "you can pay less", with the saving. A listing that was out of stock says so instead. eBay, Amazon, marketplaces, stores
  we don't read and unmatched pages fall back to a search from the link's words, and the visitor gets a search of their region with those words.
- Pasting a link into the header search opens the checker (`#link=` in the fragment, so the CDN keeps one copy of the page).

## 2026-11-09 — Navigation audit (Bill): Games, Armies and Products in the header; no dead-end menu links; hubs link onward

Bill: a collector deep in one space must reach it fast. A Games Workshop buyer looks by game system, then army, then kind of kit.

- The header's one "Browse" dropdown became three: **Games**, **Armies**, **Products** (real links in the server HTML, opening on hover
  and focus), then Deals and New releases; Stores and Forum from xl (the sidebar and footer carry them below). Never more than seven
  items below xl, the Black Friday / Cyber Monday page included. Each dropdown's label goes to its first hub.
- Menus (header, sidebar, phone sheet) link only a game, army or kind of kit that holds a product in that market (`lib/nav-live.ts`,
  computed from the summaries already loaded). A region-less page (home, About) uses every market together. `navGroups(region)` with no
  filter is still the whole list.
- Hub pages say where to go next (`HubPage` `more`): a game lists its kinds of kit and the other games, an army its game and the
  other armies of that game, a kind of kit its games and the other kinds. The BreadcrumbList, titles, canonicals and h1 are unchanged.
- Not done: an "all armies" index page (the sidebar holds the ten popular ones), and the footer's one link to /our-sites (the
  owner's 2026-11-08 call) is untouched.

## 2026-11-09: one mega-menu component for the header dropdowns (owner)

- Bill: navigation like the best modern sites, one shared pattern across the Dex / MTG engine family. `components/NavMenu.tsx` (the same
  file in DexCompare, MTG, Gundam, Wargame, YGO and Bandai; keep them identical) wraps every header dropdown: the panel is always in the
  server's HTML as plain links (closed it is only `invisible`, so crawlers read it and keyboards skip it), it opens on hover with intent
  (90 ms in, 200 ms grace out), a chevron button toggles it for touch and click, focus into the item opens it, ArrowDown/Up/Home/End move
  through the links, Escape closes and returns focus, focus leaving or a press outside closes it, one menu open at a time, a navigation
  closes it (`aria-expanded`, `aria-controls`, `aria-haspopup`). The label stays a real link.
- Header is now Games, Armies, Products, Deals, Guides, Stores (sale page first in season): Deals (today's deals, new releases and
  pre-orders, Black Friday / Cyber Monday) and Guides (how to start, store savings, price outlook, forum, creators, about, add a store)
  are new dropdowns, split from the "Deals & more" group; the "New releases" and "Forum" items moved into them. The region switcher
  already switches in place.
- No URL, title, canonical, h1 or JSON-LD changed; no read or page added; the phone menu and the sidebar are unchanged.
- Not done: removing the side panel (the menus do not yet cover its deep groups, and it carries the current-section state for the
  deep levels; revisit once the menus have been in use), a phone bottom sheet (the `<dialog>` menu stays), and the side rails and
  footer links, which are the owner's own decisions. Deals is a hover menu: nothing is added to the deploy cadence.

## 2026-11-10: Christmas: the banner opens the gift guide, which lists battleforces (site review WGC-1)

The three Black Friday pages won 26 of the site's 64 Google clicks (positions 4.6 to 9.3). They already refresh every
day: each is drawn from the day's prices, the daily data commit is the release, and the CDN holds a page one day. Nothing
to change there through 1 December.

A separate "Christmas battleforce" page was not built: `/<region>/type/army-sets` already lists every battleforce and army
set at the cheapest store price, and this year's Christmas boxes cannot be told from earlier ones in our data until stores
list them (`firstSeen` restarted on 5 November). Instead the Christmas banner on the home pages opens the gift guide (it
pointed at the deals list), and the gift guide's "big present" section shows eight battleforces and army sets in stock at
two or more stores (four before), cheapest first, with a link to the full army sets page. When Games Workshop's Christmas
battleforces appear in stores they show there the same day. No URL, title or metadata changed.

## 2026-11-10: A lean sitemap, 450 products per region (SEO indexing plan, SEO-5)

- The sitemap listed 12,625 URLs, 12,015 of them product pages across four regions. Google held 7,540 pages and had 7,197
  queued ("discovered, currently not indexed"), for 44 clicks a week from 855 pages with impressions.
- `SITEMAP_PRODUCTS = 450` (`lib/index-tiers.ts`, as KaeYoung and Figure name theirs; the card said 500, but with about 130
  hub URLs a region the whole sitemap came to 2,610, so 450 keeps it under 2,500: now 2,410). `sitemapProducts` lists, per
  region, every product with search demand first (`data/focus/demand.json`: a click or 10+ impressions), then the rest by
  stores with it in stock, then id. Every hub (game, faction, type, store, guides) stays.
- A product left out is still live and indexable under the three-store rule (`productIndexable`); it is just not announced.
  IndexNow sends the sitemap's URLs, so its batch shrank with it. No URL, title, canonical or noindex rule changed.
- Pinned in `tests/seo.test.ts` (the cap, the demand-first order, the total under 2,500). Widen the cap one step when the
  recheck (~25 Nov) shows the queued pages being indexed.

## 2026-11-10: Product page weight cut, every store row kept (site review X1, ported from DexCompare)

Measured on a local production build with today's data: /uk/p/tau-empire-commander (46 stores) went from 590 KB (305 KB payload) to 363 KB (214 KB payload); / 737 KB to 552 KB of HTML. The title, meta tags, canonical,
hreflang, JSON-LD, headings and every link are byte-identical (compared). The same change as DexCompare's entry of the same day:

- Price-table rows past `FULL_ROWS` (20, `PriceList.tsx`) in the server's price order are lean (`PriceList.tsx` LeanRow, here; the lean row keeps the "Paid link" label and a store's code):
  store, stock pill, price, button (no thumbs, cart or listing title). Every row stays in the server HTML, folded as before.
- Row cells, `StockPill` and `ProductCard` use short `@apply` classes in `globals.css` (`.or-*`, `.sp-*`, `.pc-*`); `StoreVote`
  reads `components/store-vote.css` (imported by the root layout so node tests can load the component).
- `Flag` is an `<img>` of `public/flags/<code>.svg`, written by `scripts/write-flags.tsx`, not ~2 KB of inline SVG per flag.

## 2026-11-10: The nearest paid price under the cheapest store (best-price card and phone buy bar)

The zero-earnings diagnosis (10 Nov) found 214 buy clicks in 30 days, 57 of them to a link that can earn. RiftCompare's
paid-alternative rule (owner 2026-10-27) is ported (`paidAlternativeFor` in `lib/price-rows.ts`, the one file that reads
Amazon prices): when the cheapest in-stock store is not a paid link, a line names the cheapest paid row of the same list
within 20% of its item price, "or £29.71 delivered on eBay" with the Ad pill. eBay counts in the phone buy bar (product
`product-sticky-alt`), which had no eBay button; on the best-price card (`product-best-alt`) eBay already has its own
button, so only Amazon's own listing (hidden in the browser after 24 hours) and stores on Awin count there. A row in
another currency (NZ reads eBay and Amazon Australia) is never compared. It is the row's real price, never "Cheapest",
never a reorder. On the day's data the phone bar shows it on 4,615 of 17,106 product pages; the card on none until an
Amazon price or an Awin store qualifies.

## 2026-11-12: The home page features the dearer kits (owner)

A bigger ticket pays a bigger commission, so each region's home page (hero picks, "Biggest savings today", new releases and
pre-orders, "Stocked by the most stores" and the top-kits eBay strip, which reads the same lists) now keeps to products whose
cheapest in-stock price is at or above the market's MEDIAN (`homeFloor` / `dearer` in `lib/home.ts`; own currency, never
converted; on 2026-11-12 data about US$40, CA$48, A$59, £23, NZ$80). A shelf with too few qualifying products falls back to
the old list. Cheaper kits stay listed, searchable and on /deals, /new-releases and every hub; URLs, titles, metadata, the
alert feed and the price order inside a product's table are unchanged, and nothing ranks by commission.

## 2026-11-12: A tasteful Christmas layer, more festive than the 8 November pill (owner)

On 2026-11-08 the owner had the first Christmas look stripped ("a bit too much: the theme must match the domain"); on
2026-11-12 he asked for it to be more festive again. The answer is accents, not a costume: the same shape on every Compare site,
in this site's own colours. Inside the existing window (`lib/season.ts`, 1 November to 26 December by the visitor's date,
`?season=christmas|off`), `ChristmasBanner` is now a one-line gift-guide card on the home page (inline SVG gift in
`currentColor`, "Christmas gift guide", a short subline from 640px, a pine "Gifts" badge, a cranberry 3px left border; a link
to the existing `/<region>/guides/warhammer-gift-guide`, not a heading). `globals.css` adds a 3px two-tone cranberry-then-pine
hairline at the very top of the page (a hard-stop gradient on `html::before`, absolutely positioned, so no layout shift) with
light and dark colour tokens (`--xmas-red`, `--xmas-green`), and the gifts pill and the Black Friday strip take the same tokens
for their border only. No new element, request, script, image or font. Still gone, and pinned in `tests/season.test.ts`: snow,
lights, Santa hats, candy stripes, palette swaps, sparkles, keyframes and canvas. ONE off switch: `CHRISTMAS_FESTIVE_LAYER` in
`lib/season.ts` gates the banner markup (false renders the old pill) and the `data-festive` attribute every rule keys on; set it
false after New Year, or let the window end on 26 December. No URL, title, meta, h1 or h2 changes; no `revalidate` touched.


## 2026-11-12: the festive layer is released urgently (owner)

The owner said to deploy the festive layer urgently once every site had it, so this merge carries `[deploy] [urgent]` in its subject: one production build now, instead of waiting for the next release. No other change.


## 2026-11-12: a calmer price table (owner)

The owner opened DexCompare and its quick view and said there was too much going on: too many colours, a colour per row. DexCompare's
rule now applies here too: the accent is for the one thing to press, green is for money (the best price), everything else is neutral.
This replaces the coloured outlines of 2026-11-06 and 2026-11-07.

The pinned eBay and Amazon rows lose their green and amber outlines (`PIN_OUTLINE`, `.or-ebay` and `.or-amz` are gone); the cheapest store row trades its sky-blue outline for a soft ground and a green edge (`.or-hl`). `.btn-ad` is filled with the ink colour instead of eBay blue, and the Amazon row uses it too, so the paid rows stay as easy to press without adding colours.

Order, labels, links, tags, URLs, titles, metadata and headings are unchanged; what we earn still never decides order. Measure outbound
clicks per placement on 19 November against the week before: if the pinned eBay row's clicks fall, strengthen its button before
bringing any outline back.

## 2026-11-13: urgent release

Owner asked for every site to be released now: the unpriced-Amazon fix, Fetch as an ordinary store row and the blue TCGplayer button had been merged without a deploy marker. One build, via this commit's subject.

## 2026-11-13: the side rails are off; the ads are the strips inside the page

Owner: visitors looked down, the side banners "don't look as good" and spoil the site's look, so the eBay and TCGplayer (or Amazon) rails come off every site and the page column gets the side space back. The ads that stay are the horizontal strips inside the page and, on small screens, the phone dock (after a scroll, never on a product page). The rail code stays behind one constant (`SIDE_RAILS = false` in the rail component, or `SITE.sideRails` on MotorCompare): nothing is rendered or fetched while it is false, and the CSS that narrowed the column for them is gone. Measured before the change (Vercel Web Analytics, unique visitors, Oct 30 to Nov 5 against Nov 6 to Nov 12, the rails having shipped Nov 6): DexCompare 4,200 to 4,972 with bounce 57% to 43%; RiftCompare 3,399 to 3,179 (its fall was Oct 29, a week before the rails); OP Compare 1,123 to 1,016. The measure to watch next is clicks per placement for the strips, not visitors. Never re-add rails, a floating banner or a gutter ad without the owner.

## 2026-11-13: one native horizontal ad block inside the page, in place of the side rails, the strips and the boxes

Owner: with the side rails off, replace them with ONE bigger, subtler horizontal ad that sits in the page content and looks like the
site: its own card, border and surface tokens, a small muted "Ad" pill, no loud colours, nothing floating, no side space.
`components/InlineAds.tsx` (picked by `lib/inline-ads.ts`, filled by `lib/inline-tiles.ts`) is that block: a full-column-width card of
up to six larger tiles (172px, a 154px photo, two title lines, the delivered price and "eBay · delivered" or "eBay · deal"), popular
kits and today's deals taking turns, scrolling sideways on a narrow column (`.scroller`). eBay only: Games Workshop has no TCGplayer
and Amazon and Wayland have no stored prices. Links are rel sponsored under `inline-ebay`, `inline-ebay-deals` and `inline-ebay-all`
(EPN customid `wgc-<region>-inline-ebay…`), so the report counts it apart from the retired `side-ebay*`, `ebay-strip-*`, `home-ebay`,
`category-ebay`, `landing-ebay`, `guide-ebay` and `new-releases` placements.

Browser-only like the rails were: the server sends an empty box of the block's exact height (`INLINE_H`) and the tiles draw after
hydration, only when three exist: no SEO change, CLS 0. ONE per page, mounted by the two layouts (`[region]/layout.tsx`, and
`(site)/layout.tsx` in the visitor's region for the home and About pages) below the page's content and above the footer, so it is
never beside a buy button, above a price or in the quick view; the home page's block is therefore at the foot of the page rather than
between sections (a per-page slot would have meant a second block on the others). Every `EbayStrip` and `EbayBox` (home, hubs,
deals, product, new releases, guides, the footer strip) and the rail code are deleted; the pinned eBay rows of the price tables and
search are not strips and stay. The phone dock stays (`DockAds.tsx`) and yields to the block. `tests/inline-ads.test.ts` and
`tests/nav.test.ts` pin it. Measure clicks per `inline-*` placement against the old strips on 20 November.

## 2026-11-14: The price rows' cart button says "Add to cart"

The owner, opening the price rows: "there needs to be an add to cart button ... right now, it just sends it to the site". The
cart button was already on every store row, but as a bare grey cart icon on a computer (lost on the tinted best-price row) and
as small coloured text on a phone, so it read as decoration. `CartAddButton` now carries its words by default ("Add to cart",
"In cart" once added; "Add" beside the icon below 640px where a row has no room), with a firmer neutral border, and the phone's
text button (`inline`) is drawn as a bordered button (`cart.css`). Neutral, never a new colour: the buy button stays the one
filled action and the calm three-colour rule holds. Nothing else moved: which rows can be added (open store rows, eBay and
Amazon with a live price; never a marketplace or a search row), the line's buy link and its affiliate tag, the row order, the
buy button and every placement are unchanged. A caller can still ask for the bare icon (`label={false}`).

### 2026-11-14 — On a phone, a price row's two buttons get their own line

With "Add to cart" beside the store's button, a phone row's second column took the store's name down to one letter ("T  BEST
PRICE" on the cheapest row). Below 640px a full row is now name and stock, price, host, then the cart button and the store's
button side by side at full width (`globals.css`, after `.or-act`). The name keeps the whole row and the cart button says "Add to
cart" in full. Lean rows, the order of rows and every paid row's wording are unchanged.

## 2026-11-14: every inner page brought up to the home page's design (owner: "make all the other pages more aesthetic as well")

The home page's language is now the spec for the rest of the site: one page header (`components/PageHead.tsx`: the trail, the h1
in the home page's voice, one line of lead, then any key facts or toolbar), the home page's section title (`.sec-title`, now also
used by `Section`), its cards and chips, and one article style (`.art-*` in `globals.css`, applied to plain HTML by `.prose-wg`:
a ~68-character measure, one heading scale, styled lists, `.data-table` for numbers, which scrolls in its own box on a phone).

- Product pages: on a phone the photo is a 216px plate instead of a full-width square, and the game, army, kind of kit and box code
  are one quiet dotted line under the h1 (they were chips above it), so the name, photo, stock and best price fit the first screen.
  The price alert and "Report a wrong price" are two matching buttons (`.tool-btn`; `triggerClassName` / `summaryClassName` props,
  off by default, so the forms are unchanged elsewhere).
- Game, army and kind-of-kit pages: the armies, kinds of kit and other games are one sideways row each on a phone, wrapped from
  1024px (`.chip-row`), so the first products sit about one screen down instead of three. Every chip is still a link in the server HTML.
- Deals, new releases, Black Friday, Cyber Monday and the other sale pages: product names wrap to two lines instead of being cut off,
  prices are the display face and tabular, the secondary line reads in `muted` instead of `faint`.
- Guides index and guides: the shared header with a visible trail (drawn without a second BreadcrumbList: `Breadcrumbs ld={false}`),
  article typography, tables in `.data-table`, and "Other guides" as cards instead of a run-on line of links.
- Stores and a store: the shared header, roomier rows with the count in tabular figures; a store that is the cheapest for nothing
  today now says so with two ways on, instead of an empty heading.
- Search: the box is full width with an icon, the filters a two-column grid on a phone with 44px targets; a search with no results
  says so and offers sold-out matches, clearing the filters and six of the region's own lists; the results area keeps its height
  while the index loads (layout shift 0.376 to 0 on a phone).
- About, legal, contact, price report and the 404: the same h1 and prose; the footer's two-line links get breathing room.
- Home (polish only): the Deals and New releases chips are neutral like the others (they were brand pink and green), per the
  three-colour rule.

Checked against main with scripts off on 18 URLs: identical title, meta description, canonical, hreflang, robots, Open Graph,
JSON-LD and h1; no h2 lost; the same set of internal links; no indexed words lost; and every outbound link (eBay, Amazon, stores,
the sticky bar, the ad block) in the same order with the same words and href. No paid link, ad block, placement name, URL, metadata
or `revalidate` changed, so the 19 November clicks-per-placement recheck is unaffected.

## 2026-11-14: review of the inner-page design pass, and what it left unfinished

An independent check of #111 against the build before it (`7d5a4a7`), on 34 URLs with scripts off and 17 page types at 390 and
1440px in both themes. Server HTML: identical title, meta description, canonical, hreflang, robots, Open Graph, JSON-LD and h1 on
all 34; no h2, internal link or indexed word lost; every outbound link the same words, href, rel and order (53 on a many-store UK
product page, 119 on a US one, 18 sold out). In the browser: no sideways scroll, no layout shift, no console or hydration error,
no new text under 4.5:1 and a visible focus ring everywhere it was tabbed. robots.txt, the sitemaps (576 UK URLs; a sample of
40 all 200, indexable and self-canonical) and the 404s were already right.

What it got wrong or left half done, now fixed:

- Guides: "Other guides" was still one run-on line ("…the prices to beatThe cheapest way…"), though the pass said it had become
  cards. It is now a labelled list of title-only cards in the guides index's style (a `<nav>`, same links, same words).
- Guides index: the "Read the guide →" line added to every card is gone; the whole card is already the link. Quieter.
- Search with no results: the new suggestions sit under the eBay box as plain text and chips, not a second framed card, so a
  dead end shows one box, not two. The eBay box keeps its place, words and button.
- Price report: the region names no longer break onto two lines in the table.
- Reduced motion: the new guide cards' hover lift, and the product cards' lift and photo zoom the site already had, are still for a
  visitor who asks for less motion (`globals.css`, the reduced-motion block after `.hc-card`).

No paid link, ad block, placement name, URL, metadata or `revalidate` changed, so the 19 November clicks-per-placement recheck is
unaffected.

## 2026-11-17: Quick view always shows the store's name; "Add to cart" is smaller (owner: "you can't even see the store name"; "add to cart seems too big")

From sm up the price row's badges wrap under the name instead of squeezing it (`.or-top` wraps, `.or-name` keeps 4.5rem), and the eBay row uses the same classes (it had its own copy, which let "eBay" and "TCGplayer" shrink to nothing beside the Ad / Best price / Marketplace badges). The cart button is 36px tall at 12px text with a thinner border (`.ce-cart-add.has-label`). Layout and sizing only: no wording, paid-row order or A/B arm changed.

## 2026-11-17: URL freeze, and two sides of the network, one footer link

Owner, from the Grok growth report (items 5 and 9): stop the sitewide cross-links between the sites, and freeze URLs.
The network now has two sides (`TCG_SIDE`, `sameSide`, `isTcgSide` in `src/lib/family-network.ts`, the same file in every repo): the
card-game and wargame sites on one, perfume, K-beauty, car parts, cameras, figures, sports cards and tech on the other. `clusterSisters`
and `footerSisters` return same-side sites only, so deal and pre-order tiles, the data jobs' copied feeds and the `/our-sites` (or
`/network`) list never cross. The footer keeps its single link to `/our-sites`; the "Every Compare Empire site" link to
compareempire.com is gone from the card sites. SportsCardCompare is on the other side from the card sites (its search results no
longer offer their searches). Where this repo had a repeated block of sister links (a blog "Also from us" aside, "Compare other TCGs"
on every card page, non-card sisters in `SITE.sisterSites`) it is removed. A contextual link from a guide to another game stays.
DexCompare's links read dexcompare.io (the old host is still accepted in a feed until Dex republishes). Not changed: price alerts,
`alert-feed.json`, the family feeds and the sister data reads: they are data, not links. Also a "URL freeze" rule in CLAUDE.md:
no mass path change without a redirect map, agents never flip hosts, no pop-unders or surprise navigation (this repo had none).

## 2026-11-17: Guide Article markup carries datePublished, dateModified and an author

The five guides' `Article` JSON-LD had a headline and publisher but no dates or author, which Google's Article and Top stories
guidance asks for. `GuideInfo.published` is the day each guide first shipped (8 November, from git); `dateModified` is the price
data the guide is written around (`data/meta.json` `updatedAt`), never "now". No visible text, URL, title, canonical, paid link or
`revalidate` changed.

## 2026-11-17: Fiverr first-time-shopper review of DexCompare, applied here (owner)

The owner bought a professional first-time-shopper QA review of DexCompare and asked for every finding that generalises to reach every site.
Applied here (the full reasoning is in DexCompare's DECISIONS.md, same date):

- **Cart hand-off:** the cart drawer opens with "You pay each store on its own site. We never take payment." (normal-size text, first thing in the
  drawer); "Total before postage" became "Estimated total (before postage)"; the add button's tooltip says you pay at the store. The label stays
  "Add to cart" (owner, 2026-11-14: a literal "Add to cart" on every row).
- **The quick view sets the tab title and description while it is open** and restores them on close (the tab used to keep the list's title).

## 2026-11-18: cart checkout opens every store or none (owner)

Checkout (`openAll`, `src/lib/cart-checkout.ts`) opens one blank tab per store inside the click, and only when every one opens does it send each to its store's own tagged link. If the browser refuses any, it closes the ones that opened, visits nothing, and the drawer shows the allow-pop-ups steps and a "Try again" button. Before, the first store opened and the rest were refused, which left the visitor with one tab. Chrome 157 on dexcompare.io and on url-opener.com (the owner's model, which does the same close-and-ask) both give one tab until pop-ups are allowed for the site; with them allowed, all open. No browser API grants that permission from a click, so the steps stay.

## 2026-11-18: Home pages rank items by demand (owner: "the most popular items should be on the homepage in that order")

The owner wants every site's home page to lead with the items most likely to earn a click, revenue and a purchase. Each home list
(shelf, grid, picks, deals, pre-orders, popular cards) is now ordered by `src/lib/home-rank.ts`, the same pure file in every repo:

- **Demand**, real numbers only: each item's product page views and buy clicks, last 28 days plus the last 7 again (recent counts
  twice), from Vercel Web Analytics through RiftCompare's public `/api/demand/<site>` (`src/lib/analytics/item-demand.ts` there; top
  100 product pages a window, `buy_product` events by product where a site sends them). A buy click weighs 20 views. Log scale, so
  one runaway item cannot take the list.
- **Value**, from the item's own facts: in stock and at how many stores, a paid row with a price, the price (commission is a share of
  it, on a soft curve), a release in the last 30/90 days or an open pre-order, a price under its usual.
- `score = value × (1 + log(1 + views + 20 × clicks))`.
- **Safe fallback:** under 30 views and clicks across a list, demand is ignored and value alone decides; equal scores keep the list's
  old order. `NEXT_PUBLIC_HOME_RANK=off` (Vercel variable) turns it off without a code change.
- **No feedback loop:** the 4th slot, and every 8th after, goes to the best-valued item with no demand yet, so a new item is seen
  before it can be clicked; the 7-day weight lets a leader fall when it stops being clicked.
- **Data path, no database:** the daily data job runs `scripts/pull-demand.sh <site> <file>`, which commits the demand file to
  `main` with no deploy marker (it rides the release). That file's git history is the log of what the ranking saw each day.
- Heroes stay words, search and ways in (owner, 2026-11-13): the ranking orders the lists, it adds no product to a hero.
- Measure: buy clicks per visitor sitewide and on home pages, the week before (11-18 Nov) against the two weeks after the release;
  a demand file under 30 views for a list means that list ran on the fallback and is read apart.

Here: the home page lists (featured shelf, packs, pre-order rows, the newest set's row, deals) are ranked; `data/demand.json` is written into the daily data commit by `refresh-prices.yml`.

## 2026-11-18: Phone bottom nav, opt-in first (owner)

The owner tried TCG Prices' bottom nav on his phone ("looks good … a bit of lag") and asked for it on every site, smoother.
This is that bar (`src/components/BottomNav.tsx`, the same file on every site that has it; this site's tabs and switch in
`src/lib/bottom-nav.ts`): Home (the region's home), Search (the region's search page), Deals, Cart, Menu. Below 768px only, browser only (nothing in the server HTML, so SEO, the first paint and CLS are
untouched). It sits flush at `bottom: 0` and moves on `transform` alone; it never measures the address bar (the cause of
RiftCompare's deleted bar, 2026-09-18). The scroll handler reads `scrollY` and writes two attributes, nothing else: no layout
reads, no React re-render, no backdrop blur (each repaints every scroll frame on a phone). It hides on scroll down, returns on the
first 4px upward flick, and stays away while zoomed, typing, over a dialog, the menu or the open cart, over a buy bar, and over
any Add to cart button in its strip. The phone ad dock yields while it shows (`html[data-bottomnav]`): one bar at a time.
The menu tab clicks the element marked `data-bn-menu`. `BOTTOM_NAV` is the switch: "optin" (only `?bn=1`, kept in
localStorage) until this site passes the phone tests, then "on"; "off" is the rollback. `?bn=0` always opts a visitor out.
`tests/bottom-nav.test.ts` pins all of it.

## 2026-11-18: Phone bottom nav on for everyone (owner)

The opt-in build passed the phone tests (iPhone SE, Pixel 7, Z Fold cover: flush to the bottom, hides on scroll down, returns on
scroll up, hidden while typing, zoomed, over the cart or menu, never over Add to cart, CLS 0, no slower scrolling) and was checked
live with `?bn=1`, so `BOTTOM_NAV` is "on" (the owner asked for the bar on every site). `?bn=0` still opts a visitor out, and "off"
is the rollback. It ships with the next daily release, not its own build.

## 2026-11-18: Feedback asks: "Was this page useful?" in the footer, a /feedback page, counted by the daily triage (owner)

The owner: "We need more feedback so can we find a way to get more". One RiftCompare visitor's note (sort the movers by %
gain or loss) became a feature the same day, but across the network three weeks brought about 58 star ratings and fewer than
ten written notes. Rift's own record also holds "too many popups asking for my opinion", so every ask here is inline.

- `components/FeedbackAsk.tsx` (the same file on every site): one line at the top of the footer, "Was this page useful?
  Yes / No". The tap is sent at once (a vote alone counts); only then does an optional "What would make it better?" box
  open. Never a pop-up, nothing fixed or floating, hidden for the rest of the visit on a page already answered, and in no
  quick view (the Dex / MTG quick-view A/B, 20 Nov to 3 Dec, is untouched).
- `/feedback`: the full form (an idea, something wrong, something missing) and "You asked, we built it", the changes
  visitors' notes have led to; add a line there when a note leads to a change. noindex, linked from the footer and the menu.
- Both post to `/api/report` as kind `feedback` (`lib/reports-github.ts`). A note is an inbox file like any report; a bare
  vote is `votes/<site>/<day>/<time>-up|down-<rand>.json`, counted from its file name by RiftCompare's daily *Reports
  triage*, which now prints a 7-day feedback table per site and flags every note for a look. No email address is asked
  for or kept: the thanks shows the site's inbox for anyone who wants a reply.
## 2026-11-18: the eBay row may be "Cheapest" (owner)

The owner withdrew "eBay is never the cheapest". `priceRows` (`lib/price-rows.ts`) marks the eBay row `cheapest` when its DELIVERED price is
strictly under the cheapest in-stock store's price, in the store's own currency, and not more than 25% under it (`EBAY_MAX_UNDER_STORES`: a wrong
product, not a deal); the import takes new Buy It Now listings only. The store row then loses the badge (one badge), and the order is unchanged.
Amazon never takes it (its price is licensed for 24 hours). The headline, feed and metadata keep the cheapest store. `tests/ebay-cheapest.test.ts`.

## 2026-11-18: Amazon's button is amber, and the quick view's "See full page" says what is on it (owner)

Owner: the Amazon row's button must be visibly its own colour. `.btn-amazon` (`globals.css`) is now amber `#ffa41c` (hover
`#fa8900`, 1px `#e08a00` border) with dark ink `#111` in both themes, and the product list's Amazon row (priced "View deal" and
the unpriced "Check Amazon") wears it instead of the ink `.btn-ad`; the sold-out Amazon link already used the class. This reverses
the 2026-11-02 no-Amazon-orange line for the button only. Rel, tracking, "Ad" label, row order and prices are unchanged. The quick
view's pinned bottom button (always visible, 44px, full width) now reads "See full page: price history and details" instead of
"See all details". `tests/amazon-button.test.ts`.

## 2026-11-18: Share for a deal (owner)

Owner: sharing should be easy and rewarded, on every site ("it's all free, but we'll give you something else to look at if you
share"). `ShareThanks.tsx`: half of browsers (`share_arm` in localStorage) see "Share · get a deal"; after a share completes a
small card under the button (the visitor's own tap, ✕ to close) points to the region's `/deals`. Nothing is gated; the other half
is the control. `share { medium, arm }`, and `share_unlock` joins the events `lib/track.ts` lets through.
## 2026-11-18: The cart A/B: half of the visitors see no cart

Owner, 2026-11-18: "I never intended the cart to be like a very big feature … we cannot sustain click leaks." On OP Compare the
share of visitors who clicked a buy link fell from 20-31% (1-13 Nov) to 11-12% on 14-15 Nov, the day a labelled "Add to cart" went
on every price row, with visitors flat (Vercel); OP Compare and Compare Empire have the cart switched off. Here it is a test:
`cartArm()` in `lib/cart-list.ts` puts each visitor in localStorage `cart-arm` "on" or "off" (50/50; storage that fails is "off").
The "off" arm sees no Add to cart button, and no header or bottom-nav cart unless its cart already holds lines. Every `buy_click`
carries `cart_arm`. Verdict 2 Dec: buy clickers and paid buy clicks per arm (the arms are equal halves of visitors). Keep the cart
only if the "on" arm is not lower; otherwise `cartArm()` returns "off" for everyone. Not on Dex or MTG Compare (their quick-view
A/B runs to 3 Dec).

## 2026-11-18: the amber of the Amazon button is not Amazon's own orange

The first cut used #FFA41C, which is Amazon's brand orange. Amazon's Associates agreement bars styling that could pass for Amazon, so the button is now a distinct, calmer amber (#F5A524, hover #DC8A0B, border #B7791F, dark text #111): still clearly different from the site's normal buy button, not Amazon's colour.

## Deals page: share button and its own link preview (owner, 2026-11-18: "we need more shareable artefacts")

`/[region]/deals` gets a share button (ShareButton now takes a `medium`; here `deals`, `utm_source=share&utm_medium=deals`) and
`[region]/deals/opengraph-image.tsx`: the hub card (`lib/og/hub-image.tsx`) over the page's own deals, force-dynamic and held by the
CDN for a day like the type and faction images. `ogFor` names it as the page's image.

## 2026-11-18: The dock A/B: the phone ad dock stays up above the bottom nav for half of the visitors

Owner, 2026-11-18: "right above the nav bar, we should have those ads show up … very, very visible for mobile phone users." Since
the phone bottom nav went on (18 Nov) the eBay/TCGplayer dock (`AdDock.tsx`) yielded to it: one bar at a time, the dock only while
scrolling down. `dockArm()` in `lib/dock-arm.ts` puts each visitor in localStorage `dock-arm` "on" or "off" (50/50; storage that
fails is "off"). "On": the dock no longer yields to `html[data-bottomnav]`; it is lifted 57px (the nav's height) with `translate`
while the nav shows, so both bars are visible and neither covers the other (dock 64px + nav 57px, about 15% of a phone screen,
under Better Ads' 30% line). Every other dock rule stands: never on the first screen or a product page, yields to other ad units,
the footer, dialogs and the keyboard, ✕ for the visit, labelled Ad, rel sponsored. "Off": unchanged. Every `buy_click` carries
`dock_arm`. Verdict 2 Dec: buy clickers and paid buy clicks per arm. EPN's Network Agreement (Exhibit A §1.4, §2.5) puts any
promotional method it does not expressly permit under prior written approval; the dock has run since 2026-11-06, this changes only
when it shows. Not on Dex or MTG Compare (their phone A/B runs to 3 Dec).

## 2026-11-18: A plain store's best price gets a small "Best price" tag, not the loud highlight

Owner, 2026-11-18: when the cheapest row is just a store that pays us nothing, do not highlight it: the loudest row on the page
should not be the one that earns nothing. In `PriceList.tsx` the cheapest store row is `plain` when its link is not an Awin or
Impact deep link (`isAwinLink`): it gets a small neutral "Best price" chip (`BestTag.tsx`) instead of the green edge and ground
(`or-hl`), the filled "Cheapest" badge and the red `btn-primary` button, and its price stays fully visible. The tag's "i" hint
(title, aria-label, and a tap that shows the row's muted `.or-hint` line) reads "Prices and stock change: also check eBay": every
list has an eBay row (priced or the search row), and the hint never says eBay is cheaper. A cheapest store on Awin or Impact, and an
eBay row that wins, keep the full highlight and badge exactly as before. Same on the product page and the quick view (one
`PriceList`). Unchanged: row order, sorting, `rel="sponsored"`, tracking, labels, the best-price card (neutral already), the paid
alternative line, deal badges, JSON-LD, the feed, alerts. `lib/best-tag.ts`, `tests/best-price-tag.test.ts`. Verdict: paid clicks
per 100 buy clicks before and after (`buy_click` events, paid or not), because the loud highlight on a non-paying store was pulling
clicks from our paid rows.

## 2026-11-18: The ad-look A/B: half of the visitors see the sponsored units in their brands' colours

The owner (18 Nov): the banner ads "can look more attractive … more decorated and more highlighted so people can actually click on
them". Since 12 Nov the units have been drawn in the calm palette (ink button, no brand colours). Now half of the visitors
(`lib/ad-look.ts`, localStorage `ad-look`, 50/50, storage failure is the old look) see look "b": the inline eBay / TCGplayer block
gets its brand's stripe along the top (eBay's four colours, TCGplayer's blue), a tint, a filled brand-colour button with a slow
shine, a lift on hover and the price in the brand colour; the phone dock gets the eBay stripe and a filled button; the leave
nudge gets the stripe and a stronger shadow. Paint only (globals.css, "The ad-look A/B", under `html[data-adlook="b"]`): no size,
position, timing, label, wording or rule changes, CLS 0, every motion off under reduced motion. `<html data-adlook>` is set when
a sponsored unit mounts, and buy_click carries `ad_look`. Read on 2 Dec: paid clicks per 100 visitors, "b" against "a"; the
winner becomes the only look. Not on Dex or MTG (their phone A/B runs to 3 Dec).
## 2026-11-18 — The bottom nav is a floating pill, and closing the cart gives it back

Owner, 2026-11-18: "after you open the cart and then you close it, the little bottom navigation disappears", and the nav should be
"the little football field kind of shape … floating above the bottom a little bit" (Catchback's), with the eBay / TCGplayer ad dock
sitting on top of it.

- **The bug.** A header that mounts the cart button twice (desktop and phone copies) mounted two `CartDrawer`s. Only one draws, but both
  ran the scroll-lock effect: the second saved the first's `overflow: hidden` as "previous" and put it back on close, so the page stayed
  locked and `BottomNav` (and the ad dock) read it as an open dialog forever. Now only the drawer that draws locks scroll or checks
  live prices (`mounted` in both effects). Sites with one header button never hit it, but carry the same guard.
- **The pill.** Geometry only, colours stay the site's own: 12px from each side (at most 460px wide), rounded ends, a soft shadow, and
  `bottom: var(--bn-gap)` where `--bn-gap` is `max(8px, safe-area − 14px)`, so it floats above the home indicator without the old full
  safe-area band. `--bn-h` (54px) and `--bn-space` (height + gap) are on `:root`; the stacked ad dock, nudges and toasts sit
  `var(--bn-space)` + a small gap up, and the body's bottom padding follows it. Hidden, it slides fully off-screen (transform only, CLS 0).
- **Measured** (local build, dock stacked): Pixel 7 412×915 nav + dock take 129px (14.1%); iPhone 15 393×852 with a 34px safe area
  143px (16.8%); iPhone SE 375×667 129px (19.3%); the old flush bar took about the same plus the full safe area.

## 2026-11-19: Core-update quality pass: index only what the sitemap lists, fewer links, who runs the site

Google's November 2026 core update took WargameCompare from ~306 impressions a day to ~10 (10-12 Nov). URL Inspection on
sister sites showed formerly ranking pages "Crawled - currently not indexed" with no technical fault: a quality verdict.
About 12,000 product pages (every three-store product in four regions) asked to be indexed, for ~1,600 impressions in 56 days.

- A product page asks to be indexed only when its region's sitemap lists it (`productAsksIndex` in `lib/data.ts`:
  `sitemapProducts`, search demand first, then the most widely stocked, 450 a region, about 1,800 in all). Every other
  product page stays live, noindex, follow, and out of hreflang. New Zealand's stay noindex.
- The menu and footer were cut to what a visitor uses: the sidebar from ~42 to ~26 links (6 games, 5 product types, 6
  armies), the footer from ~35 to ~19 (no seasonal sale pages, forum, widgets, feedback or report links there; the pages
  stay and are linked from their hubs). The cross-site "cluster" tiles are off (`CROSS_SITE_BLOCKS = false`).
- The about page says who runs the site (Bill and George, co-founders), that AI tools help write code and guides while
  prices are read by a program, and what the group costs to run (about A$790 a month, our books to 15 Nov 2026). The
  price list's "How these prices work" note links to it.

The ad block already sits below each page's content (the region layout), so it is unchanged.

## 2026-11-18: eBay ads in the quick view (owner)

Owner, 2026-11-18, while moving every ad that could hurt indexing below the page's own content: "Ads can show in the quick
view for example". The quick view opens only when a visitor clicks a product, so an ad there comes after engagement and is
never in a crawled page's HTML. Under the quick view's price list, `QuickEbayAds.tsx` shows up to six live eBay listings
(photo and delivered price) of other in-stock kits from the same game, widest stocked first. They are picked by `pickTiles`
from the import's own eBay matches in `/api/quick/<region>/<slug>`, which the CDN already keeps for a day, so there is no
extra eBay call and no extra function call. It needs at least three tiles to show. It is labelled "Ad", every link is
`rel` sponsored and tagged under its own placement, `quickview-ebay-more`, and it is never a price row, never "the
cheapest" and never Amazon. The page's one inline block stays out of the quick view.

## 2026-11-19: The dock A/B ends: the phone ad strip sits above the bottom nav for everyone (owner)

The owner, 2026-11-19: "I want it for all the sites, so people have like an ad on their phone right there." The dock A/B of
2026-11-18 (`lib/dock-arm.ts`) ends early with its "on" arm for every visitor: the eBay (and, where the site has it, TCGplayer) dock is
stacked just above the phone bottom nav whenever it shows, instead of taking turns with the nav. Its own rules are unchanged: after a
scroll, labelled "Ad", ✕ for the visit, never Amazon. `dock_arm` on buy_click now always reads "on".

## 2026-11-19 — A calmer home page on a phone

Owner, 2026-11-19: "way too much going on in the mobile version of the home page" (KaeYoung first; the same pass on every
site). Below sm the hero is the words and the search (the two featured products show from sm up); the biggest savings are
ONE sideways row (`rail` on `ProductGrid`, `.phone-rail` in globals.css) instead of a grid six rows deep; the creators
teaser, the country cards and the "Why compare / How it works / Guides" text show from sm up, and the questions stay.
Measured on a 390px phone: 9,265 px tall before, 4,948 after. Layout only: URLs, titles, headings, links, metadata and
JSON-LD are the same, the server HTML is the same at every width, and the desktop page is unchanged. Before adding a
block to the phone home page, say what it replaces.

## 2026-11-19: Search-engine-first audit after the November 2026 core update

Google's core-update guidance asks whether a page exists mainly to help people or mainly to catch a search, and names
content "spread across a large network of sites" and re-dating pages to look fresh as warning signs. What changed here:

- **Seasonal sale pages.** The same template put Boxing Day, January sales and Lunar New Year (and Valentine's Day where
  a site has it) pages on every Compare site, indexed all year, each listing the same deals as the Black Friday page.
  `saleIndexable` in `lib/sale-seasons.ts`: Lunar New Year and Valentine's Day pages are never indexed, Boxing Day and
  January sales only from three weeks before the homepage links them until a week after they end; out of season they are
  noindex, follow and out of the sitemap (`withoutOffSeasonSales`). The URLs stay live all year (URL freeze).

Black Friday and Cyber Monday pages are unchanged (in season). Judge the effect on 1 to 8 Dec against 3 to 9 Nov.

## 2026-11-19: eBay's button is eBay blue again

Owner (2026-11-19): "our eBay clicks have still stagnated. We're nowhere near our all-time high … I really need to increase it."
Vercel buy clicks: eBay about 240 a day across the network before 12 Nov, about 170 since; 5-11 Nov vs 12-18 Nov DexCompare 706 to
489, RiftCompare 298 to 165, OP Compare 153 to 61. The fall starts on 12 Nov, when the calm palette made eBay's button ink;
TCGplayer, which kept its own blue button, rose (DexCompare 545 to 779, MTG Compare 160 to 363). So eBay's buttons wear eBay's own
blue again (#3665f3, white ink, fixed in both themes) on every site; nothing else about the rows changes (no outline, tint, order or
label), and the cheapest row keeps its mark. RiftCompare and OP Compare had started a 50/50 the same morning; it ended for
everyone. Read: eBay buy clicks per 100 visitors, the week after release vs 12-18 Nov.

## 2026-11-19: Price history on every product page, from our own daily records

Agent reassignment job C (price history gaps on the top pages): the product page had no history, while every card site now
shows one. `scripts/record-history.ts` runs in `refresh-prices.yml` after the import and writes, per market and product, the
day's cheapest IN-STOCK store price (Summary.best: never eBay, Amazon or Wayland, never converted; 0 = nobody had it in stock)
into `data/history.json`, keeping only the days the price changed (`lib/price-history.ts`). The first 19 import days
(28 Oct to 19 Nov) were filled from the committed `data/offers.json` of each day's import (`scripts/backfill-history.ts`,
one-off): our own records, no outside source. A day the import did not run keeps the day before's price, and the chart's note
says so. 970 KB for 19,700 series; it rides with every function like the other `data/*.json`; if it nears 5 MB, cut the stored
window rather than the record. The page's "<product> price history in <country>" section (`PriceHistory.tsx`, plain SVG, no
client JS) shows only with two or more priced days. Read: buy clicks per product-page view, the week after release vs 12-18 Nov.

## Accounts and Premium (2026-11-19)

Owner, 2026-11-19: "we want accounts for every single one of our compare sites now", copying how RiftCompare does it. Ported from MTG
Compare: sign in with Google, Discord or an emailed link (`/account`), Premium (`/premium`, US$4.99 a month or US$39.99 a year, 14
days free), a back-in-stock alert on a product with no store in stock, `/watches`, and no banner ads for members
(`ADFREE_BOOT_SCRIPT` stamps `html[data-adfree]`; the inline eBay block, the quick view's eBay strip and the phone dock hide; price rows,
eBay and Amazon included, never do). The account, alerts and billing live on RiftCompare's shared service under the site key `wargame`.
This site has no collection, so Premium promises none: 200 alerts, one-tap restock, the watch list and no banners. The cheapest price
is never behind Premium.

The header row was already wider than the screen from 1024 to 1280px once the Black Friday item led it. Adding the account link,
Stores now shows from xl (as the header's own comment always said; the footer carries it below), the search box is narrower at xl,
the account link is the person icon alone from lg, and Premium is not in the desktop header (it is in the phone menu, on /account and
in the footer). From 1440px nothing overflows; 1024 to 1280px still overflows by the sale item, as before, until the sale ends.

## 2026-11-19: Sign in is a filled button at every width, and the sign-in flow never names another site

Owner, 2026-11-19: "there should be a login or sign up button, very visible for new … or non-logged in users … I don't want them to
redirect. I don't want the [RiftCompare] logo to appear on any of the site signups."

- Signed out, the header's account link is a filled button in the site's own colour reading "Sign in" from 340px wide (the icon alone
  below that). Every header was measured at 360, 390, 430, 768, 1024, 1280, 1440 and 1536px: the button is on screen with no
  sideways scroll at each. Where the row was full, other items stepped aside (the Premium pill, a sections row or a sponsored link
  move to a wider breakpoint; the menu carries them), never Sign in.
- Copy on the sign-in, account, Premium, watches, alert and privacy pages says "our shared alert service" and "all our price
  comparison sites", never the name of the site that runs the shared account service.
- `next.config.js` rewrites `/account-service/alerts/(confirm|manage|unsubscribe)` and `/account-service/oauth/(google|discord)[/callback]`
  to the shared service, so alert emails and (once the owner registers the redirect addresses) Google and Discord sign-in keep the
  visitor on this site's own address. A rewrite is not a redirect: the address bar never changes.
## 2026-11-19: [urgent] needs eight hours too: a network ceiling of 57 builds a day

[urgent] in a commit subject used to skip the 12-hour gap altogether. On 17 and 18 Nov the network built production 94
and 137 times a day, almost all of them [urgent] (about eight builds per site per day), and Vercel reached $10.27 a day
against the $6 cap: every build rewrites the ISR cache and burns build CPU. `scripts/vercel-ignore-build.sh` now builds an
[urgent] commit only when production last built at least `URGENT_MIN_GAP_HOURS` (8) ago; a plain [deploy] still waits 12.
So one site builds at most three times a day, and the 19 production projects at most 57 a day (normally about 25).
Batch urgent changes into one release instead of one per merge. Pinned by `tests/deploy-gap.test.ts`. The same change
went to every Compare site's gate.

## Amazon API allowance: mostly ScentCompare, card sites at zero (owner, 2026-11-19)

Amazon's Creators API limit is per Associates account (one a country), shared by every site on it: 1 call a second and
8,640 a day for the first 30 days (the US until about 8 Dec 2026), then 1 a day per US$0.05 of shipped revenue the API
referred in 30 days. The owner: "be very frugal", no Amazon calls for card sites ("people aren't buying on Amazon"), and
half or more for ScentCompare, the best performer. Each site's daily calls (environment variables can only lower them):

| Site | searchItems a day (US / other) | getItems at build (US / other) |
|---|---|---|
| ScentCompare | 2,000 / 600 | 200 / 100 |
| KaeYoung | 600 / 300 | 100 / 60 |
| DexCompare | 300 | 30 |
| MTG Compare, WargameCompare | 100 | 20 |
| Compare Empire | 100 | 30 |
| CamCompare | 150 (AU only) | about 30 (AU only) |
| Rift, OP, YGO, Lorcana, Cyberpunk, Gundam (and kits), Bandai, SportsCardCompare, TCG Prices, Figure, Motor | 0 | 0 |

US total at most about 3,600 calls a day (ScentCompare about 61%, ScentCompare and KaeYoung together about 81%), against
8,640 until about 8 Dec 2026 and a revenue-based limit after it (1 a day per US$0.05 of API-referred shipped revenue).

Here the defaults are lowered to this table's numbers. Amazon clicks here were real before 13 Nov, so a small share stays.

## 2026-11-19: Idle: weekly import, no release, weekly health check

The owner approved the boardroom plan's capacity move ("Let's do it", 19 Nov): WargameCompare goes idle, like
Bandai, Figure, Motor and Cam before it. The site stays live with its hosts and URLs untouched. `refresh-prices.yml`
runs on Mondays only and its data commit no longer carries `[deploy]`, so nothing builds; the data waits on `main` for
a release the owner asks for (`release.yml`). The ops monitor runs weekly after the import, and its freshness checks
allow a week plus the old margin (`WEEK` in `src/lib/ops.ts`). The eBay pass runs inside the weekly import, so it
spends about a seventh of its old daily calls. Why: the build budget and agent time go to the sites that earn.

## 2026-11-20: A Santa hat on the logo and lights under the header

**Owner, 2026-11-20:** "change the logo for all of our websites so that it's Christmas themed now. Put a Santa hat on top
of the logos … and add some decorations here and there, like some Christmas lights … and yeah, Santa Claus." The owner
asked for hats and lights by name, so they come back after the 2026-11-08 tone-down, kept to the header.

- The logo mark wears a Santa hat (class `xmas-cap` on its wrapper), a string of lights hangs under the sticky header
  (`xmas-garland`), and the home page's gift-guide line, where there is one, gets a small Santa. All of it is the
  `xmas-logo` block in `globals.css`, the same block on every Compare site (RiftCompare's DECISIONS has the history).
- CSS only: three inline SVG data URIs (~2.5 KB of stylesheet), no request, no script, no animation. Every piece is
  `position: absolute` and `pointer-events: none`: no layout shift, no tap caught, nothing in the server HTML changes
  but two class names, so titles, metadata and structured data are untouched. Favicons and share images are unchanged.
- Off switch: `CHRISTMAS_FESTIVE_LAYER` (`lib/season.ts`, the `data-festive` attribute on `<html>`); the Christmas window
  also ends it on 27 December by itself. Remove after New Year: delete the block and the two classes.

## 2026-11-26: The header's string of Christmas lights is removed (owner)

Owner, 2026-11-26: "I don't really like the Christmas lights on the very top." The string of lights hanging under the header
(2026-11-20) is removed on every Compare site: the `.xmas-garland::after` rule is gone from the `xmas-logo` block in `globals.css`
and the class is off the header. The Santa hat on the logo stays, and nothing else of the Christmas layer changes.

## 2026-11-28 — The deals card: real Amazon and eBay products in a corner pop-up (owner)

Owner, 2026-11-28: "the sites without TCGplayer … can we have some eBay or Amazon pop-ups, especially with Black Friday deals
… with actual products … it might use a bit of the quota, but that's fine." This overrides, on the owner's explicit word, the
family's no-pop-up line for this site. `components/DealsPopup.tsx` is a small corner card (not a modal) with up to four real
products from our own catalogue: Amazon items the build priced (`lib/deal-picks.ts`, the same live file the product page's
Amazon row reads), each with its price's time, dropped in the browser after 24 hours (Amazon's licence) and with Amazon's own
deal badge only before Amazon's own end; eBay's delivered Buy It Now price from the daily import to fill. Links are the item
itself (/dp/ or /itm/), tagged `deals-popup-amazon` / `deals-popup-ebay`, rel sponsored, labelled Ad. Never a deals or
category page, no "was" price, no saving of ours, no countdown.

Amazon's Participation Requirements (o) bar Special Links in pop-ups "except for pop-up windows in conjunction with your Site
promoting Products closely associated with the materials on your Site": the card shows only products this site compares,
and the owner accepted the remaining risk (as for the quick view, 2026-11-06).

Prompt rules kept: once a visit, sharing the visit's one prompt slot with the rate-us card (`srv_rate_seen`); never before
nine seconds on the page, never while typing or over another dialog; ✕ and Escape close it (for the visit during Black
Friday, for a week after). Premium members never see it where Premium exists. 
became "We keep ads light", so it stays true. Released urgently on the owner's word.

## 2026-11-30 — The offer calendar knows the year's named shopping days (owner)

Bill (2026-11-30): "make sure we are prepared for these". `offerPhase` (lib/offer-calendar.ts, the same file in every site) now
names the shopping days that have a fixed rule: Black Friday to Cyber Monday (from 2027, the day after the fourth Thursday of
November; the year BF_MODE runs TCGplayer's own sale it keeps the slot), Green Monday (second Monday of December), Boxing Day,
Lunar New Year (published dates in `LUNAR_NEW_YEAR`), Valentine's Day (9 to 14 February) and Singles Day (11 November). The
chip and the TCGplayer card's headline follow it; the words still claim only TCGplayer's standing offer. A sale whose dates its
organiser announces each year (Prime Day, Click Frenzy, EOFY, a partner's own promotion) is never guessed: a standing weekly
watch adds it as a site's OfferEvent or a new BF_MODE once it is published.

## 2026-12-01 — Premium keeps the ads (owner)

The owner found that "no ads" was a Premium perk while most new accounts were on a free pass or the free week, so those visitors saw no eBay or TCGplayer links at all. Those ads are useful to a buyer and are the sites' income, so **members see every ad**. The `data-adfree` flag is never set now (the boot script is empty, the sync only clears a leftover one) and every "no banner ads" / "ad-free" line is gone from the Premium copy. The pop-up rules still hold: one a visit, never while typing, no eBay or Amazon in pop-ups.

## 2026-12-03 — Pop-up ads off on every site (owner)

Bill (2026-12-03): "are the pop up ads getting any clicks on our websites? if not then get rid of them as they cause annoyance".
Measured in Vercel Web Analytics and the earnings tags. Since TCGplayer's sale ended (2 Dec 06:00 UTC to 3 Dec 21:00 UTC) the
corner card brought 9 buy clickers across Rift, OP, MTG and Dex together (Rift 0, OP 2, MTG 2, Dex 5) against about 640
buy clickers on those sites; the eBay vs TCGplayer test (from 3 Dec 03:00 UTC) showed the card to about 500 visitors for 5
clicks (1%: TCGplayer arm 3, eBay arm 2), far too few to ever read by 10 Dec. In 30 days, pop-up tags carried 5 TCGplayer
sales (A$52.54, nearly all in the Cyber Weekend sale) and no eBay sale; the deals pop-ups (KaeYoung, Scent, Figure, Compare
Empire, Cam, Motor, Wargame, Wax) and BrickCompare's corner promo send no click event and carried no tagged sale. Threshold:
a pop-up stays only if at least 2 in 100 visitors who see it click, or it earned A$20+ in tagged sales in the last 7 days
outside a sale. None passed, so the switch (`CORNER_CARD_ON` / `DEALS_POPUP_ON` / `PROMO_POP_ON`) is false. The sale bar,
in-page offers and price rows stay. The test ends early with no winner. Turn one back on only for a real sale, and measure it.


## 2026-12-03: Ad placements that get no clicks are switched off (owner)

Bill (2026-12-03): "can we also remove any of the other ads that aren't getting clicks pls", after the pop-ups went the same day.
Measured over 19 Nov to 3 Dec in Vercel Web Analytics (buy_click by placement) and over 30 days in the earnings tags. The banner
pairs, gutter columns, phone docks and strips drew about 1 clicking visitor per 1,000: DexCompare 21 of 20,352 visitors for its
banner pair and 15 for its gutters, MTG Compare 23 of 41,525 and 5, RiftCompare 18 of 6,473 and 4 (dock 3). Their 30-day earnings
across every site were about A$70, most of it in the Cyber Weekend sale; most sites' blocks earned nothing. The bar is the pop-ups'
one: a placement stays only at 2+ clicks per 100 viewers or A$20+ a week outside a sale. None of these passed, so each has an
`*_ON = false` switch at the top of its component (mounts left in place, so turning one back on is one line). What stays: the price
rows with eBay and TCGplayer at the top, the sale bar, the quick view's eBay and TCGplayer pair where it earns (DexCompare: 186
clicking visitors and about A$100 in 30 days), and the heavy-ad test's own placements until it is read on 10 Dec. Ads that stay are
shown to everyone, Premium included.

## 2026-12-05, owner (Bill): paid rows blend in as ordinary price rows at the top

Owner: paid rows blend in as ordinary price rows at the top; only the Best price tag and a small Ad tag remain; no coloured or larger pinned rows. The ad strips (InlineAds, QuickEbayAds, the phone dock) keep their placements, labelled with a small "Ad" tag instead of "Sponsored".

## 2026-12-11: No trial copy on the Premium page

Owner, 2026-12-11: "None of our subscriptions are going to offer trials anymore." RiftCompare's shared Premium checkout has
had no trial since 3 Dec; this site's copy still promised 14 free days (footer, menu, Premium page, panel). All of it now says
Premium at US$4.99 a month or US$39.99 a year, cancel any time. WargameCompare is idle and not in RiftCompare's
`SISTER_PREMIUM_SITES`, so the one-off passes the other sites gained the same day are not added here.

## 2026-12-18: Takeover pop-up on sealed boxes, and a redesign (owner)

Owner, 18 Dec: "why dont i see pop ups on this site? also the design is ass and so is the logo - can we fix and also make it target
the more popular sealed products". The 16 Dec family takeover skipped this site because it was idle.

- **Takeover**: the family kit (`lib/takeover-kit.ts`, `TakeoverKit.tsx`, byte-copies of KaeYoung's) with this site's
  `SiteTakeover.tsx`: eBay only (no TCGplayer for Games Workshop, never Amazon in a pop-up), never Premium
  (`premium/NoPopupsForPremium.tsx`, added here). Tiles are computed on the server (`lib/takeover-tiles.ts`) and passed as props:
  sealed boxes only, the top five battleforces / army sets / bundles / starter sets first, then Combat Patrols, each tier in the
  home pages' demand order, in stock in the region and with a live eBay listing; tagged `takeover-ebay` (customid
  `wgc-<region>-takeover-ebay`). Never a single miniature, paint, tool, book or terrain (`tests/takeover-tiles.test.ts`).
- **Look**: light by default (dark only when chosen; was dark by default since 2026-10-24), battle red in place of the dark theme's
  pink, a gunmetal hero band with a faint hex grid, no sidebar (header menus and the phone menu carry every group, the Rift / Dex
  look), the wordmark shown at every width from sm, shortcut and country chips in one sideways row on phones.
- **Logo**: a red die seen from a corner (`lib/logo-mark.ts`, one source for the header, the share images and `app/icon.svg`;
  `tests/logo.test.ts`). Santa hat stays until 27 December (`xmas-cap`). Next hashes `app/icon.svg`'s URL, so phones pick up the new
  favicon; the JSON-LD logo URL `/icon.svg` is a crawler hint only.

## 2026-12-19: Relaunch: daily releases again, and "This Saturday's pre-orders" (owner)

Owner, 19 Dec, picked "Pokemon push + Warhammer relaunch" on the growth-ventures card (accepting about A$1 a day of hosting).
Why this site: Warhammer has a weekly release cycle (Games Workshop opens pre-orders most Saturdays) and buyers ask "who is
cheapest for the new kits" every week, which is the recipe that grew DexCompare (a release cycle, a buyer who already shops around,
a sub that takes price tables). Baseline (Vercel Web Analytics, 30 days to 19 Dec, idle): 2,455 visitors, 839 buy-click visitors,
1,821 buy clicks, about 409 of them paid (eBay); past earnings about A$0.21 per paid click. Most clicks go to unpaid shops.

- **Daily releases**: `refresh-prices.yml` runs every day at 19:20 UTC again and its data commit is `data: daily prices <day>
  [deploy]` (the gate always builds a "data: daily prices" subject, 2026-12-04). The scheduled eBay pass stays on Mondays only:
  the "API4" keyset is TCG Prices' on the other days and keeps 2,800 calls for this Monday run (tcgcompare `ebay-budget.ts`); a
  manual run with eBay ticked still searches. The ops monitor runs every six hours; the import check fails after 36 hours.
- **`/<region>/pre-orders`**: this Saturday's batch (products that went on pre-order since the last Saturday) with the cheapest
  orderable shop per kit, its saving on the stated RRP, and a button straight to that shop (placement `preorders-best`, the same
  `storeUrl` as a price row, so partner codes and Awin apply); then every other kit still on pre-order. "On pre-order" is
  `lib/releases.ts` unchanged (the shops' own titles). "When" is new: `scripts/record-preorders.ts` keeps the first import day each
  product was on pre-order per market in `data/preorders-seen.json`. The first run seeds the file; a kit already on pre-order that
  day is never called this week's (its day is unknown) unless the import first saw the product itself this week. In sitemap and nav.
- Wayland Games' own programme (5%, cookie 90 days per its FAQ) is applied for again; its row appears once `WAYLAND_SEARCH_TEMPLATE`
  is set (2026-10-28 entry). Board games and manga stay unbuilt. Read at two weeks (~2 Jan) and month three (~19 Mar 2027).

## Guides high on the home page, with real box photos (owner, 2026-12-18 and 2026-12-20)

Bill, 20 Dec: "blogs and guides are our biggest lever to get visitors ... I see a lot of sites putting it on the homepage." The
guides were a text list near the bottom of the home page, hidden on phones. Now a "Warhammer guides for <country>" row of photo
cards sits right after the savings row (products first) and before the categories, as a sideways row on a phone. WargameCompare
was idle when the 18 Dec photo rule rolled out, so its guides had no picture (two had drawn covers as link previews). Each guide
now names its kinds of box (`GUIDE_TYPES`); its card, header picture, og:image and JSON-LD image are the stores' own photos of the
most-stocked in-stock box of each kind in that region (`lib/guide-photos.ts`, `components/GuideThumb.tsx`). The owner's later rule
wins over "the share image is text only" for guides only; the site's own share image is unchanged. `tests/guide-photos.test.ts`.


## 2026-12-22: Crawl audit: pages Google can read whole, and reach

Bill: "I want fully optimised for crawling", and visitors first. From a crawl of the network's sites as phone and desktop Google.

- **/is-this-a-good-price has a way in.** It was in the sitemap with no followed link; every region's deals page now links it.

## 2026-12-22: The phone buy bar waits until the price table has scrolled away (owner: "make it better")

After "I want all the intrusive stuff removed", the owner took our recommendation for the buy bar stuck to the bottom of phone
product pages: it no longer covers the hero or the price table. `BuyBarReveal` slides it up only once the price table has gone
above the top of the screen; hidden, it is `data-buybar="hidden"`, aria-hidden and inert. It is one line and one button (the
cheapest price, the store, its button): the paid-alternative line and any second eBay button left the bar (they stay in the hero
and the price table). `tests/buybar-reveal.test.ts`.

## No ad tiles above the quick view's prices (2026-12-22)

Bill, 22 Dec: growing new and returning visitors comes first, and annoying ads go. The quick view opened on up to six eBay tiles of
OTHER kits before the prices the shopper had asked for. They are off (`QUICK_EBAY_ADS_ON`, `lib/quick-ebay-ads.ts`) in the panel and in
`/api/quick`, whose answer is smaller for it. The pinned eBay and Amazon price rows are unchanged.

## 2026-12-22: No dead ends

In one day (to 04:00 UTC) 832 addresses here answered 404: 631 were a shop's page under another country (270 of those opens were
people, 56 search engines), 153 a box under an address it no longer has. AI assistants opened both kinds, and an assistant that opens
a dead page answers from another site.

- **A shop's page under another country goes to its own country** (301: a shop belongs to one country). The country switcher made
  those addresses by keeping the path; from a shop's page it now goes to the other country's list of shops.
- **An old product address goes to the same box** (301) when its words, or the address without its number, are exactly those of one
  we list (`lib/nearest-page.ts`), never across two games or two years: `/uk/p/combat-patrol-astra-militarum-3316`. Otherwise to the
  faction, game or kind of product it names (307, the box may come back). An address that names nothing we know is still a 404.
- **Why the addresses changed:** a second box with a name already taken got its place in the list as a number
  (`citadel-skulls-3223`), and lost it whenever no shop listed it for a day. `lib/import/build.ts` now adds the box's own code instead.
  Addresses the catalogue holds today are unchanged.
- `/llms-full.txt`, `/methodology`, `/how-it-works` and `/how-we-compare`, which AI assistants try every day, lead to `/llms.txt` and
  `/about`. No page is new, and titles, headings and the sitemap are as they were. `tests/nearest-page.test.ts`.

## 2026-12-22: The first line under a list's heading is the answer

Owner: "Im starting to realise how important AEO is so we need to focus". Free ChatGPT answers mostly from OpenAI's own index, which
keeps a page's address, its title and about 200 characters from the heading on. On a product page those characters already held the
price, the shop and the day; on the lists they were "Every combat patrols & spearheads product the stores we compare list…".

- `lib/list-answer.ts` writes one sentence for the game, army and type lists, `/deals`, `/compare-*`, `/pre-orders` and
  `/new-releases`: two kits, each with its price and its shop, the country, the day the shops were read, and our name.
- Which two: on a list, the kits most shops have in stock (prices more than one shop stands behind); on the others, the page's own first
  two rows. Only a shop's own price, in stock or open for pre-order; never eBay or Amazon. Nothing to name, no line.
- The paragraph under it is shorter, to make room (the line is about six rows on a phone). The type lists no longer say "cheapest in
  stock first": they are ordered by how many shops stock a kit.
- Titles, headings, descriptions, links and robots are unchanged (Google's freeze to 25 December). `tests/list-answer.test.ts`.

## 2026-12-22: Released the same day, on the owner's yes

The owner asked for one urgent release of everything merged on 22 December ("When all pending tasks are done do an urgent deploys of all
these changes"), rather than waiting for the next scheduled build. This entry is that release; no code changes with it.

## 2026-12-22: The home and sale pages open with a price

- We counted which pages ChatGPT opens for its users on every site (Vercel's own request counts, 24 hours to 07:00 UTC). The home pages
  lead, about 570 times in the day (40 here, 28 more of /us for its index), and ours named the games and counted the products, never a
  price.
- `/` and every country's home page (`homeAnswer`, `lib/list-answer.ts`): "Cheapest Warhammer 40,000: Armageddon in UK stores on 22 December
  2026: £166.00 at The Gamers Lodge (RRP £185.00)." The kit people want most (`rankSummaries`) whose cheapest price a second shop stands
  behind (`backedUp`: the next shop asks at most a fifth more). That day the US line would otherwise have said US$163 for a box every other
  shop sold from US$213, and the UK one £40 for a kit sold from £66: true or not, no price to open a site with. `/` carries every country's
  line, as it does every country's products, and CSS shows the visitor's.
- Boxing Day, January sales and Lunar New Year pages name the two deals people want most in the same way, not the widest gaps. What the
  day is moved under the list. They said "every" product 10% under RRP; they show the 100 biggest savings, and say so now.
- The lines take the place of longer ones and stay off phones in the hero, as before. Titles, headings, descriptions and links are
  unchanged (Google's freeze to 25 December). `tests/list-answer.test.ts`.

## 2026-12-22: A shop that ships nothing is no longer the cheapest

- Eight US shops here say on their own pages that they take no online orders or post nothing (Common Ground Games: "We do not ship";
  Larry's Game Store: "in-store pickup only"), while their feeds say "in stock" and their cart button works. One of them was the cheapest
  shop on 139 of 3,855 US products, and the only one in stock on 48. The home page's US$163 Armageddon box was one of those.
- DexCompare and MTG Compare open a page of every shop they read and, since today, publish the ones that say so
  (`data/public/closed-shops.json`). The import reads both lists (`lib/closed-shops.ts`) and writes those shops' rows as sold out, as TCG
  Prices does. No shop is asked anything twice. An entry lapses 72 hours after the shop last said it, so a shop that starts posting again
  is back by itself; a list that cannot be read closes nobody.
- Not a judgement on the shop: its rows stay on the page, marked sold out. `tests/closed-shops.test.ts`. Undo: remove `closed` from
  `scripts/import.ts`.

## 2026-12-22: Second release of the day, on the owner's yes

A second release of what merged after the first one. The owner asked for urgent release of the 22 December work ("When all pending tasks are done do an urgent deploys of all
these changes"), rather than waiting for the next scheduled build. This entry is the second release; no code changes with it.

## 2026-12-22: An eBay listing is the box itself, and an old eBay price is never the best price

The live check after the day's second release found the US Armageddon page leading with "Best price US$149.95" on eBay: an Armageddon
Battalion box (Adepta Sororitas), another product, read a week earlier. The same gap let kill team datacards, dice sets, gang cards and
magazine issues stand as the kit.
- `listingMatches` (`lib/import/ebay.ts`) refuses a title that says battalion, cards, dice or a magazine issue unless our product's own
  name says it too. It may lose a box sold "+ cards"; a wrong product is worse than a missing price.
- `ebayFor` (`lib/data.ts`) runs the matcher again on the stored title, so a new rule removes its wrong rows at the next release, not at
  the next weekly eBay pass. `data/` is not edited by hand.
- An eBay price more than 72 hours old keeps its row and its age but never carries the Best price badge (`EBAY_BEST_MAX_AGE_MS`,
  `lib/price-rows.ts`). With the eBay pass on Mondays only, eBay can hold the badge from about Monday to Thursday.
Tests: `tests/ebay.test.ts`, `tests/ebay-cheapest.test.ts`.

## 2026-12-22: Closed shops, from one daily list of every shop

- The rule of this morning (a shop whose own pages say it posts nothing is sold out here) knew only the shops DexCompare and MTG Compare read, and
  most miniature shops are not among them. Two UK shops alone led 380 products: Loaded Dice ("Our website is temporarily unavailable while we
  work through orders") on 203, and Battleground Gaming ("Our online store will be temporarily closed still while we complete work on the new
  website", and its stock levels "are not accurate or up to date") on 177. They were the only shop on 97 more.
- RiftCompare now asks every card and wargame shop once a day, on its home page and shipping policy, and publishes one list (`closed-shops`
  branch of TCGEmpire). `lib/closed-shops.ts` reads it beside the two it had. Same terms: only the shop's own words, 72 hours, a list that cannot
  be read closes nobody.
- **A shop may post some things only,** so an entry can name them and we ask for kits: Bulwark Games posts everything but sealed cards and stays, Game
  Grid Lehi posts single cards and nothing else and goes.
- **One product at a shop that does post:** sprays and some battleforces are "(PICKUP ONLY)" or "NO POST ITEM" in the shop's own title. 67 in-stock rows
  said so, six of them the lowest price or the only one (all in Australia and New Zealand). They are written as sold out too (`isCounterOnly`,
  `lib/listing-filter.ts`). Only the title counts: a web address keeps the words of an earlier title.
- `tests/closed-shops.test.ts`, `tests/listing-filter.test.ts`. Undo: the `EVERY_SHOP` line in `loadClosedShops`; `isCounterOnly` in `scripts/import.ts`.

## 2026-12-22: A kit's page says the price before the kit's name

ChatGPT's own index keeps about 200 characters of a page, from the heading on. A kit's page says the name in the heading, the game, the army and the
box code under it, and then said the name again before the price: on 5,269 of the 15,349 kit pages with a store in stock the price stood past that.

- `kitAnswer` (`lib/list-answer.ts`) puts the day, the price and the shop first: "As of 22 December 2026: £76.50 at … is the cheapest in-stock price in
  UK stores for Combat Patrol: Necrons, in stock at 12 of 14 stores (RRP £95.00)." None is past it now, the longest price ends at 181.
- **"in UK stores", not "in the UK":** the card right below names eBay as the best price when a seller there asks less, so the line may only speak for
  the stores, as the home page's first line already does.
- Same rows and the same facts as before. Titles, headings and descriptions are unchanged (title freeze to 25 Dec). `tests/list-answer.test.ts`.

## 2026-12-23: The weekly eBay pass runs whatever hour GitHub starts it

The eBay prices were a week old: nothing had searched since 15 December. The scheduled pass asked "is it Monday in UTC?" after the store import, and GitHub
starts a scheduled run hours late. Monday 21 December's run (19:20 UTC) was started at 01:30 on Tuesday, so the pass was skipped, and no other run that
week would have made up for it. TCG Prices, which shares the keyset, held 2,800 of its 4,600 daily calls for it on both days.

- `weekPassDue` (`lib/import/ebay-week.ts`) asks what TCG Prices asks (its `wargameDue`): is it Monday or Tuesday in Pacific time, eBay's own day, with no call
  of ours since that Monday? So a late Monday run still searches, Tuesday's makes up for a Monday that did not, and neither searches twice.
- Still once a week, the same cap (2,500) and the same keyset. A manual run with "ebay" ticked always searches, as before.
- `tests/ebay-week.test.ts`. The ops check "eBay listings" would have gone red on 23 December (a week and 30 hours without a pass).

## 2026-12-23: Boxing Day sales take over from Christmas Eve

The owner, 23 Dec: "We need to start re theming the site for boxing day", "I don't think any of the Christmas theme is going to
convert to any money as none will be buying at this time", "We want to leverage as much boxing day promotions as possible".

- **The sale calendar (`lib/offer-calendar.ts`, the same file on every site):** `boxingDay` now runs 24 to 26 December in the
  visitor's own time (Amazon AU and many AU and UK shops open their Boxing Day sale on Christmas Eve), labelled "Boxing Day
  sales"; 27 to 31 December is "Boxing Week" (`afterChristmas`). The bar under the header (`OFFER_BAR_PHASES`) now shows on
  Boxing Day, through Boxing Week and in the January sales' first week (`newYear`, 1 to 7 January), still without the paid button.
  On a site with a Boxing Day page the bar links it on Boxing Day too (`hrefs.boxingDay`).
- **The Christmas look ends on 23 December** (`lib/season.ts`): the hat, the red and green line and the gift card go on Christmas
  Eve, three days early. No palette, snow or new decoration replaces them: the winter look test (wt1, 21 Dec) lost buy clicks.
- Copy says only what is true: Boxing Day sales, our own prices today, TCGplayer's standing offer. No invented discount.
- Undo: `if (d >= 24 && d <= 26)` back to `d === 26`, `OFFER_BAR_PHASES` back to the three sale days, the Christmas window back to
  26 December. Pinned by `tests/offer-calendar.test.ts` and the season tests.

## 2026-12-23: The header fits phones and tablets, and its search shows what you type

A phone's search kept 60px for the words typed into it: "space marines combat" read "ombat". At 640px the box was 35px wide at rest.

- **While the search is typed in, below 1024px, nothing else is in the row** (`globals.css`, `.page:has(.hdr-search input:focus)`), as on TCG
  Prices and DexCompare. The search box must stay a direct child of the header's `.page` row, or the rule does nothing.
- **The site's name beside the logo shows from 768px**; under that the search has its room. Under 380px the row's gaps are halved.
- A new item in the header is measured at 344, 360, 640, 768 and 900px, with and without the shortlist: nothing may lie over its neighbour or
  pass the right edge. Pinned by `tests/header-search.test.ts`.

## 2026-12-25: Bronze, Silver, Gold and Diamond, and a Premium drop-down (owner)

Bill, 25 Dec 2026: "It should be bronze. Bronze is free tier. Bronze, silver, gold, and then diamond ... diamond is the LGS functionality, and it
should be quite a lot more expensive", "silver should start at our lowest price currently", "a drop-down menu of premium ... for all of our websites".

- **Plans.** Silver is what Premium was (US$4.99 a month or 39.99 a year, 5.99 / 49.99 for new subscribers from 1 January 2027); Gold US$9.99 / 79.99;
  Diamond, for stores, US$79.99 / 799.99. The shared account bills them; a member keeps what they pay for. Passes give Silver.
- **/premium** is the shared plan page (`components/plans/`, the same files on every site; `lib/plan-config.ts` is this site's own words).
- **Eleven tools** at `/premium/<tool>` (noindex): nine for Gold, two for Diamond. Everyone sees the first five rows.
- **Data: independent stores' own prices only.** eBay's and Amazon's terms do not allow a paid tool built on their data, so their rows never reach
  these files (`tests/gold.test.ts`). `scripts/gold.ts` folds each price update into `data/gold/store-history.json` and writes
  `data/gold/gold-<MARKET>.json`; `lib/gold-source.ts` is where this site's products and stores come from. Seeded from data/history.json (prices from 28 October) and the offers files in git (store counts from 2 December).
  The ops check "Premium tool files" is red when they are over four days old.
- **The header and the phone menu** carry the Premium drop-down with every tool. The cheapest price and every price row stay free.

## 2026-12-25: The full-screen hero, scroll motion, and a look inside Premium on the home pages

Owner, 25 Dec: "I like the old hero was better, where it's just one massive screen, and it filled up the entire screen. And I want more
scroll animations ... whilst keeping our ads there as well". Same design as the card sites (RiftCompare's DECISIONS.md, same day).

- `components/home/Hero.tsx`: the same H1, answer line, search and countries, centred on a tabletop of hexes lit from the horizon; five of
  today's best-saving kits in a hand the scroll opens (`HeroHand`, replaces the two `HeroCards`); six ways in as one bar.
- `globals.css`, `show:start ... show:end`: the hero's light, a soft light at the top of every page, and the scroll motion. CSS only,
  transforms only, never opacity 0; reduced motion turns it off. Delete the block to undo it.
- `HomePeek` (the Premium thread's component) sits after the first products. Ads, pop-up rules, URLs, titles and JSON-LD are unchanged.

## 2026-12-25: The sitemap offers fewer, better pages with true dates (owner: "completely redesign the way we get SEO"; "make sure we redesign the other sites too")

- **Pages for shops, partners and lawyers are not offered** (contact, creators, widgets, embed, advertise, list your store, legal), nor the Black
  Friday and Cyber Monday pages outside 1 October to 7 December. They stay live, linked and allowed. One list: `lib/sitemap-rules.ts`,
  `tests/sitemap-rules.test.ts`.
- **A date is the day something changed.** Every address said "changed today", which teaches Google to ignore the date. A product carries the
  day its cheapest price in that market last moved (`lastMoved`), a hub its newest product's, guides and shop pages none.
- No product page was taken out: the site is on trial until March and Google has only just begun to read it again.

## The sign-in page: a Google button that is there from the start (2026-12-25)

Owner: "continue with Google always takes a couple milliseconds longer to load … it needs to be the same size". Google's script draws its button inside an iframe, late and at most 400px wide. So our own "Continue with Google" link, the same size as Discord's, is in the page from the start and works by itself (the redirect sign-in); once Google's in-page button has loaded it is laid over the link at the same size (`GoogleLayer.tsx`), and nothing moves. `tests/signin-page.test.ts`.

## 2026-12-25: The product lists get the home page's look (owner)

Bill: "now we've got to focus on our other pages, like our database page … I think it can be designed so it's much nicer. Same as for like
all the other sites." Game, army, kind-of-kit, deals, release, pre-order and search pages: a head with three of the list's own boxes fanned
beside it; kinds of kit as pills with a small drawing of ours (`list/TypeArt.tsx`, never Games Workshop's art), armies as one quiet row,
other games and armies after the list; one bar with the search, "In stock only", "10% under RRP" and three price caps, the rest in a Filters
sheet; a tile is the store's photo on a lit plate tinted by kind of kit, then words, with no box around it (`kit-*` in `globals.css`); the
same tiles as a price list (`html[data-wall]`, `WallView.tsx`, remembered as `wgc_wall`). A hub shows the server's own grid until a filter
is touched, and only then reads `/api/index/<region>` (the search page's file, held by the CDN). The deals, release and pre-order rows
are the same tiles, with every fact and tagged shop button they had. Titles, h1, first lines, JSON-LD, URLs and links are unchanged. The
look is the `wall:start … wall:end` block of `globals.css`; motion moves things and never hides them, and is off for reduced motion.

## 2026-12-25: /premium is a member's dashboard (owner)

Owner: "for users who are already premium ... Can we design the premium dashboard a bit better? And like when they click premium, they
immediately enter the dashboard, and then within the dashboard, they have the option to like change the plan as well."

- **A member's /premium is their home** (`components/plans/MemberHome.tsx`, the same file on every site): their plan and its next date, four
  counts and a board from today's Gold file, their own watches, and every tool their plan opens. A visitor and a free member still see the plans.
- **Premium goes straight there.** In the header the word is a link for a member (hovering still opens the list of tools); the phone menu
  opens with "Premium dashboard".
- **"Change plan" opens the plans in place.** Up to Gold, over to yearly, down from Gold to Silver, and keeping a plan that is set to end all
  happen on the subscription the member already has, behind a second press that says what happens to the money. Never a second checkout.
  RiftCompare's `/api/sister-premium/plan` does the step and says which steps are open; a step it does not offer is not shown.
- A Silver member sees the free top rows of the Gold tools, labelled so. Only shops' own prices and shop counts, as in the tools.

## 2026-12-25: Product, set and guide pages: the photo leads

Bill, 25 Dec: "Now we've got to focus on our other pages ... So yeah, we got to redesign all the other pages of our websites now
that we got the homepage right."

- **Product page.** The photo stands on a lit plate. On a phone it is beside the name instead of above it, so the price is in the first screen.
- **Lists** (brand, army, category, series and theme pages) were rebuilt earlier today.
- **Guides.** The product photos stand as white cards on a soft gradient, under the title.
- **Unchanged:** addresses, titles, headings, structured data, price tables, paid rows and their order, ads.
- Styles are one block, `stage:start ... stage:end`, near the end of `globals.css`.

## 2026-12-26: No star rating on the home page (owner)

Bill: "I think we can get rid of our rating from our website homepages - i think its pointless for now. 39 is too few and a rating
under 4.5 isnt particularly good". The home page no longer shows the score or the reviews beside it. Visitors can still rate the site
from the footer, and the scores keep being collected, so the block can come back when the number helps.


## 2026-12-26: One lost script file no longer blanks the page

Google's live test of a DexCompare page (same Next.js version, 25 Dec) came out as an empty `<body>`: two script files did not load and React
wiped the page the server had sent. Broken on purpose, 19 of 26 files blanked a YGO Compare page and 11 of 15 a FigureCompare one.
`src/lib/keep-page.ts`, an inline script first in `<head>`, keeps the page as sent when a `/_next/` script fails and puts it back if it is wiped.
Every browser gets the same; it does nothing while nothing fails. Not proven to be why Google leaves pages out. `tests/keep-page.test.ts`.

## 2026-12-26: the Premium button on a phone

Owner: "the premium button on mobile is still a bit glitchy". Tapped on every site in an iPhone browser. Rules that came out of it:

- **An open menu survives a small scroll.** It used to shut after 3px, which is a thumb resting on the screen. It shuts after 80px of page scroll, a tap outside, Escape or a second tap on the button.
- **On a phone the menu is a sheet from the header to the foot of the screen.** Its own list scrolls, never the page under it, and "See Premium plans" stays in reach above any bottom bar.
- **A star button opens the same menu;** it does not jump to the plan page. The button never sits on another control or disappears on a common phone size.
- Check it by tapping and scrolling at 360, 393 and 430px, not from a photo. `tests/premium-menu-phone.test.ts` pins the parts a test can read.

## 2026-12-26: List descriptions say what the lists do

The game, type and compare pages told Google "cheapest in-stock price first", but they run by how many stores stock a product. The
description now says each product comes with its cheapest in-stock price. The order is unchanged. `tests/compare-pages.test.ts`.

## 2026-12-26: One Boxing Day page for every country, `/boxing-day` (owner, 2026-12-26)

Asked for a "very nice, very cool" Boxing Day page to share, whose link picture says Boxing Day, a different picture on every site. The
page shows ten Games Workshop kits at their cheapest shop with stock in each of the five countries, beside the RRP two or more shops state.
- Prices are `src/content/boxing-day.json`, checked on the shops' own pages on 26 December. From 27 December 06:00 UTC the page shows today's
  best price from our own data instead, and leaves out a row that is more than 30% under or 50% over what was checked (`withLivePrices`).
- Each currency is the shop's own. Nothing is converted, and paid rows are not on the page.
- It is `noindex, follow`: `/<region>/boxing-day` keeps its place in search. One CDN copy (`CDN_PAGES`).
- The link picture `public/bd26/link.jpg` is a drawn gaming table with the shops' own photos of the boxes. The site's logo and its own share
  image stay as they are, with none of Games Workshop's names in them.

## 2026-12-28: Filters are all in view on a phone

A RiftCompare visitor on a phone could not get at the card filters ("il est plutôt difficile d'accéder aux différents filtres des cartes en
haut"). Checked on every site at 360 and 390px: the rows of pills over the lists scrolled sideways with a hidden scrollbar, so only two or three of them showed and nothing said there were more (on a mouse, some could not be reached at all). Bill asked for the fix on every site at once.

A row that does not fit now ends in a "More" button that opens all of it, wrapped (`src/components/MoreRow.tsx`); a row that fits has none.
Nothing moves on load, every link stays in the HTML, headings and addresses are unchanged. Not chosen: wrapping every row from the start,
which pushed the products down up to 400px. A new row of pills goes inside `MoreRow` (`tests/filters-in-view.test.ts`).

## 2026-12-26 · The phone header is one row, and Premium is one steady button

Owner: "Premium is still super glitchy on mobile phones and also I don't want two rows for the header. Fix pls".

- The header was already one row on a phone; only the button changes here.
- What glitched: the button was a `<button>` until the account answered, then a wider link in its place, so it moved under the finger
  and a tap in between was lost; and its panel was fixed inside a blurred header, which is the box such a child is placed in.
- `PremiumMenu` is now ONE link for everyone, the same width before and after the account answers (this browser remembers the last
  plan). For a visitor a tap opens the list; a member goes to the dashboard. A tap before the scripts arrive still leads there. The
  list hangs from `<body>` and on a phone is a sheet under the header with its own scroll. `tests/premium-menu-phone.test.ts`.

## 2026-12-27 · Boxing Day look off

The owner, 27 Dec: "boxing day is now over so the sites should now go back to default theme with smarter ad placements".

- **Look:** the Boxing Day and Boxing Week dressing ends on 26 Dec (it was set to run on to 31 Dec, then a January sales bar). The offer bar at the top is gone.
  The `/boxing-day` and January sales pages keep their addresses and plain text links: Reddit posts point at them.
- **Ads:** unchanged here; the in-page fix of the same day was for the card sites' TCGplayer block.

## 2026-12-28 · Links to our other sites stop counting for Google

The owner's card, 28 Dec: "Yes, one site per game" (YGO, SWU, Fab, Gundam cards and release-date product pages hidden from Google only;
links between our sites stop counting; all stay open, and it can be undone). Why: a dozen of our sites carry the same prices of the same
products and mostly link to each other, and Google has taken most of them out whole. That this is the cause is our best reading, not proven.

- **Links between our own sites are `nofollow`** (`/our-sites`). They look and work the same for people. Rift Compare's change waits for
  February (its release push). Undo: take `nofollow` off again; the tests that pin it say where.
- Nothing else here changes.

## 2026-12-28 · Premium, quieter (owner)

"i feel like premium has too much now and looks way too flashy. I want it more subtle and the same vibe as mtgstocks". Newer than, and in
place of, the gradients, medals and graphics of 25 Dec. The same change on every site.

- **Header:** plain "Premium" text with a small arrow. The menu is one column of about ten names, a line, then "See Premium plans". The other
  tools are one press away, on the plan page, the dashboard and along the top of every tool.
- **Plan page:** a headline, two lines, the billing switch and four flat cards. Only Gold has a solid button. The full comparison is folded under
  the cards, and the questions are down to four. The art, the photo fan, the ribbon, the medals and "What's inside" are gone.
- **Home page:** one tool, two real rows and two faded ones, one button. No tabs.
- **Dashboard:** a plain heading, and the tools as a list of names.
- **The header's own Premium link** below the menu's width is plain text; its gold pill and star, and the bordered box around "Premium", are gone.
- Plans, prices, what each plan includes, checkout, and every address are unchanged. `tests/premium-quiet.test.ts` keeps the look.

## 2026-12-28: Louder ads on the sites that are not about trading cards

Owner: "For our non-TCG websites, I think we need to go hard on the ads. Go much, much harder on all of the ads ... So much more pop-ups, much more everything.
Whereas for our TCG websites, let's not do that", and the same day "we don't want to hurt the Google ranking ... Or like ChatGPT ... we probably shouldn't have a
timer on it. And they should also look much nicer". The same change is on Compare Empire, ScentCompare, BrickCompare, FigureCompare, CamCompare and WargameCompare.

- **Top shelf** (`TopShelf.tsx`, tag `top-ebay`): one eBay row under the header on every page. 112px on a phone, 90px on a computer, reserved in the server HTML, so
  the page's own heading still starts on the first screen and nothing moves.
- **"Suggested for you"** (`SuggestPanel.tsx`, tag `suggest-ebay`): products like the ones the visitor opened, else the popular ones. A tab at the side on every page; it
  opens itself on pages 2, 5, 9 and 14 of a visit, and on a computer's first page after a screen of scrolling. Minimise holds for the visit, "Don't show again" for good.
- **Where the limit is:** it never opens itself on the first page of a phone visit, because Google marks down a page that covers itself for people arriving from
  search on a phone. Most visitors see one page, so there the shelf does the work. No timer, no backdrop, never over a buy button or while typing, never Amazon
  (its terms), never for Premium members. Account, legal and contact pages have neither.
- Back on: the block above the footer. The shelf and panel use the same eBay tiles the import already holds: no new eBay calls.
- The older takeover, corner deals card and phone dock stay off: the panel took their place.
- Reading it: `suggest` events (k: shown, open, minimise, close, click) and the two tags in eBay's report. No earnings are promised: these sites' audiences are small.

Off switches: `TOP_SHELF_ON` and `SUGGEST_ON` in `src/components/MoreAds.tsx`. Tests: `tests/more-ads.test.ts`.

## The quick view opens on eBay's listings (2026-12-28)

Bill, 28 Dec: the listings "should be at the very, very top of the quick view … on the right side, and they should be above the price rows …
and then you have all the price history, and then you have the price row". This reverses "No ad tiles above the quick view's prices"
(2026-12-22) for the quick view only.

- **Computer:** photo, name, the cheapest price with its store, and the stock line on the left. On the right eBay's live listings (this kit's
  own first, then other kits of its game, up to eight), the price history as a 110px line, then the price rows. A phone stacks the same order.
- With no listing the block is one slim tagged "Search eBay" line and claims no price. No history, no chart. No TCGplayer here.
- Same stored listings, same tag (`quickview-ebay-more`), no eBay call. The server HTML of every page is unchanged.

## Warhammer 2027 releases guide, and scroll-driven blocks in guides (2026-12-29)

Bill, 29 Dec: new-year guides on every site, "make them really cool, dynamic, like have some scroll animations". `/<region>/guides/warhammer-2027-releases`
gives only dates Games Workshop has confirmed, each with its source, and says which armies have none. The savings per game (`gapBySystem`) are
computed from the region's prices each day.

- The blocks (`src/lib/story.ts`, `src/app/story.css`) are plain HTML and CSS scroll timelines: no script, readable without motion, still for
  reduced motion.
- Update the page when Games Workshop dates Codex: Blood Angels or shows a new roadmap (it opened 2025 and 2026 with a January show).

## 2026-12-29 · The home page shows what the site does while you scroll, and the search box can be tried with a tap (owner)

"when you scroll down, it visually like shows you like what our website does ... like the price rows and everything in a very, very like very cool
dynamic visual way", and "some suggestions in the search bar for people to click on ... it kind of auto fills it".

- `components/home/PriceStory.tsx`, right after the ads under the hero: one still stage, four steps set by the scroll (`use-moving-stage.ts`). A
  search is typed, the shops' prices arrive, they fall into order with the cheapest on top, then the price line draws. It answers "is this a shop?"
  by showing: you buy from the store, never from us.
- Every figure is real and in the shop's own currency: a product four or more independent shops have in stock today, five of them spread from the
  cheapest up (none over 1.6 times it, so the gap is not flattering), and its recorded daily prices. No eBay or Amazon price is in it. No
  such product in a market: no section.
- Only opacity and transform move (the line is revealed by a clip). Nothing is pinned under reduced motion or in a window it does not fit: the steps
  are buttons then. The scene is hidden from screen readers; the four steps and the link to all the prices are words in the HTML.
- `components/home/SearchTries.tsx`: up to four searches under the hero's box. A tap types one letter by letter, as keys would, so the box's own list
  opens. It never sends the search. On a phone the box is not focused, because the keyboard would cover the list.
- Counted as `home_moving` `story:step:N`, `story:open` and `story:try:N`. The shared files are the same on every site; `story-site.tsx` and
  `HomeStory.tsx` are each site's own. `tests/price-story.test.ts`.
- Here: the hero's search list sits in its form instead of being fixed to the screen: the hero's scroll motion had moved it over the box once the page was scrolled.
- The "Suggested for you" card does not open itself over the story's prices, as over a buy button (`.ps-scene` in `SuggestPanel.tsx`, the same file on the six
  non-card sites); it opens right after, and its tab stays.

## 2026-12-29 · The scroll story sits after the ads and the products (owner)

"the scroll through demo should come after and all the ads and everything should still be the main focus on the homepage"

- `HomeStory` moves from right under the hero to below the ads, the moving prices, the product rows and the guides, just above the page's closing
  text and questions. This replaces the place given in the entry above. The story itself and the searches under the search box are unchanged.
- Never put it above an ad, a price row or a product row again. `tests/home-story-place.test.ts`.

## 2026-12-29 · Amazon's API is shared out by buy clicks (owner)

Bill: "We should give the API based on the ratio of buy clicks a site gets." Every site shares one Amazon allowance per country, and
since about 8 December Amazon sizes it by what the API's links sell. The 28 days to 28 December set each site's share of about 3,300
US calls and 1,000 calls in each other country (searches in one import plus price calls in one build). Here: US 150 searches and 60 price calls, 35 and 30 elsewhere (was 100/20 everywhere).
The numbers are ceilings: an environment variable can only lower them, and prices, matching and links work as before. This replaces the
splits of 2026-11-19 and later. To change it, take fresh buy-click totals for all sites and change every site together.

## 2026-12-30 · Price charts: 1 and 7 days free, the full history is Premium (owner)

Bill: "for non-premium accounts, they can only see like a 1-day change and a 7-day change. Whereas for premium users, they get the full
price history data. So the site should default to a 7-day change", and a press on 30 days, 3 months or All should "show like, get premium now".

- Every chart opens on 7 days, for members too. 30D, 3M and All are shown with a small padlock; a press opens one quiet line in place with a
  link to `/premium?from=price_history`. It never opens by itself. A range the record cannot fill yet is not offered (3M needs more than 91
  recorded days), and a product with a week or less has nothing locked. Rules: `src/lib/history-access.ts`, `components/HistoryRanges.tsx`.
- Pages and the quick view's data are one CDN copy for everyone, so they carry only the last week and the number of recorded days. A member's
  browser asks for the rest from its own CDN-cached route. The lock is on the page, like the Gold tools: the record itself is no secret.
- **The paid ranges draw the shops' own prices only**, never eBay's or Amazon's: their terms do not let us sell their data.
- Market index charts, a member's own collection chart and guide texts are not changed.

## 2026-12-30 · The item page follows the quick view (owner)

"I want that structure for our item pages as well. Right now we have the best price on the item page. I don't like that ... We don't need to
have that there. Yeah, have the same format, please."

- Left: the photo and the name, the price alert. Right: eBay, the price history, then the price rows. A
  block with nothing in it is not drawn. A phone reads one column: product, eBay, history, alert, rows.
- The best-price box and the jump links are gone. The one-line answer under the name stays (search and AI assistants quote it), with one link
  down to the price rows.
- The listings are the quick view's own blocks and data: no new call to eBay, never a price row, a rank or "the cheapest".
- Unchanged: addresses, titles, the h1, JSON-LD, the order of the price rows.
- `tests/item-page-order.test.ts`.

## 2026-12-30 · Premium opens at once, a dashboard anyone can see, and a 7-day trial (owner)

"if I hover over it, it should have the drop down, yes, but if I click on it, it should take me to the page"; "Let's give people a 7-day trial ...
we can just say like $0 today"; "a premium dashboard that even non-premium users can see ... a really cool scroll animation"; "it just says my
watches. It doesn't have any details there."

- The header's Premium is a plain link to `/premium` for everyone. A mouse over it still shows the list; a visitor's Silver lines there open that
  feature on the dashboard, which says what it does and how to get it.
- `/premium` opens with the trial button, then every feature with its icon, then the scroll show (`components/plans/PremiumShow.tsx`): one feature
  at a time on a still stage, moved by opacity and transform (soft focus on a computer only), drawn plainly under reduced motion. Its figures are the shops' own prices.
- The trial is 7 days, card required, one per person, on Silver and Gold, given by RiftCompare's shared checkout, which also tells us when an
  account has had it. This replaces "no trials" (11 December).
- Locked controls lead straight to `/premium`. The signed-out alerts page says what alerts do, what is free and both ways in. One line about
  Premium follows a set alert (and the deals list, where there is one). No new pop-up.
- The collection is free, so it is no longer sold as a Premium feature. `tests/premium-open.test.ts`.

## 2026-12-30: Premium in the phone menu opens the page

The live check after the Premium release found that on sites whose phone header has no Premium link, pressing "Premium" in the phone menu
still only opened a list. The owner asked for the page ("if I click on it, it should take me to the page"), so the word is now a link to
`/premium` and only the arrow beside it opens the list (`PremiumMenuList`, `tests/premium-menu-phone.test.ts`).

## 2026-12-30: A free day of Premium for coming back (owner)

Bill: "we need a better loyalty system [...] there should be like a progress bar towards like 1 day of premium, and they can claim it".

- One slim row (`components/plans/DayBar.tsx`) shows the points toward a day of Premium, today's check-in and the claim: on the home page under the
  ads, on the account page and on the Premium pages. 28 points is a day (seven check-ins in a row), one a week at most. The rules live with
  the shared account service (TCGEmpire `lib/loyalty.ts`, DECISIONS.md same date); this site only draws them and keeps no balance.
- `DayBar.tsx` and `day-bar.css` are the same file on every site with accounts; only `day-bar-adapter.ts` differs. Change all of them.
- Nothing opens by itself and nothing is checked in without a press. The page is served with the signed-out row, and every state is as tall.
  The answer is kept in the browser for an hour, so it costs at most one request an hour and only for someone signed in. A dot on the
  account link says today's check-in is waiting.
- Points are never given for pressing an eBay, Amazon or TCGplayer link: Amazon's programme bans it and eBay has not approved it.
- `tests/day-bar.test.ts`.

## 2026-12-30 · No page spotlights the best price or the store that has it (owner)

"we should not have like an area saying like just specifically spotlighting the best price, like buy from, like cheapest at this site [...] It should be like
a non-biased price row where you have all the price rows, and we still just have eBay and TCG Play at the very top [...] I think it should be like global
standard."

- Gone everywhere: a box, sticky bar, button, tile line, answer sentence, FAQ answer, share text or link picture that names one store as the cheapest.
- In their place: "From $X · N stores" and a link to the price rows. On a phone the bar at the bottom says "See all prices" and goes to the rows.
- Kept: the rows themselves with the small Best price tag, paid rows on top, lists of deals on several products, carts and basket plans, price alerts.
- Expect fewer one-tap clicks to stores from the release date: the short cuts to one store are gone. It is not a fault.
- `tests/no-price-spotlight.test.ts`.

**Later the same day.** The compare pages' FAQ still named the store with the lowest price (`lib/compare-pages.ts`): it now gives the price and points to the
product's own page, where every store has a row.

## 2026-12-30 · The Premium page has one order (owner: "the scroll organisation is messy")

Every feature was told twice before the plans, and the plans started more than six screens down on a computer. The page is now, on every site:

- The offer with the price note; "What Premium does"; the four plans; "Not ready for a plan?" (the ways in without one); "Every feature, by plan" with the
  folded comparison under it; the questions. One heading each, one gap between them.
- The scroll show keeps the list of its features in view and changes only what is inside one still card. One feature leaves before the next arrives, and each
  takes about half a screen of scroll. A screen under 620px high, no scripts or reduced motion: plain cards one under the other.
- `PremiumShow.tsx` and `show.css` are the same files on every site (OP Compare's import differs). `tests/premium-open.test.ts` pins the order.

## 2026-12-30 · Our widgets' credit line is our name, nofollow

Google counts a keyword-rich, followed link handed out inside a widget as link spam, and every snippet we gave away had one ("X price on
WargameCompare"). The line under each widget now names only WargameCompare, with `rel="nofollow"`, and so does the store badge. It still brings readers; it no
longer asks search engines for anything. Links worth having come from pages people quote, not from widgets.

## 2026-12-31 · A fast scroll speeds the home page's scroll animations up and skips none (owner)

"if I scroll relatively or moderately fast then it skips a lot of the animations which sucks - it should just speed it up but not skip them".
Measured: even a steady 500 pixels a second showed step 1 and then nothing until the scroll rested, because a passing scroll was kept from
changing anything (2026-12-29) and then went straight to the last. That rule is gone.

- `components/home/use-moving-stage.ts` (the same file on every site): the steps follow the scroll one after another, up or down, none left out.
  When the scroll is quicker than they are, every animation on the stage runs quicker (its playback rate, at most 6 times, no step under 240 ms)
  and is back at its calm pace once it has caught up. A tap still goes straight there; reduced motion is unchanged.
- The stage stands still a little longer (56% of a screen for a step of the story, was 42; 44% for a board of moving prices where there is one,
  was 38), so that a quick scroll has room for all of them.
- The story's search results had been there before the search was typed (the CSS variable they wait for was out of their reach). They now arrive as
  it is typed, and the typing is a fifth quicker.
- Checked at 500 to 5,000 pixels a second, with thumb flicks on a slowed phone and with a wheel: every step shows up to about 1,500 a second and
  on repeated flicks. A single sweep of three or more screens a second can carry the stage off the screen before its last step.
  `tests/price-story.test.ts`.

## 2026-12-31 · Google reads a short list; every other engine keeps every page (owner: "less is more")

- Bill: "lets cut down on stuff to make our SEO better - less is more". We listed 2,423 addresses in five countries; Google showed 71 of them in 28 days.
- `lib/google-core.ts` now decides what Google is asked to read: the US in full for hubs, guides, games, factions and the box kinds people look up by name
  (Combat Patrols, starter sets, army sets), and every other country's home page. About 115 addresses.
- The rest say noindex to Google by name only. They stay live, linked and in the full list IndexNow sends to Bing and the others (`sitemapPart`);
  `/sitemaps/*` serves `googleSitemapPart`. Hreflang names only copies Google may read.
- The rule reads the page's type and country, never stock or price, so a page does not flip in and out.
- Off switch: `GOOGLE_CORE_ONLY = false`. Read on 10 and 24 January. `tests/google-core.test.ts`.

## 2027-01-01: The region row is on the phone home page (owner)

Owner: "On mobile phone we should include the region switcher on the home page to pick a region".

- It replaces the phone rule that hid the row (26 November and 21 December, to cut clutter above the products): one line under the
  search, flag and code, every region in view, no second row and no sideways scroll.
- `globals.css` `region-strip` is the same block on every site; the header keeps its own region menu. Nothing changes at 640px and up.
  `tests/phone-region-row.test.ts`.

## 2027-01-01: 20% off the first year of Premium until 10 January (owner)

Owner: "lets give a new year discount for premium".

- 20% off the first 12 months of a new Silver or Gold plan, monthly or yearly, after the free trial. Silver US$4.79 a month or US$39.99 a
  year, Gold US$7.99 or US$63.99, then the normal price. Not Diamond, not passes, not a member's change of plan.
- It ends at midnight US Pacific after 10 January 2027 and switches itself off (`lib/premium-sale.ts`, the same file on every site). Pages
  are stored for hours, so the browser reads the clock (`components/plans/sale.tsx`).
- Why 20%: it brings back last year's yearly price without going under what members who joined before 1 January pay.
- RiftCompare's checkout takes it off for this site, so this must not go live before RiftCompare's. `tests/premium-sale.test.ts`.

## 2027-01-01: Silver's next price rise is 1 March 2027, and product pages say what Premium does (owner)

Owner: "lets get more people to pay for premium. Also the prices should have increased by now. Can we schedule the next price increase for
March 2027 please?" He set the month; the figures and the day are ours, and the 1 January rise (to US$5.99 / 49.99) did happen on time.

- From 1 March 2027, 00:00 Sydney, a NEW Silver member pays US$6.99 a month or US$59.99 a year, and a Month Pass is US$7.99 (it must cost more
  than a month of the plan). Gold, Diamond and the other passes stay. Nobody already paying is re-priced.
- It happens by the clock, with no release that day: `lib/plans.ts` (the same file on every site). RiftCompare's checkout charges for this site by the same clock.
- The note about it shows from 1 to 28 February only. Two months of "going up soon" is noise, and January already has the New Year offer.
- Why so few paid: the plan page sells, but hardly anyone saw it (RiftCompare 42, MTG Compare 33, DexCompare 28 visitors in two weeks). Most
  visitors only see a product page, so one quiet line sits under its price rows (`PremiumLine at="item"`). Never above a price, no pop-up, gone
  for a member.
- `premium_press` in Vercel counts a press on any Premium link, with where it was. Google's count misses visitors who refuse its cookies.
- Read two weeks after it goes live: presses, visits to /premium, checkouts. No presses on the line, and it goes. `tests/premium-item-line.test.ts`.

## 2027-01-01: Hidden from Google no longer means hidden from Brave and Claude

Owner, 1 Jan: "we need to capture all of these AEO opportunities". A page held back from Google alone carried
`<meta name="googlebot" content="noindex, follow">`. Brave, one of the indexes Claude answers from, has no sitemap or IndexNow: it meets
pages through its own browser, and that code (`brave/web-discovery-project`) throws away a page when the letters "noindex" stand anywhere
in its `<head>`, without asking which engine they name. Read live the same day: seen on our other sites; this one builds the same tag.
The tag now says `none`, Google's documented short form of `noindex, nofollow`. Google's answer is the same, the page stays out; the only
difference is that it no longer follows that page's links, and the pages we want in Google are linked from the home page and the
sitemap. Not a header (`X-Robots-Tag: googlebot: noindex`): we could not confirm that Bing reads the name in it. Brave still has to meet
each page, so this opens the door and promises nothing. Undo: write `{ index: false, follow: true }` back.

## 2027-01-01: The March rise is 30%, and it is said now with what waiting costs (owner)

Owner: "we should make this price rise quite significant as well. We should make it like a 30% price rise. ... it's called cost of delay. So people are
more incentivized to pay for something now if there is a cost for the delay", and "maybe we should say like, we'll be increasing the price every 3 months,
every quarter". This replaces the figures and the February start in the entry above.

- From 1 March 2027, 00:00 Sydney, a NEW Silver member pays US$7.79 a month or US$64.99 a year (30% more on both), and a Month Pass is US$8.99 (it must
  cost more than a month of the plan). Gold, Diamond and the other passes stay. Nobody already paying is re-priced.
- The note on the plan page shows from now until that day: today's price, the March price and day, and what waiting costs over a year (US$21.60 on the
  monthly plan). One quiet line, no countdown, no pop-up. Its figures are worked out from the prices (`RISE_HEADLINE`, `RISE_LINE`).
- It says the price for new members goes up every three months. That must stay true: the next rises are due 1 June, 1 September and 1 December 2027, and each
  is set before the one ahead of it happens. If a rise is ever skipped, take the sentence out the same day.

## 2027-01-02: The free day leads to a plan, and a padlock is one press from the free trial

Bill, 2 Jan 2027: "I like the retention idea ... check in to get like a day of premium. But we also want to try to get more people to pay for
premium because that's our stable source of income ... do everything in our power to, you know, get people to pay for premium."

- **A free day that ends somewhere.** While an earned day or a pass is on, the check-in row names its end and, once today's check-in is done,
  offers "Keep it" with the price after the free days, straight to checkout. When it is over one quiet link stays until the next one opens. The
  member's own Premium page has the same button at its top. Checkout already took these members, with the trial; no page had told them.
- **One press from a padlock.** The offer under a locked chart range starts the free trial itself (`plans/trial-start.tsx`), with "See plans"
  beside it. It used to open /premium, where the same button waited. An account that has had its free days is no longer told "7 days free" there.
- **Nothing more is given away.** The day still takes 28 points, one a week, never for a member on a plan. No pop-up, no email. Presses are
  counted as `nudge:free-day` and `gate:price-history`. `tests/keep-the-day.test.ts`.

## 2027-01-02: eBay and Amazon always open the price rows; one "View deal" button

Bill, 2 January 2027: "EVEN IF THERE ISNT A PRICE - THE TOP THREE ROWS SHOULD BE 1. TCGPLAYER, 2. EBAY, 3. AMAZON - AND IF THERE IS NO PRICE JUST MAKE THE BUTTON SAY
"CHECK ON XXX"", "ALL OTHER VIEW DEALS SHOULD BE GREY - BUT THE EBAY AND TCG PLAYER AND AMAZON ONES ARE GREEN", on all our sites. TCGplayer does not sell what this
site compares, so here it is eBay, then Amazon.

- Both rows are always drawn, each a tagged link; with no price the button says where it goes and no number is made up.
- Wayland Games stays last, under the stores, with a grey "Check on Wayland" button.
- One button, two colours, same words: `lib/buy-button.ts`, pinned by `tests/three-rows.test.ts`. Green is no claim of being cheapest: the small tags still say that.

## 2027-01-02: small region switches where prices are read

Bill: "there should be some more small areas that helps the users switch regions in our websites". The header and the home page had the switch; someone who
landed on a list, an item or a quick view had to scroll back up for it. `src/components/RegionLine.tsx` is one line, a flag and the region's name with the browser's own
menu behind it, and it now stands on lists, by the price rows, in the quick view and in the footer wherever one was missing. It is 3 files here.

- The choices are the site's own `REGION_LIST`: a region added or closed changes every switch with no edit.
- It uses the header's own way of switching, so the pick is remembered and the page reprices or moves to the same page in that region.
- Never a pop-up, a banner or a heading, and no price is converted. 32px to the eye, 44px to a finger.

## 2027-01-02: Visitor counting starts when a person does something

Bill: "whats going on today? This is a huge issue can we fix please? I cant sustain this amount of cost"; "make sure you fix the other sites too". On 1 January a fleet of
robots running real Chrome opened some 200,000 TCG Prices card pages; each fired paid Vercel Web Analytics events, US$25 in a day. Of its sampled visits 73,000
loaded a page and 177 ever moved a mouse, scrolled, tapped or typed.

- `components/HumanAnalytics.tsx` and `lib/human-visit.ts` (the same files on every site) load Vercel's script only at the first real tap, key, scroll or mouse
  move. What came before (the page view, its source, test exposures) is held and sent then. A tab sends at most 300 events.
- Nobody is blocked and no link, tag, price or page waits for it. A person who leaves without touching anything is no longer counted, so visitor numbers step down
  on the day this goes live; buy clicks do not. Compare rates across that day with care.
- `tests/human-analytics.test.ts` fails a bare `<Analytics>`.

## 2027-01-02: the visitor counting fix went out at once

Owner, 2027-01-02: "make urgent releases just in case our other sites get flooded tomorrow". So the change that makes visitor counting
wait for a real person was released out of turn, with `[owner-now] [urgent] [deploy]`, instead of riding the next price release. That yes
covered this one release only.

## 2027-01-02: Vercel counts buy clicks only

Owner: "I only care about the buy-click events really. So can we remove all of the useless analytics across all of our websites so that it's only the
buy-click events that are showing through Versal analytics?" Vercel bills every page view and event, and buy clicks were under 2% of them.

- `lib/human-visit.ts` `KEEP_EVENTS` (`buy_click`, and `buy_product`, the same click with its product named) is the whole list. `guardCalls` stands in front
  of Vercel's `window.va`, so every other `track()` call is dropped in the browser and costs nothing; the calls themselves were left in the code.
  `COUNT_PAGE_VIEWS` is false: page views and visitors are no longer counted. Turning it on counts people who did something again.
- A server-side `track()` would skip that gate, so there is none (`tests/human-analytics.test.ts`).
- What stops: visitor and page view numbers, A/B test results (they need the "seen" event), visit steps, page speed, AI referrals, search words, ad views.
