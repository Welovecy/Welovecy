import type { Metadata } from "next";
import Link from "next/link";
import { AppHead } from "@/components/Bits";
import { JsonLd } from "@/components/JsonLd";
import { ShareButton } from "@/components/ShareButton";
import { ogMeta } from "@/lib/og";
import { absolute } from "@/lib/site";
import { CLIMATE, CLIMATE_SOURCE, MON } from "@/lib/weather";
import { BUSINESSES, PLACES, listingHref } from "@/lib/data";
import { WeddingLink, type WlTown } from "@/components/WeddingLink";
import { tripHref, MAX_TRIP } from "@/lib/tripLink";
import wed from "@data/wedding_venues.json";

type WTown = { id: string; name: string; area: string; tel: string; email: string; hours?: string | null; also?: string | null; src: string };
type WVenue = { id: string; n: string; town: string; kind: string; src: string; io?: string; cap?: number; note?: string; biz?: string };
const TOWNS = wed.towns as WTown[];
const VENUES = wed.venues as WVenue[];
type WSpace = { n?: string; io?: string; cap?: string; civil?: boolean };
type WRec = { id: string; n: string; area: string; src: string; spaces: WSpace[]; biz?: string };
const RECEPTIONS = wed.receptions as WRec[];
type Planner = { id: string; n: string; base: string; what: string; ph?: string; web: string };
const PLANNERS = (wed as unknown as { planners: Planner[] }).planners ?? [];
// East to west, so it reads like the towns above.
const REGION: [string, RegExp][] = [["Ayia Napa and the east", /Ayia Napa|Ayia Thekla|Dasaki/], ["Larnaca and Nicosia", /Larnaca|Nicosia/], ["Limassol and Pissouri", /Limassol|Pissouri/], ["Paphos, Peyia and Latchi", /./]];
// The place page each wedding town opens on in the guest link.
const TOWN_PLACE: Record<string, string[]> = { "ayia-napa": ["Ayia Napa"], paralimni: ["Protaras", "Paralimni"], larnaca: ["Larnaca"], limassol: ["Limassol"], paphos: ["Paphos"], peyia: ["Coral Bay", "Peyia"], polis: ["Polis", "Latchi"], nicosia: ["Nicosia"], athienou: ["Athienou"] };
function guestTowns(): WlTown[] {
  return TOWNS.flatMap((t) => {
    const place = PLACES.find((p) => (TOWN_PLACE[t.id] ?? []).includes(p.name));
    const hotels = VENUES.filter((v) => v.town === t.id && v.biz).map((v) => listingHref(v.biz!));
    const hrefs = [...(place ? [`/places/${place.slug}`] : []), ...hotels].slice(0, MAX_TRIP);
    if (!hrefs.length) return [];
    return [{ id: t.id, name: t.name, href: tripHref(hrefs), n: hrefs.length }];
  });
}
const BIZ = new Map(BUSINESSES.map((b) => [b.i, b]));
const telHref = (t: string) => `tel:${t.replace(/[^+\d]/g, "")}`;

const TITLE = "Getting married in Cyprus";
const DESC = "How to marry in Cyprus, step by step from official sources: the 15-day notice, documents, civil and religious ceremonies, indoor and outdoor venues, the weather by month, and a link that gets every guest sorted.";

export const metadata: Metadata = {
  title: "Getting married in Cyprus: the full guide",
  description: DESC,
  alternates: { canonical: "/weddings" },
  openGraph: ogMeta("/weddings"),
};

// Every fact below comes from these sources. Fees are left out on purpose: they change, and the Marriage Officer confirms them.
const SRC = {
  ucm: { t: "Union of Cyprus Municipalities: Civil marriage (procedure, notice, documents)", u: "https://ucm.org.cy/en/civil-marriage/" },
  vcPractical: { t: "Deputy Ministry of Tourism (Visit Cyprus): Weddings, practical information", u: "https://www.visitcyprus.com/?p=470852" },
  vcGeneral: { t: "Deputy Ministry of Tourism (Visit Cyprus): Weddings, blessings and honeymoons", u: "https://www.visitcyprus.com/?p=470198" },
  vcMunis: { t: "Deputy Ministry of Tourism (Visit Cyprus): Municipal wedding offices (PDF)", u: "https://www.visitcyprus.com/wp-content/uploads/2025/04/MUNICIPALITIES.pdf" },
  moi: { t: "Ministry of Interior, Civil Registry: Civil marriages", u: "https://www.moi.gov.cy/moi/crmd/crmd.nsf/civilmarriages_en/href=" },
  moiUnion: { t: "Ministry of Interior, Civil Registry: Civil unions", u: "https://moi.gov.cy/moi/CRMD/crmd.nsf/civillunion_en/href=" },
  limassol: { t: "Limassol Municipality: Civil weddings", u: "https://www.limassol.org.cy/en/civil-weddings" },
  paralimni: { t: "Paralimni Municipality: Civil marriages", u: "https://paralimni.org.cy/index.php/el/civil-marriages" },
};

