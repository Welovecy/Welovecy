import { MODES, readResultKey, resultFor, type ModeId } from "@/lib/quiz";
import { seaMetres } from "./sea";
import { venuePage } from "./venuePages";
import { POIS, getBusiness, getDest, getPlace, getPoi, photoFor, bizSub, poiSub } from "./data";
import { getLocal, whatOf } from "./local";
import { WALK_MAX_KM, driveMinutes, km, walkMinutes } from "./geo";
import { getPartner } from "./partners";
import { getGuide } from "./guides";
import { getUpdate } from "./updates";
import { CATEGORY_LABEL, STATUS_LABEL } from "./updatesMeta";
import type { LL } from "./types";
import { fuelWeek } from "./fuel";
import { getContributor, coverOf, badge, CONTRIBUTORS, spotsLeft, SPOTS } from "./contributors";
import { getBeachHotels } from "./hotelsNear";
import { getGoing } from "./going";
import { DISTRICTS } from "./duty";
import { BUS } from "./data";
import { monthIndex } from "./months";
import { CLIMATE, MONTHS } from "./weather";
import { dayFacts, dayLong, isDay } from "./morning";
import { thisWeekend } from "./weekend";
import { tripStops } from "./trip";
import { AREA_NAME, beachAreas, blueFlag, forFamilies, inArea } from "./beachLists";

/** What a page's share card shows. Built from our own data by page path, never from free text in the URL. */
export interface OgCard { title: string; eyebrow: string; img?: string; tint: string; ll?: LL; chips: string[] }

/** The longest walk to a listed beach that a hotel's share card will mention. */
export const BEACH_CHIP_MIN = 8;
const BRAND: OgCard = { title: "Find your Cyprus.", eyebrow: "A guide to the Republic of Cyprus", img: "/img/aphrodite-rock.jpg", tint: "#2E6E8E", chips: ["Beaches", "Must-see", "What's around your hotel"] };

