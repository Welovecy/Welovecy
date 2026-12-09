/** The campaign a tagged link names: short lowercase names only, so nothing typed into an address can end up in our reports. */
export function campaignOf(search: string): { name: string; from: string } | null {
  const q = new URLSearchParams(search);
  const ok = (v: string | null) => (v && /^[a-z0-9][a-z0-9-]{0,29}$/.test(v) ? v : null);
  const name = ok(q.get("utm_campaign")) ?? (ok(q.get("utm_source")) === "sticker" ? "sticker" : null);
  if (!name) return null;
  return { name, from: ok(q.get("utm_source")) ?? "other" };
}
