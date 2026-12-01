# Sam: growth and community strategist

**Lens:** where do the next thousand people come from, and why would they come back or send it on? No pop-ups, no forced sign-ups, no engagement bait.

I read all ten findings files, log.md, inventory.md and score_matrix.json, then maya.md, lena.md and Dev's architecture diagram. My own extra checks are marked [VERIFIED] with a link. Code checks are in `/home/claude/welovecy`.

---

## 1. Most right, most wrong, and challenges

### The number everyone should start from
Eight days, about 400 visitor-days, a lot of them the team. Facebook is about 94% of known referrers (220 visitor-days), Google 8 and Instagram 2 (growth 2.2). Facebook in-app browser visitors average **2.4 pages**, not 1.1, because the referrer only sits on the landing hit (growth 2.2, now accepted by Maya). Real Aphrodite use is about 70 to 80 questions; the rest is an untagged test battery. UTM data is unreadable on our plan (HTTP 402). **We are flying with a broken altimeter.** Every growth target in the ten reports is a guess until that is fixed.

### Most right
- **Growth 1.6:** "The biggest growth lever is not more posting. It is making each post land on an exact, useful screen, and making that screen easy to send to the person you're travelling with."
- **Product 8.2:** "the growth lever this quarter is Facebook arrivals going deeper (set a base, save, share), not page count."
- **Benchmarks pattern 6:** "Lists are the social object. People share lists, not pages." Our Saved list is the most shareable object we own, and today it sends raw text lines.

