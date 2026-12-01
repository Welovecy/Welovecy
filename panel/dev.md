# Dev: AI product engineer

**Lens:** "What can only we answer?" I judge every idea by whether it rests on data we uniquely hold and can keep true, whether a tiny team can maintain it, what it costs on Vercel (under $40 a month) and Haiku, and whether Aphrodite can reach it as a verified fact rather than a guess.

Read for this: all ten findings files in full, log.md, inventory.md, score_matrix.json. Spot checks in code: `src/lib/geo.ts`, `src/lib/direct.ts`, `src/lib/views.ts`, `src/app/api/ask/route.ts`. Architecture sketch: `/home/claude/research/panel/dev-architecture.mmd` and `.png`.

Labels: [EVIDENCE] from data, code or a source opened; [OPINION] my judgement.

---

## 1. What the findings get most right and most wrong

### Most right
- **Data: "The data is wider than the pages that use it."** 93% of pinned stays have a stop within 400 m, 92 of 132 beaches have a pinned place to eat within 500 m, yet none of it shows where the decision happens. This is the single most important engineering finding because it says the next gains are joins, not new data. Data's proposal of "one typed file built at build time, read by pages, search, Aphrodite tools and the client" is the right backbone, and Aphrodite independently arrived at the same shape ("One index, two readers").
- **Product: "The intelligence is real but mostly deterministic code."** Real organic Ask use was roughly 70 to 80 questions in a week; Where am I, Direct buses and the base are what actually work. Investment should go into deterministic tools that pages and Aphrodite both call.
- **Benchmarks: "'An AI that answers questions about places' is no longer a differentiator."** Google Ask Maps reached 30+ European countries on 16 Nov 2026. Our moat is the list Google cannot do well: duty rota, stop direction, licensed status, official water class, official fuel figure, closures, the community.
- **Aphrodite: "Cost is not the constraint; abuse is."** About $0.002 input per answer on Haiku 5.5 with caching. Spend decisions should be about rate limits and evaluation, not token counts.

### Most wrong
- **Design: "One map component everywhere a place has a pin: MapLibre map on place, beach, destination, stay, eat, essentials, duty pharmacies, wine."** MapLibre is a 1.03 MB raw, about 270 KB gzipped chunk (performance, section 3), loaded today on one page type. Putting it on every page with a pin, for a 92% phone, 68% iOS audience, adds the heaviest script on the site to the most-visited templates and makes us depend on a free third-party tile host with no SLA. The same goal is met with a static map image generated at build or by our `/api/og` style route from our own coastline and roads extract (`coast.yml` already produces it), with the live map only after a tap. Design named this middle path itself; I'd make it the rule, not the compromise.
- **Journeys: "a Facebook visitor sees about 1.1 pages and leaves."** Growth showed the referrer only tags the landing hit; counted by the Facebook in-app browser it is about 2.4 pages per visitor-day. Neither is good, but decisions built on 1.1 overstate the problem. Fix measurement (Arrive event) before targeting a number.

---

## 2. Challenges to specific recommendations (with reasons)

