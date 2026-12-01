# Performance, interaction QA and accessibility (role: performance)

Researcher: performance lead, port 3203, 1 Dec 2026. Research only: nothing in the repo, Vercel or data was changed.
Scripts: `/home/claude/research/perf/` (measure.js, qa_*.js, axe.js, idle.js, prefetch.js, profile.js). Raw data: `perf/metrics-phone.json`, `perf/metrics-desktop.json`, `perf/axe.json`, `perf/lh/*.json`. Screenshots: `shots/performance/` (94 files). Scores: `findings/scores-performance.csv`.

## 1. Method

- **Pages**: one real example of every page type in the README list (60 URLs incl. 404 and /offline), against the production build in `.next` served by `next start -p 3203`.
- **Phone lab**: Playwright Chromium, 390x844 at DPR 3, iPhone UA, CDP 4x CPU slowdown, 150 ms latency, 1.6 Mbit/s down (slow-4G, Lighthouse's mobile profile). Measured with PerformanceObserver (LCP, CLS, long tasks / TBT), CDP Network (requests, wire bytes by type), CDP Performance (script, task, layout time), then scrolled the full page to catch late shifts and lazy loads. **Desktop**: 1440x900 unthrottled.
- **Lighthouse 13** (mobile, simulated) on home, beaches, a hotel listing and a place page.
- **Interaction QA**: scripted clicks of every feature (below), geolocation mocked to Ayia Napa 34.9877,33.9986, Paphos 34.7571,32.4129, Kyrenia (north), London and open sea; denied permission; offline via the service worker; mocked clock to test expiry.
- **Accessibility**: axe-core 4 (WCAG 2.0/2.1/2.2 A+AA + best practice) on all 60 pages in light, 16 in dark (76 runs); keyboard tab walk on 3 pages; dialog focus checks; 320px reflow and root font 200%.
- **Real users**: Vercel Web Analytics 24 Nov to 1 Dec. Speed Insights field data (LCP/INP/CLS) could not be read: the observability query returns **402 payment required** on this plan, so there is no real-user Web Vitals in this report. Dami can see Speed Insights in the Vercel dashboard; someone should copy the p75 numbers in.

### Caveats (read before quoting numbers)
- **Commons photos and Google Fonts are blocked in this workspace.** Every lab LCP below is a text LCP. On the live site, pages with a Commons hero (destinations, places, beaches with photos) will have an image LCP, and the Google Fonts stylesheet is render-blocking. Live LCP will be worse than these numbers on photo pages. Treat the table as relative (which pages are heavy), not absolute.
- Two CPUs were shared with nine other researchers' servers, so TBT values are noisy and inflated. The idle-animation and prefetch findings were re-measured in isolation and are solid.
- Local `next start` does not compress route-handler JSON (search-index, stops-index); Vercel does. I quote gzip sizes for those.

### Real-user context [EVIDENCE: Vercel Web Analytics, 24 Nov to 1 Dec]
- 402 visitors: mobile 328 (82%), desktop 63, tablet 11. Pageviews: iOS 1,599 of 2,336 (68%), Android 358, Mac 307, Windows 59.
- **The main device is an iPhone in Safari at DPR 3.** That matters for images: any `srcset` that offers a 900w and a 1932w file will pick the 1932w on an iPhone.
- Top routes by pageviews: `/` 463, `/listing/[id]` 209, `/destinations/[slug]` 129, `/eat-drink/[area]/[slug]` 121, `/guides/[slug]` 116, `/around` 116, `/explore` 107.

## 2. Metrics per page type (phone lab, plus desktop LCP/TBT)

| Page type | Example | Phone FCP / LCP ms | Phone CLS | Phone TBT ms (long tasks, max) | Requests | Transferred KB | JS KB | Img KB | HTML KB | DOM nodes | Desktop LCP / TBT ms |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 404 | `/this-does-not-exist` | 588 / 668 | 0.008 | 179 (2, 224) | 57 | 409 | 158 | 4 | 8 | 218 | 356 / 0 |
| home | `/` | 1220 / 1220 | 0.000 | 3816 (38, 782) | 85 | 1246 | 191 | 629 | 19 | 589 | 1044 / 1297 |
| explore | `/explore` | 1356 / 9560 | 0.008 | 1410 (15, 425) | 81 | 1857 | 225 | 1257 | 14 | 371 | 680 / 1136 |
| explore events | `/explore/events` | 720 / 720 | 0.008 | 2315 (32, 407) | 33 | 293 | 165 | 4 | 21 | 904 | 148 / 10 |
| christmas markets | `/christmas-markets` | 1084 / 1084 | 0.008 | 3893 (39, 553) | 60 | 444 | 177 | 4 | 16 | 606 | 148 / 106 |
| updates list | `/updates` | 812 / 7736 | 0.012 | 661 (5, 495) | 68 | 1740 | 192 | 1257 | 10 | 287 | 380 / 0 |
| update item | `/updates/christmas-villages-and-markets-open` | 900 / 4800 | 0.008 | 443 (7, 151) | 65 | 1029 | 191 | 560 | 12 | 303 | 512 / 179 |
| destinations index | `/destinations` | 708 / 708 | 0.008 | 820 (15, 223) | 67 | 494 | 153 | 4 | 11 | 283 | 360 / 175 |
| destination area | `/destinations/ayianapa` | 872 / 872 | 0.009 | 609 (16, 292) | 105 | 816 | 162 | 4 | 24 | 894 | 564 / 131 |
| locality | `/destinations/ayianapa/town-centre` | 988 / 988 | 0.009 | 987 (17, 220) | 107 | 809 | 159 | 4 | 18 | 945 | 428 / 27 |
| place | `/places/cape-greco` | 1196 / 1196 | 0.007 | 2246 (13, 869) | 77 | 533 | 139 | 4 | 16 | 486 | 176 / 499 |
| place around | `/places/cape-greco/around` | 1188 / 1188 | 0.008 | 1070 (13, 352) | 88 | 627 | 153 | 4 | 34 | 637 | 228 / 156 |
| must-see | `/must-see` | 784 / 784 | 0.007 | 2945 (21, 1418) | 113 | 897 | 160 | 4 | 33 | 1765 | 536 / 370 |
| beaches index | `/beaches` | 844 / 844 | 0.007 | 2127 (16, 580) | 82 | 601 | 160 | 4 | 23 | 974 | 428 / 11 |
| beach listing | `/listing/bea-00966` | 1076 / 1076 | 0.009 | 998 (12, 209) | 74 | 537 | 160 | 4 | 21 | 485 | 364 / 39 |
| hotel listing | `/listing/cy-00011` | 1236 / 1236 | 0.009 | 1670 (26, 270) | 76 | 723 | 207 | 137 | 21 | 469 | 364 / 0 |
| restaurant listing | `/listing/cy-00002` | 904 / 904 | 0.008 | 1717 (19, 344) | 72 | 528 | 160 | 4 | 20 | 442 | 168 / 457 |
| bar listing | `/listing/cy-00138` | 1164 / 1164 | 0.008 | 1521 (14, 731) | 70 | 530 | 160 | 4 | 20 | 440 | 432 / 40 |
| pharmacy listing | `/listing/pha-00008` | 1000 / 1000 | 0.008 | 634 (8, 366) | 61 | 454 | 184 | 4 | 11 | 307 | 380 / 0 |
| supermarket listing | `/listing/sup-00845` | 612 / 612 | 0.008 | 307 (8, 156) | 61 | 420 | 160 | 4 | 11 | 294 | 372 / 0 |
| attraction listing | `/listing/att-camel-park` | 756 / 756 | 0.007 | 676 (6, 490) | 72 | 549 | 160 | 4 | 20 | 447 | 388 / 1 |
| listing around | `/listing/cy-00011/around` | 768 / 3072 | 0.008 | 959 (16, 425) | 87 | 805 | 213 | 137 | 37 | 958 | 476 / 8 |
| stay index | `/stay` | 712 / 712 | 0.009 | 411 (6, 337) | 65 | 518 | 163 | 4 | 14 | 322 | 372 / 0 |
| stay area | `/stay/ayianapa` | 1060 / 1060 | 0.007 | 904 (19, 361) | 152 | 1521 | 156 | 4 | 26 | 3554 | 392 / 1 |
| hotels-near | `/hotels-near/agia-thekla-beach` | 696 / 696 | 0.008 | 1254 (9, 753) | 77 | 588 | 172 | 4 | 12 | 400 | 356 / 0 |
| eat-drink area | `/eat-drink/ayianapa` | 720 / 720 | 0.008 | 903 (12, 356) | 79 | 543 | 153 | 4 | 10 | 294 | 240 / 0 |
| eat-drink cuisine | `/eat-drink/ayianapa/restaurants` | 768 / 768 | 0.008 | 1425 (17, 771) | 68 | 616 | 152 | 4 | 17 | 641 | 312 / 0 |
| essentials | `/essentials` | 1444 / 1444 | 0.008 | 299 (4, 196) | 103 | 798 | 149 | 4 | 10 | 301 | 120 / 0 |
| essentials area/kind | `/essentials/akamas/fuel` | 736 / 736 | 0.008 | 548 (9, 224) | 78 | 588 | 152 | 4 | 11 | 355 | 132 / 0 |
| around | `/around` | 756 / 756 | 0.008 | 530 (7, 389) | 38 | 355 | 158 | 4 | 12 | 244 | 360 / 0 |
| buses index | `/buses` | 700 / 700 | 0.007 | 343 (8, 201) | 54 | 416 | 157 | 4 | 47 | 3040 | 340 / 0 |
| bus stop | `/buses/stop/bus-10-3781` | 904 / 904 | 0.008 | 1101 (13, 229) | 84 | 575 | 162 | 4 | 13 | 421 | 340 / 0 |
| petrol | `/petrol` | 660 / 660 | 0.007 | 1015 (12, 346) | 74 | 595 | 183 | 4 | 21 | 416 | 440 / 0 |
| pharmacies on duty | `/pharmacies-on-duty` | 716 / 716 | 0.008 | 482 (4, 454) | 60 | 443 | 154 | 4 | 10 | 263 | 340 / 0 |
| pharmacies district | `/pharmacies-on-duty/famagusta` | 608 / 744 | 0.008 | 830 (8, 565) | 68 | 473 | 155 | 4 | 12 | 310 | 348 / 0 |
| weather index | `/weather` | 1036 / 2016 | 0.008 | 194 (4, 131) | 71 | 499 | 154 | 4 | 10 | 378 | 340 / 0 |
| weather month | `/weather/january` | 720 / 720 | 0.008 | 221 (5, 148) | 68 | 525 | 170 | 4 | 11 | 363 | 348 / 0 |
| know before you go | `/know-before-you-go` | 696 / 696 | 0.008 | 425 (10, 151) | 54 | 408 | 149 | 4 | 22 | 511 | 140 / 0 |
| practical | `/practical` | 1332 / 1332 | 0.008 | 245 (3, 165) | 53 | 397 | 149 | 4 | 10 | 290 | 292 / 0 |
| living in cyprus | `/living-in-cyprus` | 860 / 860 | 0.008 | 146 (2, 159) | 53 | 398 | 149 | 4 | 13 | 327 | 128 / 0 |
| cyprus history | `/cyprus-history` | 644 / 644 | 0.008 | 157 (4, 139) | 57 | 422 | 149 | 4 | 11 | 322 | 424 / 0 |
| guides index | `/guides` | 648 / 748 | 0.008 | 1360 (23, 381) | 58 | 462 | 149 | 4 | 20 | 633 | 344 / 0 |
| guide | `/guides/christmas-new-year-and-epiphany-in-cyprus` | 692 / 692 | 0.008 | 372 (4, 237) | 60 | 438 | 150 | 4 | 16 | 352 | 420 / 0 |
| distances index | `/distances` | 792 / 792 | 0.008 | 256 (8, 199) | 92 | 619 | 149 | 4 | 14 | 882 | 144 / 26 |
| distance route | `/distances/larnaca-airport-to-ayia-napa` | 788 / 788 | 0.008 | 420 (4, 240) | 59 | 439 | 169 | 4 | 10 | 245 | 536 / 0 |
| things index | `/things` | 708 / 708 | 0.008 | 316 (6, 182) | 62 | 451 | 157 | 4 | 10 | 250 | 372 / 7 |
| things category | `/things/beaches` | 884 / 884 | 0.007 | 157 (3, 164) | 67 | 466 | 153 | 4 | 11 | 404 | 392 / 0 |
| unesco | `/unesco` | 668 / 668 | 0.008 | 288 (7, 232) | 73 | 548 | 169 | 4 | 15 | 600 | 352 / 0 |
| wine | `/wine` | 856 / 856 | 0.008 | 334 (5, 225) | 65 | 513 | 170 | 4 | 14 | 557 | 372 / 0 |
| winter | `/winter` | 756 / 756 | 0.001 | 449 (11, 243) | 84 | 604 | 151 | 4 | 22 | 993 | 368 / 2 |
| quiz | `/quiz` | 704 / 1832 | 0.011 | 73 (1, 123) | 56 | 396 | 149 | 4 | 9 | 244 | 428 / 0 |
| search | `/search?q=nissi` | 676 / 676 | 0.008 | 608 (3, 593) | 44 | 1209 | 172 | 4 | 9 | 241 | 436 / 0 |
| saved | `/saved` | 740 / 2668 | 0.007 | 577 (5, 377) | 32 | 284 | 161 | 4 | 13 | 198 | 352 / 0 |
| maker | `/makers/silver-sample` | 748 / 748 | 0.008 | 282 (6, 167) | 62 | 460 | 184 | 4 | 11 | 289 | 248 / 0 |
| partner page | `/partners/cy-cruises` | 916 / 3536 | 0.008 | 247 (8, 157) | 65 | 793 | 189 | 351 | 14 | 409 | 352 / 0 |
| about | `/about` | 712 / 712 | 0.008 | 164 (3, 189) | 56 | 430 | 184 | 4 | 9 | 233 | 128 / 8 |
| list your business | `/list-your-business` | 812 / 812 | 0.009 | 320 (3, 217) | 54 | 396 | 149 | 4 | 10 | 235 | 140 / 0 |
| credits | `/credits` | 592 / 836 | 0.009 | 2035 (25, 439) | 57 | 403 | 149 | 4 | 25 | 1188 | 372 / 7 |
| stories | `/stories` | 628 / 628 | 0.008 | 134 (5, 154) | 54 | 400 | 153 | 4 | 9 | 230 | 368 / 0 |
| offline | `/offline` | 632 / 632 | 0.008 | 413 (3, 444) | 54 | 412 | 161 | 4 | 9 | 223 | 492 / 0 |


Lighthouse mobile (local, photos and fonts blocked): home perf 98 / a11y 93 / best practice 96, total 912 KiB; beaches 100/95/96; hotel listing 100/92/96; Cape Greco 100/93/96. Flags on every page: render-blocking requests (Google Fonts CSS), legacy JS polyfills, ~22 KiB unused CSS, heading order, touch targets.

**Horizontal overflow: none** on any page at 390px or 1440px, and none at 320px on the five pages tried with root font at 200%. [OBSERVED]

## 3. Heaviest routes and why

| Route | What makes it heavy | Evidence |
|---|---|---|
| `/` home | (a) ~15 infinite CSS animations in the lower HeroStage (Ken Burns `kb`, `glow` with `mix-blend-mode:soft-light`, two `drift` SVG seas, 8 `twinkle` sparkles with box-shadow, `bob`, `blink`, `pin` box-shadow, orb `aphface`) run even when scrolled off-screen. (b) The Island Updates tile loads `/img/explore/feature-christmas.jpg`, 1932x2163, 556 KB, for a small tile. (c) 22 KB of page JS on top of 124 KB shared. | Idle 5 s at 4x CPU: **2,908 ms main-thread busy with motion on, 61 ms with reduced motion** (58% vs 1%). An inner guide page idles at 67 ms. `document.getAnimations()` lists them. [OBSERVED] |
| `/explore`, `/updates`, `/updates/[slug]` | Feature and update photos at full size: feature-snow.jpg 713 KB, feature-christmas.jpg 556 KB. FeatureSlides has `srcset` 900w/1932w with `sizes=92vw`; at DPR 3 the browser needs ~1076 px so it takes the 1932w file. Update cards (`src/components/Updates.tsx` line 26) have no srcset at all. | /explore 1.86 MB, lab LCP 9.6 s; /updates 1.74 MB, LCP 7.7 s; update item 1.0 MB, LCP 4.8 s on slow 4G. [OBSERVED] |
| `/stay/[area]`, `/must-see`, `/eat-drink/[area]/[slug]`, listings | **Next.js `<Link>` prefetch on every row.** Static pages prefetch their full RSC payload when the link enters the viewport. | Scrolling `/stay/ayianapa` once on a phone fires **185 prefetches = 1.8 MB**; `/must-see` 74 = 673 KB; eat-drink cuisine 79 = 716 KB; a hotel listing 36 = 331 KB. On Vercel each is also an Edge Request. [OBSERVED, prefetch.js] |
| `/stay/[area]`, `/buses`, `/must-see` | Very large DOM: 3,554, 3,040 and 1,765 nodes. Must-see had a 1.4 s long task at 4x CPU. Raw HTML 412 KB, 350 KB, 313 KB (25 to 46 KB gzipped, so transfer is fine; parse and layout are not). | metrics-phone.json. |
| `/essentials/nicosia/pharmacy` | Largest HTML in the build: 602 KB raw (43 KB gz). | `.next/server/app` |
| `/search` | Downloads `search-index.json` (850 KB raw, 133 KB gz) and `stops-index.json` (530 KB raw, 97 KB gz). Acceptable after compression and well cached; it would be the first thing to split if search grows. | [OBSERVED] |
| `/listing/[id]/around`, `/places/[slug]/around` | MapLibre chunk `05f6971a…js` is 1.03 MB raw (about 270 KB gz) but it is only loaded on around pages. This is correctly split. | app-build-manifest |
| Destination heroes | `data/images.json` uses **Commons originals, not thumbnails**, for `dest-ayianapa`, `dest-paphos`, `dest-nicosia`, `place-paphos-castle`, `place-konnos`, `place-cyprus-museum`, `g2`. Originals are typically several MB. I could not fetch sizes from here (Commons blocked); design saw the Konnos original loading on /places/cape-greco. | [EVIDENCE: images.json], size unverified |
| Partner and venue photos | `/img/partners/cycruises/black-pearl.webp` 202 KB, `/img/venues/glasshouse-rooftop.jpg` 136 KB, no resized variants. | [OBSERVED] |

**Shared cost on every page**: 124 KB gzipped JS (React 19 + Next 15 framework ~101 KB, layout 23 KB) and 27 KB gzipped CSS (`globals.css` is 142 KB raw, one file for the whole site). That is normal for Next 15 and not the problem. The problems are images, prefetch and animation.

**Every page has CLS around 0.008** and it is always the same element: the Aphrodite button shrinking to `is-mini` animates `max-width` and padding (layout properties), which the browser counts as a layout shift. Small, but it is the only shift on most pages and it is avoidable. [OBSERVED: shift sources `BUTTON.aph-fab is-mini`]

**Fonts**: Inter and Inter Tight come from a render-blocking Google Fonts stylesheet (`layout.tsx`). On a phone that is two extra origins before first paint and a font swap afterwards. `next/font` would self-host, preload and remove the swap shift. [EVIDENCE: code; Lighthouse "Render-blocking requests"]

## 4. Service worker, offline and install

| Check | Result |
|---|---|
| Registration | Registers on first load, controls after reload. Precache: /offline, aphrodite-rock.jpg, icon. [OBSERVED] |
| Offline, visited pages | /beaches, /pharmacies-on-duty/famagusta, a bus stop page all open offline with styles. Bus stop times still show. [OBSERVED] |
| Offline, unvisited page | Client-side tab-bar taps land on "You're offline." [OBSERVED] |
| **Offline page's only button goes to /saved, which isn't cached unless visited** | Tapping it offline shows the offline page again. Saved places live in localStorage, so /saved could work offline if it were precached. [OBSERVED] |
| **Stale-while-slow on time-critical pages** | On a slow network the SW serves the cached copy after 1.5 s (measured 3.4 s at 2.5 s latency). For `/pharmacies-on-duty/*` that can be yesterday's rota. The date is printed on the page, but nothing warns that it's old. [OBSERVED code path + timing; stale rota scenario is inference] |
| Cache growth | Every visited page and every /img/ and /_next/static file is kept until VERSION changes; no size cap. Low risk today. [EVIDENCE: sw.js] |
| Cross-origin photos | Commons photos are not cached, so saved pages show blank photo boxes offline. [EVIDENCE: sw.js origin check] |
| Manifest | Name, standalone, theme colour, 192/512/maskable icons, 3 shortcuts, iPhone splash screens for 10 sizes. Good. |
| Install prompt | Shows from the 2nd visit, after the cookie choice, dismiss stores `wlc-install`. Works. The iPhone steps say "Tap ••• at the bottom, then Share", which matches iOS 26 Safari only; on iOS 17/18 the Share button is directly in the toolbar. [OBSERVED text; iOS versions OPINION] |

## 5. Interaction QA

Everything below was clicked, not assumed. Status: works / bug.

| Feature | Result |
|---|---|
| Cookie banner | Shows on first visit, "No thanks" stores `no`, footer "Cookie settings" reopens it. Works. While open it covers the Aphrodite button (z-index 60 over 45). |
| Theme toggle | Switches to dark, label updates, persists after reload. Works. |
| Menu | Opens, focus moves into the sheet, Esc closes when focus is inside. Works. |
| Bottom tabs | Navigate; `aria-current=page` on the active tab. Note: /beaches highlights "Explore". Works. |
| Where am I? | Ayia Napa: "Ayia Napa, near Ayia Napa Monastery, 501 in 16 min". Paphos: "Paphos, near Basilica Complex, 610 in 14 min". Kyrenia, London, open sea: "We couldn't place you". Denied: clear "Location is off" message. Excellent. |
| Aphrodite sheet | Opens from FAB and home box, error state "The assistant isn't switched on yet" is friendly, background scroll locked, Esc closes. **Focus bugs**, see section 6. |
| Search | Fast, understands "Agia Napa", "Lemesos", "Λάρνακα"; clear empty state. **Bugs**: `/search?q=nissi` ignores the query (input empty); ArrowDown+Enter does nothing; "bus 101" returns two stops on "101 Street" instead of route 101; "nisi beach" lists Glyfades first, Nissi Beach not in the top 4; "pharmacy paralimni" returns pharmacist names in Greek only. |
| Save heart | Toggles with aria-pressed, appears on /saved grouped by kind, persists. No per-item remove on /saved, only "Clear list". |
| Share | Update page: Web Share gets title, text and `utm_source=share`; Copy link gives `utm_source=facebook`. Place page shares title and URL. Works. |
| Feature slides | 3 slides, dots work (aria state updates). Dots are 8x8 px targets. Works. |
| Beach filters | Area plus Blue Flag, Kids' playground, Wheelchair combine correctly (down to 2 in Paphos); Near me reorders; question chips open Aphrodite. Filters are not written to the URL. |
| Buses near me | Ayia Napa: stops with direction ("Towards New Famagusta…"), next buses with minutes. Works. |
| Bus stop page | Next buses with "Tomorrow 08:45" late at night; bad id gives a proper 404. Works. |
| **Direct buses** | Paphos to Nissi Beach at 21:59: "36 · **Leaves 16:02** · 153 min ride". That bus is tomorrow; the label uses `clockText` not `whenText`, so "Tomorrow" is missing. Empty state says "in the next few hours" though the search window is 18 h. (`src/components/DirectBuses.tsx` line 85) |
| Petrol finder | Nearest 8 stations by drive time from "Where I am" and from town chips. Works. Fuel price tabs switch, but have no `aria-controls` and no arrow-key support. |
| Duty pharmacies | Index and district pages show today's date, hours and the after-22:00 note. Works. |
| Add to calendar | 42 links on /explore/events; `/api/ics/…` returns valid `text/calendar` with all-day DTSTART/DTEND. Works. |
| Quiz | Answers lock, explanation shows, next question, counter. Works. |
| Accordion | `<details>` used on buses, winter, listings. Keyboard Enter toggles. Works. |
| Install prompt | See section 4. Works. |
| Warning bar expiry | With the clock set past the warning's `expires`, static pages paint the old warning, then remove it after hydration: **CLS 0.039 on MAIN**. Between 06:00 expiry and the next deploy every page does this. (`WarningBar` in `src/components/Updates.tsx`) [OBSERVED] |
| Hydration | One React #418 (text mismatch) on home in one of 13 loads, not reproduced. Probably a time-based string crossing a minute boundary. Low. |
| Console | No JS errors on any page apart from the expected local 404s for /_vercel scripts and 503 weather. |

## 6. Bugs by severity

| # | Severity | Bug | Steps | File hint |
|---|---|---|---|---|
| 1 | High | Link prefetch storm: 185 prefetches (1.8 MB) scrolling one stay page; 673 KB on must-see; 716 KB on an eat-drink list | Phone, open /stay/ayianapa, scroll to the bottom, watch `_rsc=` requests | `ListRow.tsx`, `Cards.tsx`, any list of `<Link>`: add `prefetch={false}` |
| 2 | High | Home keeps the main thread 58% busy while idle (4x CPU) from off-screen infinite animations | Open /, wait, measure; compare with reduced motion | `HeroStage.tsx`, `globals.css` lines 238-268 (`.sea`, `.stage::before` glow with mix-blend, `.sparkles i`, `kb`) |
| 3 | High | Full-size images on phones: update tiles (556 to 713 KB JPEGs), explore slides choose the 1932w file at DPR 3, Commons originals on destination heroes | Open /updates or /explore on an iPhone-sized viewport | `Updates.tsx` line 26, `FeatureSlides.tsx` line 44, `data/images.json` (7 non-thumbnail URLs), `Photo.tsx` (no srcset) |
| 4 | Medium | Aphrodite dialog: `aria-modal="true"` but focus isn't moved in on open, Tab leaves the sheet (17 of 25 presses), focus doesn't return to the button on close | Keyboard: focus "Ask Aphrodite", Enter, Tab repeatedly, Esc | `Ask.tsx` sheet |
| 5 | Medium | Direct buses shows "Leaves 16:02" for tomorrow's bus with no "Tomorrow" | /places/nissi from Paphos after the last bus | `DirectBuses.tsx` line 85: use `whenText` |
| 6 | Medium | Expired warning flashes on every static page then disappears (CLS 0.039) | Set clock past `expires`, load any page | `WarningBar` in `Updates.tsx`; layout reads `liveUpdates()` at build |
| 7 | Medium | Offline page's only action links to /saved, which is offline unless visited | Go offline before visiting /saved, open any unvisited page, tap "Your saved places" | `public/sw.js` PRECACHE |
| 8 | Medium | Cached duty-pharmacy page can be served after 1.5 s on a slow network the next day | Slow network, revisit /pharmacies-on-duty/<district> next day | `sw.js` navigate branch: skip the race for duty pages or show a stale banner |
| 9 | Low | `/search?q=` ignored | Open /search?q=nissi | `SearchHome.tsx` / `WhereSearch.tsx` |
| 10 | Low | Search results not keyboard-navigable (no listbox, arrows do nothing) | Type, press ArrowDown | `WhereSearch.tsx` |
| 11 | Low | Search misses route numbers and the misspelling "nisi beach" | Type "bus 101", "nisi beach" | search index build |
| 12 | Low | Aphrodite button's shrink animates max-width: CLS ~0.008 on nearly every page | Any page, wait ~5 s | `globals.css` 866-868 |
| 13 | Low | Fuel tabs: no aria-controls, no arrow keys | /petrol, Tab to tabs, press ArrowRight | `FuelPrices.tsx` |
| 14 | Low | iPhone install steps match iOS 26 only | Install prompt on iOS 17/18 | `InstallPrompt.tsx` line 65 |
| 15 | Low | No per-item remove on /saved | Save 2 items, open /saved | `SavedList.tsx` |
| 16 | Low | Intermittent hydration error #418 on home | Seen once in 13 loads | time-based text in home ISR |

## 7. Accessibility

Overall: **good foundations**. Every page has exactly one h1, `lang="en-GB"`, a skip link that moves focus to `<main>`, header/nav/main/footer landmarks, alt on every image, `aria-live` on Where am I, a global `prefers-reduced-motion` rule that stops all animation, visible focus rings on 34 of 35 tab stops tried, no reflow problems at 320px. axe found **no critical violations** on any of 76 runs.

| Issue | WCAG | Impact | Where | Count | Fix |
|---|---|---|---|---|---|
| Footer column titles are h4 after an h2 or h1 | 1.3.1 (best practice) | moderate | every page (62 of 76 runs) | 1 per page | make footer titles `h2` styled small, or `p` |
| Heading jumps h1 to h3 | 1.3.1 | moderate | /destinations, /things, /things/beaches, /stories | 4 pages | use h2 |
| Bus badge text contrast 2.6:1 (light), 2.1:1 and 2.4:1 (dark) | 1.4.3 | serious | locality, around pages, /buses, bus stop in dark | 28 nodes | white on darker blue, or darker badge in dark theme |
| Orange eyebrow #E8850C on white 2.7:1 | 1.4.3 | serious | home | 1 | darken to about #A85F00 for text |
| `.season-tag` #B26A00 4.2:1, `.is-confirmed` 4.35:1, UNESCO `.flag` 3.2:1 | 1.4.3 | serious | destination, must-see, update item, unesco | 4 | small darkening |
| `role="tabpanel"` on `<ul>` breaks list semantics (li orphaned) | 1.3.1 | serious | place, beach, hotel, restaurant, bar listings | 67 li | wrap ul in a div with the role |
| Slide dots and HeroDemo dots 8x8 px | 2.5.8 | serious | home, explore | 9 | 24x24 hit area, keep the 8px visual |
| Visible text not in accessible name (demo card, slide links) | 2.5.3 | serious | home, explore | 4 | include the visible title in aria-label, or drop aria-label |
| Scroll regions not keyboard reachable | 2.1.1 | serious | destination climate table, distances matrix | 3 | `tabindex=0` plus a label |
| Empty table header | 1.3.1 | minor | /distances | 1 | add text |
| Aphrodite dialog focus not trapped or restored | 2.4.3 | serious (manual) | every page | - | see bug 4 |
| Home question input has no visible focus ring | 2.4.7 | moderate (manual) | home | 1 | ring on `.hask-box:focus-within` |
| Font sizes in px | 1.4.4 | low | site-wide | - | browser zoom works (tested), but users who raise the default font size in Android Chrome get no change; move type to rem over time |

Dark mode: axe in dark ran clean except the bus badges, which get worse. Reduced motion: the global guard at `globals.css` line 273 kills every animation and transition; idle CPU on home drops from 2,908 ms to 61 ms per 5 s.

## 8. Top 10 fixes (effort, impact)

| # | Fix | Effort | Why it matters |
|---|---|---|---|
| 1 | `prefetch={false}` on list rows and cards (keep it on nav and primary CTAs) | 1 to 2 h | Cuts up to 1.8 MB per page scroll on phones and a large share of Vercel Edge Requests and ISR reads; helps the $40 budget |
| 2 | Serve sized images: point update cards at the `-900` files, add 600w and 1200w steps to FeatureSlides `srcset`, replace the 7 Commons originals with 1280px thumbs, and pre-generate 600w WebP for /img/venues and /img/partners with sharp (already a dependency) | half a day | /explore, /updates, destination and partner pages lose 0.5 to 1.5 MB each; live LCP on photo pages |
| 3 | Pause the home HeroStage animations when off-screen (IntersectionObserver toggling `animation-play-state`), drop the `mix-blend-mode` glow | 2 h | Home is the top route (463 views); stops battery drain and jank on mid-range Android |
| 4 | Aphrodite dialog focus: focus input on open, trap Tab, return focus to the FAB | 2 h | The AI guide is the signature feature; keyboard and screen-reader users currently fall out of it |
| 5 | Self-host fonts with `next/font` | 1 h | Removes a render-blocking third-party request on every page view |
| 6 | Direct buses "Tomorrow" label and honest empty-state wording | 15 min | Prevents a wrong-time reading on a transport answer |
| 7 | Warning bar: drop expired items at render (revalidate the layout, or render nothing until client check) | 1 h | Removes a site-wide layout shift each morning |
| 8 | Service worker: precache /saved, and never race-serve duty pharmacy pages older than today (or show "Saved on 1 Dec") | 1 h | Offline promise works; no stale rota |
| 9 | Contrast and semantics pass: bus badges, eyebrow, season tags, footer h4, list roles, 24px dot targets, scroll-region tabindex | half a day | Clears almost every axe finding |
| 10 | Cap long lists (stay area, must-see, buses, essentials) to ~30 rows with "Show more" | half a day | DOM from 3,500 to under 1,000 nodes; faster layout and less prefetch |

Also worth doing when convenient: animate the FAB shrink with `transform` only (removes the 0.008 CLS everywhere); read `?q=` on /search and add listbox keyboard support; get Speed Insights p75 numbers into the audit (the API is plan-gated).

## 9. Already excellent

- **No horizontal overflow anywhere** at 390, 1440 and 320 px, and no layout shift from content on load (CLS 0 to 0.012 on every page in the lab).
- **Where am I?** and **Buses near me**: instant, private (all in the browser), correct towns and landmarks, honest failure states for the north, abroad and denied permission.
- **Code splitting**: MapLibre (1 MB) loads only on around pages; most page bundles add 0 to 15 KB on top of the shared 124 KB.
- **Reduced motion** is honoured globally, and the motion tokens are consistent.
- **Text-only pages** (guides, practical, know before you go, history, living, pharmacies, bus stops) are light: 400 to 450 KB, LCP under 1 s in the lab, TBT under 0.5 s, Lighthouse perf 100.
- **Offline**: visited pages, including bus stop times, work offline with styles; the offline page has the emergency numbers.
- **Accessibility basics**: one h1 per page, skip link, landmarks, alt text, aria-pressed on saves, aria-current on tabs, aria-live on location results. No critical axe violations.
- **Add to calendar** produces clean, standards-compliant ICS.
- **Aphrodite's error state** when the API is unavailable is calm and gives two alternatives.

## 10. For other roles
- For data/growth (cost): the prefetch storm (fix 1) is likely a material share of Edge Requests; worth checking against the billing sample.
- For design: the HeroStage ambience is the single largest runtime cost on the site; pausing it off-screen keeps the look.
- For SEO: none of these issues block indexing; image weight on destination pages will hurt live LCP once Google measures it.
