# Design audit: UI/UX and visual design (Apple school)

Role: design. Server :3202 (production build in `.next`), 1 Dec 2026. Research only; nothing in the repo was changed.

Labels: [OBSERVED] seen in a screenshot or interaction (file named) · [EVIDENCE] measured or from code/data · [OPINION] design judgement.

## How this was done
- 63 URLs covering every page type in the README, at 390x844 (first screen + full page) and 1440x900 (first screen + full): `shots/design/phone-<name>-top|full.png`, `desktop-<name>-top|full.png`. Page list: `shots/design/pages.json`; script `shots/design/shoot.js`.
- Per page metrics (CLS, height, tap targets under 40px, H1 size, words, horizontal overflow): `shots/design/metrics.json`.
- Interactions on a phone (menu, Where am I with a location, Near me on beaches and buses, hotel search on /around, search typing, save, consent): `shots/design/ix-*.png`, script `interact.js`. Aphrodite sheet: `ix-aphrodite-desktop*.png` (answers can't run locally).
- Dark mode sample of 12 pages: `phone-dark-*-top.png`.
- Live check with the Vercel fetch: live HTML matches the local build (same image count on `/stay/protaras`: 1; on `/places/cape-greco`: 6 with Commons URLs). Commons photos are blank locally and present live; I judged photo layouts with that in mind. I searched those two fetched pages for image tags only; I did not read them in full.
- Code read: `globals.css` (1,628 lines), `layout.tsx`, `Header`, `TabBar`, `page.tsx` (home), `Detail`, `MapView`, component inventory.

## Headline
[OPINION] The site already has a coherent, calm base: warm off-white, one sea-blue action colour, Inter Tight headlines, pill controls, good dark mode, near-zero layout shift. The first screen of most pages is clear. What stops it feeling like a premium app is not the visual style; it's **editing**. Pages say everything at once (16,000 to 18,000px lists, two "around" blocks per listing, two heroes on the home page), the phone chrome takes about a quarter of the screen, and the one thing that would make a travel guide feel alive, **a real map**, appears on only one page type.

---

## Per page type

Scores (Visual quality and premium feel / Mobile experience / Ease of navigation) are in `findings/scores-design.csv` with reasons.

### Home `/` (6 / 7 / 6)
- Works [OBSERVED phone-home-top]: "Ask Cyprus anything." over a real photo, Aphrodite's face, a question box with rotating examples and four one-tap questions. Purpose is obvious in 3 seconds. Where am I card is immediately useful (ix-here: "You're in Ayia Napa, near Cornelia").
- Doesn't [OBSERVED phone-home-full, 6,135px]: after the first screen the page stacks Island Updates, NowTiles, QuickLinks, a winter card, then a **second full hero** ("Staying somewhere? See what's around you." with the auto-typing hotel demo), a legend paragraph, three photo rails with the same shape (Where to? / Beaches / Must-see), interest tiles, quiz, community card and a long footer. Two heroes compete; the demo shows hotels the visitor isn't staying at (journeys found the same).
- Missing: an order that follows the visitor (ask, then right now, then plan).
- Fix: one hero, a "Right now" block, one rail with a switch; move the "Staying at…?" demo to /around where it explains itself. Mockup: `mockups/design-home.html`.

### Explore, events, festivals, Christmas markets (6 / 6 / 6)
- Works [OBSERVED phone-explore-top]: sliding tabs (Places, Events, Festivals, Updates), feature slides with real photos and a source line, four icon shortcuts.
- Doesn't [OBSERVED f-events]: 42 events at 16,600px. Every card carries Add to calendar, Directions, a venue chip and a source link; the nine official Christmas villages repeat the same sentence nine times. Area filter is a native select while date is chips (two filter languages on one screen). /christmas-markets lights no tab.
- Fix: group sibling events ("Nine Christmas villages, 21 Nov to 6 Jan" with a small map and the nine names), keep one action per card (open), put calendar/directions/source in an event detail sheet. One filter row.

### Island Updates list and item (7 / 7 / 6)
- Works [OBSERVED phone-update-*]: status pills "Warning in force", "Confirmed", "Announced, not decided" are the clearest trust device on the site. Items read like news, with a status box.
- Doesn't: four share buttons on two rows (Share, Facebook, Copy link, Copy post) sit between the summary and the story. Tab bar highlights nothing on /updates. The site-wide warning bar also shows on the warning's own page.
- Fix: one Share (system sheet) at the top, the rest at the end; light Explore for /updates; hide the bar on its own item.

### Destinations index, area, locality (6 / 6 / 6)
- Works [OBSERVED f-dest-area]: editorial hero (live photo), strong copy, locality chips, a good climate chart, airport cards, FAQ accordions.
- Doesn't: 11 stacked sections (9,500px) with no area map. On a phone the hero fills the first screen with no facts; the breadcrumb comes after it. "Stay: closest to the sea" shows Thalassines 10, 12, 13, 14, 15, 16 in a row [OBSERVED]. "Weather" heading then "Month by month" heading (double). In-page section nav isn't sticky. Locality pages use a card header, area pages a photo header.
- Fix: "Where to base yourself" map (the first real decision), sticky jump bar, shorter hero. Mockup: `mockups/design-destination.html`.

### Place page and place around page (6 / 6 / 6)
- Works [OBSERVED f-place]: "Why go", "What you'll find", "Before you go" copy is the best editorial voice on the site. Walks from here, Direct buses, inline Ask Aphrodite card with three specific questions.
- Doesn't: first screen is all photo; first fact is below the fold. Breadcrumb "Home / Ayia Napa / Cape Greco / Cape Greco". Two "around" blocks (rail of nearest + tabbed list) repeat each other. No map on the page; the real MapLibre map exists only on /around (offline it falls back to a radar diagram whose labels overlap [OBSERVED f-listing-around]). `/places` is a 404 [OBSERVED phone-places-top]; nothing links to it, but a trimmed URL dead-ends.
- Fix: facts-first header with a glance strip (from your base, today's weather and sea, the key fact), one map + list "What's close". Mockup: `mockups/design-place.html`. Redirect `/places` to `/must-see`.

### Must-see (6 / 7 / 6)
- Works: the UNESCO feature card is premium.
- Doesn't [OBSERVED f-must-see]: the same block (photo rail + "More to see" list + Show all) repeats for 8 areas; list rows use identical tinted icon circles. Interest chips and area chips sit in two wrapped rows.
- Fix: island map with must-see pins and an area switch; one block visible at a time.

### Beaches index (7 / 7 / 7)
- Works [OBSERVED phone-beaches-top, ix-beaches-nearme]: "Find your beach." plus a live conditions strip (wind, sea, sunset) and an island dot map; Near me sorts and says so. One of the best first screens. Don't redesign.
- Fix (small): thumbnails in rows, tappable map areas, filters in the URL.

### Beach listing (5 / 6 / 6)
- Works: facilities grid with icons; action tiles are 64px targets.
- Doesn't [OBSERVED f-beach]: no description text (content found 0 of 132), 76 of 132 without photo; Nissi Bay's first screen is entirely photo. "Direct buses" opens with a privacy paragraph before any bus. Same double "around" block. No weather or sea temperature, although /beaches shows it.
- Fix: as place page (mockup-place), bring the conditions strip from /beaches into the header.

### Hotel listing (5 / 7 / 7)
- Works [OBSERVED phone-hotel-top]: clear template; the intro sentence "Potami Beach is about 12 min walk away (estimate)" is exactly the right first fact; "I'm staying here" is well placed.
- Doesn't: zero hotel photos (data: 0 of 770) so every hotel opens on the same faint coastline SVG with a pin and no roads or labels; a 5-star and a guesthouse look identical; class isn't in the header.
- Fix: a real static map tile hero (the MapLibre style already used on /around) with the nearest beach drawn; class and nearest beach/bus/supermarket in a glance strip.

### Restaurant / bar listing (4 / 6 / 6)
- Same template with less in it: type, address, phone. Data glitch shows: "Super ''s'' Restaurant" [OBSERVED]. Breadcrumb goes to the area, not the cuisine list the visitor came from.
- Fix: cuisine and neighbourhood in the header; context-aware back.

### Pharmacy / supermarket listing (4 / 6 / 6)
- Hero is an empty grey band [OBSERVED phone-pharmacy-top]; title is the pharmacist's name. The link to tonight's duty pharmacies is right.
- Fix: lead with "On duty tonight" or "Not on duty today" and the hours; drop the empty hero.

### Listing around page (5 / 6 / 7)
- Works: "Closest to Maris Grand" summary then "What's around" is the right order; live map with numbered pins.
- Doesn't [OBSERVED f-listing-around]: 13 category chips wrap to 7 rows; "Buses from here" repeats a full card per stop; **three empty dashed "Featured spot / Feature your business" cards are shown to visitors** on every around page (journeys saw the same). They look unfinished and cheapen the page.
- Fix: hide empty partner slots (fast lane); one scrolling category row; map sticky beside the list on desktop.

### Stay index and area (4 / 4 / 5)
- Works: the index map with counts per area [OBSERVED phone-stay-top].
- Doesn't [OBSERVED f-stay-area]: /stay/protaras is 16,300px: 7 rows of area chips, 21 beach chips, then about 300 identical rows with an "H" letter avatar. One image on the whole page (live too). "Closest to the sea" starts with eight Thalassines villas. No filter for type or class, no map.
- Fix: mockup `mockups/design-stay.html`: one scrolling filter row, map peek, sort line, fold same-name runs, Show 20 more. Same pattern serves eat-drink and essentials.

### Hotels near a beach (5 / 6 / 6)
- Beach page leads with "5 within 1.5 km. Closest first." (good). Index is 69 beach rows with "B" avatars (9,600px) and repeated "All places to stay" links.
- Fix: map with a 1.5 km ring; index grouped by area and collapsed.

### Eat and drink (5 / 6 / 6)
- "Distances from" neighbourhood chips are a smart idea [OBSERVED phone-eat-cuisine-top]. Rows use letter avatars ("E"), no photos, no map.
- Fix: cuisine glyphs instead of letters; desktop map + list split.

### Essentials (4 / 5 / 5)
- Index is grey panels of underlined links (80 of 92 tap targets under 40px [EVIDENCE metrics.json]). Area/kind pages open with 14 wrapped chips before a single result ("Supermarkets in Ayia Napa", 1 listed).
- Fix: "Essentials near you" nearest-first using Where am I, scrolling chips, 44px rows.

### Buses index and stop page (7 / 8 / 7)
- Works [OBSERVED ix-buses-nearme]: route badges, "in 8 min", "Timetable" labels read like a transit app. Near me is fast. CLS 0. Keep.
- Doesn't: stop titles are full official names (3-line H1) with a Greek all-caps eyebrow above.
- Fix: title = short stop name + direction; official name in the details.

### Petrol (7 / 7 / 7)
- "Same litre, different price." card with a segmented fuel switch is well made. The big "€12.85" reads as a price before you read that it's the saving on a tank.
- Fix: "Save up to" above the figure.

### Pharmacies on duty (7 / 7 / 7)
- Date eyebrow and hours as the headline: the purpose is obvious. Plain and right. Add a map of tonight's pins.

### Weather index and month (6 / 6 / 6)
- 12 month chips, area table. The destination page's climate chart is better than anything on /weather. Reuse it here.

### Know before you go, practical, living, history (6 / 6-7 / 6)
- Sourced fact cards, consistent. Know before you go is 12,400px with 11 wrapped chips and no way back up: use accordions and a sticky section control. History timeline is the most editorial of the four. Practical, Essentials and Know before you go are three hubs for overlapping jobs [OPINION].

### Guides index and guide (5 / 5 / 6)
- Index [OBSERVED f-guides]: 36 full-width photo cards, 18,100px on a phone, mostly grey until own photos arrive. Guide pages: the breadcrumb repeats the full title, then a 5-line H1 at 40px; the "Quick answer" box is good.
- Fix: mockup `mockups/design-guides.html` (topic tabs, one lead, compact rows); cap phone H1 near 32px; breadcrumb ends at "Guides".

### Distances (6 / 5 / 6)
- Route page "60 km / 55 min" is clear. Index is a wide table that scrolls sideways inside the page at 390px. Use cards per destination on phone and a small route map.

### Things to do (4 / 6 / 5)
- Six plain grey text tiles; category pages repeat Must-see content. A third route to the same places (Explore, Must-see, Things). Fold into Explore interests.

### UNESCO, wine (6 / 6-7 / 6)
- Clean and credible. A page about wine routes without a route map is the clearest missed map.

### Winter (7 / 7 / 7)
- The best long page [OBSERVED f-winter]: quiet list rows with date blocks, clear sections (Coming up, villages, When it rains with city chips, Snow on Troodos, Holidays). Editorial without cards. **Use this list style as the site's default.**

### Quiz (6 / 7 / 6), search (6 / 7 / 6), saved (5 / 6 / 6)
- Quiz answer rows are 56px, good. Search has a tidy "Find nearby" grid and "Or just ask Aphrodite" chips, but search and Aphrodite are two doors for one intent. Saved empty state "Start your list." is charming but its stacked card images are broken boxes [OBSERVED phone-saved-top].

### Experiences / makers (3 / 5 / 4)
- No experience pages exist (EXPERIENCES is empty). The one maker page is public with "[Lefkara silver workshop]" in square brackets as its H1 and a "Sample listing" banner [OBSERVED phone-maker-top]. Footer still lists "Stories". Unpublish or hide until real.

### Partner page (7 / 6 / 6)
- The most polished commercial page: real photo, "Advertising partner" label, offer cards. 10,000px; compact the offer list.

### About, list your business (6 / 7 / 6)
- Plain, honest. Fine.

### Aphrodite sheet (8 / 6 / 7)
- Works [OBSERVED ix-aphrodite-desktop-asked]: glass sheet, her face, "Use where I am", clear disclaimer line. Inline "Ask Aphrodite" cards with three page-specific questions are excellent.
- Doesn't: on phone the "Ask Aphrodite" pill floats over content on every page and in the first screen of events, listings, guides and updates it overlaps buttons and source links [OBSERVED ptop-*]. She has four doors (pill, inline card, home hero, search chips): too many rather than too few.

---

## Cross-site patterns

1. **Phone chrome eats the screen.** [EVIDENCE] header 64px + warning bar ~38px + tab bar ~72px + floating Ask pill ~44px = about 200 of 844px on every page while the warning is live. The warning bar appears on every page, including unrelated ones and the warning's own page. The menu sheet opens with the warning bar still visible under it [OBSERVED ix-menu].
2. **The site doesn't use maps where they would explain the most.** [EVIDENCE code] MapLibre + OpenFreeMap is in the build, but only `AroundPage` uses it. Destination, place, beach, stay, eat, essentials, wine, pharmacies on duty and listing heroes use either a static SVG or nothing. Listing heroes are a faint coastline with no roads or labels.
3. **Wrapped chip clouds as filters.** Stay area (28 chips), essentials kind (14), around (13), know before you go (11), must-see (two rows), weather (12 months). On a phone they push results below the fold and have no sticky state. One horizontally scrolling, sticky filter row would fix all of them.
4. **Everything said twice.** Listing and place pages show "Around here" as a rail of nearest items and then as a tabbed list of the same items. Home has two heroes. Updates items have four share buttons.
5. **Very long pages with no progressive disclosure.** [EVIDENCE metrics.json] guides 18,116px, events 16,632px, stay area 16,291px, credits 13,218px, know before you go 12,402px, festivals 10,485px. Accordions exist and animate well (`details`), but they're used only for FAQs.
6. **Letter avatars and identical icon circles.** "H" for every hotel, "E" for every eatery, "B" for every beach group, the same tinted circle for every sight. [OPINION] This is the single strongest "generic template" signal on the site. Use a kind glyph or nothing; a photo when we have one.
7. **Breadcrumb position wanders.** Above the title on hubs, under the hero on places/destinations, under the title on listings; on guides it repeats the whole title; on place pages it repeats the place name. On a phone a back chevron in the header would do this job better.
8. **Tab bar active state is incomplete.** No tab lights on /listing/*, /updates/*, /christmas-markets, /guides, /weather, /pharmacies-on-duty [OBSERVED ptop-*]. The header menu sheet has 10 items and lacks Guides, Updates, Weather, Pharmacies on duty and Petrol, so on a phone those are reachable only through the footer or links.
9. **Empty or sample content shown to visitors.** Three "Featured spot" placeholders per around page; the "[Lefkara silver workshop]" sample maker; broken stacked images on the Saved empty state.
10. **What's genuinely good and should stay:** near-zero layout shift everywhere (max CLS 0.021 on home, most pages 0 to 0.008 [EVIDENCE]); no horizontal page scroll on any of 63 pages at 390 or 1440 [EVIDENCE]; dark mode is complete and well tuned (12 sampled pages, no contrast failures found); motion is restrained and guarded; the status pills on Updates; the bus rows; the beaches first screen; the winter list style; Aphrodite's sheet.

### Tap targets
[EVIDENCE metrics.json] On a typical page 30 to 45 visible tap targets are under 40px. Most are repeated across pages: footer links (163x32), breadcrumb links (~20px high), "See all" links (26px), chips (36 to 38px), home ask chips (36px). Apple's minimum is 44x44pt. Footer and breadcrumb are the easy wins; essentials (80 of 92 small) and events (144 of 203) are the worst pages.

### Desktop (1440)
[OBSERVED desktop-*-top] The 760px reading column on list pages leaves the right ~40% of the screen empty on eat-drink, buses, essentials, stay area, guides. That space is the natural home for a sticky map synced to the list (the classic split view). Nine different H1 sizes on desktop (46 to 96px) and eight on phone (30 to 56px) [EVIDENCE metrics.json].

### Motion
[EVIDENCE globals.css] Tokens exist and are used by the newer recipes, and a global `prefers-reduced-motion` rule turns off everything (line 273), which is correct. But about 25 rules still use literal timings and 12 use an off-token easing `cubic-bezier(.2,.7,.2,1)` (hero copy rise .9s, aph messages .3s, screen-in .32s, view transitions 280/450ms, sparkles, pulses). Layers stack: every navigation runs a view transition, a `.screen` slide-in and card scroll-reveals (`animation-timeline: view()`). [OPINION] Each is subtle; together they make the site feel busier than its visuals. Keep one page transition and the scroll reveals; drop the `.screen` slide when view transitions run.

### Dark mode
[OBSERVED phone-dark-*] Good. Tokens are redefined properly, the map tint switches, photos keep white ink. No issues beyond those that exist in light mode.

---

## Design system as it exists

**Tokens** (`globals.css` lines 1 to 23): motion scale (micro to very-slow, smooth-out and bounce easings); colour (`--bg #FBFAF7`, `--surface`, `--card`, `--fg`, `--muted`, `--line`, one `--accent #0A64A6`, `--danger`, `--flag`); 15 kind colours (`--k-beach`, `--k-eat` ...) with dark variants; type families (Inter Tight display, Inter body); radii `--r-lg 24 / --r-md 16 / --r-sm 10`.

**Components that are real and reused:** `Photo` (11 uses), `ListRow` (10), `KindIcon` (7), `Cards` (8), `Updates` (5), `Rail` (4), `SlidePill` (2), `Detail` hero (photo or coastline), action tiles, `.glance`, `.facts`, `.chip`, `.btn`, `.save`, `.flag`, `.eyebrow`, sticky `.top` header, `TabBar`, Aphrodite sheet.

**Where it breaks down** [EVIDENCE globals.css]:
- Type scale: 25+ distinct `font-size` values (10, 11, 11.5, 12, 12.5, 13, 14, 14.5, 15, 15.5, 16, 17, 18, 19, 20, 22, 28, 30 px plus 15 different `clamp()` headings). H1 renders at 8 sizes on phone. A 6-step scale would cover every case.
- Radius: tokens exist but 999px, 50%, 22, 20, 18, 16, 14, 12, 10, 9, 8, 6 px are all used literally (about 15 values).
- Colours: about 30 literal hex values outside the token block (`#1A7BC4`, `#0A5A97`, `#2F9E5B`, `#E0475B` ...), several near-duplicates of `--accent`.
- Rows and cards: about 30 row/card classes (`.nrow`, `.bx-row`, `.dbus-row`, `.nb-row`, `.here-row`, `.wn-row`, `.petrol-row`, `.up-card`, `.up-tile`, `.duty-card`, `.base-card`, `.going-tile`, `.int-tile`, `.ex-tile` ...) that are visually one of three things: a list row, a media card, a stat tile.
- Filters: chips (wrapped), native select, segmented pill, tab pill. Four ways to filter.
- `MapView` is the best visual component in the codebase and is used once.

[OPINION] The fix is not a new design language. It is consolidation into: one type scale, three radii, one list row (the winter style), one media card, one stat tile, one filter row, one map component used everywhere a place has a pin.

---

## Top 10 design recommendations

| # | Change | Before → after | Effort | Evidence |
|---|---|---|---|---|
| 1 | **Hide empty and sample content** (Featured spot placeholders, sample maker, Stories link, Saved empty-state images) | Visitors see "Feature your business" three times per around page → nothing until a partner exists | XS, fast lane | [OBSERVED f-listing-around, phone-maker-top, phone-saved-top]; journeys saw the same |
| 2 | **Calmer phone chrome**: warning as a header chip on relevant pages; Ask as the centre tab, merged with Search; no floating pill | ~200px of 844 taken and a pill over buttons → ~124px, nothing floating | M, approval lane | [EVIDENCE] chrome heights; [OBSERVED ptop-* overlaps]; mockup-chrome |
| 3 | **One map component everywhere a place has a pin**: MapLibre map on place, beach, destination, stay, eat, essentials, duty pharmacies, wine; static map tile instead of the coastline SVG in listing heroes | Map only on /around → the map becomes the site's visual signature | M to L (component exists; watch bundle size and tile cost with performance) | [EVIDENCE code] MapView used once; benchmarks: maps are central in Google/Apple guides |
| 4 | **Facts-first headers on place, beach and listing pages** (glance strip: from your base, today's weather and sea, key fact) | First screen all photo → decision facts in 3 seconds | S to M | [OBSERVED phone-place-top, phone-beach-top]; mockup-place |
| 5 | **One sticky, scrolling filter row** replacing wrapped chip clouds (stay, essentials, around, KBYG, must-see, weather months) | 14 to 28 chips before results → one line, results on screen | S | [OBSERVED ptop-3, f-stay-area] |
| 6 | **Paginate and fold long lists** (stay area, hotels-near index, events, guides index); group sibling events; fold same-name runs | 16,000 to 18,000px pages → 20 rows + Show more | S | [EVIDENCE metrics.json heights]; mockups stay, guides |
| 7 | **Say it once**: one "What's close" block (map + list with segment), not rail + tabs; one share button on updates; one home hero | Duplicated blocks → shorter, clearer pages | S | [OBSERVED f-place, f-hotel, phone-update-item-top, home] |
| 8 | **Consolidate the design system**: 6-step type scale (H1 max ~34px phone), 3 radii, tokens for the 30 literal colours, one list row (winter style), drop letter avatars for kind glyphs | 25+ font sizes, 30 row classes → a system that reads as designed | M (CSS refactor, visual QA on 1 page per type) | [EVIDENCE globals.css counts] |
| 9 | **Desktop split view**: list in the 760px column, sticky map in the empty right side on list pages | Empty 40% of screen → list and map in sync | M (after #3) | [OBSERVED desktop-*-top] |
| 10 | **Navigation fixes**: tab bar active state for listings, updates, guides, weather, duty; add Guides, Updates, Weather, Pharmacies on duty to the menu sheet; back chevron instead of breadcrumbs on phone; 44px footer and breadcrumb targets; redirect /places | Dead and unlit states → always know where you are | XS to S, mostly fast lane | [OBSERVED ptop-*, ix-menu, phone-places-top]; metrics small targets |

Smooth movement between related features (section 10 of the brief) [OPINION]: the right transitions here are shared-element ones, which view transitions already support in the codebase (`::view-transition-group(shared)`): a list row's pin growing into the listing's map hero, a rail photo into the place hero, the Where am I card expanding into /around. Do these after #3 and #4, with the existing duration tokens, and remove the generic `.screen` slide when they run.

Editorial presentation [OPINION]: the winter page and the place pages' "Why go / Before you go" copy are the editorial voice. Give guides and place pages a consistent reading layout (photo, short H1, standfirst, quick answer, body at 680px) and stop wrapping editorial content in cards.

What I would not change: beaches first screen, bus rows and Near me, petrol card, duty pharmacy headline, Updates status pills, Aphrodite's sheet, dark mode, the colour palette and type families.

---

## Mockups (low fidelity, grey boxes, real copy)

| File | Screenshot | Proposal |
|---|---|---|
| `/home/claude/research/mockups/design-chrome.html` | `shots/design/mockup-chrome.png` | Calmer phone chrome: warning chip, Ask as centre tab merged with Search, no floating pill |
| `/home/claude/research/mockups/design-place.html` | `shots/design/mockup-place.png` | Place page (Cape Greco): shorter photo, glance strip, one map + list "What's close", accordions |
| `/home/claude/research/mockups/design-stay.html` | `shots/design/mockup-stay.png` | Stay area (Protaras): filter row, map peek, sort line, folded same-name runs, Show more |
| `/home/claude/research/mockups/design-destination.html` | `shots/design/mockup-destination.png` | Destination: "Where to base yourself" map, sticky jump bar, getting-here glance |
| `/home/claude/research/mockups/design-guides.html` | `shots/design/mockup-guides.png` | Guides index: topic tabs, one lead, compact rows |
| `/home/claude/research/mockups/design-home.html` | `shots/design/mockup-home.png` | Home: one hero, "Right now" block, one switchable rail |

Figures in the mockups come from screenshots of our own pages (Cape Greco distances, Protaras airport times, bus routes at Protaras stops, Ayia Napa weather and sunset, fuel average). The "next bus 501 in 8 min" on the home mockup is an observed timetable example, labelled as such. Where we hold no figure (walk time from a base) the mockup shows the empty state instead of a number.

## For the panel (strongest disagreement I expect)
- Sam (growth) may want the second home hero kept because the demo is shareable; I'd move it to /around where its context is clear.
- Dev (engineering) will push back on maps everywhere (bundle and tile costs). Middle path: static map images in heroes and lists, interactive MapLibre only after a tap.
- What we'd measure: scroll depth and next-page rate on stay area and guides index before and after pagination; tap-through from listing to /around; Ask opens per visit after moving Ask into the tab bar.

## Notes for other roles
- performance: Konnos Bay card on /places/cape-greco loads the full-size Commons original; global `.screen` + view transition + scroll-reveal all run on navigation.
- data/content: "Super ''s'' Restaurant" quote escaping; Thalassines 10 to 17 dominate "closest to the sea"; fig-tree-bay place says facilities "Not yet verified" while bea-00985 lists them.
- product: empty Featured spot slots and the sample maker page are public.
