// Is this week's eBay pass still to run? (2026-12-23)
//
// The eBay keyset is TCG Prices' on every day but one: on a Pacific Monday and Tuesday it leaves 2,800 calls for this site,
// until data/ebay.json shows calls in that week (tcgcompare lib/import/ebay-budget.ts, wargameDue). The scheduled pass asks the
// same question here, so the two agree whatever hour GitHub starts a run. It used to ask "is it Monday in UTC?": the run for
// Monday 21 December was started at 01:30 on Tuesday, so the pass was skipped for the week and the calls were held for nobody.

/** eBay's quota day: the date in Pacific time. */
export const pacificDay = (d = new Date()): string => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(d);

/** A Pacific Monday or Tuesday with no eBay call since that Monday. */
export function weekPassDue(now: Date, calls: Readonly<Record<string, number>> | undefined): boolean {
  const day = new Date(`${pacificDay(now)}T12:00:00Z`);
  const sinceMonday = (day.getUTCDay() + 6) % 7;
  if (sinceMonday > 1) return false;
  const monday = new Date(day.getTime() - sinceMonday * 86_400_000).toISOString().slice(0, 10);
  return !Object.entries(calls ?? {}).some(([d, n]) => d >= monday && n > 0);
}