const STEPS: { title: string; text: string }[] = [
  { title: "Pick the town, not just the venue", text: "Every municipality has its own Marriage Officer and its own list of ceremony spots. Choose the town first, then the spot on its list (or a hotel it has approved)." },
  { title: "Book the Marriage Officer early", text: "Call or email the town's wedding office for a date and time. Some towns, like Limassol and Paralimni, can do weekends or evenings, usually for an extra charge." },
  { title: "Give notice together, in person, in Cyprus", text: "Both of you go to the Marriage Officer once you've arrived, with your documents, and sign a joint Notice of Marriage and a sworn statement that nothing stops you marrying." },
  { title: "Count 15 clear days, or ask for the quick route", text: "The standard ceremony can't be sooner than 15 clear days after notice and no later than three months, so plan on about 20 days on the island. For a shorter stay, ask for the special procedure: the ceremony can then be within 2 to 3 working days, for a higher fee." },
  { title: "Say I do, take the certificate home", text: "A civil ceremony takes about 10 to 15 minutes. You leave with your marriage certificate on the day, and if either of you is from a country with an embassy in Cyprus, the Marriage Officer sends it a copy." },
];

const DOCS: { t: string; s: string }[] = [
  { t: "Passports", s: "Plus copies of the photo pages. The names on the certificate come from the passports." },
  { t: "Birth certificates", s: "One each." },
  { t: "Proof you're free to marry", s: "An original certificate of single status from your own country, usually valid for three months. Divorced: the Decree Absolute. Widowed: the death certificate." },
  { t: "Two witnesses", s: "Aged 18 or over, with passport or ID copies." },
  { t: "Translated and stamped", s: "Anything not in Greek or English needs an authorised translation. Foreign documents need an apostille, or legalisation from your Ministry of Foreign Affairs. Many EU public documents no longer need an apostille." },
  { t: "Name changed before?", s: "Bring the deed poll." },
];

// Weather areas worth showing for weddings, all from climate.json (Department of Meteorology averages).
const WX: [keyof typeof CLIMATE, string][] = [["ayianapa", "Ayia Napa & Protaras"], ["larnaca", "Larnaca"], ["limassol", "Limassol"], ["paphos", "Paphos"], ["troodos", "Troodos villages"]];

const GUEST: { href: string; t: string; s: string }[] = [
  { href: "/guides", t: "From the airport", s: "Shuttles, buses and taxi estimates to every resort" },
  { href: "/stay", t: "Where to stay", s: "Every licensed hotel, by area" },
  { href: "/hotels-near", t: "Hotels near the beach", s: "Find rooms close to a beach venue" },
  { href: "/this-weekend", t: "What's on", s: "Things happening the weekend you're here" },
  { href: "/must-see", t: "Must-see Cyprus", s: "For the days before and after" },
  { href: "/pharmacies-on-duty", t: "Pharmacies tonight", s: "In case of a long night" },
];

