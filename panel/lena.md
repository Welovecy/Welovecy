# Lena: product design, Apple school

**My question for everything: what does it feel like in the first three seconds?**

Read for this: all ten findings files (product, design, performance, data, content, seo, growth, aphrodite, journeys, benchmarks), log.md, the inventory, the six design mockups (`shots/design/mockup-*.png`) and about 20 key screenshots in `shots/design/` and `shots/journeys/`. Labels: [OBSERVED] in a screenshot (named), [EVIDENCE] from a findings file, [OPINION] my judgement.

---

## 1. My lens, what the findings get most right, and most wrong

**Lens in one line:** a visitor on an iPhone, inside the Facebook app, with one thumb and a short attention span, should know in three seconds what this page answers and what to tap next. Everything that doesn't help with that goes behind a tap or goes.

### Most right

1. **Design: "What stops it feeling like a premium app is not the visual style; it's editing."** This is the finding. The palette, type, dark mode and motion tokens are already calm. The pages say everything at once: 16,000 to 18,000px lists, two "around" blocks per listing, two heroes on home, four share buttons on an update. We don't need a redesign. We need an editor.
2. **Product: "the site scores highest wherever it answers 'what should I do now, from here' and lowest wherever it is a directory of records."** That is a design brief as much as a strategy. It tells me where to spend pixels: on the answer, not the list.
3. **Journeys: "The single most valuable behaviour change is the second page view."** Facebook landings decide whether the product exists for most people. Paphos (3rd biggest Facebook landing) opens on a full-screen dark box and the word "Paphos" [OBSERVED `journeys/2-1-paphos-landing.png`]. The first fact is below the fold. That's a first-three-seconds failure on our third most important screen.
4. **Performance: "The problems are images, prefetch and animation."** The off-screen home ambience keeps the main thread 58% busy at idle [EVIDENCE performance §3]. Calm has to be felt, not only seen. A page that makes the phone warm isn't premium.

### Most wrong

