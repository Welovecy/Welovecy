import { AddToDay } from "@/components/AddToDay";
import { StayFactsRows } from "@/components/StayFactsRows";
import { PlanStay } from "@/components/PlanStay";
import { See3d } from "@/components/See3d";
import { map3dFor, map3dSceneOf } from "@/lib/map3d";
import { planPool } from "@/lib/plannerPool";
import { AskAbout } from "@/components/AskAbout";
import { fit } from "@/lib/fit";
import { DirectBuses } from "@/components/DirectBuses";
import { LeaveBy } from "@/components/LeaveBy";
import { WsOnBeach } from "@/components/WsOnBeach";
import { WayBack } from "@/components/WayBack";
import type { LL } from "@/lib/types";
import { BusesNear } from "@/components/Buses";
import { ogMeta } from "@/lib/og";
import { cuisineLabel } from "@/lib/going";
import { bizLead, bizSummary, bizTitle, poiSummary, poiTitle, quietBiz, quietPoi, QUIET, where, hoursSpec } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import {
  BUSINESSES, POIS, bizDirections, bizSub, getBusiness, getDest, getPlace, getPoi, isStay, listingHref, placeForPoi, placeHref, poiDirections, poiSub, photoFor,
  hubFor,
  BUS,
} from "@/lib/data";
import { km } from "@/lib/geo";
import { bizFacts, bizSources, poiFacts, poiSources } from "@/lib/listing";
import { Crumbs } from "@/components/Bits";
import { absolute } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import { districtsFor, dutyHref, onRota } from "@/lib/duty";
import { hotelsNearFor, hotelsNearHref } from "@/lib/hotelsNear";
import { InHotel } from "@/components/InHotel";
import { reportMail } from "@/components/MapNote";
import { DetailHero, InfoList, Facilities, Around, AboutInfo } from "@/components/Detail";
import { FestiveRow } from "@/components/Festive";
import { cyDate, festiveFor } from "@/lib/festive";
import { iconV } from "@/components/KindIcon";
import { ActionBar, FromYou } from "@/components/DetailClient";
import { ContribPhotos } from "@/components/ContribCredit";
import { BeachNotes } from "@/components/BeachNotes";
import { slidesFor } from "@/lib/contributors";
import { morePhotos } from "@/lib/data";
import { venuePage } from "@/lib/venuePages";
import { VenueStory } from "@/components/VenueStory";
import { beachFacts } from "@/components/BeachFacts";
import { SeasonBanner } from "@/components/Season";
import { cyMonth } from "@/lib/season";

type P = { params: Promise<{ id: string }> };

export const dynamicParams = true;
/** Places to stay and every beach, pharmacy, clinic and shop are built ahead. Restaurants render on first visit, then stay cached. */
export function generateStaticParams() {
  return [...BUSINESSES.filter(isStay).map((b) => ({ id: b.i })), ...POIS.filter((r) => !placeForPoi(r.i)).map((r) => ({ id: r.i }))];
}

function find(id: string) {
  const key = decodeURIComponent(id);
  return { b: getBusiness(key), r: getPoi(key), key };
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { b, r } = find((await params).id);
  if (b) return { title: venuePage(b.i)?.title ? { absolute: `${venuePage(b.i)!.title} · We Love Cyprus` } : fit(bizTitle(b)), description: venuePage(b.i)?.desc ?? bizSummary(b), alternates: { canonical: listingHref(b.i) }, openGraph: ogMeta(listingHref(b.i)), ...(quietBiz(b) ? { robots: QUIET } : {}) };
  if (r) return { title: fit(poiTitle(r)), description: poiSummary(r), alternates: { canonical: listingHref(r.i) }, openGraph: ogMeta(listingHref(r.i)), ...(quietPoi(r) ? { robots: QUIET } : {}) };
  return {};
}

