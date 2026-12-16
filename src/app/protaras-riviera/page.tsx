import type { Metadata } from "next";
import { See3d } from "@/components/See3d";
import { MAP3D_COUNT, map3dHome } from "@/lib/map3d";
import Link from "next/link";
import { Crumbs } from "@/components/Bits";
import { DetailHero } from "@/components/Detail";
import { KindIcon } from "@/components/KindIcon";
import { cardImg } from "@/components/Rail";
import { BUSINESSES, getPlace, isStay, listingHref, photoFor, placeHref } from "@/lib/data";
import { getGuide, guideHref } from "@/lib/guides";
import { ogMeta } from "@/lib/og";
import { poisFor } from "@/lib/views";

export const metadata: Metadata = {
  title: "Protaras Riviera: the seven places, beaches and how to get around",
  description: "Protaras Riviera is the name Paralimni-Deryneia gives its coast and villages: Protaras, Kapparis, Pernera, Paralimni, Deryneia, Frenaros and Acheritou. Beaches, sights, buses and what's on.",
  alternates: { canonical: "/protaras-riviera" },
  openGraph: ogMeta("/protaras-riviera"),
};

const SOURCES: [string, string][] = [
  ["Politis: Protaras Riviera unveils new unified tourism branding (22 May 2026)", "https://en.politis.com.cy/news/1006998/protaras-riviera-development-unveils-new-unified-tourism-branding"],
  ["Sigmalive: Protaras Riviera gains new identity and vision (21 May 2026)", "https://en.sigmalive.com/?p=64672"],
  ["Land.cy: Protaras Riviera, a new identity for year-round experiences (16 June 2026)", "https://land.cy/article/protaras-riviera-a-new-identity-for-year-round-experiences"],
  ["Union of Cyprus Municipalities: Ammochostos district", "https://ucm.org.cy/en/municipalities/ammochostos-district/"],
];
// the seven places the municipality names under the brand, coast first
const SEVEN: { n: string; d: string; href?: string; place?: string }[] = [
  { n: "Protaras", d: "The resort: Fig Tree Bay and the long sandy bays", href: "/destinations/protaras" },
  { n: "Pernera", d: "Small coves and a quieter seafront, north of Protaras" },
  { n: "Kapparis", d: "The northern end of the coast" },
  { n: "Paralimni", d: "The town, with the square, the churches and the bus station" },
  { n: "Deryneia", d: "A town on the edge of the buffer zone", place: "deryneia" },
  { n: "Frenaros", d: "A village in the red-soil farmland inland" },
  { n: "Acheritou", d: "A village inland, towards Larnaca" },
];
const NOW: [string, string, string, "bus" | "pharmacy" | "family" | "nature"][] = [
  ["Next bus", "Live times", "/buses", "bus"],
  ["Pharmacies", "On duty tonight", "/pharmacies-on-duty/famagusta", "pharmacy"],
  ["Weekend", "What's on", "/this-weekend", "family"],
  ["Weather", "By month", "/weather", "nature"],
];
// sights and days out inside the municipality that we hold a record for
const SEE_PLACES = ["profitis-ilias", "deryneia"];
const SEE_POIS = ["att-agioi-saranta", "att-ocean-aquarium", "p40", "att-tio-protaras"];
const GUIDES = ["things-to-do-in-protaras", "best-beaches-in-protaras-pernera-and-kapparis", "larnaca-airport-to-ayia-napa-and-protaras", "where-to-stay-in-cyprus-without-a-car", "cyprus-in-winter"];

