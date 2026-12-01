# Maya: travel behaviour researcher

Lens: **"Who is this for, on which day of their trip?"** I sort every proposal by trip phase (dreaming, choosing, booking, arriving, first evening, out and about, filling a day, sharing, returning) and by a real person in a real moment. A feature that has no person and no day attached is a feature for us, not for them.

Read for this: all ten findings files in full, log.md, inventory.md (first sections), score_matrix.json. One new source opened: Cyprus Mail on CYSTAT August 2026 figures ([link](https://cyprus-mail.com/2026/10/30/brits-pull-back-israelis-pour-in-cyprus-tourism-ends-august-e20m-down)): UK 30.5% of August arrivals, average stay **10.2 days**; Israel 23.3%, average stay **5.0 days**. Nobody in the findings weighs the second group, and a five-day trip changes the maths: half the holiday is arrival day, first evening and departure day.

A correction to my own earlier work first. journeys.md said Facebook visitors see "about 1.1 pages". Growth is right that the referrer only tags the landing hit; counted by the Facebook in-app browser it is **2.4 pages per visitor-day** (growth.md 2.2). The direction holds (they don't go deep, nobody from Facebook saved anything in week one), but the baseline for every target below is 2.4, not 1.1.

---

## 1. What is most right, what is most wrong, and five-plus challenges

**Most right.** Product, section 2: *"the site scores highest wherever it answers 'what should I do now, from here' ... and lowest wherever it is a directory of records."* That is the whole strategy in one sentence, and it matches what I saw in 13 journeys: Where am I, Direct buses and the "Closest to Capo Bay" summary are ahead of most destination sites; stay, eat-drink and villages are register dumps.

**Also right, and under-weighted by everyone:** growth's line *"the one interaction that clearly works for Facebook visitors is a simple, tappable filter on a list they came for"* (growth.md 2.4). It tells us what a Facebook visitor will actually do in their 30 seconds: tap a chip. Not ask, not save, not install. Design that respects this beats design that hopes for more.

**Most wrong.** SEO's framing in section 6: *"Target by day 90: 300 Google clicks a week."* The individual SEO fixes are mostly sound, but making Google the 90-day objective points the team at the planner on a desktop who is already served by Cyprus Mail, Booking and Tripadvisor, while 82% of our visitors are on phones, 94% of known referrers are Facebook, and the moments we win (first evening, the way back, tonight's pharmacy) are not searches people type on Google at all. Measure Google, don't steer by it this quarter.

### Challenges to specific recommendations

1. **Design #2, "Ask as the centre tab, merged with Search; no floating pill."** Who is this for? Not the Facebook visitor: four asks from the Facebook browser all week (growth.md 2.4). Not the person outside Lidl at 22:00 who types "Capo" to find their hotel and wants an instant name match, not a model call with a 5-step tool loop (aphrodite.md, latency). Merging the two doors turns a 50 ms lookup into a multi-second AI answer for the commonest search, a name. Product (section 8.1) already warns Aphrodite isn't the thing to bet on yet: about 70 to 80 real questions in eight days. **Do** kill the floating pill (it overlaps buttons on every page, design.md), keep Search as search, and put Ask on the search no-results state where it helps most.

2. **Design #3, "One MapLibre map everywhere a place has a pin."** The visitor who needs a map most is on day 3, standing somewhere, on roaming data, inside the Facebook browser. The MapLibre chunk is about 270 KB gzipped plus tiles (performance.md section 3). An interactive map on a hotel listing serves the sofa planner on wifi. Design itself offers the middle path: static map image in heroes and lists, interactive only after a tap. That should be the rule, not the fallback.

3. **Product #2 / signature piece, "Calm water today: rank beaches near you by shelter from today's wind."** The need is real ("Which beach is calmest today?" asked twice organically), but this is the one feature where a wrong answer hurts a child. Wind direction against beach orientation is a heuristic, not a sea state, and the Met Service itself says it issues bulletins, not bans (product.md [S15]). The family at Fig Tree Bay will read "calm" as "safe". If built, it must say "sheltered from today's wind (estimate)" with lifeguard status and the official warning beside it, never "calm" or "safe", and it should not lead the signature. The way back (journey 6) is the safer and more certain first piece.

4. **Growth #7 and #11, benchmarks #42 and #27: quiz shares, "Your Cyprus" end-of-trip card, "Been there" ticks.** Which day? The last day is packing, check-out and the airport; nobody opens a guide to admire their holiday. Spotify Wrapped works because a year of listening is collected passively; we would be summarising a Saved list that, in week one, **no Facebook visitor used** (growth.md 2.6). It's a share metric dressed as a visitor feature. The quiz is fine as content for the group; it is not a product priority.

5. **SEO days 15 to 45, "Greek and Russian versions of the duty pharmacy pages first."** Residents in Limassol are real, and farmakeia.com.cy already serves them in three languages. The visitor group nobody has counted is Israeli: 23% of August arrivals, five-day trips, concentrated on the east coast (SEO's own note). If we translate anything, the first test should be the arrival and first-evening set (airport guide, Where am I strings, pharmacies tonight) in Hebrew, measured against Greek and Russian, rather than assuming residents first. I'd hold all translation until the English first-evening flow works.

6. **Benchmarks #10, "Paste a post" checker.** I can't find the person: real questions are "taxi in Coral Bay", "boat on the east coast", "near my hotel" (growth.md 2.5), not "is this place real?". Park it.

7. **Design #8, design-system consolidation as a project.** Invisible to a visitor; apply it as a rule to every page the work below touches.

8. **Aphrodite #9 and #10, the shared entity/edge index and cited retrieval, as near-term work.** I agree with the destination; I disagree with the order. The visitor-facing wrong answers (Paphos to Ayia Napa "204 min", "Ayia Napa" resolving to the Sea Caves, "sports bar" returning ordinary bars) are fixed by the small D1 to D5 fixes in days. The index is plumbing whose first visible payoff is weeks away. Ship the fixes, then build the index only as fast as a page needs it.

---

## 2. Conflicts and overlaps, and how I'd resolve them

| Conflict | Who says what | My resolution |
|---|---|---|
| More pages vs fewer thin pages | SEO: 286 bus route pages, trail pages, rainy-day pages, compare pages, event pages. Product and benchmarks: "Don't chase Google with more thin pages"; Culture Trip's 90,000 pieces as the anti-pattern | A new page type passes only if it names a person and a moment **and** carries live or joined data nobody else has. Bus route pages: yes, indexed only for routes serving a tourist place or airport (SEO's own 60 to 100). Compare pages: yes, a few. Per-street "near me" pages, AI answer pages: no. |
| Fewer share buttons vs more | Design: one share on updates, the rest at the end. Growth: shares missing on pharmacies tonight, events, around my hotel | Both right. One share control, same place on every page type (end of the useful block, system sheet), added to the pages people actually forward. Remove the four-button row above the story on updates. |
| Ask first vs Aphrodite unproven | Design wants Ask as the centre tab. Product says don't bet the homepage on her. Growth: Facebook visitors tap filters | Keep the Ask-first hero (it works for the curious homepage visitor); no centre tab yet. Revisit when real organic asks per visitor are measurable (needs the test-tag fix). |
| Personalised home vs predictable home | Journeys/product: reorganise around the base. Lena's worry (journeys panel note): a changing home feels unpredictable. Design: one "Right now" block | One card at the top changes; everything else stays put. Design's "Right now" block **is** the "Tonight near you" card. |
| Noindex thin restaurants vs completeness as moat | SEO: tier the sitemap. Data/product: the register is our trust base | Not a real conflict: pages stay live and linked for visitors and Aphrodite; Google just isn't pointed at them first. Agree with SEO's call. |
| Maps everywhere vs page weight | Design #3 vs performance (MapLibre 1 MB raw, images already the main cost) | Static first, interactive on tap, never on the first screen of a listing on a phone. |
| Index first vs chip fixes first | Aphrodite's panel: Dev wants the index, Sam wants chip fixes | Fix the bugs visitors see first (resolver, drive times, partial hits, `fac`), then the index in slices driven by pages. |
| Community picks vs "never invent" | Content and benchmarks want "Locals say", Nextdoor-style community answers. CLAUDE.md: every fact sourced, no invented venues | Start with an admin-run monthly question in the group, credited by first name with consent, cross-checked against the register, on 20 beaches and 5 areas' eat-drink. No scraping of member posts. |
| Hebrew vs Greek/Russian | SEO: Greek and Russian first | See challenge 5: test first-evening pages in Hebrew alongside, decide on data. |

**Overlaps (the same idea proposed several times under different names):**
- The way back: journeys #1 "last bus back", product #1, benchmarks #2 "Get me back", journeys #3 "Where to?", performance bug 5 "Tomorrow" label, Aphrodite D7 `when` for buses.
- How to get there: benchmarks #3 "Getting there strip", data #4 "Buses from here on hotel pages", product #6 "Car-free from your hotel", data #8 hotel to airport guide.
- Choosing an area: journeys #5 compare, growth #8 matcher and #9 comparison pages, SEO cluster 14, content "comparison cards", product question 16/18.
- This weekend: journeys #9 merge event stores, benchmarks #5, growth's Friday post, SEO `/events/this-weekend` and per-event pages, data #13/#16.
- Portable list: growth #5, product #5 "My trip link", benchmarks #4, data #12 saved ids and pins.
- Beach answers: benchmarks #1 water badge, content #4 descriptions, data #10 family rule, Aphrodite D4 expose `fac`/`bf`, SEO beach filter pages.
- Trust leaks: design #1, content #1 and #6, product 8.5, journeys #6.

---

## 3. Combinations: merge these into one stronger thing

1. **"The way back"** = last bus back (journeys #1, product #1) + "Get me back" (benchmarks #2) + "Where to?" in Where am I with the base first (journeys #3) + Tomorrow label (performance bug 5) + buses `when` (Aphrodite D7). One computation in `direct.ts` reversed, shown in three places (Direct buses block, HereCard, Aphrodite's `buses` tool). Separately each is a patch; together it is the promise "you won't get stranded".
2. **"Getting there, one line"** = Rome2Rio strip (benchmarks #3) + Direct buses and next buses on hotel pages (data #4, journeys #3) + hotel to its airport guide (data #8) + the fixed drive-time band (Aphrodite D2). Show the two modes that fit the visitor (no car: walk and bus; far: taxi range and drive), as benchmarks' panel already concluded.
3. **"Tonight / Today near you"** = journeys #2 home card + design's "Right now" block + product #10 "Today, from your base" + base-driven defaults (data #7) + "Staying at X?" inference near a licensed hotel + remove the demo when a base exists (product 8.8, design home).
4. **"Which area suits you"** = "Best for" line on every destination from `knowledge.json` areas (journeys #5) + a factual compare view (journeys #5, growth #9, SEO cluster 14) + growth's matcher reduced to two questions (car or no car, kids or not) that pre-select the compare. No personality result, no badge.
5. **"This weekend"** = one merged store (events + dated winter items, journeys #9) + grouped Christmas villages with "open Sat and Sun" when sourced (design events) + drive-time sort from location or base + one Friday post (growth) + later per-event pages with Event schema (SEO). The post, the page and Aphrodite's `events` tool read the same list.
6. **"Our trip" link** = portable Saved (growth #5) + My trip link (product #5) + Saved storing ids and pins (data #12) + offline-precached /saved (performance bug 7). Fixes the iPhone storage silo and is the one share object with a real moment: the planner sending "our list" to the family chat.
7. **"Beach answers"** = official water badge (benchmarks #1) + "has what families usually look for" rule (data #10) + two-sentence descriptions from the bathing-water profiles (content #4) + `fac`/`bf` exposed to Aphrodite so her "good for kids?" chips work (Aphrodite D4).
8. **"Trust pass"** = hide Featured spot placeholders, /stories, sample maker, "Chapter in progress", "coming soon" lines (design #1, content #6, product 8.5) + the four fact errors and two contradictions (content #1) + guide vs place on Aphrodite's Rock buses (journeys) + "Opening hours aren't confirmed" removed from hotels and replaced with official hours on Kourion and friends (content #3 facts part) + the Crystal Sea decision (content #2).

---

## 4. My ranked top 15

Ranked by (number of visitors in that moment) x (how much the moment matters) x (how sure we are of the data). Lanes follow CLAUDE.md.

**1. The way back (last bus back, Get me back, Tomorrow label)**
- Problem: Direct buses offers a 22:35 bus to Petra tou Romiou when the last bus back is 19:30; "Leaves 16:02" for tomorrow's bus without "Tomorrow"; nowhere answers "how do I get back to my hotel".
- Audience: visitors without a car, days 2 to 10, evenings; the retired couple and the family with shopping bags.
- Visitor impact: removes the one way we can actively harm someone; answers the commonest fear of car-free visitors.
- Traffic/retention: high trust; a reason to keep the site on the home screen.
- Reuses: `src/lib/direct.ts`, `public/data/bus/*.json`, `stopDir.ts` `stopTimes()`, `taxiRange` in `geo.ts`, `HereCard`, `DirectBuses.tsx` (line 85 `whenText`), Aphrodite `buses` tool.
- Complexity: S for last bus back and the label; M for the Get me back button.
- Risks: return trips with a change aren't computed (say so, show taxi range); timetable end dates.
- Evidence: journeys.md journey 6 and 7; product.md section 7 #1; benchmarks.md #34 to #36; performance.md bug 5; aphrodite.md D7.
- Measure: zero suggested one-way trips after the last return (test over all place pages at 21:00); Direct buses and Get me back taps.
- Quick win (fast lane for the safety part).

**2. Trust pass (things visitors can see are wrong or unfinished)**
- Problem: three "Featured spot / Feature your business" boxes on a guest's own hotel page; "Chapter in progress" on 4 of 8 destinations; empty /stories; Paphos to Ayia Napa "204 min drive" (2x reality) on every base distance; 4 fact errors; guide contradicting place page on buses.
- Audience: everyone, but especially first-time Facebook landers forming a judgement in seconds (NN/g credibility factors, journeys.md section 1).
- Visitor impact: high, cheap; the drive-time fix alone corrects figures on thousands of pages.
- Reuses: partner slot code, `content.json`, `geo.ts` `driveMinutes`, guides markdown.
- Complexity: S.
- Risks: drive-time band must be checked on 10 routes before shipping (Aphrodite D2).
- Evidence: design.md #1; content.md sections 1 and 3; aphrodite.md D1, D2; product.md 8.5; journeys.md pattern 7.
- Measure: placeholder count 0; error count 0; Aphrodite correction messages ("not 10 mins") per 100 answers.
- Quick win (fast lane, except Crystal Sea and page removals which go to Dami).

**3. Tonight / Today near you (home card)**
- Problem: once a family sets Capo Bay, home still shows island-wide tiles, puts their hotel 3 screens down and then a demo with another hotel. 7 taps and 90 seconds to "shop, pharmacy, bus".
- Audience: arriving and first-evening visitors (days 1 and 2); for a five-day Israeli trip, that's 40% of the holiday.
- Visitor impact: taps to the first useful answer on night one from 7 to 2.
- Traffic/retention: makes the installed icon worth opening daily.
- Reuses: `HereCard`, `HomeBase`, `here-index.json`, `businesses.json` pins, `duty.ts` (district from base, time left), NextBuses, weather API, `NowTiles`.
- Complexity: M.
- Risks: unpredictability (one card only); hotel inference must ask, never assume ("Staying at Capo Bay?" with a No).
- Evidence: journeys.md journey 5, section 5; product.md 5.1, 7 #10; design.md home; data.md 6 personalisation.
- Measure: share of home visits with a base; Staying here events; second page view rate from home.
- Major investment (approval lane, design).

**4. Facebook landings hand over the next step**
- Problem: /destinations/paphos (3rd FB landing) opens on a full-screen photo with no action and no share; updates open with four share buttons before the story; the snow update says "check the times first" without showing them.
- Audience: group members scrolling at lunch, in the in-app browser, 30 seconds of attention.
- Visitor impact: the post's promise is kept on the first screen.
- Traffic/retention: more Facebook arrivals take a next step (the measure below).
- Reuses: `DirectBuses`, WeatherNow, `updates.ts` `places`, `ShareUpdate` (move, don't remove), design's destination mockup glance strip.
- Complexity: S to M.
- Risks: crowding the first screen; one block, not three.
- Evidence: journeys.md journey 12, pattern 8; growth.md 3.3, 3.12; design.md updates and destinations.
- Measure: next-step rate on Facebook `Arrive` sessions (baseline about 8%, 18% with the beach filter); pages per visit only as a secondary check.
- Quick win for updates; approval lane for destination headers.

**5. Getting there, one line (and buses on hotel pages)**
- Problem: a hotel page has no buses (93% of stays have a stop within 400 m); listings don't answer "how do I get there and what does it cost" in one place.
- Audience: everyone on a listing, place or hotel page; Google and Facebook arrivals; car-free guests.
- Visitor impact: the second question answered without scrolling.
- Reuses: `geo.ts` (walk, drive, `taxiRange`), `stopsNear`, `NextBuses`, `DirectBuses`, base.
- Complexity: S to M.
- Risks: clutter (show two modes, rest behind a tap); estimates always labelled.
- Evidence: benchmarks.md #3 and section 7; data.md section 5 #4 and #8; journeys.md journey 7.
- Measure: Directions and bus taps per listing view; scroll depth.
- Approval lane (visual), small.

**6. Which area suits you (Best for + Compare)**
- Problem: 59% of travellers start undecided (62% UK, Expedia); every destination page describes, none helps choose; journey 2 ended with no answer after 6 taps.
- Audience: dreaming and choosing, mostly UK families and couples, weeks before booking; Facebook group members asking "Paphos or Protaras?".
- Visitor impact: an answer in 2 taps; a reason to save and send to the other parent.
- Traffic/retention: share object for the group; SEO cluster 14 as a bonus.
- Reuses: `knowledge.json` sec areas, `climate.json`, `pois.json` (lifeguards, playgrounds, Blue Flag), `distances.json`, `hotelsNear.ts`, must-see picks.
- Complexity: M.
- Risks: facts only, short; no "you are a Protaras person" personality result.
- Evidence: journeys.md journey 1 and 2, research source 1 and 4; growth.md #8, #9 and Proposal C; SEO cluster 14; product question 16/18.
- Measure: compare opens; destination to stay/hotels-near click-through; shares of compare links.
- Major investment (approval lane, new page type).

**7. Search never dead-ends**
- Problem: "boat trip", "kids rain", "christmas market", "snow" return nothing; "larnaca airport" returns car-hire desks; `/search?q=` is ignored; no hand-off to Aphrodite on the no-results screen.
- Audience: in-trip visitors with a need right now (search had 98 pageviews, more than buses).
- Visitor impact: every search ends somewhere useful.
- Reuses: `search-index.json` build (+ ~250 rows for guides, events, updates, topic pages), `openAphrodite(q)`, `boat_trips`.
- Complexity: S.
- Risks: index size (fine at +50 KB raw).
- Evidence: data.md section 5 #1; product.md 5.5; performance.md bugs 9 to 11; journeys.md journey 4 and 10.
- Measure: share of searches with zero results; Ask from search.
- Quick win (fast lane for the bug parts).

**8. Beach answers**
- Problem: 132 beaches with zero description words; family suitability and water quality not stated though we hold them; Aphrodite can't see `fac`/`bf`.
- Audience: families choosing (planning) and the beach decision on the morning of each day.
- Visitor impact: "is it good for kids, is the water clean, what's it like" on one screen.
- Traffic/retention: beach pages are the biggest Facebook interest (/beaches is the 2nd landing, the filter is the one thing FB visitors use).
- Reuses: `pois.json` `fac`, `sf`, `bf`, `bwid`, `bw` profile PDFs; `BeachFacts`; Aphrodite `find_places`.
- Complexity: S (badge, family rule, tool fields), M (132 two-sentence descriptions with a human check).
- Risks: "family rule" must be worded "has what families usually look for", not verified suitability; water badge must show the season year (Swim Guide honesty rule).
- Evidence: benchmarks.md #46 and rank 1; data.md section 4 beach table, #10; content.md #4; aphrodite.md D4.
- Measure: beach filter use, save rate on beaches, AskAbout chips answered without "not confirmed".
- Quick win for the badge and the fields; the writing is a 1 to 2 day content job.

**9. This weekend, one list**
- Problem: "This weekend" shows nine identical Christmas village cards A to Z and misses the dated Saturday items the homepage winter card shows (two stores); main button is Add to calendar for a six-week event.
- Audience: residents planning Saturday (the largest country by views is Cyprus) and visitors filling a day.
- Visitor impact: the actual Saturday answer in 2 taps.
- Traffic/retention: a weekly reason to return and a weekly Facebook post.
- Reuses: `events.ts`, `winter.ts`, `/api/ics`, `geo.ts` drive time from location or base, Aphrodite `events` tool.
- Complexity: M.
- Risks: "open Saturday" only where the source confirms; events have no pins yet (town centroid, labelled approximate, data #13).
- Evidence: journeys.md journey 8; benchmarks.md #5; growth.md 5.3 Friday post; SEO cluster 18; design.md events.
- Measure: weekend view exits to Directions vs Add to calendar; Friday post arrivals.
- Fast lane for the data merge, approval lane for grouping UI.

**10. The first hour (arrival card)**
- Problem: landing at 23:00 with kids and no car, the answer is spread over a guide, a partner block and a taxi rule; night-taxi overcharging is a reported trap.
- Audience: arriving visitors, day 0, airport arrivals hall, tired and anxious; most acute for short trips.
- Visitor impact: one screen: shuttle or bus if any tonight, official taxi range to your base, "agree the price first", partner labelled after the independent options.
- Reuses: airport guides, `taxiRange`, airport services in `bus.json`, `transfer_partner`, base.
- Complexity: S to M.
- Risks: shuttle times are external (say "check" honestly); taxi always a range.
- Evidence: product.md section 6 questions 4 to 6, section 7 #3; aphrodite.md P6-23, P13-51; journeys.md journey 13.
- Measure: airport-page and arrival-card views at night; Aphrodite airport questions that end with a partner or guide tap.
- Approval lane (new UI, partner placement).

**11. "Our trip" link**
- Problem: Saved and base live in localStorage, and on iPhone the Facebook browser, Safari and the home-screen app are three separate stores. A list started from a post is stranded; a shared list is raw text lines.
- Audience: the planner at home the week before, sending to the family chat; the couple on day 1 moving from Facebook to Safari.
- Visitor impact: their list follows them and reaches the person they travel with.
- Traffic/retention: every opened link is a landing that shows the product at its best.
- Reuses: `SavedList.tsx`, `store.ts`, `ogFor()`, here-index pins, `sw.js` precache.
- Complexity: M.
- Risks: ids only in the URL, never free text; nudge only in in-app browsers or at 3+ saves (growth's call, which I support).
- Evidence: growth.md 3.3, 3.4, #5 and Proposal A; product.md #5; data.md #12; benchmarks.md #4; Apple and WebKit sources in growth.md.
- Measure: lists shared per 100 savers; arrivals with `src=list`; "Save all" taps.
- Major investment (approval lane, new page kind). Ranked below 1 to 10 because saving is still rare; it multiplies a behaviour we haven't yet created.

**12. Hubs and defaults that fit the situation**
- Problem: /things/family shows 9 of 18 family attractions; the kids guide doesn't link the aquarium; /things/nature lacks the 32 graded trails; /winter's rain tab defaults to Nicosia for a visitor in Paphos; weather month pills are dead spans and the page ends without "where to go in March".
- Audience: families planning and on rainy or too-hot afternoons; returning visitors looking beyond the famous.
- Visitor impact: 17 family places and 32 trails surface; the rainy-day list starts where you are.
- Reuses: `attractions.json` (family, nature with `len`, `grade`), `indoor.ts`, `knowledge.json` villages and areas, base/here in storage, `events.json` by month.
- Complexity: S.
- Risks: none worth naming; ordering changes are fast lane.
- Evidence: journeys.md journeys 1, 3, 9, 10 and fix #7, #8; data.md #9.
- Measure: exits from family and nature hubs to listings; taps to first useful item.
- Quick win.

**13. A lighter phone (prefetch, images, home animation)**
- Problem: scrolling one stay page fires 185 prefetches (1.8 MB); update and explore images are 556 to 713 KB at DPR 3; home keeps the main thread 58% busy while idle.
- Audience: the visitor on roaming data or hotel wifi, mostly iPhone (68% of pageviews), often inside the Facebook browser.
- Visitor impact: faster first screens on the most-landed pages; less battery and data on holiday.
- Reuses: `prefetch={false}` on `ListRow`/`Cards`, existing `-900` image files, `sharp`, IntersectionObserver on `HeroStage`.
- Complexity: S.
- Risks: none; also cuts Vercel edge requests (the $40 cap).
- Evidence: performance.md section 3, bugs 1 to 3, top fixes 1 to 3.
- Measure: transferred KB per page; Speed Insights p75 (Dami's dashboard).
- Quick win (fast lane: bug fixes).

**14. Guest guide with a QR for every licensed stay**
- Problem: guests decide activities after arriving (85%, Google micro-moments); the host's guidebook is what they read on day one, and small hotels and apartments rarely have a good one.
- Audience: day 1 guests in the room; hosts and small hotels on the east coast first.
- Visitor impact: tonight's pharmacy, next buses from the nearest stop, nearest beach and supermarket, from a printed sheet.
- Traffic/retention: a QR in rooms compounds; arrivals land on the best screen we have (the around page).
- Reuses: `/listing/<id>/around`, duty rota, `NextBuses`, register of 770 stays, `/api/og`, tagged URL (`?s=qr`).
- Complexity: M.
- Risks: partner-facing, approval lane; must not look like an endorsement of the property.
- Evidence: benchmarks.md #10 and rank 8; journeys.md research source 2; the owner's company already operates on the east coast (Ayia Napa, Protaras), which is where a pilot with local stays would be easiest to start (context from the owner's profile, not from the findings).
- Measure: QR arrivals; base set from QR arrivals; installs from QR visits.
- Major investment (approval lane, commercial).

**15. Measurement that can see the visitor**
- Problem: test batteries pollute Ask and Partner shown; UTM is unreadable on our plan; returning visitors invisible. We can't yet tell which moment a visitor is in.
- Audience: us, but every item above depends on it.
- Reuses: `@vercel/analytics` track, `x-wlc-test` header (route already honours it), the visit counter in `InstallPrompt`.
- Complexity: S.
- Risks: keep `eventData` to 2 or 3 fields; counters only after cookie Accept.
- Evidence: growth.md 2.7, #1, section 7; aphrodite.md D11; product.md 8.6.
- Measure: Ask events match organic; `Arrive` by source.
- Quick win (fast lane for the test header). It's last because it serves us; it's needed because without it we argue from polluted numbers.

---

## 5. Signature, five transformative ideas, and one refusal

**The signature: "From your hotel, there and back."** Product proposed "Today, from your hotel" with calm water as a lead piece. I'd keep the frame and change the order and the promise. Once a visitor sets where they're staying (or says yes to "Staying at Capo Bay?"), the site answers three things everywhere, privately on the phone: **how far** (walk, bus, taxi range, labelled estimates), **how to get back** (the last bus back, or "too late today, first bus 07:26, taxi €X–Y (estimate)"), and **what's near you tonight** (food, shop, duty pharmacy with time left, next bus). Why this and not an AI feature: Google Ask Maps is coming to Europe and will answer "best beach near Protaras" for free (benchmarks.md section 1). It will not know the Cyprus timetable's last return from Petra tou Romiou, tonight's rota, or the guest's licensed hotel by register. Who: every visitor from day 1 to the last evening, sharpest for the car-free and the five-day trip. Measure: share of on-trip sessions with a base, zero one-way suggestions, taps to first useful answer on night one (7 to 2), returns within 7 days among base-setters vs not.

**Five most transformative ideas**
1. The signature above (top 15 items 1, 3, 5).
2. **Which area suits you**: the only thing we can do for the 59% who haven't decided, in the place they start (Facebook), before anyone else gets them.
3. **Facebook landings that keep the post's promise**: the cheapest way to turn 300,000 members into visitors who see a second, useful screen.
4. **"Our trip" link**: the only share object with a real moment, and the fix for the iPhone storage silo that otherwise breaks everything personal.
5. **The community answer loop**: growth's weekly question workflow feeding credited, consented "locals recommend" lines on beaches, villages and eat-drink, and new fast-lane facts. The judgement layer the registers can't give and Google can't copy (people trust friends 31% vs AI 9%, benchmarks.md section 1).

**The one thing I'd refuse: the "My Cyprus" end-of-trip card (with "Been there" ticks feeding it).** It has no person on any day: the last day is luggage and airports, the data behind it (saves) barely exists, and its only measurable outcome is shares for us. If the trip link and the community loop work, people will share what they actually planned.

---

## Response to the panel

Read dev.md, lena.md and sam.md after writing the sections above.

- **Where we agree (four voices, independently).** Static maps, interactive only on a tap (Dev, Lena and I each named design #3 our most-wrong or a challenge). Last bus back ships first as a safety fix. Dev's signature "There and back" is mine in engineering terms, and I accept his framing: one tested `trip(from, to, when)` function that the place pages, HereCard and Aphrodite all call. Sam and I refuse the same thing, the "My Cyprus" card, for the same reason: no saves to build it from.
- **Sam is right about my yardstick, and I'm changing it.** Pages per Facebook visit is already 2.4, so "1.6+" was meaningless. The measure is **next-step rate** for Facebook arrivals (save, share, set base, directions, calendar, ask; growth's baseline is about 8%, 18% counting the beach filter). His other point changes my ranking too: only about 20% of Facebook arrivals land on home, so the "Tonight near you" card can't be how Facebook visitors find their next step. Item 4 (Facebook landings) is the one that reaches them, so I'd build it alongside item 3, not after it.
- **Sam's new evidence matters for every voice.** Meta now limits some Pages to two link posts a month unless they pay (his sources, Sept and Oct 2026). If that applies to our Page, the group is the only free link channel, and every post has to land on the exact screen. That moves deep links and Facebook landings up for me as well.
- **Where I disagree with Lena: the signature sentence.** "Calm water at Konnos today" as the first words on Home is the one claim on the site that could put a toddler in the wrong sea. Her form (one sentence and a small map, nothing else moves) is right. Her order is wrong. Lead with what we know for certain: "Bus 101 from your stop in 8 min. Last bus back 19:40." Shelter from wind can be the third clause, worded "sheltered from today's wind (estimate)", only when there is no official sea warning, and never "calm".
- **Where I disagree with Sam: calm beaches by area as a daily post.** Same reason, with more reach. "Calmest beaches on the east coast today" sent to 300,000 people turns our estimate into the island's advice. If it's posted, it says "most sheltered from today's north wind (estimate), check the lifeguard flag". I agree the base-free parts (last bus back by area, rota, weekend) should work without a base; that's a good push.
- **Where I partly disagree with Lena: one field for search and Ask.** Her Spotlight version (instant name results first, "Ask Aphrodite: your words" as the last row) answers my challenge 1, so I support it. I don't support the design mockup's raised centre button; Lena drops it too.
- **Where I disagree with Dev: the index before visible work.** His three slices, each with a visible feature, is a fair compromise, and I accept it on one condition: slice A has to include the drive-time and resolver fixes visitors see today. Sam's point stands: the trip link needs ids in Saved, not the whole graph, so it shouldn't wait for the graph either.
- **Strongest disagreement on the panel:** what the signature *is*. Dev and I say the engine ("there and back"), Lena says the Home sentence, Sam says the trip link. They're layers of one thing: the engine computes, the Home sentence shows it to the person on the trip, the trip link carries it to the person they're travelling with. **My call:** build in that order, and judge each layer by its own moment: no one-way suggestions (engine), taps to the first answer on night one (Home), opened trip links that lead to a base being set (link).

---

## Summary (10 lines)

1. Lens: who is it for, on which day; Israeli visitors (23% of August arrivals, 5-day stays) and UK (10 days) make day 0 and day 1 decisive.
2. Most right: product's "best where it answers now, from here"; most wrong: SEO's Google-first 90-day target.
3. Correction: Facebook visitors see 2.4 pages, not 1.1; they tap filters, not Ask.
4. Challenged: Ask as centre tab, maps everywhere, "calm water" wording, Wrapped/quiz/Been there, Greek/Russian-first translation, Paste a post, design-system refactor as a project, index before bug fixes.
5. Merges: The way back; Getting there in one line; Tonight near you; Which area suits you; This weekend; Our trip link; Beach answers; Trust pass.
6. Top three: the way back (safety, fast lane), the trust pass (drive times 2x, placeholders, errors), Tonight near you.
7. Then: Facebook landings' next step, getting there strip with buses on hotel pages, compare areas, search that never dead-ends.
8. Signature: "From your hotel, there and back", deterministic, private, what Google can't know.
9. Refuse: the "My Cyprus" end-of-trip card.
10. Measure: next-step rate for Facebook arrivals (replaces pages per visit, after Sam's challenge), taps to first answer on night one (7 to 2), zero one-way bus suggestions, base-set share.
