import { openLine, openState, parseHours } from "@/lib/openNow";
import { AIRPORTS, findFlights, isAirport, stateText, type Flight } from "@/lib/flights";
import { getBoard } from "@/lib/flightsServer";
import "server-only";
import { isClosed, seasonFor, seasonLine } from "@/lib/season";
import type { DestId, LL, Spot } from "../types";
import { BOATS_LIST, BUS, DESTINATIONS, PLACES, POIS, BUSINESSES, bizDirections, busRoutesAt, getBusiness, getDest, getPlace, getPoi, isStay, listingHref, photoFor, poiDirections, spots } from "../data";
import { symbolInfo } from "../weather";
import { DEST_CENTRE } from "../centres";
import { nearestOf, byDistance } from "../around";
import { CLIMATE, MONTHS, cyTime, sunTimes } from "../weather";
import { parseForecast, type Step } from "../forecast";
import { DISTRICTS, cyToday, dirFor, districtsFor, dutyHours, dutyHref, dutyOn, fmtDay, DUTY_TO } from "../duty";
import { GUIDES, guideHref } from "../guides";
import { fmtD, howFar, km, taxiRange, walkMinutes, WALK_MAX_KM } from "../geo";
import { norm } from "../text";
import { cuisineLabel } from "../going";
import sitemap from "../../app/sitemap";
import aliasJson from "@data/aliases.json";
import wedJson from "@data/wedding_venues.json";
const ALIAS = (aliasJson as { aliases: Record<string, string[]> }).aliases;
import { EVENTS, datesTbc, overlaps, whenText } from "../events";
import { addDays as addD } from "../duty";
import { isIndoor } from "../indoor";
import { FUEL, FUEL_NAME, fuelWeek, type FuelKey } from "../fuel";
import { clockText, cyClock, nextDepartures, whenClock, type StopTimes } from "../busTimes";
import { directBuses, lastBack, stopsNear } from "../direct";
import { stopTimes, towards } from "../stopDir";
import { bestToTown, TOWN_CENTRE as TOWN_MID, TOWNS, type Journey } from "../journey";
import { hubList } from "../hubs";
import { liveUpdates } from "../updates";
import { FESTIVE, FESTIVE_HREF, cyDate, liveByArea, liveOffers, seasonOver, whenOf } from "../festive";
import { getBeachHotels } from "../hotelsNear";
import { getGoing } from "../going";
import { getContributor } from "../contributors";
import { CATEGORY_LABEL, STATUS_LABEL, updateHref } from "../updatesMeta";
import { planPool } from "../plannerPool";
import { INDEX_PLACES, INDEX_SOURCE, muniShown, nameGroup, placeLine } from "../placeIndex";
import { planTowns } from "../planTowns";
import { MOOD as PLAN_MOOD, RESORTS, TIME as PLAN_TIME, TOWNS as PLAN_TOWNS, WHO as PLAN_WHO, dur as planDur, hhmm as planClock, makePlan, seasonOf, shareQuery, timeline as planTimeline, visit as planVisit, why as planWhy, type Choice as PlanChoice, type PlanPlace, type Season as PlanSeason } from "../planner";
import { busCandidates, busClock, busDaysFrom, busStopIds, type ReachIndex } from "../busDay";
import { reachIndex } from "../stopDir";
import { spanText, todayHours } from "../openNow";
import { KNOW_CHECKED, KNOW_HREF, KNOW_SECTIONS, searchFacts } from "../knowledge";
import { ACTIVE as ACTIVE_PARTNERS, PARTNERS, PARTNER_LABEL, covers, offersFor, partnerFor, partnerForGuide, partnerHref, type PartnerService, type Stay } from "../partners";

/**
 * The assistant's tools. Each one reads our own data (official registers, the pharmacy rota, MET Norway),
 * so every answer can point to a page on the site. Results are kept small: the model pays per token.
 */

const AREAS = DESTINATIONS.map((d) => d.id).join(", ");
const KINDS = ["beach", "sight", "family", "activity", "nature", "info", "eat", "night", "stay", "pharmacy", "health", "market", "bus", "fuel", "carhire"] as const;

export const TOOLS = [
  {
    name: "find_places",
    description: "Search our guide for named places: beaches, sights, museums, walks and nature trails, village makers (halloumi, pottery, lace, honey, icons, olive oil, sweets: query 'makers' or the craft), golf courses and driving ranges (query 'golf'), adventure parks, rope parks and ziplines (query 'adventure'), horse riding stables (query 'riding'), spas, hammams and hotel day passes (query 'spa' or 'day pass'), indoor play, bowling and trampolines for kids (query 'indoor'), planetariums and observatories (query 'stargazing'), wineries with their tastings (query 'winery' or the name), tourist information offices, hotels, restaurants, bars, cafes, pharmacies, supermarkets. Use for 'where is X', 'tell me about X', or lists like 'seafood in Paphos'. Returns names, short facts and the page link on welovecy.com.",
    input_schema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Name or words to match, e.g. 'Nissi', 'Adams Beach', 'meze'. Leave empty to list by kind/area." },
        kind: { type: "string", enum: KINDS, description: "Optional filter." },
        area: { type: "string", description: `Optional area id: ${AREAS}.` },
        indoor: { type: "boolean", description: "True for indoor places only (museums, galleries, aquarium, cinemas, malls, theatres): use for rain, heat or 'something indoors'. Combine with area." },
        cuisine: { type: "string", description: "Optional for kind=eat: cypriot, greek, seafood, italian, asian, indian, middleeast, grill, burger, mexican, brunch, dessert, british, vegan." },
      },
    },
  },
  {
    name: "whats_near",
    description: "What is close to a place (or to where the visitor is staying): nearest beaches, restaurants, bars, supermarkets, pharmacies, clinics, bus stops, sights, walks, tourist offices, hotels. Gives straight-line distance, walk or drive time and a taxi estimate.",
    input_schema: {
      type: "object",
      properties: {
        place: { type: "string", description: "Name of a hotel, beach or place. Use 'my base' for where the visitor said they are staying." },
        kind: { type: "string", enum: KINDS },
        cuisine: { type: "string", description: "Only with kind=eat, when they name a kind of food ('seafood near me', 'pizza near the hotel'): cypriot, greek, seafood, italian, asian, indian, middleeast, grill, burger, mexican, brunch, dessert, british, vegan. Gives the nearest places serving it." },
        limit: { type: "number", description: "How many, 1 to 8. Default 5." },
      },
      required: ["place", "kind"],
    },
  },
  {
    name: "distance",
    description: "How far between two places, with drive time and a taxi fare range. All figures are estimates.",
    input_schema: { type: "object", properties: { from: { type: "string" }, to: { type: "string" } }, required: ["from", "to"] },
  },
  {
    name: "pharmacies_on_duty",
    description: "Pharmacies on the official late duty rota (Ministry of Health) for a district and date, with hours, address and phone. Districts: famagusta (Ayia Napa, Protaras, Paralimni), paphos (incl. Coral Bay, Polis), larnaca, limassol, nicosia.",
    input_schema: {
      type: "object",
      properties: {
        district: { type: "string", enum: DISTRICTS.map((d) => d.id) },
        date: { type: "string", description: "YYYY-MM-DD in Cyprus time. Work out weekdays from today's date." },
      },
      required: ["district", "date"],
    },
  },
  {
    name: "weather",
    description: "Live weather now and the next days for an area (MET Norway), plus monthly averages (sea temperature, rainy days in the month, never millimetres, sunshine hours) and today's sunset.",
    input_schema: {
      type: "object",
      properties: { area: { type: "string", description: `Area id: ${AREAS}.` }, month: { type: "number", description: "Optional 1-12 for monthly averages." } },
      required: ["area"],
    },
  },
  {
    name: "buses",
    description: "Bus stops near a place, which way each stop's buses go, and the next departures from the official timetable (Cyprus time), plus the routes that call there. With `to`, the direct buses (no change) from the place to that destination: where to board, departure time, scheduled ride time and where to get off. When `to` is another town (Larnaca, Nicosia, Limassol, Paphos) it gives the whole journey with one change at most: when to leave, the local bus, where to change and the intercity bus. Also airport bus services.",
    input_schema: {
      type: "object",
      properties: {
        place: { type: "string", description: "Where they start: a place name, or 'my base' for their hotel or starting point." },
        to: { type: "string", description: "Optional destination, for direct buses from place to there." },
        airport: { type: "boolean", description: "True for airport bus services." },
        when: { type: "string", description: "Optional time they want to travel, in words: 'tomorrow', 'tomorrow 9am', 'saturday 14:30', '21:15'. Leave out for now." },
      },
    },
  },
  {
    name: "place_info",
    description: "Where a town, village, resort or quarter is and what it belongs to: its district, its municipality (after the 2024 reform) or the official place a resort lies in, its Greek name and other spellings, and how much we list there. Understands any spelling in English or Greek (Yermasoyia, Γερμασόγεια, Pegeia, Peyia, Latsi). Use for 'where is X', 'which municipality or district is X in', 'is X part of Y', 'what is the Greek name of X', and to check a village name before using another tool. Republic of Cyprus only.",
    input_schema: { type: "object", properties: { name: { type: "string", description: "The town, village, resort or quarter as the visitor wrote it." }, area: { type: "string", description: "Optional: the area or district they mean, when two villages share the name (Sotira, Episkopi, Mandria)." } }, required: ["name"] },
  },
  {
    name: "day_plan",
    description: "A day out planned by the same rules as our day planner page (welovecy.com/today): one, two or three places in order from where they are staying, with times, drive or bus details, what is free to enter and what is open today. Use for 'what shall we do today', 'plan our day', 'ideas for today', 'a day out', 'things to do today', 'we have a few hours'. With by_bus it is one direct bus each way and always a bus home. Never build a day yourself from other tools when this one can answer.",
    input_schema: {
      type: "object",
      properties: {
        place: { type: "string", description: "Where the day starts: their hotel, town or village, 'my base' for their saved hotel, or 'near me' when they shared where they are." },
        who: { type: "string", enum: ["Family", "Couple", "Friends", "Solo"], description: "Family when children are coming. Default Couple." },
        mood: { type: "string", enum: ["Relax", "Explore", "Adventure", "Food", "Indoors", "Surprise me"] },
        time: { type: "string", enum: ["2 hours", "Half day", "Full day"] },
        free: { type: "boolean", description: "True when they want things that cost nothing to enter." },
        indoor: { type: "boolean", description: "True when it is raining, too hot, or they ask for indoors." },
        by_bus: { type: "boolean", description: "True when they have no car or ask for a day by bus." },
      },
      required: ["place"],
    },
  },
  {
    name: "fuel_prices",
    description: "This week's island-wide pump prices (average, cheapest, dearest) for unleaded 95, diesel and heating oil, from the government's fuel price observatory, plus how to check each station's price today. Use for petrol or diesel prices and where fuel is cheaper. For stations near a place use find_places with kind fuel.",
    input_schema: { type: "object", properties: {} },
  },
  {
    name: "flights",
    description: "Live arrivals and departures at Larnaca (LCA) and Paphos (PFO) airports for roughly the next 10 hours and the last 2: scheduled time, revised time, state (on time, delayed, landed, cancelled, boarding), gate and baggage belt when published. Use for 'is my flight on time', 'has the flight from Manchester landed', 'any delays at Larnaca', 'when does A3 903 leave'. A flight marked scheduled has no live update, only the timetable: say so, never call it on time.",
    input_schema: {
      type: "object",
      properties: {
        airport: { type: "string", enum: ["LCA", "PFO"], description: "LCA for Larnaca, PFO for Paphos. Ask which airport if the visitor hasn't said and it isn't obvious." },
        direction: { type: "string", enum: ["arrivals", "departures"] },
        query: { type: "string", description: "Flight number, city or airline to match, e.g. 'A3 903', 'Manchester', 'Jet2'. Leave out for delays and cancellations overall." },
      },
      required: ["airport"],
    },
  },
  {
    name: "open_this_winter",
    description: "Places to eat, drink and stay that are confirmed open this winter (November to March), from a municipality's own dated winter guide. Today that is the Paralimni-Deryneia Municipality's Protaras Riviera guide for winter 2026 to 2027: Protaras, Pernera, Kapparis and Paralimni. Use for 'what is open in Protaras in winter', 'where can I eat in Protaras tonight' or 'which hotels are open in Protaras now' between November and March.",
    input_schema: {
      type: "object",
      properties: { kind: { type: "string", enum: ["eat", "cafe", "bar", "stay"], description: "Optional: restaurants and tavernas, cafes, bars, or hotels." }, near: { type: "string", description: "Optional place or hotel to sort by distance from. Default: the visitor's base." } },
    },
  },
  {
    name: "festive_offers",
    description: "Christmas and New Year at hotels (until 6 January 2027): Christmas Eve and Christmas Day lunches and dinners, New Year's Eve galas, festive stays and family days, read from each hotel's own brochure on the Cyprus Hotel Association's festive listing. Use for any question about Christmas dinner, Christmas lunch, festive buffets, New Year's Eve at a hotel or hotel Christmas packages. Only offers whose day has not passed.",
    input_schema: {
      type: "object",
      properties: { area: { type: "string", description: "Optional town or area the visitor names, e.g. 'Paphos', 'Limassol', 'Protaras', 'Nicosia', 'Troodos'." } },
    },
  },
  {
    name: "island_updates",
    description: "Island Updates: our checked news that matters to visitors and residents (weather warnings, snow on Troodos, flights and airports, entry rules and Schengen, road closures, public services, big events, new places). Only items that are live now; each has a status: confirmed, announced (not decided), developing, warning (in force) or resolved, plus sources and times. Use for 'is there snow', 'any warnings', 'are flights affected', 'is Cyprus joining Schengen', 'anything I should know before I travel'.",
    input_schema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Optional words to match, e.g. 'snow', 'Schengen', 'flights'." },
        category: { type: "string", enum: ["travel", "rules", "weather", "tourism", "local", "events", "good"] },
      },
    },
  },
  {
    name: "events",
    description: "Public events and festivals in Cyprus from our checked list (festivals, Christmas markets, music, shows, markets, sport), each with its official source. Use for 'what's on', 'this weekend', festivals, Christmas, concerts. Work out dates from today's date.",
    input_schema: {
      type: "object",
      properties: {
        from: { type: "string", description: "YYYY-MM-DD, default today" },
        to: { type: "string", description: "YYYY-MM-DD, default 60 days after from" },
        district: { type: "string", enum: ["famagusta", "larnaca", "limassol", "paphos", "nicosia"], description: "Optional. famagusta = Ayia Napa, Protaras, Paralimni." },
        type: { type: "string", enum: ["festival", "christmas", "music", "show", "market", "sport", "other"] },
      },
    },
  },
  {
    name: "transfer_partner",
    description: "Call for ANY request about getting to or from an airport, an airport transfer or pickup, or a taxi. Says whether one of our advertising partners covers where the visitor is staying. Only mention a transfer company if this tool returns it.",
    input_schema: {
      type: "object",
      properties: {
        service: { type: "string", enum: ["airport_transfer", "local_taxi", "car_hire"], description: "airport_transfer for airport pickups and drop-offs; local_taxi for taxis within an area; car_hire for hiring a car." },
        staying: { type: "string", description: "Where the visitor is staying: hotel, villa area, village or town, as they said it. 'my base' if they set their hotel on the site. Not the airport." },
      },
      required: ["service"],
    },
  },
  {
    name: "boat_trips",
    description: "Call for ANY question about boat trips, cruises, boat parties, pirate ships, sunset sails, Blue Lagoon trips, fishing trips, turtle trips or hiring a boat, especially in Ayia Napa, Protaras or Cape Greco. Returns the boat trips that suit where they are: our advertising partner's cruises for Ayia Napa (and Protaras), and operators from Latchi, Paphos, Limassol, Larnaca and Protaras for the rest of the island.",
    input_schema: {
      type: "object",
      properties: {
        where: { type: "string", description: "Where the visitor is staying or wants to sail from, as they said it. 'my base' if they set their hotel on the site. Empty if they didn't say." },
        want: { type: "string", description: "What they're after, in a few words: family, kids, relaxing, swimming, sunset, couples, party, adults, fishing, turtles, private group, a birthday." },
      },
    },
  },
  {
    name: "shows",
    description: "Call for ANY question about a show, a dinner show, cabaret, a drag show, a comedy night, a tribute act, live entertainment, or a fun night out or evening with friends, a hen or stag group or family, especially around Ayia Napa, Protaras or Paphos. Returns our advertising partner's show (what the night is, tickets, dinner, transfers, what guests say) when it suits where they're staying.",
    input_schema: {
      type: "object",
      properties: {
        where: { type: "string", description: "Where the visitor is staying, as they said it. 'my base' if they set their hotel on the site. Empty if they didn't say." },
        want: { type: "string", description: "What they're after in a few words: family, couples, hen party, birthday, comedy, dinner and a show." },
      },
    },
  },
  {
    name: "weddings",
    description: "Call for ANY question about getting married, eloping, a civil wedding or civil partnership, a wedding blessing or vow renewal in Cyprus, wedding paperwork and documents, where you can marry (beaches, town halls, gardens, hotels), reception venues, or guests coming to a wedding. Returns the official steps and timing, each town's official ceremony spots and wedding office contact, hotels licensed for ceremonies, reception venues, and the wedding guide link.",
    input_schema: {
      type: "object",
      properties: {
        town: { type: "string", description: "The town or area they want to marry in, as they said it (Ayia Napa, Protaras, Limassol, Paphos, Coral Bay, Latchi...). Empty if not said." },
        want: { type: "string", description: "What they're after in a few words: paperwork, beach, outdoor, indoor, hotel, reception, guests, partnership, church." },
      },
    },
  },
  {
    name: "know",
    description: "Checked facts visitors ask about, each with its source: passports, visas and Schengen, healthcare and the GHIC/EHIC, heat, tap water, lifeguards, sea quality, turtle beaches, drinking age, smoking, e-scooters, drones, time zone, shop hours and Sundays, language and phrases, church dress, phone roaming, the best time to visit, which area suits which trip, villages, Cyprus history, and living here (residence and the yellow slip, GESY healthcare, driving licence exchange, electricity bills, schools). Use it for any general 'what should I know' question.",
    input_schema: { type: "object", properties: { query: { type: "string" } }, required: ["query"] },
  },
  {
    name: "site_pages",
    description: "Find any page on welovecy.com by topic when the other tools don't cover it: eat and drink lists by area and cuisine, hotels near a beach, airport distances, weather by month, practical info, essentials, UNESCO sites, wine routes, things to do, the quiz. Returns page links.",
    input_schema: { type: "object", properties: { query: { type: "string" } }, required: ["query"] },
  },
  {
    name: "guides",
    description: "Search our written guides (airports to each resort, buses, driving, taxis and fares, beaches by area, public holidays, food, winter, kids, nightlife, things to do). Returns quick facts, the full text of the best match, and the link. Always use it for getting from an airport.",
    input_schema: { type: "object", properties: { query: { type: "string" } }, required: ["query"] },
  },
] as const;