/** Buses sit in one closed row under "Around here": most visitors drive, and those who don't find every time in one place. */
function BusFold({ back, children }: { back?: boolean; children: React.ReactNode }) {
  return (
    <details className="dfold dfold-bus" id="by-bus">
      <summary><span><b>By bus</b><small>{back ? "Times from the nearest stop, and the last bus back" : "Times from the nearest stop, and direct buses here"}</small></span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
      <div className="dfold-in">{children}</div>
    </details>
  );
}

export default async function ListingPage({ params }: P) {
  const { b, r } = find((await params).id);
  if (r) {
    const place = placeForPoi(r.i);
    if (place) permanentRedirect(placeHref(place));
    return <PoiView id={r.i} />;
  }
  if (!b) notFound();
  const href = listingHref(b.i);
  const d = getDest(b.d)!;
  const stay = isStay(b);
  const src = bizSources(b);
  const base = stay && b.ll ? { id: b.i, n: b.n, ll: b.ll, href, around: `${href}/around`, area: b.d } : undefined;
  const photo = photoFor(`biz-${b.i}`);
  // the register's number first; a venue page may carry the one the venue publishes itself
  const ownPhone = b.p ?? venuePage(b.i)?.phone;
  const tel = ownPhone ? telOf(String(ownPhone).split(/[,/]/)[0]) : undefined;
  const host = b.in ? getBusiness(b.in) : undefined;
  const inside = b.at ? getPoi(b.at) : undefined;
  const m = /^(\d)\*$/.exec(b.c ?? "");
  const ldType = stay ? (b.g === "hotel" ? "Hotel" : "LodgingBusiness") : b.g === "night" ? "BarOrPub" : b.g === "cafe" ? "CafeOrCoffeeShop" : "Restaurant";
  const ld = {
    "@context": "https://schema.org", "@type": ldType, name: b.n, url: absolute(href), description: bizSummary(b),
    ...(photo ? { image: photo.u } : {}),
    address: { "@type": "PostalAddress", ...(b.a ? { streetAddress: b.a } : {}), addressLocality: where(b.tw, b.d), addressCountry: "CY" },
    ...(b.ll && !b.pr ? { geo: { "@type": "GeoCoordinates", latitude: b.ll[0], longitude: b.ll[1] } } : {}),
    ...(tel ? { telephone: tel } : {}),
    ...(m ? { starRating: { "@type": "Rating", ratingValue: Number(m[1]) } } : {}),
    ...(b.w ? { sameAs: [b.w] } : {}),
    ...(b.cz?.length ? { servesCuisine: b.cz.map(cuisineLabel) } : {}),
  };
  return (
    <>
      <JsonLd data={ld} />
      <DetailHero photo={photo} ll={b.ll} tint={stay ? "#3F5E7A" : "#8A4B3C"} eyebrow={venuePage(b.i)?.kind ? `${venuePage(b.i)!.kind} · ${b.tw}` : bizSub(b)} title={b.n} kind={stay ? "stay" : b.g === "night" ? "night" : "eat"} more={morePhotos(`biz-${b.i}`)} />
      <div className="wrap dwrap">
        {!host ? <p className="dlead">{venuePage(b.i)?.line ?? bizLead(b)}</p> : null}
        {host ? <p className="dlead">{b.fl ? `${b.fl} of ` : "Inside "}<Link href={listingHref(host.i)}>{host.n}</Link></p> : null}
        {inside ? <p className="dlead">Inside <Link href={listingHref(inside.i)}>{inside.n}</Link></p> : null}
        <SeasonBanner k={b.i} built={cyMonth()} />
        <ActionBar dir={bizDirections(b)} around={b.ll ? `${href}/around` : undefined} tel={tel} web={b.w} save={{ key: href, n: b.n, href, sub: bizSub(b) }} ask={stay ? `What's near ${b.n}?` : `Tell me about ${b.n}`} />
        {stay ? <StayFactsRows id={b.i} /> : null}
        {map3dFor(b.i) ? <See3d href={map3dFor(b.i)!} title="See it in 3D" sub={`${b.n} and what is around it`} from="listing" id={b.i} name={b.n} scene={map3dSceneOf(b.i) ?? undefined} /> : null}
        {b.ll ? <FromYou ll={b.ll} skip={b.i} stayAs={base} /> : null}
        {stay ? <PlanStay name={b.n} dest={d.id} destName={d.name} around={b.ll ? `${href}/around` : undefined} /> : null}
      </div>
      {stay ? <InHotel hotelId={b.i} hotelName={b.n} /> : null}
      {venuePage(b.i) ? <div className="wrap dwrap"><VenueStory p={venuePage(b.i)!} name={b.n} today={cyDate()} /></div> : null}
      <div className="wrap dwrap">
        {festiveFor(b.i) ? <FestiveRow id={b.i} built={cyDate()} /> : null}
        <InfoList rows={bizFacts(b).filter(([l]) => l !== "Type")} />
        {stay && districtsFor(b.d).length ? (
          <Link className="dcard" href={dutyHref(districtsFor(b.d)[0].id)}><b>Need a pharmacy tonight?</b><span>See the duty pharmacies near here</span><i aria-hidden="true">›</i></Link>
        ) : null}
      </div>
      {b.ll ? <div className="wrap dwrap"><Around ll={b.ll} skip={b.i} title={stay ? "Around this hotel" : "Around here"} moreHref={`${href}/around`} /></div> : null}
      {!stay && b.ll && !b.pr && stopNear(b.ll) ? <div className="wrap dwrap"><BusFold back><LeaveBy ll={b.ll} name={b.n} /><WayBack ll={b.ll} name={b.n} /></BusFold></div> : !stay && b.ll && !b.pr ? <div className="wrap dwrap"><WayBack ll={b.ll} name={b.n} /></div> : null}
      {stay && b.ll && !b.pr ? <BusesNear ll={b.ll} here={b.n} title="Nearest buses" /> : null}
      <div className="wrap dwrap">
        <Crumbs items={[["Home", "/"], [stay ? "Where to stay" : d.name, stay ? `/stay/${d.id}` : `/destinations/${d.id}`], [b.n]]} />
        <AskAbout name={b.n} k={stay ? "stay" : b.g === "night" ? "night" : "eat"} page={href} />
      </div>
      <section className="wrap dwrap" aria-labelledby="h-more">
        <h2 id="h-more" className="dsec-h">More in {d.name}</h2>
        <ul className="ios-group">
          {stay ? null : <li><Link className="ios-row" href={`/eat-drink/${d.id}`}><span className="ios-row-t"><strong>More places to eat and drink</strong><span>By cuisine and by area</span></span><i className="ios-chev" aria-hidden="true">›</i></Link></li>}
          {stay ? <li><Link className="ios-row" href={`/stay/${d.id}`}><span className="ios-row-t"><strong>More places to stay</strong><span>Every licensed hotel and apartment</span></span><i className="ios-chev" aria-hidden="true">›</i></Link></li> : null}
          {stay ? <li><Link className="ios-row" href={`/eat-drink/${d.id}`}><span className="ios-row-t"><strong>Eat and drink</strong><span>Restaurants, tavernas and bars</span></span><i className="ios-chev" aria-hidden="true">›</i></Link></li> : null}
          <li><Link className="ios-row" href="/today"><span className="ios-row-t"><strong>Plan my day</strong><span>A day out or tonight, in one tap</span></span><i className="ios-chev" aria-hidden="true">›</i></Link></li>
          <li><Link className="ios-row" href={`/destinations/${d.id}`}><span className="ios-row-t"><strong>The {d.name} guide</strong><span>Beaches, sights and getting around</span></span><i className="ios-chev" aria-hidden="true">›</i></Link></li>
        </ul>
      </section>
      <AboutInfo sources={src.list} reviewed={src.reviewed} reportHref={reportMail(b.n, href)} name={b.n}
        more={<p className="ai-note">Run this business? <Link href={`/list-your-business?id=${encodeURIComponent(b.i)}`}>Update your page</Link>.</p>} />
    </>
  );
}

