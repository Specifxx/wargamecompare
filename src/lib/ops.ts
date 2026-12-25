// The site watches itself (the sister sites' rule: the owner is not watching). Pure checks over the data files and a
// fetch of the live site, run every six hours by .github/workflows/ops-monitor.yml (scripts/ops-monitor.ts). A failing
// check fails the run and GitHub emails the owner. A source that cannot be read is "unknown": shown, never a false ok.
// A new scheduled job, external API or limit gets a check here and a test in tests/ops.test.ts.
import { codesNeedingRecheck } from "./store-partner-deals";
import type { AsinStatus } from "./amazon-asins";
import type { EbayFile, Meta } from "./types";

export type Status = "ok" | "warn" | "fail" | "unknown";
export interface Check {
  name: string;
  status: Status;
  detail: string;
}

const H = 3_600_000;
/** The import runs daily again since the relaunch (2026-12-19): a day plus a margin. eBay still searches weekly (a Pacific Monday or Tuesday). */
const DAY = 24;
const WEEK = 7 * 24;

export function checkImport(meta: Meta | null, storeCount: number, now: Date): Check[] {
  if (!meta || !meta.updatedAt) return [{ name: "Price import", status: storeCount ? "fail" : "unknown", detail: "No import has written data/meta.json yet." }];
  const age = (now.getTime() - Date.parse(meta.updatedAt)) / H;
  const out: Check[] = [
    { name: "Price import", status: age > DAY + 12 ? "fail" : "ok", detail: `Last import ${age.toFixed(1)} h ago (daily, refresh-prices.yml).` },
    { name: "Products", status: meta.products < 300 ? "fail" : "ok", detail: `${meta.products} products in data/products.json.` },
  ];
  const stores = Object.entries(meta.stores);
  const failing = stores.filter(([, h]) => !h.ok);
  const share = stores.length ? failing.length / stores.length : 0;
  const longDead = failing.filter(([, h]) => !h.lastOkAt || now.getTime() - Date.parse(h.lastOkAt) > 72 * H);
  out.push({
    name: "Store reads",
    status: share > 0.25 ? "fail" : longDead.length ? "warn" : "ok",
    detail: failing.length
      ? `${failing.length} of ${stores.length} stores failed: ${failing.map(([k, h]) => `${k} (${h.error ?? "error"})`).join("; ").slice(0, 600)}`
      : `All ${stores.length} stores read.`,
  });
  return out;
}

export function checkEbay(ebay: EbayFile | null, enabled: boolean, cap: number, now: Date, pacificToday: string): Check[] {
  if (!enabled) return [{ name: "eBay listings", status: "unknown", detail: "eBay keys not set yet: eBay rows are search links only." }];
  if (!ebay?.updatedAt) return [{ name: "eBay listings", status: "fail", detail: "Keys are set but no eBay pass has written data/ebay.json." }];
  const age = (now.getTime() - Date.parse(ebay.updatedAt)) / H;
  const used = ebay.calls?.[pacificToday] ?? 0;
  return [
    { name: "eBay listings", status: age > WEEK + 30 ? "fail" : "ok", detail: `Last eBay pass ${age.toFixed(1)} h ago.` },
    { name: "eBay calls", status: used > cap ? "fail" : used > cap * 0.95 ? "warn" : "ok", detail: `${used} of ${cap} Browse calls used today (Pacific time).` },
  ];
}

export function checkLive(status: number | null, body: string | null): Check {
  if (status == null) return { name: "Live site", status: "unknown", detail: "The live site did not answer (no connection)." };
  const ok = status === 200 && !!body && body.includes("WargameCompare");
  return { name: "Live site", status: ok ? "ok" : "fail", detail: `GET /uk answered ${status}${ok ? "" : body ? ", without the site's name" : ""}.` };
}

export function checkCodes(now: Date): Check {
  const soon = codesNeedingRecheck(now);
  return soon.length
    ? { name: "Store partner codes", status: "warn", detail: `Re-check at checkout: ${soon.map((c) => `${c.name} hides ${c.hidesOn}`).join("; ")}` }
    : { name: "Store partner codes", status: "ok", detail: "No code needs a re-check this week." };
}

/** The Gold and Diamond tools' files (lib/gold-file.ts, 2026-12-25): people pay for them, so files that stopped being written are red. */
export function checkGold(us: { through: string; rows: unknown[] } | null, now: Date): Check {
  const name = "Premium tool files";
  if (!us) return { name, status: "fail", detail: "No US file: the Premium tool files step of refresh-prices.yml is failing." };
  const days = (now.getTime() - Date.parse(us.through)) / DAY / 3_600_000;
  return { name, status: days > 4 ? "fail" : days > 2.5 ? "warn" : "ok", detail: `${us.rows.length} US rows, ${us.through}.` };
}

/** The Compare Empire family feed (DECISIONS.md "Sites that grow each other"), written by the daily data job. Never a fail:
 *  the sister sites only show less. Missing before the first run after it shipped. */
export function checkFamilyFeed(generatedAt: string | null, now: Date): Check {
  const name = "Family feed (sister sites)";
  if (!generatedAt) return { name, status: "unknown", detail: "data/family/family-feed.json not written yet." };
  const h = (now.getTime() - Date.parse(generatedAt)) / H;
  if (!Number.isFinite(h)) return { name, status: "unknown", detail: "family-feed.json has no readable date." };
  return h > DAY + 50
    ? { name, status: "warn", detail: `Written ${Math.round(h)} hours ago: read the Family feed step of refresh-prices.yml.` }
    : { name, status: "ok", detail: `Written ${Math.round(h)} hours ago.` };
}

/** Amazon's ASIN finder (scripts/amazon-asins.ts) per store. Never red: without access the rows keep their tagged
 *  search links. "refused" is Amazon's 10-sales gate and is expected for weeks, so it stays green with its reason;
 *  only a finder that stopped reporting for two days is amber. */
export function checkAmazon(statuses: Record<string, AsinStatus | null>, now: Date): Check {
  const seen = Object.entries(statuses).filter(([, s]) => s) as [string, AsinStatus][];
  const name = "Amazon ASINs";
  if (!seen.length) return { name, status: "ok", detail: "no Amazon ASIN run recorded yet: the Amazon rows are tagged searches" };
  const stale = seen.filter(([, s]) => (now.getTime() - Date.parse(s.at)) / H > WEEK + 54).map(([r]) => r.toUpperCase());
  const parts = seen.map(([r, s]) =>
    s.state === "ok" ? `${r.toUpperCase()} ${s.known ?? 0} ASINs (${s.waiting ?? 0} waiting)` : s.state === "refused" ? `${r.toUpperCase()} waiting for Amazon API access` : `${r.toUpperCase()} no credential`,
  );
  if (stale.length) return { name, status: "warn", detail: `Amazon ASIN finder last ran over two days ago for ${stale.join(", ")}: check the Refresh prices workflow. ${parts.join("; ")}` };
  return { name, status: "ok", detail: parts.join("; ") };
}
