/** A link to share, tagged so analytics can tell shared visits apart. Keeps any #anchor; drops our own old tags. */
export function shareUrl(href: string, medium: string): string {
  try {
    const u = new URL(href);
    for (const k of [...u.searchParams.keys()]) if (k.startsWith("utm_")) u.searchParams.delete(k);
    u.searchParams.set("utm_source", "share");
    u.searchParams.set("utm_medium", medium);
    return u.toString();
  } catch { return href; }
}
/** The kind of page a path is, for the share tag. */
export const pageKind = (path: string) => path.split("/").filter(Boolean)[0] || "home";