1. **Aphrodite: a `plan(ids|area, days)` tool returning "ordered stops with travel times".** Itineraries are where the model fills gaps (her own battery: "day 3 is model-invented", P13-50). A day plan should be deterministic code (order saved places by drive time from the base, add bus legs from `direct.ts`), shown as our list. Aphrodite can call it; she must not author it.
2. **Benchmarks #45: "Aphrodite answers that use tools get a share link to a clean, static answer page."** Model-written text published at a stable URL with our brand becomes the thing people screenshot when it's wrong, and if indexable it is exactly the scaled AI content SEO warns about ("Do not build: AI answer pages from Aphrodite chats"). Share the deep link to the question (`?ask=` prefilled) and the cards, which are our records, not the prose.
3. **Benchmarks #38 and growth: "The community says" in Aphrodite built from group posts (Nextdoor Faves pattern).** Member consent, Meta's terms and moderation make this an XL legal and operations project for a team of one plus Claude. Opinions are not facts with sources. The cheap, safe version is content's: a monthly group question, read by a person, published as "recommended by the community" with a count, stored as a fact with a source and a date.
4. **Product #2 and journeys: "Calm water today ... rank beaches by shelter from today's wind."** I support it (it's in my top 5) but the wording must change. We have wind per area (8 points), not sea state per beach, and nothing in our data says which way a beach faces. Promising "calm" invites a drowning headline. It must be "sheltered from today's wind (estimate)", never "safe", always next to lifeguard status and any official sea warning. Orientation is derivable: OSM coastlines are drawn with "land on the left side and water on the right side of the way" ([OSM wiki](https://wiki.openstreetmap.org/Tag:natural=coastline), opened), so a seaward normal per beach pin is a build-time calculation on the coastline we already extract. Wave data is a separate decision: Open-Meteo Marine has wave height and direction but states "accuracy at coastal areas is limited" and the free tier is for non-commercial use ([docs](https://open-meteo.com/en/docs/marine-weather-api), opened); with advertising partners we are commercial, so that is a money decision for Dami, not v1.
5. **SEO: "Bus route pages /buses/route/<operator>-<number> (286) ... the single biggest SEO opportunity."** Right data, wrong framing. Pame now does real-time and journey planning (product, S9), and thetimey already owns the URL shape. Generate them because they're nearly free from GTFS and useful for "which side, where to get off, last bus", but index only the 60 to 100 routes that serve an airport, beach or sight, and judge by Search Console clicks at day 60, not by page count.
6. **SEO: Greek and Russian duty pharmacy and petrol pages.** Supportive only if they are templates over the same data with a fixed string table, built in the same render. No translated prose: we cannot keep it true.
7. **Growth: "Weekly digest (email ...)" via Make.com/Klaviyo.** It brings personal data, consent, an unsubscribe flow and another paid tool for a site with ~400 visitor-days a week, most from one group. The group's announcement chat is the digest. Revisit after a month of Arrive data.
8. **Journeys: "offer 'Staying at X?' when location is within ~150 m of a licensed hotel."** In Protaras and Ayia Napa 150 m often covers several licences (Thalassines 10 to 17 is one run). A wrong guess feels intrusive. Offer the 3 nearest stays as a choice, never a pre-filled answer.
9. **Design: "Ask as the centre tab, merged with Search; no floating pill."** I agree with merging, for a cost reason design didn't give: one box that answers from the deterministic index first and calls Haiku only on no-match or a question shape halves model calls and removes the "two doors" problem. But it is an approval-lane redesign; don't ship it before search can actually answer intents.
10. **Content: "Use the daily check to flag any guide fact older than 180 days."** Right idea, wrong place. Age policy belongs on the fact (`checked` plus a per-kind policy: hours 90 days, rules 30, fares 30) inside the shared index, so the page greys it, Aphrodite says "last checked", and the daily check just counts. One mechanism, three readers.

---

## 3. Conflicts and overlaps, and how I'd resolve them