/** Fixed cards for the main sections. */
const SECTIONS: Record<string, Omit<OgCard, "tint"> & { tint?: string }> = {
  "/ask": { title: "Ask Cyprus anything.", eyebrow: "Aphrodite, the We Love Cyprus guide", img: "/img/aphrodite-rock.jpg", chips: ["Buses", "Open this winter", "Pharmacy tonight"] },
  "/beaches": { title: "Find your beach.", eyebrow: "132 beaches across Cyprus", img: photoFor("place-nissi")?.u, chips: ["Blue Flag", "Sandy", "Near me"] },
  "/must-see": { title: "Must-see Cyprus", eyebrow: "Sights worth the trip", img: photoFor("place-kourion")?.u, chips: [] },
  "/around": { title: "What's around your hotel", eyebrow: "Beaches, food, pharmacies and buses, by walk or drive", chips: [] },
  "/updates": { title: "Island Updates", eyebrow: "What's changing in Cyprus, checked and sourced", tint: "#3A4656", chips: [] },
  "/christmas-markets": { title: "Christmas markets in Cyprus", eyebrow: "Villages, squares and fairs, with dates", tint: "#2F4A3A", chips: ["Christmas 2026"] },
  "/pharmacies-on-duty": { title: "Pharmacies on duty tonight", eyebrow: "From the official rota", chips: [] },
  "/know-before-you-go": { title: "Know before you go", eyebrow: "Checked facts for visiting Cyprus", chips: [] },
  "/living-in-cyprus": { title: "Living in Cyprus", eyebrow: "Residence, health, driving, bills and schools", chips: [] },
  "/golf": { title: "Golf in Cyprus", eyebrow: "Courses and ranges", tint: "#3F7D4E", chips: ["5 courses", "Paphos", "Limassol"] },
  "/adventure": { title: "Adventure parks", eyebrow: "Ropes, ziplines and climbing", tint: "#C2562A", chips: ["Rope parks", "Ziplines", "Troodos"] },
  "/horse-riding": { title: "Horse riding in Cyprus", eyebrow: "Lessons and trail rides", tint: "#8A5A35", chips: ["Lessons", "Trail rides", "Ponies"] },
  "/spa-days": { title: "Spa days in Cyprus", eyebrow: "Spas, springs and day passes", tint: "#3E8582", chips: ["Hammam", "Springs", "Day passes"] },
  "/indoor-fun": { title: "Indoor fun", eyebrow: "For rainy days and hot afternoons", tint: "#C77A2E", chips: ["Soft play", "Bowling", "Trampolines"] },
  "/stargazing": { title: "Stargazing in Cyprus", eyebrow: "Planetariums and observatories", tint: "#3B4A8C", chips: ["Dome shows", "Telescopes", "Troodos"] },
  "/today": { title: "What shall we do today?", eyebrow: "A day, planned from where you are", tint: "#0B63A8", chips: ["Who's coming", "How long", "Free or not"] },
  "/local": { title: "Local businesses", eyebrow: "Cyprus businesses, in their own words", tint: "#3F5E7A", chips: ["Free for every local business"] },
  "/water-sports": { title: "Water sports in Cyprus", eyebrow: "Licensed centres, beach by beach", tint: "#1787A6", chips: ["Jet skis", "Parasailing", "Wakeboard", "Kitesurf"] },
  "/boat-trips": { title: "Boat trips in Cyprus", eyebrow: "Cruises from every harbour", tint: "#1F6FA8", chips: ["Blue Lagoon", "Sunset", "Glass bottom"] },
  "/protaras-riviera": { title: "Protaras Riviera", eyebrow: "Seven places, one coast", tint: "#3A7E8E", chips: ["Protaras", "Pernera", "Kapparis", "Paralimni"] },
  "/makers": { title: "Made in the village", eyebrow: "Makers of rural Larnaka", tint: "#7A4B2E", chips: ["Halloumi", "Clay", "Lace", "Honey"] },
  "/weddings": { title: "Getting married in Cyprus", eyebrow: "The full guide", img: "/img/own/love-bridge.jpg", tint: "#8E4A5E", chips: ["Paperwork", "Venues", "Guests"] },
  "/cats-of-cyprus": { title: "Cats of Cyprus", eyebrow: "9,500 years together", img: "/img/own/cat-ginger.jpg", tint: "#2E6E8E", chips: ["History", "The monastery of the cats"] },
  "/cyprus-history": { title: "11,000 years of Cyprus", eyebrow: "A short history", img: photoFor("place-choirokoitia")?.u, chips: [] },
  "/events": { title: "What's on in Cyprus", eyebrow: "Events and festivals", chips: [] },
  "/saved": { title: "Your Cyprus, saved", eyebrow: "Beaches, places and food to come back to", chips: [] },
  "/hotels-near": { title: "Hotels near the beach", eyebrow: "Licensed hotels by walk to the sand", img: photoFor("place-fig-tree-bay")?.u, chips: [] },
  "/eat-drink": { title: "Eat and drink in Cyprus", eyebrow: "Tavernas, bars and cafés by area", chips: [] },
  "/stay": { title: "Where to stay in Cyprus", eyebrow: "Every licensed hotel and apartment", chips: [] },
  "/buses": { title: "Buses in Cyprus", eyebrow: "Routes, stops and the next bus", tint: "#2D5F3F", chips: [] },
  "/weather": { title: "Cyprus weather", eyebrow: "Today, the week ahead and month by month", chips: [] },
  "/explore": { title: "Explore Cyprus", eyebrow: "Places, events and festivals", chips: [] },
  "/guides": { title: "Cyprus guides", eyebrow: "Checked, sourced and written for visitors", chips: [] },
  "/things": { title: "Things to do in Cyprus", eyebrow: "Family days, nature and activities", chips: [] },
  "/unesco": { title: "UNESCO World Heritage in Cyprus", eyebrow: "Paphos, Choirokoitia and the painted churches", img: photoFor("place-choirokoitia")?.u, chips: [] },
  "/wine": { title: "Cyprus wine routes", eyebrow: "Villages, wineries and Commandaria", chips: [] },
  "/quiz": { title: "How well do you know Cyprus?", eyebrow: "Quiz Club · a new challenge every day", tint: "#0A64A6", chips: ["Ten questions", "New at midnight", "Free, no sign-up"] },
  "/quiz/resort": { title: "Which Cyprus resort are you?", eyebrow: "Quiz Club · six questions, no wrong answers", tint: "#B26A00", chips: [] },
  "/essentials": { title: "Cyprus essentials", eyebrow: "Pharmacies, clinics, supermarkets and petrol", chips: [] },
  "/distances": { title: "How far is it?", eyebrow: "Airport to resort, by road", chips: [] },
  "/practical": { title: "Help numbers and taxi fares", eyebrow: "112 and 199 are free from any phone", chips: [] },
};

