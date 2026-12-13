import { BUSINESSES, DESTINATIONS, PLACES, POIS, PROFILES, bizSub, getDest, isStay, listingHref, placeForPoi, placeHref, poiSub } from "@/lib/data";
import { LOCAL, localHref, whatOf } from "@/lib/local";
import { norm } from "@/lib/text";
import { GUIDES, guideHref } from "@/lib/guides";
import { datesTbc, upcoming } from "@/lib/events";
import { liveUpdates } from "@/lib/updates";
import { updateHref } from "@/lib/updatesMeta";
import aliasJson from "@data/aliases.json";
import { nameGroup } from "@/lib/placeIndex";

const ALIAS = (aliasJson as { aliases: Record<string, string[]> }).aliases;
const VT: Record<string, string> = { restaurant: "Restaurant", taverna: "Taverna", cafe: "Café", snack: "Snack bar", bar: "Bar", pub: "Pub", club: "Club", beachbar: "Beach bar" };
import type { IndexEntry } from "@/components/WhereSearch";

export const dynamic = "force-static";

/**
 * Every other way a record's town is written (official, popular, Greek), as search words, so "Yermasoyia",
 * "Γερμασόγεια" and "Germasogeia" all find the same hotel. A resort keeps its own spellings: a Protaras
 * hotel gains "Πρωταράς", never "Paralimni".
 */
const townWords = (() => {
  const memo = new Map<string, string>();
  return (tw: string | undefined, d: string | undefined, have: string) => {
    if (!tw || tw === "Not specified") return "";
    const key = `${tw}|${d ?? ""}`;
    if (!memo.has(key)) { const g = nameGroup(tw, d); memo.set(key, g ? [...new Set(g.words.flatMap((w) => norm(w).split(" ")))].join(" ") : ""); }
    const extra = memo.get(key)!.split(" ").filter((w) => w.length > 2 && !have.includes(w));
    return extra.length ? " " + extra.join(" ") : "";
  };
})();

