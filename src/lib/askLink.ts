/** A link that opens Aphrodite: /ask, or /ask?q=Which pharmacy is open tonight in Paphos (the redirect turns it into /?ask=1&q=...). */
export function askFromSearch(search: string): { open: boolean; q?: string } {
  const p = new URLSearchParams(search);
  if (!p.has("ask")) return { open: false };
  // plain text only, one line, same limit as the question box
  const q = (p.get("q") ?? "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, 200);
  return { open: true, q: q || undefined };
}

/** The address without the ask parts, so a refresh or a share doesn't open her again. Campaign tags stay. */
export function withoutAsk(href: string): string {
  const u = new URL(href);
  u.searchParams.delete("ask"); u.searchParams.delete("q");
  return u.pathname + (u.searchParams.size ? `?${u.searchParams}` : "") + u.hash;
}
