# Visitor journeys: psychology and behaviour (role: journeys)

Researcher: travel behaviour lead (Maya's lens: "who is this for, on which day of their trip?").
Method: 13 journeys run for real on the production build (`next start -p 3209`), Playwright, iPhone viewport 390x844, touch, Safari user agent, geolocation mocked where the visitor is on the ground. Run on Tuesday 1 December 2026, 19:50 to 22:00 UTC (21:50 to midnight Cyprus time, so evening situations are real, not invented). Scripts: `/home/claude/research/scripts/journeys/`. Screenshots: `/home/claude/research/shots/journeys/<journey>-<step>.png` (113 files). Diagrams for the five most important journeys: `/home/claude/research/findings/journey-{2,5,6,12,13}.mmd`, rendered to `/home/claude/research/shots/journeys/journey-{n}.png`.

Labels: [OBSERVED] seen on the local production build, with the screenshot or URL. [EVIDENCE] from data or an external source I opened. [OPINION] my judgement.

Known local limits respected: Commons photos are blank locally, Aphrodite has no key locally (she answers "The assistant isn't switched on yet"), so for her I judge from `src/lib/ask/tools.ts` and `src/app/api/ask/route.ts`.

---

## 0. What the visitors actually do today (behavioural evidence from our own analytics)

Vercel Web Analytics, 24 Nov to 1 Dec 2026, production [EVIDENCE]:

- Devices: 328 mobile visitors vs 63 desktop (84% of visitors, 82% of page views on phones).
- Referrers: facebook.com + lm./m./l.facebook.com = about 220 visitors and about 246 page views, so **a Facebook visitor sees about 1.1 pages and leaves**. Google sent 8 visitors. Direct/unknown 229 visitors with 2,074 views (includes our own testing; CY alone shows 157 visitors and 1,697 views, so treat as inflated).
- Facebook landing pages: `/` (45), `/beaches` (42), `/destinations/paphos` (38), `/guides/cyprus-buses-for-visitors` (31), `/places/makronissos` (15), `/updates/snow-on-troodos-first-of-the-season` (15), `/guides/cyprus-in-winter` (11).
- Countries: CY 157, GB 123 (2.6 pages each), US 66, then SE, AU, IE.
- Events: Ask 695 from 49 visitors (heavily our own testing), Partner shown 211, Beaches area 92, Next buses 19, Staying here 11, Map 12, Install shown 14 / accepted 2 / dismissed 4, Direct buses 3, Where am I not yet visible (live 1 Dec).

What this means [OPINION]: the audience is mainly phone users arriving from a single Facebook link, reading one page, and leaving. The single most valuable behaviour change is **the second page view**: every landing page must anticipate the next question in the first two screens. That theme runs through every journey below.

---

## 1. Behavioural research and what it implies for us

Sources I opened:

1. **Expedia Group Path to Purchase (2023)**, reported by Hospitality Net: travellers spend 303 minutes with travel content in the 45 days before booking, view about 141 pages, peak at 25 page views on the booking day; **59% had no fixed destination, or were weighing several, when they first decided to travel (62% of UK travellers undecided)**; 58% use social media, 77% of them for inspiration. https://www.hospitalitynet.org/news/4117478.html [EVIDENCE]
   - Implication: the "Paphos or Protaras?" question (journey 2) is the majority state for UK planners, and social media is where they start. We have no page that answers it. The Facebook landing page has to help them choose, not just describe one area.
2. **Google, "How micro-moments are reshaping the travel customer journey"** (Think with Google PDF): four moments: dreaming, planning, booking, experiencing. 60% of destination-information searches on mobile; "best time to visit" searches on phones up 50% YoY; **85% of leisure travellers decide on activities only after arriving**; "places to eat near me" searches doubled; travellers use mobile sites slightly more than apps in destination, only 23% downloaded their most-used travel brand's app; **67% feel more loyal to a company that shares useful information during their trip**. https://www.thinkwithgoogle.com/_qs/documents/59/micro-moments-reshaping-travel-customer-journey-b.pdf [EVIDENCE, 2016 data, direction still valid]
   - Implication: our on-trip tools (Where am I, Around, Direct buses, duty pharmacies) are aimed at the moment where most decisions happen, and a mobile web app (not a native app) is the right vehicle. Loyalty comes from being useful during the trip, which supports the install prompt and Island Updates.
3. **Phocuswright, "The in-destination experience begins early" (2018)**: two in five travellers research activities before even booking flights or hotels; four in five did a tour, activity, ticketed event or attraction on their last trip. https://www.phocuswright.com/Travel-Research/Research-Updates/2018/The-In-Destination-Experience-Begins-Early [EVIDENCE]
   - Implication: "things to do" content sells the destination during dreaming, not only on the trip. Our things/experiences layer is the thinnest part of the site (experiences: zero; /things/family misses 17 of 18 family attractions).
4. **Choice overload, Scheibehenne, Greifeneder and Todd (2010), meta-analysis of 50 experiments**: the mean effect of "too many options" is virtually zero, with large variance. https://ideas.repec.org/a/oup/jconrs/v37y2010i3p409-425.html [EVIDENCE]
   **Kellogg Insight summary of the later meta-analytic work (Chernev, Böckenholt and Goodman; McShane and Böckenholt)**: overload appears when four things combine: complex choice sets (no dominant option, poor organisation), hard tasks (time pressure), **preference uncertainty** (not knowing what you want), and a goal of **making a final decision** rather than browsing. https://insight.kellogg.northwestern.edu/article/what-predicts-consumer-choice-overload [EVIDENCE]
   - Implication: long lists are not the problem by themselves. Our problem pages combine all four conditions: a first-time visitor (uncertain preferences) choosing where to stay (final decision) from 134 unranked licensed names (no dominant option) on a phone. That is exactly where `/stay/paphos` (21.6 screens) and `/eat-drink/paphos` (601 names) fail. The fix is a dominant option or a filter by situation, not fewer records.
5. **Nielsen Norman Group, "Trustworthiness in web design: 4 credibility factors"**: design quality, upfront disclosure, comprehensive correct and current content, and connection to the rest of the web (independent reviews and social presence beat self-praise). https://www.nngroup.com/articles/trustworthy-design/ [EVIDENCE]
   - Implication: our sources-on-every-fact habit and "Advertising partner" labels are real trust assets. Things that break trust I observed: empty "Featured spot / Feature your business" boxes on a visitor's own hotel page, "Chapter in progress" on half the destinations, an empty Stories page, "Opening hours aren't confirmed" on a hotel, and a guide that contradicts its own place page about buses. And the strongest external trust signal we own, a 300,000-member community, is barely visible on landing pages.

Trip phases mapped to our journeys [OPINION]:

| Phase | Journeys | Our current strength |
|---|---|---|
| Dreaming | 1, 2, 10 | Weak: describes areas, never helps choose |
| Planning | 2, 3, 4, 11 | Medium: hotels near beaches, airport guides, weather by month |
| Booking | 11 | Absent by design (no booking); hotel pages give no website path |
| On trip, first evening | 5, 13 | Strong tools, poorly sequenced |
| On trip, moving around | 6, 7 | Strongest data on the site (timetables, direct buses), one dangerous gap |
| On trip, filling a day | 8, 9 | Good data (events, winter), weak ranking by where you are |
| Sharing | 12 | Share buttons exist; little reason to come back |

Local vs tourist needs [EVIDENCE from analytics + OPINION]: CY is the biggest country by views. Residents want "this weekend near me", fuel, pharmacies, warnings, and things they haven't done; tourists want "is it worth it, how do I get there, what's near my hotel". The same page can serve both if it sorts by where the person is. Today almost every list sorts A to Z or by area, not by the person.

---

## 2. The 13 journeys

Each journey: who, step log (taps and screens counted from the scripts), friction, where we anticipated and where we didn't, best possible journey using existing data, and a score for the journey as a whole.

### Journey 1. Considering Cyprus, not booked (dreaming)
**Score: 4/10**

- **Who**: Sarah, 38, Manchester, on the sofa on a December evening, phone, half-term in mind. Mood: curious, low commitment, will leave the moment it feels like homework.
- **Entry**: Google "Cyprus in March weather" lands on `/weather/march` (title matches: "Cyprus in March: weather, sea temperature and what to expect").
- **Steps**:
  1. Lands (1-1). Clear answer in the first screen: 19 to 20°, sea 17°, 8 hours of sun. Good. [OBSERVED]
  2. Three "good for" pills: "Walking and hiking", "Sightseeing", "Quieter beaches and sights". They look like buttons but are plain `<span>`s (`src/app/weather/[month]/page.tsx` line 41). Tapping does nothing. [OBSERVED]
  3. Area table: the Rainy days and Sun columns are cut off at 390px. [OBSERVED 1-1]
  4. Scrolls 4.8 screens. FAQ answers are good ("Only if you like it bracing").
  5. Page ends at "Cyprus in February / All guides / Cyprus in April" (1-3). No "where to go in March", no Green Monday (15 March 2027, guide exists at `/guides/green-monday-and-kataklysmos-2027`), no events, no link to Know before you go.
  6. To find "which area suits me" she would need: menu, Practical info, Know before you go, then scroll about 7 of 15 screens to "Which area suits your trip" (1-5). Realistically she never gets there.
- **Taps/scrolls to a useful outcome**: weather answered at 0 taps; "where should we go" not reached in under 3 taps + 12 scrolls.
- **Anticipated**: weather facts, packing. **Missed**: the next two questions, "where should we stay" and "what's on then".
- **Best journey (existing data)**: month page adds (a) one line per month from `knowledge.json` "when" and "areas" ("In March, Paphos and Limassol are a degree warmer; Troodos still cold"), (b) "In March" events and holidays from `events.json` and the holiday guide, (c) make the pills link to `/things/nature`, `/must-see`, `/beaches`, (d) a "Which area suits you?" card linking to a short version of the areas facts. Saves about 3 taps and 12 scrolls, and turns a weather page into a planning entry.

### Journey 2. Choosing between Paphos, Protaras, Ayia Napa (dreaming/planning)
**Score: 3/10**. Diagram: `journey-2.mmd` / `shots/journeys/journey-2.png`.

- **Who**: UK couple with a 6-year-old, planning May. Torn between Paphos (culture) and Protaras (beach). Preference uncertainty is high: the classic choice-overload condition.
- **Entry**: our Facebook post to `/destinations/paphos` (the third most common Facebook landing).
- **Steps**:
  1. First screen is a full-bleed photo plus "Paphos" (2-1). The sentence that helps (stay by the harbour for the waterfront) starts under the fold. Nowhere does the page say who Paphos suits, although `knowledge.json` already holds "For culture and history, base yourself in Paphos". [OBSERVED]
  2. 11.5 screens. Beaches A to Z: Alykes, Anaoulionas, Coral Bay, Faros, Geroskipou, Hidden Beach (2-3). Coral Bay, the one most families want, is third by accident of the alphabet.
  3. Wants to compare: the menu has Explore, Must-see, Beaches, Where to stay, Eat and drink, Around you, Saved, Buses, Essentials, Practical info, but **no Destinations** (2-5).
  4. Search "paphos or protaras": search is name-only and does not read `?q=` (`src/app/search/page.tsx` has no params). [OBSERVED 2-4]
  5. Back, Explore tab, "Pick an area", Protaras (2-8, 2-6): another 10-screen page in a different order.
  6. `/stay` index ranks areas by number of licences (137 Ayia Napa, 134 Paphos...) (2-7). Quantity, not suitability.
- **Taps**: 6 taps and about 25 scrolls, no answer. Realistic outcome: leaves for TripAdvisor or asks in the Facebook group.
- **Anticipated**: nothing about the choice. **Missed**: the main question this visitor has (59% of travellers start undecided, Expedia).
- **Best journey**: (1) every destination page opens with a one-line "Best for" from `knowledge.json` sec `areas` and two chips "Compare with Protaras / Ayia Napa"; (2) a compare view built from data we already hold: month weather and sea (`climate.json`), beaches with lifeguards/playgrounds (`pois.json`), the no-car fact (`knowledge.json`), airport drive time (`distances.json`), hotels near the best beach (`hotelsNear.ts`), 3 must-sees each; (3) save both to Saved and share. 2 taps to an answer instead of not getting one. [OPINION: the single highest-value new page for the dreaming phase; needs the panel because it is a new kind of page.]

### Journey 3. Family with young children (planning)
**Score: 5/10**

- **Who**: parents of a 3- and a 6-year-old, booking for July, worried about heat and boredom. Want shallow water, lifeguards, things for rainy or too-hot afternoons.
- **Entry**: Google "Cyprus with kids" lands on `/guides/cyprus-with-kids` (3-1).
- **Steps**:
  1. Quick answer: WaterWorld, Parko Paliatso, Ocean Aquarium. Good, short. [OBSERVED]
  2. The Ocean Aquarium is named but **not linked**, though `/listing/att-ocean-aquarium` exists with hours, phone and direct buses. [OBSERVED]
  3. "Find family days near your hotel" goes to `/things`, a generic index, not near any hotel. [OBSERVED link list]
  4. `/things/family` (3-4) shows 9 places (Nissi, Fig Tree Bay, Tombs of the Kings...) plus WaterWorld. `attractions.json` has **18** family attractions (aquarium, Pafos Zoo, Limassol Zoo, Camel Park, Fasouri Watermania, Aphrodite Waterpark, Golden Donkeys Farm, Planetarium, Play4Kidz, Bubble Park, Fun Factory...) with pages. They are absent from the family hub. [OBSERVED + data]
  5. `/beaches`, Protaras, "Kids' playground": 3 beaches in two taps (3-5). Excellent. [OBSERVED]
  6. Fig Tree Bay place page (3-6): facilities list, hotels near, Aphrodite question "Is Fig Tree Bay good for kids?". Strong.
  7. "Hotels near Fig Tree Bay": names and walking times, but no family signals (we have no amenity data, fairly).
- **Taps**: about 6 taps, 10 scrolls to a beach and a shortlist of hotels by walk time. Family attractions mostly missed.
- **Anticipated**: lifeguards, playgrounds, calm water. **Missed**: "what do we do at 2pm when it's 34°" (indoor list exists in `src/lib/indoor.ts` and /winter but is not offered on summer family pages), zoo/waterpark distances from the chosen base, the "families: Protaras and Ayia Napa work best" fact.
- **Best journey**: kids guide links every family attraction and ends with "Set your hotel to see family days by drive time"; `/things/family` built from `attractions.json` kind family + beaches with playgrounds, sorted from base; beach pages add "Family days nearby" (aquarium 4 km from Fig Tree Bay). Saves 3 to 4 taps and surfaces 17 places we already hold.

### Journey 4. A couple looking for premium experiences
**Score: 2/10**

- **Who**: couple in their 40s, 5-star in Ayia Napa, anniversary, want a special dinner with a view, a sunset on the water, a wine afternoon. Willing to spend; allergic to tourist traps.
- **Entry**: Google "best seafood restaurant Ayia Napa" lands on `/eat-drink/ayianapa`, taps Fish and seafood (4-1, 4-2).
- **Steps**:
  1. Result: 4 licensed places, closest first: Ocean Basket, Queen Vic Inn, Vassos Psarolimano, Fish House (4-2). No view, price, hours, photo or reason. [OBSERVED]
  2. Page footer on the area page: "Our own picks of the best beach clubs, rooftops and tavernas are coming soon." [OBSERVED]
  3. Search "sunset": three restaurants with Sunset in the name and a hotel (4-5). Search "romantic": nothing. Search "boat trip": "Nothing found. Try a shorter part of the name." and an empty page (4-6). [OBSERVED]
  4. The CY Cruises partner page (small-group sunset sails, 4-7) exists but is unlisted and unreachable from search. Only Aphrodite's `boat_trips` tool knows it.
  5. `/wine` is good reference material (seven routes) but has no "one perfect afternoon" plan, booking or tasting times.
  6. `/experiences/*`: none exist (`content.json` EXPERIENCES is empty, none in the sitemap).
- **Taps**: 5 taps, then a dead end. Time to a useful outcome: never.
- **Anticipated**: nothing premium. **Missed**: everything this visitor values. The register is a list of who is licensed, not who is good.
- **Best journey**: (1) search falls back to "Ask Aphrodite: boat trip" on no result and maps intents (boat, sunset, cruise) to the partner page, labelled; (2) 5 hand-picked places per area with a one-line why (from the Facebook community, which is where locals recommend); (3) a "Sunset" set built from data we have: sunset time (already on home tiles), west-facing places (Aphrodite's Rock, Cape Greco), the partner sunset sail, and a wine route. [OPINION: this is the journey closest to The One Experience's commercial strengths; it needs curation, not more data.]

### Journey 5. Just arrived at the hotel (first evening)
**Score: 6/10**. Diagram: `journey-5.mmd` / `shots/journeys/journey-5.png`.

- **Who**: family of four, just checked in at Capo Bay, Protaras (geolocation 35.0125, 34.0580), 21:50 on a Tuesday, no car, kids hungry, needs milk and nappies.
- **Entry**: homepage (from a Facebook bookmark or an installed icon).
- **Steps**:
  1. Home (5-1): Ask box and four chips, Where am I below. Island tiles say "18 pharmacies, sunset 16:32 Ayia Napa, unleaded €1.617": none of these is about this family. [OBSERVED]
  2. Tap Where am I (5-2, 5-3): "You're in Protaras, near Fig Tree Bay. Bus 102 in 1 min, 150 m away." Fast and accurate. The result expands mostly below the fold, so the tap seems to do little until you scroll. [OBSERVED]
  3. Tap "What's around here": lands on the **Fig Tree Bay beach page** (5-4), with Why go, facilities, buses. "Around here" is 3 screens down. The visitor asked about around themselves, not about a beach. [OBSERVED]
  4. Supermarket shown: Tony's Supermarket, 5 min walk. Open at 22:00? Unknown (no hours).
  5. Around you tab (5-7): asks "Where are you staying?" and offers towns, but **no "use my location"** on this tab. Type "Capo Bay", tap (5-8).
  6. `/listing/cy-00561/around` (5-9 to 5-11): "Closest to Capo Bay": Fig Tree Bay 2 min, restaurant 1 min, Best Buy 3 min, pharmacy 3 min, bus stop with next 101/102/703. This is the best screen on the site for this moment. [OBSERVED]
  7. Below: three empty "FEATURED SPOT / Feature your business" boxes, including "Places to stay" on the page of the hotel they are in (5-19). [OBSERVED]
  8. Taps "I'm staying here" (5-13). Back on home (5-18): a small "Staying at Capo Bay" strip, about 3 screens down, below the winter card; right under it the demo "Staying somewhere?" now shows **Cap St Georges** in Coral Bay. Two different hotels on one screen. [OBSERVED]
  9. Pharmacies on duty (5-17): weekday hours 18:30 to 22:00, it is 21:52, district not pre-opened from the base, no "closes in 8 minutes".
- **Taps**: 7 taps, about 8 scrolls, about 90 seconds to "shop 3 min away, pharmacy, bus". The base then barely changes the homepage.
- **Anticipated**: next bus, nearest everything, pharmacy shortcut on the hotel page ("Need a pharmacy tonight?", good). **Missed**: time of day (it's night), what's open, the fact that we know where they are staying.
- **Best journey**: home sees location within ~150 m of a licensed hotel and asks "Staying at Capo Bay?" (one tap, uses `here-index.json` + `businesses.json` pins); then a "Tonight near you" card: nearest food and shop, duty pharmacy for the district with time left, next bus, tomorrow's weather and sea. Remove the demo when a base exists; Where am I's "What's around here" opens `/listing/<base>/around` or an around page for the spot, not a beach page. 2 taps instead of 7.

### Journey 6. A visitor without a rental car
**Score: 5/10** (excellent data, one dangerous gap). Diagram: `journey-6.mmd` / `shots/journeys/journey-6.png`.

- **Who**: retired couple at Paphos harbour (34.7539, 32.4061), no car, want Aphrodite's Rock. Anxious about getting stranded.
- **Entry**: Google "how to get to Aphrodite's Rock by bus" lands on `/places/aphrodite-rock` (6-1).
- **Steps**:
  1. "Getting there" describes the signed parking and pedestrian approach only. [OBSERVED]
  2. Scroll to "Direct buses to Aphrodite's Rock", tap "From where I am" (6-2).
  3. Result (6-3): **631, Leaves 22:35, 58 min ride, from Paphos Harbour Station 350 m walk, get off at Petra tou Romiou then 150 m on foot**, and a second option "Leaves 07:26". Clear, location-aware, excellent.
  4. But it is 21:55. The 22:35 bus arrives at 23:33 at an unlit roadside landmark. The **last 631 back to Paphos leaves Petra tou Romiou at 19:30** (`public/data/bus/bus-6-1912.json`: 631 to Paphos Harbour Station at minutes 500, 610, 695, 915, 1015, 1170). The page never mentions a return. [OBSERVED + data]
  5. `/guides/aphrodites-rock` (6-4) says "Public transport and step-free access aren't confirmed for the site", contradicting the place page's direct-bus block. [OBSERVED]
- **Taps**: 2 taps and 2 scrolls to a bus. Fast. But the outcome could strand someone.
- **Anticipated**: the outward trip. **Missed**: the way back, which is the real fear of a no-car visitor.
- **Best journey**: each direct-bus option shows "arrive 23:33" and "last bus back 19:30"; hide outward trips with no return the same day and say "Too late for today. First bus tomorrow 07:26" plus a taxi range from `taxiRange`. Same data, one more lookup in `direct.ts`. Also share the logic with Aphrodite's `buses` tool, which has no return-trip awareness either. Fast-lane bug fix in my view [OPINION], and also on the log for data/product.

### Journey 7. Standing outside a supermarket trying to get somewhere
**Score: 5/10**

- **Who**: visitor outside Lidl Paralimni (35.0345, 33.9824) with shopping bags at 22:00, staying at Capo Bay, no car; also wondering about Nissi Beach tomorrow.
- **Entry**: home, tap Where am I (7-1).
- **Steps**:
  1. "You're in Paralimni. No bus due for a while, from C´ Paralimni Elem. School, 100 m away." No landmark ("near Lidl") and no "to where?". [OBSERVED]
  2. With Capo Bay set as base (7-4), Where am I is identical: **no "back to your hotel"** line, no taxi range home, though `direct.ts` and `taxiRange` could produce both. [OBSERVED]
  3. `/buses`, Near me (7-5): three stops with next times, but directions read "Towards Deryneia (Green Line)" and "Towards Paralimni Square Bus Station". A visitor can't tell which goes to Protaras. No destination box. [OBSERVED]
  4. Hotel page `/listing/cy-00561` has **no Direct buses block** (only place, beach and sight pages have it) (7-6). So "how do I get back to my hotel" has no answer on the site except Aphrodite.
  5. `/places/nissi`, From where I am (7-3): 102 at 22:04 from Paralimni Square 550 m walk, "8 min". The "8 min" is time until departure while the walk is about 7 min; nothing says "hurry".
- **Taps**: 5 taps to learn "maybe the 102"; no answer for the hotel. Realistic outcome: phones a taxi number from Google.
- **Best journey**: Where am I gets "Where to?" with the base as the first suggestion ("Back to Capo Bay: 102 from Paralimni Square, 550 m, leaves 22:04, or taxi about €X–Y (estimate)"). Add Direct buses to hotel pages. Plain-language direction labels ("towards Protaras and Ayia Napa") using the route's served towns, which `/buses` already prints ("Buses to Paralimni, Ayia Napa, Konnos..."). 1 tap instead of 5 plus a phone call.

### Journey 8. A local resident looking for something to do this weekend
**Score: 5/10**

- **Who**: Limassol resident (34.6786, 33.0413), Tuesday evening, planning Saturday with kids. Has seen it all; wants new and near.
- **Entry**: Explore tab, Events, This weekend (8-1, 8-2).
- **Steps**:
  1. "14 events", all Christmas. Nine near-identical village cards in A to Z order (Agros, Deryneia, Fikardou, Kakopetria...), 8.7 screens (8-3). [OBSERVED]
  2. Each says "Selected weekends and Fridays, then daily from 21 December". Is Agros open this Saturday? The card can't say. The primary button is "Add to calendar" for a six-week event. [OBSERVED]
  3. Area select, Limassol (8-4): 3 events (Agros, Kyperounta, Lofou). Not sorted by distance; location not used.
  4. Meanwhile the homepage winter card shows dated items for Saturday 5 Dec (Cap St Georges lights switch-on, a Christmas biscuit-making workshop at Statos, Paphos Flute Choir). Those come from `winter.json` and **do not appear in Events "This weekend"**, which reads `events.json` only. Aphrodite's events tool reads `events.json` too. [OBSERVED + code]
- **Taps**: 3 taps + area select + 9 screens. Saturday programme specifics never found from the Events tab.
- **Best journey**: one weekend view that merges `events.json` and `winter.json` dated items, grouped ("9 Christmas villages: open Sat and Sun: Agros, Lofou..." when the source confirms), sorted by drive time from location or base, with "Make a day of it" (village + taverna + walk from `attractions.json` nature). For residents, add a "new this week" row from Island Updates kind tourism/events. 2 taps instead of 5, with the actual Saturday answer.

### Journey 9. Someone visiting Cyprus during winter
**Score: 7/10**

- **Who**: couple staying in Paphos (geolocated at the harbour), 5 to 12 December, mild weather but a thunderstorm warning tonight; want a snow day and a rainy-day plan.
- **Entry**: Facebook to `/guides/cyprus-in-winter` or the homepage winter card; I ran `/winter` (9-1 to 9-3).
- **Steps**:
  1. "Coming up" (9-1): dated, sourced, with times. Excellent, and Statos (near Paphos) has a full Saturday. [OBSERVED]
  2. Christmas villages list, then "When it rains" with area tabs. Tab defaults to **Nicosia**, A to Z (A. G. Leventis Gallery, ARC, Centre of Visual Arts...) (9-3), for a visitor located in Paphos, about 2 hours away. One tap to Paphos fixes it. [OBSERVED]
  3. Snow on Troodos: ski lift hours, "Snow controls on the three Troodos approaches". Good.
  4. Warning bar sitewide covers tonight's storm.
- **Taps**: 1 to 2 taps, 4 screens. Good.
- **Best journey**: default the rain tab to base or location and sort by drive time; "Coming up" marks items near you; a "Snow day from Paphos" link: drive time to Troodos Square (`distances`), the mountain buses, a village lunch. Minor, high polish.

### Journey 10. A returning visitor looking for hidden gems
**Score: 3/10**

- **Who**: third trip, knows Nissi and Fig Tree Bay, wants quiet villages, walks, places locals go.
- **Entry**: home, then Explore.
- **Steps**:
  1. `/things/villages` (10-1): mostly painted churches; "Troodos Square" listed as a village. 9.7 screens. [OBSERVED]
  2. `/stories` (10-2): "Stories are on their way." An empty page linked from the footer. [OBSERVED]
  3. Search "hidden": Hidden Beach. "quiet": nothing. [OBSERVED]
  4. `/things/nature` (10-5): Cape Greco, Sea Caves, Konnos, Aphrodite's Rock: the most famous places, not hidden ones. The 32 nature trails in `attractions.json` (with length and Forestry grade) are not on this page.
  5. `/saved` (10-6): no memory of a previous trip.
  6. The "Villages worth the drive" facts exist in `knowledge.json`, shown only inside Know before you go.
- **Taps**: 5 taps, no gems.
- **Best journey**: a "Beyond the famous" set fed by data we have: the 32 trails (grade 1 easy first), the villages facts, wine routes, the less-visited painted churches, and community picks from the Facebook group ("ask the people who live here" already on home). For returners, Saved could remember "places you saved last time" (localStorage already holds it) and highlight what's new (Island Updates kind "new places").

### Journey 11. Someone arriving through a Google search
**Score: 5/10**

- **Who**: planning visitor, Google "hotels near Fig Tree Bay", lands on `/hotels-near/fig-tree-bay` (11-1).
- **Steps**:
  1. "16 licensed places to stay within 500 m of the sand, and 44 within 1.5 km. Closest first." Exactly the query. [OBSERVED]
  2. List of names with an "H" avatar, walk time, stars. No photos, no filter by stars, duplicates (two "Sunrise Gardens", one hotel and one hotel-apartments licence) (11-2).
  3. Tap Capo Bay (11-3): 4-star, address, phone, email, rooms 225, around block, "I'm staying here". **No website, no booking path**, and "Opening hours aren't confirmed yet. Check with them before you go." on a hotel.
- **Taps**: 1 tap to a hotel page, then a dead end for someone ready to book; they go back to Google or Booking.com.
- **Anticipated**: proximity, the question asked. **Missed**: the next action (see it, check it, book it).
- **Best journey**: hotel page shows the hotel's website where known and a clear "Check prices on the hotel's site"; star filter and photo on the list; drop the opening-hours line for hotels; merge duplicate licences. [OPINION: booking affiliate links are a commercial decision for Dami and the panel; at minimum, give the visitor a next step.]

### Journey 12. Someone arriving through a We Love Cyprus Facebook post
**Score: 6/10**. Diagram: `journey-12.mmd` / `shots/journeys/journey-12.png`.

- **Who**: group member in Limassol scrolling Facebook at lunch, taps the "First snow on Troodos" post. In the Facebook in-app browser, 30 seconds of attention.
- **Entry**: `/updates/snow-on-troodos-first-of-the-season?utm_source=facebook&utm_medium=group` (12-1).
- **Steps**:
  1. First screen: status "Developing", headline, standfirst, **four share buttons** (Share, Facebook, Copy link, Copy post) before the story starts. For someone who just came from Facebook, sharing back is not the first need. [OBSERVED]
  2. "What it means for you" is genuinely useful and human ("a light early fall on the peaks, not a ski season start").
  3. "Buses to Troodos Square run only a few times a day, so check the times first": the times are not shown, though `/places/troodos-square` has Direct buses. [OBSERVED]
  4. Three on-site links (snow guide, Troodos Square, weather) (12-3). Then more updates and the footer.
  5. No Troodos forecast, no drive time from where they are, no road status (the /winter page has "Snow controls"), no way to be told next time.
- **Behaviour**: analytics says Facebook visitors view about 1.1 pages. This page is good enough to read, not good enough to keep them.
- **Best journey**: put a compact "Plan a snow day" block right after the standfirst: Troodos weather now (we have the weather API), drive time from location or base, next two buses up, snow-controls link, a village for lunch. Move share to the end (or keep a single Share icon at top). Contextual "Add to Home Screen to see warnings and snow first" for repeat visitors (existing `InstallPrompt`). Target: 2+ pages per Facebook visit.

### Journey 13. Someone who begins by speaking to Aphrodite
**Score: 6/10** (judged from code; she can't answer locally). Diagram: `journey-13.mmd` / `shots/journeys/journey-13.png`.

- **Who**: family at Larnaca arrivals at 23:00 (34.8751, 33.6249), no car, staying in Protaras. Tired, time-pressured, slightly anxious.
- **Entry**: home Ask box: "Just landed at Larnaca with 2 kids, no car. How do we get to our hotel in Protaras tonight?" (13-1 to 13-4).
- **Observed locally**: sheet opens instantly, "Use where I am" offered and works ("Using where you are for this chat · Stop"). Reply: "The assistant isn't switched on yet. Try the search, or ask in our Facebook group." (expected locally).
- **What she would do (from `route.ts` and `tools.ts`)**: the system prompt forces `guides` ("Larnaca airport Protaras") and `transfer_partner` with where they're staying; base, page and location are passed as context. The airport guide is excellent (Kapnos shuttle stops in Protaras, €15 adult and €5 child, taxi rank, the partner Go Airport Transfers which covers Protaras). So the answer would likely be right. [OPINION]
- **What she would need**: (a) tonight's shuttle departures (external timetable; she can only say "check"), (b) a way to act: "Set my hotel" so tomorrow starts from the base, "Save this", "Call", (c) awareness that it's 23:00 (the bus option needs a change in Larnaca and is impractical at night; the guide says so, she must lead with shuttle or taxi), (d) for later questions, last-bus-back logic (journey 6) and `winter.json` events (journey 8), neither of which her tools have.
- **Best journey**: answers end with action chips derived from tool results: "Set Capo Bay as my base", "Directions", "Call", "Save". The next morning, home opens on the base. Fallback when the model is unavailable: a deterministic answer from the same tools for the 10 most common questions (airport, pharmacy tonight, next bus), instead of "isn't switched on yet".

---

## 3. Cross-journey patterns

1. **We know the situation but don't use it.** Location (Where am I), base (I'm staying here) and the current page are all captured, privately and well. But almost every list still sorts A to Z or by area: events, rainy-day places, essentials pharmacies, destination beaches, villages, stay. Base changes the beaches page and eat-drink sort; it doesn't change the homepage, pharmacies, events or winter. [OBSERVED in journeys 5, 7, 8, 9]
2. **Strong engines, trapped on one page type.** Direct buses exists only on place/beach/sight pages, not on hotels, not in Where am I, not on /buses. The around summary exists but Where am I sends you to a beach page instead. Family attractions have pages but not a family hub. Area suitability lives in Know before you go only. [OBSERVED 3, 5, 7, 10]
3. **The dreaming phase has no decision help.** Every destination page describes; none helps choose. Expedia's 59% undecided figure and the choice-overload research both point at the same gap. [EVIDENCE + OBSERVED 1, 2]
4. **Time of day is ignored.** At 21:52: a bus to a landmark with no return, a pharmacy closing in 8 minutes with no warning, "in 1 min" buses are right but shops show no hours, a six-week event's main button is Add to calendar. [OBSERVED 5, 6, 7, 8]
5. **Dead ends at the end of pages and searches.** Weather month pages, distance route pages, search "Nothing found", the quiz, Stories, the hotel page for a booker. The search empty state offers Aphrodite; the no-results state, where she'd help most, doesn't. [OBSERVED 1, 4, 10, 11]
6. **Directory where a recommendation is expected.** Eat and drink, stay and villages are register lists. Accurate and complete, which is a real moat, but premium and returning visitors want three good choices and a reason. [OBSERVED 4, 10, 11]
7. **Trust leaks.** Empty "Featured spot" boxes, "Chapter in progress" on 4 of 8 destinations, an empty Stories page, contradictory transport facts, pharmacies titled "Pharmacy", hotels with "opening hours aren't confirmed". Each is small; together they undercut the sources-on-everything credibility we earn elsewhere. [OBSERVED; EVIDENCE NN/g]
8. **Facebook visitors get one page.** The pages they land on (home, beaches, Paphos, buses guide, snow update) answer the post but don't hand them a next step that fits their situation. [EVIDENCE analytics]
9. **What works exceptionally well and should not be redesigned**: Where am I; the "Closest to" around summary; Direct buses from where I am; beaches filters and base sort; pharmacy rota with distance sort; Island Update writing and status badges; /winter's dated "Coming up"; the Larnaca airport guide. These are the foundation for everything below.

---

## 4. The 10 highest-impact friction fixes

Ranked by visitor impact times reach, using existing data. Lane in brackets per CLAUDE.md (fast lane goes live without asking; approval lane waits for "go live").

| # | Fix | Journeys | Data/code reused | Lane | Measure |
|---|---|---|---|---|---|
| 1 | **Last bus back** on every Direct buses option (arrive time, last return today); hide trips with no return and say "Too late today, first bus 07:26 tomorrow" + taxi range. Same for Aphrodite's `buses` tool. | 6, 7, 13 | `direct.ts`, `public/data/bus/*.json`, `taxiRange` | Fast (bug: can strand visitors) | No one-way-only suggestions after the last return; Direct buses taps |
| 2 | **Home reorganises around the visitor** once base or location is known: "Tonight/Today near you" card first (nearest food and shop, duty pharmacy with time left, next bus, tomorrow's weather); drop the demo when a base exists; offer "Staying at X?" when location is within ~150 m of a licensed hotel. | 5, 7, 13 | `HereCard`, `HomeBase`, `here-index.json`, `duty.ts`, weather API | Approval (design) | Share of home visits with a base; Staying here events; second page view rate |
| 3 | **"Where to?" in Where am I and /buses**, with the base as first suggestion ("Back to Capo Bay"); add Direct buses to hotel pages. | 5, 6, 7 | `direct.ts`, `DirectBuses`, base | Approval (UI), small | Direct buses events from home and hotel pages |
| 4 | **Search never dead-ends**: on no results, "Ask Aphrodite: <query>" button; read `?q=`; map intents (boat, sunset, cruise, romantic, kids, rain) to the right page or tool. | 4, 10, 2 | `WhereSearch.tsx`, `openAphrodite`, `boat_trips` | Fast for the fallback (bug-like), approval for intent mapping | Ask suggestion from search; search exits |
| 5 | **"Best for" + Compare on destination pages**: one line from `knowledge.json` areas at the top, chips to compare two areas, and a compare view from climate, beaches, no-car fact, airport distance, hotels near the best beach. | 1, 2, 12 | `knowledge.json`, `climate.json`, `pois.json`, `distances.json`, `hotelsNear.ts` | Approval (new kind of page) | Compare opens; destination to stay click-through; FB pages per visit |
| 6 | **Hide empty ad slots and placeholder pages** (three "Featured spot" boxes per around page, "Chapter in progress", empty /stories in the footer). | 5, 10, all around pages | Partners code | Fast for hiding empty slots [OPINION], approval for removing pages | Scroll depth on around pages |
| 7 | **Sort by the person everywhere lists appear**: events (drive time), winter rain tab default, essentials pharmacies, destination beaches (picks/Blue Flag first, not A to Z), pharmacies-on-duty district pre-opened from base. | 3, 8, 9 | `geo.ts`, base/here in sessionStorage | Mostly fast (ordering) / approval where visual | Taps to first useful item |
| 8 | **Feed hubs from the data we already hold**: `/things/family` from the 18 family attractions + playground beaches; kids guide links every attraction; `/things/nature` adds the 32 trails with length and grade; Villages from the villages facts. | 3, 10 | `attractions.json`, `knowledge.json` | Fast (facts we hold) / approval if layout changes | Family and nature hub exits to listings |
| 9 | **Merge the two event stores for "This weekend"** (events.json + winter.json dated items), group the nine villages into one card that says whether it is open on the weekend days, make Directions/"Plan the day" the main action. Give Aphrodite's events tool the same merge. | 8, 9, 13 | `events.ts`, `winter.ts`, `/api/ics` | Fast for data merge, approval for grouping UI | Weekend view exits; Add to calendar vs Directions |
| 10 | **Island Updates hand over a next step**: a compact "Plan it" block from existing data (bus times, drive time, forecast, road controls) right after the standfirst; share row moved below the story; contextual install nudge on a second visit. | 12, 9 | `updates.ts`, weather API, `DirectBuses`, `InstallPrompt` | Approval (design) | Pages per Facebook visit (now ~1.1); Install accepted |

Also small and cheap: make weather "good for" pills real links; reconcile `/guides/aphrodites-rock` with the place page on buses; title pharmacies by the registered pharmacist; drop "opening hours aren't confirmed" on hotels; add Destinations to the menu.

---

## 5. What "the platform understands the visitor's situation" means, concretely

Five signals we already capture or can derive, privately, on the phone:

1. **Where they are now** (Where am I, Use where I am; never sent or stored).
2. **Where they're staying** (base, set once; also inferable: "Staying at X?" when the phone sits near a licensed hotel at night).
3. **When it is** (time of day, day of week, season, today's warnings and events).
4. **Which phase they're in** (no base and arriving from Google UK = dreaming/planning; base set or Cyprus location = on trip; CY location for weeks = resident). Inferred, never asked in a form.
5. **What page they're on** (already passed to Aphrodite).

What the site would then do, with no new data sources:

- **Before the trip (no base, not in Cyprus)**: home, weather and destination pages lead with "which area suits you", compare, the month's events and holidays, and "Save to your trip". Lists sort by our picks, not the alphabet.
- **First evening (base set or near a hotel, after 18:00)**: home opens on "Tonight near Capo Bay": nearest food and shop, duty pharmacy with time left, next bus, tomorrow's weather and sea. No demo, no island-wide tiles first.
- **Out and about (location far from base)**: Where am I says where you are, the nearest useful thing, and "Back to your hotel: bus X at 22:04 or taxi €X–Y (estimate)". Every bus suggestion knows the last bus back.
- **Filling a day (morning, base set)**: "Today from your base": a beach suited to the wind, a family day or a museum if it rains, this weekend's events by drive time.
- **Resident (in Cyprus, no hotel base, repeat visits)**: weekend events by drive time, fuel, warnings, new places, duty pharmacy for their district; no tourist onboarding.
- **Aphrodite** uses the same five signals and every answer ends with an action (set base, directions, call, save) that changes what the site shows next.

Test of success [OPINION, measurable]: second page view per Facebook visit up from ~1.1 to 1.6+; taps to the first useful answer on the first evening from 7 to 2; zero suggested trips without a return; share of on-trip visits with a base set; Install accepted per Install shown.

---

## 6. Panel note (four voices, short)

- **Maya (journeys)**: the on-trip tools are ahead of most destination sites; the dreaming phase and the first evening sequence are where we lose people.
- **Dev**: nearly every fix above reuses data and code we already ship (`direct.ts`, `knowledge.json` areas, `attractions.json`, `winter.json`). The last-bus logic is the only new computation and it's small.
- **Lena**: the first three seconds on home after a base is set are confusing (two hotels on one screen); on Facebook landings the first thing is a row of share buttons.
- **Sam**: Facebook is almost all our traffic and it reads one page. A next step that fits the person (compare, plan a snow day, tonight near you) is the growth lever, more than new pages.
- **Strongest disagreement**: Lena and Dev on personalising the homepage. Lena worries a home that changes by situation feels unpredictable; Dev says the data is there and the cost is low. **Call**: personalise one card at the top only (Tonight/Today near you), keep everything else stable, and measure second page views. Fix 1 (last bus back) ships first regardless, as a safety fix.

---

## Files

- This report: `/home/claude/research/findings/journeys.md`
- Scores: `/home/claude/research/findings/scores-journeys.csv` (Overall visitor experience for 37 page types)
- Diagrams: `/home/claude/research/findings/journey-2.mmd`, `journey-5.mmd`, `journey-6.mmd`, `journey-12.mmd`, `journey-13.mmd`; PNGs in `/home/claude/research/shots/journeys/journey-*.png`
- Screenshots: `/home/claude/research/shots/journeys/` (numbered by journey and step; `s-*.png` are page-type survey shots)
- Scripts: `/home/claude/research/scripts/journeys/` (`h.js` helper, `j1.js` to `j13.js`, `survey2.js`)
