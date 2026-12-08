import { allNameGroups, placeLine } from "@/lib/placeIndex";
import { norm } from "@/lib/text";

export const dynamic = "force-static";

/**
 * Every town, village and resort name the search box can place: [name on screen, Greek name, one line of
 * where it is, the ways it is written as search keys]. From the place index; facts only.
 */
export function GET() {
  const out = allNameGroups().map((g) => [g.n, g.el ?? "", placeLine(g), [...new Set(g.words.map((w) => norm(w)).filter(Boolean))]] as const);
  return Response.json(out, { headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" } });
}
