/** The campaign a tagged link names: short lowercase names only, so nothing typed into an address can end up in our reports. */
export function campaignOf(search: string): { name: string; from: string } | null {
  const q = new URLSearchParams(search);
  const ok = (v: string | null) => (v && /^[a-z0-9][a-z0-9-]{0,29}$/.test(v) ? v : null);
  // a link someone shared from one of our share buttons carries utm_source=share and the kind of page as its medium, with no
  // campaign name: count it as the "share" campaign, so visits that arrive from shares can be told apart (17 Dec 2026)
  if (!ok(q.get("utm_campaign")) && ok(q.get("utm_source")) === "share") return { name: "share", from: ok(q.get("utm_medium")) ?? "other" };
  const name = ok(q.get("utm_campaign")) ?? (ok(q.get("utm_source")) === "sticker" ? "sticker" : null);
  if (!name) return null;
  return { name, from: ok(q.get("utm_source")) ?? "other" };
}

/** How many different days this phone has opened the site, as a coarse group. Never the exact count. */
export function daysBucket(n: number): string { return n <= 1 ? "first" : n <= 3 ? "2-3" : n <= 7 ? "4-7" : "8+"; }
/** Days since the last day this phone opened the site, as a coarse group ("new" when there was none). */
export function gapBucket(prev: string | null, today: string): string {
  if (!prev || !/^\d{4}-\d\d-\d\d$/.test(prev)) return "new";
  const d = Math.round((Date.parse(today) - Date.parse(prev)) / 86400000);
  return d <= 1 ? "next day" : d <= 7 ? "within a week" : d <= 30 ? "within a month" : "longer";
}
