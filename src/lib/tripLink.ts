/**
 * "Our trip" links: saved places as one short link. Only our own page addresses go in it,
 * as tokens: l.<listing id> or p.<place slug>, joined with "~". Shared by client and server.
 */
export const MAX_TRIP = 20;
export function tripToken(href: string): string | null {
  const l = /^\/listing\/([^/?#]+)$/.exec(href);
  if (l) return `l.${decodeURIComponent(l[1])}`;
  const p = /^\/places\/([a-z0-9-]+)$/.exec(href);
  if (p) return `p.${p[1]}`;
  return null;
}
export function tripTokens(param: string | null | undefined): string[] {
  if (!param) return [];
  return [...new Set(param.split("~").filter((t) => /^(l\.[\w.-]{1,60}|p\.[a-z0-9-]{1,60})$/.test(t)))].slice(0, MAX_TRIP);
}
export const tripHref = (hrefs: string[]) => `/trip?p=${hrefs.map(tripToken).filter(Boolean).slice(0, MAX_TRIP).join("~")}`;