const big = (u?: string) => (u && /\/\d+px-/.test(u) ? u.replace(/\/\d+px-/, "/1280px-") : u);

export function ogFor(path: string): OgCard {
  const p = path.split(/[?#]/)[0].replace(/\/$/, "") || "/";
  const seg = p.split("/").filter(Boolean);
  if (p === "/") return BRAND;
  if (p === "/trip") {
    // only places we hold, looked up by token: nothing from the link is shown as text
    const q = path.includes("?") ? new URLSearchParams(path.slice(path.indexOf("?") + 1)).get("p") : "";
    const st = tripStops(q);
    return { title: "A trip in Cyprus", eyebrow: `${st.length} ${st.length === 1 ? "place" : "places"} · shared from We Love Cyprus`, img: big(st.find((x) => x.img)?.img), tint: "#2E6E8E", chips: st.slice(0, 3).map((x) => x.n.length > 26 ? x.n.slice(0, 25) + "…" : x.n) };
  }
  if (p === "/petrol") {
    // fuel prices: the week's figures from data/fuel.json
    const w = fuelWeek();
    const day = new Date(w.date + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
    const e = (n: number) => `€${n.toFixed(3)}`;
    return {
      // the week's own news leads: how far unleaded moved since the figure before it
      title: (() => { const u = w.fuels.u95, c = u.prev ? Math.round((u.avg - u.prev) * 100) : 0; return c ? `Unleaded is ${c < 0 ? "down" : "up"} ${Math.abs(c)} ${Math.abs(c) === 1 ? "cent" : "cents"}.` : "Same litre, different price."; })(),
      eyebrow: `Fuel in Cyprus, week of ${day} · island-wide averages`,
      tint: "#9A5B13",
      chips: [`Unleaded ${e(w.fuels.u95.avg)}`, `Diesel ${e(w.fuels.diesel.avg)}`, `Heating oil ${e(w.fuels.heating.avg)}`],
    };
  }
  if (seg[0] === "quiz" && seg.length >= 2) {
    // Quiz Club: one card per quiz, and one per quiz and score for shared results. Only fixed words and a number in range.
    if (seg[1] === "r" && seg.length === 4) {
      const k = readResultKey(seg[2]), sc = /^\d{1,2}$/.test(seg[3]) ? +seg[3] : -1;
      if (k && sc >= 0 && sc <= k.n) { const m = MODES[k.mode]; return { title: `${sc} out of ${k.n}. Can you beat it?`, eyebrow: m.name, tint: m.tint, chips: [resultFor(k.mode, sc, k.n).title, "welovecy.com/quiz"] }; }
      return BRAND;
    }
    const m = seg.length === 2 ? MODES[seg[1] as ModeId] : undefined;
    if (m) return { title: m.name, eyebrow: "Quiz Club · We Love Cyprus", tint: m.tint, chips: [`${m.id === "trivia" ? "5, 10 or 20" : m.n} questions`, m.fun ? "Just for fun" : "Free, no sign-up"] };
  }
  if (SECTIONS[p]) return { tint: "#2E6E8E", ...SECTIONS[p], img: big(SECTIONS[p].img) };
  if (p === "/beaches/blue-flag") return { title: "Blue Flag beaches in Cyprus", eyebrow: `${blueFlag().length} beaches · 2026`, img: photoFor("place-nissi")?.u, tint: "#2E6E8E", chips: ["Blue Flag 2026", "By area"] };
  if (p === "/beaches/for-families") return { title: "Beaches for families", eyebrow: `${forFamilies().length} with lifeguards and sand`, img: photoFor("place-fig-tree-bay")?.u, tint: "#2E6E8E", chips: ["Lifeguards", "Sandy"] };
  if (seg[0] === "beaches" && seg[1] && AREA_NAME[seg[1]] && beachAreas().includes(seg[1])) {
    const b = seg[1];
    const list = inArea(b);
    const lead = list.find((r) => r.bf && photoFor(`beach-${r.i}`)) ?? list.find((r) => photoFor(`beach-${r.i}`));
    return { title: `Beaches in ${AREA_NAME[b]}`, eyebrow: `${list.length} beaches · ${list.filter((r) => r.bf).length} Blue Flag`, img: lead ? photoFor(`beach-${lead.i}`)?.u : undefined, tint: "#2E6E8E", chips: [] };
  }
  if (p === "/this-weekend") {
    const w = thisWeekend();
    const f = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
    return { title: "This weekend in Cyprus", eyebrow: w.days.length ? `${f(w.days[0])} to ${f(w.days[w.days.length - 1])}` : "What's on", tint: "#2F4A3A", chips: [`${w.items.length} dated`, `${w.runs.length} open all weekend`] };
  }
  if (p === "/contributors") {
    const c = CONTRIBUTORS[0];
    return { title: "Founding Contributors", eyebrow: "Cyprus through our community's eyes", img: c ? coverOf(c)?.f : undefined, tint: "#9A6B12", chips: [`${spotsLeft()} of ${SPOTS} spots left`] };
  }
  const [a, b] = seg;
  if (a === "contribute") {
    const first = CONTRIBUTORS[0];
    const left = spotsLeft();
    return { title: "Become a Founding Contributor", eyebrow: `${left} of ${SPOTS} spots left · We Love Cyprus`, img: first ? coverOf(first)?.f : undefined, tint: "#2E6E8E", chips: ["Your own profile", "Your name on the places"] };
  }
  if (a === "local" && b) {
    // a local business's own link: its name, what it does and where, and its first photo when it sent one
    const x = getLocal(b);
    if (x) return { title: x.n, eyebrow: `${whatOf(x)} · ${x.area}`, img: x.photos[0]?.f, tint: "#3F5E7A", chips: [x.partner ? "Advertising partner" : "Local business", "In their own words"] };
  }
  if (a === "contributors" && b) {
    const c = getContributor(b);
    if (c) return { title: `${c.name}'s Cyprus`, eyebrow: `${badge(c)} · ${c.area}`, img: coverOf(c)?.f, tint: "#2E6E8E", chips: [`${c.photos.length} photo${c.photos.length === 1 ? "" : "s"}`] };
  }
  if (a === "hotels-near" && b) {
    const h = getBeachHotels(b);
    if (h) return { title: `Hotels near ${h.name}`, eyebrow: `${h.hotels.length} licensed places within 1.5 km`, img: big(photoFor(`beach-${h.poi.i}`)?.u), ll: h.poi.ll, tint: "#2E6E8E", chips: [] };
  }
  if (a === "eat-drink" && b) {
    const g = seg[2] ? getGoing(b, seg[2]) : undefined;
    if (g) return { title: g.title, eyebrow: `${g.list.length} licensed places`, img: big(photoFor(`dest-${b}`)?.u), tint: "#8A4B3C", chips: [] };
    const d = getDest(b);
    if (d) return { title: `Eat and drink in ${d.name.split(" &")[0]}`, eyebrow: "Tavernas, bars and cafés, from the official register", img: big(photoFor(`dest-${b}`)?.u), tint: "#8A4B3C", chips: [] };
  }
  if (a === "stay" && b) {
    const d = getDest(b);
    if (d) return { title: `Where to stay in ${d.name.split(" &")[0]}`, eyebrow: "Licensed hotels and apartments", img: big(photoFor(`dest-${b}`)?.u), tint: "#3F5E7A", chips: [] };
  }
  if (a === "pharmacies-on-duty" && b) {
    const d = DISTRICTS.find((x) => x.id === b);
    if (d) return { title: "Pharmacies on duty tonight", eyebrow: d.name, tint: "#2D6B4F", chips: ["From the official rota", "Updated every 10 minutes"] };
  }
  if (a === "buses" && b === "stop" && seg[2]) {
    const st = BUS.stops.find((x) => x.i === decodeURIComponent(seg[2]));
    if (st) return { title: st.n, eyebrow: "Bus stop · next buses and routes", ll: st.ll, tint: "#2D5F3F", chips: [...new Set(st.rk.map((r) => r.split("|").pop()!))].slice(0, 4).map((r) => `Bus ${r}`) };
  }
  if (a === "morning") {
    // the morning page's card: only what is true of that date whenever the card is drawn (a post may be scheduled days ahead)
    const iso = b && isDay(b) ? b : null;
    if (!iso) return { title: "Cyprus this morning", eyebrow: "Weather, pharmacies, fuel and what's on today", tint: "#B8722C", chips: [] };
    const f = dayFacts(iso);
    return { title: dayLong(iso), eyebrow: "Cyprus this morning", tint: "#B8722C", chips: [`Sunrise ${f.rise}`, `Sunset ${f.set}`, f.sea !== null ? `Sea about ${f.sea}°C` : ""].filter(Boolean) };
  }
  if (a === "weather" && b) {
    const m = monthIndex(b);
    if (m >= 0) {
      // the month in three numbers: station averages for the four coastal areas, rounded
      const coast = (["ayianapa", "larnaca", "limassol", "paphos"] as const).map((k) => CLIMATE[k]).filter(Boolean);
      const avg = (f: (c: (typeof coast)[number]) => number | undefined) => { const v = coast.map(f).filter((x): x is number => typeof x === "number"); return v.length ? Math.round(v.reduce((p, q) => p + q, 0) / v.length) : null; };
      const hi = avg((c) => c.hi[m]), sea = avg((c) => c.sea?.[m]), sun = avg((c) => c.sun[m] / [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m]);
      const chips = [hi !== null ? `${hi}°C by day on the coast` : "", sea !== null ? `Sea ${sea}°C` : "", sun !== null ? `About ${sun} hours of sun a day` : ""].filter(Boolean);
      return { title: `Cyprus in ${MONTHS[m]}`, eyebrow: "What the month is usually like", tint: "#2E6E8E", chips };
    }
  }
  if (a === "places" && b) {
    const x = getPlace(b);
    if (x) {
      const d = getDest(x.dest);
      return { title: x.name, eyebrow: `${x.cat}${d ? ` · ${d.name}` : ""}`, img: big(photoFor(`place-${x.slug}`)?.u), tint: x.tint ?? "#2E6E8E", ll: x.ll, chips: [] };
    }
  }
  if (a === "listing" && b && seg[2] === "around") {
    // a hotel's "what's around" link, pasted into a chat or a comment: the hotel's own name and what is nearest, as estimates
    const x = getBusiness(b) ?? getPoi(b);
    if (x?.ll) {
      const ll = x.ll;
      const far = (d: number) => (d <= WALK_MAX_KM ? `about ${walkMinutes(d)} min walk` : `about ${driveMinutes(d)} min drive`);
      const near = (k: string) => POIS.filter((r) => r.k === k && r.ll && r.i !== x.i && r.pr !== "approx").map((r) => km(ll, r.ll!)).sort((p, q) => p - q)[0];
      const stop = BUS.stops.map((t) => km(ll, t.ll)).sort((p, q) => p - q)[0];
      const beach = near("beach"), shop = near("market");
      // a beach only when one we list is a short walk: many hotels sit on a stretch of shore we have no listing for, and a long walk or a drive to the nearest listed beach would read as if the hotel were far from the sea
      const byBeach = beach !== undefined && beach <= WALK_MAX_KM && walkMinutes(beach) <= BEACH_CHIP_MIN;
      const chips = [byBeach ? `Beach ${far(beach!)}` : seaMetres(x.i) !== undefined ? "By the sea" /* its pin is within 150 m of the mapped shore; never a beach claim */ : "", shop !== undefined && shop <= WALK_MAX_KM ? `Supermarket ${far(shop)}` : "" /* only when one we hold is within a walk: we do not map every shop, so a drive would mislead */, stop !== undefined && stop <= WALK_MAX_KM ? `Bus stop ${far(stop)}` : ""].filter(Boolean);
      const d = getDest(x.d);
      return { title: `What's around ${x.n}`, eyebrow: `${d ? `${d.name} · ` : ""}Beaches, food, shops and buses`, tint: "#3F5E7A", ll, chips };
    }
  }
  if (a === "listing" && b) {
    const r = getPoi(b);
    if (r) {
      const beach = r.k === "beach";
      const chips = beach ? [r.bf ? "Blue Flag 2026" : "", r.sf ?? "", r.fac?.includes("Lifeguards") ? "Lifeguards" : ""].filter(Boolean) : [r.len ?? "", r.grade ? `Grade ${r.grade} of 3` : ""].filter(Boolean);
      return { title: r.n, eyebrow: `${beach ? "Beach" : poiSub(r)}${r.tw ? ` · ${r.tw}` : ""}`, img: big(photoFor(beach ? `beach-${r.i}` : `poi-${r.i}`)?.u), tint: beach ? "#2E6E8E" : "#6B5A3E", ll: r.ll, chips };
    }
    const biz = getBusiness(b);
    if (biz) return { title: biz.n, eyebrow: venuePage(biz.i)?.kind ? `${venuePage(biz.i)!.kind} · ${biz.tw}` : bizSub(biz), img: big(photoFor(`biz-${biz.i}`)?.u), tint: biz.g === "hotel" || biz.g === "apart" ? "#3F5E7A" : "#8A4B3C", ll: biz.ll, chips: venuePage(biz.i)?.awards?.list ?? [] };
  }
  if (a === "destinations" && b) {
    const d = getDest(b);
    if (d) return { title: d.name, eyebrow: "Destination", img: big(photoFor(`dest-${d.id}`)?.u), tint: d.tint, chips: [] };
  }
  if (a === "partners" && b) {
    const x = getPartner(b);
    if (x) return { title: x.name, eyebrow: x.kind, img: x.id === "cy-cruises" ? "/img/partners/cycruises/black-pearl-og.jpg" : x.id === "stardust-variety-show" ? "/img/partners/stardust/og.jpg" : undefined, tint: "#2E6E8E", chips: ["Advertising partner"] };
  }
  if (a === "updates" && b) {
    const u = getUpdate(b);
    if (u) return { title: u.title, eyebrow: `Island Updates · ${CATEGORY_LABEL[u.category]}`, img: u.image, tint: u.category === "weather" ? "#2E5A7A" : u.category === "events" ? "#2F4A3A" : "#3A4656", chips: [STATUS_LABEL[u.status]] };
  }
  if (a === "guides" && b) {
    const g = getGuide(b);
    if (g) return { title: g.title, eyebrow: "Guide", img: big(g.image ? photoFor(g.image)?.u : undefined), tint: "#2E6E8E", chips: [] };
  }
  return BRAND;
}

/** The share image address for a page. `v` changes when the card design changes, so platforms fetch it again. */
/** The one address for a share card: unknown pages fall back to the home card, and stray query values are dropped,
 * so nobody can make us draw the same card again and again under endless addresses. */
export function ogCanonical(search: URLSearchParams): string {
  const raw = search.get("p") ?? "/";
  const path = raw.startsWith("/trip") ? raw : raw.split(/[?#]/)[0].replace(/\/$/, "") || "/";
  const p = ogFor(path) === BRAND ? "/" : path;
  const out = new URLSearchParams({ p });
  const v = search.get("v"); if (v && /^\d{1,3}$/.test(v)) out.set("v", v);
  const w = search.get("w"); if (p === "/petrol" && w && /^\d{4}-\d{2}-\d{2}$/.test(w)) out.set("w", w);
  return "?" + out.toString();
}

export const ogImage = (path: string) => `/api/og?p=${encodeURIComponent(path)}&v=2${path === "/petrol" ? `&w=${fuelWeek().date}` : ""}`;
export const ogMeta = (path: string, alt?: string) => ({ type: "website" as const, siteName: "We Love Cyprus", locale: "en_GB", images: [{ url: ogImage(path), width: 1200, height: 630, alt: alt ?? ogFor(path).title }] });
