# International benchmarks: what the best products do, and what We Love Cyprus should take from them

Role: `benchmarks` · Date: 1 Dec 2026 · Method: web research only (WebSearch + WebFetch). Every page cited below was opened in this session. Infrastructure claims about our own site were checked in `/home/claude/welovecy` (CLAUDE.md, `src/`, `data/`).

Labels used:
- **[VERIFIED]**: I opened a page, help doc or official release that describes exactly this feature (link given).
- **[INSPIRATION]**: a concept I could not fully verify from a primary page, or an extrapolation.
- **[OBSERVED]**: seen in our code or data. **[EVIDENCE]**: supported by a source or analytics. **[OPINION]**: my judgement.

Context from other roles that shaped the ranking (from `/home/claude/research/log.md`): Facebook is ~96% of known referrers and FB visitors view ~1.1 pages each; Google sent 8 visitors in 8 days; 68% of pageviews are iOS. So the most valuable benchmarks are the ones that turn a single Facebook landing into a second useful action, and the ones that make a page worth sending back into WhatsApp and Facebook.

---

## 1. The headline: the competitive landscape moved in November 2026

- **[VERIFIED]** Google announced on 16 Nov 2026 that **Ask Maps** (Gemini conversational search inside Google Maps) is "expanding to 30+ countries across Europe", with trip itineraries that carry "Know Before You Go" tips plus real-time weather and parking per stop. Source: [Google blog, Ask Maps is coming to Europe](https://blog.google/products-and-platforms/products/maps/ask-maps-is-coming-to-europe/); [PPC Land write-up](https://ppc.land/google-maps-starts-taking-questions-in-30-plus-european-countries/) confirms no country list was published. **Whether Cyprus is included is unconfirmed.**
- **[VERIFIED]** Ask Maps answers come "as a conversation with a customized map", draw on saved places and past searches, and offer actions (book, save to list, share, navigate). Source: [Google blog, 12 Mar 2026](https://blog.google/products-and-platforms/products/maps/ask-maps-immersive-navigation/).
- **[VERIFIED]** Mindtrip now powers "Norway by Locals" for Norway's destination organisations (14 Oct 2026), and Swiss tourist boards run "AI Local Guides" on curated board content. Sources: [Mindtrip press](https://mindtrip.ai/press/mindtrip-partners-with-norway-by-locals-to-power-ai-driven-discovery-across-norways-29-destination-regions), [Lucerne Business](https://www.lucerne-business.com/en/news/swiss-tourism-organizations-launch-ai-local-guides-17011).

**[OPINION]** "An AI that answers questions about places" is no longer a differentiator. Google will answer "best beach near Protaras" for free inside the app people already have. Aphrodite wins only on what Google cannot answer well from reviews: tonight's duty pharmacy, which side of the road the bus goes from and whether it goes direct, licensed status from official registers, official bathing water classification, the weekly official fuel figure, official warnings and closures, and the Facebook community's own knowledge. Every recommendation below leans on that list (Dev's question: "what can only we answer?").

**[EVIDENCE]** The trust gap is real and growing: in an Aug 2026 survey of 1,000 US travellers, 1 in 6 AI users were sent to a place, tour or activity that did not exist, 27% got wrong prices, hours or details, and 31% would follow friends or family for a free afternoon versus 9% who would follow AI. Source: [Greetwell survey via Stacker, Sep 2026](https://stacker.com/stories/travel/survey-ai-hallucinated-travel-destinations-1-6-users). This is the opening for a guide that is visibly grounded in official records and a real community.

---

## 2. Summary table (46 discoveries)

Infra: **Y** = we already have what's needed, **P** = partly, **N** = new system. Value and effort are [OPINION], scored for Cyprus visitors and our current data.

| # | Product: specific feature | Status | Infra | Visitor value | Effort |
|---|---|---|---|---|---|
| 1 | Google Maps: Ask Maps, answer as conversation + custom map + actions | [VERIFIED](https://blog.google/products-and-platforms/products/maps/ask-maps-immersive-navigation/) | P | High | M |
| 2 | Google Maps: "Know before you go" tips on place pages | [VERIFIED](https://blog.google/products-and-platforms/products/maps/holiday-gemini-tips-new-explore-tab/) | P | High | M |
| 3 | Google Maps: Explore tab with curated lists from publishers and local influencers | [VERIFIED](https://blog.google/products-and-platforms/products/maps/holiday-gemini-tips-new-explore-tab/) | N | Med | L |
| 4 | Google Maps: collaborative lists with emoji voting | [VERIFIED](https://blog.google/products/maps/google-maps-updates-november-2023/) | P | High | S-M |
| 5 | Google Maps: popular times, no estimate when data is too thin | [VERIFIED](https://blog.google/products/maps/maps101-popular-times-and-live-busyness-information/) | N | Med (as principle: High) | - |
| 6 | Google AI Mode: Canvas plans, places ordered by travel time from your hotel | [VERIFIED](https://blog.google/products-and-platforms/products/search/agentic-plans-booking-travel-canvas-ai-mode/) | Y | High | S-M |
| 7 | Google Immersive Navigation: arrival help (entrance, parking, side of street) | [VERIFIED](https://blog.google/products-and-platforms/products/maps/ask-maps-immersive-navigation/) | P | Med-High | S |
| 8 | Apple Maps: publisher Guides that auto-update in "My Guides" | [VERIFIED](https://support.apple.com/guide/iphone/explore-new-places-with-guides-iph4c213d62d/14.0) | P | Med | M |
| 9 | Apple Maps: Look Around street-level preview | [VERIFIED](https://www.macrumors.com/how-to/use-look-around-in-maps) | N | Low-Med | - |
| 10 | Airbnb: public host Guidebooks, shareable and printable | [VERIFIED](https://www.airbnb.com/help/article/249/what-s-a-guidebook) | Y | High (distribution) | M |
| 11 | Airbnb 2025 app: Trips tab as one itinerary of stay + experiences + services | [VERIFIED](https://news.airbnb.com/product-releases/airbnb-2025-summer-release/) | P | Med | L |
| 12 | Wanderlog: route lines, travel time between stops, route optimiser, offline | [VERIFIED](https://apps.apple.com/us/app/wanderlog/id1476732439) | P | Med-High | M |
| 13 | Tripadvisor AI assistant: side-by-side on a map, day plans, saving needs sign-in | [VERIFIED](https://www.tripadvisor.com/AIAssistant) | P | Med | M |
| 14 | Booking.com: Smart Filter (plain words become filters) and Property Q&A | [VERIFIED](https://www.hospitalitynet.org/news/4124415/bookingcom-enhances-travel-planning-with-new-ai-powered-features-for-easier-smarter-decisions) | P | High | M |
| 15 | Expedia Romie: assistant joins the WhatsApp/iMessage group chat | [VERIFIED](https://skift.com/2024/06/04/what-it-means-to-add-expedias-travel-assistant-romie-to-your-group-chat) | N | Med | L |
| 16 | Mindtrip "Start Anywhere": paste a TikTok, Reddit post or screenshot, get places | [VERIFIED](https://techcrunch.com/2024/07/31/travel-startup-mindtrips-new-feature-lets-you-build-an-itinerary-from-a-screenshot-youtube-or-tiktok-video) | P | High | M-L |
| 17 | Mindtrip x Norway by Locals: DMO-grounded AI plus demand insights for partners | [VERIFIED](https://mindtrip.ai/press/mindtrip-partners-with-norway-by-locals-to-power-ai-driven-discovery-across-norways-29-destination-regions) | P | Med (commercial) | M |
| 18 | Swiss AI Local Guides: board-curated content structured for AI, one character per region | [VERIFIED](https://www.lucerne-business.com/en/news/swiss-tourism-organizations-launch-ai-local-guides-17011) | Y | Validates approach | - |
| 19 | Layla: swipeable personalised destination videos | [VERIFIED](https://apps.apple.com/app/id6447275100) | N | Low | L |
| 20 | Visit Norway Fairytale Finder: family road-trip stops along a route (and its download failure) | [VERIFIED](https://www.thinkdigital.travel/cases/form-function-and-engagement-visit-norways-fairytale-finder) | P | Med | S-M |
| 21 | SafeTravel Iceland: alerts first, conditions map, travel plan, 112 | [VERIFIED](https://safetravel.is/) | P | Med-High | M |
| 22 | Japan "Safety tips": official alerts, phrase cards, hospitals that accept foreigners | [VERIFIED](https://apps.apple.com/us/app/safety-tips/id858357174) | P | Med | M |
| 23 | Kyoto congestion forecast with live cameras | [VERIFIED](https://kyoto.travel/en/info/maps-apps/congestion.html) (details thin) | N | Med | L |
| 24 | CopenPay: green actions unlock perks at partners, honour system | [VERIFIED](https://www.visitcopenhagen.com/copenpay), [NatGeo](https://www.nationalgeographic.com/travel/article/copenpay-program-copenhagen) | P | Med (commercial) | M |
| 25 | AllTrails: wrong-turn alerts, offline maps, conditions overlays, busyness heatmap | [VERIFIED](https://support.alltrails.com/hc/en-us/articles/37213407013908-Wrong-turn-alerts), [PopSci](https://www.popsci.com/gear/alltrails-peak-subscription-hiking-app/) | P | Med | M |
| 26 | Komoot Highlights: community spots with insider tips, only after visiting | [VERIFIED](https://www.komoot.com/help/highlights) | P | High | L |
| 27 | Atlas Obscura: nearby wonders map, lists, "Been There" tracking | [VERIFIED](https://apps.apple.com/us/app/id1563250221) | P | Med | S-M |
| 28 | Spotted by Locals: named local "Spotters" | [VERIFIED](https://spottedbylocals.com/app) | P | Med | M |
| 29 | Time Out: anonymous, pays its own way, does not publish what it doesn't like | [VERIFIED](https://www.timeout.com/how-we-review) | Y | Med (trust) | S |
| 30 | Secret London: social-first "this weekend" guides, 5m followers | [VERIFIED](https://secretldn.com/about-us/) | Y | High | S-M |
| 31 | Culture Trip: 90,000 pieces of content, $155m raised, repeated pivots, sold | [VERIFIED](https://skift.com/2024/02/29/culture-trips-final-pivot-sells-to-u-s-news-after-raising-155-million) | - | Anti-pattern | - |
| 32 | GetYourGuide / Headout: free cancellation 24h, pay later, offline tickets, instant confirmation | [VERIFIED](https://apps.apple.com/us/app/id705079381), [Headout](https://apps.apple.com/app/id899327000) | P | Low-Med | S |
| 33 | Polarsteps: automatic trip tracking (<4% battery), Travel Book | [VERIFIED](https://polarsteps.com/travel-tracker) | N | Low-Med | L |
| 34 | Citymapper: saved places one tap with live journey time, ETA sharing | [VERIFIED](https://econsultancy.com/six-features-to-appreciate-about-citymappers-ux/) | Y | Very high | M |
| 35 | Citymapper: "More trips in the next hour" and "tight transfer" tag | [VERIFIED](https://citymapper.com/news/2571/) | Y | High | S |
| 36 | Rome2Rio: every mode side by side with duration and price estimate | [VERIFIED](https://help.rome2rio.com/en/support/solutions/articles/22000280935) | Y | High | S-M |
| 37 | Waze: reports decay; "Not there" shortens their life | [VERIFIED](https://support.google.com/waze/answer/13739290) | P | Med | S-M |
| 38 | Nextdoor Faves: AI summaries of real neighbour posts, with links to the source posts; emergency alerts map | [VERIFIED](https://techcrunch.com/2025/07/15/nextdoor-redesigns-app-with-ai-recommendations-local-news-and-real-time-emergency-alerts), [Nextdoor blog](https://blog.nextdoor.com/introducing-faves-harnessing-the-collective-wisdom-of-your-neighborhood) | P | Very high | L |
| 39 | Too Good To Go: heart a store, get told when a bag appears | [VERIFIED](https://toogoodtogo.com/how-does-the-app-work) | P | Med | M |
| 40 | Strava Local Legends: reward showing up often, not being fastest | [VERIFIED](https://www.cyclingnews.com/news/strava-launches-local-legends-feature) | N | Low (residents: Med) | M |
| 41 | Duolingo: streaks, milestone moments, streak freeze | [VERIFIED](https://blog.duolingo.com/how-duolingo-streak-builds-habit) | P | Low for visitors | - |
| 42 | Spotify Wrapped 2025: multiplayer Wrapped Party, clubs; AI features dropped after criticism | [VERIFIED](https://techcrunch.com/2025/12/03/spotifys-2025-wrapped-becomes-a-multiplayer-experience) | P | Med-High (sharing) | M |
| 43 | Flighty: delay prediction hours early, live activity, private sharing with friends | [VERIFIED](https://apps.apple.com/us/app/id1358823008) | P | High (buses) | M |
| 44 | Partiful: one link, RSVP with a phone number, no app for guests | [VERIFIED](https://help.partiful.com/hc/en-us/articles/26526377667739-Why-use-Partiful) | P | Med-High | S-M |
| 45 | Arc Search "Browse for Me": builds a page instead of links, but can't be shared | [VERIFIED](https://techcrunch.com/2024/01/28/arcs-new-iphone-browser-wants-to-be-your-search-companion) | P | High | M |
| 46 | Swim Guide: green/red/grey water status, grey when data is old, shows who tested and when; Blue Flag is not water quality | [VERIFIED](https://www.theswimguide.org/about) | Y | High | S |

Also used: Notion template gallery (public page you can duplicate) [VERIFIED](https://www.notion.com/help/how-to-submit-a-template); Swisstainable levels as a filter [VERIFIED](https://www.myswitzerland.com/en/planning/about-switzerland/sustainability/swisstainable-service-providers); Time Out Best of the City awards [VERIFIED](https://www.timeout.com/usa/things-to-do/how-time-out-editors-chose-the-best-of-the-city-award-winners-2026); Visit Norway round trips by public transport [VERIFIED, thin](https://www.visitnorway.com/plan-your-trip/round-trips/); Switzerland Tourism data/AI relaunch [VERIFIED, summary only](https://thinkdigital.travel/cases/switzerland-tourism-transforming-the-dmo-website-through-data-ai).

---

## 3. Discoveries in detail

Format per item: **What** (the feature and interaction) · **Why it's exceptional / problem / why people engage** · **Our infrastructure** · **Cyprus adaptation and how to do better**.

### A. Maps and location intelligence

**1. Google Maps Ask Maps** [VERIFIED](https://blog.google/products-and-platforms/products/maps/ask-maps-immersive-navigation/)
- What: tap "Ask Maps", ask in plain words ("public tennis court with lights I can play at tonight?"); the answer is a conversation plus a custom map, with ETAs, user tips and buttons to book, save, share and navigate. Uses your saved places (it inferred a vegan preference).
- Why: collapses search, compare and act into one surface. Engagement comes from the map being the answer, not a list of links.
- Ours [OBSERVED]: Aphrodite already returns cards and follow-ups (`src/app/api/ask/route.ts`), has "Use where I am", and has tools over buses, pharmacies, events, fuel. No map in the answer; no one-tap action row per result beyond links.
- Adapt and beat: every Aphrodite answer with 2+ places shows a small map strip (we have `MapView`) and a fixed action row per place: Save, Directions, Next bus from here, Taxi range. Beat Google on certainty: each card shows its source ("Licensed by CTO register", "Duty rota, Pharmaceutical Services") and says "we don't know" when we don't. Google's tips are synthesised from reviews; ours can be official.

**2. Google Maps "Know before you go"** [VERIFIED](https://blog.google/products-and-platforms/products/maps/holiday-gemini-tips-new-explore-tab/)
- What: a section on place pages with Gemini-written tips: how to book, secret menu items, parking. Tap for detail. Now also attached to each stop in Ask Maps itineraries.
- Why: answers the second question before it's asked. People engage because tips feel insider.
- Ours [OBSERVED]: `knowledge.json` (68 facts) powers `/know-before-you-go` and Aphrodite's `know` tool; places and attractions can carry a `notice`; beaches have facilities, lifeguards, Blue Flag (`bf`), access notes (`acc`); listings have direct buses.
- Adapt and beat: a 3-line "Before you go" block at the top of beach, sight and trail pages, generated from fields we hold and each with a source: "Lifeguards in season (Deputy Ministry of Tourism list)", "Direct bus 101 from Paralimni, last back 19:40 (timetable)", "Closed for works until 15 Jan (Department of Antiquities)". No AI writing at runtime, so no hallucination. This is Google's best idea with our better sourcing.

**3. Google Maps Explore tab curated lists** [VERIFIED](https://blog.google/products-and-platforms/products/maps/holiday-gemini-tips-new-explore-tab/)
- What: swipe up in Explore for trending and new places plus curated lists from Viator, Lonely Planet, OpenTable and local influencers.
- Why: Google is buying editorial trust from publishers.
- Ours: N (we can't place lists in Google Maps). [INSPIRATION] Being the local publisher Google or Apple surfaces for Cyprus is a long-term goal; the route there is consistently good public lists with stable URLs (see #4, #8).

**4. Google Maps collaborative lists with emoji votes** [VERIFIED](https://blog.google/products/maps/google-maps-updates-november-2023/)
- What: share a place, Maps offers a shared list; members add spots and vote with emoji (heart = must-see, thumbs down = skip).
- Why: group trips are decided in group chats; voting turns a list into a decision.
- Ours [OBSERVED]: `SaveButton` + `SavedList.tsx` keep a local list; "Share" sends plain text lines (`name: url`) via the share sheet. Nobody receiving it sees a list page, a map or a nice preview card.
- Adapt and beat: "Share my list" creates a URL holding the ids (`/saved?l=bea-00966,cy-1234,...`, no account, no database), which opens as a proper list page with map, photos and our OG card. Friends tap "Add to my list". Voting could come later through the artifact-free route of reactions in WhatsApp itself. Beat Google: no Google account needed, works in the Facebook in-app browser, and it carries Cyprus specifics (bus, taxi range) for each place.

**5. Google popular times: no number when data is thin** [VERIFIED](https://blog.google/products/maps/maps101-popular-times-and-live-busyness-information/)
- What: busyness from aggregated, differentially private location data; "If there isn't enough data... Google doesn't publish one."
- Why it matters to us: the principle, not the feature. A product that is willing to show nothing is trusted when it shows something.
- Adapt: we can't measure crowds. Apply the rule to Aphrodite and pages: no estimate without a source (already in CLAUDE.md rules; make it visible in UI with "No official figure" states).

**6. Google AI Mode Canvas: ordered by travel time from where you're staying** [VERIFIED](https://blog.google/products-and-platforms/products/search/agentic-plans-booking-travel-canvas-ai-mode/)
- What: a side-panel plan with flights, hotels, Maps photos and reviews; restaurant and activity suggestions "optimized by travel time from where you're staying"; weigh tradeoffs ("hotel closer to brunch but farther from hiking").
- Ours [OBSERVED]: the "Staying here" base (`StartHere`, `HomeBase`, `FromBase`, `baseVerb`), `geo.ts` walk/drive minutes and `taxiRange`, `howFar`. Strong foundation.
- Adapt and beat: once a base is set, every list on the site (beaches, eat-drink, must-see, events) sorts and labels by "12 min drive, bus 101 direct" from the base, not alphabetically. Google does this only inside an AI Mode plan in the US Labs; we can do it on every static page.

**7. Google Immersive Navigation arrival help** [VERIFIED](https://blog.google/products-and-platforms/products/maps/ask-maps-immersive-navigation/)
- What: before leaving, preview the destination and get parking suggestions; near arrival, Maps highlights the entrance, parking and which side of the street.
- Ours [OBSERVED]: attractions carry an entrance pin where mapped; `stopDir.ts` keeps each side of the road separate; beaches have `acc` access notes.
- Adapt: an "Arriving" line on sights and beaches: "Entrance on the coast road side. Nearest stop: Nissi Avenue (towards Ayia Napa) 4 min walk." Directions link targets the entrance pin, not the centroid. Cheap, distinctive.

**8. Apple Maps Guides that update themselves** [VERIFIED](https://support.apple.com/guide/iphone/explore-new-places-with-guides-iph4c213d62d/14.0)
- What: guides from trusted brands; save to My Guides; "automatically updated when new places are added".
- Adapt: our 36 guides become followable: "Save this guide" adds it to Saved and the saved copy shows "2 new places since you saved" on the next visit (local compare of ids, no account). Gives a reason to return.

**9. Apple Look Around** [VERIFIED](https://www.macrumors.com/how-to/use-look-around-in-maps)
- Street-level preview. Low priority for us; we'd only link out. [OPINION] Skip; own photography (CLAUDE.md says Commons is temporary) beats it.

### B. Planning, AI assistants, marketplaces

**10. Airbnb host Guidebooks** [VERIFIED](https://www.airbnb.com/help/article/249/what-s-a-guidebook)
- What: hosts build a guidebook of favourite places; it's public, shareable outside Airbnb and printable ("Preview & print").
- Why: the host is the most trusted local voice a guest meets; guests look at it on day one.
- Ours [OBSERVED]: `/listing/<id>/around` and `/places/<slug>/around` already generate "what's around" for any hotel or venue, with pharmacies, supermarkets, buses and beaches.
- Adapt and beat: a free "Guest guide" for any licensed accommodation in our register: one printable A4 with a QR code to its live around page (tonight's duty pharmacy, next buses from the nearest stop, nearest beach with water quality). Hosts and small hotels get a better guidebook than Airbnb's for nothing; we get a QR code in thousands of rooms. This is distribution that compounds (Sam's "next thousand people"). Approval lane: anything partner-facing.

**11. Airbnb 2025 Trips tab** [VERIFIED](https://news.airbnb.com/product-releases/airbnb-2025-summer-release/)
- What: one itinerary showing stay, booked experiences and services.
- [OPINION] We don't hold bookings, so a full trip timeline is heavy. The useful piece is "my base + my saved places + my dates" in one place (see #12).

**12. Wanderlog map with route lines and travel times** [VERIFIED](https://apps.apple.com/us/app/wanderlog/id1476732439)
- What: places pinned and joined in visiting order; travel time and distance between each stop and daily totals; route optimiser; plans stored offline automatically; collaborators edit in real time.
- Ours: P. Saved list + `geo.ts` + `distances.json` + service worker that serves saved copies.
- Adapt: "Order my day" on the Saved page: sorts saved places into a sensible loop from the base and shows drive minutes and taxi range between them. No accounts, no real-time collaboration (that's where Wanderlog's complexity lives). Beat: add "by bus" legs using `direct.ts`, which Wanderlog can't do for Cyprus.

**13. Tripadvisor AI assistant** [VERIFIED](https://www.tripadvisor.com/AIAssistant)
- What: describe your trip, "@" to mention a place, options shown side by side on a map, day-by-day itineraries saved to Trips; free and usable without an account, but saving and chat history need sign-in.
- Lesson: start without an account (good), gate the save (bad for us). Our localStorage save already avoids that.

**14. Booking.com Smart Filter and Property Q&A** [VERIFIED](https://www.hospitalitynet.org/news/4124415/bookingcom-enhances-travel-planning-with-new-ai-powered-features-for-easier-smarter-decisions)
- What: "Hotels in Amsterdam with a great gym" becomes applied filters; Property Q&A answers "is there EV charging?" from listing, reviews and photos.
- Ours [OBSERVED]: `BeachBrowser`/`BeachExplorer` have filters; `AskAbout.tsx` already offers three one-tap questions on listings and place pages that open Aphrodite.
- Adapt and beat: type "sandy, lifeguard, shallow for kids near Protaras" on /beaches and the page sets its own filters (cheap: keyword rules first, Haiku only as fallback). The result is our normal filtered list, so it's fast, indexable and never invents a beach. On listings, AskAbout answers should come back inside the page as a short sourced answer, not only in the sheet.

**15. Expedia Romie in the group chat** [VERIFIED](https://skift.com/2024/06/04/what-it-means-to-add-expedias-travel-assistant-romie-to-your-group-chat)
- What: Romie joins a WhatsApp/iMessage trip chat and suggests options from what the group said. Skift: "too early to tell if it will be a welcome guest."
- [OPINION] Joining chats is heavy and privacy-sensitive. The cheap version: every Aphrodite answer has "Send to WhatsApp" with clean text and one link back to the answer page (#45). Cyprus trips are planned in WhatsApp; meet them there.

**16. Mindtrip "Start Anywhere"** [VERIFIED](https://techcrunch.com/2024/07/31/travel-startup-mindtrips-new-feature-lets-you-build-an-itinerary-from-a-screenshot-youtube-or-tiktok-video)
- What: paste a Reddit post, blog, YouTube (via transcript), TikTok (text overlays only) or a screenshot; it extracts the places and maps them. Creators get links and payouts.
- Why: inspiration happens on social; planning happens elsewhere. This bridges them.
- Ours: P. Aphrodite + `aliases.json` + search index.
- Adapt and beat: "Paste a post" in Aphrodite: drop in a We Love Cyprus Facebook post, an Instagram caption or a screenshot of a list and get the places matched to our records, each with status ("licensed", "closed for works", "not in any official register, we can't confirm"). That last flag is something no generic AI does, and it solves the 1-in-6 hallucination problem in reverse. Starts with text paste (cheap); screenshots later (vision cost).

**17. Mindtrip x Norway by Locals: insights for destinations** [VERIFIED](https://mindtrip.ai/press/mindtrip-partners-with-norway-by-locals-to-power-ai-driven-discovery-across-norways-29-destination-regions)
- What: DMOs get aggregated data on what travellers search, explore and act on.
- Adapt [OPINION]: anonymised monthly "What visitors asked Aphrodite about Protaras" is a real asset for municipalities and partners, and a content gap list for us. Approval lane (commercial). Requires clean analytics first: growth found the Ask event inflated by a US test battery.

**18. Swiss AI Local Guides** [VERIFIED](https://www.lucerne-business.com/en/news/swiss-tourism-organizations-launch-ai-local-guides-17011)
- What: each region's tourist board maintains curated content "organised in a form AI systems can interpret"; each guide has its own character; also serves residents (history, culture, events).
- Takeaway: validates our architecture (curated structured data + tools). It also validates serving residents, which the brief asks for. Do not copy the per-region characters; one Aphrodite is a stronger brand.

**19. Layla video inspiration** [VERIFIED](https://apps.apple.com/app/id6447275100). Low value for us; skip.

**20. Visit Norway Fairytale Finder** [VERIFIED](https://www.thinkdigital.travel/cases/form-function-and-engagement-visit-norways-fairytale-finder)
- What: set a route, see ~2,500 family-tagged stops along the way; games for kids in the back seat. Result: 20m views but ~2,500 downloads against a 21,000 target (12%); had to hand-retag 2,500 listings.
- Two lessons: (a) the "stops along the way" idea is great, (b) asking families to install a separate app fails even with a paid campaign. **[EVIDENCE] for our web-app-first approach.**
- Adapt: on the 38 `/distances/<route>` pages and in Aphrodite: "Worth a stop on the way" (a beach, a family attraction, a petrol station, a duty pharmacy) within a few minutes of the route. Our tagging problem is smaller: kinds already exist (`attractions.json` family, nature, sight).

**21. SafeTravel Iceland** [VERIFIED](https://safetravel.is/)
- What: the homepage leads with current alerts, then a conditions map, then "make a travel plan", then "Call 112"; run by the search and rescue association (trust statement).
- Ours [OBSERVED]: `WarningBar` for `warning: true` updates, hourly official-warning check, Island Updates.
- Adapt: a calm "Today in Cyprus" conditions card: Met Office warnings (heat, wind, dust), fire danger, forest/trail closures, sea warnings, with "no warnings today" shown as a positive state. It answers "is today a beach day or a Troodos day?" and links to the matching pages (weather leads to decisions, brief section 6).

**22. Japan "Safety tips"** [VERIFIED](https://apps.apple.com/us/app/safety-tips/id858357174)
- What: official alerts in 15 languages, "communication cards" (phrases to show people), lists of medical facilities that accept foreigners, embassy links; supervised by the Japan Tourism Agency.
- Adapt: on pharmacy and clinic pages, "Show this at the counter" Greek cards (my child has a fever / I need this medicine / where is the nearest hospital). Content task, no new system. Only list facts we can source.

**23. Kyoto congestion forecast** [VERIFIED, details thin](https://kyoto.travel/en/info/maps-apps/congestion.html)
- [INSPIRATION] Crowd timing for Blue Lagoon (Akamas), Nissi, Cape Greco. We have no crowd data and shouldn't invent it. Park unless an official source appears.

**24. CopenPay** [VERIFIED](https://www.visitcopenhagen.com/copenpay), [NatGeo](https://www.nationalgeographic.com/travel/article/copenpay-program-copenhagen)
- What: pick an action in the app (bike, arrive by train, pick litter), start it at a partner, show the screen to claim a coffee, tour or discount. Honour system. 90 partners; bike rentals up 29% in 2024 (attributed by the tourism board, not independently checked). Year-round from 22 Jun 2026.
- Adapt [OPINION]: "Came by bus? Show this screen" perks with partners, using our bus pages as the trigger, or community beach clean-ups with the 300k group and a partner reward. Commercial and approval lane; good PR, measurable, but needs partners first.

**25. AllTrails** [VERIFIED wrong-turn alerts](https://support.alltrails.com/hc/en-us/articles/37213407013908-Wrong-turn-alerts), [Peak](https://www.popsci.com/gear/alltrails-peak-subscription-hiking-app/)
- What: GPS alert after 50 m off route; offline maps; weather overlays and a recent-activity heatmap (paid tier, $80/year).
- Ours [OBSERVED]: nature trails with length, grade 1 to 3 (Department of Forests scale), starting place.
- Adapt: don't build navigation. Do: on trail pages, "Before you set off" (heat warning today, sunset time, no shade after 10:00 in summer if sourced, nearest parking or bus to the start) and "Save for offline" via the service worker. That's the free, Cyprus-specific 20% of AllTrails that matters.

### C. Editorial, community and trust

**26. Komoot Highlights** [VERIFIED](https://www.komoot.com/help/highlights)
- What: community-recommended spots with "helpful insider tips"; you can only create one after experiencing it.
- Adapt and beat: "Locals say" on beach, village and restaurant pages: 1 to 3 short tips from We Love Cyprus members, credited by first name, collected from a monthly prompt in the group and moderated. Rule like Komoot's: only from people who've been. Beats AI summaries because people trust friends 31% vs AI 9% (Greetwell survey above). Heavy on moderation, so start with 20 beaches.

**27. Atlas Obscura** [VERIFIED](https://apps.apple.com/us/app/id1563250221)
- What: all entries on one map, nearby wonders, custom lists, "Been There" tracking plus a countries passport.
- Adapt: "Been there" tick on must-see, UNESCO sites, beaches and trails (local only). Feeds the year-end card (#42) and gives residents a collecting goal ("17 of 132 beaches").

**28. Spotted by Locals** [VERIFIED](https://spottedbylocals.com/app)
- What: 498 named local "Spotters" across 85 cities; paid (€9.99 a city, or €19.99/€39.99 full access).
- Takeaway: named humans are the product. We have a far larger community for free. Our guides should carry a named local voice where one exists.

**29. Time Out review method** [VERIFIED](https://www.timeout.com/how-we-review)
- What: local experts visit anonymously, pay their own way, never take money for reviews, and simply don't publish places they don't like.
- Adapt: a short "How we choose" page linked from every list and Aphrodite: official registers first, partners always labelled "Advertising partner", what we leave out and why. We already follow these rules (CLAUDE.md); saying so is cheap trust. Small task.

**30. Secret London** [VERIFIED](https://secretldn.com/about-us/)
- What: calls itself "the ultra-shareable online guide"; 5m+ social followers; weekend guides, news, strikes, weather; network in 100+ locations.
- Adapt: an auto-built "This weekend in Cyprus" page each Thursday from `events.json`, Island Updates and the weekend forecast, with a ready-to-paste Facebook post (we already have `ShareUpdate` with "copy post"). One weekly post with a reason to click through to several things. Directly addresses the 1.1 pages per FB visitor.

**31. Culture Trip (anti-pattern)** [VERIFIED](https://skift.com/2024/02/29/culture-trips-final-pivot-sells-to-u-s-news-after-raising-155-million)
- 90,000+ pieces of content, roughly $155m raised, pivots from content to app to trips, sold. Lesson for us: 3,000 static pages are an asset only if each one solves something; adding more generic pages is not a strategy.

**32. GetYourGuide / Headout** [VERIFIED](https://apps.apple.com/us/app/id705079381), [Headout](https://apps.apple.com/app/id899327000)
- What: free cancellation up to 24 h, reserve now pay later, offline tickets, confirmed in seconds, 24/7 support.
- Adapt: on partner pages (CY Cruises template), show cancellation terms, what to bring and meeting point pin as first-class facts. These are the anxiety reducers that make people book.

**33. Polarsteps** [VERIFIED](https://polarsteps.com/travel-tracker)
- Background tracking and a printed Travel Book. [OPINION] We shouldn't track location (our privacy stance is a strength). The local, opt-in "Been there" (#27) gets most of the value.

### D. Transport and real-time

**34. Citymapper saved places and ETA sharing** [VERIFIED](https://econsultancy.com/six-features-to-appreciate-about-citymappers-ux/)
- What: saved places (home, work) for one-tap directions with real-time journey times; share your ETA and live location by WhatsApp.
- Ours [OBSERVED]: base setting, `HereCard` (town, landmark, nearest stops, computed in the browser), `stopTimes()`, `direct.ts`, `/api/bus-live`, `taxiRange`.
- Adapt and beat: **"Get me back"**: one button on HereCard and in Aphrodite: from where you are to your base, the next direct bus (with live delay where the feed has it), the last bus tonight, and the taxi range. For the "visitor without a car" and "standing outside a supermarket" journeys in the brief, this is the single most useful tap we could add. Citymapper doesn't cover Cyprus [INSPIRATION: not verified; check before claiming publicly].

**35. Citymapper "more trips in the next hour" and "tight transfer"** [VERIFIED](https://citymapper.com/news/2571/)
- Adapt: on stop pages and NextBuses, show the next hour as a row of times and flag "last bus" and big gaps ("next after this: 2 h 10 min"). Cheap with `bus_times.json.gz`.

**36. Rome2Rio** [VERIFIED](https://help.rome2rio.com/en/support/solutions/articles/22000280935)
- What: each option shows modes, total duration and an estimated price, side by side.
- Adapt: one "Getting there" strip on listings, places and distance pages: Walk 18 min · Bus 101 direct, 25 min · Taxi €14–18 (estimate) · Drive 9 min. We hold every input. Beat Rome2Rio on Cyprus local buses and with honest labels (all estimates labelled, per CLAUDE.md).

**37. Waze report decay** [VERIFIED](https://support.google.com/waze/answer/13739290)
- What: reports stay for a limited time; drivers tap "Not there" to shorten it; rate limits stop spam.
- Ours [OBSERVED]: Island Updates expire (`isExpired`) and leave every list.
- Adapt: a "Still closed?" / "Open again?" tap on notices and updates; enough taps flag the item for a recheck by the hourly job or Dami. Never auto-delete official info on taps alone.

**38. Nextdoor Faves** [VERIFIED](https://techcrunch.com/2025/07/15/nextdoor-redesigns-app-with-ai-recommendations-local-news-and-real-time-emergency-alerts)
- What: ask a question; get a short AI summary built from real neighbour posts, with the source posts linked underneath; "Pre-Answered Questions" for common asks; Nextdoor stresses this content isn't in Google or ChatGPT. Plus alerts on a neighbourhood map.
- Why it's the closest analogue to us: a large local community whose accumulated answers are an AI moat.
- Adapt and beat: "The community says" in Aphrodite, built only from posts we have the right to use (our own admin posts, opted-in member tips, #26), each with a link to the source post. Huge differentiation versus Google Ask Maps. Risks: Facebook data access rules, member consent, moderation; this is a long-term build and needs a legal check first.

**39. Too Good To Go "heart to get notified"** [VERIFIED](https://toogoodtogo.com/how-does-the-app-work)
- Adapt [OPINION]: "Tell me when dates are confirmed" on `dates_tbc` events and festivals; opt-in web push for installed users only. We have the service worker; push needs a small backend (Vercel function + storage). Medium effort, approval lane.

**43. Flighty** [VERIFIED](https://apps.apple.com/us/app/id1358823008)
- What: warns of delays up to 6 h before the airline by tracking the inbound aircraft; Live Activities; one-tap private sharing with family.
- Adapt: (a) arrivals: an airport page line "Your flight is late? Last bus from Larnaca airport tonight is 23:30; taxi €X–Y (estimate)" (we have airport guides and partner transfers); (b) "Share my bus" sends a friend the stop and the expected time. Don't build flight tracking.

### E. Outside tourism

**40. Strava Local Legends** [VERIFIED](https://www.cyclingnews.com/news/strava-launches-local-legends-feature)
- Rewards the most efforts in 90 days, not the fastest. [OPINION] For residents only, e.g. a "Regular" mark for people who use the bus pages weekly. Low priority; noted for the resident strategy.

**41. Duolingo streaks** [VERIFIED](https://blog.duolingo.com/how-duolingo-streak-builds-habit)
- 7-day streaks make completion 3.6x more likely; Streak Freeze adds flexibility. [OPINION] Streaks are wrong for a 7-day holiday and would feel manipulative. Possible only for a resident quiz or "Greek word of the day". Listed mainly as a caution.

**42. Spotify Wrapped 2025** [VERIFIED](https://techcrunch.com/2025/12/03/spotifys-2025-wrapped-becomes-a-multiplayer-experience)
- What: Wrapped Party (up to 9 friends, group labels), Wrapped Clubs, Listening Age; Spotify "dropped AI-branded features after criticism" of 2024.
- Adapt: "My Cyprus" card at the end of a trip: saved and been-there places drawn on our island map via `/api/og`, plus one fun label ("Beach collector: 9 beaches"). Built on the phone from local data, no tracking. Natural share into the FB group. Avoid AI-written blurbs on it (Spotify's lesson).

**44. Partiful** [VERIFIED](https://help.partiful.com/hc/en-us/articles/26526377667739-Why-use-Partiful)
- One link anywhere; guests RSVP with a phone number; reminders and text blasts.
- Adapt: event pages get "Going? Send the plan": one link with the event, how to get there, where to eat nearby and the last bus home, ready for WhatsApp. We already have `/api/ics/[id]`. No RSVP system needed.

**45. Arc Search "Browse for Me"** [VERIFIED](https://techcrunch.com/2024/01/28/arcs-new-iphone-browser-wants-to-be-your-search-companion)
- What: reads 6+ pages and builds one tidy page with sections and "Dive deeper" links. Weakness at launch: you couldn't share the page except by screenshot.
- Adapt and beat: Aphrodite answers that use tools get a share link to a clean, static answer page (question, the cards, sources, date, "ask your own"). Only our data, never free text from the URL (same rule as OG). Every shared answer becomes a landing page that sells Aphrodite.

**46. Swim Guide** [VERIFIED](https://www.theswimguide.org/about)
- What: green (latest test passed), red (failed), grey (data over a year old or unreliable); shows when last tested and which body verifies; explicitly says Blue Flag "does not indicate current water quality".
- Ours [OBSERVED]: 108 beaches carry an EU bathing water id (`bwid`) and a link to the Department of Environment bathing water profile PDF (`bw`), shown today only as a source link (`src/lib/listing.ts:91`). `bf` Blue Flag on 132.
- **[EVIDENCE]** All 123 Cyprus bathing waters were classed "excellent" for 2025 (Cyprus News Agency, 16 Jun 2026, [CNA](https://www.cna.org.cy/en/article/10459905/eu-report-ranks-all-cyprus-bathing-waters-as-excellent-in-2025)); Cyprus ranked first in the EU ([Euronews](https://www.euronews.com/travel/2026/06/17/which-countries-in-europe-have-the-healthiest-beach-lake-and-river-water), not opened, listed for the data role to check).
- Adapt and beat: a small "Water: Excellent (EU 2025)" badge on each matched beach, with "official classification, Department of Environment / EEA, season 2025" on tap, and the Swim Guide honesty rule: if the season's classification is older than a year, show it grey with the year. Fast-lane (official fact on existing records). It's also a great Facebook post ("every one of these beaches has excellent water, officially").

---

## 4. Ten patterns that recur across the best products

1. **The answer is a map plus actions, not a list of links.** Ask Maps, Tripadvisor's side-by-side map, AI Mode Canvas, Wanderlog. People act from the same surface where they decided.
2. **Everything is relative to where you are or where you sleep.** AI Mode orders by travel time from the hotel; Citymapper's saved places; Fairytale Finder's stops along your route; Flighty's "your plane". Generic lists lose to "from you".
3. **Honest freshness and honest absence.** Swim Guide turns stale data grey; Google shows no busyness rather than a weak guess; Waze reports decay; Time Out won't publish what it doesn't rate. Trust comes from what a product refuses to show.
4. **Named provenance.** Nextdoor links each AI summary to the source posts; Swim Guide names who tested; Spotted by Locals names its Spotters; Swiss guides use board-maintained content. The best AI products show their receipts.
5. **One link, no account.** Partiful (phone number RSVP), Airbnb guidebooks (public, printable), Tripadvisor's assistant (start free). Where products gate saving behind sign-in, they lose the casual planner.
6. **Lists are the social object.** Google collaborative lists with votes, Apple Guides that auto-update, Atlas Obscura lists, Notion's duplicable templates. People share lists, not pages.
7. **Proactive, time-aware, opt-in.** Flighty's early delay alert, Too Good To Go's "it's available", Know-before-you-go tips, SafeTravel's alerts-first homepage. The value is in telling you before you ask, only about things you chose.
8. **Community input with light verification.** Komoot (only after visiting), Waze ("Not there"), Nextdoor (real neighbours). Humans add the texture; simple rules keep it clean.
9. **A personal artefact you want to show people.** Spotify Wrapped, Flighty Passport, Atlas Obscura "Been There", Polarsteps Travel Book. Identity is the share engine.
10. **Distribution through other people's surfaces.** Publishers in Google Explore and Apple Guides, Mindtrip creator links, Romie in group chats, Airbnb's printed guidebook in the apartment. The best products travel in other channels: for us, Facebook, WhatsApp and the host's fridge door.

---

## 5. Anti-patterns these products fall into (or avoid)

- **Standalone app installs for a short trip.** Fairytale Finder hit 12% of its download target despite 20m views [VERIFIED, source above]. Our installable web app with no store step is the right call; keep the install nudge gentle (growth found it shows iPhone steps inside the Facebook in-app browser where they can't work).
- **Sign-in to save.** Tripadvisor needs an account for Trips and chat history; Wanderlog Pro gates export. Our no-account local save is an advantage; don't lose it.
- **AI that invents.** 1 in 6 AI-using travellers were sent somewhere that didn't exist [EVIDENCE, Greetwell/Stacker]; the OECD AI incident log records tourists sent to a non-existent canyon in Peru ([OECD.AI](https://oecd.ai/en/incidents/2025-09-29-8b4f), search result only, not opened). Every AI surface must be tool-grounded with sources.
- **AI branding as a feature.** Spotify removed AI-branded Wrapped features after criticism [VERIFIED]. Say what Aphrodite does ("checks tonight's duty rota"), not that she is AI.
- **Volume without purpose.** Culture Trip's 90,000 pieces [VERIFIED]. Don't add generic pages.
- **Paywalling the useful core.** AllTrails puts conditions and heatmaps in an $80/year tier; Spotted by Locals charges per city. Our free, official practical layer (buses, pharmacies, fuel, water) is a moat; keep it free and say so.
- **Streak and loss-aversion mechanics.** Effective for daily habits (Duolingo) but manipulative on holiday. Avoid.
- **Shareability as an afterthought.** Arc's generated pages couldn't be shared at launch; our Saved share sends raw text lines today [OBSERVED].
- **Feature sprawl in one app.** Airbnb now bundles homes, experiences and services. [OPINION] Fine for Airbnb's revenue; for us the lesson is the opposite: each page should do one job well and link to the next.

---

## 6. The ten discoveries most worth adapting, ranked by visitor value over effort with our existing data

| Rank | Idea (source pattern) | Problem it solves, for whom | Reuses | Effort | Lane | Measure |
|---|---|---|---|---|---|---|
| 1 | **Official water quality badge on beaches** (Swim Guide #46) | "Is the water clean here?" for families and swimmers; strong FB post | `bwid` on 108 beaches, `bw` profile links, BeachFacts | S | Fast (official fact) | Beach page clicks on the badge; FB post CTR to /beaches |
| 2 | **"Get me back" from anywhere to your base** (Citymapper #34, Rome2Rio #36) | Visitor without a car, standing somewhere, needs the next bus or a taxi price | HereCard, base, `stopTimes`, `direct.ts`, `/api/bus-live`, `taxiRange` | M | Approval (new UI) | Taps on Get me back; return visits from installed users |
| 3 | **One "Getting there" strip: walk · bus · taxi · drive** (Rome2Rio #36) | Every listing, place and route page answers "how do I get there and what does it cost" in one line | `geo.ts`, `taxiRange`, `DirectBuses`, distances | S-M | Approval (visual) | Clicks on Directions/bus; scroll depth on listings |
| 4 | **Share my list as a real page** (Google lists #4, Partiful #44) | Couples and groups plan in WhatsApp; today they receive raw URLs | SavedList, OG route, listing data | S-M | Approval | Shared list opens; "Add to my list" taps; pages per visit from shared links |
| 5 | **"This weekend in Cyprus" page + weekly ready-made FB post** (Secret London #30) | Locals and visitors asking "what's on this weekend?"; turns one FB post into several clicks | `events.json`, Island Updates, weather, ShareUpdate copy-post | S-M | Approval (new page kind) | FB referrals per post; pages per FB visitor (now ~1.1) |
| 6 | **Sourced "Before you go" lines on beach, sight and trail pages** (Google KBYG #2, SafeTravel #21) | Answers the second question (lifeguards, last bus, closure, heat) without Aphrodite | `notice`, `acc`, `fac`, `bf`, bus times, knowledge.json | M | Approval (visual) | Fewer repeat Aphrodite questions on the same topics; time on page |
| 7 | **Aphrodite answers with map, action row and a share link** (Ask Maps #1, Arc #45) | Answers that lead to action and travel into WhatsApp as landing pages | Ask cards, MapView, OG, sitemap search | M | Approval (Aphrodite behaviour) | Actions per answer; shared answer opens; Ask from shared pages |
| 8 | **Free printable "Guest guide" with QR for every licensed stay** (Airbnb Guidebooks #10) | Guests on day one; hosts want a guidebook; we get a QR in rooms | `/listing/<id>/around`, duty, buses, register of stays | M | Approval (partner-facing) | QR scans (tagged URL); hosts requesting; installs from QR visits |
| 9 | **Order by distance from your base on every list** (AI Mode Canvas #6, Wanderlog #12) | "Which of these is close to me?" on beaches, eat-drink, events | base, `geo.ts`, existing lists | S-M | Approval (visual) | Base set rate; clicks on top-3 results |
| 10 | **"Paste a post" place checker in Aphrodite** (Mindtrip Start Anywhere #16) | FB/Instagram inspiration turned into a checked, mapped list, flagging unknown or closed places | Aphrodite tools, aliases, search index, Saved | M (text) / L (screenshots) | Approval (Aphrodite) | Pastes per week; % of places matched; saves after paste |

**Next five** (high value, but heavier or dependent on partners or consent): "Locals say" community tips with credits (Komoot #26 / Nextdoor #38, L, needs consent and moderation); "My Cyprus" year or trip card (Wrapped #42 + Been There #27, M); "Worth a stop on the way" on route pages (Fairytale Finder #20, S-M); "Today in Cyprus" conditions card (SafeTravel #21, M); bus-or-bike perks with partners (CopenPay #24, M, commercial).

---

## 7. Panel lens on the top three (short, per CLAUDE.md "How we decide")

- **Maya (who, which day):** #1 serves families before booking and on beach day; #2 serves day 2 onwards for anyone without a car; #3 serves every Google and FB arrival on a listing.
- **Dev (what only we can answer):** all three use official or timetable data Google doesn't show in this form; #1 costs nothing to run; #2 needs no AI call.
- **Lena (first three seconds):** #1 is a single quiet badge; #2 must be one button, not a form; #3 must fit one line at 390px or it becomes clutter.
- **Sam (next thousand people):** #1 is the most postable fact we have ("all 123 officially excellent"); #2 is what people tell friends about; #3 is invisible but lifts pages per visit.
- **Strongest disagreement:** Lena vs Dev on #3: a four-mode strip on every listing risks noise; Dev argues it's the most-asked question. Resolution: show the two most relevant modes for that visitor (no car: walk + bus; base far: taxi + drive) and tuck the rest behind a tap.
- **Call:** ship #1 in the fast lane now (it's an official fact on existing records), prototype #2 and #3 together as one "getting around" release for approval.

---

## 8. Open questions and notes for other roles

- **For data:** confirm the 2025 EEA classification per `bwid` (EEA country factsheet linked from search: [EEA Cyprus factsheet 2025](https://www.eea.europa.eu/en/topics/in-depth/bathing-water/state-of-bathing-water/bathing-water-country-factsheets-2025/cy-bathing-water-country-factsheet-2025.pdf/@@download/file), not opened here) and match the 24 beaches without a `bwid`.
- **For Aphrodite:** Ask Maps in Europe makes "sources on every card" and "we don't know" states the core of her positioning, not a nicety.
- **For growth:** #4, #5, #7 and #8 are all ways to make one shared link produce a second action; they directly target the ~1.1 pages per FB visitor.
- **For product:** check whether Citymapper and Google Maps transit cover Cyprus buses before using "only we" claims publicly. I did not verify either way.
- Not verified and therefore not used as evidence: Citymapper's "Get me home" button (no primary page found), Kyoto forecast mechanics, Euronews ranking article, OECD Peru incident page.