export interface Ctx { base?: { n: string; ll: LL; href: string; kind?: "start" } | null; /** where the visitor is now, only when they tapped to share it */ here?: { n: string; ll: LL; href: string } | null; page?: string; /** earlier answers in this conversation, so a partner is recommended once */ earlier?: string }
type Args = Record<string, unknown>;
const S = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const url = (href: string) => `https://welovecy.com${href}`;
const areaName = (d: DestId) => getDest(d)?.name ?? d;
const asArea = (v: unknown): DestId | undefined => {
  const s = norm(S(v)).replace(/\s+/g, "");
  if (!s) return undefined;
  return DESTINATIONS.find((d) => d.id === s || norm(d.name).replace(/\s+/g, "") === s)?.id;
};

/** Everything a visitor might name, with a score for a query. Names first, then words anywhere. */
/** Words that say what kind of place it is, not which one: ignored when matching names. */
const GENERIC = new Set(["hotel", "hotels", "resort", "apartments", "apartment", "apts", "suites", "villas", "the", "tou", "tis", "ton", "and", "of", "in", "at", "near", "cyprus", "spa"]);
const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * How well a record name matches a query: whole name 100, starts with it 80, contains it at a word start 60,
 * every meaningful word present (at word starts) 40. A partial word ("ski" in Geroskipou) or only some of the
 * words ("sports bar" against any bar) never counts: that's how made-up matches crept into answers.
 */
function score(name: string, q: string): number {
  const n = norm(name);
  if (!q) return 1;
  if (n === q) return 100;
  if (n.startsWith(q + " ") || (n.startsWith(q) && q.length >= 4)) return 80;
  if (new RegExp(`(^| )${reEsc(q)}( |$)`).test(n)) return 60;
  const words = q.split(" ").filter((w) => w.length > 2 && !GENERIC.has(w));
  if (!words.length) return 0;
  return words.every((w) => new RegExp(`(^| )${reEsc(w)}`).test(n)) ? 40 : 0;
}

/** Places across the line: we cover the Republic of Cyprus only. */
const NORTH = /\b(kyrenia|girne|keryneia|famagusta town|gazimagusa|magusa|varosha|varosia|maras|bellapais|bellabayis|karpas|karpaz|kantara|morphou|guzelyurt|lapithos|lapta|ercan|tymbou|bogaz|iskele|trikomo|st hilarion|saint hilarion|north cyprus|northern cyprus|trnc)\b/;

/** True when a shared point is near the places we cover (the Republic of Cyprus); a point in the north is not. */
export function nearOurData(ll: LL, within = 6): boolean {
  for (const x of spots()) if (km(ll, x.ll) <= within) return true;
  return false;
}

const northNote = (name: string) => (NORTH.test(norm(name)) ? `${name} is north of the line. We only cover the Republic of Cyprus, so we have no places, buses or distances there.` : null);

/** Town centres: the middle of the records that give that town, so "Paralimni" means the town, not the first shop called Paralimni. */
const TOWN_CENTRE = (() => {
  const acc = new Map<string, { lat: number[]; lng: number[]; name: string }>();
  for (const r of [...BUSINESSES, ...POIS] as { tw?: string; ll?: LL }[]) {
    if (!r.tw || !r.ll || r.tw === "Not specified") continue;
    const k = norm(r.tw);
    const e = acc.get(k) ?? { lat: [], lng: [], name: r.tw };
    e.lat.push(r.ll[0]); e.lng.push(r.ll[1]); acc.set(k, e);
  }
  const mid = (xs: number[]) => xs.slice().sort((a, b) => a - b)[Math.floor(xs.length / 2)];
  const out = new Map<string, { n: string; ll: LL }>();
  for (const [k, e] of acc) if (e.lat.length >= 5) out.set(k, { n: e.name, ll: [mid(e.lat), mid(e.lng)] });
  return out;
})();

function resolve(name: string, ctx: Ctx): { n: string; ll: LL; href: string; key?: string } | null {
  const q = norm(name);
  if (!q) return null;
  if (ctx.here && /\b(here|where i am|where im|near me|my location|current location)\b/.test(q)) return { ...ctx.here };
  if (ctx.base && (/\b(my )?(base|hotel|here|where i am|where im staying)\b/.test(q) || score(ctx.base.n, q) >= 60)) return { ...ctx.base };
  if (NORTH.test(q)) return null;
  // a town or an area by name means its centre, never a record that happens to start with that name
  const bare = q.replace(/\b(town|centre|center|city|village|area|old town|resort)\b/g, " ").replace(/\s+/g, " ").trim();
  const dest = DESTINATIONS.find((d) => norm(d.name) === bare || d.id === bare.replace(/ /g, ""));
  if (dest) return { n: dest.name, ll: DEST_CENTRE[dest.id], href: `/destinations/${dest.id}` };
  const town = TOWN_CENTRE.get(bare);
  if (town) return { n: town.n, ll: town.ll, href: `/search?q=${encodeURIComponent(town.n)}` };
  const pool = spots();
  let best: Spot | null = null, bs = 0;
  for (const s of pool) {
    const sc = Math.max(score(s.n, q), ...(ALIAS[s.key] ?? []).map((a) => score(a, q))) + (s.k === "beach" || s.k === "sight" || s.k === "stay" ? 1 : 0);
    if (sc > bs) { bs = sc; best = s; }
  }
  if (best && bs >= 40) return { n: best.n, ll: best.ll, href: best.href, key: best.key };
  // any other spelling of a town or village we can place (Yermasoyia, Γερμασόγεια, Pegeia): its centre, an estimate for distance sums
  const g = nameGroup(name.replace(/\b(town|centre|center|city|village|area|resort)\b/gi, " ").trim());
  if (g && !g.popular && g.place.e) return { n: g.n, ll: g.place.e as LL, href: `/search?q=${encodeURIComponent(g.n)}` };
  if (g?.popular) { const t = TOWN_CENTRE.get(norm(g.n)); if (t) return { n: g.n, ll: t.ll, href: `/search?q=${encodeURIComponent(g.n)}` }; }
  const near = DESTINATIONS.find((d) => score(d.name, q) >= 60);
  if (near) return { n: near.name, ll: DEST_CENTRE[near.id], href: `/destinations/${near.id}` };
  return null;
}

