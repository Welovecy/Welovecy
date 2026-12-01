# Data and architecture audit (role: data)

Backend architecture and data intelligence lead. Research only; nothing in the repo was changed.
Server: own `next start` on port 3204 against the current `.next` build (BUILD_ID AeSrCKPygsf0411CPm8tV, built 1 Dec 21:15 UTC).
Scripts and raw output: `/home/claude/research/scripts/data/` (quality.py, joins.py, render_check.js, base_check.js, make_map.py, scores.py, render.json, render2.json).
Screenshots: `/home/claude/research/shots/data/` (40 phone-width full pages plus `data-map.png`).

Labels: [OBSERVED] seen on rendered pages here, [EVIDENCE] measured from data or analytics, [OPINION] judgement.

## 1. Headline

1. **The data is wider than the pages that use it.** [EVIDENCE] 93% of pinned hotels and apartments have a bus stop within 400 m. 92 of 132 beaches have a precisely pinned place to eat within 500 m. 35 of 48 events name a town we already have pins for. 18 place pages are linked from guides. None of these connections is shown where the visitor would need it (hotel page, beach page, event, place page).
2. **The site has one strong spine and several islands.** The spine is geography: `spots()` plus `aroundData()` give every pinned record "what's around", and the on-phone base (`wlc-base-v2`) gives distance and a taxi range. Events, guides, Island Updates, weather and knowledge facts sit outside that spine. They are joined by a hand-written slug (updates `places:`), a free-text town (events) or a markdown link (guides), and each join goes one way only.
3. **Search and Aphrodite can't see half the site.** [OBSERVED] `/search` returns nothing for "christmas market" or "snow". "nissi" doesn't surface the Nissi Beach guide. The search index (5,736 rows) holds only areas, places, stays, venues and essentials. Aphrodite's `pageContext()` only understands listing, place, destination, stay, eat-drink and duty pages.
4. **The biggest content gaps are photos, descriptions and hours.** [EVIDENCE] We have 1 photo across 770 places to stay and 0 across 3,072 venues. 128 of 132 beaches have no write-up. Opening hours exist for 1 of 3,842 businesses. These gaps cap what any connection can show.
5. **The architecture is right for now but scales badly in two places:** per-page "around" work and deployment size. Section 6 has the details. The fix is a single build-time entity and edge index that pages, search and Aphrodite all share (section 7).

## 2. Data inventory and quality

Counts measured 1 Dec 2026 from `/home/claude/welovecy/data` with `quality.py`. "Precise pin" means it has a pin and no `pr` flag (`approx` or `area`).