export function GET() {
  const out: IndexEntry[] = [];
  for (const d of DESTINATIONS) out.push({ t: "a", n: d.name, s: d.live ? "Explore the area" : "Area guide in progress", h: `/destinations/${d.id}`, q: norm(`${d.name} ${d.id}`), d: d.id });
  for (const [dest, pr] of Object.entries(PROFILES)) {
    for (const l of pr.localities) out.push({ t: "a", n: l.title, s: `Area of ${getDest(dest)?.name ?? ""}`, h: `/destinations/${dest}/${l.slug}`, q: norm(`${l.title} ${l.slug.replace(/-/g, " ")}`), d: dest });
  }
  for (const p of PLACES) out.push({
    t: "p", n: p.name, s: `${p.unesco ? "UNESCO World Heritage" : p.cat} · ${getDest(p.dest)?.name ?? ""}`, h: placeHref(p.slug),
    q: norm(`${p.name} ${p.cat} ${(p.alt ?? []).join(" ")} ${p.loc ?? ""}`), d: p.dest,
  });
  for (const r of POIS) {
    if (!["beach", "sight", "family", "activity", "nature", "info"].includes(r.k) || placeForPoi(r.i)) continue;
    out.push({ t: "p", n: r.n, s: [poiSub(r), r.tw].filter(Boolean).join(" · "), h: listingHref(r.i), q: norm(`${r.n} ${r.alt || ""} ${r.tw || ""} ${r.cat || ""}${r.k === "nature" ? " walk hike hiking" : r.k === "info" ? " tourist information office" : ""} ${(ALIAS[r.i] ?? []).join(" ")}`), d: r.d });
  }
  for (const b of BUSINESSES) {
    if (!isStay(b)) continue;
    out.push({
      t: "h", n: b.n, s: bizSub(b) + (b.ll ? " · see what's around" : ""),
      h: b.ll ? `${listingHref(b.i)}/around` : listingHref(b.i), q: norm(`${b.n} ${b.tw} ${(ALIAS[b.i] ?? []).join(" ")}`), d: b.d, ...(b.ll ? { m: 1 as const } : {}),
    });
  }
  // Everyday places: supermarkets, pharmacies, clinics, petrol and car hire. Supermarkets open "what's around", so they work as a starting point.
  const EK: Record<string, string> = { market: "supermarket shop", pharmacy: "pharmacy chemist farmakeio", health: "clinic doctor hospital medical", fuel: "petrol station fuel gas", carhire: "car hire rental rent a car" };
  for (const r of POIS) {
    if (!EK[r.k]) continue;
    const town = r.tw && r.tw !== "Not specified" ? r.tw : getDest(r.d)?.name ?? "";
    const what = r.k === "fuel" ? `Petrol station${r.brand ? `, ${r.brand}` : ""}` : r.k === "carhire" ? "Car hire" : poiSub(r);
    const st = (r.a ?? "").split(",")[0].trim();
    out.push({
      t: "e", n: r.k === "market" && r.ch && !norm(r.n).includes(norm(r.ch)) ? `${r.ch} ${r.n}` : r.n, s: [what, st && st !== town && !norm(r.n).includes(norm(st)) ? st : "", town].filter(Boolean).join(" · "),
      h: r.k === "market" && r.ll && r.pr !== "approx" ? `${listingHref(r.i)}/around` : listingHref(r.i),
      q: norm(`${r.n} ${r.ch ?? ""} ${r.brand ?? ""} ${what} ${st} ${town} ${EK[r.k]} ${(ALIAS[r.i] ?? []).join(" ")}`), d: r.d,
    });
  }
  // Local businesses that added themselves: found by name, by what they do and by town.
  for (const b of LOCAL) out.push({ t: "e", n: b.n, s: `${whatOf(b)} · ${b.area}`, h: localHref(b.slug), q: norm(`${b.n} ${whatOf(b)} ${b.kind} ${b.area} local business`), d: b.d });
  // Restaurants, cafés, bars and clubs: every licensed venue, so anything on the site can be found by name.
  for (const b of BUSINESSES) {
    if (isStay(b) || b.vt === "cabaret") continue;
    const town = b.tw && b.tw !== "Not specified" ? b.tw : getDest(b.d)?.name ?? "";
    out.push({
      t: "v", n: b.n, s: [b.vt ? VT[b.vt] : b.l, town].filter(Boolean).join(" · "), h: listingHref(b.i),
      q: norm(`${b.n} ${[b.vt ? VT[b.vt] : b.l, town].filter(Boolean).join(" · ")}${ALIAS[b.i] ? " " + ALIAS[b.i].join(" ") : ""}`), d: b.d,
    });
  }
  // Guides, what's on, Island Updates and the topic pages, so "christmas market", "snow" or "bus" find an answer
  const TOPICS: [string, string, string, string][] = [
    ["Blue Flag beaches", "Every Blue Flag beach for 2026, by area", "/beaches/blue-flag", "blue flag beach beaches best clean water award 2026"],
    ["Beaches for families", "Lifeguards and a sandy shore", "/beaches/for-families", "family families kids children toddler toddlers beach beaches lifeguard lifeguards sandy safe"],
    ["Flights", "Live arrivals and departures, Larnaca and Paphos", "/flights", "flight flights arrivals departures airport larnaca paphos lca pfo delayed delay landed cancelled on time plane"],
    ["Buses", "Timetables, stops near you, airport buses", "/buses", "bus buses timetable timetables route routes intercity airport bus coach"],
    ["Cats of Cyprus", "9,500 years of cats, and the monastery of the cats", "/cats-of-cyprus", "cat cats kitten kittens street cats stray monastery cape gata saint helena nicholas akrotiri"],
    ["Pharmacies on duty", "Open tonight, by district", "/pharmacies-on-duty", "pharmacy pharmacies chemist duty tonight open late night farmakeio"],
    ["Petrol and fuel prices", "This week's prices, stations near you", "/petrol", "petrol fuel diesel unleaded gas station prices"],
    ["Weather", "Today, the week and month by month", "/weather", "weather forecast rain wind sunny temperature sea temperature"],
    ["What's on", "Events across Cyprus", "/explore/events", "events whats on what's on this weekend tonight concerts festivals"],
    ["Christmas markets and villages", "Every date to 6 January", "/christmas-markets", "christmas market markets villages xmas festive santa"],
    ["Island Updates", "News that changes your trip", "/updates", "news updates warning warnings strike closures roads"],
    ["Know before you go", "Rules, money, phones, safety", "/know-before-you-go", "rules tips money tipping phone roaming driving water safety entry visa"],
    ["Cyprus in winter", "What's open, snow, rainy days", "/winter", "winter snow rain rainy day cold december january february"],
    ["Beaches", "Every official beach, with filters", "/beaches", "beach beaches blue flag sandy swim swimming"],
    ["Eat and drink", "Licensed restaurants and bars by area", "/eat-drink", "eat food restaurants dinner lunch bars nightlife"],
    ["Where to stay", "Licensed hotels and apartments by area", "/stay", "stay hotels hotel apartments accommodation"],
    ["Must-see places", "The places worth the trip", "/must-see", "must see sights sightseeing things to do attractions"],
    ["Distances and transfers", "Airport to resort, town to town", "/distances", "airport transfer taxi distance how far drive"],
    ["Living in Cyprus", "Residence, health, driving, bills", "/living-in-cyprus", "living expat residence yellow slip gesy driving licence"],
    ["Cyprus history", "From the first villages to today", "/cyprus-history", "history ancient medieval venetian ottoman british independence"],
    ["Wine", "Wine routes and villages", "/wine", "wine wineries vineyards commandaria"],
    ["Adventure parks", "Rope parks, ziplines, climbing", "/adventure", "adventure zipline zip line rope park ropes climbing paintball archery laser tag kids active"],
    ["Horse riding", "Stables, lessons, trail rides", "/horse-riding", "horse riding horses pony ponies stables equestrian trail ride lessons"],
    ["Spa days", "Spas, hammam, hotel day passes", "/spa-days", "spa spas day pass hammam hamam massage wellness sauna thermal pool day"],
    ["What shall we do today?", "A day planned from where you are", "/today", "today plan planner day out itinerary what to do ideas surprise me family couple rainy day free things half day"],
    ["Water sports", "Licensed centres, beach by beach", "/water-sports", "water sports watersports jet ski jetski parasailing paragliding banana boat ringo towables wakeboard wakeboarding water ski waterski paddleboard sup kayak pedalo kitesurf kitesurfing kite windsurf windsurfing wing foil"],
    ["Boat trips", "Cruises from every harbour", "/boat-trips", "boat boats trip cruise cruises yacht catamaran sailing blue lagoon sunset glass bottom fishing party"],
    ["Indoor fun", "Play centres, bowling, trampolines", "/indoor-fun", "indoor kids children rainy day rain soft play playground bowling trampoline escape room hot"],
    ["Stargazing", "Planetariums and observatories", "/stargazing", "stargazing stars planetarium observatory telescope astronomy night sky"],
    ["Golf", "Courses and driving ranges", "/golf", "golf course courses driving range tee time"],
    ["Made in the village", "Village makers and crafts", "/makers", "makers crafts halloumi pottery lace honey workshop handmade"],
    ["UNESCO sites", "World Heritage in Cyprus", "/unesco", "unesco world heritage painted churches mosaics"],
  ];
  for (const [n, sub, h, words] of TOPICS) out.push({ t: "g", n, s: sub, h, q: norm(`${n} ${words}`) });
  for (const g of GUIDES) out.push({ t: "g", n: g.title, s: "Guide", h: guideHref(g.slug), q: norm(`${g.title} ${g.description} ${g.topic ?? ""}`) });
  for (const e of [...upcoming(), ...datesTbc()]) {
    const h = e.type === "christmas" || e.type === "market" ? "/christmas-markets" : e.type === "festival" ? "/explore/festivals" : "/explore/events";
    out.push({ t: "g", n: e.name, s: `Event · ${e.town}`, h: `${h}#${e.id}`, q: norm(`${e.name} ${e.town} ${e.type} event ${e.venue ?? ""}`) });
  }
  for (const u of liveUpdates()) out.push({ t: "g", n: u.title, s: "Island Update", h: updateHref(u.slug), q: norm(`${u.title} news update`) });
  // Drop q when the browser can rebuild it from the name and subtitle: keeps the file small on phones.
  for (const e of out) if (e.q === norm(`${e.n} ${e.s}`)) delete (e as Partial<IndexEntry>).q;
  // every listing also answers to the other spellings of its town
  const townOf = new Map<string, { tw?: string; d?: string }>();
  for (const r of [...BUSINESSES, ...POIS] as { i: string; tw?: string; d?: string }[]) townOf.set(listingHref(r.i), r);
  for (const e of out) {
    const r = townOf.get(e.h.replace(/\/around$/, ""));
    if (!r) continue;
    const have = e.q || norm(`${e.n} ${e.s}`), extra = townWords(r.tw, r.d, have); // an entry with no q is searched by its name and line
    if (extra) e.q = have + extra;
  }
  return Response.json(out, { headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" } });
}