function near(_ll: LL, d: number) {
  const walk = d <= WALK_MAX_KM ? `${walkMinutes(d)} min walk (estimate)` : howFar(d);
  return { distance: fmtD(d), getting_there: walk };
}

/** Words that mean "show me the village makers" rather than a name. */
/** Words that mean "show me this kind of thing" for the release-3 themes. */
const THEME_WORDS: Record<string, string[]> = {
  adventure: ["adventure", "zipline", "zip line", "rope park", "ropes", "high ropes", "climbing", "paintball", "archery", "laser tag", "treetop"],
  riding: ["riding", "horse", "pony", "ponies", "stable", "equestrian", "trail ride", "hack"],
  family: ["indoor", "soft play", "play centre", "playground", "bowling", "trampoline", "rainy"],
  boats: ["boat", "cruise", "yacht", "catamaran", "sailing", "glass bottom", "semi submarine", "fishing trip"],
  stars: ["stargazing", "stars", "planetarium", "observatory", "telescope", "astronomy", "night sky"],
  wellness: ["spa", "day pass", "hammam", "hamam", "massage", "sauna", "steam", "wellness", "thermal", "sulphur", "yoga", "pamper"],
};
const THEME_KIND: Record<string, string> = { adventure: "adventure park", riding: "horse riding", wellness: "spa or day pass", family: "indoor fun", stars: "stargazing", boats: "boat trip" };
const MAKER_WORDS = ["maker", "craft", "hands on", "handmade", "workshop", "artisan", "traditional", "demonstration", "authentic"];
function findPlaces(a: Args) {
  const q = norm(S(a.query));
  const kind = S(a.kind);
  const area = asArea(a.area);
  const cz = S(a.cuisine);
  const indoor = a.indoor === true;
  const out: { n: string; kind: string; area: string; facts: string; link: string; s: number }[] = [];
  const want = (k: string) => !kind || kind === k;
  for (const p of indoor ? [] : PLACES) {
    const k = p.cat.toLowerCase().includes("beach") ? "beach" : "sight";
    if (!want(k) || (area && p.dest !== area)) continue;
    const s = score(p.name, q) || (q && norm(p.intro).includes(q) ? 20 : 0);
    if (s) out.push({ n: p.name, kind: p.cat, area: areaName(p.dest), facts: (p.notice ? `NOTICE: ${p.notice.t} ` : "") + (isClosed(seasonFor(`place-${p.slug}`)) ? `NOTICE: ${seasonLine(seasonFor(`place-${p.slug}`)!)} ` : "") + p.intro.slice(0, 200) + (p.offers?.length ? ` · things to do: ${p.offers.map((o) => [o.n, o.len].filter(Boolean).join(" ")).join("; ")}` : "") + (p.practical.find(([l]) => l === "Opening hours" || l === "Phone") ? ` · ${p.practical.filter(([l, , u]) => (l === "Opening hours" || l === "Phone") && !u).map(([l, v]) => `${l}: ${v}`).join(" · ")}` : ""), link: url(`/places/${p.slug}`), s: s + 5 });
  }
  for (const r of POIS) {
    if (!want(r.k) || (area && r.d !== area) || (indoor && !isIndoor(r.cat))) continue;
    const s = Math.max(score(r.n, q), ...(r.alt ? r.alt.split(";").map((x) => score(x, q)) : [0])) || (q && r.cat && norm(r.cat).includes(q) ? 20 : 0) || (q && r.tw && norm(r.tw).includes(q) ? 15 : 0) || (q && r.maker && (MAKER_WORDS.some((w) => q.includes(w)) || norm(`${r.desc ?? ""} ${(r.offers ?? []).map((o) => `${o.n} ${o.line}`).join(" ")}`).includes(q)) ? 18 : 0) || (q && r.th && THEME_WORDS[r.th]!.some((w) => new RegExp(`\\b${w}s?\\b`).test(q)) ? 18 : 0);
    if (s) out.push({ n: r.n, kind: r.maker ? "village maker" : r.th ? THEME_KIND[r.th]! : r.k, area: [r.tw, areaName(r.d)].filter(Boolean).join(", "), facts: [r.notice ? `NOTICE: ${r.notice}` : "", isClosed(seasonFor(r.i)) ? `NOTICE: ${seasonLine(seasonFor(r.i)!)}` : "", r.cat, r.k === "beach" && r.bf ? "Blue Flag 2026" : "", r.k === "beach" && r.sf ? `${r.sf}` : "", r.k === "beach" && r.fac?.length ? `facilities: ${r.fac.join(", ")}` : "", r.len ? `${r.len}${r.grade ? `, difficulty grade ${r.grade} (1 easiest to 3 hardest)` : ""}` : "", r.time ? `about ${r.time}` : "", r.shape === "one way" ? "one-way walk: plan the way back" : r.shape === "loop" ? "loop" : "", r.desc, r.offers?.length ? `things to do: ${r.offers.map((o) => [o.n, o.len].filter(Boolean).join(" ")).join("; ")}` : "", r.maker ? "visits mostly by request: call first" : "", r.a, r.ph ? `tel ${r.ph}` : "", r.hrs, nowLine(r.hrs), r.hrsNote, r.web ? `website ${r.web}` : "", r.srcs && !r.hrs && !r.hrsNote ? "opening hours not verified" : ""].filter(Boolean).join(" · "), link: url(`/listing/${encodeURIComponent(r.i)}`), s });
  }
  for (const b of indoor ? [] : BUSINESSES) {
    const k = isStay(b) ? "stay" : b.g === "night" ? "night" : "eat";
    if (b.vt === "cabaret" || !want(k) || (area && b.d !== area)) continue;
    if (cz && !b.cz?.includes(cz as never)) continue;
    const s = Math.max(score(b.n, q), ...(ALIAS[b.i] ?? []).map((a) => score(a, q))) || (q && b.cz?.some((c) => norm(cuisineLabel(c)).includes(q)) ? 15 : 0) || (q && b.vt && b.vt.includes(q) ? 15 : 0);
    if (!s) continue;
    const facts = [b.l, b.c, b.cz?.map(cuisineLabel).join("/"), b.a, b.tw, b.p ? `tel ${b.p}` : "", b.in ? `inside a hotel${b.fl ? `, ${b.fl}` : ""}` : "", b.hrs, nowLine(b.hrs), b.winter?.open ? `THIS WINTER: ${b.winter.t}` : ""].filter(Boolean).join(" · ");
    out.push({ n: b.n, kind: k, area: areaName(b.d), facts, link: url(`/listing/${encodeURIComponent(b.i)}`), s });
  }
  out.sort((x, y) => y.s - x.s || x.n.localeCompare(y.n));
  const total = out.length;
  return { total, order: "best name match first, then A to Z: not a ranking, so never call the first one the best", results: out.slice(0, 8).map(({ s: _s, ...r }) => r), note: total > 8 ? "More on the site's area pages." : undefined };
}

/** Venue details worth knowing when choosing: type, cuisines, where in a hotel, opening hours. */
function aboutBiz(id: string): string | undefined {
  const b = getBusiness(id);
  if (!b) return undefined;
  const host = b.in ? getBusiness(b.in)?.n : undefined;
  const park = b.at ? POIS.find((p) => p.i === b.at)?.n : undefined;
  return [b.vt ?? b.l, b.cz?.map(cuisineLabel).join("/"), host ? `inside ${host}${b.fl ? `, ${b.fl}` : ""}` : "", park ? `inside ${park}` : "", b.hrs, b.winter?.open ? `THIS WINTER: ${b.winter.t}` : ""].filter(Boolean).join(" · ");
}

let bizMap: Map<string, (typeof BUSINESSES)[number]> | null = null;
const bizById = () => (bizMap ??= new Map(BUSINESSES.map((b) => [b.i, b])));
/** A closure or renovation notice for a spot, so Aphrodite says it before recommending the place. */
export function noticeOf(key: string): string | undefined {
  if (key.startsWith("place-")) {
    const p = PLACES.find((x) => `place-${x.slug}` === key);
    const season = seasonFor(key);
    return p?.notice?.t ?? (isClosed(season) ? seasonLine(season!) : undefined);
  }
  const r = POIS.find((x) => x.i === key);
  if (!r) return undefined;
  const season = seasonFor(r.i);
  return r.notice ?? (isClosed(season) ? seasonLine(season!) : undefined);
}
/** "RIGHT NOW: Open now, until 17:00" when we can read the hours with confidence; nothing otherwise. */
const nowLine = (hrs?: string) => { const l = openLine(openState(parseHours(hrs), new Date())); return l ? `RIGHT NOW: ${l} (from the published hours)` : ""; };
function whatsNear(a: Args, ctx: Ctx) {
  const at = resolve(S(a.place), ctx);
  if (!at) return { error: northNote(S(a.place)) ?? `Couldn't find "${S(a.place)}". Ask which hotel, beach or town they mean.` };
  const n = Math.min(8, Math.max(1, Number(a.limit) || 5));
  const kind = S(a.kind) as Spot["k"];
  const cz = kind === "eat" ? S(a.cuisine) : "";
  const pool = cz ? spots().filter((s) => s.k !== "eat" || bizById().get(s.key)?.cz?.includes(cz as never)) : spots();
  const list = nearestOf(at.ll, pool, kind, n, at.key);
  return {
    from: { n: at.n, link: url(at.href) },
    results: list.map(({ s, d }) => ({ n: s.n, NOTICE: noticeOf(s.key), about: aboutBiz(s.key) ?? s.sub, ...near(s.ll, d), approx_pin: s.approx || undefined, link: url(s.href) })),
    see_all: url(`${at.href.startsWith("/listing/") ? at.href + "/around" : "/around"}`),
  };
}

function distance(a: Args, ctx: Ctx) {
  const f = resolve(S(a.from), ctx), t = resolve(S(a.to), ctx);
  if (!f || !t) return { error: northNote(!f ? S(a.from) : S(a.to)) ?? `Couldn't find ${!f ? S(a.from) : S(a.to)}.` };
  const d = km(f.ll, t.ll);
  return { from: f.n, to: t.n, ...near(t.ll, d), note: "Straight-line distance; roads add a bit. Times and fares are estimates." };
}

function pharmacies(a: Args) {
  const dist = DISTRICTS.find((d) => d.id === S(a.district));
  const date = /^\d{4}-\d{2}-\d{2}$/.test(S(a.date)) ? S(a.date) : cyToday();
  if (!dist) return { error: "Unknown district" };
  const list = dutyOn(dist.id, date);
  if (!list) return { district: dist.name, date: fmtDay(date), error: `The published rota runs to ${fmtDay(DUTY_TO)}. Nothing for this date yet.`, link: url(dutyHref(dist.id)) };
  const h = dutyHours(date);
  return {
    district: dist.name, date: fmtDay(date), hours: `${h.text} (${h.why})`,
    pharmacies: list.map((x) => ({ town: x.te, address: x.a, landmark: x.near, phone: x.ph ? `+357 ${x.ph}` : undefined, map: dirFor(x) })),
    emergency: "112",
    source: "Ministry of Health duty rota",
    link: url(dutyHref(dist.id)),
  };
}