/** A bus stop within 800 m: decided on the server, so "Leaving by bus" never appears late and moves the page. */
const stopNear = (ll: LL) => BUS.stops.some((s) => km(s.ll, ll) <= 0.8);

/** Places the day planner knows: only these can be added to "my day". */
const PLAN_IDS = new Set(planPool().map((p) => p.i));

const telOf = (n?: string) => {
  if (!n) return undefined;
  const t = n.trim();
  if (/^\+/.test(t)) return t.replace(/\s/g, "");
  const dg = t.replace(/\D/g, "");
  return dg.length === 8 ? `+357${dg}` : undefined;
};

function PoiView({ id }: { id: string }) {
  const r = getPoi(id)!;
  const href = listingHref(r.i);
  const src = poiSources(r);
  const isBeach = r.k === "beach";
  const photo = photoFor(isBeach ? `beach-${r.i}` : `poi-${r.i}`);
  const type = isBeach ? "Beach" : r.k === "pharmacy" ? "Pharmacy" : r.k === "health" ? "MedicalClinic" : r.k === "market" ? "GroceryStore" : "TouristAttraction";
  const ld = {
    "@context": "https://schema.org", "@type": type, name: r.n, url: absolute(href),
    ...(photo ? { image: photo.u } : {}),
    ...(r.ll && r.pr !== "approx" ? { geo: { "@type": "GeoCoordinates", latitude: r.ll[0], longitude: r.ll[1] } } : {}),
    address: { "@type": "PostalAddress", ...(r.a ? { streetAddress: r.a } : {}), ...(r.tw ? { addressLocality: r.tw } : {}), addressCountry: "CY" },
    ...(r.ph && /^\d{8}$/.test(String(r.ph)) ? { telephone: `+357${r.ph}` } : {}),
    ...(isBeach && r.bf ? { award: "Blue Flag 2026" } : {}),
    ...(r.k === "market" && hoursSpec(r.hrs) ? { openingHoursSpecification: hoursSpec(r.hrs) } : {}),
  };
  const sightish = ["sight", "family", "activity", "nature"].includes(r.k);
  const chips = (isBeach
    ? [r.bf ? "Blue Flag 2026" : "", r.sf ?? "", r.fac?.includes("Lifeguards") ? "Lifeguards" : ""]
    : r.chips ?? [r.len ?? "", r.time ?? "", r.grade ? `Grade ${r.grade} of 3` : "", r.shape === "loop" ? "Loop" : ""]).filter(Boolean);
  const facts = isBeach ? beachFacts(r).filter(([l]) => l !== "Facilities" && l !== "Blue Flag" && l !== "Shore") : poiFacts(r).filter(([l]) => l !== "Type");
  const near = isBeach ? hotelsNearFor(r.i) : undefined;
  const pl = r.place ? getPlace(r.place) : undefined;
  return (
    <>
      <JsonLd data={ld} />
      <DetailHero photo={photo} ll={r.ll} eyebrow={`${isBeach ? "Beach" : poiSub(r)}${r.tw ? ` · ${r.tw}` : ""}`} title={r.n} chips={chips} kind={r.k} v={iconV(r)} tint={isBeach ? "#2E6E8E" : "#6B5A3E"} more={[...morePhotos(isBeach ? `beach-${r.i}` : `poi-${r.i}`), ...slidesFor(r.n, isBeach ? `beach-${r.i}` : `poi-${r.i}`)]} />
      <div className="wrap dwrap">
        <Crumbs items={[["Home", "/"], hubFor(r) ?? [isBeach ? "Beaches" : sightish ? "Must-see" : "Essentials", isBeach ? "/beaches" : sightish ? "/must-see" : `/essentials/${r.d}/${r.k}`], [r.n]]} />
        {r.desc ? <p className="dlead">{r.desc}</p> : null}
        {pl ? <p className="dlead">{r.k === "nature" && r.cat === "Nature trail" ? "Starts at " : "At "}<Link href={placeHref(pl.slug)}>{pl.name}</Link></p> : null}
        {r.biz && getBusiness(r.biz) && !pl ? <p className="dlead">At <Link href={listingHref(r.biz)}>{getBusiness(r.biz)!.n}</Link></p> : null}
        {r.notice ? <div className="notice" role="status"><strong>Check first</strong><p>{r.notice}</p></div> : null}
        <SeasonBanner k={r.i} built={cyMonth()} />
        <ActionBar dir={r.sea ? undefined : poiDirections(r)} around={r.ll ? `${href}/around` : undefined} tel={telOf(r.ph ? String(r.ph) : undefined)} web={r.web ?? undefined} save={{ key: href, n: r.n, href, sub: poiSub(r) }} ask={isBeach ? `What's ${r.n} like?` : `Tell me about ${r.n}`} />
        {r.ll && r.pr !== "approx" ? <FromYou ll={r.ll} /> : null}
        {PLAN_IDS.has(r.i) ? <AddToDay id={r.i} name={r.n} /> : null}
        <ContribPhotos keys={[isBeach ? `beach-${r.i}` : `poi-${r.i}`]} name={r.n} />
        {r.k === "pharmacy" ? (
          <p className="dnote">Listed in the official pharmacy register.{onRota(r.i) ? " It takes turns on the official duty rota." : ""} {districtsFor(r.d).length ? <Link href={dutyHref(districtsFor(r.d)[0].id)}>See tonight&apos;s duty pharmacies</Link> : null}</p>
        ) : null}
        {r.k === "health" ? <p className="dnote">In an emergency call <strong>112</strong> or <strong>199</strong>.</p> : null}
        {isBeach ? <BeachNotes r={r} area={getDest(r.d)?.name} /> : null}
        {isBeach ? <Facilities list={r.fac ?? []} /> : null}
        {isBeach ? <WsOnBeach id={r.i} /> : null}
        {r.offers?.length ? (
          <section className="doffers" aria-labelledby="h-offers">
            <h2 id="h-offers" className="dsec-h">What you can do here</h2>
            <ul className="ios-group">{r.offers.map((o) => (
              <li key={o.n}><div className="ios-row"><span className="ios-row-t"><strong>{o.n}</strong><span>{[o.line, o.len, o.age].filter(Boolean).join(" · ")}</span></span></div></li>
            ))}</ul>
            <p className="ios-foot">{r.golf ? "Book a tee time or bay ahead. Fees and times change, so check when you book." : r.th ? "Book ahead with them. What's on and the times change, so check when you book." : "Book ahead. Prices and times can change, so check when you call."}</p>
          </section>
        ) : null}
        <InfoList rows={facts} title={isBeach ? "Good to know" : "Details"} />
        {near ? <Link className="dcard" href={hotelsNearHref(near.slug)}><b>Hotels near {r.n}</b><span>Places to stay within an easy walk</span><i aria-hidden="true">›</i></Link> : null}
      </div>
      {r.inside?.length ? <InHotel hotelId={r.i} hotelName={r.n} place /> : null}
      {r.ll ? <div className="wrap dwrap"><Around ll={r.ll} skip={r.i} title="Around here" moreHref={`${href}/around`} /></div> : null}
      {r.ll && r.pr !== "approx" && ["beach", "sight", "nature", "family", "activity"].includes(r.k) && !r.sea ? (
        <div className="wrap dwrap"><BusFold>{stopNear(r.ll) ? <LeaveBy ll={r.ll} name={r.n} /> : null}<DirectBuses ll={r.ll} name={r.n} /></BusFold></div>
      ) : null}
      {["beach", "sight", "nature", "family", "activity"].includes(r.k) ? <div className="wrap dwrap"><AskAbout name={r.n} k={r.k as "beach"} page={href} /></div> : null}
      <AboutInfo sources={src.list} reviewed={src.reviewed} reportHref={reportMail(r.n, href)} name={r.n}
        extra={isBeach ? { title: "Beach sources", list: [r.info ? { t: "Official beach page", u: r.info } : null, r.bw ? { t: "Bathing water profile (Department of Environment)", u: r.bw } : null, r.su && r.su !== r.info ? { t: "Source listing", u: r.su } : null].filter(Boolean) as { t: string; u: string }[], note: "Facilities can change by season." } : undefined} />
    </>
  );
}
