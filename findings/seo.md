# SEO and organic discovery audit: welovecy.com

Role: seo. Date: 1 December 2026. Server: local production build on :3206, live spot checks with the Vercel fetch tool.
Evidence files: `research/seo/crawl.js` (crawler), `research/seo/crawl.json` (6,146 pages fetched), `research/seo/analyse.py`, `research/seo/a2.py`, `research/seo/uniq.js` + `uniq.json` (boilerplate measurement). Scores: `findings/scores-seo.csv` (74 rows).

Labels: [OBSERVED] seen in the crawl or on the page, [EVIDENCE] a source or data, [OPINION] judgement. For demand, I had no keyword-volume tool. Demand evidence is what Google-style search returned on 1 Dec (dedicated pages, forum threads, news pieces written to catch the query). That shows a query is worth targeting; it does not give volumes. Search Console (Dami's) is the place to confirm volumes once impressions arrive.

---

## 1. Where we stand (the short version)

- [EVIDENCE] Google sends almost nothing yet. Vercel Web Analytics, 24 Nov to 1 Dec: 8 visitors from google.com out of about 460 (about 2%). Facebook sends about 220. Google landings: `/`, `/destinations`, `/eat-drink/nicosia/breakfast-brunch`, `/guides/where-to-stay-in-cyprus-without-a-car` and three restaurant/hotel listings. This is normal for a site a week old; it also means every structural decision now shapes what Google learns about us first.
- [EVIDENCE] Search Console (from Dami's screenshots): "Crawled, currently not indexed" (validation started), 38 noindex, about 234 "Discovered, currently not indexed". Google's John Mueller, 10 Nov 2026: "Usually this is a sign that Google's quality systems are unconvinced about your site", and "Just making the site smaller doesn't significantly raise the overall quality of the site" ([Search Engine Roundtable](https://www.seroundtable.com/google-crawled-discovered-currently-not-indexed-42507.html), opened).
- [OBSERVED] The technical base is clean: every page has a self canonical, one H1, a unique OG image (1200x630 JPEG from `/api/og`), breadcrumbs with BreadcrumbList on 5,116 of 5,121 indexable pages, proper 404s, apex to www 308, trailing slash 308, no JSON-LD parse errors, no images without alt.
- [OBSERVED] The problem is the mix. Of 4,522 sitemap URLs, 3,794 are `/listing/cy-*` register entries. Restaurant listings have a median of about 220 words in the main column, and most of that is template (register line, "Around here" list). 3,840 of 3,842 businesses have no photo, 1 has opening hours. These pages are useful on the site (around, directions, call), but as the first thing Google crawls they tell its quality systems "large directory, little that is ours". Google's spam policy names this pattern: "many pages are generated for the primary purpose of manipulating search rankings" and "stitching or combining content from different web pages without adding value" ([Google spam policies](https://developers.google.com/search/docs/advanced/guidelines/malicious-behavior), opened). We are not doing that on purpose, and our pages do add pins, nearest beach and buses, but the risk is real at this ratio.
- [OPINION] Our genuine search advantage is small, live, official data that nobody else joins up: tonight's duty pharmacy with the week ahead, the weekly fuel figure, 286 bus routes from the official GTFS with stop order and direction, 132 beaches with bathing water profiles and Blue Flag status, walking times from every licensed hotel to the sand, sourced events. The strategy below makes those the face of the site to Google and lets the 3,800 listing pages ride behind them.

---

## 2. Technical crawl findings

Crawl method: BFS from `/` following plain `<a href>` links in server HTML, plus every sitemap URL. Listing around pages and bus stop pages were sampled (40 and 25) because they are noindex by design. 6,146 pages fetched, 6,145 returned 200, 1 returned 308.

### 2.1 Sitemap and robots
- [OBSERVED] robots.txt live: allow all, disallow `/saved` and `/offline`, sitemap declared. Correct.
- [OBSERVED] Sitemap has 4,522 URLs, no noindexed page in it (good), every sitemap URL returns 200.
- [OBSERVED] **Every `lastmod` is 2026-11-18** (`DATA_REVIEWED` constant in `src/app/sitemap.ts`), including Island Updates published on 1 Dec and guides dated 1 Dec. Google uses lastmod only when it is consistently accurate; a single constant teaches it to ignore ours. Fix: per-type real dates (update `updated`, guide `dateModified`, duty and petrol pages daily, register date for listings).
- [OBSERVED] **599 indexable pages are not in the sitemap**: 548 `/listing/osm-*` petrol stations and car hire offices, 48 `/essentials/<area>/<kind>`, plus `/search`, `/credits`, `/list-your-business`. They are linked, so Google will find them anyway. Decide each: the 548 station pages are thin and 227 of them share a title with another page (e.g. 9 pages titled "K-Pet, Protaras", 9 titled "Esso, Limassol, Limassol") so they should be `noindex, follow` like pharmacies. `/search` should be noindex. Essentials area pages can go in the sitemap.
- [OBSERVED] One sitemap file is fine at this size. Splitting by type (`sitemap-core.xml`, `sitemap-listings.xml`, `sitemap-updates.xml`) would let Dami see indexing per type in Search Console's Sitemaps report. Cheap and very useful for measurement.

### 2.2 Titles, descriptions, headings
- [OBSERVED] Titles over 65 characters (truncation risk): 418 listings, 37 of 38 distance pages, all 12 weather months (79 characters), all 8 destination areas, all 8 stay areas, `/beaches` (75), `/buses` (81), `/pharmacies-on-duty/famagusta` (80). The " · We Love Cyprus" suffix costs 17 characters on every page.
- [OBSERVED] Descriptions over 165 characters: 372 listings, 49 of 103 eat-drink cuisine pages.
- [OBSERVED] Copy bug in eat-drink descriptions: "262 licensed restaurants places in Larnaca", "23 licensed clubs places in Limassol".
- [OBSERVED] Duplicate titles: 79 groups, 227 pages, almost all petrol stations (town repeated: "Esso, Limassol, Limassol").
- [OBSERVED] Restaurant descriptions mix scripts: "Burger King Metropolis Mall: outdoor restaurant in Larnaca, Οδος Ευρωπαικης Ενωσης Αρ. 5". Fine for a local, odd in an English snippet.
- [OBSERVED] Weak H1s on pages that matter: `/pharmacies-on-duty/<district>` H1 is "Pharmacies on duty" on all five (no place, no date); `/explore/events` H1 is "Explore Cyprus" while the title is "What's on in Cyprus"; `/beaches` H1 "Find your beach."; home H1 "Ask Cyprus anything." (fine for brand, but the title then has to carry the topic).
- [OBSERVED] Home title "We Love Cyprus: a guide to the Republic of Cyprus". The brand name is contested: lovecyprus.com.cy uses the tagline "We Love Cyprus and you will Love it too" and is active (posts 24 Nov 2026, [feed](https://www.lovecyprus.com.cy/feed/), opened), and a "LoveCyprus" app exists ([App Store](https://apps.apple.com/at/app/lovecyprus/id1524746372), seen in results). A search for "We Love Cyprus" welovecy returned neither our site nor the group. Brand searches from the 300k group are our first organic signal, so `Organization.sameAs` should include the Facebook group, page, Instagram and the site name should be consistent ("We Love Cyprus" plus `alternateName: "WeLoveCy"`).

### 2.3 Canonicals, language, hreflang
- [OBSERVED] All 6,146 pages have a canonical equal to their own URL (home resolves to `https://www.welovecy.com` without slash, harmless).
- [OBSERVED] `lang="en-GB"` everywhere, no hreflang. Correct for an English-only site today.

### 2.4 Internal linking depth and orphans
- [OBSERVED] Click depth from home (plain links only) for indexable pages: depth 1: 53, 2: 471, 3: 1,873, 4: 1,917, 5: 212, 6: 33, 7: 5, 8: 1, unreachable: 555.
- [OBSERVED] **555 sitemap pages are unreachable by plain links from the home page**: 517 restaurants/snack bars/tavernas (mostly venues without a precise pin, so they never appear in "Around here" or area lists) and 38 attractions (dive centres such as `/listing/att-dive-taba`, water sports, `/listing/att-latchi-watersports`). They exist only in the sitemap, which tells Google we do not value them either.
- [OBSERVED] Inlinks: restaurant/hotel listings median 1 (457 have zero from crawled pages), attractions median 2, guides median 3, distance pages median 1, beaches median 91, places median 10, eat-drink median 16. Our best-written pages (guides, 92% unique text) get the fewest links; our thinnest pages (beaches excepted) get linked from every around block.
- [OBSERVED] One internal link to a redirect: `/winter` links `/listing/att-leventis-museum`, which 308s to `/places/laiki-geitonia`.

### 2.5 noindex rules (quietPoi)
- [OBSERVED] noindex, follow: pharmacies (660), supermarkets (176), private clinics (78), public health (41), about 30 `p`-id shops, every `/listing/*/around` and `/places/*/around`, bus stops, partner pages (also nofollow), samples in experiences/makers, saved, offline. This is a sound policy [OPINION] and explains the 38 noindex in Search Console so far.
- [OBSERVED] Gaps: petrol/car hire listings (548) and `/search` are indexable.

### 2.6 Structured data
- [OBSERVED] Types on indexable pages: Organization and WebSite (every page), BreadcrumbList (5,116), Restaurant 2,080, CafeOrCoffeeShop 744, TouristAttraction 751, LodgingBusiness 421, Hotel 349, BarOrPub 248, ItemList 177, Beach 132, FAQPage 50, Article 36, NewsArticle 4. Required fields (name, address) are present on local business types; Hotel has starRating; places have geo and image.
- [OBSERVED] **No Event markup anywhere**, although we hold 48 sourced events, a Christmas markets page and ICS export. Event rich results are one of the few rich results a new site can win, and Visit Cyprus's own events calendar ([visitcyprus.com/events/month](https://www.visitcyprus.com/events/month), opened) lists 35 December events. Events currently have no own URL (only `/api/ics/[id]`), so there is nothing for Event markup to sit on.
- [EVIDENCE] FAQPage: since August 2023 Google shows FAQ rich results only for well-known government and health sites, so the 50 FAQPage blocks on distance pages will not produce rich results. Harmless; do not invest further. (Google Search Central announcement, widely reported; I did not open the original post in this session, so treat as [EVIDENCE, not re-verified].)
- [OBSERVED] Article and NewsArticle use an Organization as author. Fine for News eligibility, but a named editor with an author page strengthens trust signals for travel advice.
- [OBSERVED] Pharmacy duty pages carry only BreadcrumbList. Each duty pharmacy could be a `Pharmacy` item in an ItemList with the address; low effort.

### 2.7 Open Graph and images
- [OBSERVED] OG image on every indexable page, served by `/api/og` (JPEG 1200x630, verified locally). Good for Facebook.
- [OBSERVED] `max-image-preview:large` is set only on `/updates/[slug]`. [EVIDENCE] Discover shows large cards only when the page has an image at least 1200 px wide and `max-image-preview:large` is enabled ([Search Engine Journal on Google's Discover guidance](https://www.searchenginejournal.com/google-discover-large-images-2/), opened). Set it site-wide in `layout.tsx` metadata; it costs nothing.
- [OBSERVED] Island Updates usually have no photo, so the Discover image is the generated card. Discover favours real, compelling photos. Our own photography (planned) should go to updates first.
- [OPINION] Image search is an untapped channel for beaches and places, but Commons photos are temporary and shared with every other site. Own photos with descriptive file names and `ImageObject` credit would be ours alone.

### 2.8 Speed signals (SEO view only; performance role owns this)
- [OBSERVED] Server HTML median 80 KB for listings, max 566 KB (`/buses`, 6,961 words in one page). Local render median 340 ms for listings (on demand), 30 to 60 ms for static hubs. Live listing fetched with `x-vercel-cache: MISS`, `cache-control: max-age=0`: 3,274 listings are prerendered and the rest render on first request.

### 2.9 Redirects, 404, feeds
- [OBSERVED] `/home`, `/index`, `/index.html`, `/where-to-stay` 308 correctly. Unknown paths return a real 404 with links home and to search.
- [OBSERVED] `/feed.xml` (guides) and `/updates/feed.xml` are valid RSS 2.0 with atom self links. The guides feed is advertised in the head of every page; the updates feed only on `/updates`, not on the update items themselves. Add it to item heads (helps feed readers and Google News discovery). Minor.

### 2.10 URL structure
- [OBSERVED] Listings use ids (`/listing/cy-02041`, `/listing/bea-00973`), places use slugs (`/places/nissi`). Beaches appear in two systems (`/places/nissi` and `/listing/bea-*`). Ids are stable, which is good, but a slug carries a small relevance signal and is far more shareable in the group ("/beaches/armyropigado" vs "/listing/bea-00973"). [OPINION] Worth doing for beaches (128) and attractions (124) only, with 308s from the old ids. Not for the 3,800 register entries.

---

## 3. Thin and duplicate content risk by page type

Measured on 40 random pages per type: share of 5-word sequences that appear on fewer than 30% of pages of the same type (higher = more page-specific). Note the "unique" part of listings is mostly the auto-generated "Around here" names, not prose.

| Page type | Pages | Median main words | Page-specific share | Verdict |
|---|---|---|---|---|
| Restaurant/bar listing | 3,224 | 219 | 0.62 | Thin. Register line + nearby list. Remove from sitemap unless enriched |
| Hotel listing | 571 | 269 | 0.56 | Thin but has a unique fact (walk to nearest beach). Keep indexed |
| Beach listing | 128 | 276 | 0.49 | Useful data, no description. Strengthen |
| Pharmacy listing | 660 | 177 | 0.59 | noindex (correct) |
| Petrol/car hire listing | 548 | 173 | 0.62 | Indexable by accident. noindex |
| Distance route | 38 | 108 | 0.45 | Thinnest indexed type. Merge into airport transfer pages |
| Hotels near beach | 69 | 509 | 0.61 | OK for beaches with many hotels; thin for small ones (Plaka: 11 hotels, 1 a short walk) |
| Eat-drink area/cuisine | 103 | 424 | 0.76 | Good level. Fix descriptions |
| Place page | 71 | 301 | 0.68 | Good base, needs answers to common questions |
| Guide | 36 | 500 | 0.92 | Our best content. Under-linked |
| Weather month | 12 | 330 | 0.62 | Short for a competitive query |
| Essentials area/kind | 48 | 191 | 0.82 | Fine as lists; small ones (Akamas health: 80 words) thin |

[OBSERVED] Data spotted while reading pages (logged for data role): `/listing/cy-00651` "Around here" shows "Airport" labelled as a Beach and lists Faros Beach twice.

---

## 4. Demand: 34 query clusters

Columns: cluster (example queries), intent and moment in the trip, who ranks now (seen in results on 1 Dec; links I opened marked "opened"), our position (have / could build), unique data we hold.

| # | Cluster | Intent / moment | Who ranks now | Our position | Our unique data |
|---|---|---|---|---|---|
| 1 | bus from Larnaca airport to Ayia Napa / Protaras | Transactional, before arrival | omio, kiwitaxi, nomadicboys, cyprusbybus, kapnos shuttle ([results](https://omio.com/buses/larnaca-airport-lca/ayia-napa), [nomadicboys](https://nomadicboys.com/how-to-get-from-larnaca-airport-to-ayia-napa/)) | Could build: airport A-to-B pages | GTFS routes, airport list (18), taxi range, partner transfer |
| 2 | Paphos airport to Limassol / Coral Bay bus or taxi | Same | rome2rio, welcomepickups, atobtransfer, Cyprus Mail airport guide ([Cyprus Mail PFO guide](https://cyprus-mail.com/2026/09/03/paphos-airport-pfo-the-complete-guide-for-arrivals-transfers-and-parking)) | Have thin `/distances/*`; rebuild | Same |
| 3 | Larnaca to Limassol distance / taxi price | Planning | kiwitaxi, rome2rio, transfer sellers ([kiwitaxi](https://kiwitaxi.com/en/guide/limassol/larnaca-to-limassol)) | Have thin distances pages | Road distance, drive time, taxi range |
| 4 | bus <number> timetable (e.g. "64 Troodos", "101 Ayia Napa") | In-trip, on the street | thetimey.com per-route pages ([route 64, opened](https://thetimey.com/cyprus/limassol/emel/timetables/64-bus-lemesos-saittas-moniatis-troodos-botanic-garden): 49 stops, no times shown), moovit, official PDF | **Could build, strongest fit** | 286 routes, stop order, direction, next times, live delays |
| 5 | Cyprus without a car / where to stay without a car | Pre-booking | Cyprus Mail ([opened](https://cyprus-mail.com/cyprus-without-a-car): about 1,000 words, no route numbers or fares), Lonely Planet, Rough Guides | Have guide (already got a Google visit) | Bus routes per area, walk times |
| 6 | duty pharmacy <district> tonight / on-call pharmacy Paphos | Urgent, evening, in-trip and residents | farmakeia.com.cy ([opened](https://farmakeia.com.cy/en/farmakeia-paphos): date in title, EL/EN/RU), cyprus-mail.com/pharmacies, cyprusinsider | **Have, strong** | Official rota, week ahead, distance sort |
| 7 | εφημερεύοντα φαρμακεία Λεμεσός / Πάφος (Greek) | Residents | Greek-language results skew to Greece (vrisko.gr); Cyprus sites (farmakeia.com.cy) offer Greek | Could build Greek versions of 6 pages | Same rota |
| 8 | дежурные аптеки Лимассол (Russian) | Russian-speaking residents | vkcyprus.com, index.cy/ru, dom.com.cy ([results](https://vkcyprus.com/society/80686-zdorovesberegayushhij-servis/)) | Could build Russian versions | Same rota |
| 9 | petrol prices Cyprus this week / cheapest petrol | Residents and drivers, weekly | News articles each week (Cyprus Mail, Politis, Sigmalive), fuel-prices.eu ([results](https://www.fuel-prices.eu/fossil-fuels-price-chart/Cyprus/)) | **Have** `/petrol` (always-current URL beats weekly news) | Weekly observatory figures, nearest stations |
| 10 | best beaches Cyprus for kids / shallow water | Pre-booking, families | Lonely Planet ([opened](https://www.lonelyplanet.com/articles/best-beaches-in-cyprus): 8 beaches, Nov 2021, no Blue Flag), hotels.com, TUI, familytraveller | Could build filter page | 132 beaches, facilities, lifeguards, Blue Flag |
| 11 | Blue Flag beaches Cyprus 2026 (list) | Planning, May to Sept spike | Sigmalive, Politis "full guide to all 46", Cyprus Mail ([Politis](https://en.politis.com.cy/in-depth/1019953/blue-flag-beaches-in-cyprus-2026-the-full-guide-to-all-46-award-winning-shores)) | Could build `/beaches/blue-flag` | Blue Flag flag per beach with map |
| 12 | is <beach> good for kids / <beach> facilities parking | In-trip | Tripadvisor, blogs | Have beach listings, lacking the answer in copy | Facilities, lifeguards, sand type |
| 13 | hotels near <beach> (Fig Tree Bay, Nissi) | Pre-booking | Booking, Hotels.com, Expedia, Kayak ([results](https://www.booking.com/landmark/cy/fig-tree-bay.html?aid=397594)) | Have `/hotels-near/*`; hard to outrank OTAs | Walk minutes for every licensed hotel |
| 14 | Ayia Napa or Protaras for families / Paphos or Limassol | Pre-booking decision | TUI, Thomas Cook, Jet2, Cyprus Mail "family-friendly coastal gem" ([Thomas Cook](https://www.thomascook.com/blog/destination-guides/which-cyprus-holiday-resort-is-right-for-you)) | Could build compare page | Beach counts, Blue Flag, bus links, venues per area |
| 15 | where to stay in Cyprus first time | Pre-booking | Cyprus Mail ([where to stay](https://cyprus-mail.com/2026/07/11/where-to-stay-in-cyprus-best-areas-for-first-time-visitors)), misstourist, travellingking | Have `/stay` (list-led) | Areas knowledge, walk to sea |
| 16 | what's open Christmas Day Cyprus / supermarkets open | Seasonal, in-trip | Sigmalive holiday hours, Cyprus Mail "what to do this Christmas day", Fodor's ([Sigmalive](https://en.sigmalive.com/holiday-operating-hours-for-shops-supermarkets-and-malls/)) | Have guide `/guides/christmas-new-year-and-epiphany-in-cyprus` | Holiday closures, duty pharmacies on the day |
| 17 | Christmas markets Cyprus 2026 dates | Seasonal | Cyprus Mail ([opened](https://cyprus-mail.com/christmas-markets-and-christmas-villages-in-cyprus-2026-dates-locations-and-what-to-expect): hours all "Check programme", no maps, no Event schema), visitcyprus Christmas villages, cyprus-faq | **Have** `/christmas-markets` with dates and places | Sourced events with pins, ICS |
| 18 | what's on in Cyprus this weekend | Weekly, residents | Cyprus Mail weekly "what's on this weekend" series, Politis, Eventbrite, visitcyprus calendar ([Cyprus Mail](https://cyprus-mail.com/2026/11/12/whats-on-this-weekend-157)) | Have `/explore/events`, no per-event URL | 48 sourced events |
| 19 | Cyprus in January / December weather, is it worth it | Pre-booking | TUI, Kuoni, weather-and-climate, Cyprus Mail "Cyprus in December" ([Cyprus Mail](https://cyprus-mail.com/cyprus-in-december-weather-christmas-whats-open-and-is-it-worth-it)) | Have `/weather/<month>`, short | Climate, sea temperature, events by month |
| 20 | Cyprus sea temperature by month / can you swim in December | Pre-booking | seatemperature.info, dom.com.cy ([dom](https://dom.com.cy/en/live/blogs/water-temperature-in-cyprus-by-month/)) | Have inside weather pages | climate.json |
| 21 | Troodos snow / ski open today / road conditions | Live, winter weekends | Sigmalive, Politis, skiresort.info ([Sigmalive](https://en.sigmalive.com/troodos-ski-pistes-which-runs-are-open-and-road-conditions/)) | Have Island Update (snow) | Updates + official warnings |
| 22 | things to do in Cyprus when it rains | In-trip, winter | dom.com.cy ([opened](https://dom.com.cy/en/live/blogs/what-to-do-in-cyprus-when-it-rains/): 9 places, 4 in the north), guidetopaphos | Could build from `indoor.ts` per area | Indoor categories with pins |
| 23 | can you drink tap water in Cyprus | Pre-trip | dom.com.cy, tapwaterdata, index.cy ([dom](https://dom.com.cy/en/live/blog/can-you-drink-tap-water-in-cyprus)) | Inside `/know-before-you-go`, not its own answer | Sourced fact |
| 24 | Avakas Gorge open / closed, how long | In-trip | Cyprus Mail closure news, komoot, hikingproject ([Cyprus Mail](https://cyprus-mail.com/2026/03/30/avakas-gorge-trail-closed-due-to-bad-weather-conditions)) | Have place pages with `notice` banner | Closure notices, trail length and grade |
| 25 | Cyprus nature trails list / difficulty | Planning | moa.gov.cy Department of Forests, visitcyprus, Cyprus Mail hiking guide ([Forests](https://www.moa.gov.cy/moa/fd/fd.nsf/fd56_en/fd56_en)) | Could build trail pages (attractions kind nature) | len, grade 1 to 3, start place |
| 26 | Kourion opening hours / ticket price | In-trip | visitcyprus museum pages, ticket resellers ([results](https://www.visitcyprus.com/discover-cyprus/culture/museums-galleries/local-archaeological-kourion-museum-episkopi/)) | Have attractions, hours partial | Sources per attraction |
| 27 | Cyprus public holidays 2027 / what closes | Planning, residents | officeholidays, qppstudio, timeanddate ([officeholidays](https://www.officeholidays.com/countries/cyprus/2027)) | Could build (knowledge facts) | What closes, duty pharmacies on holidays |
| 28 | supermarkets open Sunday Cyprus <town> | In-trip | paphoslife directory, Cyprus Mail news, visitcyprus hours ([visitcyprus hours](https://www.visitcyprus.com/?p=269043)) | Have essentials (noindexed listings) | Supermarket pins, shop-hours facts |
| 29 | Larnaca salt lake flamingos when | Seasonal | dom.com.cy, cyprus-faq, larnakaregion ([larnakaregion](https://www.larnakaregion.com/flamingos-salt-lake)) | Have place/attraction | Season note, bus to the lake |
| 30 | Cyprus wine villages / wineries open to visitors | Planning | visitcyprus wine route PDFs, Decanter, dom.com.cy ([visitcyprus PDF](https://www.visitcyprus.com/files/wine_routes/Cyprus_Wine_Routes_4600414_EN.pdf)) | Have `/wine` | Wineries with pins |
| 31 | <area> restaurants by cuisine / best seafood Paphos | Planning and in-trip | Tripadvisor, Culture Trip, OpenTable ([Tripadvisor](https://www.tripadvisor.com/Restaurants-g190384-Paphos_Paphos_District.html)) | Have eat-drink area/cuisine | Licensed register, cuisine, walk time |
| 32 | Larnaca airport arrivals / parking / transfers guide | Pre-arrival | Cyprus Mail LCA "complete guide" (Sept 2026), Holiday Extras, Jet2 FAQ ([Cyprus Mail LCA](https://cyprus-mail.com/2026/09/04/larnaca-airport-lca-the-complete-guide-for-arrivals-transfers-and-parking)) | Could build two airport hubs | Airport buses with live times, taxi ranges |
| 33 | exchange driving licence Cyprus / expat admin | Residents | mondaq, expat.com forums, index.cy, angloinfo ([mondaq](https://www.mondaq.com/cyprus/general-immigration/1805530/driving-licence-conversion-in-cyprus-2026-guide)) | Have one `/living-in-cyprus` page | Living facts with official sources |
| 34 | Ayia Napa in December, what's open | Winter visitors | loveayianapa, Marina Ayia Napa, weather sites ([loveayianapa](https://www.loveayianapa.com/winter-in-ayia-napa.html)) | Have `/winter`, not area-specific | Events, closures, updates by area |

Other-language markets (evidence of who serves them):
- Russian: cyprus-faq.com (EN/RU guide site, ranks for flamingos, Kourion, Christmas villages, Troodos buses), dom.com.cy (real estate blog with EN/RU, ranks for rain, tap water, sea temperature), vkcyprus, index.cy/ru. [OPINION] Russian is the biggest non-English opportunity for resident-utility pages (pharmacies, fuel, buses) because a large Russian-speaking community lives in Limassol and these sites are blogs, not live data.
- Greek: farmakeia.com.cy covers Greek; Greek queries otherwise surface Greece sites. Residents searching in Greek for pharmacies and fuel are a daily-return audience.
- Hebrew: lametayel.co.il has user tips on Fig Tree Bay, Protaras aquarium, Ayia Napa family holidays ([example](https://www.lametayel.co.il/tips/20w9rn)). Israeli visitors concentrate on the east coast, which is also Dami's home turf.
- Polish and Swedish: beachatlas.com (pl/sv), travelplanet.pl, hurbra.se answer "Protaras or Ayia Napa" ([hurbra.se](https://hurbra.se/tui-cypern/)). German: urlaubsguru, holidayextras. Analytics show SE 10, PL 3, IL 3 visitors in week one (all via Facebook).
- [OPINION] Do not machine-translate 4,500 pages. Start with Greek and Russian for the 6 duty pharmacy pages, `/petrol` and the two airport hubs (about 10 URLs, with hreflang), measure, then consider Hebrew/Polish/Swedish versions of the 8 destination pages.

---

## 5. Competitor review

| Competitor | What they rank for | Structure | Where we can beat them |
|---|---|---|---|
| **Visit Cyprus** (Deputy Ministry of Tourism) | Official facts: museums, trails, Christmas villages, events calendar, hours | Big WordPress site, 6 languages, events calendar with month view and ICS ([opened](https://www.visitcyprus.com/events/month)), many PDFs | They publish, we join up. Our events link to their source and add where, how to get there and what is near. Their info in PDFs (wine routes, trails, annual events) is poor for search; ours can be HTML with schema. Never compete on authority for the same fact; cite them. |
| **Cyprus Mail "Discover Cyprus" guides** | The most aggressive SEO player in 2026: airport complete guides, without a car, where to stay, Christmas markets, what's on this weekend, best beaches, Cyprus in December | Evergreen articles with "Last updated" stamps, H2 per area, FAQ blocks, 1,000 to 2,000 words, few internal links ([without a car](https://cyprus-mail.com/cyprus-without-a-car), opened: "No hub structure", no route numbers or fares) | They have authority and freshness, but generic facts. Every page of theirs I opened lacks live data: no times, no maps, no route numbers, hours "Check programme". Our pages win where the answer is a live list (pharmacy tonight, next bus, fuel this week, markets open today). |
| **Love Cyprus** (lovecyprus.com.cy) | Lifestyle blog posts, low frequency (every 1 to 3 weeks) | WordPress blog, 4 categories ([feed](https://www.lovecyprus.com.cy/feed/), opened) | Weak on SEO; the risk is brand confusion, not rankings. |
| **Cyprus Island** (cyprusisland.net) | Appeared once in results for "things to do" (an old Drupal node) | Old directory site | [OPINION] Not a current threat; low evidence. |
| **Tripadvisor** | Venue names, "best restaurants in X", forums | Reviews, rankings, forum threads | Unbeatable on venue names and reviews. Do not chase restaurant-name queries; our register pages should not try. |
| **Lonely Planet** | "best beaches in Cyprus", "things to do in Cyprus" | Editorial listicles; beaches article dated Nov 2021, 8 beaches, no Blue Flag ([opened](https://www.lonelyplanet.com/articles/best-beaches-in-cyprus)) | Freshness and completeness: "every Blue Flag beach this year", "shallow beaches for under-fives" with facilities from official data. |
| **dom.com.cy (DOM LiVE)** | Many evergreen how-tos in EN/RU (rain, tap water, flamingos, sea temperature, wineries, pharmacies) | Real-estate blog, about 1,000 words per post, "last updated" dates ([opened](https://dom.com.cy/en/live/blogs/what-to-do-in-cyprus-when-it-rains/): 9 places, 4 in the north) | Their content is generic and partly about the north. We can answer the same questions with mapped, area-specific lists. |
| **thetimey.com / farmakeia.com.cy** (utility clones) | Bus route timetables; duty pharmacies by date | Programmatic per-route and per-district pages ([thetimey route 64](https://thetimey.com/cyprus/limassol/emel/timetables/64-bus-lemesos-saittas-moniatis-troodos-botanic-garden), opened: no departure times captured; [farmakeia](https://farmakeia.com.cy/en/farmakeia-paphos), opened: date in title, three languages) | These are our true search competitors for the utility queries. We have better data (official GTFS with live delays, rota plus week ahead plus distance) but they have the URL shape Google wants (one page per route or district per day). Copy the shape, not the content. |

---

## 6. 90-day organic growth plan

Principle [OPINION]: make Google's first impression our strongest pages (live official data and guides), stop asking it to index thousands of thin register pages, and build only programmatic page types where demand is proven above AND we hold data nobody else joins up.

### Days 1 to 14: technical fixes (fast lane, no visual change)
1. **Sitemap truth**: real `lastmod` per page type; split into core, places/beaches, listings, updates sitemaps; add `/essentials/<area>/<kind>`.
2. **noindex, follow** for `/listing/osm-*` (548 petrol and car hire) and `/search`. Fix doubled town in their titles anyway.
3. **Restaurant sitemap tiering**: keep all listing pages live and linked, but list in the sitemap only venues with at least two of: precise pin, cuisine, website, photo, hours (estimate about 800 to 1,500 of 3,224 qualify; precise pin and cuisine together cover roughly 787). Mark the rest `noindex, follow` until enriched. Hotels stay indexed (unique walk-to-beach fact). This is a judgement call that goes through the panel, see section 7.
4. **Titles and H1s**: drop the brand suffix length (" · We Love Cyprus" to "| WeLoveCy" or none on long titles), cap at 60; duty pharmacy H1 and title with district and date; events H1 "What's on in Cyprus"; fix "restaurants places" descriptions; shorten weather, stay, destination titles.
5. `max-image-preview:large` site-wide in `layout.tsx`.
6. Fix the internal link to the redirect on `/winter`; link the 38 orphan attractions (dive centres, water sports) from their place and area pages.
7. Advertise `/updates/feed.xml` in the head of update items; add `Instagram` and the group to `Organization.sameAs` and an `alternateName`.

### Days 15 to 45: strengthen what can rank
1. **Airport transfer hubs** (2 pages plus about 20 A-to-B pages replacing the 38 thin `/distances/*` with 308s): drive time, taxi range (estimate), direct bus with route number and next departures, partner slot. Clusters 1 to 3 and 32.
2. **Duty pharmacy pages** as the flagship utility: dated title/H1, ItemList of Pharmacy, Greek and Russian versions with hreflang (6 pages x 2). Clusters 6 to 8.
3. **Beaches**: two-sentence description per beach (content role), visible "good for kids?" answer from facilities and lifeguards, water quality line, and crawlable filter pages `/beaches/blue-flag`, `/beaches/for-families`, `/beaches/<area>` (only where 5+ beaches). Slug URLs with 308 from `/listing/bea-*`. Clusters 10 to 12.
4. **Events**: one URL per event (`/events/<id>`) with Event JSON-LD (name, startDate, endDate, location with address and geo, organizer, offers where free or priced, eventStatus), linked from the place and area pages; a dated `/events/this-weekend`. Clusters 17, 18. Eligible for Event rich results.
5. **Guides get links**: every place, area and listing page links its matching guide in body copy; named editor byline and an author page; About page tells the community and sourcing story (E-E-A-T).

### Days 45 to 90: new programmatic types justified by demand and unique data
1. **Bus route pages** `/buses/route/<operator>-<number>` (286): stops in order with links to the top stops, first and last bus each way, frequency by time of day, map line, "places this bus serves" (beaches, sights), live delay note. Index only routes serving a tourist place or airport (estimate 60 to 100); noindex the rest. Clusters 1, 4, 5. This is the single biggest SEO opportunity: thetimey proves the demand shape, and we have better data.
2. **Trail pages** for `nature` attractions with length, grade (Department of Forests scale), start village, closure notice, nearest bus. Clusters 24, 25.
3. **Rainy day by area** from `indoor.ts` (8 pages). Cluster 22.
4. **Area compare page** ("Ayia Napa or Protaras", "Paphos or Limassol"): side-by-side from our counts (beaches, Blue Flag, buses to the airport, venues within walk). Cluster 14. Passes the panel only if the comparison is factual and short.
5. Do **not** build: per-venue "what's around" indexable pages, AI answer pages from Aphrodite chats, translated listing pages, "near me" pages per street. All would increase thin-page ratio (scaled content risk).

### Internal linking model
- Hub and spoke: home → 8 areas → places, beaches, stay, eat-drink, essentials, buses for that area. Every listing breadcrumb ends in its locality, not only the area.
- Utility first on spokes: every place and beach page links the duty pharmacy page for its district, the airport hub, the bus routes that stop there, and the matching guide.
- Cap any indexable page at 3 clicks from home; no indexable page should be sitemap-only.

### Island Updates: Google News and Discover
- Google News inclusion is automatic for eligible sites (no application). What helps: a clear publisher About page, named authors, dates in body and schema, original reporting (our official-source summaries qualify), a dedicated news section with its own feed, consistent cadence.
- Discover: 1200 px real photos, `max-image-preview:large` (done on updates, extend site-wide), headlines the item delivers on (Discover policies ban "preview content that misleads users", [Google support](https://support.google.com/websearch/answer/9982767), opened). Weather warnings and Troodos snow are exactly what Discover surfaces to users in Cyprus.
- Keep ended updates live with their "ended" note (they already are) and list them in an archive page so their links keep earning.

### Image SEO
- Own photography to beaches and places first, with descriptive file names (`fig-tree-bay-protaras-morning.webp`), alt text that states the place, and `ImageObject` with `creditText` and `copyrightNotice`. Commons photos carry no ranking advantage because every competitor can use them.

### How to measure (what Dami checks in Search Console)
- **Pages report** weekly: indexed count per sitemap (after the split), and the trend of "Crawled, currently not indexed" and "Discovered, currently not indexed". Target: core sitemap above 90% indexed by day 45; listings sitemap trend up, not down.
- **Performance report**, filter by page: impressions and clicks for `/pharmacies-on-duty/`, `/petrol`, `/buses`, `/christmas-markets`, `/guides/`. Target by day 90: 300 Google clicks a week (from 8 visitors in week one), with utility pages over half.
- **Queries**: track the 34 clusters as regex filters (e.g. `pharmac`, `bus|airport`, `petrol|fuel`, `beach`). New query wording from impressions feeds new pages.
- **Enhancements**: Breadcrumbs valid, Events (once built) valid items, Merchant/Review none.
- **Vercel Analytics**: referrer google.com share of visitors (2% now), and pages per visitor for Google arrivals versus Facebook arrivals.
- **Discover** report appears only once we get Discover impressions; its appearance is itself a milestone.

---

## 7. Panel view on the one contested call (noindexing thin restaurant listings)

- Maya (who, which day): a visitor searching a restaurant name wants reviews and a menu; our page has neither, so they bounce. Our listing helps someone already on the site.
- Dev (what only we can answer): the register line and walk time are ours, but that is not enough to rank a venue name. Our bus, pharmacy and beach data is where only we can answer.
- Lena (first three seconds): a Google visitor landing on a page with a name, a Greek address and "hours not confirmed" feels like a directory, not a premium guide.
- Sam (next thousand people): Google's first impression decides crawl and indexing for the whole site. Better to have 1,500 strong pages indexed than 4,500 pages half ignored.
- Strongest disagreement: Mueller says shrinking does not raise quality much, so noindexing alone fixes nothing (Dev, with evidence). Sam's reply: it is not about shrinking, it is about which pages we point Google at first while we build the strong ones.
- Call: do both. Tier the sitemap and noindex the thinnest restaurant listings now (reversible, fast lane technically but goes to Dami because it changes what is public in search), and put the real effort into the utility and programmatic pages above. Measure: indexed share of the core sitemap and Google clicks per week by page type at day 30, 60, 90.

---

## 8. Things I could not verify
- Search volumes (no keyword tool); Search Console data (Dami's account).
- Live rendering by Googlebot of client-side lists (my crawler reads server HTML only, so links that appear only after JavaScript or interaction are counted as missing; Google may find some of them).
- Google's FAQ rich result restriction is from memory of the 2023 announcement, not re-opened today.
