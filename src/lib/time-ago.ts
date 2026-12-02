// "X hours ago" for a last-checked time (DexCompare mobile review, BUG-08).
// Pure and dependency-free: a client component imports it.
export function ago(iso: string, now = Date.now()): string {
  const h = Math.max(0, (now - Date.parse(iso)) / 3_600_000);
  if (h < 1) return "less than an hour ago";
  if (h < 24) return `${Math.floor(h)} hour${Math.floor(h) === 1 ? "" : "s"} ago`;
  const d = Math.floor(h / 24);
  return `${d} day${d === 1 ? "" : "s"} ago`;
}

/** The same age in a compact form ("3h ago", "2d ago") for the stock pill, where the full words do not fit on a phone. */
export function agoShort(iso: string, now = Date.now()): string {
  const h = Math.max(0, (now - Date.parse(iso)) / 3_600_000);
  if (h < 1) return "just now";
  if (h < 24) return `${Math.floor(h)}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}