| Source (file) | Records | Key fields | Freshness | How refreshed | Source / licence | Quality (measured) |
|---|---|---|---|---|---|---|
| businesses.json (+ extra_businesses.json) | 3,842 (48 our own `wlc-`) | i, n, g, l, tw, d, a, p, ll, ls, pr, vt, cz, c (stars), r/b (rooms/beds), e, w, in/at | Register dates: 2,278 from 19 Jun 2026 (gastronomy PDFs: Limassol, Paphos, Larnaca, Famagusta), 792 from 11 Aug (Nicosia), 724 hotels from 11 Nov | Manual: `npm run data` (build_businesses.py) when the CTO publishes new PDFs. Pins come from osm-refresh.yml, overture.yml, match_phone.py and match_second.py, all manual | Deputy Ministry of Tourism registers (visitcyprus.com PDFs); pins from OSM (ODbL) and Overture | **Hotels 349**: pin 89%, stars 89%, web 81%, photo 1. **Apartments 421**: pin 63%, photo 0. **Restaurants 2,080**: pin 90%, precise 68%, cuisine 45%, hours 1. **Cafés 744**: precise 69%, cuisine 10%. **Bars and clubs 248**: precise 61%, cuisine 3%. Venues have no websites (0 of 3,072). |
| pois.json | 1,131 | i, k, n, tw, d, ll, pr; beach: sf, fac, bf, acc, bw, info | 18 Nov 2026 | Manual (build_essentials.py etc.) | Official beach list (Deputy Ministry), Blue Flag 2026, pharmacy register, supermarket and clinic lists | **Beaches 132**: all exact pins, Blue Flag 45, facilities 80%, bathing-water profile 82%, surface 72%, own photo 56 (42%), write-up 0 (4 more get one through a place page). **Pharmacies 670**: pin 57%, precise 54%. **Supermarkets 191**: pin 52%, hours 31%. **Clinics 126**: pin 83%, hours 0%. |
| attractions.json | 125 (47 sight, 32 nature, 20 activity, 18 family, 8 info) | desc, srcs, ent, web, ph, hrs, len, grade, place, inside, notice | checked 26 Nov | attractions.yml (manual) feeds build_attractions.py | OSM (ODbL) plus official pages | desc 100%, hours 16% (plus 40 hours in research.json), photo 14%, `place` link 14, venues inside 32 |
| content.json + guide.json | 71 place pages (21 hand-written, 50 from the visitor guide), 8 destinations | intro, why, features, how, before, legend, nearby, interests, unesco, sources | guide 22 Nov; 1 place has `checked` | Hand-edited | Own writing with sources | intro 100%, how/before 93%, **why/features 30% (21 of 71)**, nearby 30%, photo 85%. EXPERIENCES is **empty**; MAKERS has one sample. |
| profiles.json | 3 areas, 16 localities | start, localities | 22 Nov | Hand / scripts/content/profiles.py | Own | Only Ayia Napa, Protaras and Paphos have localities |
| motoring.json | 548 (324 fuel, 224 car hire) | brand, fuels, h24, hrs | 27 Nov | motoring.yml (manual) | OSM (ODbL) | address 29%, phone 16%, hours 8% |
| fuel.json | 1 week | average, cheapest, dearest per fuel | week of 20 Nov (11 days old on 1 Dec) | By hand, fast lane; daily check flags its age | Consumer Protection Service via CNA | Only one week, so no trend |
| bus.json, bus_routes.json | 4,821 stops, 286 routes, 18 airport services | stop ll, routes | 20 Nov | build_bus.py (manual) | Motion Bus Card open data, CC BY 4.0 | Good |
| bus_times.json.gz | 91 days from 1 Dec, 7 feeds | per-stop departures | built 1 Dec 05:17 | **bus-times.yml weekly (Mon 03:17 UTC)**, commits only on change | Official GTFS | 5.3 MB unpacked, 753 KB gz; unpacks to 4,817 files (21 MB) in public/data/bus |
| GTFS-RT (/api/bus-live) | live | delays | 30 s edge cache | Live | Official feed (http, IP, no SLA) | Falls back to timetable |
| duty.json | 5 districts × 212 days | am, a, t, ph, ll, approx | rota 1 Oct 2026 to 30 Apr 2027, built 23 Nov | Manual (scripts/content/duty.py). **Summer rota needed by April 2027** | Ministry of Health (gov.cy) | **3,175 of 3,847 entries (83%) have approximate pins** |
| events.json | 48 (42 confirmed, 6 dates_tbc) | town, district, venue (19), source, guide (6) | checked 23 Nov to 1 Dec | Hand / research sheet import | Official or organiser source on all 48 | **0 pins**, no place ids; town is free text; nothing has ended yet |
| winter.json | 72 | cat, town, rec (16), addr (37), src | season 1 Dec to 31 Mar | import_winter.py | Checked sources | 0 pins; 16 point to record ids |
| knowledge.json | 68 facts in 10 sections | sec, q, t, src | checked 27 Nov | Hand; entry, drones, e-scooters and roaming need a monthly recheck | Official first; all 68 have sources | Good |
| research.json | 40 hours, 1 notice | t, src, sd | 28 Nov | import_research.py | Checked against source pages | Overlays places and attractions only, none on businesses |
| climate.json | 8 areas × 12 months | | checked 23 Nov | climate.py | **Wikipedia (Climate of Cyprus), citing the Department of Meteorology** [OPINION: swap for the department's own figures to meet the "official first" rule] | |
| Weather (/api/weather/[id]) | 8 area centres | MET Norway compact | 30 min cache | Live | MET Norway CC BY 4.0 | Weather is per area, not per beach or village |
| images.json | 153 (60 place, 56 beach, 20 poi, 8 dest, 3 biz, 1 partner) | u, a, l, p, t | 1 Dec | Commons audit (image-audit branch) | CC licences, 2 by permission | See the photo gaps above |
| partners.json + partner_offers.json | 4 active (2 transfers, car hire, CY Cruises) | coverage, airports, guides | 28 Nov | Hand | Partner's own public pages | Public facts only (good) |
| aliases.json | 12 records | | 26 Nov | Hand | | Small: people's names for places (for example "Golden Beach") are mostly in poi `alt` instead |
| content/guides | 36 | title, topic, quick, cta, sources, related (all 36) | 23 to 30 Nov | Markdown by hand | Own writing with sources | Link out to 18 places and 0 listings |
| content/updates | 4 | status, category, places, regions, expires, warning | 1 Dec | Scheduled tasks at 07:40 and 17:40 plus an hourly warning check | Official sources | 3 of 4 carry `places` |
| quiz.json | 28 | q, a, href | 23 Nov | quiz.py | | |

**What's scheduled** [EVIDENCE, .github/workflows]: only `bus-times.yml` (weekly) and `daily-check.yml` (06:37 Cyprus) run on a schedule. Everything else is `workflow_dispatch`: OSM refresh, Overture, attractions, motoring, coast. Island Updates run as Claude scheduled tasks. Nothing refreshes the business registers, beaches, pharmacy register or duty rota on its own, and nothing warns when they go stale. The daily check only covers buses, the timetable end date and fuel age.

**Staleness watchlist** [OPINION]: (1) gastronomy registers from June are 5.5 months old, and venues open and close fast; (2) the duty rota ends 30 Apr 2027; (3) fuel is a single week; (4) the climate source is Wikipedia. Add (1) and (2) to the daily check as "age of register" and "days left on rota" lines.

## 3. Relationship map

Rendered: `/home/claude/research/shots/data/data-map.png` (2400 px). Source: `/home/claude/research/findings/data-map.mmd` (generated by `scripts/data/make_map.py`).
Blue solid = data exists and a page shows it. Grey dashed = data exists but no page shows it. Red = data or link missing. Yellow = visitor-side state (base, saved, search, Aphrodite).

```mermaid
flowchart LR
  DEST["Destinations<br/>8 areas + 16 localities"]
  PLACE["Place pages<br/>71 (21 full write-ups)"]
  BEACH["Beaches<br/>132 official records"]
  HOTEL["Hotels + apartments<br/>770 (75% pinned)"]
  EAT["Restaurants, cafés, bars<br/>3,072 (45% cuisine)"]
  ATT["Attractions<br/>125 museums, walks, dive"]
  PHARM["Pharmacies 670<br/>+ duty rota to 30 Apr"]
  ESS["Supermarkets, clinics<br/>317"]
  MOTOR["Petrol + car hire 548<br/>+ weekly fuel price"]
  BUS["Bus stops 4,821<br/>timetable + live delays"]
  EVENT["Events 48<br/>town + district only"]
  WINTER["Winter items 72"]
  UPD["Island Updates 4"]
  GUIDE["Guides 36"]
  WX["Weather<br/>live 8 areas + climate by month"]
  KNOW["Know before you go<br/>68 facts"]
  PART["Partners 4 + offers"]
  PHOTO["Photos 153<br/>(0 hotels, 0 venues)"]
  APH["Aphrodite<br/>14 tools"]
  BASE["Your base / Where am I<br/>(on the phone only)"]
  SAVED["Saved list<br/>(name + link only)"]
  SEARCH["Site search index<br/>5,736 rows"]
  G_DESC["MISSING: beach write-ups<br/>4 of 132 have one"]
  G_HRS["MISSING: venue opening hours<br/>1 of 3,842"]
  G_FAM["MISSING: verified family<br/>and age data"]
  G_SEA["MISSING: sea and wind<br/>per beach"]
  G_EVLL["MISSING: event pins<br/>0 of 48"]
  DEST -->|"dest id"| PLACE
  DEST -->|"area code d"| HOTEL
  DEST -->|"area centre"| WX
  DEST -->|"area code"| BEACH
  DEST -->|"area + cuisine pages"| EAT
  PLACE -->|"pin within 350 m"| BEACH
  PLACE -->|"place field (walks)"| ATT
  UPD -->|"places: slugs"| PLACE
  GUIDE -->|"links in text (18 places)"| PLACE
  BEACH -->|"hotels-near 1.5 km"| HOTEL
  BEACH -->|"direct buses"| BUS
  PLACE -->|"direct buses"| BUS
  ATT -->|"inside list"| EAT
  HOTEL -->|"district link"| PHARM
  BUS -->|"near this stop"| HOTEL
  EVENT -->|"guide field (6)"| GUIDE
  MOTOR -->|"nearest by drive"| BASE
  BASE -->|"distance + taxi range"| BEACH
  BASE -->|"my base"| APH
  PART -->|"airport guides slot"| GUIDE
  WINTER -->|"record ids (16)"| ATT
  APH -->|"tool"| PHARM
  APH -->|"tool"| BUS
  APH -->|"tool by district"| EVENT
  APH -->|"tool"| UPD
  APH -->|"tool"| GUIDE
  APH -->|"tool"| KNOW
  APH -->|"tool"| WX
  APH -->|"tool"| PART
  HOTEL -->|"around: distance"| EAT
  BEACH -->|"around: distance"| EAT
  PLACE -.->|"reverse of guide links"| GUIDE
  HOTEL -.->|"93% have a stop in 400 m"| BUS
  HOTEL -.->|"area code"| WX
  BEACH -.->|"area code"| WX
  EVENT -.->|"district + town"| DEST
  EVENT -.->|"town string 37/48"| HOTEL
  WX -.->|"indoor flag (Aphrodite only)"| ATT
  WX -.->|"month overlap"| EVENT
  BEACH -.->|"lifeguard, turtle, sea facts"| KNOW
  HOTEL -.->|"airport guide by area"| GUIDE
  HOTEL -.->|"hotels-near page by id"| BEACH
  SEARCH -.->|"not indexed"| GUIDE
  SEARCH -.->|"not indexed"| EVENT
  SEARCH -.->|"not indexed"| UPD
  BASE -.->|"area to district"| EVENT
  BASE -.->|"area"| WX
  APH -.->|"page context missing on guides"| GUIDE
  SAVED -.->|"no pins saved"| BASE
  UPD -.->|"no shared ids"| EVENT
  PART -.->|"boat partner near harbour (approval lane)"| BEACH
  EVENT -->|"blocks events near you"| G_EVLL
  PHOTO -->|"0 of 770"| HOTEL
  PHOTO -->|"0 of 3,072"| EAT
  BEACH -->|"what makes it special"| G_DESC
  EAT -->|"open now"| G_HRS
  ATT -->|"suits my family"| G_FAM
  BEACH -->|"suits my family"| G_FAM
  BEACH -->|"calm today"| G_SEA
  ESS -->|"around: nearest essentials"| HOTEL
```
(The `.mmd` file adds the colour classes and line styles.)

### How each link is made, and where it shows [OBSERVED on the rendered pages, 76 pages checked with Playwright at 390 px]

| Link | Join | Shown on | Not shown on |
|---|---|---|---|
| Place to beach record | pin within 350 m (`PLACE_BEACH`) | place page facilities and "Good to know" | |
| Anything pinned to around (beach, sight, eat, essentials) | distance over `spots()` (about 9.7k points incl. 4,821 stops) | listing, place and stop pages ("Around here"), around pages | events, guides, updates, weather |
| Beach to hotels | distance ≤ 1.5 km, at least 4 hotels (or 8) | beach listing and place card "Hotels near" | **hotel page doesn't link back to its beach page** |
| Place / beach / sight to buses | `directBuses` over the timetable | beach, place and attraction pages | **hotel and restaurant pages** (only via /around) |
| Hotel to pharmacy | district | hotel page card | |
| Update to place | `places:` slugs in the front matter | place page tile, update page | destination page, search |
| Guide to place | markdown links | guide body | **place page (no backlink)** |
| Event to guide | `guide` field (6) | event card | |
| Event to anything else | district (+ town text) | Aphrodite `events` tool only | destination, place, hotel, beach pages; search |
| Weather | area centre (8) | destination pages, /weather | beach, hotel, place, event pages |
| Indoor places on rainy days | `indoor.ts` category set (55 attractions) | Aphrodite only | /weather, rain warnings, /winter "When it rains" (uses its own list) |
| Know facts | keywords | /know-before-you-go, Aphrodite | beach pages (lifeguards, turtle beaches, sea quality) |
| Base (on the phone) | localStorage `wlc-base-v2` | home, beach and place distance, /beaches sort, /petrol, /stay area, Aphrodite [OBSERVED with a base set] | /explore/events, /weather, /pharmacies-on-duty, /eat-drink, /must-see, /destinations, /hotels-near, /buses (until tapped), guides |
| Saved | localStorage `wlc-saved-v2`: name, href, sub | /saved | map, plan, Aphrodite (no pins stored) |
| Partner | coverage by base area (`partnerFor`) | airport guides, Aphrodite | partner page has 0 internal links |

## 4. The brief's example: what each page can tell you today

Legend: Y = on the page now, P = partly or only through Aphrodite or a tap, N = not there. "Join" is how to add it with data we already have.

### Beach page (`/listing/bea-01007` Landa, `/places/nissi`)

| Visitor need | Today | Join to add it (existing data only) | Effort |
|---|---|---|---|
| What makes it special | N for 128 of 132 (place pages only: Nissi, Fig Tree, Konnos, Makronissos) | Needs writing; interim: facts line from bf + sf + fac + alt ("Blue Flag, sandy, lifeguards; also known as Golden Beach") | S (template), writing is content work |
| Suits my family | P (facility icons; Aphrodite prompt "good for kids?") | Rule from `fac` + `sf`: lifeguards + sand + toilets (65 beaches qualify), playground (30). Label it "has what families usually look for", not a verified claim | S |
| Distance from my hotel or location | Y (FromYou with a taxi range, direct buses from where I am) | | |
| How to get there | Y (direct buses, directions; place pages have "Getting there") | | |
| Where to eat nearby | P (third tab in Around, collapsed) | `spots()` eat within 500 m (92 beaches have one) as a visible row, plus a link to `/eat-drink/<area>` | S |
| What else nearby | Y (Around tabs, "You might also like" on place pages) | | |
| Weather | N | `WeatherNow d={poi.d} compact` (already used on destination pages) | S |
| Activities | P (Water sports icon; dive and water-sports attractions only if in the Around "Sights" tab) | attractions `k=activity` within 3 km | S |
| Events nearby | N | events where `district === DISTRICT_OF[poi.d]`, upcoming 14 days; later by town pin | S (district) / M (pins) |
| Aphrodite advice | Y (AskAbout card with 3 tailored prompts) | Add `page` context for beach facts (fac, bf) in `pageContext` | S |
| Guide that covers it | N | reverse index of guide links, plus "best beaches in <area>" guides by area | S |
| Know facts (lifeguards season, turtles, sea quality) | N | knowledge `sec=beach` (3 facts) shown under "Good to know" | S |

### Hotel page (`/listing/cy-02603` Maris Grand)

| Need | Today | Join | Effort |
|---|---|---|---|
| Where it is, what's close | Y (Around this hotel, set as base) | | |
| Nearest beach page and its hotels | P (beach named in lead line) | `hotelsNear` reverse map: hotel id to beach slug | S |
| Buses from here | N (only on /around) | `stopsNear(ll)` + `NextBuses` (93% have a stop within 400 m) | S |
| Getting here from the airport | N (Aphrodite prompt only) | guide by area (`larnaca-airport-to-ayia-napa-and-protaras` etc.) + `/distances/<airport>-to-<area>` + partner slot (approval lane) | S |
| Weather | N | WeatherNow by `b.d` | S |
| What's on nearby | N | events by district | S |
| Photo | N (1 of 770) | needs permission photos, or the venue's own | content |
| Restaurants inside | Y when `in` is set (only 1 record) | | data |

### Place / village page (`/places/kakopetria`)

| Need | Today | Join | Effort |
|---|---|---|---|
| Description, getting there, before you go | Y | | |
| Direct buses, around, walks | Y | | |
| Island Updates (snow, markets) | Y | | |
| Guides (Troodos villages day trip, painted churches) | N | reverse guide links | S |
| Events in the village (Kakopetria market, village festivals) | N | events where `town` equals the place's locality, or district | S |
| Weather (snow, cold) | N | WeatherNow `troodos` | S |
| Stay in the village | P (Around "stay" kind only on /around) | stays within 2 km | S |

### Weather page (`/weather`, `/weather/december`)

| Need | Today | Join | Effort |
|---|---|---|---|
| Now and averages by area | Y | | |
| What to do in this weather | N | rain or cold: indoor attractions (55) by area via `isIndoor`; hot: beaches with lifeguards; snow: Troodos update + ski | S |
| Events this month | N | `overlaps(e, monthStart, monthEnd)` | S |
| Open my area first | N | base.area | S |

### Event (card on `/explore/events`)

| Need | Today | Join | Effort |
|---|---|---|---|
| Date, source, add to calendar | Y | | |
| Event page (shareable, indexable) | N (anchor only) | `/events/[id]` from events.json | M (approval lane: new page type) |
| Where it is on a map, how to get there | P (Google Maps search by venue or town) | town to approximate pin (centroid of records with that `tw`, 35 of 48 match); venue pins later | M |
| Stay, eat, buses around it | N | aroundData(town pin) | S once pinned |
| Place page for its village | N | town to place locality (4 now) | S |

### Guide page (`/guides/nissi-beach-guide`)

| Need | Today | Join | Effort |
|---|---|---|---|
| Linked places and guides | Y | | |
| Listings it mentions (hotels, venues) | N (0 listing links in 36 guides) | content links | content |
| Live context (weather, bus times, updates) for the places it covers | N | from linked place slugs: weather area, DirectBuses, updatesFor | S to M |
| Findable in site search | N | add guides to search-index.json | S |
| Aphrodite knows I'm reading it | N | `pageContext` for `/guides/` (title + quick facts) | S |

## 5. Missing connections, ranked by visitor value against effort

Value = how many visitors hit the gap and how close it sits to a decision (Vercel 24 Nov to 1 Dec: `/listing/[id]` 209 views, `/guides/[slug]` 116, `/places/[slug]` 96, `/search` 98, `/beaches` 101). S = under a day, M = 1 to 3 days, L = a week or more. Lane follows CLAUDE.md ("How we ship").

| # | Connection | Join | Value | Effort | Lane |
|---|---|---|---|---|---|
| 1 | Index guides, events, updates and topic pages (eat-drink, hotels-near, weather months, distances) in site search | add rows to `search-index.json` route; adds about 250 rows (well under 50 KB raw) | High: search fails today on seasonal queries [OBSERVED] | S | fast (bug-level) |
| 2 | Aphrodite page context on every page type | extend `pageContext()` for guides, events anchor, updates, weather month, hotels-near, bus stop, eat-drink cuisine | High: 49 visitors used Ask 695 times in 8 days | S | approval (Aphrodite behaviour) |
| 3 | Guide backlinks on place pages | parse `/places/` links in each guide at build: slug to guides | High: 18 places, all high-traffic ones (Nissi, Cape Greco, Troodos) | S | approval (visual) |
| 4 | Buses from here on hotel pages | `stopsNear(ll, 400 m)` + `NextBuses` | High for the "no car" journey: 535 of 577 pinned stays | S | approval |
| 5 | Weather chip on beach, place, hotel pages | WeatherNow by area id (the API is already cached for 30 min per area: no new cost) | Medium-high | S | approval |
| 6 | What's on near here (district) on destination, place, beach and hotel pages | `DISTRICT_OF[d]` + `upcoming()` 14 days | Medium-high (winter season) | S | approval |
| 7 | Base drives area defaults everywhere (events district, duty district, weather area, eat-drink sort, must-see order) | `base.area` already stored | High for in-trip visitors | S to M | approval |
| 8 | Hotel to its beach page (hotels-near) and airport guide plus distance page | reverse `BEACH_HOTELS`; area to guide map | Medium | S | approval |
| 9 | Rain and heat to indoor places | `isIndoor` attractions by area on /weather, the warning bar and rainy days in /winter | Medium (warning live 1 Dec) | S | approval |
| 10 | Family-friendly beach filter and chip | fac and sf rule (65 beaches) | Medium-high for families | S | approval |
| 11 | Restaurant to its area cuisine page, nearest beach and stop | cz to cuisine slug; spots() | Medium | S | approval |
| 12 | Saved items carry ids and pins, so /saved shows a map and can be shared or sent to Aphrodite | store `key` = record id; look pins up in here-index | Medium (22 visitors used /saved) | M | approval |
| 13 | Event pins from town names (approx) and later venues | centroid of records with the same `tw`; label "approximate" | Medium, unlocks around-event and events near me | M | fast (data) + approval (display) |
| 14 | Know facts on beach pages | knowledge `sec=beach` by keyword | Low-medium | S | approval |
| 15 | Duty rota pins matched to register pins | rota `am` (licence no.) to register `reg` | Medium: 83% of rota pins are approximate | M | fast (data) |
| 16 | Event pages `/events/[id]` | events.json | Medium SEO and sharing | M | approval (new page type) |

Data gaps that no join can fix (content and data work): hotel and venue photos; beach write-ups; venue opening hours; verified age and family rules (waterparks, boat trips, museums); per-beach sea and wind (MET Norway does give wind per point, so a per-beach wind reading is possible at the cost of more API calls; sea state needs a marine source).

## 6. Architecture review

**Current shape** [EVIDENCE]
- Next.js 15 static generation: 3,880 prerendered routes (3,274 listings, 142 place and place-around, 112 eat-drink, 70 hotels-near). Restaurants, cafés and bars (about 2,800 listing pages plus their /around pages) render on first visit and are then cached (ISR writes). The sitemap holds 4,522 URLs.
- Last local build: 92 s total, of which static generation took 69 s and webpack 4 s (from `.next/trace`, warm cache). `.next` is 1.4 GB (server 864 MB, cache 549 MB).
- Listing HTML: median 79 KB (2,569 files, 190 MB) plus 37 KB RSC each. Around pages: median **209 KB HTML**.
- All data JSON is bundled into one server chunk of 3.2 MB (`6589.js`) that every server function loads; the Ask function traces 10.8 MB.
- Client indexes: search-index 850 KB raw / **133 KB gz**; stops-index 530 KB / 97 KB gz; here-index 154 KB / 45 KB gz. Bus per-stop files: 4,817 files, 21 MB, median a few KB, max 16.5 KB.
- No database. Live calls: MET Norway (30 min cache, 8 areas), GTFS-RT (30 s edge), Anthropic (Ask).
- Vercel cost, one day sampled (29 to 30 Nov): **$1.19 billed** (about $36 a month at that pace, against the $40 target). Line items: Deployment Storage $0.37, ISR Writes $0.23, Fluid Active CPU $0.20, Build CPU $0.17, Fast Origin Transfer $0.09, ISR Reads $0.04. Traffic is small: 168 home visitors in 8 days. A full-month billing query exceeds the tool's 4 MB limit, so the monthly figure is an estimate.

**What breaks at 10x content** (40k listings, about 45k pages) [OPINION, backed by the numbers above]
1. **Per-page "around" work grows with N × pages.** Every Around block sorts all ~9.7k spots by distance (`byDistance`, then `nearestOf` per kind). At 10x that is ~97k points sorted on ~40k pages, so build time grows roughly with the square of the content. Fix: a spatial grid (for example 1 km cells) built once, or precomputed top-N neighbours per entity in the edge index (section 7).
2. **Deployment storage is already the biggest bill line** and scales with output size times retained deployments: about 270 MB of listing HTML+RSC today, plus 21 MB of bus files. At 10x this alone could exceed the $40 budget. Fix: render long-tail listings on demand (as restaurants already are), trim around pages (30 per kind is heavy), and prune old deployments.
3. **The single 3.2 MB data chunk** becomes about 30 MB, which slows cold starts for /api/ask and every ISR render. Fix: split by kind; Ask reads a compact index.
4. **ISR writes** grow with on-demand pages; each restaurant first visit is a write. Acceptable, but watch the line.
5. **Client search index**: at 133 KB gz it is fine; at 10x (1.3 MB gz) it's too heavy for a phone on roaming. Fix: shard by area or type, or prefix-shard, before 3x.
6. **Hand-written joins** (town strings, slugs in front matter, markdown links) do not scale and fail silently. Nothing tests that an update's `places:` slug or an event's `guide` exists. Fix: validate edges at build (a test that fails on dangling ids).

**Personalisation without accounts** [EVIDENCE + OPINION]: the base is the right primitive. It is used by 9 visitors so far ("Staying here" event) and is stored only on the phone. Three cheap steps would get much more out of it: (a) use `base.area` for area defaults on every page in section 5 #7; (b) store record ids and pins in Saved so the list can become a map, a day plan, an Aphrodite context ("my saved list") and a share link (`/saved?ids=...` holding public ids only); (c) an optional trip type (family, couple, no car, nightlife, culture) stored on the phone, matching the `know` areas facts and place `interests`. None of these needs an account or a server.

**Privacy** [OBSERVED in code]: location is rounded and never stored ("Use where I am", Where am I in sessionStorage for 30 min); the base and saved list stay on the phone; Ask logs the scrubbed question, the tools and the page path, never coordinates. Keep this line: if Saved ever syncs, make it opt-in and an anonymous share token, never an account by default. One watch-out: the `Ask` analytics event logs the question text (`scrub(q)`), so make sure scrub removes phone numbers, emails and hotel room numbers.

## 7. Proposed entity and edge index (the "knowledge graph" layer)

One typed file built at build time (`scripts/data/build_graph.ts` or a prebuild step), read by pages, search, Aphrodite tools and the client. No database and no new dependency.

**Entities** (one row each, about 10k today):
```ts
type EntityType = "area"|"locality"|"place"|"beach"|"stay"|"venue"|"attraction"|"pharmacy"|"market"|"clinic"|"fuel"|"carhire"|"stop"|"event"|"guide"|"update"|"fact"|"partner"|"winterItem";
interface Entity {
  id: string;            // existing ids: cy-*, bea-*, att-*, place-<slug>, guide-<slug>, ev-<id>, upd-<slug>, bus-*
  t: EntityType; n: string; href: string;
  ll?: [number, number]; pr?: "exact"|"approx"|"area"; area: DestId; district: District; town?: string;
  tags?: string[];       // family, indoor, blueflag, lifeguards, sand, unesco, cuisine:seafood, trip:nocar ...
  when?: { from: string; to: string };   // events, updates, seasonal closures
  src: { t: string; u: string; checked: string }[];  // provenance on every entity
  photo?: string;        // images.json key
}
```
**Edges** (typed, with how they were made, so pages can label them honestly):
```ts
interface Edge { a: string; b: string; rel: Rel; d?: number /* km */; how: "id"|"distance"|"town"|"district"|"link"|"rule"; conf: "verified"|"derived"|"approx" }
type Rel = "in_area"|"in_locality"|"near"|"walk"|"bus_direct"|"inside"|"covers"|"mentions"|"same_as"|"on_rota"|"hotels_near"|"starts_at"|"during";
```
- Built from existing joins: `PLACE_BEACH` (same_as), `linkedToPlace` (starts_at), `insideOf` (inside), updates `places` (mentions), guide links (mentions, both ways), events `guide` (mentions), events district or town (in_area / near, conf approx), hotels-near (hotels_near), direct buses (bus_direct), and top-N neighbours per kind (near, precomputed once with a grid).
- Size estimate: 10k entities × ~150 B ≈ 1.5 MB raw; near edges capped at 5 per kind per entity ≈ 150k edges, ≈ 3 MB raw. Split into `graph-entities.json` (server), `graph-near/<area>.json` (per area for the client) and slices for search.
- **Who reads it**: every page's related blocks become one function, `related(id, rels, n)`, so a beach, hotel, village or event page all ask the same question. Aphrodite gets one tool, `related(entity, kind)`, plus page context from `entity(id)`, replacing several hand-coded lookups and keeping her links to real pages. The search index is generated from entities, so new types appear in search automatically. Saved and base use entity ids.
- **Build checks** (Vitest): no dangling ids; every entity has a source; every `approx` edge is labelled on the page; no entity north of the line (reuse the existing check in match_phone.py).
- **Cost**: it replaces per-page O(N) scans with lookups, so it should cut build time and HTML weight rather than add to them.

[OPINION] Strongest disagreement I expect: the Aphrodite and product leads may want a vector or embedding layer for "semantic" retrieval. For our ~10k short, factual records, a typed edge index plus keyword and alias search is cheaper, explainable and fully sourced; embeddings add little until guides and long text grow by an order of magnitude. Measure first: log Ask questions where no tool returned a result (tools = "none" in the Ask event) and see whether they are retrieval failures or data gaps.

## 8. Scores (Connection and Personalisation)

Full rows with examples, what's missing and what would raise each score: `/home/claude/research/findings/scores-data.csv` (74 rows, 37 page types × 2).

Highest Connection: destinations area page 8, Aphrodite 8, place pages 7, around pages 7, winter 7, home 7. Lowest: experiences 1 (no experiences exist), quiz, saved, practical, living, partners and about pages 2, explore/events 3, distances 3.
Highest Personalisation: hotel listing 7 (the base starts there), beaches index 7, petrol 7, buses 7, Aphrodite 7. Lowest: every content page (history, know, practical, wine, quiz) 1 to 2. Weather, events, duty and eat-drink sit at 2 to 4 even though the base area is already known.

## 9. Other findings for other roles (also in log.md)
- [OBSERVED] for seo and product: `/search` has no results for "christmas market" or "snow", and "airport" returns beaches and hotels, not the airport guides.
- [OBSERVED] for content: a restaurant in Amargeti, seen from a Protaras base, shows "136 km · 183 min drive · €171–214 by taxi (estimate)". A taxi range for a cross-island trip reads oddly; cap it or say "a day trip by car".
- [EVIDENCE] for content: `content.json` EXPERIENCES is empty and MAKERS holds one sample (`silver-sample`); check whether `/experiences/*` and `/makers/*` should exist.
- [EVIDENCE] for content: climate figures are sourced from Wikipedia.
- [EVIDENCE] for growth: on-phone features have real use (Staying here 9 visitors, /saved 22 visitors, Next buses 11, Partner shown 211 times to 33 visitors, 24 Nov to 1 Dec).

## 10. Where to resume
All checks can be re-run: `python3 scripts/data/quality.py`, `python3 scripts/data/joins.py`, `STOPS=stops.json node scripts/data/render_check.js` (server on 3204), `node scripts/data/base_check.js`, `python3 scripts/data/make_map.py` then `mmdc`. Not done: a full-month Vercel billing total (the tool limit needs one-day windows), and a timing test of build cost at 10x with synthetic data.