const UA = `welovecy.com ${process.env.WEATHER_CONTACT ?? "https://welovecy.com"}`;
async function weather(a: Args) {
  const id = asArea(a.area) ?? "ayianapa";
  const c = DEST_CENTRE[id];
  const out: Record<string, unknown> = { area: areaName(id), link: url("/weather") };
  try {
    const r = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${c[0].toFixed(3)}&lon=${c[1].toFixed(3)}`, { headers: { "User-Agent": UA }, next: { revalidate: 1800 } });
    if (r.ok) {
      const j = (await r.json()) as { properties: { timeseries: Step[] } };
      out.forecast = parseForecast(j.properties.timeseries, Date.now());
      out.forecast_source = "MET Norway";
    }
  } catch { out.forecast = "unavailable right now"; }
  const st = sunTimes(new Date(), c);
  out.today = { sunrise: cyTime(st.rise), sunset: cyTime(st.set) };
  const cl = CLIMATE[id];
  const m = Number(a.month);
  if (cl && m >= 1 && m <= 12) out.averages = { month: MONTHS[m - 1], high_c: cl.hi[m - 1], low_c: cl.lo[m - 1], rainy_days: Math.round(cl.rain[m - 1]), sea_c: cl.sea?.[m - 1], sun_hours: cl.sun[m - 1] };
  return out;
}

const TOWN_WORDS: Record<string, string[]> = { Larnaca: ["larnaca", "larnaka"], Nicosia: ["nicosia", "lefkosia"], Limassol: ["limassol", "lemesos"], Paphos: ["paphos", "pafos"] };
/** The big town a destination means, when they name one ("Larnaca", "Finikoudes in Larnaka" stays a place). */
const townAsked = (q: string) => { const n = norm(q).trim(); return TOWNS.find((t) => TOWN_WORDS[t].includes(n)); };
/** To another town: a local bus all the way, or the walk or local bus to the stop where the intercity bus calls, then that bus. Timetable times. */
function changeTrip(from: LL, town: string, date: string, mins: number) {
  const entries = BUS.stops.map((s) => [s.i, s.ll[0], s.ll[1], s.n, towards(s.i)] as [string, number, number, string, string]);
  const near = stopsNear(from, entries, 0.8, 5, true), centre = stopsNear(TOWN_MID[town], entries, 0.8, 6, false);
  const hubs = hubList().filter((h) => h[4][town]).map((h) => ({ id: h[0], n: h[3], ll: [h[1], h[2]] as LL, d: km(from, [h[1], h[2]]), rides: h[4][town] })).filter((h) => h.d <= 8).sort((a, b) => a.d - b.d).slice(0, 6);
  const data = Object.fromEntries([...near, ...hubs, ...centre].map((s) => [s.id, stopTimes(s.id)]).filter((e) => e[1])) as Record<string, StopTimes>;
  const got = bestToTown(town, near, hubs, centre, data, date, mins);
  if (!got) return null;
  const day = (m: number) => clockText(m) + (m >= 1440 ? " tomorrow" : "");
  const tell = (j: Journey) => ({
    leave_by: day(j.by),
    walk_to: `${j.from.n}, ${fmtD(j.from.d)}, about ${j.walk} min on foot (estimate)`,
    ...(j.first ? { first_bus: { route: j.first.route, leaves: day(j.first.at), from: j.from.n, get_off: j.hub.n, arrives: `about ${clockText(j.first.arr)}${j.first.est ? " (estimate)" : ""}` }, change_at: `${j.hub.n}, ${j.spare} minutes to spare` } : {}),
    [j.off ? "bus_no_change" : "intercity_bus"]: { route: j.second.route, to: town, leaves: day(j.second.at), from: j.hub.n, ...(j.off ? { get_off: `${j.off.n}, ${fmtD(j.off.d)} from the centre` } : {}), ...(j.ride ? { in_town_from: `about ${clockText(j.second.at + j.ride)} (timetable)`, ride: `${j.ride} min` } : {}) },
    ...(j.after ? { next_if_missed: day(j.after) } : {}),
    stop_link: url(`/buses/stop/${j.from.id}`),
  });
  return {
    ...tell(got.main), ...(got.alt ? { other_way: tell(got.alt) } : {}),
    say: "Give the main journey as short numbered steps with the leave-by time first, then the other way in one line if there is one. Times are the official timetable; say so. Do not add a price.",
    page: url("/buses"),
  };
}

function buses(a: Args, ctx: Ctx) {
  if (a.airport) {
    return { services: BUS.airport.map((s) => ({ airport: s.air, operator: s.op, route: s.route, number: s.num, change: s.change, board: s.board, timetable: s.web, book: s.book, phone: s.ph })), link: url("/buses"), source: BUS.source.t };
  }
  const at = resolve(S(a.place), ctx);
  if (!at) return { error: northNote(S(a.place)) ?? "Which hotel, beach or town?", link: url("/buses") };
  const later = whenClock(S(a.when));
  const c = later ?? cyClock();
  const dayWord = later && later.date !== cyClock().date ? ` on ${new Date(later.date + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short", timeZone: "UTC" })}` : "";
  if (a.to) {
    const town = townAsked(S(a.to));
    const trip = town ? changeTrip(at.ll, town, c.date, c.mins) : null;
    if (town && trip) return { from: at.n, to: town, [later ? "from_time" : "now"]: clockText(c.mins) + dayWord, journey: trip, source: BUS.source.t };
    const dest = resolve(S(a.to), { ...ctx, base: null });
    if (!dest) return { error: northNote(S(a.to)) ?? "Where do they want to go?", link: url("/buses") };
    const entries = BUS.stops.map((s) => [s.i, s.ll[0], s.ll[1], s.n, towards(s.i)] as [string, number, number, string, string]);
    const from = stopsNear(at.ll, entries, 1.0, 5, true), to = stopsNear(dest.ll, entries, 0.8, 6, false);
    const backFrom = stopsNear(dest.ll, entries, 0.8, 6, true), backTo = stopsNear(at.ll, entries, 1.0, 6, false);
    const data = Object.fromEntries([...from, ...to, ...backFrom, ...backTo].map((s) => [s.id, stopTimes(s.id)]).filter((e) => e[1])) as Record<string, StopTimes>;
    const all = km(at.ll, dest.ll) <= 0.8 ? [] : directBuses(from, to, data, c.date, c.mins, 6);
    const back = lastBack(backFrom, backTo, data, c.date);
    // never suggest a trip out that arrives after the last bus back has gone
    const arrive = (x: (typeof all)[number]) => (x.at + (x.ride ?? Math.round(km(x.from.ll, x.off.ll) * 2.5))) % 1440;
    const list = (back.last ? all.filter((x) => back.last!.at >= arrive(x) + 15) : all).slice(0, 3);
    const tooLate = all.length > 0 && list.length === 0;
    const [tlo, thi] = taxiRange(km(at.ll, dest.ll));
    return {
      from: at.n, to: dest.n, [later ? "from_time" : "now"]: clockText(c.mins) + dayWord,
      ...(km(at.ll, dest.ll) <= 0.8 ? { note: `It's about ${fmtD(km(at.ll, dest.ll))}, a short walk.` } : {}),
      direct: list.map((x) => ({
        route: x.route, final_stop: x.to, operator: x.op, board_at: x.from.n, walk_to_stop: near(x.from.ll, x.from.d).getting_there,
        leaves: clockText(x.at) + (x.at >= 1440 ? (later ? " the next day" : " tomorrow") : ""), ride: x.ride ? `about ${x.ride} min (timetable)` : "to the end of the line",
        get_off: x.off.n, then_walk: fmtD(x.off.d), stop_link: url(`/buses/stop/${x.from.id}`),
      })),
      last_bus_back: back.last ? `${clockText(back.last.at)} (${back.last.route}) from ${back.last.from.n}` : "none today: no direct bus back, so they would need to change buses or take a taxi",
      taxi_each_way: `€${tlo}–${thi} (estimate)`,
      ...(tooLate ? { too_late: "Every bus out today would arrive after the last bus back has gone. Say so plainly, give the last bus back and the taxi range, and do not suggest going there by bus tonight." } : {}),
      ...(list.length || tooLate ? {} : { none: "No direct bus in the next few hours. They may need to change buses: suggest the route pages, a taxi range, or ask what time they want to travel." }),
      dest_link: url(dest.href), source: BUS.source.t,
    };
  }
  const stops = nearestOf(at.ll, spots(), "bus", 3, at.key);
  const keys = [...new Set(stops.flatMap(({ s }) => BUS.stops.find((x) => x.i === s.key)?.rk ?? []))];
  return {
    from: at.n, [later ? "from_time" : "now"]: clockText(c.mins) + dayWord,
    stops: stops.map(({ s, d }) => {
      const st = stopTimes(s.key);
      const next = st ? nextDepartures({ [s.key]: st }, c.date, c.mins, 4, 18 * 60) : [];
      return { n: s.n, direction: towards(s.key) || "Buses end here", ...near(s.ll, d), routes: s.rt, next: next.map((x) => `${x.route} to ${x.to} at ${clockText(x.at)}${x.at >= 1440 ? (later ? " the next day" : " tomorrow") : ""}`), link: url(s.href) };
    }),
    routes: busRoutesAt(keys).slice(0, 8).map((r) => ({ route: r.r, name: r.l, operator: r.op, timetable: r.web })),
    note: "Next times are the official timetable at that stop. The stop page shows live delays where buses report them.",
    source: BUS.source.t,
  };
}

function islandUpdates(a: Args) {
  const words = norm(S(a.query)).split(" ").filter((w) => w.length > 2);
  const now = Date.now();
  const live = liveUpdates(now).filter((u) => !a.category || u.category === a.category);
  const hits = words.length ? live.filter((u) => words.some((w) => norm(`${u.title} ${u.summary} ${u.html.replace(/<[^>]+>/g, " ")}`).includes(w))) : live;
  const list = (hits.length ? hits : live).slice(0, 5);
  return {
    checked_at: new Date(now).toISOString(),
    note: hits.length || !words.length ? "Only live items. Say the status plainly: 'announced' means not decided yet; never present it as confirmed. Give the date it was updated and link the update." : "Nothing matched those words; these are the other live updates. If none fits, say we have no update on it and suggest the official source.",
    updates: list.map((u) => ({
      title: u.title, status: STATUS_LABEL[u.status], category: CATEGORY_LABEL[u.category], summary: u.summary,
      text: u.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 1200),
      published: u.published, updated: u.updated, ends: u.expires ?? null,
      sources: u.sources.map((s) => `${s.t} ${s.u}`), link: url(updateHref(u.slug)),
    })),
  };
}

/** What a municipality's winter guide lists as open, nearest first when we know where the visitor is. */
function openThisWinter(a: Args, ctx: Ctx) {
  const kindOf = (b: (typeof BUSINESSES)[number]) => (isStay(b) ? "stay" : b.g === "cafe" ? "cafe" : b.g === "night" ? "bar" : "eat");
  const want = S(a.kind);
  const from = resolve(S(a.near), ctx)?.ll;
  const list = BUSINESSES.filter((b) => b.winter?.open && (!want || kindOf(b) === want))
    .map((b) => ({ b, d: from && b.ll ? km(from, b.ll) : null }))
    .sort((x, y) => (x.d ?? 99) - (y.d ?? 99) || x.b.n.localeCompare(y.b.n));
  if (!list.length) return { places: [], note: "We hold no winter guide for this. Say so, and that most resort places close from November to March, so call first." };
  return {
    source: "Paralimni-Deryneia Municipality, Protaras Riviera winter guide 2026 to 2027 (3 hotels, 34 places to eat and drink)",
    area: "Protaras, Pernera, Kapparis and Paralimni only. For Ayia Napa or anywhere else, we have no such list: say to call first.",
    note: "Listed as open this winter, not a promise about today. Give hours only when the place has them here, and say whose they are: a line that starts 'Tripadvisor lists' is Tripadvisor's, so add 'call to check'. Name up to five, nearest first, each with its link.",
    page: url("/protaras-riviera#h-winter"),
    places: list.slice(0, 12).map(({ b, d }) => ({
      name: b.n, kind: b.l, where: [b.tw, b.a].filter(Boolean).join(", "), ...(b.p ? { phone: b.p } : {}), ...(b.hrs ? { hours: b.hrs } : {}), ...(nowLine(b.hrs) ? { now: nowLine(b.hrs) } : {}),
      ...(d != null ? { away: howFar(d) } : {}), link: url(listingHref(b.i)),
    })),
    more: Math.max(0, list.length - 12),
  };
}

/** Christmas and New Year at hotels, from the same records as the guide. An area we hold nothing for says so plainly. */
function festiveOffers(a: Args) {
  const today = cyDate();
  const page = url(FESTIVE_HREF);
  if (seasonOver(today)) return { ended: true, note: "This festive season has ended. Say so; offer no hotel or price." };
  const areas = liveByArea(today);
  const want = norm(S(a.area));
  const hit = want ? areas.map((g) => ({ area: g.area, hotels: g.hotels.filter((h) => norm(`${g.area} ${h.town} ${h.name}`).includes(want)) })).filter((g) => g.hotels.length) : areas;
  const covered = areas.map((g) => `${g.area} (${g.hotels.length})`).join(", ");
  if (want && !hit.length) return { none_in: S(a.area), covered, page, note: `We hold no hotel offer in ${S(a.area)}. Say so plainly, name the areas we do cover, and link the guide. Never name a hotel that is not in this result.` };
  return {
    page, source: `${FESTIVE.source.t} ${FESTIVE.source.u}`, checked: FESTIVE.checked, covered,
    note: "Editorial, not advertising. Name at most four hotels with one or two offers each, then link the guide for the rest. Give a price only exactly as written here, with its meal and date; where there is none say 'ask the hotel for the price'. Never call anything cheap or the best. Booking is with the hotel.",
    hotels: hit.flatMap((g) => g.hotels.map((h) => ({
      name: h.name, town: h.town, area: g.area, phone: h.phone ?? null, hotel_page: url(listingHref(h.id)),
      offers: liveOffers(h, today).slice(0, want ? 8 : 3).map((o) => ({ when: whenOf(o), what: o.t, time: o.time ?? null, price: o.price ?? "ask the hotel", note: o.note ?? null })),
    }))),
  };
}

function know(a: Args) {
  const facts = searchFacts(S(a.query));
  if (!facts.length) return { facts: [], note: "No checked fact for this. Try guides or site_pages, or say you don't know.", page: url(KNOW_HREF) };
  return { checked: KNOW_CHECKED, page: url(KNOW_HREF), facts: facts.map((f) => ({ fact: f.t, sources: f.src.map((x) => x.t + " " + x.u), link: url(`${KNOW_SECTIONS.find((x) => x.id === f.sec)?.own ?? KNOW_HREF}#${f.id}`) })) };
}

function guides(a: Args, ctx: Ctx) {
  const q = norm(S(a.query));
  const words = q.split(" ").filter((w) => w.length > 2);
  const scored = GUIDES.map((g) => {
    const hay = norm(`${g.title} ${g.description} ${g.topic}`);
    return { g, s: words.filter((w) => hay.includes(w)).length };
  }).filter((x) => x.s).sort((x, y) => y.s - x.s).slice(0, 3);
  // The best match comes with its full text (buses, fares, times live in the body, not just the quick facts).
  const plain = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
  const results = scored.map(({ g }, i) => ({ title: g.title, about: g.description, quick: g.quick.slice(0, 6), text: i === 0 ? plain(g.html).slice(0, 3200) : undefined, link: url(guideHref(g.slug)), updated: g.updated }));
  // An airport guide asked about with a resort the partner covers: hand over the partner check too, in code,
  // so the recommendation doesn't depend on a second tool call. An airport name alone never matches.
  const top = scored[0]?.g;
  const p = top && partnerForGuide(top.slug);
  const stay = S(a.query).replace(/\b(larnaca|larnaka|paphos|pafos)\s+airport\b/gi, " ");
  const hit = p && partnerFor("airport_transfer", { text: stay });
  return hit ? { results, ...transferPartner({ service: "airport_transfer", staying: stay }, ctx) } : { results };
}

/** Every page in the sitemap, so new sections are searchable the moment they ship. */
let pageIndex: { path: string; words: string }[] | null = null;
function sitePages(a: Args) {
  pageIndex ||= sitemap().map((e) => { const path = new URL(e.url).pathname; return { path, words: norm(path.replace(/[/-]+/g, " ")) }; })
    .filter((x) => !x.path.startsWith("/listing/"));
  const words = norm(S(a.query)).split(" ").filter((w) => w.length > 2);
  const hits = pageIndex.map((x) => ({ x, s: words.filter((w) => x.words.includes(w)).length })).filter((h) => h.s).sort((p, q) => q.s - p.s || p.x.path.length - q.x.path.length);
  return { results: hits.slice(0, 6).map((h) => ({ page: h.x.words || "home", link: url(h.x.path) })) };
}

function fuelPrices() {
  const w = fuelWeek();
  const fuels = (Object.keys(FUEL_NAME) as FuelKey[]).map((k) => ({ fuel: FUEL_NAME[k], average: w.fuels[k].avg, cheapest: w.fuels[k].min, dearest: w.fuels[k].max, unit: "euro a litre" }));
  return {
    week_of: w.date, fuels,
    note: "Island-wide figures for that week. Prices change daily and differ by station. For a station's price today, the observatory site lists every station (free, no sign-in, a verification code per search).",
    check_today: FUEL.check.u, link: "/petrol",
  };
}

function events(a: Args) {
  const iso = (v: unknown) => (/^\d{4}-\d{2}-\d{2}$/.test(S(v)) ? S(v) : "");
  const from = iso(a.from) || cyToday();
  const to = iso(a.to) || addD(from, 60);
  const district = S(a.district), type = S(a.type);
  const fit = (e: (typeof EVENTS)[number]) => (!district || e.district === district || e.district === "all") && (!type || e.type === type);
  const dated = EVENTS.filter((e) => fit(e) && overlaps(e, from, to)).sort((x, y) => x.start!.localeCompare(y.start!));
  const tbc = datesTbc().filter(fit);
  const row = (e: (typeof EVENTS)[number]) => ({ n: e.name, type: e.type, when: whenText(e), time: e.time, town: e.town, about: e.desc, price: e.price, organiser: e.organiserUrl, tickets: e.ticketUrl, source: e.source, link: url(`/explore/events#${e.id}`) });
  return {
    from, to, results: dated.slice(0, 10).map(row), dates_not_announced: tbc.slice(0, 5).map(row),
    note: dated.length ? undefined : "Nothing listed for these dates yet. Our events list is growing; suggest the events page or asking in the Facebook group.",
    link: url(type === "festival" || type === "christmas" ? "/explore/festivals" : "/explore/events"),
  };
}

async function flightsTool(a: Args) {
  const id = String(a.airport ?? "").toUpperCase();
  if (!isAirport(id)) return { error: "Ask which airport: Larnaca (LCA) or Paphos (PFO)." };
  const air = AIRPORTS[id];
  const board = await getBoard(id);
  const link = url("/flights");
  if (!board) return { airport: air.name, unavailable: true, say: `The live board isn't answering right now. Point them to ${air.official} and their airline.`, link };
  const dirs = a.direction === "arrivals" || a.direction === "departures" ? [a.direction as "arrivals" | "departures"] : (["arrivals", "departures"] as const);
  const q = typeof a.query === "string" ? a.query : "";
  const row = (f: Flight, d: "arrivals" | "departures") => ({ flight: f.no, also: f.also, airline: f.airline, [d === "arrivals" ? "from" : "to"]: f.place, scheduled: f.sched, now: f.now, state: stateText(f, d === "arrivals" ? "arr" : "dep"), live_update: f.live, gate: f.gate, baggage_belt: f.belt });
  const out: Record<string, unknown> = { airport: air.name, updated: new Date(board.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Nicosia" }), link, official: air.official, note: "Times are local Cyprus time. The airline and Hermes Airports have the final word; tell them to confirm before setting off. Never invent a gate or a delay." };
  for (const d of dirs) {
    const all = board[d];
    if (q) out[d] = findFlights(all, q).slice(0, 6).map((f) => row(f, d));
    else {
      const upcoming = all.filter((f) => f.schedAt > board.at - 30 * 60_000);
      out[d] = { disrupted: upcoming.filter((f) => f.state === "delayed" || f.state === "cancelled" || f.state === "diverted").slice(0, 8).map((f) => row(f, d)), next: upcoming.slice(0, 5).map((f) => row(f, d)), listed: upcoming.length };
    }
  }
  return out;
}

/** "Which municipality is Pernera in?", "where is Vavla?": from the place index, facts only, any spelling. */
function placeInfo(a: Args) {
  const name = S(a.name).replace(/\b(village|town|resort|area)\b/gi, " ").trim();
  if (!name) return { error: "Which town or village?" };
  if (NORTH.test(norm(name))) return { error: northNote(name) };
  const DIST: Record<string, string> = { nicosia: "nicosia", lefkosia: "nicosia", limassol: "limassol", lemesos: "limassol", larnaca: "larnaca", larnaka: "larnaca", paphos: "paphos", pafos: "paphos", famagusta: "protaras", ammochostos: "protaras" };
  const area = asArea(a.area) ?? DIST[norm(S(a.area))];
  const g = nameGroup(name, area);
  if (!g) {
    const same = INDEX_PLACES.filter((p) => norm(p.n) === norm(name) || norm(p.o.replace(/\s*\(.*\)$/, "")) === norm(name));
    if (same.length > 1) return { ask: `There is more than one ${same[0].n}: ${same.map((p) => `${p.o} in ${p.d} district`).join("; ")}. Ask which one they mean, then call place_info again with area.` };
    return { not_found: `We don't have "${name}" as a town or village in the Republic of Cyprus. It may be a street, a hotel or a beach: try find_places. Never guess where it is.` };
  }
  const p = g.place;
  const listed = [...BUSINESSES, ...POIS].filter((r) => { const x = nameGroup((r as { tw?: string }).tw, (r as { d?: string }).d); return x && x.n === g.n && x.place.c === p.c; }).length;
  return {
    name: g.n, greek: g.el, also_written: g.words.filter((w) => w !== g.n && w !== g.el).slice(0, 6),
    where: placeLine(g),
    district: p.d,
    ...(g.popular
      ? (g.popular.unsure ? { note: `${g.n} is a name people use, not an official unit. We have not confirmed from an official source which community it lies in, so do not say.` } : { part_of: p.n, part_of_official_name: p.o, note: `${g.n} is the name everyone uses; officially it lies in ${p.n}. Keep calling it ${g.n}.` })
      : { kind: p.t === "community" ? "community with its own council" : p.t === "seat" ? "seat of its municipality" : "municipal district", municipality: p.m ? `${muniShown(p.m)} municipality` : undefined, official_name: p.o !== g.n ? p.o : undefined }),
    flag: p.f === "partly_occupied" ? "Part of this community's land is north of the line; we cover only the part in the Republic." : p.f === "buffer_zone" ? "In the UN buffer zone." : p.f === "SBA" ? "Inside the British Sovereign Base Area." : undefined,
    listed_with_us: listed, see: url(`/search?q=${encodeURIComponent(g.n)}`),
    source: INDEX_SOURCE.t,
    how_to_answer: "Answer in one or two sentences with the name they used. Say the district, and the municipality or the place it is part of when given. Do not add population, history or anything not here. If listed_with_us is 0, say we list nothing there yet rather than describing the village.",
  };
}

let REACH: ReachIndex | null = null;
const cyMonthNow = (at: Date) => Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Nicosia", month: "numeric" }).format(at));
/** How one stop of a plan is described to the assistant: only what the planner page itself would show. */
function planStop(p: PlanPlace, c: PlanChoice, s: PlanSeason, day: string) {
  const open = s.at ? todayHours(p.ho, s.at) : null;
  return {
    n: p.n, link: url(p.h), about: p.c, town: p.t || undefined, why: planWhy(p, c, s),
    entry: p.free ? "Free to enter" : "Not confirmed by us: say to check entry on its page. Never call it free and never give a price.",
    open: open?.length ? `Open ${day} ${spanText(open)}` : p.hrs ? "Opening hours are on its page" : p.free || p.g === "village" ? undefined : "Not confirmed: say to check it is open before going",
    call_ahead: p.call ? true : undefined,
  };
}
/**
 * "What shall we do today?", answered by the planner's own rules (src/lib/planner.ts and busDay.ts), so
 * Aphrodite and the planner page give the same day for the same choices.
 */
function dayPlan(a: Args, ctx: Ctx) {
  const asked = S(a.place);
  // no place named, or "my base" with none saved: where they shared, else their hotel, else we ask
  const at = (asked && !/^(my )?(base|hotel)$/i.test(asked) ? resolve(asked, ctx) : null) ?? (NORTH.test(norm(asked)) ? null : ctx.here ?? ctx.base ?? null);
  if (!at) return { error: northNote(S(a.place)) ?? "Ask which hotel, town or village they are staying in, then call day_plan again.", link: url("/today") };
  const pick = <T extends string>(list: readonly T[], v: unknown, d: T) => list.find((x) => norm(x) === norm(S(v))) ?? d;
  const c: PlanChoice = { who: pick(PLAN_WHO, a.who, "Couple"), mood: pick(PLAN_MOOD, a.mood, "Surprise me"), time: pick(PLAN_TIME, a.time, "Half day"), free: a.free === true, rain: a.indoor === true, bus: a.by_bus === true };
  const pool = planPool(), now = new Date();
  // the link opens the planner on this same day: it carries a town name, never the hotel or a position
  const town = [...PLAN_TOWNS, ...planTowns()].map((t) => [km(at.ll, t.ll), t] as const).sort((x, y) => x[0] - y[0])[0][1];
  const open = (ids: string[]) => url(`/today?${shareQuery(ids, town.n, c)}`);
  const base = { from: at.n, for: `${c.who}, ${c.mood === "Surprise me" ? "any mood" : c.mood.toLowerCase()}, ${c.time.toLowerCase()}${c.free ? ", free only" : ""}${c.rain ? ", indoors" : ""}`, planner: url("/today") };
  const season0 = seasonOf(cyMonthNow(now));
  const resort = RESORTS.has(town.d) && !season0.resortsOpen ? "Most places in Protaras and Ayia Napa are closed until April, so only open-air places and the few with confirmed winter hours are offered there. Say this in one short line." : undefined;
  const rules = "Give this day in order as a short plan with the times, one line per stop, and nothing that is not in it: no extra stops, no prices, no opening times beyond those given. Say once that drives, walks and visit lengths are estimates. Use each stop's `entry` and `open` words as they are. End with the link [Open this day in the planner](" ;
  if (c.bus) {
    const stops = BUS.stops.map((x) => [x.i, x.ll[0], x.ll[1], x.n, towards(x.i)] as [string, number, number, string, string]);
    const clock = busClock(cyClock()), day = clock.tomorrow ? "tomorrow" : "today";
    const s: PlanSeason = { ...season0, at: new Date(`${clock.date}T07:00:00Z`) };
    const x = busCandidates(pool, c, s, at.ll, stops, (REACH ??= reachIndex()), 1, new Set());
    if (!x) return { ...base, by_bus: true, none: `There is no bus stop within about a kilometre of ${at.n}. Offer the day by car or a taxi instead.` };
    const data: Record<string, StopTimes> = {};
    for (const id of busStopIds(x)) { const f = stopTimes(id); if (f) data[id] = f; }
    const d = busDaysFrom(x, pool, c, s, new Set(), data, clock.date, clock.mins)[0];
    if (!d) return { ...base, by_bus: true, none: `Nothing that fits has a direct bus there and back from ${at.n} ${day}. Say so plainly and offer a different mood, more time, or the day by car.` };
    const [lo, hi] = taxiRange(km(at.ll, d.p.ll));
    const ride = (b: typeof d.out) => b.ride ?? Math.round(km(b.from.ll, b.off.ll) * 2.5);
    const ids = [d.p.i, ...(d.extra ? [d.extra.p.i] : [])];
    return {
      ...base, by_bus: true, day, season_note: resort,
      leave_at: planClock(d.leave),
      bus_out: { route: d.out.route, towards: d.out.to, from_stop: d.out.from.n, walk_to_stop_min: walkMinutes(d.out.from.d), leaves: planClock(d.out.at), ride_min: ride(d.out), get_off: d.out.off.n, stop_link: url(`/buses/stop/${d.out.from.id}`) },
      stops: [{ ...planStop(d.p, c, s, day), arrive: planClock(d.arrive), stay: planDur(d.extra ? d.extra.at - d.extra.walk - d.arrive : d.stay) },
        ...(d.extra ? [{ ...planStop(d.extra.p, c, s, day), arrive: planClock(d.extra.at), stay: planDur(d.extra.stay), on_foot_from_first_min: d.extra.walk }] : [])],
      bus_back: { route: d.ret.route, towards: d.ret.to, from_stop: d.ret.from.n, leaves: planClock(d.ret.at), get_off: d.ret.off.n, home_at: planClock(d.home) },
      last_bus_back: { leaves: planClock(d.last.at), route: d.last.route, from_stop: d.last.from.n, first_next_morning: d.next ? planClock(d.next.at) : undefined },
      taxi_if_missed: `about €${lo}–${hi} (estimate)`,
      total: planDur(d.home - d.leave),
      how_to_answer: `${rules}${open(ids)}). Give the bus number, the stop, when it leaves and where to get off, both ways. Always give the last direct bus back and the taxi range as the fallback. Times are from the official timetable and buses can run late: tell them to open the stop page for live times. ${clock.tomorrow ? "It is too late in the day for a bus day out, so this is tomorrow's: say so first." : ""}`,
    };
  }
  const s: PlanSeason = { ...season0, at: now };
  const plan = makePlan(pool, c, s, at.ll, 7, new Set());
  if (!plan) return { ...base, none: `Nothing fits all of that from ${at.n}. Say so and suggest more time or dropping one condition.` };
  const tl = planTimeline(plan, s, at.ll, at.n);
  return {
    ...base, day: "today", season_note: resort,
    stops: tl.rows.filter((r) => r.p).map((r) => ({ ...planStop(r.p!, c, s, "today"), arrive: planClock(r.at), drive_before: `about ${planDur(r.drive ?? 0)} by car (estimate)`, stay: `about ${planDur(planVisit(r.p!, s))}` })),
    leave_at: planClock(tl.rows[0].at), total: planDur(tl.total), driving: planDur(tl.travel),
    how_to_answer: `${rules}${open(plan.stops.map((p) => p.i))}). The times assume leaving at ${planClock(tl.rows[0].at)}; say they can shift the whole day later. If they have no car, call day_plan again with by_bus true.`,
  };
}

export async function runTool(name: string, args: Args, ctx: Ctx): Promise<unknown> {
  switch (name) {
    case "find_places": return findPlaces(args);
    case "whats_near": return whatsNear(args, ctx);
    case "distance": return distance(args, ctx);
    case "pharmacies_on_duty": return pharmacies(args);
    case "weather": return weather(args);
    case "buses": return buses(args, ctx);
    case "guides": return guides(args, ctx);
    case "know": return know(args);
    case "weddings": return weddings(args);
    case "site_pages": return sitePages(args);
    case "island_updates": return islandUpdates(args);
    case "festive_offers": return festiveOffers(args);
    case "open_this_winter": return openThisWinter(args, ctx);
    case "events": return events(args);
    case "place_info": return placeInfo(args);
    case "day_plan": return dayPlan(args, ctx);
    case "fuel_prices": return fuelPrices();
    case "flights": return flightsTool(args);
    case "transfer_partner": return transferPartner(args, ctx);
    case "boat_trips": return boatTrips(args, ctx);
    case "shows": return showsTool(args, ctx);
    default: return { error: "unknown tool" };
  }
}

/* ---------- Advertising partners: code decides eligibility, by where the visitor is staying ---------- */

function stayFrom(text: string, ctx: Ctx): Stay | null {
  const q = norm(text);
  // "my hotel" alone means the hotel they set on the site; "our villa in Peyia" is a place to look up.
  const useBase = !q || /^((my|our|the) )?(base|hotel|villa|apartment|accommodation|here)$|^where (i|we) (am|are|m|re) staying$/.test(q);
  const r = useBase ? (ctx.base ? { ...ctx.base, key: undefined as string | undefined } : null) : resolve(text, ctx);
  const stay: Stay = { text: useBase ? "" : text };
  if (!r) return q && !useBase ? stay : null;
  stay.ll = r.ll;
  const lm = /^\/listing\/([^/]+)$/.exec(r.href);
  const pm = /^\/places\/([^/]+)$/.exec(r.href);
  const dm = /^\/destinations\/([a-z]+)$/.exec(r.href);
  if (lm) {
    const id = decodeURIComponent(lm[1]);
    const b = getBusiness(id), p = getPoi(id);
    if (b) { stay.town = b.tw; stay.area = b.d; }
    else if (p) { stay.town = p.tw; stay.area = p.d; }
  } else if (pm) {
    const pl = getPlace(pm[1]); if (pl) stay.area = pl.dest;
  } else if (dm) stay.area = dm[1] as DestId;
  return stay;
}

function transferPartner(a: Args, ctx: Ctx) {
  const service = (["local_taxi", "car_hire"].includes(S(a.service)) ? S(a.service) : "airport_transfer") as PartnerService;
  const stay = stayFrom(S(a.staying), ctx);
  if (!stay) return { partner: null, ask: "Ask where they are staying (town, area or hotel) before suggesting any transfer company. Meanwhile give the general options." };
  const p = partnerFor(service, stay);
  if (!p) return { partner: null, note: "No partner covers this. Give independent options only (airport bus or shuttle, the taxi rank, booking a transfer in general) and don't name any transfer or taxi company." };
  if (ctx.earlier && ctx.earlier.toLowerCase().includes(p.name.toLowerCase())) {
    return { partner: null, already_mentioned: p.name, note: `You already introduced ${p.name} in this conversation. Don't recommend it again; refer back in a few words only if it helps.` };
  }
  return {
    partner: {
      name: p.name, label: PARTNER_LABEL, what: p.kind, covers: p.coverage.label, about: p.intro,
      airports: p.airports ?? undefined, phone: p.phone ?? undefined, book: p.book, website: p.web, page: url(partnerHref(p.id)),
      guide: p.guides[0] ? url(guideHref(p.guides[0])) : undefined,
    },
    how_to_mention: "After the independent options, one short natural line: name them as our advertising partner for this area, link their page, say they book and confirm the price directly. No prices, no promises about availability or times, never 'best'.",
  };
}

/** Boat trips: our cruise partner's range when the visitor is on the east coast (or hasn't said where). */
const FAR = new Set(["paphos", "akamas", "limassol", "troodos", "nicosia"]);
type WedTown = { id: string; name: string; tel: string; email: string; hours?: string | null; also?: string | null; src: string };
type WedVenue = { n: string; town: string; kind: string; io?: string; cap?: number; note?: string; biz?: string };
type WedRec = { id: string; n: string; area: string; src: string; spaces: { n?: string; io?: string; cap?: string; civil?: boolean }[]; biz?: string };
type WedPlanner = { id: string; n: string; base: string; what: string; ph?: string; web: string };
const WED = wedJson as unknown as { checked: string; towns: WedTown[]; venues: WedVenue[]; receptions: WedRec[]; planners?: WedPlanner[] };
const planners = () => (WED.planners ?? []).map((p) => ({ n: p.n, based: p.base, does: p.what, phone: p.ph, website: p.web }));
// Words visitors use for each town's area.
const WED_WORDS: Record<string, string[]> = { "ayia-napa": ["ayia napa", "agia napa", "napa", "nissi", "makronissos"], paralimni: ["protaras", "paralimni", "pernera", "fig tree", "kapparis", "ayia triada", "cape greco"], larnaca: ["larnaca", "larnaka"], limassol: ["limassol", "lemesos"], paphos: ["paphos", "pafos", "kato paphos", "lemba", "geroskipou"], peyia: ["peyia", "pegeia", "coral bay", "sea caves"], polis: ["polis", "latchi", "latsi", "baths of aphrodite"], nicosia: ["nicosia", "lefkosia"], athienou: ["athienou"] };
function weddings(a: Args) {
  const where = norm(S(a.town));
  const t = where ? WED.towns.find((x) => (WED_WORDS[x.id] ?? []).some((w) => where.includes(w) || w.includes(where))) : undefined;
  const rules = [
    "Both partners give notice together, in person, to the town's Marriage Officer once in Cyprus, with their documents.",
    "Standard: the ceremony is at least 15 clear days after notice (no later than three months), so about 20 days on the island. Special procedure: within 2 to 3 working days, for a higher fee.",
    "Documents: passports, birth certificates, proof of single status (Decree Absolute if divorced, death certificate if widowed), two witnesses aged 18+. Non Greek or English documents need an authorised translation; foreign documents an apostille.",
    "A civil ceremony takes about 10 to 15 minutes and the certificate is given on the day.",
    "Church weddings: town hall paperwork first, then a minister registered with the Ministry of Interior. Civil partnerships are open to any two people, registered at a District Administration.",
  ];
  const guide = url("/weddings");
  if (!t) {
    return {
      guide, rules, checked: WED.checked,
      towns: WED.towns.map((x) => `${x.name}: ${WED.venues.filter((v) => v.town === x.id && v.kind !== "Hotel").length} ceremony spots`),
      planners: planners(),
      how_to_answer: "Give the steps that matter for their question in plain words, then ask which town they're thinking of, or name a few towns with their kind of spots. Link the guide. Say fees change and the town's Marriage Officer confirms them; never quote a fee. If they want someone to organise it, name two or three planners (base and what they do, from their own websites) and link the guide's planners section; never rank them or quote prices.",
    };
  }
  const list = WED.venues.filter((v) => v.town === t.id);
  const spots = list.filter((v) => v.kind !== "Hotel").map((v) => [v.n, v.kind, v.io === "out" ? "outdoor" : v.io === "in" ? "indoor" : "", v.cap ? `up to ${v.cap} guests` : "", v.note ?? ""].filter(Boolean).join(", "));
  const hotels = list.filter((v) => v.kind === "Hotel").map((v) => ({ n: v.n, link: v.biz ? url(listingHref(v.biz)) : undefined }));
  const recs = WED.receptions.filter((r) => (WED_WORDS[t.id] ?? []).some((w) => norm(r.area).includes(w))).map((r) => ({ n: r.n, area: r.area, spaces: r.spaces.map((x) => [x.n, x.io, x.cap, x.civil ? "civil ceremonies on site" : ""].filter(Boolean).join(", ")), their_page: r.src, link: r.biz ? url(listingHref(r.biz)) : undefined }));
  return {
    guide: `${guide}#town-${t.id}`, town: t.name, rules, checked: WED.checked,
    ceremony_spots: spots,
    hotels_licensed_for_ceremonies: hotels,
    also: t.also ?? undefined,
    wedding_office: { phone: t.tel, email: t.email, hours: t.hours ?? undefined, official_page: t.src },
    reception_venues_nearby: recs.length ? recs : undefined,
    planners: planners(),
    planners_link: `${guide}#planners`,
    how_to_answer: [
      "If they want a planner, name two or three, preferring ones based near this town, with what they do and their website, and link the planners section. Never rank them or quote prices.",
      "Answer what they asked first. For where to marry: name the official spots that fit (beach, garden, indoor), then a few licensed hotels, linking hotel pages when there's a link.",
      "Give the wedding office phone and email so they can book a date, and link the guide section.",
      "Reception venues come from the venues' own websites: say so, and say to ask each venue whether the ceremony itself can be held there.",
      "Never quote fees. Never invent a venue that isn't in this list; say other spots may exist and the Marriage Officer has the full list.",
    ],
  };
}

// Which departure harbours suit a visitor's area. Ayia Napa is our partner's only (agreed with Dami, 3 Dec 2026).
const HARBOURS_FOR: Partial<Record<DestId, string[]>> = { akamas: ["Latchi", "Paphos"], paphos: ["Paphos", "Latchi"], limassol: ["Limassol"], troodos: ["Limassol"], larnaca: ["Larnaca"], nicosia: ["Larnaca", "Limassol"], protaras: ["Protaras"], ayianapa: [] };
const PARTNER_AREAS = new Set<string>(["ayianapa", "protaras"]);
function boatTrips(a: Args, ctx: Ctx) {
  const p = ACTIVE_PARTNERS.find((x) => x.services.includes("boat_trip"));
  const o = p ? offersFor(p.id) : undefined;
  const where = S(a.where);
  const stay = where ? stayFrom(where, ctx) : (ctx.base ? stayFrom("my base", ctx) : null);
  const area = stay?.area;
  const usePartner = !!p && !!o && (!area || PARTNER_AREAS.has(area) || (stay ? covers(p, stay) : false));
  const harbours = area ? HARBOURS_FOR[area] ?? [] : [];
  const ops = BOATS_LIST.filter((r) => r.harbour && harbours.includes(r.harbour)).map((r) => ({
    n: r.n, harbour: r.harbour, kind: r.cat, about: r.desc, trips: (r.offers ?? []).map((x) => [x.n, x.line, x.len].filter(Boolean).join(": ")),
    notice: r.notice, phone: r.ph ? `+357 ${r.ph}` : undefined, booking: r.hrsNote, website: r.web ?? undefined, link: url(`/listing/${encodeURIComponent(r.i)}`),
  }));
  const intro = !!p && !!ctx.earlier && ctx.earlier.toLowerCase().includes(p.name.toLowerCase());
  const partner = usePartner && p && o ? {
    partner: { name: p.name, label: PARTNER_LABEL, what: p.kind, covers: p.coverage.label, about: p.intro, phone: p.phone ?? undefined, book: p.book, website: p.web, page: url(partnerHref(p.id)) },
    sails_from: "Ayia Napa harbour, meeting at the Black Pearl 30 minutes before departure",
    cruises: o.items.map((c) => ({ name: c.name, about: c.line, length: c.hrs, route: c.route, includes: c.inc, price: c.price, book: c.u })),
    private_charter: o.charter?.line,
    good_to_know: o.know,
    prices_checked: o.checked,
  } : { partner: null };
  const rules = [
    area === "ayianapa" || (!area && usePartner)
      ? `Ayia Napa: build the answer around ${p?.name}'s cruises only. Don't name or suggest other boat operators for Ayia Napa; if asked, say other boats also sail from the harbour and they can compare there.`
      : "",
    ops.length ? `Other harbours: suggest two or three operators from "operators" that fit what they want, one line each with the trip and its times from "trips", link each listing, and link [Boat trips](${url("/boat-trips")}) for the rest. Never quote prices for these. If an operator has a notice (closed for winter), say it first.` : "",
    usePartner && p && area === "protaras" ? `Protaras: give the Protaras boats first, then mention ${p.name}'s cruises from nearby Ayia Napa harbour.` : "",
    usePartner && p ? (intro ? `You already introduced ${p.name} as our advertising partner; don't repeat the label.` : `Say once, naturally, that ${p.name} is our advertising partner, and link their page [${p.name}](${url(partnerHref(p.id))}).`) : "",
    usePartner ? "For the partner, prices go at the end of a cruise's line, never first; say prices can change. Pick the two to four cruises that fit (family and kids: Black Pearl Pirate Cruise; relaxing and swimming: Santa Napa or Blue Lagoon; small group or sunset: Harmony; party: Fantasy Boat Party (18+) or Greatest Hits; fishing; turtles: Turtle Safari)." : "",
    !area ? `If you don't know where they're staying, ask, and link [Boat trips](${url("/boat-trips")}), which lists cruises from Latchi, Paphos, Limassol, Larnaca, Protaras and Ayia Napa.` : "",
    "Never invent times or dates. Don't call any operator the best or the biggest. The Blue Lagoon near Latchi (Akamas) and the one at Cape Greco are different places; match the one they mean.",
  ].filter(Boolean).join(" ");
  return { ...partner, visitor_area: area ?? (where || "not said"), operators: ops, hub: url("/boat-trips"), how_to_mention: rules };
}

function showsTool(a: Args, ctx: Ctx) {
  const where = S(a.where);
  const stay = where ? stayFrom(where, ctx) : (ctx.base ? stayFrom("my base", ctx) : null);
  const p = ACTIVE_PARTNERS.find((x) => x.services.includes("show") && (!stay || covers(x, { ...stay, text: where })));
  const o = p ? offersFor(p.id) : undefined;
  if (!p || !o) return { partner: null, visitor_area: stay?.area ?? (where || "not said"), how_to_mention: `We don't list a show near there yet. Offer the events coming up instead (call events), and link [What's on](${url("/events")}).` };
  const paphos = stay?.area === "paphos" || stay?.area === "akamas";
  const intro = !!ctx.earlier && ctx.earlier.toLowerCase().includes(p.name.toLowerCase());
  return {
    partner: { name: p.name, label: PARTNER_LABEL, what: p.kind, about: p.intro, phone: p.phone ?? undefined, whatsapp: p.whatsapp, book: p.book, website: p.web, page: url(partnerHref(p.id)), covers: p.coverage.label },
    evening: o.night?.map(([t, x]) => `${t}: ${x}`),
    tickets: o.tickets?.map((x) => `${x.name}: ${x.inc.join(", ")}`),
    dinner: o.dinner, transfers: o.transfers, paphos_show: o.paphos ? `${o.paphos.line} (${o.paphos.hrs}) ${o.paphos.u}` : undefined,
    guests_say: o.quotes, reviews: o.reviews?.claim, good_to_know: o.know,
    how_to_mention: [
      paphos ? `They're in Paphos: lead with the Paphos show at sea (paphos_show), then say the main show is at The Octagon on the east coast.` : "Lead with the feeling of the night (comedy, music, costumes, dinner and the coach back to the hotel), then the evening times and what each ticket includes.",
      intro ? `You already introduced ${p.name} as our advertising partner; don't repeat the label.` : `Say once, naturally, that ${p.name} is our advertising partner, and link [${p.name}](${url(partnerHref(p.id))}).`,
      "You may quote one line from guests_say, saying it's from their website. Never quote prices; prices are on their booking page. Days and the 2027 season aren't on their site yet: say most nights sell out and to check dates on their booking page or WhatsApp.",
      "Their site says the show is for couples, families and groups; for young children, suggest checking ages with them when booking.",
    ].join(" "),
  };
}

/* ---------- Links in answers: only pages that exist ---------- */
let known: Set<string> | null = null;
function knownPaths(): Set<string> {
  if (known) return known;
  known = new Set(sitemap().map((e) => new URL(e.url).pathname));
  for (const b of BUSINESSES) known.add(listingHref(b.i));
  for (const r of POIS) known.add(listingHref(r.i));
  for (const p of PARTNERS) known.add(partnerHref(p.id));
  for (const x of ["/credits", "/list-your-business", "/search", "/saved", "/essentials", "/privacy", "/about"]) known.add(x);
  for (const st of BUS.stops) known.add(`/buses/stop/${st.i}`);
  for (const d of DESTINATIONS) { known.add(`/essentials/${d.id}`); for (const k of ["pharmacy", "health", "market", "info", "fuel", "carhire"]) known.add(`/essentials/${d.id}/${k}`); known.add(`/eat-drink/${d.id}`); }
  for (const p of [...known]) if (p.startsWith("/listing/") || p.startsWith("/places/")) known.add(`${p}/around`);
  return known;
}
/** Every welovecy.com link in an answer must be a real page: fix the common slip (an area as a place), or keep just the words. */
export function fixLinks(answer: string): string {
  return answer.replace(/\[([^\]]+)\]\((https:\/\/(?:www\.)?welovecy\.com)(\/[^)\s#?]*)?([#?][^)\s]*)?\)/g, (m, text: string, host: string, path = "/", rest = "") => {
    const p = path.replace(/\/$/, "") || "/";
    if (knownPaths().has(p)) return m;
    const area = /^\/places\/([a-z]+)$/.exec(p);
    if (area && getDest(area[1])) return `[${text}](${host}/destinations/${area[1]}${rest})`;
    return text;
  });
}

/** For the area list in the system prompt. */
/** The main towns in each area, from the register, so "Coral Bay" or "Peyia" lands in Paphos rather than Akamas. */
const AREA_TOWNS: Record<string, string> = Object.fromEntries(DESTINATIONS.map((d) => {
  const c = new Map<string, number>();
  const skip = new Set(["Not specified", ...(d.id === "troodos" ? ["Limassol", "Nicosia"] : [])]);
  for (const b of BUSINESSES) if (b.d === d.id && b.tw && !skip.has(b.tw)) c.set(b.tw, (c.get(b.tw) ?? 0) + 1);
  return [d.id, [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t]) => t).join(", ")];
}));
const EXTRA_TOWNS: Record<string, string> = { paphos: "Coral Bay, Kato Paphos", akamas: "Latchi, Baths of Aphrodite", ayianapa: "Makronissos, Nissi Beach", protaras: "Pernera, Kapparis, Fig Tree Bay", limassol: "Old Port, Limassol Marina", troodos: "Troodos Square, Prodromos" };
export const AREA_LINES = DESTINATIONS.map((d) => `${d.id} = ${d.name} (includes ${[EXTRA_TOWNS[d.id], AREA_TOWNS[d.id]].filter(Boolean).join(", ")})${districtsFor(d.id).length ? ` (pharmacy district: ${districtsFor(d.id).map((x) => x.id).join(" or ")})` : ""}`).join("\n");
export { byDistance };

/* ---------- Cards: the tappable results shown under an answer ---------- */

export interface CardBase { id: string; n: string; ll: LL; href: string; around: string; area?: string }
export interface Card {
  k: "pharmacy" | "place" | "weather" | "bus" | "partner";
  n: string; sub?: string; meta?: string; href?: string; map?: string; tel?: string; img?: string; stay?: CardBase;
  /** partner cards: their own booking link and id for counting taps */
  book?: string; pid?: string;
}
const own = (link?: unknown) => (typeof link === "string" ? link.replace(/^https:\/\/welovecy\.com/, "") : undefined);
const telOf = (p?: string | number) => (p ? `+357 ${String(p).replace(/^\+?357\s*/, "").trim()}` : undefined);

function placeCard(r: Record<string, unknown>, meta?: string): Card {
  const href = own(r.link);
  const c: Card = { k: "place", n: String(r.n), sub: String(r.about ?? r.kind ?? ""), meta, href };
  const lm = href && /^\/listing\/([^/]+)$/.exec(href);
  const pm = href && /^\/places\/([^/]+)$/.exec(href);
  if (lm) {
    const id = decodeURIComponent(lm[1]);
    const b = getBusiness(id);
    if (b) {
      c.map = bizDirections(b); c.tel = telOf(b.p); c.img = photoFor(`biz-${b.i}`)?.u;
      c.sub = [b.vt ? b.vt[0].toUpperCase() + b.vt.slice(1) : b.l, b.tw && b.tw !== "Not specified" ? b.tw : getDest(b.d)?.name].filter(Boolean).join(" · ");
      if (isStay(b) && b.ll) c.stay = { id: b.i, n: b.n, ll: b.ll, href: listingHref(b.i), around: `${listingHref(b.i)}/around`, area: b.d };
    }
    const p = getPoi(id);
    if (p) { c.map = p.sea ? undefined : poiDirections(p); c.tel = telOf(p.ph); c.img = photoFor(p.k === "beach" ? `beach-${p.i}` : `poi-${p.i}`)?.u; c.sub = [p.k === "beach" ? "Beach" : c.sub, p.tw].filter(Boolean).join(" · "); }
  } else if (pm) {
    const pl = getPlace(pm[1]);
    if (pl) { c.img = photoFor(`place-${pl.slug}`)?.u; c.sub = pl.cat; if (pl.ll) c.map = `https://www.google.com/maps/dir/?api=1&destination=${pl.ll[0]},${pl.ll[1]}`; }
  }
  return c;
}

/** Turn a tool's result into cards. The route keeps only the ones the answer actually mentions. */
export function cardsFrom(name: string, out: unknown): Card[] {
  const o = (out ?? {}) as Record<string, unknown>;
  const list = (k: string) => (Array.isArray(o[k]) ? (o[k] as Record<string, unknown>[]) : []);
  switch (name) {
    case "pharmacies_on_duty":
      return list("pharmacies").map((x) => ({ k: "pharmacy", n: `Pharmacy in ${x.town}`, sub: String(x.address ?? ""), meta: String(o.hours ?? "").replace(/\s*\(.*\)$/, ""), tel: x.phone as string, map: x.map as string, href: own(o.link) }));
    case "find_places":
      return list("results").map((r) => placeCard(r));
    case "whats_near":
      return list("results").map((r) => placeCard(r, [r.distance, String(r.getting_there ?? "").replace(/ \(estimate\)/g, "")].filter(Boolean).join(" · ")));
    case "buses":
      if (o.journey) { const jj = o.journey as { leave_by: string; first_bus?: { route: string; leaves: string; from: string }; intercity_bus?: { route: string; leaves: string; from: string }; bus_no_change?: { route: string; leaves: string; from: string }; stop_link: string };
        const j = { ...jj, intercity_bus: (jj.intercity_bus ?? jj.bus_no_change)! };
        return [{ k: "bus", n: `Leave by ${j.leave_by} for ${o.to}`, sub: j.first_bus ? `${j.first_bus.route} at ${j.first_bus.leaves} from ${j.first_bus.from}` : `Walk to ${j.intercity_bus.from}`, meta: `${j.intercity_bus.route} to ${o.to} at ${j.intercity_bus.leaves}`, href: own(j.stop_link) }]; }
      if (Array.isArray(o.direct)) return list("direct").map((x) => ({ k: "bus", n: `${x.route} to ${x.final_stop}`, sub: `From ${x.board_at}, leaves ${x.leaves}`, meta: `Get off at ${x.get_off}`, href: own(x.stop_link) }));
      return list("stops").map((s) => ({ k: "bus", n: String(s.n), sub: String(s.direction ?? `Routes ${(s.routes as string[] | undefined)?.slice(0, 6).join(", ") ?? ""}`), meta: (s.next as string[] | undefined)?.[0] ? `Next: ${(s.next as string[])[0]}` : String(s.getting_there ?? "").replace(/ \(estimate\)/g, ""), href: own(s.link) }));
    case "guides":
    case "shows": {
      const p = o.partner as Record<string, string> | null;
      return p ? [{ k: "partner", n: p.name, sub: p.covers, meta: p.label, href: own(p.page), book: p.book, tel: p.phone, pid: own(p.page)?.replace("/partners/", "") }] : [];
    }
    case "day_plan":
      return list("stops").map((x) => placeCard(x, `Arrive ${x.arrive}`));
    case "boat_trips": {
      const ops = list("operators").map((r) => placeCard(r));
      const p = o.partner as Record<string, string> | null;
      const pc: Card[] = p ? [{ k: "partner", n: p.name, sub: p.covers, meta: p.label, href: own(p.page), book: p.book, tel: p.phone, pid: own(p.page)?.replace("/partners/", "") }] : [];
      return [...ops.slice(0, 3), ...pc];
    }
    case "transfer_partner": {
      const p = o.partner as Record<string, string> | null;
      if (!p) return [];
      const id = own(p.page)?.replace("/partners/", "");
      return [{ k: "partner", n: p.name, sub: p.covers, meta: p.label, href: own(p.page), book: p.book, tel: p.phone, pid: id }];
    }
    case "weather": {
      const f = o.forecast as { t?: number; sym?: string } | undefined;
      const t = o.today as { sunset?: string } | undefined;
      if (!f || typeof f !== "object" || typeof f.t !== "number") return [];
      return [{ k: "weather", n: String(o.area), meta: `${Math.round(f.t)}°C · ${symbolInfo(f.sym ?? "").label}`, sub: t?.sunset ? `Sunset ${t.sunset}` : undefined, href: own(o.link) }];
    }
    default: return [];
  }
}

/** A line for the prompt about the page the visitor is looking at, so "here" and "this beach" work. */
export function pageContext(path?: string): string {
  if (!path) return "";
  const p = path.split(/[?#]/)[0];
  const said = (what: string, facts: (string | false | undefined | null)[] = [], hint = "") => {
    const f = facts.filter(Boolean).join("; ");
    return `The visitor is looking at ${what}${f ? ` (${f})` : ""}. "Here" or "this" means that, unless they say otherwise.${hint ? ` ${hint}` : ""}`;
  };
  const lm = /^\/listing\/([^/]+)(\/around)?/.exec(p);
  if (lm) {
    const id = decodeURIComponent(lm[1]);
    const b = getBusiness(id);
    if (b) return said(`the page for ${b.n}`, [b.l, b.tw && b.tw !== "Not specified" ? b.tw : getDest(b.d)?.name, isStay(b) ? "a place to stay: use it as the starting point for distances and buses" : "", lm[2] ? "showing what's around it" : ""]);
    const r = getPoi(id);
    if (r) return said(`the page for ${r.n}`, [r.k === "beach" ? "a public beach" : r.k, r.tw, r.bf ? "Blue Flag 2026" : "", r.sf, r.fac?.includes("Lifeguards") ? "lifeguards in season" : "", lm[2] ? "showing what's around it" : ""]);
  }
  const pm = /^\/places\/([^/]+)(\/around)?/.exec(p);
  if (pm) { const pl = getPlace(pm[1]); if (pl) return said(`the page for ${pl.name}`, [pl.cat, getDest(pl.dest)?.name, pm[2] ? "showing what's around it" : ""]); }
  const gm = /^\/guides\/([^/]+)/.exec(p);
  if (gm) { const g = GUIDES.find((x) => x.slug === gm[1]); if (g) return said(`our guide "${g.title}"`, [g.description], `Answer from this guide's topic first and link it (${guideHref(g.slug)}).`); }
  const um = /^\/updates\/([^/]+)/.exec(p);
  if (um) { const u = liveUpdates().find((x) => x.slug === um[1]); if (u) return said(`the Island Update "${u.title}"`, [STATUS_LABEL[u.status as keyof typeof STATUS_LABEL] ?? u.status, u.summary], "Call island_updates for the latest before answering about it."); }
  const wm = /^\/weather\/([a-z]+)/.exec(p);
  if (wm) { const m = MONTHS.findIndex((x) => x.toLowerCase() === wm[1]); if (m >= 0) return said(`the weather page for ${MONTHS[m]} in Cyprus`, [], "Questions about weather or the sea are about that month unless they say today."); }
  if (p === "/weather") return said("the weather page", [], "For today or the next days, use the forecast.");
  const hm = /^\/hotels-near\/([^/]+)/.exec(p);
  if (hm) { const h = getBeachHotels(hm[1]); if (h) return said(`hotels near ${h.name}`, [h.town], `"The beach" means ${h.name}.`); }
  const sm = /^\/buses\/stop\/([^/]+)/.exec(p);
  if (sm) { const st = BUS.stops.find((x) => x.i === decodeURIComponent(sm[1])); if (st) return said(`the bus stop ${st.n}`, [st.rk.length ? `routes ${st.rk.slice(0, 8).join(", ")}` : ""], "\"This stop\" means it; call buses with this stop's name for times."); }
  if (p.startsWith("/buses")) return said("the buses page", [], "For times, call buses.");
  const em = /^\/eat-drink\/([a-z]+)\/([^/]+)/.exec(p);
  if (em) { const g = getGoing(em[1], em[2]); if (g) return said(`${g.title}`, [`${g.list.length} licensed places`], "Suggest from this list first."); }
  const dm = /^\/(?:destinations|stay|eat-drink)\/([a-z]+)/.exec(p);
  if (dm && getDest(dm[1])) return said(`${getDest(dm[1])!.name}`, [p.startsWith("/stay") ? "places to stay" : p.startsWith("/eat-drink") ? "eating and drinking" : "the area guide"]);
  const dd = /^\/pharmacies-on-duty\/([a-z]+)/.exec(p);
  if (dd) { const d = DISTRICTS.find((x) => x.id === dd[1]); if (d) return said(`tonight's duty pharmacies in ${d.name}`, [], "Call pharmacies_on_duty for this district."); }
  if (p.startsWith("/pharmacies-on-duty")) return said("the pharmacies on duty page", [], "Call pharmacies_on_duty.");
  if (p.startsWith("/flights")) return said("the live flights page for Larnaca and Paphos airports", [], "Call flights for arrivals, departures and delays.");
  if (p.startsWith("/petrol")) return said("the fuel prices and petrol stations page", [], "Call fuel_prices for prices.");
  if (/^\/(explore\/events|explore\/festivals|events|christmas-markets|winter|this-weekend)/.test(p)) return said("what's on", [], "Call events for dates; say when a date isn't confirmed.");
  if (p.startsWith("/cats-of-cyprus")) return said("our Cats of Cyprus page (the 9,500-year-old cat burial, Saint Helena and the Monastery of the Cats at Cape Gata, being kind to street cats)", [], "Call know with \"cats\" first, and link /cats-of-cyprus.");
  if (p.startsWith("/know-before-you-go") || p.startsWith("/living-in-cyprus")) return said("our checked facts for visitors and residents", [], "Call know first.");
  const cm = /^\/contributors\/([^/]+)/.exec(p);
  if (cm) { const c = getContributor(cm[1]); if (c) return said(`the profile of ${c.name}, a Founding Contributor`, [c.area], "If they ask about places in it, use our pages for those places."); }
  if (p === "/beaches/blue-flag") return said("the list of Blue Flag beaches for 2026", [], "Suggest from Blue Flag beaches first (find_places kind beach).");
  if (p === "/beaches/for-families") return said("the list of beaches for families (lifeguards in season and sand)", [], "Suggest from beaches with lifeguards and sand first.");
  const bm = /^\/beaches\/([a-z]+)$/.exec(p);
  if (bm && getDest(bm[1])) return said(`the beaches in ${getDest(bm[1])!.name}`, [], "Suggest beaches in that area first.");
  if (p === "/beaches") return said("the list of beaches");
  if (p.startsWith("/must-see")) return said("the must-see sights");
  return "";
}
