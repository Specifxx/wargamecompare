"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { formatPrice, type Region } from "@/lib/regions";
import { WallView } from "./list/WallView";
import { OutboundLink } from "./OutboundLink";

type Row = [string, string, string, string, string, number | null, number, number, number | null, string | null];

const norm = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Price caps offered as buttons, minor units of the region's own currency. */
const CAPS = [2500, 5000, 10000];

/**
 * Client-side search over /api/index/<region> (one CDN-cached file per region). On the search page the filters live in the URL's
 * query string. On a hub (`fixed`: this game, army or kind of kit) the server's own grid (`children`) shows until a filter is touched,
 * and only then is the file read.
 */
export function Search({
  region,
  systems,
  factions,
  types,
  ebayBase,
  ebayBrowse,
  suggest = [],
  fixed,
  total,
  children,
}: {
  region: Region;
  systems: [string, string][];
  factions: [string, string][];
  types: [string, string][];
  ebayBase: string;
  ebayBrowse: string;
  /** Where to go when nothing matches: the region's own lists (deals, new releases, the biggest games). */
  suggest?: { href: string; label: string }[];
  /** A hub's own list: these never change and are not offered as filters. */
  fixed?: { system?: string; faction?: string; type?: string };
  /** How many the hub lists, said until a filter is touched. */
  total?: string;
  children?: ReactNode;
}) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [q, setQ] = useState("");
  const [system, setSystem] = useState(fixed?.system ?? "");
  const [faction, setFaction] = useState(fixed?.faction ?? "");
  const [type, setType] = useState(fixed?.type ?? "");
  const [under, setUnder] = useState(false);
  const [cap, setCap] = useState(0);
  const [touched, setTouched] = useState(!fixed);
  const [stock, setStock] = useState(true);
  const [sort, setSort] = useState("relevance");
  const [shown, setShown] = useState(60);
  // BUG-04 (DexCompare mobile review, 2026-12-02): the game, army and type choices hide behind a "Filters" button, so the results
  // start on the first screen, on every window since 2026-12-25.
  const [read, setRead] = useState(false);
  const sheet = useRef<HTMLDialogElement>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const picked = (system && !fixed?.system ? 1 : 0) + (faction && !fixed?.faction ? 1 : 0) + (type && !fixed?.type ? 1 : 0);
  const activeFilterCount = picked;
  const typeName = new Map(types);
  const factionName = new Map(factions);

  useEffect(() => {
    if (fixed) return;
    const p = new URLSearchParams(window.location.search);
    setQ(p.get("q") ?? "");
    setSystem(p.get("system") ?? "");
    setFaction(p.get("faction") ?? "");
    setType(p.get("type") ?? "");
    setRead(true);
  }, [fixed]);

  // The search page reads the index at once, a hub on the first touch.
  useEffect(() => {
    if (!touched) return;
    fetch(`/api/index/${region}`)
      .then((r) => r.json())
      .then(setRows)
      .catch(() => setRows([]));
  }, [region, touched]);

  useEffect(() => {
    setShown(60);
    // Not before the address has been read: the first pass would wipe ?q= from it.
    if (fixed || !read) return;
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (system) p.set("system", system);
    if (faction) p.set("faction", faction);
    if (type) p.set("type", type);
    const s = p.toString();
    window.history.replaceState(null, "", s ? `?${s}` : window.location.pathname);
  }, [fixed, read, q, system, faction, type, stock, under, cap, sort]);

  const results = useMemo(() => {
    if (!rows) return [];
    const words = norm(q).split(" ").filter(Boolean);
    const out = rows.filter((r) => {
      if (system && r[2] !== system) return false;
      if (faction && r[3] !== faction) return false;
      if (type && r[4] !== type) return false;
      if (stock && !r[6]) return false;
      if (under && (r[8] ?? 0) < 10) return false;
      if (cap && (r[5] == null || r[5] > cap)) return false;
      if (!words.length) return true;
      const n = norm(r[1]);
      return words.every((w) => n.includes(w));
    });
    if (sort === "price") out.sort((a, b) => (a[5] ?? 1e12) - (b[5] ?? 1e12));
    else if (sort === "saving") out.sort((a, b) => (b[8] ?? -1) - (a[8] ?? -1));
    return out;
  }, [rows, q, system, faction, type, stock, under, cap, sort]);

  // How many would match with sold-out kits included: a forgiving way out of "0 results" when "In stock only" hid them.
  const soldOutMatches = useMemo(() => {
    if (!rows || !stock || results.length) return 0;
    const words = norm(q).split(" ").filter(Boolean);
    return rows.filter((r) => (!system || r[2] === system) && (!faction || r[3] === faction) && (!type || r[4] === type) && words.every((w) => norm(r[1]).includes(w))).length;
  }, [rows, stock, results.length, q, system, faction, type]);
  const filtered = Boolean(picked || under || cap);
  const clear = () => {
    setSystem(fixed?.system ?? "");
    setFaction(fixed?.faction ?? "");
    setType(fixed?.type ?? "");
    setUnder(false);
    setCap(0);
    setStock(true);
    if (fixed) {
      setQ("");
      setSort("relevance");
      setTouched(false);
    }
  };
  const touch = () => setTouched(true);
  const openSheet = () => {
    touch();
    setFiltersOpen(true);
    sheet.current?.showModal();
  };
  return (
    <div>
      <div className="deck-bar" role="group" aria-label="Filter and sort">
        <label className="deck-search">
          <span className="sr-only">Search</span>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM16 16l4 4" /></svg>
          <input type="search" value={q} onChange={(e) => { touch(); setQ(e.target.value); }} placeholder={fixed ? "Find in this list" : "Search kits, paints, codexes…"} autoComplete="off" />
        </label>
        <div className="deck-steps">
          <button type="button" className="deck-all" aria-haspopup="dialog" aria-expanded={filtersOpen} onClick={openSheet}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 8h9m6 0h1M4 16h2m6 0h8M13 8a3 3 0 1 0 6 0 3 3 0 0 0-6 0zM6 16a3 3 0 1 0 6 0 3 3 0 0 0-6 0z" /></svg>
            Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
          </button>
          <button type="button" className="deck-price" aria-pressed={touched && stock} onClick={() => (touched ? setStock((v) => !v) : touch())}>In stock only</button>
          <button type="button" className="deck-price" aria-pressed={under} onClick={() => { touch(); setUnder((v) => !v); }}>10% under RRP</button>
          {CAPS.map((c) => (
            <button key={c} type="button" className="deck-price" aria-pressed={cap === c} onClick={() => { touch(); setCap((v) => (v === c ? 0 : c)); }}>
              Under {formatPrice(c, region).replace(/\.00$/, "")}
            </button>
          ))}
        </div>
      </div>
      <dialog ref={sheet} className="deck-sheet" aria-label="Filters" onClose={() => setFiltersOpen(false)} onClick={(e) => e.target === e.currentTarget && sheet.current?.close()}>
        <div className="deck-panel">
          <div className="deck-top">
            <p>Filters</p>
            <button type="button" onClick={clear}>Clear all</button>
          </div>
          {!fixed?.system && !fixed?.faction && (
            <label>
              Game
              <select value={system} onChange={(e) => setSystem(e.target.value)}>
                <option value="">All games</option>
                {systems.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
          )}
          {!fixed?.faction && factions.length > 0 && (
            <label>
              Army
              <select value={faction} onChange={(e) => setFaction(e.target.value)}>
                <option value="">All armies</option>
                {factions.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
          )}
          {!fixed?.type && (
            <fieldset>
              <legend>Kind of kit</legend>
              <div>
                {types.map(([v, l]) => (
                  <button key={v} type="button" className="deck-price" aria-pressed={type === v} onClick={() => setType(type === v ? "" : v)}>{l}</button>
                ))}
              </div>
            </fieldset>
          )}
          <div className="deck-done">
            <button type="button" className="btn-primary" onClick={() => sheet.current?.close()}>
              {rows ? `Show ${results.length.toLocaleString("en")} ${results.length === 1 ? "kit" : "kits"}` : "Show the kits"}
            </button>
          </div>
        </div>
      </dialog>
      <div className="deck-status">
        <p className="tabular" aria-live="polite">
          {!touched ? total : rows ? <><b>{results.length.toLocaleString("en")}</b> {results.length === 1 ? "result" : "results"}</> : "Loading…"}
          {touched && (filtered || (fixed && (q || !stock))) && <button type="button" onClick={clear}>Clear</button>}
        </p>
        <div>
          <select aria-label="Sort" value={sort} onChange={(e) => { touch(); setSort(e.target.value); }} className="deck-sort">
            <option value="relevance">Most stocked</option>
            <option value="price">Cheapest</option>
            <option value="saving">Biggest saving</option>
          </select>
          <WallView />
        </div>
      </div>
      {!touched || (fixed && !rows) ? <div className="deck-list">{children}</div> : null}
      {touched && (rows || !fixed) && (
      /* The results area keeps its height while the index loads, so nothing below it jumps when the results arrive. */
      <div className="deck-list min-h-[70vh]">
      {!fixed && q && (results.length > 0 || !rows) && (
        <div className="ad-box mb-6 flex flex-wrap items-center gap-3 px-4 py-3">
          <p className="flex min-w-0 flex-1 items-center gap-2 text-sm font-semibold">
            <span className="ad-pill">Ad</span> <span className="truncate">“{q}” on eBay, new and Buy It Now</span>
          </p>
          <OutboundLink href={ebayBrowse.replace("QUERY", encodeURIComponent(q))} rel="sponsored nofollow noopener" retailer="eBay" placement="browse-ebay" className="btn-ad">
            Check on eBay
          </OutboundLink>
        </div>
      )}
      <div className="kit-wall">
        {results.slice(0, shown).map((r) => (
          <Link key={r[0]} href={`/${region}/p/${r[0]}`} prefetch={false} data-qv={r[0]} data-qv-region={region} data-qv-name={r[1]} data-qv-img={r[9] ?? undefined} data-k={r[4]} className="kit">
            <div className="kit-i">
              {r[9] ? <img src={r[9]} alt={r[1]} loading="lazy" decoding="async" className="kit-im" /> : <div className="kit-ph">{typeName.get(r[4]) ?? r[4]}</div>}
              {r[8] != null && r[8] >= 5 && <span className="kit-off">{r[8]}% under RRP</span>}
            </div>
            <div className="kit-b">
              <h3 className="kit-n">{r[1]}</h3>
              <p className="kit-h">{(r[3] && factionName.get(r[3])) || typeName.get(r[4])}</p>
              <p className="kit-r">{r[5] != null ? <><small>From</small> <b>{formatPrice(r[5], region)}</b></> : "No price while sold out"}</p>
              <p className={r[6] > 0 ? "kit-s" : "kit-s kit-gone"}>
                {r[6] > 0 ? `In stock · ${r[6]} of ${r[7]}` : r[7] ? `Sold out · all ${r[7]}` : "Not in stock"}
                {r[7] === 1 ? " store" : " stores"}
              </p>
            </div>
          </Link>
        ))}
      </div>
      {results.length > shown && (
        <p className="deck-more">
          <button type="button" onClick={() => setShown((n) => n + 60)}>Show more</button>
        </p>
      )}
      {rows && !results.length && q && (
        <div className="ad-box mt-6 p-5">
          <p className="flex items-center gap-2 font-semibold"><span className="ad-pill">Ad</span> Nothing at the stores we compare. Try eBay:</p>
          <OutboundLink href={ebayBase.replace("QUERY", encodeURIComponent(q))} rel="sponsored nofollow noopener" retailer="eBay" placement="browse-empty" className="btn-ad mt-3">
            Check on eBay for “{q}”
          </OutboundLink>
        </div>
      )}
      {rows && !results.length && (
        <div className="mt-8 px-2 text-center">
          <p className="font-display text-lg font-bold">{q ? <>Nothing matches &ldquo;{q}&rdquo;</> : "Nothing matches those filters"}</p>
          <p className="mx-auto mt-1.5 max-w-[46ch] text-sm leading-6 text-muted">
            {q ? "Check the spelling, try fewer words or a box code like 48-75" : "Try fewer filters"}
            {filtered ? ", or clear the filters" : ""}. Or start from one of these:
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {soldOutMatches > 0 && (
              <button type="button" className="chip min-h-10 font-semibold" onClick={() => setStock(false)}>
                Show {soldOutMatches.toLocaleString("en")} sold out
              </button>
            )}
            {filtered && (
              <button
                type="button"
                className="chip min-h-10"
                onClick={clear}
              >
                Clear filters
              </button>
            )}
            {suggest.map((x) => (
              <Link key={x.href} href={x.href} prefetch={false} className="chip min-h-10">
                {x.label}
              </Link>
            ))}
          </div>
        </div>
      )}
      </div>
      )}
    </div>
  );
}