/** Protaras Riviera: the municipality's own name for its coast and villages, with our photos, sights, guides and live pieces for the area. */
export default function ProtarasRiviera() {
  // beaches on this municipality's coast: north of Cape Greco, on the east shore, north to south
  const beaches = poisFor("protaras", ["beach"]).filter((b) => b.ll && b.ll[1] >= 34.0 && b.ll[0] >= 34.985).sort((a, b) => b.ll![0] - a.ll![0]);
  const fig = getPlace("fig-tree-bay");
  const shots = beaches.map((b) => ({ b, ph: photoFor(`beach-${b.i}`) })).filter((x) => x.ph);
  const plain = beaches.filter((b) => !photoFor(`beach-${b.i}`));
  const sights = poisFor("protaras", ["sight", "family", "info"]).filter((r) => SEE_POIS.includes(r.i));
  const seePlaces = SEE_PLACES.map((s) => getPlace(s)).filter((p) => !!p);
  const guides = GUIDES.map((s) => getGuide(s)).filter((g) => !!g);
  const tio = sights.find((r) => r.i === "att-tio-protaras");
  // what the municipality's winter guide lists as open, while it is winter
  const month = Number(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Nicosia", month: "2-digit" }).format(new Date()));
  const open = month >= 11 || month <= 3 ? BUSINESSES.filter((b) => b.winter?.open).sort((x, y) => x.n.localeCompare(y.n)) : [];
  const winter = ([["eat", "Restaurants and tavernas"], ["cafe", "Cafés"], ["night", "Bars"], ["stay", "Hotels"]] as const)
    .map(([id, t]) => ({ id, t, list: open.filter((b) => (id === "stay" ? isStay(b) : b.g === id)) })).filter((g) => g.list.length);
  return (
    <div className="rv">
      <DetailHero photo={photoFor("dest-protaras")} tint="#3A7E8E" eyebrow="Seven places, one coast" title="Protaras Riviera" chips={["Protaras", "Pernera", "Kapparis", "Paralimni", "Deryneia", "Frenaros", "Acheritou"]} />
      <div className="wrap"><Crumbs items={[["Home", "/"], ["Protaras Riviera"]]} /></div>

      <section className="wrap rv-sec">
        <p className="rv-lead">Protaras Riviera is the name the Paralimni-Deryneia Municipality gave its coast and villages in May 2026. One name for seven places, and a reason to come in every season.</p>
        <div className="rv-now">
          {NOW.map(([t, d, href, k]) => (
            <Link key={href} href={href} className="rv-tile"><KindIcon k={k} size={36} /><span><b>{t}</b><small>{d}</small></span></Link>
          ))}
        </div>
      </section>

      <section className="wrap rv-sec">
        <See3d href={map3dHome()} title="Protaras Riviera in 3D" sub={`Find your hotel and walk to the beach. ${MAP3D_COUNT} hotels so far, more regions coming.`} from="riviera" />
      </section>

      {winter.length ? (
        <section className="wrap rv-sec" aria-labelledby="h-winter" id="winter">
          <div className="dsec-row"><h2 id="h-winter" className="dsec-h">Open this winter</h2></div>
          <p className="rv-note">From the municipality&apos;s own list for winter 2026 to 2027: {winter.filter((g) => g.id !== "stay").reduce((n, g) => n + g.list.length, 0)} places to eat and drink and {winter.find((g) => g.id === "stay")?.list.length ?? 0} hotels. Hours can be shorter in winter, so call before you set off.</p>
          <div className="dfolds">
            {winter.map((g) => (
              <details className="dfold" key={g.id}>
                <summary><span><b>{g.t}</b><small>{g.list.length} open</small></span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
                <div className="dfold-in">
                  <ul className="rv-win">
                    {g.list.map((b) => (
                      <li key={b.i}><Link href={listingHref(b.i)}><b>{b.n}</b><small>{[b.tw, b.hrs && !/^Tripadvisor/.test(b.hrs) ? b.hrs.replace(/ \([^)]*\)$/, "") : ""].filter(Boolean).join(" · ")}</small></Link></li>
                    ))}
                  </ul>
                </div>
              </details>
            ))}
          </div>
          <p className="tag">Source: Paralimni-Deryneia Municipality, &quot;Protaras Riviera: Welcome in every season&quot;, December 2026. Written up by We Love Cyprus.</p>
        </section>
      ) : null}

      <section className="wrap rv-sec" aria-labelledby="h-beaches">
        <div className="dsec-row"><h2 id="h-beaches" className="dsec-h">The beaches</h2><Link href="/guides/best-beaches-in-protaras-pernera-and-kapparis" className="dlink">The guide <span aria-hidden="true">›</span></Link></div>
        <div className="bx-rail rv-rail">
          {fig && photoFor("place-fig-tree-bay") ? (
            <Link href={placeHref(fig.slug)} className="bx-pic">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cardImg(photoFor("place-fig-tree-bay")!.u)} alt={photoFor("place-fig-tree-bay")!.t} loading="lazy" decoding="async" />
              <span className="bx-pic-txt"><b>{fig.name}</b><small>The best known, in the middle of Protaras</small></span>
            </Link>
          ) : null}
          {shots.filter((x) => x.b.n !== fig?.name).map(({ b, ph }) => (
            <Link key={b.i} prefetch={false} href={listingHref(b.i)} className="bx-pic">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cardImg(ph!.u)} alt={ph!.t} loading="lazy" decoding="async" />
              <span className="bx-pic-txt"><b>{b.n}</b></span>
            </Link>
          ))}
        </div>
        {plain.length ? (
          <details className="fold rv-fold">
            <summary><span>{plain.length} more beaches on this coast</span></summary>
            <ul className="ios-group has-icons">
              {plain.map((b) => <li key={b.i}><Link prefetch={false} className="ios-row" href={listingHref(b.i)}><KindIcon k="beach" size={40} /><span className="ios-row-t"><strong>{b.n}</strong><span>{b.cat ?? "Beach"}</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li>)}
            </ul>
          </details>
        ) : null}
      </section>

      <section className="wrap rv-sec" aria-labelledby="h-see">
        <div className="dsec-row"><h2 id="h-see" className="dsec-h">Culture and things to see</h2><Link href="/guides/things-to-do-in-protaras" className="dlink">The guide <span aria-hidden="true">›</span></Link></div>
        <div className="rv-cards">
          {seePlaces.map((p) => { const ph = photoFor(`place-${p!.slug}`); return (
            <Link key={p!.slug} href={placeHref(p!.slug)} className={`rv-card${ph ? "" : " no-pic"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {ph ? <img src={cardImg(ph.u)} alt={ph.t} loading="lazy" decoding="async" /> : <span className="rv-card-ic"><KindIcon k="sight" size={44} /></span>}
              <span className="rv-card-t"><b>{p!.name}</b><small>{p!.cat}</small></span>
            </Link>
          ); })}
          {sights.filter((r) => r.i !== "att-tio-protaras").map((r) => { const ph = photoFor(`poi-${r.i}`); return (
            <Link key={r.i} prefetch={false} href={listingHref(r.i)} className={`rv-card${ph ? "" : " no-pic"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {ph ? <img src={cardImg(ph.u)} alt={ph.t} loading="lazy" decoding="async" /> : <span className="rv-card-ic"><KindIcon k={r.k === "family" ? "family" : "sight"} size={44} /></span>}
              <span className="rv-card-t"><b>{r.n}</b><small>{r.cat ?? (r.k === "family" ? "Family day out" : "Sight")}</small></span>
            </Link>
          ); })}
        </div>
      </section>

      {guides.length ? (
        <section className="wrap rv-sec" aria-labelledby="h-read">
          <div className="dsec-row"><h2 id="h-read" className="dsec-h">Read before you go</h2><Link href="/guides" className="dlink">All guides <span aria-hidden="true">›</span></Link></div>
          <div className="rv-guides">
            {guides.map((g) => { const ph = g!.image ? photoFor(g!.image) : undefined; return (
              <Link key={g!.slug} href={guideHref(g!.slug)} className="rv-guide">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {ph ? <img src={cardImg(ph.u)} alt="" loading="lazy" decoding="async" /> : <span className="rv-guide-ic" aria-hidden="true" />}
                <span><small>{g!.topic} · {g!.minutes} min read</small><b>{g!.title}</b></span>
              </Link>
            ); })}
          </div>
        </section>
      ) : null}

      <section className="wrap rv-sec rv-two">
        <div aria-labelledby="h-seven">
          <h2 id="h-seven" className="dsec-h">The seven places</h2>
          <ul className="ios-group">
            {SEVEN.map((s) => {
              const pl = s.place ? getPlace(s.place) : undefined;
              const href = s.href ?? (pl ? placeHref(pl.slug) : undefined);
              const inner = <><span className="ios-row-t"><strong>{s.n}</strong><span>{s.d}</span></span>{href ? <span className="ios-chev" aria-hidden="true">›</span> : null}</>;
              return <li key={s.n}>{href ? <Link className="ios-row" href={href}>{inner}</Link> : <div className="ios-row">{inner}</div>}</li>;
            })}
          </ul>
        </div>
        <div aria-labelledby="h-help">
          <h2 id="h-help" className="dsec-h">Who to ask</h2>
          <ul className="ios-group">
            {tio ? <li><Link className="ios-row" href={listingHref(tio.i)}><span className="ios-row-t"><strong>Protaras Tourist Information Office</strong><span>14 Protara Avenue. The Deputy Ministry of Tourism&apos;s office.</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li> : null}
            <li><a className="ios-row" href="tel:+35723819300"><span className="ios-row-t"><strong>Town hall</strong><span>23 819300 · P.O. Box 33033, 5310 Paralimni</span></span><span className="ios-chev" aria-hidden="true">›</span></a></li>
            <li><a className="ios-row" href="https://www.paralimni.org.cy" target="_blank" rel="noopener noreferrer"><span className="ios-row-t"><strong>The municipality online</strong><span>paralimni.org.cy</span></span><span className="ios-chev" aria-hidden="true">›</span></a></li>
            <li><Link className="ios-row" href="/municipalities/paralimni-deryneia"><span className="ios-row-t"><strong>What the municipality is doing</strong><span>New roads, parks and projects, with sources</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li>
            <li><a className="ios-row" href="tel:112"><span className="ios-row-t"><strong>Emergency</strong><span>112, from any phone</span></span><span className="ios-chev" aria-hidden="true">›</span></a></li>
          </ul>
        </div>
      </section>

      <div className="wrap rv-sec">
        <p className="ios-foot">Protaras Riviera is the municipality&apos;s brand, not ours. This page is written by We Love Cyprus. Sources: {SOURCES.map(([t, u], i) => <span key={u}>{i ? "; " : ""}<a href={u} target="_blank" rel="noopener noreferrer">{t}</a></span>)}. Checked 7 December 2026.</p>
      </div>
    </div>
  );
}
