import { AIRPORTS, POPULAR, slugOf } from "@/lib/distances";
import { LOCAL, localHref } from "@/lib/local";
import { MONTH_SLUGS } from "@/lib/months";
import { GUIDES, guideHref } from "@/lib/guides";
import { liveUpdates } from "@/lib/updates";
import { updateHref } from "@/lib/updatesMeta";
import { BEACH_HOTELS, hotelsNearHref } from "@/lib/hotelsNear";
import { DISTRICTS, dutyHref } from "@/lib/duty";
import { GOING, goingHref } from "@/lib/going";
import type { MetadataRoute } from "next";
import { BUSINESSES, DESTINATIONS, INTERESTS, PLACES, POIS, PROFILES, isStay, listingHref, placeForPoi, placeHref } from "@/lib/data";
import { absolute, DATA_REVIEWED } from "@/lib/site";
import { quietBiz } from "@/lib/seo";
import { beachAreas } from "@/lib/beachLists";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(DATA_REVIEWED + "T00:00:00Z");
  const paths = [
    "/", "/ask", "/local", ...LOCAL.map((b) => localHref(b.slug)), "/flights", "/winter", "/explore", "/explore/events", "/explore/festivals", "/this-weekend", "/christmas-markets", "/updates", ...liveUpdates().map((u) => updateHref(u.slug)), "/destinations", "/must-see", "/beaches", "/beaches/blue-flag", "/beaches/for-families", ...beachAreas().map((d) => `/beaches/${d}`), "/stay", "/around", "/essentials", "/practical", "/know-before-you-go", "/cyprus-history", "/cats-of-cyprus", "/weddings", "/el", "/el/buses", "/el/petrol", "/el/flights", "/el/pharmacies-on-duty/famagusta", "/el/pharmacies-on-duty/paphos", "/el/pharmacies-on-duty/larnaca", "/el/pharmacies-on-duty/limassol", "/el/pharmacies-on-duty/nicosia", "/makers", "/protaras-riviera", "/municipalities/paralimni-deryneia", "/municipalities/ayia-napa", "/municipalities/limassol", "/municipalities/paphos", "/municipalities/larnaca", "/municipalities/polis-chrysochous", "/golf", "/adventure", "/horse-riding", "/spa-days", "/indoor-fun", "/stargazing", "/boat-trips", "/water-sports", "/today", "/living-in-cyprus", "/petrol", "/buses", "/unesco", "/wine", "/weather", "/quiz", "/quiz/daily", "/quiz/pub", "/quiz/fiction", "/quiz/where", "/quiz/expert", "/quiz/cypriot", "/quiz/trivia", "/quiz/resort", "/guides", "/distances", "/hotels-near", "/pharmacies-on-duty", "/eat-drink",
    ...[...new Set(GOING.map((g) => g.area))].map((a) => goingHref(a)),
    ...GOING.map((g) => goingHref(g.area, g.slug)),
    ...DISTRICTS.map((d) => dutyHref(d.id)),
    ...BEACH_HOTELS.map((b) => hotelsNearHref(b.slug)),
    ...AIRPORTS.flatMap((a) => POPULAR.map((id) => `/distances/${a.slug}-to-${slugOf(id)}`)),
    ...MONTH_SLUGS.map((m) => `/weather/${m}`),
    ...GUIDES.map((g) => guideHref(g.slug)), "/things", "/about", "/privacy",
    ...DESTINATIONS.flatMap((d) => [`/destinations/${d.id}`, `/stay/${d.id}`]),
    ...Object.entries(PROFILES).flatMap(([d, p]) => p.localities.map((l) => `/destinations/${d}/${l.slug}`)),
    ...PLACES.map((p) => placeHref(p.slug)),
    ...INTERESTS.map((i) => `/things/${i.id}`),
    ...BUSINESSES.filter(isStay).map((b) => listingHref(b.i)),
    ...POIS.filter((r) => r.k === "beach" && !placeForPoi(r.i)).map((r) => listingHref(r.i)),
    // Attractions (museums, walks, dive centres, tourist offices, family days out) and every licensed venue.
    ...POIS.filter((r) => ["sight", "family", "activity", "nature", "info"].includes(r.k) && !placeForPoi(r.i)).map((r) => listingHref(r.i)),
    ...BUSINESSES.filter((b) => !isStay(b) && !quietBiz(b)).map((b) => listingHref(b.i)),
  ];
  // real dates where we have them (guides, Island Updates), the build date for pages built from live data
  // (duty rota, fuel, events), and none for register pages, rather than one stale date on every URL
  const built = new Date();
  const dated = new Map<string, Date>([
    ...GUIDES.map((g) => [guideHref(g.slug), new Date((g.updated || g.date) + "T00:00:00Z")] as [string, Date]),
    ...liveUpdates().map((u) => [updateHref(u.slug), new Date(u.updated)] as [string, Date]),
  ]);
  const live = new Set(["/", "/updates", "/explore", "/explore/events", "/explore/festivals", "/this-weekend", "/christmas-markets", "/petrol", "/flights", "/pharmacies-on-duty", "/winter", ...DISTRICTS.map((d) => dutyHref(d.id))]);
  return [...new Set(paths)].map((p) => {
    const d = dated.get(p) ?? (live.has(p) ? built : p.startsWith("/listing/") ? undefined : lastModified);
    return d && !Number.isNaN(d.getTime()) ? { url: absolute(p), lastModified: d } : { url: absolute(p) };
  });
}
