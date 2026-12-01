import { getBusiness, getDest, getPlace, getPoi, photoFor, bizSub, poiSub } from "./data";
import { getPartner } from "./partners";
import { getGuide } from "./guides";
import { getUpdate } from "./updates";
import { CATEGORY_LABEL, STATUS_LABEL } from "./updatesMeta";
import type { LL } from "./types";
import { fuelWeek, saving } from "./fuel";
import { getContributor, coverOf, badge } from "./contributors";

/** What a page's share card shows. Built from our own data by page path, never from free text in the URL. */
export interface OgCard { title: string; eyebrow: string; img?: string; tint: string; ll?: LL; chips: string[] }

const BRAND: OgCard = { title: "Find your Cyprus.", eyebrow: "A guide to the Republic of Cyprus", img: "/img/aphrodite-rock.jpg", tint: "#2E6E8E", chips: ["Beaches", "Must-see", "What's around your hotel"] };

/** Fixed cards for the main sections. */
const SECTIONS: Record<string, Omit<OgCard, "tint"> & { tint?: string }> = {
  "/beaches": { title: "Find your beach.", eyebrow: "132 beaches across Cyprus", img: photoFor("place-nissi")?.u, chips: ["Blue Flag", "Sandy", "Near me"] },
  "/must-see": { title: "Must-see Cyprus", eyebrow: "Sights worth the trip", img: photoFor("place-kourion")?.u, chips: [] },
  "/around": { title: "What's around your hotel", eyebrow: "Beaches, food, pharmacies and buses, by walk or drive", chips: [] },
  "/updates": { title: "Island Updates", eyebrow: "What's changing in Cyprus, checked and sourced", tint: "#3A4656", chips: [] },
  "/christmas-markets": { title: "Christmas markets in Cyprus", eyebrow: "Villages, squares and fairs, with dates", tint: "#2F4A3A", chips: ["Christmas 2026"] },
  "/pharmacies-on-duty": { title: "Pharmacies on duty tonight", eyebrow: "From the official rota", chips: [] },
  "/know-before-you-go": { title: "Know before you go", eyebrow: "Checked facts for visiting Cyprus", chips: [] },
  "/living-in-cyprus": { title: "Living in Cyprus", eyebrow: "Residence, health, driving, bills and schools", chips: [] },
  "/cyprus-history": { title: "11,000 years of Cyprus", eyebrow: "A short history", img: photoFor("place-choirokoitia")?.u, chips: [] },
  "/events": { title: "What's on in Cyprus", eyebrow: "Events and festivals", chips: [] },
};

const big = (u?: string) => (u && /\/\d+px-/.test(u) ? u.replace(/\/\d+px-/, "/1280px-") : u);

export function ogFor(path: string): OgCard {
  const p = path.split(/[?#]/)[0].replace(/\/$/, "") || "/";
  const seg = p.split("/").filter(Boolean);
  if (p === "/") return BRAND;
  if (p === "/petrol") {
    // fuel prices: the week's figures from data/fuel.json
    const w = fuelWeek();
    const day = new Date(w.date + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
    const e = (n: number) => `€${n.toFixed(3)}`;
    return {
      title: "Same litre, different price.",
      eyebrow: `Fuel in Cyprus, ${day} · up to €${saving(w.fuels.u95, 50).toFixed(2)} on a tank`,
      tint: "#9A5B13",
      chips: [`Unleaded ${e(w.fuels.u95.avg)}`, `Diesel ${e(w.fuels.diesel.avg)}`, `Heating oil ${e(w.fuels.heating.avg)}`],
    };
  }
  if (SECTIONS[p]) return { tint: "#2E6E8E", ...SECTIONS[p], img: big(SECTIONS[p].img) };
  const [a, b] = seg;
  if (a === "contributors" && b) {
    const c = getContributor(b);
    if (c) return { title: `${c.name}'s Cyprus`, eyebrow: `${badge(c)} · ${c.area}`, img: coverOf(c)?.f, tint: "#2E6E8E", chips: [`${c.photos.length} photo${c.photos.length === 1 ? "" : "s"}`] };
  }
  if (a === "places" && b) {
    const x = getPlace(b);
    if (x) {
      const d = getDest(x.dest);
      return { title: x.name, eyebrow: `${x.cat}${d ? ` · ${d.name}` : ""}`, img: big(photoFor(`place-${x.slug}`)?.u), tint: x.tint ?? "#2E6E8E", ll: x.ll, chips: [] };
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
    if (biz) return { title: biz.n, eyebrow: bizSub(biz), img: big(photoFor(`biz-${biz.i}`)?.u), tint: biz.g === "hotel" || biz.g === "apart" ? "#3F5E7A" : "#8A4B3C", ll: biz.ll, chips: [] };
  }
  if (a === "destinations" && b) {
    const d = getDest(b);
    if (d) return { title: d.name, eyebrow: "Destination", img: big(photoFor(`dest-${d.id}`)?.u), tint: d.tint, chips: [] };
  }
  if (a === "partners" && b) {
    const x = getPartner(b);
    if (x) return { title: x.name, eyebrow: x.kind, img: x.id === "cy-cruises" ? "/img/partners/cycruises/black-pearl-og.jpg" : undefined, tint: "#2E6E8E", chips: ["Advertising partner"] };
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
export const ogImage = (path: string) => `/api/og?p=${encodeURIComponent(path)}&v=2${path === "/petrol" ? `&w=${fuelWeek().date}` : ""}`;
export const ogMeta = (path: string, alt?: string) => ({ type: "website" as const, siteName: "We Love Cyprus", locale: "en_GB", images: [{ url: ogImage(path), width: 1200, height: 630, alt: alt ?? ogFor(path).title }] });