### Most wrong
- **Aphrodite panel (attributed to me):** "AskAbout chips on 4,000 listing pages are the distribution." I disagree with my own quote. Chips are engagement on a page someone already reached. Distribution is a link that leaves the site and brings a new person back. /listing had 209 views in a week, much of it ours.
- **Journeys 5 target**, "second page view per Facebook visit up from ~1.1 to 1.6+". The baseline is 2.4, so the target is already met on paper and teaches us nothing. Measure the **next-step rate** instead: the share of Facebook arrivals that save, share, set a base, ask, get directions or add to calendar (growth's rough baseline: 8%, or 18% counting the beach filter).
- **Growth 5.5, Facebook Page row:** "3 to 5 a week, link in the first comment (the two-link test exempts comments)". That rested on the December 2025 test. Meta has since **expanded the cap**: from mid-September 2026 some non-paying professional accounts and Pages get two link posts a month unless they pay for Meta One ([Social Media Today, 17 Sep 2026](https://socialmediatoday.com/news/facebook-pages-get-charged-for-link-posts/830743); [AlternativeTo, 23 Oct 2026](https://alternativeto.net/news/2026/10/you-must-now-pay-a-subscription-to-post-more-than-two-links-a-month-on-your-facebook-page/); both [VERIFIED]). Neither source says whether comments or Groups are exempt. So the RSS to Make.com auto-posting of guides to the Page (growth 3.6) could use up a month's quota in two days. **The group is now our only reliable free link channel, and we have to protect it from link fatigue.**

### Challenges
1. **Design #3, MapLibre on every page with a pin.** Our biggest audience arrives cold, inside the Facebook browser, on an iPhone, often on roaming 4G. The chunk is about 270 KB gzipped (performance 3), and destinations, places and beaches are top Facebook landings. Use static maps, with the interactive map after a tap. Maya and Lena reached the same rule independently.
2. **Journeys #10, "Add to Home Screen to see warnings and snow first".** An installed web app shows nothing first unless we send a notification, and we have no push. On iPhone, web push needs a home screen app, a server and stored subscriptions. Promising alerts without push breaks a promise to the people we most want to keep. Until push exists, say what it really gives: "Pharmacies tonight and buses near you, one tap from your home screen".
3. **Benchmarks #10, "Paste a post".** No evidence of demand. In week one there were zero saves from Facebook and 4 asks from the Facebook browser. Park it (Maya agrees).
4. **"My Cyprus" Wrapped card and "Been there" ticks** (benchmarks, growth #11). See section 5.
5. **SEO 6, "300 Google clicks a week by day 90" as the goal.** The cheap technical fixes are welcome now: sitemap truth, noindex for the 548 petrol and car hire pages, og tags and titles. The heavy programmatic work (route pages) has to win its place against Facebook landing work, release by release.
6. **Product 7, "Today, from your hotel" as the signature.** It needs a base, and base-setting is effectively zero (9 "Staying here" events). Keep the parts, and make them work **by area without a base** too, so they can be posted.
7. **Growth #10, weekly email digest.** It needs consent, storage, a sender and an unsubscribe path, and it competes with the group, a 300k weekly channel we already own. The digest's first form is the Friday group post plus a page that changes weekly (combination C).
8. **SEO, Greek and Russian duty pharmacy pages.** I'm for them on two conditions: a person checks each translation, and someone promotes the pages where those communities gather. Ten hreflang URLs that nobody promotes are SEO theatre.

---

## 2. Conflicts and how I'd resolve them

| Conflict | Who | Resolution |
|---|---|---|
| More pages vs fewer thin pages | SEO vs product, benchmarks | A new page type must carry live or official data that nobody else joins up, **and** be something a group member would post as an answer. Route, event, compare and duty-language pages pass. Rainy-day-by-area passes as one page with a switch, not eight pages. |
| Share prominence vs a calm first screen | growth vs design, journeys, Lena | One share glyph in the same place on every forwardable page (Lena's header slot). "Copy post" leaves the visitor UI (Lena). Never a row of four. |
| Maps everywhere vs first load | design vs performance | Static first, interactive on tap. |
| Personalised home vs stable home vs where people land | journeys, product vs Lena vs growth data | Only 45 of ~220 Facebook landings were the homepage. One changing card at the top of home is fine. The bigger win is a **next step on each top landing page**. |
| Aphrodite as front door vs not the bet yet | aphrodite vs product, Maya | Fix her bugs (fast lane), then use her as a **deep-link target** for posts (`?ask=` prefilled, never auto-sent). That reaches people. More chips don't. |
| Install nudges vs the Facebook browser | journeys vs growth, performance | Never show install steps inside Facebook or Instagram. Fix the iOS 17/18 steps. Count `App open`. |
| Ask as centre tab vs search speed | design vs Maya vs Lena | Lena's Spotlight pattern: instant name results, with "Ask Aphrodite: <words>" as the last row. It keeps Maya's 50 ms name lookup and ends "Nothing found". `/search?q=` and `?ask=` both prefill it, so admins can link to it. |
| Overlapping proposals | growth, product, data, benchmarks, journeys, SEO, design, content | Merged in section 3: one trip link, one transport release, one weekend build, one community pipeline, one measurement set. |

---

## 3. Combinations

**A. "Our trip" link** (growth #5 + product #5 + data #12 + benchmarks #4 and #12 + performance bug 7). Saved stores record ids. "Send our trip" makes a URL holding the base, ids and optional dates. Nothing personal goes in it, and it needs no database. It opens as a read-only page with its own share card ("Staying in Protaras, 12 to 19 May, 6 places"), a static map, walk, bus and taxi from the base, and "Save all". The same link carries a list out of the Facebook browser into Safari and the home screen app. That fixes the storage split (growth 3.3).

**B. "Getting back"** (journeys #1 and #3 + product #1 + benchmarks #2 and #3 + performance bug 5 + aphrodite D7). Last bus back on every Direct buses option, "Tomorrow" labels, a "Back to your hotel" row on Where am I, and a two-mode getting-there line. Maya, Lena and I all merged this one the same way.

**C. "This weekend"** (journeys #9 + SEO event pages + design event sheet + benchmarks #5 + growth's Friday post). Merge `events.json` with the dated `winter.json` items. Each event gets its own URL with Event JSON-LD and a share card. The nine villages become one row. A dated weekend view rebuilds itself, and each Thursday the Updates review page drafts the Friday group post. It's also the Instagram bio link that changes weekly (growth 4.5).

**D. Community picks pipeline** (content 6 + product #9 + benchmarks #26 + growth #12). Ask one monthly question in the group, check the answers against the register, and show "Recommended by We Love Cyprus members (14 mentions)". Names appear only with consent, and we never scrape the group. A "Suggest a place or correction" link feeds the same queue on the existing review page (approve, edit, skip).

**E. Measurement foundation** (growth #1 + aphrodite D11 + SEO sitemap split + growth #6). `Arrive {src, c, page}` fires on a session's first page. The test battery sends `x-wlc-test`. Every share path fires a `Share` event, and saves fire `Save`. `App open` fires in standalone mode. Sitemaps are split by type.

**F. Share hygiene** (growth #3 + SEO og fixes). WhatsApp's own docs say og:title, og:description and **og:url** "must be" present, the image "should be under 600KB", and the head must fall within the first 300 KB of HTML ([Meta, WhatsApp link previews](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/), [VERIFIED]). Our `ogMeta()` in `src/lib/og.ts` sets no `url` [OBSERVED in code]. Add a canonical, untagged og:url. Check that live photo cards stay under 600 KB: I couldn't reach the live site from here, and growth saw the Makronissos card at about four times its local size. Give the ~25 fallback page types their own cards. For UK families, WhatsApp is the share network (Ofcom: 90% of online adults, growth 4.2).

---

## 4. My ranked top 15

**1. Measurement foundation (E).** *Problem:* we can't see which posts or shares bring people, and Ask data is mostly tests. *Audience:* the team, and every later decision. *Impact:* nothing for visitors directly; it makes every item below measurable within a week. *Reuses:* `@vercel/analytics`, the existing utm tags, `x-wlc-test` (already honoured in `src/app/api/ask/route.ts`), the visit counter in `InstallPrompt.tsx`, `src/app/sitemap.ts`. *Complexity:* S. *Risks:* Vercel Pro limits event properties, so keep 2 or 3 fields; count visits only after cookie Accept. *Evidence:* growth 2.7 and 7, aphrodite D11, SEO 2.1. *Success:* 90%+ of Facebook arrivals carry a `src` within 7 days; Ask counts match organic use. **Quick win.**

**2. Deep links so posts land on the exact answer.** *Problem:* a post about "Blue Flag beaches in Protaras" lands on all 132 beaches. *Audience:* group members, and admins answering repeat questions. *Impact:* the post's promise is kept, and admins can reply in threads with one link all week. *Reuses:* `openAphrodite(q)` for `?ask=` (prefilled, same rate limit), Explore's `?when=` pattern, filter state in `BeachBrowser`, `/search?q=` (`SearchHome.tsx`, `WhereSearch.tsx`). *Complexity:* S to M. *Risks:* API spend (so prefill only); duplicate filter URLs (canonical to `/beaches`). *Evidence:* growth 3.11 and 5.6 B, journeys #4, performance bug 9. *Success:* next-step rate on deep-linked arrivals vs plain links. **Quick win** (the search fixes are fast lane).

**3. Share hygiene and a share kit on forwardable pages (F).** *Problem:* there's no share on pharmacies tonight, events, around my hotel or next buses; 25 page types send a generic card; most shares aren't tracked. *Audience:* the person receiving the link. *Impact:* every forward is a free, high-intent arrival. *Reuses:* `ShareButton`, `ogFor()`, and the `/petrol` card as the template. *Complexity:* S to M. *Risks:* clutter (one glyph, one place); cards over 600 KB lose the preview. *Evidence:* growth 3.1 and 3.2, WhatsApp docs. *Success:* `Share` per 100 arrivals; `Arrive src=share`. **Quick win** (og:url is fast lane).

**4. "Our trip" link (A).** *Problem:* lists are stranded in the Facebook browser and can't be shared as lists. *Audience:* the planner at home, and couples moving from Facebook to Safari on day 1. *Impact:* every shared trip lands on someone who is already going to Cyprus. *Reuses:* `store.ts`, `SavedList.tsx`, base `wlc-base-v2`, `ogFor`, here-index pins, `taxiRange`, `direct.ts`. *Complexity:* M. *Risks:* ids only, capped at 30; new page kind (approval). *Evidence:* growth 3.3, 3.4 and 5.6 A, product #5, data #12, benchmarks #4. *Success:* trips shared per 100 savers or base-setters; `Arrive src=trip`. **Major (moderate).**

**5. "This weekend" (C).** *Problem:* "what's on this weekend" is a weekly question; two event stores disagree; events have no URL. *Audience:* residents (our largest country) and winter visitors. *Impact:* a weekly reason to click and return; Event rich results. *Reuses:* `events.ts`, `winter.ts`, `/api/ics/[id]`, the Updates review page, `ShareUpdate`. *Complexity:* M. *Risks:* "open this Saturday" only where the source confirms it. *Evidence:* journeys 8, SEO 2.6 and cluster 18, benchmarks #5. *Success:* Friday post arrivals; Event impressions in Search Console. **Major (moderate).**

**6. The weekly group-question loop (growth 5.3).** *Problem:* the group asks the same things daily (taxis in Coral Bay four ways, boats, car hire, airport buses), and the answers never reach the thread. *Audience:* admins and members. *Reuses:* the Ask event's `q` (after test tagging), the CLAUDE.md lanes, OG cards. *Complexity:* S, about two hours a week. *Risks:* admin time; link fatigue (at most one link-led post a day). *Success:* repeat questions answered with a site link; gaps closed per week. **Quick win.**

**7. Getting back (B).** *Problem:* we can send someone to Petra tou Romiou at 22:35 when the last bus back leaves at 19:30. *Audience:* car-free visitors from day 2. *Impact:* safety, and trust is what gets recommended in the group. *Reuses:* `direct.ts`, `public/data/bus/*.json`, `taxiRange`, `HereCard`, `DirectBuses.tsx` (`whenText`). *Complexity:* S, or M for the HereCard row. *Evidence:* journeys 6 and 7, product #1, performance bug 5. *Success:* zero one-way suggestions after the last return. **Quick win** for the safety fix. (It ranks below items 1 to 6 only on my lens. On safety it ships first, as Maya and Lena both say, and I agree.)

**8. A free guest guide with a QR code for licensed stays (benchmarks #8).** *Problem:* we reach guests on day one only if they happen to find us. *Audience:* small hotels and apartment owners and their guests, east coast first. *Impact:* reach that compounds. A QR on a fridge door reaches every guest in that room, every week, with no posting. *Reuses:* `/listing/<id>/around` (the best screen on the site, journeys 5), the duty rota, NextBuses, the register of 770 stays, `/api/og` for the printable sheet, `?s=qr-<id>` into Arrive. *Complexity:* M. *Risks:* partner-facing (approval lane). It must stay free and never imply endorsement. The empty "Featured spot" boxes on around pages have to go first. *Evidence:* benchmarks #10 and pattern 10, journeys 5. Memory says partner work should lead with trust, reach and conversion support, and this offer does exactly that. *Success:* QR arrivals, host requests, installs from QR arrivals. **Major (moderate).** The highest long-run reach per hour on this list.

**9. Official water quality on beaches.** *Problem:* we hold the EU classification ids but don't show them. *Impact:* trust, and the most postable fact we have ("every one of these beaches is officially excellent"). *Reuses:* `bwid` on 108 beaches, `bw` links. *Complexity:* S. *Risks:* all 123 bathing waters are "excellent", so it's a trust signal and a post, not a filter; show the season year (Swim Guide rule). *Evidence:* benchmarks #46, CNA 16 Jun 2026. **Quick win** (fast lane).

**10. Duty pharmacies as the flagship utility.** *Problem:* the most forwardable page has no share, a weak H1 and no map, and can be served stale offline. *Audience:* residents weekly, visitors in a bad moment. *Impact:* dated titles for Google (cluster 6), "Share tonight's list" into family chats, and a home screen shortcut. *Reuses:* `duty.ts`, `ogFor`, manifest shortcuts, `sw.js`. *Complexity:* S to M. *Evidence:* SEO 4 and 6, growth 3.1, performance bug 8. *Success:* Google clicks to `/pharmacies-on-duty/*`, shares, shortcut opens. **Quick win.**

**11. Fix the top Facebook landings.** *Problem:* /destinations/paphos is a full-screen photo with no next step; the snow update offers no plan; update images weigh 556 to 713 KB (lab LCP 4.8 to 9.6 s on slow 4G). *Audience:* every Facebook arrival. *Reuses:* the `-900` image files, `sharp`, `WeatherNow`, `DirectBuses`, the `knowledge.json` "Best for" line. *Complexity:* S to M. *Evidence:* growth 3.3, journeys 2 and 12, performance 3. *Success:* next-step rate and LCP on the top 5 landings. **Quick win** for images and prefetch.

**12. Area compare ("Ayia Napa or Protaras?").** *Problem:* 59% of travellers start undecided (Expedia, journeys 1), and the group argues this weekly. *Impact:* a link admins can drop into every "where should we stay" thread; SEO cluster 14. *Reuses:* `knowledge.json` areas, `climate.json`, `pois.json`, `distances.json` (after the drive-time fix), `hotelsNear.ts`. *Complexity:* M. *Risks:* facts only, no personality result (Maya and Lena). *Success:* opens from group links; clicks on to stay and hotels-near. **Major (moderate).**

**13. Community picks pipeline (D).** *Problem:* registers say who is licensed, not who is good. *Impact:* members share the pages that quote them, and Google can't copy the layer (people trust friends 31% vs AI 9%, benchmarks 1). *Reuses:* the Updates review page and db, register ids. *Complexity:* L. *Risks:* consent, Facebook data rules, moderation. **Major.**

**14. Install, done honestly.** *Problem:* iPhone install steps show inside the Facebook browser, match iOS 26 only, and installs can't be counted. *Reuses:* `InstallPrompt.tsx`; `src/app/manifest.ts` (`start_url: "/"` becomes `/?s=pwa`); shortcuts for Pharmacies tonight and Buses near me. *Complexity:* S. *Evidence:* growth 3.5, performance bug 14, benchmarks (Fairytale Finder: app installs fail). *Success:* installs per prompt shown; weekly `App open`. **Quick win.**

**15. Bus route pages (SEO days 45 to 90).** *Problem:* "bus 101 timetable" searches go to thetimey and Moovit, and our data is better. *Impact:* independence from Google, the thing we most lack. *Reuses:* `bus_times.json.gz`, `bus_routes.json`, `stopDir.ts`, `direct.ts`. *Complexity:* M to L. *Risks:* index only the 60 to 100 routes that serve tourist places or airports. Pame now does real time, so our edge is "which places this bus serves, and where to get off". **Major.**

Not ranked, but fast lane, and they should just ship: hide the placeholders, /stories and the sample maker; fix the four factual errors; decide on Crystal Sea; fix the resolver and drive-time bugs (aphrodite D1 and D2; the destination mockup shows 2 h 40 min for Paphos Airport to Protaras); fix the prefetch storm (also a Vercel cost line).

---

## 5. Signature, five transformative ideas, one refusal

### Signature: the "Our trip" link
One link that holds someone's Cyprus: where they're staying, their dates and anything they saved. It opens on any phone as a living page with tonight's duty pharmacy near their base, the next bus from their stop and the last one back, events during their dates, and their places with walk, bus and taxi from the hotel. It's product's "Today, from your hotel" with a URL, so it can travel.

- It's the only idea that is **personal utility and distribution at once**. Every share lands on someone who has already decided on Cyprus, sent by someone they trust.
- It quietly fixes the iPhone storage split on 94% of our traffic.
- Ids only, no account and no database, so it fits the privacy story.
- Google Maps lists don't know the duty rota, which side of the road the bus leaves from, or the official water classification.
- **Built on the base, not on saves** (this answers Maya, below). A trip page with one hotel and two dates is already useful, so it works before anyone saves anything.
- Measure it by `Arrive src=trip`, trips sent per 100 base-setters, base-setting among trip openers, and 7-day return.

### Five most transformative
1. **The "Our trip" link.**
2. **Guest guide QR in licensed stays.** The only channel here that doesn't rent its reach from Meta or Google.
3. **"This weekend" plus the Friday post.** It turns the group from spikes (traffic falls to 16 to 40 a day without a post) into a weekly rhythm.
4. **Community picks with consent.** Our answer to Google Ask Maps coming to Europe.
5. **"Most sheltered beaches from today's wind" by area, no base needed** (product #2). It's a daily, postable answer only we can give. Maya's wording rule applies: "sheltered from today's wind (estimate)" next to lifeguard status and any official warning, never "calm" or "safe".

### Refused: the "My Cyprus" Wrapped card (and "Been there" collecting)
- It's built on behaviour nobody shows yet: zero saves from Facebook, and 22 people opened /saved all week.
- Wrapped works on a year of passive data. A seven-day holiday with three saves makes a thin card, and a thin card tells everyone who sees it that we're a gimmick.
- It asks the visitor to perform for us. The receiver learns nothing about Cyprus.
- "Been there" counts drift towards collecting and streaks, which the community would read as bait.

Maya refused the same thing for her own reasons, and Lena says "not now". The rule I'd write down: **every share we ask for must carry something useful to the person who receives it.**

---

## Response to the panel

*(I read maya.md and lena.md in full. dev.md arrived last, so I read its panel response and the sections that touch my proposals.)*

**Maya.** We converge on a lot: the way back ships first, the trust pass, compare without a personality quiz, Wrapped refused, Paste a post parked, static maps. Her new evidence matters too: Israel was 23% of August arrivals with **5-day** stays, and that changes my channel picture. Those visitors don't come through an English Facebook group (IL: 3 visitors in week one). So I back her idea to test Hebrew first-evening pages alongside Greek and Russian, judged on `Arrive` by country rather than on assumption. On calm water I accept her wording rule outright.
**Our strongest disagreement:** she ranks the trip link 11th because "saving is still rare; it multiplies a behaviour we haven't yet created." That's the best challenge to my signature, and it's half right. My answer is to change what the link is built on. It starts from the **base**, which Lena's #9 (offer "Staying at X?") and Maya's #3 (Tonight near you) both work to make common, and saves are optional. Sequencing: the way back and the base prompt go first, then the trip link, so it multiplies something that exists.

**Lena.** She's right that I was adding share buttons in six positions. I accept her version: one glyph in one place, with the effort going into the cards that arrive in WhatsApp. That's where the value is, and it costs no pixels. Her call to move "Copy post" out of the visitor UI is better than mine. I agree with removing the second home hero; I won't defend the demo. Her signature sentence ("Calm water at Konnos today...") is beautiful, but it uses exactly the word Maya warns about. Maya's wording should win.
**Where I hold my ground:** all 15 items on Lena's list improve the experience of people who are already here. None of them brings anyone new except the OG cards. The guest guide QR isn't on her list at all. My answer to the "off-brand print" objection I expect: it's one generated A4 sheet per stay, built from a page we already render, plus an email request. Design it once to her standard, and it becomes the only channel on the list that Meta and Google can't throttle.

**Dev.** He took three of my points: the engine has to work from "where I am" and not only from a saved hotel; the RSS auto-posting to the Page should stop until the link cap is checked; and no install copy should promise alerts before push exists. He also has the guest guide QR in his top 15, with one condition I accept: it must never look like the hotel's own material. Our disagreement was index sequencing, and his answer settles it. There's no standalone index project. Slice A (entities, aliases, ids in Saved) ships inside the trip link and search release. Slice B (edges, merged events with town pins) ships inside "This weekend". Slice C (cited passages) waits for clean Ask telemetry. Every slice arrives inside something visitors can see, which is what I was asking for. I also back his refusal: no public or indexable pages of Aphrodite's answers. `?ask=` links plus cards built from our records do the sharing job without publishing model prose at a fixed URL.

**The combined call I'd sign.** Dev's framing works for me: one deterministic "there and back" engine (Maya's frame, Dev's `trip(from, to, when)`), shown as Lena's one-sentence card using Maya's wording, and carried between devices and into WhatsApp by the trip link. Last bus back ships this week as a safety fix. My condition is that the trip link ships in the **same release** as the card, not "later", because a signature that can't leave the phone won't bring the next thousand people.

**Where the panel now stands.** We all agree on:
- getting back first (safety)
- the trust pass
- static maps
- compare without a quiz
- one share control
- `?ask=` prefilled
- no Wrapped card

Two disagreements are still open:
- How high the trip link ranks: Maya 11th, Dev 11th, Lena covers it through OG cards, and I rank it 1st as the carrier of the signature.
- Whether the guest guide QR belongs in the first quarter: I say yes, Dev and Maya rank it 14th to 15th, and Lena leaves it out.

---

## 10-line summary
1. Facebook brings about 94% of known arrivals and Google 2%. Facebook visitors view 2.4 pages, not 1.1. Analytics are polluted and UTMs unreadable, so fix measurement first.
2. Meta has extended its link cap on Pages (two a month unless you pay, seen from Sep 2026), which leaves the group as our only reliable free link channel. Protect it.
3. The growth lever is landing quality: posts go to the exact answer through deep links, and every answer page is easy to forward.
4. WhatsApp is the real share network. Add og:url (missing from `ogMeta`), keep cards under 600 KB, and use one share glyph, not six buttons.
5. Merge overlapping proposals into six builds: measurement, deep links, share hygiene, trip link, getting back, this weekend.
6. Signature: the "Our trip" link, built on the base rather than saves. It's personal utility and distribution in one, and it fixes the iPhone storage split.
7. The one channel nobody else ranked high: a free guest guide QR for licensed stays, reach that compounds without Meta or Google.
8. Quick wins: test tagging, the Arrive event, og:url, the water quality badge, install fixes, search fallback, last bus back (which ships first on safety).
9. Challenged: maps everywhere, install promises without push, Paste a post, Google clicks as the goal, email digest first, chips called "distribution".
10. Refused: the "My Cyprus" Wrapped card. Every share we ask for must carry something useful to the person who receives it.
