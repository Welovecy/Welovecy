import "server-only";
import type { Business, Fact, Poi, Source } from "./types";
import { getBusiness, getDest, getPoi, isStay, townOf } from "./data";
import { stars, formatDate } from "./text";
import { beachFacts } from "@/components/BeachFacts";

const STATUS_NOTE = /process/i;

export function bizFacts(b: Business): Fact[] {
  const f: Fact[] = [["Type", b.l, false]];
  const st = stars(b.c);
  if (st) f.push(["Class", st, false]);
  const tn = townOf(b.tw, b.d), dn = getDest(b.d)?.name;
  f.push(["Area", `${tn}${b.tw !== "Not specified" && dn && dn !== tn ? `, ${dn}` : ""}`, false]);
  f.push(b.a ? ["Address", b.a, false] : ["Address", "Not listed in the register.", true]);
  if (b.p) f.push(["Phone", b.p, false]);
  if (b.e) f.push(["Email", b.e, false]);
  if (b.w && /^https:\/\//.test(b.w)) f.push(["Website", b.w.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, ""), false]);
  if (isStay(b) && b.r) f.push([b.g === "apart" ? "Units" : "Rooms", `${b.r}${b.b ? ` (${b.b} beds)` : ""}`, false]);
  if (b.s && STATUS_NOTE.test(b.s)) f.push(["Licence", "Licensing or classification in process, per the register.", false]);
  if (b.in) { const h = getBusiness(b.in); if (h) f.push(["Where", `${b.fl ? b.fl + ", " : ""}${h.n}`, false]); }
  if (b.at) { const p = getPoi(b.at); if (p) f.push(["Where", `Inside ${p.n}`, false]); }
  if (b.winter?.open) f.push(["This winter", b.winter.t, false]);
  f.push(b.hrs ? ["Opening hours", b.hrs, false] : ["Opening hours", "Not yet verified.", true]);
  f.push(["Map position", b.in ? "Same building as the hotel." : b.at && !b.pr ? `Same site as ${getPoi(b.at)?.n ?? "the attraction"}.` : b.ll ? (b.pr === "area" ? "Approximate, matched to the postcode area. Use Directions for the exact address." : b.pr === "approx" ? "Approximate, matched to the street. Use Directions for the exact address." : b.ls === "ov" ? "Matched to Overture Maps." : b.ls === "us" ? "Pinned by We Love Cyprus from the hotel's own map listing." : "Matched to OpenStreetMap.") : "No map pin yet. Directions search the address.", !b.ll || !!b.pr]);
  return f;
}

export function bizSources(b: Business): { list: Source[]; reviewed: string } {
  if (b.in) {
    return { list: [{ t: `${b.n}: official website`, u: b.su }], reviewed: `checked by We Love Cyprus on ${formatDate(b.sd)}` };
  }
  if (b.i.startsWith("wlc-")) {
    const first: Source[] = b.su && !b.su.includes("overturemaps") ? [{ t: b.su.includes("cyprus-mail.com") ? "Cyprus Mail: restaurant review" : `${b.n}: official website`, u: b.su }] : [];
    return {
      list: [...first, b.ls === "osm" ? { t: "Location: OpenStreetMap contributors", u: `https://www.openstreetmap.org/?mlat=${b.ll![0]}&mlon=${b.ll![1]}#map=18/${b.ll![0]}/${b.ll![1]}` } : { t: "Location: Overture Maps Foundation", u: "https://overturemaps.org/" }],
      reviewed: `added by We Love Cyprus on ${formatDate(b.sd)}, not in the published tourism register yet`,
    };
  }
  const list: Source[] = b.x ? [{ t: "Added by We Love Cyprus: not on the official register under this name yet", u: b.su }] : [{ t: isStay(b) ? "Visit Cyprus (Deputy Ministry of Tourism): licensed accommodation list" : "Visit Cyprus (Deputy Ministry of Tourism): licensed restaurants and bars list", u: b.su }];
  if (b.ll && b.ls === "ov") list.push({ t: "Location: Overture Maps Foundation", u: "https://overturemaps.org/" });
  else if (b.ll && b.ls !== "us") list.push({ t: "Location: OpenStreetMap contributors", u: `https://www.openstreetmap.org/?mlat=${b.ll[0]}&mlon=${b.ll[1]}#map=18/${b.ll[0]}/${b.ll[1]}` });
  return { list, reviewed: `register dated ${formatDate(b.sd)}` };
}

export function poiFacts(r: Poi): Fact[] {
  if (r.k === "beach") return beachFacts(r);
  const f: Fact[] = [];
  if (r.k === "pharmacy") f.push(["Pharmacist", r.n, false]);
  if (r.k === "health" && r.ft) f.push(["Type", r.ft, false]);
  if (r.k === "market" && r.ch) f.push(["Chain", r.ch, false]);
  if (r.cat) f.push(["Type", r.cat, false]);
  if (r.brand && (r.k === "fuel" || r.k === "carhire")) f.push(["Brand", r.brand, false]);
  if (r.fuels?.length) f.push(["Fuel", r.fuels.join(", "), false]);
  if (r.airport) f.push(["At the airport", "Yes", false]);
  if (r.notice) f.push(["Status", r.notice, true]);
  if (r.len) f.push(["Length", r.len, false]);
  if (r.time) f.push(["Walking time", r.time, false]);
  if (r.shape) f.push(["Route", r.shape === "loop" ? "A loop, back to where you started" : "One way. It ends away from the start, so plan how you get back (a second car, a pickup or a taxi)", r.shape === "one way"]);
  if (r.grade) f.push(["Difficulty", `Grade ${r.grade} on the official scale from 1 (easiest) to 3 (hardest)`, false]);
  if (r.a) f.push(["Address", r.a + (r.tw ? `, ${r.tw}` : ""), false]);
  else if (r.tw) f.push(["Area", r.tw, false]);
  if (r.ph) f.push(["Phone", String(r.ph), false]);
  if (r.web) f.push(["Website", r.web.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""), false]);
  if (r.k === "nature" && !r.hrs) f.push(["Access", "Open area. Check trail conditions and closures before you go.", true]);
  // Hours with a source (attraction sources or a research source) are shown as known, with a reminder they can change.
  else if (r.hrs) {
    f.push(["Opening hours", r.hrs + (r.srcs || r.hsrc ? ". Hours can change, so check before you go." : ""), !(r.srcs || r.hsrc)]);
    if (r.hrsNote) f.push(["Booking", r.hrsNote, false]);
  }
  // Courses, parks and spas that only run by booking: say how to book, not that hours are missing.
  else f.push(r.hrsNote ? ["Booking", r.hrsNote, false] : ["Opening hours", "Not yet verified.", true]);
  if (r.reg) f.push(["Register number", String(r.reg), false]);
  f.push([
    "Map position",
    r.pinNote ? r.pinNote : r.ent ? "The visitor entrance, from OpenStreetMap." : r.srcs ? "From OpenStreetMap. Use Directions to find the entrance." : r.ls === "ov" ? "Matched to Overture Maps." : r.pr === "approx" ? "Approximate, matched to the street. Use Directions for the exact address." : r.ll ? "From the source map data." : "No map pin yet. Directions search the address.",
    r.pr === "approx" || !r.ll,
  ]);
  return f;
}