1. **Design (my own discipline's file), recommendation 3: "MapLibre map on place, beach, destination, stay, eat, essentials, duty pharmacies, wine."** I agree that maps should be the site's primary visual. I disagree with interactive maps in page flow. A 1 MB (about 270 KB gz) MapLibre chunk on every place page means slower pages, scroll traps under the thumb (a map that grabs the scroll gesture is the worst phone interaction there is) and tile costs. The beaches page already proves the better pattern: a light static dot map that you tap [OBSERVED `phone-beaches-top.png`]. Static map image in the page; the interactive map opens full-screen on tap. Design floated this as the "middle path" for Dev. I'd make it the rule, not the compromise.
2. **Growth §5.4 #4: "Share where people forward things: pharmacies tonight, next buses from a stop, around my hotel, events, destinations hero, end of guides."** The diagnosis is right (WhatsApp is where trips get planned). The fix isn't. Six new share placements in six different positions is exactly how the update page ended up with four share buttons on two rows *between the summary and the story* [OBSERVED `journeys/12-1-update-snow-landing.png`]. Week one had 7 shares in total [EVIDENCE growth §2.6]. What people forward is the *card* that arrives in WhatsApp, and that's invisible in our UI. So spend on OG cards and one consistent share glyph in the same place on every page, not on buttons.

---

## 2. Challenges to specific recommendations (with reasons)

1. **Benchmarks #3 / Rome2Rio: "One 'Getting there' strip on every listing: Walk · Bus · Taxi · Drive."** Four modes with figures is 30 to 40 characters per mode, which won't fit one line at 390px, so it wraps into a block. On a restaurant listing it becomes the biggest thing on the page. I accept the benchmarks file's own compromise and want it in the spec: two modes chosen by the visitor's situation (no base: walk + bus; base far: drive + taxi range), the rest behind one tap.
2. **Benchmarks #7 and Aphrodite rec 11: "every Aphrodite answer with 2+ places shows a small map strip and a fixed action row per place: Save, Directions, Next bus, Taxi range."** Four actions times three places is twelve buttons in a glass sheet that's already 70% of the screen. An answer should end in **one** obvious next step (Aphrodite's own panel note says the same: "An answer should end in one tappable next step, not a paragraph"). Cards keep a single primary action. Everything else goes on the card's own page.
3. **Aphrodite architecture principle 4: "Checked" vs "Suggestion" labels on answers.** Right idea, wrong default. If every sentence carries a provenance badge the sheet reads like a legal document. Mark only the exception: a quiet "suggestion" tag where she's using judgement, and source chips at the end. Absence of a tag means checked. That's how the Updates status pills work and why they're the clearest trust device on the site.
4. **SEO internal linking model: "every place and beach page links the duty pharmacy page for its district, the airport hub, the bus routes that stop there, and the matching guide."** Four utility links in the body of every place page is a link farm to the visitor. The guide backlink earns its place (data #3: the place pages don't link their own guides). The rest belong in the "What's close" block that already exists, as rows, not as body links.
5. **SEO 90-day: Greek and Russian versions of duty pharmacy, petrol and airport pages with hreflang.** Low visual cost, so I don't object on clutter, but every translated page doubles a design surface we can't QA (Greek and Cyrillic line lengths, the H1 sizes design already counts at eight on phone). Do it after the type scale is consolidated (design rec 8), not before.
6. **Growth §5.4 #8 and Proposal C: "Which side of Cyprus suits you?" matcher, four taps to a result card.** A quiz between the visitor and an answer we already hold. The `knowledge.json` areas facts answer it in one line. Journeys' version is better: a "Best for" line at the top of each destination plus a compare view. See section 5 for why I'd refuse the matcher.
7. **Journeys fix 2 (and product #10): "Home reorganises around the visitor once base or location is known."** I'm not against personalisation. I'm against a home that rearranges itself. Muscle memory is a premium feeling; if Home moves its sections around depending on the hour, people stop trusting where things are. One slot at the top changes. Nothing else moves. (Journeys' own call lands here too, and I hold them to it.)
8. **Benchmarks #27 / #42: "Been there" ticks and a "My Cyprus" Wrapped card.** Decoration that asks visitors to do bookkeeping for us. It adds a control to every must-see, beach and trail row, and its payoff arrives after the trip, when nobody is on the site. Not now.
9. **Growth §3.7: keep "Copy post", rename to "Copy text".** It's a tool for Dami's admins showing to every holidaymaker. Move it out of the visitor UI entirely (a long-press or an admin-only query flag) rather than renaming it.
10. **Data #5 and #6: weather chip and "what's on near here" on beach, place and hotel pages.** Each one is cheap and sensible on its own. Together, they make six new blocks on a hotel listing. They should arrive as cells *inside* one glance strip (see combination C), not as sections.

---

## 3. Conflicts and overlaps between roles, and how I'd resolve them

| Conflict | Who | My resolution |
|---|---|---|
| More share buttons vs fewer controls | Growth (share on 6 more page types) vs design (one share on updates) | One share glyph, always in the compact header's right slot (as in `mockup-place`), on every page that has a URL worth sending. Growth gets coverage, design gets one position. Spend growth's effort on OG cards for the ~25 fallback types: zero pixels on our page, all the value in WhatsApp. |
| Maps everywhere vs bundle and tile cost | Design vs performance and Dev | Static map image in page (pre-rendered or a cheap tile snapshot), MapLibre only full-screen after a tap. Same visual identity, none of the scroll-trap or weight. |
| More pages for Google vs fewer thin pages | SEO (286 route pages, trail pages, 20 airport A-to-B pages, `/events/<id>`) vs product ("don't chase Google with thin pages") | Build new page types only where one designed template serves a real visitor moment and replaces something weaker: route pages (a real transit moment), event pages (needed anyway for sharing and grouping), airport hubs (replace 38 thin distance pages). Say no to anything that exists only to rank. |
| Ask-first home vs filters-first behaviour | Growth ("Facebook visitors tapped filters, not the Ask box", 4 asks all week) vs the live design A | Keep the Ask hero (it tells you what the product is in three seconds) but make the four one-tap chips the real work: they're the filters people actually use. Deep links (`?ask=` prefilled, never auto-sent) carry posts past the hero entirely. |
| Search vs Aphrodite: two doors for one intent | Design (merge in the centre tab) vs product/journeys (search must never dead-end) | One field. Instant name results appear above as you type (deterministic, fast), and the last row is always "Ask Aphrodite: <your words>". That is how Spotlight works, and it fixes "Nothing found" for free. |
| Personalise home vs predictable home | Journeys, product vs my own instinct | One card at the top changes with situation. Everything below is stable. |
| Sourced detail vs short pages | Content (50 place pages need why, features, hours, fee, access, insider line) vs design (shorter pages) | Both, through progressive disclosure: three facts in the glance strip, one "why go" sentence, then accordions (`<details>` already animates well). Depth without length. |
| Visible commercial slots vs trust | Partners code ("Featured spot" placeholders) vs journeys/design/product | Unanimous: empty slots never render. A partner slot only appears when a real partner fills it, and it is labelled. |

---

## 4. Combinations: separate recommendations that should be one thing

**A. "Getting back" (one line, everywhere a bus is suggested).** Product #1 Last bus back + journeys fix 1 and fix 3 ("Where to?" in Where am I, Direct buses on hotel pages) + benchmarks #2 "Get me back" + performance bug 5 ("Leaves 16:02" with no "Tomorrow"). Design form: under each Direct buses option, one quiet line, "Last bus back 19:30". It turns warning colour only when the outbound arrival is after the last return, and then the option is replaced by "Too late for today. First bus tomorrow 07:26, or taxi €X–Y (estimate)". On HereCard, a single "Back to Capo Bay" row when a base exists. One logic (`direct.ts` in reverse), three placements, no new components.

**B. Weekend view.** Journeys fix 9 (merge `events.json` and `winter.json`, group the nine villages) + design (group sibling events, one action per card, detail in a sheet) + benchmarks #5 "This weekend" page + SEO `/events/<id>` with Event JSON-LD + growth deep links to event anchors and a share per event. One page, `/explore/events?when=weekend`, sorted by drive time when location or base is known; each event opens its own page (calendar, directions, source live there, not on the card). The nine villages become one row with a small map. Events go from 16,600px to about 3 screens.

**C. The beach and place header (facts first).** Design rec 4 (glance strip) + benchmarks #1 official water quality badge + benchmarks #6 sourced "Before you go" lines + data #5 weather chip + data #10 family rule + content #4 two-sentence beach descriptions + product #2 Calm water today. Form: shorter photo (16:10), H1, one-sentence description, then **three** cells: Today (sea, wind, sunset), From you (walk/drive/taxi, or a different fact when no base), Water (EU "Excellent 2025", lifeguards in season). The rest goes in accordions. Three cells is the cap. If something new wants in, something comes out.

**D. One search, one Ask.** Design's chrome mockup (Ask as a tab, merged with Search) + data #1 (index guides, events, updates and topic pages) + journeys fix 4 (no dead ends, read `?q=`) + growth `?ask=` deep link + performance bugs 9 and 10 (query ignored, no keyboard). One field, instant results, "Ask Aphrodite" as the last row, `?q=` and `?ask=` both prefill it. That also removes the floating pill, which today overlaps buttons and source links on every page [OBSERVED `phone-place-top.png`, `journeys/12-1`].

**E. Trust leaks, one cleanup release.** Design rec 1 + product disagreement 5 + journeys fix 6 + content rec 6: hide three "Featured spot" placeholders per around page [OBSERVED `journeys/5-19`], the bracketed sample maker, the indexable empty `/stories`, "Chapter in progress" on 4 destinations, eat-drink "coming soon", the broken stacked images on the Saved empty state, "Opening hours aren't confirmed" on hotels. Add the letter avatars ("H", "E", "B") to the same release: they are the strongest "template" signal on the site.

**F. The second hero, the demo and the idle CPU are one problem.** Design (two heroes; move "Staying at…?" demo to /around) + journeys (demo shows a different hotel under the real base [OBSERVED `journeys/5-18`]) + performance bug 2 (off-screen HeroStage ambience is the biggest runtime cost on the site). Remove the second hero from home and you fix the confusion and most of the idle CPU in one change. Keep the demo on `/around`, where it explains itself, with the animation paused off-screen.

**G. One "What's close" block, fed by one index.** Design "say it once" (rail + tabs repeat each other) + data's entity and edge index + Aphrodite's `related()` tool. When pages and Aphrodite ask the same `related(id, kind)` question, the page renders one block (static map + numbered list + one segmented control) and she says the same thing. The duplicate rail disappears because there's only one source.

---

## 5. My ranked top 15 opportunities

Complexity S/M/L/XL. "Quick" = quick win, "Major" = major investment.

**1. Trust-leak cleanup (combination E)**
- Problem: visitors see unfinished surfaces ("Feature your business" x3 on their own hotel's around page, "[Lefkara silver workshop]", empty Stories).
- Audience: everyone, especially Facebook first-timers judging us in seconds.
- Visitor impact: high (credibility, NN/g "design quality" factor cited in journeys §1).
- Traffic/retention: indirect; protects second page views.
- Reuses: `PartnerSlot`, `partners.ts` (`partnerFor` already knows when no partner exists), `content.json` EXPERIENCES/MAKERS, footer links, `KindIcon` for avatars.
- Complexity: S. Dependencies/risks: none; noindex/redirect `/stories` and `/places` 404.
- Evidence: design §listing around and rec 1; journeys §3 pattern 7; product §8.5; content §2.
- Measure: scroll depth on around pages; zero placeholders in a page crawl.
- Quick win (mostly fast lane; visual removals batched to one approval).

**2. Getting back (combination A)**
- Problem: we can strand a visitor at Petra tou Romiou at 23:33 with the last bus back at 19:30.
- Audience: no-car visitors, retired couples, families at night.
- Visitor impact: very high (safety, and the core fear of the no-car visitor).
- Retention: it's what people tell friends about (benchmarks #2).
- Reuses: `direct.ts`, `public/data/bus/*.json`, `taxiRange` in `geo.ts`, `DirectBuses.tsx` (`whenText` fix), `HereCard`, base.
- Complexity: S (logic) + S (one line of UI).
- Risks: timetable edge cases (routes that return via another stop); show "check the timetable" when unsure.
- Evidence: journeys journey 6, fix 1; product #1; performance bug 5; benchmarks #2, #35.
- Measure: zero one-way-only suggestions after the last return; Direct buses taps.
- Quick win (the safety part is a fast-lane bug fix).

**3. Calmer phone chrome + one search/Ask field (combination D)**
- Problem: about 200 of 844px taken by chrome while a warning is live; a floating pill over buttons; two doors for one intent; search dead-ends.
- Audience: everyone on a phone (92%).
- Visitor impact: high; every page gets about 75px back and nothing floats.
- Retention: Ask opens per visit; fewer search exits.
- Reuses: `TabBar`, `Header`, `WarningBar`, `Ask.tsx` (`openAphrodite(q)`), `WhereSearch.tsx`, `search-index.json` route.
- Complexity: M. Risk: Ask's discoverability drops when the pill goes, so the tab must carry her face, and inline AskAbout cards stay.
- Evidence: design cross-site pattern 1, rec 2, mockup-chrome; data #1; journeys fix 4; performance bugs 9 to 12 (the pill's `max-width` animation is also the CLS source on almost every page).
- Measure: Ask opens per visit before/after; search exits with no result; CLS.
- Major (approval lane, one release).

**4. Facebook landings answer first (Paphos, beaches, buses guide, updates)**
- Problem: the third biggest Facebook landing is a dark box and a word; updates put four share buttons before the story.
- Audience: Facebook arrivals, 94% of known referrers.
- Visitor impact: high. Traffic: pages per Facebook visit (2.4 by in-app browser count, growth §2.2).
- Reuses: destination `content.json` intro, `knowledge.json` areas ("Best for"), `ShareUpdate`, existing jump links.
- Complexity: S to M. Risks: none beyond the photo-height change on every destination.
- Evidence: growth §3.3; journeys journeys 2 and 12; design destinations.
- Measure: next-page rate from the top four landings, via growth's `Arrive` event.
- Quick win in parts (share row to the end of updates: S), approval lane for the hero.

**5. Facts-first beach and place header (combination C)**
- Problem: first screen is all photo; decision facts sit below the fold; beaches have no words.
- Audience: Google and Facebook arrivals on place and beach pages, families.
- Visitor impact: high (the decision in three seconds).
- Reuses: `.glance`, `WeatherNow` (30 min cache, no new cost), `pois.json` `fac`/`bf`/`bwid`, `FromBase`, content's beach descriptions.
- Complexity: M. Dependencies: content writing for 132 beaches; water-quality data confirmed per `bwid` (benchmarks open question).
- Evidence: design rec 4, mockup-place; benchmarks #1, #6; data §4; content #4.
- Measure: taps on Directions/Buses from the header; scroll depth; Save rate.
- Major (approval lane).

**6. Remove the second home hero (combination F)**
- Problem: two heroes, a demo hotel under the real one, 58% idle main thread.
- Audience: home is the top route (463 pageviews).
- Visitor impact: medium-high; battery and calm.
- Reuses: `HomeBase`, `HeroDemo.tsx` (moves to `/around`), `HeroStage.tsx`.
- Complexity: S. Risk: Sam may want the demo for sharing; it keeps living on /around.
- Evidence: design home; journeys journey 5; performance bug 2.
- Measure: idle CPU on home; home scroll depth; "Staying here" events.
- Quick win (approval lane, small).

**7. One card that knows your situation ("Today from your base")**
- Problem: the base is the best feature and barely changes anything on home.
- Audience: on-trip visitors with a base or location (day 1 to 7).
- Visitor impact: very high once a base is set; zero noise when not.
- Reuses: `HereCard`, `HomeBase`, `duty.ts`, `NowTiles`, `nextDepartures`, weather API.
- Complexity: M. Dependencies: #2 (getting back), and the base being findable (see #9).
- Evidence: product §7 #10 and recommendation; journeys §5; benchmarks pattern 2.
- Measure: return visits within 7 days among base-setters vs not; taps on the card.
- Major. My signature pick (section 6).

**8. Long lists become short lists (paginate, fold, one filter row)**
- Problem: stay area 16,300px with 300 identical rows; guides 18,100px; 14 to 28 wrapped chips before results.
- Audience: planners choosing where to stay, eat or read.
- Visitor impact: high on the pages journeys scored 2 to 3/10 for choice.
- Reuses: `ListRow`, `SlidePill`, the winter list style (design's "use this as the site default"), `prefetch={false}` (performance bug 1: 185 prefetches, 1.8 MB on one scroll).
- Complexity: S to M. Risk: SEO wants links crawlable, so "Show more" must be real links or server-rendered pages.
- Evidence: design recs 5 and 6, mockup-stay, mockup-guides; performance bug 1 and fix 10; journeys choice-overload research (Kellogg).
- Measure: scroll depth and next-page rate on stay area and guides index; DOM nodes; bytes per scroll.
- Quick win.

**9. Make the base discoverable, without a form**
- Problem: "I'm staying here" lives only on hotel and around pages; 9 visitors set it all week.
- Audience: booked visitors.
- Visitor impact: unlocks distances, sorting and #7.
- Reuses: base `wlc-base-v2`, `here-index.json` + `businesses.json` pins (journeys: offer "Staying at X?" when the phone is near a licensed hotel at night), hotel search on /around.
- Complexity: S to M. Risk: guessing wrong; it must be a question with one tap, never assumed.
- Evidence: product §5.1; journeys journey 5; data §6 personalisation.
- Measure: share of on-trip sessions with a base.
- Quick win to medium.

**10. Static maps as the visual signature**
- Problem: hotel heroes are a faint coastline with no roads; 0 of 770 hotels have a photo; no map on destination, place, stay or duty pages.
- Audience: everyone; especially pages that will never have a photo.
- Visitor impact: high; it replaces grey boxes with something true and useful.
- Reuses: MapLibre style from `AroundPage`/`MapView` (OpenFreeMap), `coast.yml` extracts, the beaches dot-map pattern.
- Complexity: M. Risks: tile cost and Vercel budget (check against the $40 cap); generate at build or cache hard.
- Evidence: design pattern 2 and rec 3; data photo gaps; benchmarks pattern 1.
- Measure: taps to open the full map; LCP on listing pages stays under today's.
- Major.

**11. Weekend view (combination B)**
- Problem: 42 cards at 16,600px; nine identical village cards; Saturday's dated items missing from "This weekend".
- Audience: residents (Cyprus is the biggest country by views) and winter visitors.
- Visitor impact: high in season. Traffic: the Friday post has somewhere to land.
- Reuses: `events.ts`, `winter.ts`, `/api/ics/[id]`, Explore `?when=`.
- Complexity: M (new page type for events).
- Evidence: journeys fix 9; design events; benchmarks #5; SEO §6 events.
- Measure: weekend view exits to directions/calendar; Facebook arrivals per Friday post.
- Major (approval lane, new page kind).

**12. Design system consolidation**
- Problem: 25+ font sizes, H1 at 8 sizes on phone, about 30 row classes, 15 radius values, 30 literal colours, about 25 literal timings and an off-token easing.
- Audience: invisible to visitors directly; visible as "this feels designed".
- Reuses: tokens in `globals.css`, motion tokens (CLAUDE.md requires them), `ListRow`.
- Complexity: M (CSS refactor, one page per type QA at 390 and 1440).
- Evidence: design §design system; performance accessibility table (contrast, 44px targets, footer h4).
- Measure: count of distinct sizes/classes; axe findings; transitions-agent score.
- Major, but it makes every later item cheaper.

**13. Aphrodite answers end in one action**
- Problem: text-only answers; the visitor has to translate words into taps.
- Audience: Ask users (small today, about 70 to 80 real questions a week).
- Reuses: answer cards, `fixLinks`, base setter cards, existing pages as action targets.
- Complexity: M. Dependencies: Aphrodite's fast-lane fixes first (resolver, drive times, partial-word hits): an action on a wrong answer is worse than text.
- Evidence: aphrodite rec 11 and panel; journeys journey 13; benchmarks #1.
- Measure: taps per answer; follow-up rate.
- Major (approval lane).

**14. OG cards for the ~25 fallback page types + `og:url`**
- Problem: links into WhatsApp show a generic "Find your Cyprus." card for around pages, district pharmacies, weather months, routes, quiz.
- Audience: the person receiving a link (the next visitor).
- Visitor impact: zero pixels on our page, all of it in the chat.
- Reuses: `ogFor()` in `src/lib/og.ts`, `/api/og`.
- Complexity: S to M.
- Evidence: growth §3.2.
- Measure: arrivals with `src=share`.
- Quick win (approval lane, visual).

**15. Home ambience and image weight**
- Problem: 556 to 713 KB images for small tiles, 1932w picked at DPR 3, Commons originals on heroes, render-blocking Google Fonts.
- Audience: iPhone Safari (68% of pageviews).
- Reuses: `-900` files, `srcset` in `FeatureSlides.tsx`, sharp, `next/font`.
- Complexity: S.
- Evidence: performance bugs 2 and 3, fixes 2, 3, 5.
- Measure: LCP on /explore and /updates (lab 9.6 s and 7.7 s on slow 4G).
- Quick win.

---

## 6. Signature feature, five transformative ideas, and the one thing I'd refuse

### The signature: "Today, from where you're staying", as one sentence and one map

I agree with product's pick on substance and disagree on form. Product's version is a combined card: best beach today, next bus, last bus back, what's on tonight, tonight's pharmacy. That's five things, which is a dashboard, not a signature.

What I'd build: once a base is set (or the phone is near it), the top of Home is one card with **one sentence** and a small static map with your hotel pin:

> "Bus 101 from your stop in 8 min. Last bus back 19:40. Konnos is sheltered from today's wind (estimate)."

(Revised after the panel: my first draft opened with "Calm water at Konnos today". Maya and Dev are right that "calm" reads as "safe" to a parent. Certain facts lead; the shelter clause comes last, is labelled an estimate, and is hidden when a sea warning is in force or the wind data is stale.)

Tap it and it opens into the detail: why Konnos (wind direction against the bay's orientation, labelled as an estimate, with lifeguard status beside it), the other two sheltered beaches, tonight's pharmacy, what's on. Before a base exists, the slot is the existing "Where am I?" card, unchanged. Nothing else on Home moves.

Why this is the signature through my lens: the first three seconds show the product understands *you*, today, in a sentence. No competitor can write that sentence, because it needs your hotel, the timetable, the wind and the coastline together (benchmarks: Google Ask Maps is coming to Europe, so "an AI that answers" is no longer a differentiator). It works with Aphrodite switched off. And it gives the Facebook group something that changes every morning.

### Five most transformative ideas
1. **The signature card above**, built in the order Getting back, then Calm water, then the card.
2. **Editing as a release**: trust-leak cleanup + one "What's close" block + short lists. It's the cheapest thing on this list and the one most visitors will feel.
3. **One field for search and Ask**: the end of "Nothing found", the end of the floating pill.
4. **Static maps everywhere a place has a pin**: the visual identity a guide without photos needs, and the honest one (a map doesn't need a Commons licence).
5. **Portable trip list** (growth #5, benchmarks #4): one link that opens as a real page with a map, on any device. It fixes the Facebook/Safari/home-screen storage split, which is a design bug as much as a growth one: a heart that forgets what you saved feels broken. Nudge only in in-app browsers and at 3+ saves, as growth's own panel agreed.

### The one thing I'd refuse: the "Which side of Cyprus suits you?" matcher

Four taps of questions before a visitor gets an answer we already hold in a sentence. It's a new page kind with its own result cards, its own share card and a "personality" framing that Maya already flagged as engagement bait for a 300k local community (growth Proposal C). The better object exists in the findings: a "Best for" line at the top of every destination and a plain side-by-side compare reached from a chip (journeys fix 5, SEO cluster 14). Answer first, ask nothing. If we need a playful thing for the group, the quiz already exists and works.

---

## 7. Mockups: keep, change, drop

| Mockup | Verdict | What I'd change |
|---|---|---|
| **mockup-home** (one hero, Right now, one switchable rail) | **Keep** | Right direction: one hero, a "Right now" block, one rail with a switch. Changes: (a) when a base is set, the "You're in" card becomes the signature card, not a second card under it; (b) three hero chips, not four, so they sit on one line at 390px (the mockup already shows three, keep it); (c) the Island Update rows shouldn't use grey thumbnails when an update has no photo, use the status pill alone; (d) "Plan your days" rail must use real photos or a static map tile, never grey boxes. |
| **mockup-chrome** (warning chip, Ask as centre tab, no pill) | **Change** | Keep the warning chip in the header and the merged ask/search sheet (it's the Spotlight pattern and it's excellent). Drop the raised blue circle in the tab bar: a floating action button bolted into a tab bar is an Android/Material habit and it fights the calm of the rest. Five equal tabs, Ask's icon is Aphrodite's face. Also, the stay and guides mockups still show a search icon in the header, which contradicts "Search merges into Ask". Remove it everywhere so there's one door. Warning chip rule: shown on Home and on pages in the affected area, never on the warning's own page. |
| **mockup-place** (Cape Greco, glance strip, one map + list) | **Keep, with edits** | Best of the six. Changes: (a) the "From your base: Set it. 'I'm staying here' adds walk or drive time" cell puts onboarding copy inside a fact strip. With no base, show a different fact there (entry fee or "No direct bus") and offer "Set where you're staying" as a line under the strip; (b) three equal buttons Directions / Buses / Ask: drop Ask (it's a tab and an accordion already); make it Directions (primary) and Buses; (c) the "What's close" map must be static, opening MapLibre full-screen on tap; (d) "Safety: Cliff edges unfenced" must carry a source like every fact, or it doesn't ship. |
| **mockup-stay** (filter row, map peek, sort line, folded runs, Show 20 more) | **Keep** | Exactly the pattern for stay, eat-drink and essentials. One change: the grey thumbnail squares. We hold 1 photo for 770 stays [EVIDENCE data §2]; those squares will be empty forever. Use the winter list style: text rows, "150 m to Fig Tree Bay" as the eyebrow (that's the best line in the mockup), no image slot. "Show 20 more" must be a real link for crawlers. |
| **mockup-destination** (Where to base map, sticky jump bar, Getting here) | **Change** | Keep "Where to base yourself" (it answers the first real decision) and the sticky jump bar. But the Getting here cells show **Larnaca Airport 1 h 5 min / 67 km** and **Paphos Airport 2 h 40 min / 180 km** for Protaras. Those come from the drive-time model that caps at 60 km/h [EVIDENCE aphrodite D2; content fact 31 says Kapnos gives about 45 min to Ayia Napa]. A facts-first design that leads with an overstated figure is worse than no figure. Fix `driveMinutes` before this ships, and label it "(estimate)" per CLAUDE.md. Also shorten the photo further: the first screen should reach the "Best for" line. |
| **mockup-guides** (topic tabs, one lead, compact rows) | **Keep, with edits** | Rows at about 80px instead of 420px is the right call. Change: drop the grey thumbnail slots until we have our own photography, and show the lead photo only when it's real. "This month" as the first tab is good; it should come from guide dates, as the note says. |

Nothing I'd drop outright. If one has to wait, it's mockup-destination, until the drive-time bug is fixed.

---

## 8. What I'd measure across all of this
- Next-page rate from the top four Facebook landings (needs growth's `Arrive` event first).
- Taps to first useful answer on the first evening (journeys: 7 today, target 2).
- Ask opens per visit after the pill goes (the risk in #3).
- Page heights for stay area, events and guides index (16,000 to 18,000px today, target under 5,000).
- Idle main-thread time on home; CLS (0.008 everywhere today, all from the pill).
- Zero placeholders and zero grey boxes in a full-site screenshot crawl.

---

## 9. Response to the panel

Written after reading maya.md, dev.md and sam.md.

**Where all four of us landed independently.** Static maps in the page, MapLibre only on a tap: each of us named design #3 as wrong or needing a rule. One share control, never a row of four. Hide the placeholders first. Move the "Staying at…?" demo to /around (Sam won't defend it, so that's settled). Refuse a Wrapped-style end-of-trip card (Maya and Sam refuse it outright; I challenged it in section 2). Last bus back ships first as a safety fix. When four lenses reach the same answer without talking, ship it.

**What I'm changing because of the others.**
- **The signature sentence (Maya, Dev).** They're right, and it's the most important correction anyone made to my file. "Calm water at Konnos today" is a design failure as much as a safety one: the first three seconds have to be *true*, not just clear. I've rewritten it in section 6. Certain clauses first (next bus, last bus back), "sheltered from today's wind (estimate)" last, hidden under a sea warning or stale data. Dev's rule that a stale clause hides rather than showing old numbers is a design rule too: empty is better than wrong.
- **Who sees the card (Sam).** His number changes my ranking: only 45 of about 220 Facebook landings were Home, and base-setting is about 9 people a week. A Home card that only lights up for base-setters is a beautiful thing few people see. So the card needs a no-base state that's still useful (by location after "Where am I?", or by area: "Sheltered beaches on the east coast today (estimate)", which is also postable), and item 4, Facebook landings answer first, moves up to sit alongside Getting back.
- **Design-system consolidation (Maya).** Fair. Not a project; a rule applied to every page the other releases touch. I drop it from a standalone item to a standing constraint.

**Where I hold my position.**
- **To Maya, on one field for search and Ask.** She agrees the Spotlight version answers her challenge (instant name matches first, Ask as the last row), and so does Dev, for a cost reason I hadn't given: the index answers first, so Haiku runs less. Maya would still wait on the tab. I'd accept her sequencing: merge the field now inside the search fix, and decide whether Ask earns a tab once clean Ask telemetry exists. What I won't accept is keeping the floating pill in the meantime.
- **To Sam, on share.** I said one glyph in the header's right slot; he says one control near the top on forwardable pages. That's the same position. My condition: same place on every page type, system share sheet, no labels, Copy post moved out of the visitor UI. His condition, that the four pages people actually forward (pharmacies tonight, events, updates, next buses) get it, is right.
- **To Sam, on the Guest guide QR.** He expects me to object. I don't object to the idea; I object to the order. A QR code on a fridge door sends a guest to an around page that today shows three "Feature your business" boxes on their own hotel. Print is permanent and we can't fix it after it's taped up. Ship the cleanup and the one "What's close" block first, then one designed A4 template, tested on paper with two real hosts.
- **To Dev, on the index.** His slice plan (A inside the trip link and search fix, B inside This weekend, C after telemetry) is exactly how I'd want it: every slice ships with something a visitor can see. Agreed. And I back his refusal of public pages of Aphrodite's answers: model prose at a stable URL under our name is the opposite of a calm, trustworthy page.

**The strongest disagreement, and how it resolves.** What the signature *is*: Maya and Dev say the engine ("there and back"), Sam says the trip link, I say the one-sentence card. Dev's combined call is right, and I sign it: one deterministic `trip(from, to, when)` engine, shown as one sentence on Home and on place pages, carried between devices and into WhatsApp by the trip link. My job in that stack is the surface. The trip link's receiving page has to pass my test too: in three seconds, a card with the place count and area, a static map, then the list. Never a page of links.

**What we'd measure together:** zero one-way bus suggestions; next-step rate for Facebook arrivals (Sam's yardstick, which Maya has adopted and I adopt too, replacing pages per visit); taps to the first answer on night one (7 to 2); share of trip-link opens that set a base.

---

## 10. Summary (10 lines)

1. The site doesn't need a redesign; it needs an editor: fewer blocks, said once, facts before photos.
2. Most right: design's "editing" diagnosis and product's "highest where it answers now, from here".
3. Most wrong: interactive maps in page flow (use static maps, MapLibre on tap) and share buttons in six new places (fix OG cards instead).
4. Ship first: the trust-leak cleanup (placeholders, sample pages, letter avatars) and Getting back (last bus back).
5. Combine: getting back, weekend view, beach header, one search/Ask field, home second hero plus idle CPU, one "What's close" block.
6. Signature: one sentence and a small map at the top of Home, "Today, from where you're staying", certain facts first, nothing else moves; the visible surface of Dev's "there and back" engine, carried by Sam's trip link.
7. Mockups: keep home, place, stay, guides; change chrome (no raised FAB, no header search icons) and destination (drive times are wrong).
8. Glance strips cap at three cells; Aphrodite answers end in one action; provenance marks only the exception.
9. Refuse the "Which side of Cyprus suits you?" matcher; a "Best for" line and a compare view answer it without a quiz.
10. Measure next-step rate for Facebook arrivals, taps to first answer, page heights and idle CPU; after the panel, "calm" became "sheltered (estimate)" and Facebook landings moved up.
