# Product strategy and innovation: findings

Role: product (port 3201). Date: 1 Dec 2026. Method: local production build at 390x844 first, 1440x900 for one page of each main kind; Playwright scripts in /home/claude/research/work-product/ (crawl.js, interact.js, inter2.js, inter3.js, scores.py) and raw output beside them; screenshots in /home/claude/research/shots/product/. Vercel Web Analytics 24 Nov to 1 Dec 2026 (read-only). External sources are only ones I opened.

Labels: [OBSERVED] I saw it happen locally, [EVIDENCE] backed by data or a source, [OPINION] judgement.

---

## 1. Inventory

The full master inventory (40 page types, 22 cross-site features, data assets, how each is reached, whether it worked locally, usage per route) is in **/home/claude/research/inventory.md**. Summary of what I could and could not make work:

| Works end to end locally [OBSERVED] | Partly works | Could not test here | Empty or placeholder |
|---|---|---|---|
| Where am I (Ayia Napa, near the monastery, "501 in 16 min"); Buses near me (both sides of the road, direction, next 3 times); Direct buses (Nissi: 102, 502, 704 with board and alight stops; Cape Greco: honest "no direct bus"); base via "I'm staying here" (distance, drive time and taxi range on every place; beaches and eat-drink sorted from the hotel); Saved with base and "Plan a day"; Add to calendar (valid .ics); share images (/api/og returns JPEG); duty pharmacies sorted by my distance; petrol near me; events date filters; quiz; offline for pages already visited; WarningBar on every page | Search (names fine, intents fail: "larnaca airport" returns car-hire desks, "bus" ranks a veg shop first, "kids rain" gives "Nothing found" with no hand-off); offline (never-visited pages such as tonight's pharmacies fall back to "You're offline"); homepage personalisation (base card appears, but the generic "Staying at Olympic Lagoon" demo still shows under it) | Aphrodite answers (no key; the sheet says "The assistant isn't switched on yet. Try the search, or ask in our Facebook group"); install prompt (headless Chromium never fires beforeinstallprompt; analytics show 11 "Install shown", 1 "Installed"); live bus delays; Commons photos | /experiences (no records), /makers (one "[Lefkara silver workshop]" sample), /stories ("Stories are on their way", indexable), "Chapter in progress" on 4 of 8 destination cards |

Hidden features a visitor is unlikely to find without being told [OPINION, based on where they sit]: the base ("I'm staying here" only on hotel listings and around pages; it is the single most powerful feature on the site and has no explanation of what it unlocks), Direct buses (below the fold on place pages), StartHere "Start from here", the Buses page (not in the desktop top nav; only in the phone menu), Add to calendar, and the Saved "Plan a day" hand-off to Aphrodite.

## 2. Scores summary

All 12 criteria for 37 page types: **/home/claude/research/findings/scores-product.csv** (444 rows). Average across the 12 criteria, then my overall-experience score:

| Page type | Avg | Overall | One-line verdict |
|---|---|---|---|
| Beaches index | 7.6 | 8 | Best tool page: real filters, sorted from your hotel, live wind. Doesn't turn wind into advice yet |
| Pharmacies on duty | 7.3 | 8 | Official, tonight, sorted by distance. Not available offline unless visited |
| Places (+ around) | 7.2 | 8 | The model page: why go, getting there, direct buses, around. Missing "last bus back" |
| Winter | 7.0 | 8 | Best seasonal hub. Two event stores disagree |
| Buses | 6.9 | 8 | Genuinely good near-me and direct buses, but hidden and stop names lack towns |
| Updates | 6.8 | 7 | Status labels and copy-post sharing are excellent; volume is tiny |
| Hotel listing | 6.8 | 7 | Bare, but it's where the base is set, which unlocks everything |
| Aphrodite | 6.7 | 7 | Strong tool design; unproven with real users |
| Home | 6.6 | 7 | Good fold; too many sections after it; base barely used |
| Guides | 6.6 | 7 | Best organic asset; not in /search |
| Petrol | 6.6 | 7 | Clever "spread on your litres" framing; figure goes stale |
| Explore / events | 6.5 | 7 | Sourced and filterable; plans stop at the event |
| Listing around | 6.5 | 7 | Core in-trip tool; no open-now |
| Destinations, beach listing | 6.4 | 7 | Solid hubs; unfinished labels visible; two kinds of beach page |
| Must-see | 6.2 | 7 | Useful list, not base-aware |
| Know before you go | 5.8 | 7 | Sourced; gaps on jellyfish, car hire, holidays |
| Saved | 5.7 | 6 | Promising; can't share; stranded in Facebook's in-app browser |
| Stay, hotels-near, eat-drink, weather | 5.6 | 5-6 | Complete directories that don't help anyone decide |
| Essentials | 5.5 | 6 | Utility, hidden |
| Wine, UNESCO, quiz, search, things | 5.1-5.3 | 5-6 | Fine niche pages; search is the weak one that matters |
| Living in Cyprus, history, restaurant listing | 4.8-5.0 | 4-5 | Thin for the questions people bring |
| Practical, distances | 4.5-4.7 | 4-5 | Thin; distances should merge into airport hubs |
| Pharmacy/supermarket listing | 4.2 | 4 | Greek pharmacist name as the headline, 42-53 words |
| Partners page | 4.0 | 5 | Dead end, 0-1 internal links |
| About / list your business | 3.7 | 4 | Undersells the brand: no community size, no method |
| Experiences | 0 | 0 | No pages exist |

Pattern [OPINION]: the site scores highest wherever it answers "what should I do **now, from here**" (beaches, pharmacies, buses, places) and lowest wherever it is a directory of records (restaurants, stay, essentials, distances). That is the strategic signal in one sentence.

## 3. Current position

**What it is today** [EVIDENCE + OPINION]: a remarkably well-plumbed, mobile-first Cyprus utility with an AI front door, built on official data, with very small reach. In the first week of analytics (24 Nov to 1 Dec 2026) it had roughly 400 distinct visitors: Facebook referrers about 220, Google 8 (2%), the rest direct (including owner and test traffic). 92% phone. Cyprus 157 visitors, UK 123, US 66.

**Against the ambition** ("the most useful, intelligent, trusted and interconnected platform for anyone visiting or living in Cyprus"):

| Ambition word | Today | Gap |
|---|---|---|
| Useful | High for a few in-trip jobs (next bus, duty pharmacy, beach from my hotel, what's around). Low for decisions (where to eat, where to stay, which beach today) | Records are complete but carry no judgement: no hours, quality signal, photos, price level, or conditions |
| Intelligent | The intelligence is real but mostly deterministic code (base distances, direct buses, stop direction). Aphrodite has 14 good tools, but real organic use was about 10-15 people last week; the 28 questions that each show ~24 "visitors" are the daily check and test runs [EVIDENCE: Vercel eventData/q] | Intelligence doesn't yet use conditions (wind, heat, season, time of day, last bus) |
| Trusted | Strongest dimension: official registers with source and date on every record, status labels on news, partners labelled, no invented venues. Content role verified 31 of 40 facts | Trust isn't told: About is 97 words; nothing says "300,000 members" or how checking works. Some cross-page contradictions (guide vs place page on Aphrodite's Rock buses) |
| Interconnected | Places, beaches, hotels and stops connect well through pins and the base | Events, weather, updates, guides and search sit apart: weather and events ignore the base; search doesn't index guides, events or pages; partner pages are dead ends |
| Visiting **or living** | Visitors served first. Residents get duty pharmacies, fuel, events, living facts | Residents' recurring needs (outages, closures, holiday opening, admin) are mostly missing |

**Position in one line** [OPINION]: We Love Cyprus is not yet a destination guide competing with Tripadvisor or Visit Cyprus, and it shouldn't try to be. It is the beginnings of **the island's local operating layer**: "from where I am or where I'm staying, what can I do, how do I get there and back, and what's changed". Nobody else combines that with a 300,000-member community.

## 4. Strengths and real competitive advantages

Things only We Love Cyprus has (I checked: no competitor in the benchmark and SEO roles' lists combines these):

1. **Personal distance without an account.** Set a hotel once and every place, beach list and eat list shows walk, drive and a taxi range from it [OBSERVED: "152 km · 204 min drive · €192–240 by taxi (estimate) from Serbellas" on Cape Greco]. Google Maps does distance; it doesn't re-sort a whole guide around your hotel.
2. **Bus intelligence in tourist terms.** 4,821 stops with per-stop timetables, direction ("Towards…"), both sides of the road, direct buses to a place with where to get off. The official Pame app now has real-time and journey planning (Cyprus Mail, 16 Sep 2026, https://cyprus-mail.com/2026/09/16/cyprus-public-transport-enters-new-digital-era-with-revamped-pame-app-enhanced-website), so raw real-time is **not** our moat; "from your hotel, to this beach, get off here, walk 200 m" is.
3. **Official-register completeness.** 3,842 licensed businesses, 670 pharmacies, 132 beaches with EU water-quality profiles, the duty rota, official fuel figures. Every record carries a source and date. This is the trust base Aphrodite stands on.
4. **The community.** The ~300k Facebook group is the traffic engine (Facebook ~55% of visitors, Google 2%) and the only source of lived judgement (which taverna, which beach, is it worth it) that registers can't give. It is used today only one way (site links to the group).
5. **Checked news with status.** Island Updates' confirmed / announced / warning labels and the sitewide warning bar are rare in Cyprus media, where "announced" is routinely reported as fact.
6. **Privacy-first location.** Where am I, Direct buses and Use where I am compute on the phone and never send location. That is a credible trust story nobody else tells.
7. **Season awareness.** Winter hub, closure notices on attractions and places (Avakas is correctly marked closed, with the 6 May 2026 Cyprus Mail source), dated feature slides that drop off.

## 5. Most significant weaknesses

1. **The base is the best feature and almost invisible.** It's only offered on hotel and around pages; homepage, weather, explore/events, must-see and destinations ignore it [OBSERVED]. The homepage still shows the "Staying at Olympic Lagoon" demo under the real "Staying at Cap St. Georges" card.
2. **Directories without judgement.** Restaurant listings have no hours, menu, price level, photo or rating (SEO role: 1 of 3,842 businesses has hours, 2 have photos). The eat-drink pages answer "what exists", but people ask "where should we eat tonight" (real Ask: "Dinner with a view tonight?", "best sunset restaurant in limassol").
3. **No conditions layer.** The beaches page shows "Calm" or "Windy" in words, but nothing tells you which beach is sheltered today. Real organic Ask questions: "Which beach is calmest today?", "Calmest beach near Ayia Napa today?", "Is it warm enough to swim this week?" [EVIDENCE: Vercel Ask eventData/q, 24 Nov to 1 Dec].
4. **Outbound trips without a way back.** Direct buses show how to get there, never the last bus back (journeys role found a place page offering a 22:35 bus to Petra tou Romiou when the last bus back is at 19:30).
5. **Search finds names, not intents.** Guides, events, updates and pages aren't indexed; there's no hand-off to Aphrodite on "Nothing found" [OBSERVED]. Search had 98 pageviews in the week, more than buses or weather.
6. **Device-only memory.** Saved and base live in localStorage; Facebook's in-app browser, Safari and the home-screen app each have separate storage on iPhone (growth role). Most visitors arrive inside Facebook, so a list saved there is lost when they open Safari.
7. **Measurement is polluted.** The daily check and test batteries fire "Ask" and "Partner shown" events in production analytics. You can't judge Aphrodite or partner exposure from the dashboard as it stands.
8. **Unfinished surfaces are public.** "Chapter in progress" on 4 destinations, an indexable empty /stories, empty /experiences template, a bracketed sample maker.
9. **Residents underserved.** Living-in-Cyprus is facts without steps; nothing on outages, water cuts, holiday shop opening or office queues, which are residents' weekly frustrations (section 6).

## 6. Real visitor and resident questions (45)

Sources are pages I opened (listed under the table). Coverage: **Well** = a page or tool answers it properly today; **Partly** = some of it, or hard to find; **Badly** = we touch it but the answer doesn't help; **None** = nothing; **Policy** = deliberately out of scope.

| # | Real question or frustration | Group | Source | Our coverage today |
|---|---|---|---|---|
| 1 | Do I need to hire a car to get beyond the resort? | Getting around | [S8] r/cyprus FAQ; [S1] Cyprus Mail | Well: guide "where to stay without a car", Aphrodite rule |
| 2 | Can I hire a car at 18 to 20? | Getting around | [S8] | None |
| 3 | Is driving on the left a problem? | Getting around | [S8], [S1] | Well: driving guide |
| 4 | How do I get from Larnaca airport to Ayia Napa / Paphos? | Arrival | [S8]; Ask: "Larnaca airport to Ayia Napa by bus?" | Well in guides; Badly in /search (returns car-hire desks) |
| 5 | We land late at night: is there a bus, what should the taxi cost? | Arrival | [S5] Argophilia, 4 Oct 2025; [S6] Politis, 8 Oct 2025 | Partly: guides mention late buses, /practical has the urban tariff, but no airport night-fare card at the moment of arrival |
| 6 | Taxi driver quoted €200-300 at night: is that legal? | Arrival, trust | [S5] | Partly: taxi ranges exist, no "fair fare" check |
| 7 | Buses are cash only? How do I pay? | Getting around | [S1]; Pame/Motion [S9] | Partly: bus guide covers it; /buses page doesn't |
| 8 | Fewer buses in winter, none late at night | Getting around | [S1] | Partly: timetables are correct; no "last bus" warning |
| 9 | Is there a bus from my hotel to Paphos Zoo? Is it walkable? | Getting around | [S2] Tripadvisor | Well if they set a base: Direct buses + distance (Pafos Zoo is in attractions) |
| 10 | Can I visit archaeological sites by public transport? | Getting around | [S8] | Partly: Direct buses there, never the way back |
| 11 | Is there real-time bus tracking? | Getting around | [S9] Cyprus Mail (Pame app) | Well: live delays on stops; Pame now also does it |
| 12 | Is there Uber or Bolt? | Getting around | [S1] ("ride-hailing apps work only in some areas") | None |
| 13 | Car hire: huge excess debited up front, extra cover for over-75s | Getting around | [S10] Cyprus Mail, 10 Nov 2024 | None (car hire listed neutrally, nothing on deposits and excess) |
| 14 | Which Blue Lagoon is the tour going to? Can I drive there? | Day trips | [S14] Cyprus Mail | Partly: Latchi boat guide; the two-lagoon confusion isn't addressed; CY Cruises sells Cape Greco trips |
| 15 | How do I get to the Akamas without a 4x4? | Day trips | [S8], [S14] | Partly |
| 16 | Paphos or Protaras for a family with a 6-year-old and a 2-year-old? | Choosing | [S4] Mumsnet | Partly: know "areas", destinations; no side-by-side compare |
| 17 | Which hotels have a splash park for little ones? | Choosing | [S4] | None (no hotel amenity data) |
| 18 | Paphos, Ayia Napa, Limassol or Protaras for a first trip? | Choosing | [S8] | Partly: Aphrodite asks trip type; no compare page |
| 19 | One base or move around? | Choosing | [S8] | None |
| 20 | Is October too late to swim? Is it warm enough this week? | Weather | [S8]; Ask: "Is it warm enough to swim this week?" | Well for month averages; Partly for "this week" |
| 21 | Which beach is calmest today? | Conditions | Ask (organic, twice) | Badly: wind in words only, no shelter logic |
| 22 | Is the sea too rough? Is there a sailing ban? | Conditions | [S15] Politis, 30 Aug 2026 (Met Service issues sea bulletins, not bans) | None |
| 23 | Is there a lifeguard on my beach? | Safety | [S17] (towers at 91 of 182 organised beaches) | Partly: lifeguard filter, no season or hours |
| 24 | Jellyfish today? What do I do if stung? | Safety | search results (not opened, see note) | None |
| 25 | How bad is the heat, when should we avoid going out? | Safety | [S19] Politis, 9 Jul 2026 | Well: know "heat" facts, weather warnings in Updates |
| 26 | What does a beach day cost? Sunbeds and umbrellas? | Costs | [S18] Politis, 19 Jul 2026 (€3.50 sunbed, ~€120 family day) | Badly: "sunbeds" facility flag only |
| 27 | What's a realistic daily budget? Is Cyprus expensive? | Costs | [S8] | None |
| 28 | Is Cyprus safe for a solo woman? | Safety | [S8] | None |
| 29 | Can I take photos anywhere (military sites)? | Rules | [S8] | Partly: drone rules only |
| 30 | Do the street cats carry rabies? Can I feed them? | Daily life | [S8] | None |
| 31 | Can we visit the north / cross over? | Policy | [S8]; Ask test set | Policy: Aphrodite declines politely |
| 32 | Is Protaras dead in November? What's still open? | Season | [S7] Cyprus Mail | Partly: winter hub; no per-venue open/closed flag |
| 33 | Is the waterpark in Ayia Napa open? | Season | Ask test set | Partly: Aphrodite seasonal rule; no data on dates |
| 34 | Is Avakas Gorge open? | Closures | [S11] Politis, 6 May 2026 | Well: notice on the record |
| 35 | Are shops open today (2 January, Sundays, holidays)? | Daily life | [S12] Sigmalive, 2 Jan 2026 | Partly: know "shop hours"; nothing per holiday |
| 36 | Where is a pharmacy open tonight? | Health | Ask (real and test) | Well |
| 37 | Where's the nearest petrol, what does fuel cost? | Daily life | Ask (organic) | Well |
| 38 | Power cut / water cut in my area today? | Residents | [S13] Cyprus Mail, 17 Sep 2026 | None |
| 39 | How do I register with GESY and find a GP? Months-long waits | Residents | [S16] expat.com | Partly: facts, no steps or offices |
| 40 | How do I swap my UK licence? Appointments take months | Residents | [S3] expat.com | Partly: facts, no "what to bring", no office finder |
| 41 | Yellow slip / biometric card delays | Residents | [S3] | Partly |
| 42 | What's on this weekend for families? | Residents | Ask ("What's good to do on Saturday?") | Partly: events with dates, no family/indoor filter, no base distance |
| 43 | Dinner with a view tonight? Best sunset restaurant? | In-trip | Ask (organic) | None: no venue attributes |
| 44 | What to do tonight in Paphos? | In-trip | Ask (organic) | Partly: events; no nightlife or open-now |
| 45 | Where do I meet the boat? | In-trip | Ask (organic) | Partly: partner page has contact; no meeting point pin |

Count: Well 10, Partly 20, Badly 2, None 12, Policy 1.
Note on #24: jellyfish came up in several news results (Sigmalive, Cyprus FAQ), but I didn't open them, so treat it as unverified demand.

Sources opened:
- [S1] Cyprus Mail, Getting around Cyprus: do you need a car (11 Jul 2026): https://cyprus-mail.com/2026/07/11/getting-around-cyprus-do-you-need-a-car
- [S2] Tripadvisor, Paphos Zoo and bus question: https://www.tripadvisor.in/ShowTopic-g190384-i9212-k11667544-Paphos_Zoo_and_bus_question-Paphos_Paphos_District.html
- [S3] expat.com, Finally lost it with Cyprus bureaucrats: https://www.expat.com/en/forum/europe/cyprus/1037568-finally-lost-it-with-cyprus-bureaucrats.html
- [S4] Mumsnet, Cyprus Protaras vs Paphos: https://www.mumsnet.com/talk/holidays/5404189-cyprus-protaras-vs-paphos
- [S5] Argophilia, night-time taxi overcharging (4 Oct 2025): https://www.argophilia.com/news/taxi-overcharging-cyprus/245486/
- [S6] Politis, lack of public transport at Paphos airport (8 Oct 2025): https://en.politis.com.cy/social-lens/961264/citizen-slams-lack-of-public-transport-at-paphos-airport
- [S7] Cyprus Mail, Cyprus in November: https://cyprus-mail.com/cyprus-in-november-weather-sea-temperature-crowds-and-whats-open
- [S8] r/cyprus wiki FAQ (mirror): https://r.datuan.dev/r/cyprus/wiki/faq
- [S9] Cyprus Mail, revamped Pame app (16 Sep 2026): https://cyprus-mail.com/2026/09/16/cyprus-public-transport-enters-new-digital-era-with-revamped-pame-app-enhanced-website
- [S10] Cyprus Mail, rip-off car hire companies (10 Nov 2024): https://cyprus-mail.com/2024/11/10/rip-off-car-hire-companies
- [S11] Politis, Avakas Gorge remains closed (6 May 2026): https://en.politis.com.cy/news/environment/1003235/avakas-gorge-remains-closed-as-visitors-continue-to-ignore-warnings
- [S12] Sigmalive, which shops and supermarkets are open today (2 Jan 2026): https://en.sigmalive.com/which-shops-and-supermarkets-will-be-open-today
- [S13] Cyprus Mail, power cuts hit Nicosia and Larnaca (17 Sep 2026): https://cyprus-mail.com/2026/09/17/eac-crews-scramble-as-power-cuts-hit-nicosia-and-larnaca
- [S14] Cyprus Mail, Blue Lagoon Cyprus: https://cyprus-mail.com/blue-lagoon-cyprus-where-it-is-how-to-get-there-and-what-to-expect
- [S15] Politis, Weather service says it does not issue sailing bans (30 Aug 2026): https://en.politis.com.cy/news/cy-news/1029319/weather-service-says-it-does-not-issue-sailing-bans
- [S16] expat.com, registering for healthcare using GESY: https://www.expat.com/en/forum/europe/cyprus/991625-registering-for-health-care-using-gesy.html
- [S17] Tala News (in-cyprus), lifeguard shortage (21 Aug 2025): https://talanews.blogspot.com/2025/08/cyprus-lifeguard-shortage-leaves.html
- [S18] Politis, a family beach day costs around €120 (19 Jul 2026): https://en.politis.com.cy/in-depth/1020254/sun-and-sea-are-free-but-a-family-beach-day-in-cyprus-now-costs-around-eur120
- [S19] Politis, Cyprus heat: what visitors need to know (9 Jul 2026): https://en.politis.com.cy/in-depth/guides/1013378/cyprus-heat-what-visitors-need-to-know-before-heading-out
- Ask = Vercel Web Analytics custom event "Ask", eventData/q, 24 Nov to 1 Dec 2026 (organic questions are the ones with 1-3 visitors; the ~24-visitor ones are test runs).

What the groups say [OPINION]: the unmet needs cluster into four. (a) **Conditions now**: calm sea, rough sea, lifeguards, heat, what's open this season. (b) **Getting back and fair prices**: last bus, night taxi fares, car hire traps. (c) **Judgement**: where to eat tonight, which area for us, is it worth it. (d) **Residents' admin and outages**. We have the infrastructure for (a) and (b) almost entirely, the community for (c), and the Updates pipeline for (d).

## 7. Signature feature candidates

Ordered small to ambitious. "Reuses" lists what already exists. Each one should go through the four-voice panel before it reaches Dami (CLAUDE.md, 30 Nov); this is input to that panel, not the call.

| # | Feature | Visitor benefit | Evidence of need | Reuses | Size |
|---|---|---|---|---|---|
| 1 | **Last bus back** on every Direct buses result and place page: "Last bus back to your hotel 19:30. After that, taxi €X–Y (estimate)." Warn when the outbound bus arrives after the last return | Nobody is stranded at Petra tou Romiou at dusk | Journeys role's stranding case; [S1] late-evening gaps | direct.ts in reverse, bus_times, base, taxiRange | Small |
| 2 | **Calm water today**: rank beaches near you by shelter from today's wind (wind direction from MET Norway vs which way each beach faces), with the sea bulletin or warning when one is in force | Picks the right beach in one glance, the thing locals know and visitors don't | Organic Ask "Which beach is calmest today?" (twice); [S15] | MET Norway wind already on /beaches, coastline extract from coast.yml for orientation, Island Updates warnings | Small to medium |
| 3 | **Arrival card / fair fare**: at the airport, or when asked, one card with the next bus or shuttle, the official day and night taxi range to your base, and a one-line "agree the price first" | Removes the €200 night-taxi trap and the most-asked Aphrodite question | [S5], [S6]; 7 of the 28 Ask test questions are airport transfers because it's the top real topic | guides, taxi tariff, airport buses, base, transfer partner (labelled, after the independent options) | Small |
| 4 | **Search that understands intent**: index guides, events, updates and tool pages; when nothing matches, offer "Ask Aphrodite: kids rain" | Search stops dead-ending | [OBSERVED] 3 failed intents; 98 search pageviews/week | sitemap search already in Aphrodite's site_pages tool | Small |
| 5 | **My trip link** (no account): base + saved + dates encoded in a URL. Open it on any device, send it to the family WhatsApp, it rebuilds your trip: nearest beach, supermarket, bus stop, duty pharmacy for your dates, events during your stay, month weather | Fixes device-only storage and Facebook in-app loss; gives people a reason to share | Growth role: iPhone storage split; FB is ~55% of arrivals | store.ts, SavedList, base, events, duty rota, OG cards | Medium |
| 6 | **Car-free Cyprus from your hotel**: every place and beach marked "direct bus", "one change" or "car or tour only" from your base, on one map and as a filter | The question every no-car visitor has, answered for their exact hotel | [S1], [S8], [S2]; "Where to stay without a car" is a top Google landing | direct.ts, bus_times, base, places, attractions | Medium |
| 7 | **Island status for residents**: one page and homepage tile: warnings, tonight's pharmacies, this week's fuel, planned power and water cuts, strikes, road closures, holiday shop opening | A reason for residents to open the site weekly | [S12], [S13], [S3] | Island Updates pipeline and review page, duty, fuel, WarningBar | Medium |
| 8 | **Open this season**: winter open/closed flags for hotels, waterparks, beach bars and attractions, from operators and the community, shown on lists and used by Aphrodite | Stops winter visitors walking to shut places | [S7]; Ask "Is the waterpark open?" | attractions notice field, Aphrodite seasonal rule, community | Medium (data effort) |
| 9 | **Locals' picks**: turn recurring Facebook group questions ("best meze in Paphos", "quiet beach for toddlers") into short, sourced answer pages that show what members recommended, linked back to the thread; picks show as a quiet badge on listings | The judgement registers can't give; uniquely ours | Organic Ask "Dinner with a view tonight?"; eat-drink scores 5/10 for this reason | 3,842 listings, guides format, FB group, Updates review page (approve/edit/skip) | Medium to large (moderation) |
| 10 | **Today, from your base**: one homepage card that combines 1-3: best beach today, next bus from your stop, last bus back, what's on near you tonight, tonight's pharmacy | The site understands your situation; the brief's core ask | The sum of the above | HereCard, base, NowTiles | Medium, after 1-3 |

**My recommendation for the signature** [OPINION]: **"Today, from your hotel"**, built in this order: Last bus back, Calm water today, Arrival card, then the combined card. Reasons: (1) each piece answers a question people demonstrably ask; (2) each is deterministic code over data we already hold, so it works when Aphrodite is down and makes Aphrodite better as a tool; (3) none of Google Maps, Pame, Tripadvisor or Visit Cyprus combines a guest's hotel, the bus timetable, the wind and the duty rota; (4) it gives Facebook posts something to link to that changes daily ("Calmest beaches today on the east coast"). My Trip link (5) is the growth companion and should follow straight after.

What I'd measure: share of sessions that set a base (today: 9 "Staying here" events in a week, effectively 0%); return visitors within 7 days among base-setters vs not; taps on Last bus back and Calm water; Facebook click-throughs on daily condition posts; Ask questions per real visitor once test traffic is filtered out.

## 8. Disagreements with likely consensus

1. **Aphrodite is not yet the thing to bet the homepage on.** The team is likely to say "make Aphrodite the intelligence layer" (and the brief invites it). The evidence says the deterministic features (base, direct buses, where am I) are what currently work, and real Ask use last week was about 10-15 people. Keep the Ask-first hero, but the next investments should be tools and data Aphrodite calls (conditions, last bus, hours) rather than more prompt rules. When the API is off, the hero currently sends people to Facebook: that fallback should be search and the one-tap answers. [OPINION on EVIDENCE]
2. **Don't chase Google with more thin pages.** Google is 2% of traffic; Facebook is ~55%. 3,000 thin restaurant listings and 38 thin distance pages won't change that and risk a quality signal. I agree with SEO on airport hubs and route pages, but the growth lever this quarter is Facebook arrivals going deeper (set a base, save, share), not page count. [EVIDENCE: Vercel referrers]
3. **Real-time buses aren't the moat any more.** The official Pame app now does real-time arrivals and journey planning (Sept 2026, [S9]). Our edge is the tourist framing: from your hotel, which side of the road, where to get off, last bus back. Don't spend on making live delays more elaborate. [EVIDENCE]
4. **"Every licensed business" is a trust asset, not a visitor asset.** Completeness is right for Aphrodite and for trust. For visitors, a list of 601 licensed places in Paphos doesn't help them choose. The fix is a thin judgement layer (community picks, a few editor lines per area), not more fields from registers. [OPINION]
5. **Delete or hide empty surfaces before building new ones.** /experiences, /makers sample, /stories placeholder (indexable) and "Chapter in progress" labels make a premium product feel unfinished. That's quicker and cheaper than any redesign. [OBSERVED]
6. **Fix analytics before deciding anything from them.** "Ask" (695) and "Partner shown" (211) are inflated by the daily check and test batteries running against production. Filter by a header or send test runs to a preview URL, or every growth and partner conversation starts from wrong numbers. [EVIDENCE]
7. **I'd resist a homepage redesign.** The fold works on a phone [OBSERVED screenshot]. The problem is below it (13 sections, overlap with Explore) and that it ignores the base. Trim and personalise; don't redesign. [OPINION]
8. **Where I disagree with earlier work by the lead:** the "Staying at Olympic Lagoon" demo should disappear once a real base exists; Buses deserves a top-level place (it's one of the best tools and sits only in the phone menu); /practical and /living-in-cyprus are dead ends with 2-3 links; partner pages trap visitors with no way back. All four are small fixes.

## Files
- /home/claude/research/inventory.md (master inventory)
- /home/claude/research/findings/scores-product.csv (444 rows)
- /home/claude/research/findings/product.md (this file)
- /home/claude/research/work-product/ (scripts and raw outputs), /home/claude/research/shots/product/ (screenshots)