export function poiSources(r: Poi): { list: Source[]; reviewed: string } {
  const base = poiSourcesBase(r);
  const extra = [r.hsrc, r.nsrc].filter((x): x is Source => !!x && !base.list.some((y) => y.u === x.u));
  return extra.length ? { list: [...base.list, ...extra], reviewed: base.reviewed.replace("Opening hours are not verified yet, so check with the venue", "Hours are from the sources above and can change") } : base;
}

function poiSourcesBase(r: Poi): { list: Source[]; reviewed: string } {
  if (r.srcs) return { list: r.srcs, reviewed: `checked by We Love Cyprus on ${formatDate(r.sd)}. ${r.hrs ? "Hours are from the sources above and can change" : r.hrsNote ? "Times are set when you book, so check with them" : r.k === "nature" ? "Trail conditions change, so check before you go" : "Opening hours are not verified yet, so check with the venue"}` };
  if (r.src === "osm" && r.ll) {
    return {
      list: [{ t: "OpenStreetMap contributors", u: `https://www.openstreetmap.org/?mlat=${r.ll[0]}&mlon=${r.ll[1]}#map=18/${r.ll[0]}/${r.ll[1]}` }],
      reviewed: "location from OpenStreetMap, details not yet checked",
    };
  }
  const list: Source[] = [];
  if (r.info) list.push({ t: "Official beach page", u: r.info });
  if (r.bw) list.push({ t: "Bathing water profile (Department of Environment)", u: r.bw });
  if (r.ls === "ov") list.push({ t: "Location: Overture Maps Foundation", u: "https://overturemaps.org/" });
  if (r.su && r.su !== r.info) {
    list.push({ t: r.k === "pharmacy" ? "Pharmaceutical Services: register of private pharmacies" : r.k === "beach" ? "Source listing" : "Official register or store finder", u: r.su });
  }
  return { list, reviewed: `retrieved ${formatDate(r.sd)}${r.ed ? `, ${r.ed}` : ""}` };
}