| Conflict | Roles | Resolution |
|---|---|---|
| More programmatic pages vs fewer thin pages | SEO (bus routes, trails, rainy-day by area, beach filters, event pages) vs product and benchmarks ("Culture Trip", "don't chase Google with thin pages") | A build rule, not a debate: a new page type is generated from the entity index and indexed only when each page carries at least N facts that are unique to it and sourced (route stops and times, trail length and grade, event date and venue). Below the bar it ships `noindex, follow`. A Vitest check enforces it. |
| Maps everywhere vs page weight | Design vs performance | Static map images in heroes and lists (build or edge-rendered from our coastline extract), MapLibre on tap. |
| Personalised home vs predictable home | Journeys/product vs Lena (as reported) | One personal card at the top ("Today from your base"), everything else stable. The card reads only the trip engine, so it can't drift from what pages say. |
| Aphrodite-first vs deterministic-first | Benchmarks (Ask Maps parity), aphrodite vs product | Deterministic first: tools and pages answer, Aphrodite composes. Every feature must work when the API is off (journeys' fallback point). |
| More share buttons vs "say it once" | Growth vs design | One share control everywhere people forward things (system sheet), with the card doing the work. The card is the asset, not the button count. |
| Index first vs chip fixes first | Aphrodite panel (Dev vs Sam) | Bugs first this week (they are fast lane), then the index in three slices each tied to a visible feature, never a big bang. |
| Two event stores | Journeys, data | Both become `event` entities in one index; `/explore/events`, `/winter`, home and Aphrodite all read it. |
| Freshness owned in three places | Content (180-day flag), data (staleness watchlist), performance (stale rota in the service worker) | One `checked` + policy field on every fact; the daily check, the page and Aphrodite read it; the service worker refuses race-serving pages whose data is dated today (duty, fuel). |
| Taxi fares | Content (airport fixed fares break the range rule) vs product (fair-fare card) | The card shows our estimate range and links the official fixed-fare list only if a current one is found. The 2021 list doesn't qualify. |
| Analytics truth | Growth, product, aphrodite all found Ask and Partner shown inflated | Tag every automated run, add Arrive, and agree that no growth or partner number is quoted until two clean weeks exist. |

---

## 4. Combinations (merge these into one stronger thing)

**A. "There and back" trip engine.** Merge: last bus back (journeys #1, product #1), Get me back (benchmarks #2), "Where to?" in Where am I (journeys #3), Getting there strip (benchmarks #3), Direct buses on hotel pages (data #4), Aphrodite `buses` with `when` (aphrodite D7), Direct buses "Tomorrow" label (performance #5). One function, `trip(from, to, when)` in `src/lib`, returning walk, direct bus out with arrival time, last bus back, first bus tomorrow, taxi range and drive estimate. Pages render it, HereCard renders it, Aphrodite calls it. One tested piece of code instead of four partial ones that disagree (the Aphrodite's Rock guide and place page already disagree).

**B. The entity and edge index as the delivery vehicle for six "missing link" fixes.** Merge: data #1 (search indexes guides, events, updates), data #3 (guide backlinks), aphrodite D1/D9 (resolver), aphrodite D6 (page brief), SEO internal linking ("every place links its guide, duty page, airport hub"), growth's saved-ids. They are the same edge table read six ways.

**C. Beach record v2.** Merge: official water badge (benchmarks #1), family rule "has what families usually look for" (data #10), fac/bf exposed to Aphrodite (aphrodite D4), sourced "Before you go" lines (benchmarks #6), beach descriptions (content #4), crawlable `/beaches/blue-flag` and `for-families` (SEO), filters in the URL (growth #2). One schema change on 132 records, several surfaces.

**D. Weekend and events v2.** Merge: two stores into one (journeys #9), approximate town pins (data #13), `/events/[id]` with Event JSON-LD (SEO), this weekend page and weekly post (benchmarks #5, growth), grouped Christmas villages (design), events by drive time from base (journeys #7).

**E. One-link system.** Merge: portable trip list (growth #5, benchmarks #4), share cards for the 25 fallback types and `og:url` (growth #3), `?ask=` prefilled deep links (growth #2), Arrive event with `src` (growth #1). All are "a URL that carries our ids and nothing personal, with a card drawn from our data".

**F. Trust telemetry.** Merge: test tagging (aphrodite D11), golden-set gate (aphrodite #12), Arrive (growth), correction counter, `missing[]` counts, staleness report (data, content). One weekly sheet that tells Dami whether the product is true and whether it's used.

---

## 5. Ranked top 15

Complexity: S under a day, M 1 to 3 days, L a week, XL more.

### 1. Correctness pack (fast lane, this week)
- **Problem:** visible wrong answers. Town names resolve to POIs ("Nicosia" to the General Hospital, "Kyrenia" to a car hire in Strovolos); drive times 2x on long runs (Paphos to Ayia Napa 204 min; `driveMinutes` tops out at 60 km/h on 1.3x the straight line, checked in `geo.ts`); partial-word "matches"; tool output cut mid-JSON at 6,000 chars; `know` returns tap water for "drinking age"; "Leaves 16:02" with no "Tomorrow"; `here` box accepts the north.
- **Audience:** everyone asking "from X to Y", all distance pages.
- **Visitor impact:** high; these are the errors a visitor catches (one already did: "Paralimni center is not 10 mins walk").
- **Traffic/retention:** trust, which is the whole proposition.
- **Reuses:** `resolve()` in `src/lib/ask/tools.ts`, `geo.ts`, `DirectBuses.tsx` line 85, DESTINATIONS, `tests/ask.test.ts`, `tests/geo.test.ts`.
- **Complexity:** S (each), M together.
- **Risks:** changing drive times moves figures site-wide; check 10 routes against an official or published figure before shipping and tell content.
- **Evidence:** aphrodite.md D1 to D10; performance.md bug 5; content.md fact 31.
- **Measure:** golden rows G08, G53, G54, G46 pass; corrections per 100 answers.
- **Quick win.**

### 2. "There and back" trip engine (signature, see section 6)
- **Problem:** we send people out without a way back (Direct buses offered a 22:35 bus to Petra tou Romiou; last return 19:30).
- **Audience:** no-car visitors, day 1 onwards; families at night.
- **Impact:** very high; it removes a safety risk and answers the most anxious question.
- **Traffic/retention:** "Get me back" is the reason to install and reopen; postable in the group.
- **Reuses:** `direct.ts` (run in reverse: from the place's stops to the base's stops, take the last departure of the day), `busTimes.ts` `nextDepartures`, `public/data/bus/*.json`, `taxiRange`, base (`wlc-base-v2`), `HereCard`, Aphrodite `buses`.
- **Complexity:** S for last bus back, M for the full engine and its three surfaces.
- **Dependencies/risks:** timetable only (GTFS-RT has no SLA); one-change journeys out of scope at first; label every figure an estimate.
- **Evidence:** journeys.md journey 6 and 7, product.md #1, benchmarks.md #34 to #36.
- **Measure:** zero suggested trips without a same-day return (unit test over a sample of places at 18:00, 21:00); Direct buses and Get me back taps; installs per Get me back user.
- **Quick win** for the safety part, then a release.

### 3. Shared entity and edge index, v1
- **Problem:** joins are hand-written, one-way and fail silently; search and Aphrodite can't see half the site.
- **Audience:** indirect; everyone.
- **Impact:** unlocks items 4, 5, 9, 11, 12 and SEO's internal linking.
- **Traffic/retention:** more pages per visit through real "next to this" links; SEO depth.
- **Reuses:** data.md section 7 schema, existing ids (`cy-*`, `bea-*`, `att-*`, `place-<slug>`), `spots()`, `PLACE_BEACH`, `insideOf`, updates `places:`, guide links, `hotelsNear.ts`, `match_phone.py` north check.
- **Complexity:** L, in three slices: (a) entities + aliases + town centres, (b) edges with `how` and `conf`, precomputed top-N near per kind on a 1 km grid, (c) passages.
- **Risks:** schema churn; build time. A grid makes the per-page around work a lookup instead of sorting ~9.7k spots per page, so build time and HTML should fall, not rise. Keep it a build artefact: no database.
- **Evidence:** data.md sections 6 and 7; aphrodite.md section 4.
- **Measure:** build time and `.next` size before and after; dangling-id test count 0; share of pages with at least 3 related links.
- **Major investment.**

### 4. Search that never dead-ends
- **Problem:** "christmas market", "snow", "kids rain", "boat trip" return nothing; "larnaca airport" returns car-hire desks; `?q=` ignored.
- **Audience:** 98 search pageviews a week, more than buses or weather.
- **Impact:** high for the visitor who already told us what they want.
- **Reuses:** `search-index.json` route, `WhereSearch.tsx`, `openAphrodite(q)`, sitemap search in `site_pages`.
- **Complexity:** S for adding guides, events, updates and topic pages (about 250 rows) plus the Aphrodite hand-off; M for intent rules.
- **Risks:** index weight (133 KB gz today; shard by type before 3x).
- **Evidence:** data.md #1, product.md #4, journeys.md fix 4, performance bugs 9 to 11.
- **Measure:** no-result rate; search to Ask hand-offs; search exits.
- **Quick win.**

### 5. Aphrodite reads the index: page brief, `about`, `related`, `missing[]`, cited passages
- **Problem:** she knows the page name on 6 page types and nothing on 25+; beach facilities, place "why", guide bodies never reach her; empty fields look like "no data" rather than "we don't hold that".
- **Audience:** Google and Facebook landers who ask "is this good for kids?" on the page they're reading.
- **Impact:** high; the AskAbout chips on 4,000 pages start being answerable.
- **Reuses:** `pageContext()`, the 14 tools, `fixLinks`, Claude `search_result` blocks for citations (supported on Haiku 5.5 per aphrodite.md), BM25 over passages.
- **Complexity:** M.
- **Risks:** prompt size; keep tool results small and field-trimmed, which the index makes easier.
- **Evidence:** aphrodite.md D4, D6, D13, section 3.
- **Measure:** golden pass rate; share of answers with a citation; "none"-tool answers; "we don't hold that" correctness rows at 100%.
- **Major investment** (after 3a).

### 6. Trust telemetry and the golden-set gate
- **Problem:** 600 of 695 Ask events and most of 211 Partner shown are a test battery; UTM is unreadable (402); no answer-level regression test.
- **Audience:** Dami and every decision this panel makes.
- **Impact:** indirect but decisive: without it we can't tell if anything else worked.
- **Reuses:** `x-wlc-test` (route already honours it), `@vercel/analytics` track, `golden.jsonl` (74 rows) and `grade.mjs` in `research/aphrodite/`.
- **Complexity:** S.
- **Risks:** ~25 cents per golden run; collector must refuse production URLs (it does).
- **Evidence:** growth.md 2.5 and 2.7, aphrodite.md section 5.
- **Measure:** clean Ask counts match organic; golden pass rate trend per release.
- **Quick win.**

### 7. Freshness and honest absence
- **Problem:** fuel figure 11 days old; duty rota ends 30 April 2027 with nothing warning; registers from June; service worker can serve yesterday's rota after 1.5 s; an expired warning flashes on every page (CLS 0.039); climate sourced from Wikipedia.
- **Audience:** residents and night-time visitors most.
- **Impact:** high for trust; a stale pharmacy page is worse than none.
- **Reuses:** `daily-check.yml`, `live.sh`, `sw.js`, `WarningBar`, `checked` fields already on knowledge and research.
- **Complexity:** S to M.
- **Risks:** none beyond the work; it reduces risk.
- **Evidence:** data.md "Staleness watchlist", performance.md bugs 6 and 8, content.md "Keeping facts fresh", benchmarks.md #46 (Swim Guide greys old data).
- **Measure:** stale-fact count in the daily report; days left on rota; age of fuel figure.
- **Quick win.**

### 8. Performance and cost pack
- **Problem:** 185 link prefetches (1.8 MB) scrolling one stay page; home keeps the main thread 58% busy idle; 556 to 713 KB images in small tiles; Commons originals; render-blocking fonts; 3,554-node pages; deployment storage is the largest bill line ($0.37 of $1.19 on the sampled day).
- **Audience:** 92% phones, many on roaming.
- **Impact:** medium-high on feel and battery; protects the $40 cap as content grows.
- **Reuses:** `prefetch={false}` on `ListRow`/`Cards`, sharp (already a dependency), `next/font`, IntersectionObserver for `HeroStage`, list caps with Show more.
- **Complexity:** S each.
- **Risks:** pausing ambience is a visual change; the rest are invisible.
- **Evidence:** performance.md sections 3 and 8; data.md section 6 (billing sample, 10x scaling).
- **Measure:** bytes per scrolled list page; idle CPU on home; daily billed amount over two weeks; Speed Insights p75 once copied from the dashboard.
- **Quick win.** Also: set a deployment retention period in Vercel and keep long-tail listings on demand (approval: it's a setting).

### 9. Beach record v2 (combination C)
- **Problem:** 132 official beaches with facilities, Blue Flag and bathing-water ids, shown as chips with no answer and invisible to Aphrodite.
- **Audience:** families and beach choosers, before booking and on beach day; Facebook's second-biggest landing is /beaches.
- **Impact:** high. "Water: Excellent (EU 2025)" is official, cheap and postable.
- **Reuses:** `pois.json` `bwid` (108), `bw`, `fac`, `bf`, `sf`, `acc`, knowledge `sec=beach`, `BeachBrowser` filters.
- **Complexity:** S for badge, family rule and Aphrodite fields; M for filter URLs and pages.
- **Risks:** confirm the 2025 class per `bwid` against the EEA factsheet before showing it; family rule labelled as "has what families usually look for", never "suitable".
- **Evidence:** benchmarks.md #46, data.md section 4, aphrodite.md D4, SEO clusters 10 to 12.
- **Measure:** badge taps; family filter use; golden G09/G46; Google impressions on beach queries.
- **Quick win** (fast lane for the badge and Aphrodite fields).

### 10. Sheltered from today's wind (estimate)
- **Problem:** "Which beach is calmest today?" asked organically, twice, in one week; nobody answers it per beach.
- **Audience:** in-trip visitors deciding the morning's beach; families.
- **Impact:** high and uniquely ours (base + orientation + wind).
- **Traffic/retention:** a daily reason to open the site and a daily group post ("East coast: sheltered beaches today").
- **Reuses:** `coast.yml` coastline extract (seaward normal per beach from OSM's land-left rule), MET Norway wind already fetched per area and cached 30 min (no new API cost), `/beaches` conditions strip, warnings from Island Updates.
- **Complexity:** M (orientation computed once at build; scoring is arithmetic).
- **Risks:** liability wording (never "calm" or "safe"); 8 wind points only, so show the area; coves and headlands defeat a single normal, so hand-check the top 30 beaches. Wave data is a separate money decision.
- **Evidence:** product.md #2 and section 6 Q21; organic Ask questions in product and growth.
- **Measure:** use of the sort; Ask questions about calm water falling; post click-through.
- **Major-ish (M), approval lane.**

### 11. Portable trip link (combination E)
- **Problem:** saved lists and base are stranded in the Facebook in-app browser, Safari and the home-screen app separately on iPhone; shares send raw text lines.
- **Audience:** couples and families planning in WhatsApp; Facebook arrivals.
- **Impact:** medium-high; it fixes a real loss.
- **Traffic/retention:** each shared list is a landing that shows the product at its best.
- **Reuses:** `store.ts`, `SavedList.tsx`, `ogFor()`, entity ids, `here-index.json` for pins.
- **Complexity:** M.
- **Risks:** validate ids against the index and drop unknowns (the card must never print URL text); keep the URL to public ids only; storage migration from name+link to ids.
- **Evidence:** growth.md 3.3 to 3.5 (Apple and WebKit sources), benchmarks.md #4, data.md section 6.
- **Measure:** lists shared per 100 savers; `Arrive src=list`; "Save all" taps.
- **Major-ish (M), approval lane.**

### 12. Weekend and events v2 (combination D)
- **Problem:** two event stores disagree; 0 of 48 events pinned; events have no URL, no schema, no distance.
- **Audience:** residents at weekends, winter visitors.
- **Impact:** medium-high in season.
- **Traffic/retention:** weekly habit and Event rich results.
- **Reuses:** `events.json`, `winter.json`, town centroids (35 of 48 match), `/api/ics`, `upcoming()`.
- **Complexity:** M.
- **Risks:** approximate pins must say so; `dates_tbc` items never in JSON-LD as dated.
- **Evidence:** journeys.md journey 8, data.md #13 and #16, SEO cluster 17 and 18.
- **Measure:** weekend view exits to Directions; Event items valid in Search Console; Friday post click-through.
- **Major investment (M), new page type.**

### 13. Facts into the thin records (content as data)
- **Problem:** 50 of 71 place pages have no hours, fee or why; Kourion says hours aren't confirmed though a guide quotes them; 128 beaches have no write-up.
- **Audience:** everyone; Aphrodite inherits the gap.
- **Impact:** high, and every fact entered once reaches page, search and Aphrodite through the index.
- **Reuses:** `guide.json`, `research.json` overlay, `import_research.py`, the staging-sheet import flow in CLAUDE.md.
- **Complexity:** M (data entry with sources), approval for the human line.
- **Risks:** keep facts as fields with `src` and `checked`, not as prose, or they rot.
- **Evidence:** content.md sections 2 and 7.
- **Measure:** share of place entities with hours, fee and access; "not confirmed" answers falling.
- **Major (ongoing).**

### 14. Bus route pages, indexed subset
- **Problem:** "bus 101 timetable" style demand served by clones without live data.
- **Audience:** no-car visitors from Google.
- **Impact:** medium.
- **Traffic:** SEO's strongest programmatic fit.
- **Reuses:** `bus_routes.json`, GTFS stop order (6th timetable field), `stopDir.ts`, entity edges to beaches and sights.
- **Complexity:** M.
- **Risks:** 286 pages of which most are thin: index 60 to 100; deployment storage (render on demand).
- **Evidence:** seo.md cluster 4 and days 45 to 90.
- **Measure:** Google clicks on route pages at day 60.
- **Major (M).**

### 15. Guest guide QR for licensed stays
- **Problem:** we have no distribution outside Facebook; hosts want a guidebook.
- **Audience:** guests on day one; small hotels and apartment hosts.
- **Impact:** medium per guest; compounding reach.
- **Reuses:** `/listing/<id>/around`, duty, buses, the register of 770 stays, `/api/og` for the printable.
- **Complexity:** S to M to build; outreach is the cost.
- **Risks:** partner-facing and commercial (approval lane); must not look like the hotel's own material.
- **Evidence:** benchmarks.md #10.
- **Measure:** QR arrivals (`src=qr`), installs from QR sessions, hosts asking.
- **Quick win in code, slow in outreach.**

---

## 6. Signature, five transformative ideas, and the refusal

**Signature: "There and back".** From your base or where you stand, to any place on the site: walk, direct bus out and when it arrives, last bus back today, first bus tomorrow, taxi range, all in one tested function that place pages, HereCard ("Get me back") and Aphrodite share. Why this and not an AI feature: it is the question no-car visitors fear most, it uses only data we hold (official GTFS with stop order and direction, our base, our taxi model), it works when the API is off, Google and Pame don't combine it with a guest's hotel, and its first slice fixes a live safety bug. Product's "Today, from your hotel" card is the best home surface for it; the engine has to come first.

**Five most transformative:**
1. The shared entity and edge index (every other link, search and Aphrodite fix rides on it).
2. Trust telemetry and the golden-set gate (we stop arguing from polluted numbers and stop regressing silently).
3. Freshness and honest absence (stale facts grey out everywhere at once; "we don't hold that" becomes a feature).
4. Sheltered from today's wind (a daily, uniquely ours conditions answer).
5. Portable trip link (no-account memory that survives the Facebook browser and travels through WhatsApp).

**The one thing I'd refuse to build: public, shareable or indexable pages of Aphrodite's answers** (and its cousin, model-authored itineraries). Every other surface on the site shows records with sources; these would publish model prose under our name at a stable URL. The upside (a share link) is better served by `?ask=` prefilled links plus cards made of our records. Also not now: embeddings or a vector database. At 36 guides and 68 facts, contextual BM25 is cheaper, explainable and cited; revisit when long text grows tenfold, and only if Ask telemetry shows retrieval misses rather than data gaps.

---

## 7. Architecture in one picture

`/home/claude/research/panel/dev-architecture.png` (source `.mmd` beside it). Top to bottom:
1. **Sources**, official first.
2. **Freshness jobs**: weekly bus times and fuel, monthly OSM/Overture/attractions plus a register watcher, Island Updates twice daily with an hourly warning check, the 06:37 live check with a staleness report.
3. **Build**: `build_graph.ts` writes `entities.json` (facts with `src` and `checked`), `edges.json` (`how` and `conf` on every edge), `passages.json` (BM25 with context lines), an alias table (towns first, north refused) and client shards; Vitest checks gate the deploy (no dangling ids, every fact sourced, approximate pins labelled, nothing north, stale facts flagged).
4. **Runtime readers**: pages call `related(id, rel, n)`; the phone holds base, saved ids and `trip(from, to, when)`; search hands off to Aphrodite on no result; Aphrodite gets a page brief, base and opt-in location and returns actions (set base, save, open stop, calendar).
5. **Evaluation**: unit tests on the resolver, drive bands and last bus back; golden set on every approval-lane preview; Ask telemetry (tools, `missing[]`, corrections, cost) and the Arrive event feed a weekly loop back into content and data.

No database, no new paid service. Live calls stay as today: MET Norway, GTFS-RT, Haiku.

---

## 8. Response to the panel

Written after reading `maya.md`, `lena.md` and `sam.md` (they landed at 22:19 to 22:20, after my sections 1 to 7).

**Where the four of us already agree.** Static maps in the page, MapLibre only on tap (all four, independently). `?ask=` prefilled, never auto-sent (Sam accepts it). Analytics fixed before any target (Sam calls it "a broken altimeter"). No weekly email yet (Sam rejects his own team's idea). Hide placeholders first. And three of us converge on almost the same signature: Maya's "From your hotel, there and back", Lena's "Today, from where you're staying" card, my "There and back" engine. Sam's "Our trip" link is the same thing given a URL.

- **To Maya.** Her signature and mine are the same product; her version adds "what's near you tonight", which the engine supports for free (duty, nearest open-ish shop, next bus). We also agree on calm water: "sheltered from today's wind (estimate)", never "calm" or "safe", and not the lead. I'd still ask her to rank by safety as well as frequency: last bus back before the compare page. I agree with her refusal of the "My Cyprus" card; Sam refuses it too, so that's settled.
- **To Lena.** Her one-sentence card is the right home surface for the engine, and I back "one field for search and Ask" (it also cuts Haiku calls, because the index answers first). One hard objection: her sample line "Calm water at Konnos today" is exactly the wording Maya and I rule out. It has to read "Konnos is sheltered from today's wind (estimate)", with lifeguard status a tap away, and the card must hide the beach clause when wind data is older than its cache or a sea warning is in force. Her card also only works if every clause reads `checked` and policy fields; a stale clause hides, it doesn't show old numbers.
- **To Sam.** He's right on three things I had underweighted. (1) Base-setting is near zero (9 "Staying here" events), so the engine must work from "where I am" or any place, not only from a saved hotel, and the wind estimate must work by area so it can be posted ("Sheltered beaches on the east coast today"). Both are cheap: `trip()` takes any start point, and the wind score is per area already. (2) Meta's expanded link cap (his sources, Sep and Oct 2026) means the RSS to Make.com auto-posting of guides could burn the Page's monthly link quota in days; turn it off or point it at the group until that's checked. (3) No push, so no "see warnings first" install copy. On the Guest guide QR he expected me to oppose it; I don't, it's in my top 15. My concern is only that it must not look like the hotel's own material.
- **Strongest disagreement: Sam vs me on sequencing the index.** He says it's invisible to visitors and "the trip link needs ids in Saved, not the whole graph". True for the trip link. But his own number 2 (deep links that land on exact answers) and number 5 ("This weekend") need search over guides and events and one merged event store, which is index slice A and B. **The call:** no standalone index project. Slice A (entities, aliases with town centres, ids in Saved) ships inside the trip-link release and the search fix; slice B (edges: guide backlinks, events merged with town pins, beach v2) ships inside "This weekend"; slice C (cited passages for Aphrodite) waits for two clean weeks of Ask telemetry showing retrieval misses. Every slice has a visible feature; nothing waits for a big bang. **Measure:** share of releases that needed a hand-written join (target zero after slice B), plus each release's own visitor metric.
- **Combined call for the signature:** build "There and back" as one deterministic engine (Maya's frame, my engine), show it as Lena's one-sentence card on Home and on place pages, and let Sam's trip link carry it between devices and into WhatsApp. Ship last bus back first as a safety fix this week.

---

## 9. Summary (10 lines)

1. The site's edge is deterministic, official data joined to the visitor's base; Aphrodite should compose it, not replace it.
2. Ship the correctness pack now: town resolver, drive-time bands, no partial hits, no truncated tool output, Tomorrow labels, north refusal.
3. Signature: "There and back", one `trip(from, to, when)` engine (works from a hotel or from where you stand), shown as Lena's card, carried by Sam's trip link.
4. Build one entity and edge index (no database) in three slices, each shipped inside a visible release (trip link and search, This weekend, then cited answers).
5. Make search never dead-end; generate it from the index and hand off to Aphrodite.
6. Fix measurement before any growth decision: tag tests, add Arrive, gate previews on the 74-question golden set.
7. Freshness lives on each fact (`src`, `checked`, policy); stale facts grey out on pages and in answers.
8. Performance and cost: no list prefetch, sized images, paused ambience, capped lists; static maps with MapLibre on tap.
9. Next most valuable: beach record v2, sheltered-from-wind estimate, portable trip link, weekend/events v2.
10. Refuse public pages of Aphrodite's answers and model-written itineraries; no embeddings until text grows tenfold.