export default function Weddings() {
  const all = Object.values(SRC);
  const TOWN_NAMES: Record<string, string> = { "https://en.politis.com.cy/news/cy-news/1012988/civil-weddings-surge-in-protaras-as-bookings-reach-2028": "Politis: Civil weddings surge in Protaras (17 June 2026)" };
  const seen = new Set(all.map((x) => x.u));
  const extra = [...TOWNS.map((t) => ({ t: `${t.name}: the municipality's civil wedding page`, u: t.src })), ...VENUES.map((v) => ({ t: TOWN_NAMES[v.src] ?? "", u: v.src })), ...RECEPTIONS.map((r) => ({ t: `${r.n}: weddings (the venue's own page)`, u: r.src }))].filter((x) => x.t && !seen.has(x.u) && (seen.add(x.u), true));
  const srcs = [...all, ...extra, CLIMATE_SOURCE];
  const ld = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "Getting married in Cyprus: the full guide",
    description: DESC,
    image: [absolute("/img/own/love-bridge.jpg")],
    datePublished: "2026-12-02",
    dateModified: "2026-12-02",
    author: { "@type": "Organization", name: "We Love Cyprus", url: absolute("/about") },
    publisher: { "@type": "Organization", name: "We Love Cyprus", url: absolute("/") },
    mainEntityOfPage: absolute("/weddings"),
  };
  return (
    <div className="cats-page wed">
      <JsonLd data={ld} />
      <div className="cats-cover wed-cover">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/own/love-bridge.jpg" srcSet="/img/own/love-bridge-900.jpg 900w, /img/own/love-bridge.jpg 1600w" sizes="100vw" alt="Love Bridge, the rock arch over the sea at Ayia Napa" width={1600} height={1066} fetchPriority="high" />
      </div>
      <AppHead title={TITLE} sub="On the island of Aphrodite" crumbs={[["Home", "/"], ["Know before you go", "/know-before-you-go"], ["Weddings", "/weddings"]]} action={<ShareButton title={TITLE} />} />
      <div className="wrap ios ios-col">
        <div className="wed-intro">
          <p className="ios-big">Say yes by the sea.</p>
          <p className="ios-lead">A civil wedding in Cyprus is quick, legal worldwide and done in a day. The trick is the paperwork and the timing. Here&apos;s all of it, from official sources, plus everything your guests need.</p>
        </div>

        <nav className="wed-doors" aria-label="Who is this for">
          <a className="wed-door press" href="#couple"><span className="wed-door-ico" aria-hidden="true">💍</span><strong>We&apos;re getting married</strong><span>Paperwork, venues, weather</span></a>
          <a className="wed-door press guest" href="#guests"><span className="wed-door-ico" aria-hidden="true">🥂</span><strong>I&apos;m a guest</strong><span>Flights in, rooms, things to do</span></a>
        </nav>

        <section className="ios-sec" id="couple" aria-labelledby="h-steps">
          <h2 id="h-steps" className="ios-h">How it works</h2>
          <ol className="cats-tl">
            {STEPS.map((x, i) => (
              <li key={x.title} className="cats-step">
                <span className="cats-dot" aria-hidden="true">{i + 1}</span>
                <div><h3>{x.title}</h3><p>{x.text}</p></div>
              </li>
            ))}
          </ol>
          <p className="ios-foot">Every town words its rules a little differently. The Marriage Officer of your town has the final say, so check with them before you book flights.</p>
        </section>

        <section className="ios-sec" aria-labelledby="h-docs">
          <h2 id="h-docs" className="ios-h">What to bring</h2>
          <ul className="ios-group">
            {DOCS.map((d) => <li key={d.t}><div className="ios-row"><span className="ios-row-t"><strong>{d.t}</strong><span>{d.s}</span></span></div></li>)}
          </ul>
          <p className="ios-foot">Living in Cyprus? Paralimni also asks for a recent confirmation certificate from the Population Department of the Ministry of Interior.</p>
        </section>

        <section className="ios-sec" aria-labelledby="h-kinds">
          <h2 id="h-kinds" className="ios-h">Civil, church or partnership</h2>
          <ul className="ios-group">
            <li><div className="ios-row"><span className="ios-row-t"><strong>Civil wedding</strong><span>With the Marriage Officer, at a town hall, a spot on the town&apos;s list or an approved hotel. Valid since 1923.</span></span></div></li>
            <li><div className="ios-row"><span className="ios-row-t"><strong>Church wedding</strong><span>Do the town hall paperwork first, then a minister registered with the Ministry of Interior can marry you in their church. You arrange the church and the minister yourselves.</span></span></div></li>
            <li><div className="ios-row"><span className="ios-row-t"><strong>Civil partnership</strong><span>Open to any two people, whatever their gender, with the same effects as marriage except adoption. It&apos;s registered by appointment at a District Administration; visitors can choose which one. Two witnesses.</span></span></div></li>
            <li><div className="ios-row"><span className="ios-row-t"><strong>Blessing or renewing your vows</strong><span>Already married? Cyprus is popular for blessings and vow renewals too, with no legal paperwork.</span></span></div></li>
          </ul>
        </section>

        <section className="ios-sec" aria-labelledby="h-venues">
          <h2 id="h-venues" className="ios-h">Where you can say I do</h2>
          <div className="ios-card wed-pic">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/own/chapel-white-900.jpg" srcSet="/img/own/chapel-white-900.jpg 900w, /img/own/chapel-white.jpg 1600w" sizes="(min-width:900px) 760px, 100vw" alt="A small white chapel above the sea at Cape Greco" width={900} height={600} loading="lazy" decoding="async" />
            <p>Every town has its own spots: town halls, beaches, gardens, old houses, docks and hotels. Pick the town first. Outdoor needs an indoor plan B from November to March, and shade in July and August.</p>
          </div>
          <div className="wed-towns">
            {TOWNS.map((t) => {
              const list = VENUES.filter((v) => v.town === t.id);
              const hotels = list.filter((v) => v.kind === "Hotel");
              const spots = list.filter((v) => v.kind !== "Hotel");
              return (
                <details key={t.id} className="wed-town" id={`town-${t.id}`}>
                  <summary className="ios-row press"><span className="ios-row-t"><strong>{t.name}</strong><span>{spots.length} ceremony spot{spots.length === 1 ? "" : "s"}{hotels.length ? ` · ${hotels.length} hotels` : ""}</span></span><span className="ios-chev" aria-hidden="true">›</span></summary>
                  <div className="wed-town-in">
                    <ul className="ios-group">
                      {spots.map((v) => (
                        <li key={v.id}><div className="ios-row"><span className="ios-row-t"><span className="capsule wed-cap">{v.kind}{v.io === "out" ? " · outdoor" : v.io === "in" ? " · indoor" : ""}</span><strong>{v.n}</strong>{v.note || v.cap ? <span>{[v.note, v.cap ? `Up to ${v.cap} guests` : ""].filter(Boolean).join(" · ")}</span> : null}</span></div></li>
                      ))}
                    </ul>
                    {hotels.length ? (
                      <>
                        <p className="wed-sub">Hotels licensed for ceremonies</p>
                        <ul className="ios-group">
                          {hotels.map((v) => {
                            const b = v.biz ? BIZ.get(v.biz) : undefined;
                            return <li key={v.id}>{b ? <Link prefetch={false} className="ios-row" href={listingHref(b.i)}><span className="ios-row-t"><strong>{v.n}</strong><span>Rooms for guests too · {b.tw}</span></span><span className="ios-chev" aria-hidden="true">›</span></Link> : <div className="ios-row"><span className="ios-row-t"><strong>{v.n}</strong></span></div>}</li>;
                          })}
                        </ul>
                      </>
                    ) : null}
                    {t.also ? <p className="ios-foot">{t.also}</p> : null}
                    <div className="ios-card wed-office">
                      <strong>Wedding office</strong>
                      <p><a href={telHref(t.tel)}>{t.tel}</a></p>
                      <p className="sel">{t.email}</p>
                      {t.hours ? <p className="small muted">{t.hours}</p> : null}
                      <a className="small" href={t.src} target="_blank" rel="noopener noreferrer">The town&apos;s own page ↗</a>
                    </div>
                  </div>
                </details>
              );
            })}
          </div>
          <p className="ios-foot">{VENUES.length} official ceremony spots from {TOWNS.length} towns&apos; own pages, checked {new Date(wed.checked + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}. Other towns marry couples too; ask their Marriage Officer for the list.</p>
        </section>

        <section className="ios-sec" id="receptions" aria-labelledby="h-rec">
          <h2 id="h-rec" className="ios-h">Receptions and private venues</h2>
          <p className="ios-foot wed-note">These venues say on their own websites that they host weddings. It&apos;s their information, not a town hall list, so ask each one whether the ceremony itself can be held there.</p>
          {REGION.map(([label, re], ri) => {
            const list = RECEPTIONS.filter((r) => REGION.findIndex(([, x]) => x.test(r.area)) === ri);
            if (!list.length) return null;
            return (
              <div key={label} className="wed-region">
                <p className="wed-sub">{label}</p>
                <div className="wed-towns">
                  {list.map((r) => {
                    const b = r.biz ? BIZ.get(r.biz) : undefined;
                    const civil = r.spaces.some((x) => x.civil);
                    return (
                      <details key={r.id} className="wed-town" id={`venue-${r.id}`}>
                        <summary className="ios-row press"><span className="ios-row-t"><strong>{r.n}</strong><span>{r.area}{r.spaces.length > 1 ? ` · ${r.spaces.length} spaces` : ""}{civil ? " · civil ceremonies on site" : ""}</span></span><span className="ios-chev" aria-hidden="true">›</span></summary>
                        <div className="wed-town-in">
                          {r.spaces.length ? (
                            <ul className="ios-group">
                              {r.spaces.map((x, i) => (
                                <li key={i}><div className="ios-row"><span className="ios-row-t">{x.io ? <span className="capsule wed-cap">{x.io}{x.civil ? " · civil ceremony" : ""}</span> : null}<strong>{x.n ?? r.n}</strong>{x.cap ? <span>{/^\d+$/.test(x.cap) ? `Up to ${x.cap} guests` : x.cap}</span> : null}</span></div></li>
                              ))}
                            </ul>
                          ) : null}
                          <div className="wed-links">
                            {b ? <Link prefetch={false} className="pill-btn press ghost" href={listingHref(b.i)}>On We Love Cyprus</Link> : null}
                            <a className="pill-btn press ghost" href={r.src} target="_blank" rel="noopener noreferrer">Their wedding page ↗</a>
                          </div>
                        </div>
                      </details>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>

        {PLANNERS.length ? (
          <section className="ios-sec" id="planners" aria-labelledby="h-plan">
            <h2 id="h-plan" className="ios-h">Wedding planners</h2>
            <p className="ios-foot wed-note">Planning from abroad? These local planners handle the paperwork, the venue and the suppliers. What each does is from their own website; ask them for prices.</p>
            <ul className="ios-group">
              {PLANNERS.map((p) => (
                <li key={p.id} id={`planner-${p.id}`}>
                  <div className="ios-row wed-plan">
                    <span className="ios-row-t"><strong>{p.n}</strong><span>{p.base} · {p.what}</span></span>
                  </div>
                  <div className="wed-links wed-plan-links">
                    {p.ph ? <a className="pill-btn press ghost" href={`tel:${p.ph.replace(/\s/g, "")}`}>Call {p.ph}</a> : null}
                    <a className="pill-btn press ghost" href={p.web} target="_blank" rel="noopener noreferrer">Website ↗</a>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="ios-sec" aria-labelledby="h-wx">
          <h2 id="h-wx" className="ios-h">Pick your month</h2>
          <div className="wed-wx" role="region" aria-label="Average daytime highs and rain days by month" tabIndex={0}>
            <table>
              <thead><tr><th scope="col">Area</th>{MON.map((m) => <th key={m} scope="col">{m}</th>)}</tr></thead>
              <tbody>
                {WX.map(([k, label]) => {
                  const c = CLIMATE[k];
                  return (
                    <tr key={k}>
                      <th scope="row">{label}</th>
                      {c.hi.map((h, i) => <td key={i} className={h >= 30 ? "hot" : h >= 22 && c.rain[i] < 2 ? "good" : ""}><b>{Math.round(h)}°</b><span>{c.rain[i] >= 1 ? `${Math.round(c.rain[i])} wet` : "dry"}</span></td>)}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="wed-key"><span><b className="good">Blue</b> warm and mostly dry</span><span><b className="hot">Red</b> 30°C or more</span></p>
          <ul className="ios-group">
            <li><div className="ios-row"><span className="ios-row-t"><strong>Outdoor sweet spots</strong><span>May and June, then September and October: warm days and little rain on the coast.</span></span></div></li>
            <li><div className="ios-row"><span className="ios-row-t"><strong>July and August</strong><span>Coastal highs of 30 to 33°C. Hold the ceremony late in the afternoon, give guests water and shade, and plan photos for golden hour.</span></span></div></li>
            <li><div className="ios-row"><span className="ios-row-t"><strong>November to March</strong><span>Mild days with rain some of the time. Book a venue with an indoor room you&apos;d be happy to use.</span></span></div></li>
          </ul>
          <p className="ios-foot">Average daytime highs, and "wet" is the average number of days with rain, from the Department of Meteorology. Averages, not a forecast. <Link href="/weather">Weather month by month</Link>.</p>
        </section>

        <section className="ios-sec" id="guests" aria-labelledby="h-guests">
          <h2 id="h-guests" className="ios-h">For your guests</h2>
          <WeddingLink towns={guestTowns()} />
          <ul className="ios-group">
            {GUEST.map((g) => <li key={g.href}><Link prefetch={false} className="ios-row" href={g.href}><span className="ios-row-t"><strong>{g.t}</strong><span>{g.s}</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li>)}
          </ul>
        </section>

        <section className="ios-sec" aria-labelledby="h-src">
          <details className="cats-srcbox">
            <summary className="ios-row press"><span className="ios-row-t"><strong id="h-src">Sources</strong><span>{srcs.length} checked sources for this page</span></span><span className="ios-chev" aria-hidden="true">›</span></summary>
            <ul className="ios-group cats-src">
              {srcs.map((s) => (
                <li key={s.u}><a className="ios-row" href={s.u} target="_blank" rel="noopener noreferrer"><span className="ios-row-t"><span>{s.t}</span></span><span className="ios-chev" aria-hidden="true">↗</span></a></li>
              ))}
            </ul>
          </details>
          <p className="ios-foot">Fees change, so we don&apos;t list them; the Marriage Officer confirms yours. Last reviewed 2 December 2026.</p>
        </section>
      </div>
    </div>
  );
}
