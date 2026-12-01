# Growth, community and sharing: findings

Role: social media, community and growth lead. Server on :3207, phone 390x844 first (Facebook in-app browser user agent for landing tests), live analytics from Vercel Web Analytics (read only, 24 Nov to 1 Dec 2026). Scores in `findings/scores-growth.csv` (74 rows). Screenshots and OG images in `shots/growth/`. Scripts in `research/growth-scripts/`.

Labels: [OBSERVED] I saw it, with where. [EVIDENCE] data or a source I opened. [OPINION] judgement. External items are [VERIFIED] (I opened the page and saw the feature or figure) or [INSPIRATION] (concept only).

---

## 1. The short version

1. **Facebook is almost all our known traffic, and Google barely exists yet.** Of the visitors whose referrer we can see, about 94% came from Facebook (220 visitor-days), Google 8, Instagram 2. [EVIDENCE]
2. **Facebook visitors arrive one at a time, look at about two pages, and mostly do one thing: filter beaches.** They are not saving, sharing, asking Aphrodite or installing yet. [EVIDENCE]
3. **The data is small and partly polluted.** About 400 visitor-days in 8 days, a lot of them the team. The "Ask" event count (695) is mostly an untagged US test battery; real public Aphrodite use is about 80 questions. UTM tags we already add cannot be read on our plan. [EVIDENCE]
4. **Sharing tools exist on some pages and are missing on the pages Facebook actually sends people to.** /destinations/paphos (3rd biggest Facebook landing) has no share at all; about 25 page types fall back to the generic "Find your Cyprus." card. [OBSERVED]
5. **The save and return loop breaks on iPhone.** Saved places and "I'm staying here" live in browser storage, and the Facebook app's browser, Safari and the home screen app each keep their own. A list started from a Facebook post is stranded there. [OBSERVED in code + EVIDENCE from Apple]
6. **The biggest growth lever is not more posting. It is making each post land on an exact, useful screen, and making that screen easy to send to the person you're travelling with.** Deep links, portable trip lists and proper share cards, measured with a custom arrival event. [OPINION]

---

## 2. What the traffic actually says (24 Nov to 1 Dec 2026)

Caveat first: Vercel counts a "visitor" per day (the hash resets daily), so weekly totals are visitor-days, and returning visitors cannot be measured at all with the current setup. Eight days, one launch week, heavy team use. Treat every number as a direction, not a result. [EVIDENCE]

### 2.1 Volume
| Day | Visitors | Pageviews |
|---|---|---|
| 24 Nov | 21 | 150 |
| 25 Nov | 82 | 575 |
| 26 Nov | 47 | 286 |
| 27 Nov | 99 | 464 |
| 28 Nov | 64 | 363 |
| 29 Nov | 31 | 215 |
| 30 Nov | 16 | 88 |
| 1 Dec | 42 | 195 |
| **Total** | **402 visitor-days** | **2,336** |

The two peaks (25 and 27 Nov) line up with Facebook referral peaks (Facebook-app browser 24 then 63 visitors those days). Without a post, traffic falls to 16 to 40 a day. The site has no independent pull yet. [EVIDENCE]

### 2.2 Where people come from
| Referrer | Visitor-days | Pageviews (landing hits) |
|---|---|---|
| none (direct, apps that strip referrer, and every internal click) | 229 | 2,074 |
| facebook.com + lm. + m. + l.facebook.com | 220 | 246 |
| google.com | 8 | 10 |
| welovecy.com (non-www hop) | 4 | 4 |
| l.instagram.com | 2 | 2 |

By browser, the Facebook in-app browser is the single biggest: **164 visitor-days, 387 pageviews (about 2.4 pages each)**. Instagram's in-app browser: 2. [EVIDENCE]

Note for journeys (who logged "~1.1 pages per FB visitor"): the referrer is only attached to the landing hit, so referral pageviews always look like one page. Counting by the Facebook in-app browser gives 2.4 pages per visitor-day. Both are rough; neither is good. [EVIDENCE + OPINION]

### 2.3 Who
- Countries (visitor-days): Cyprus 157 (1,697 pageviews, so about 11 pages each: that is mostly the team and Dami testing), UK 123, US 66, Sweden 10, Ireland 7, Australia 7. [EVIDENCE]
- **UK visitors are mainly Facebook visitors**: 86 of 123 UK visitor-days came from a Facebook host. This is the British holidaymaker and expat audience of the group. [EVIDENCE]
- US: 34 from Facebook (real), plus 16 "Chrome Mobile, no referrer" visitors with 151 pageviews, which look automated. [EVIDENCE + OPINION]
- Devices: mobile 328, desktop 63, tablet 11. iOS 208 visitor-days with 1,599 of 2,336 pageviews. iPhone is the main device. [EVIDENCE]

### 2.4 What Facebook brings people to
Top Facebook landings (visitors): / 45 · /beaches 42 · /destinations/paphos 38 · /guides/cyprus-buses-for-visitors 31 · /places/makronissos 15 · /updates/snow-on-troodos-first-of-the-season 15 · /guides/cyprus-in-winter 11 · /listing/bea-00977 (Coral Bay) 8 · /guides/best-beaches-in-paphos-and-coral-bay 7 · /index 7 (someone posted a /index link; it 308-redirects) · /petrol 5 · /essentials/paphos/pharmacy 3. [EVIDENCE]

What they do next, inside the Facebook browser, all week: Beaches area filter 16 visitors (49 taps) · Ask opened 4 · Ask 4 · Install prompt shown 3 (a bug, see 3.5) · Outbound 3 · Map 2 · Join the Facebook group 2 · Update share 1 · Staying here 1 · Next buses 1 · Petrol near me 1. [EVIDENCE]

Reading: the one interaction that clearly works for Facebook visitors is a simple, tappable filter on a list they came for. Nobody coming from Facebook saved a place or shared a page in week one. [OPINION from EVIDENCE]

### 2.5 Aphrodite
- Raw: "Ask" 695 events, "Partner shown" 211. **614 of the Ask events are US, on 26 to 28 Nov, the same 13 questions about 25 times each** (airport transfers, taxis, "Plan my weekend"). That is a test battery that did not send the `x-wlc-test` header, so it went into analytics and inflated Partner shown too (all 211 are server-side from /api/ask). [EVIDENCE]
- Real (non-US): about 81 questions from about 24 visitor-days. 56 of 81 were asked on the homepage. Some are Dami testing ("I'm Dami", Paralimni location tests). [EVIDENCE]
- What real people asked that matters for growth: taxi in Coral Bay (asked four different ways by one person), boat cruise on the east coast (twice), car hire in Larnaca, Larnaca airport to Ayia Napa by bus (3, one of the homepage examples), seafood in Paphos, dinner with a view, quiet beaches, rainy day, what's on tonight or this weekend. These are exactly the questions the Facebook group gets every day. [EVIDENCE + OPINION]
- "Ask open" 94 from 35 visitor-days: more people open her than ask. [EVIDENCE]

### 2.6 Sharing, saving, installing, returning
| Event | Count | Visitors | Notes |
|---|---|---|---|
| Share (place and listing action bar) | 3 | 2 | /places/makronissos, /listing/bea-00977 |
| Update share | 4 | 2 | 3 via share sheet, 1 via Facebook button |
| Add to calendar | 1 | 1 | /explore/events |
| Install shown | 14 | 11 | 8 Safari iPhone, **3 Facebook app on iPhone**, 0 Android shown |
| Install dismissed | 4 | 4 | |
| Installed | 2 | 1 | Android Chrome, on the homepage |
| Facebook (join group / Page link) | 10 | 9 | we send people back to Facebook more often than they share us |
| Staying here | 11 | 9 | mostly hotel around pages |
| /saved page | 45 pv | 22 | interest in a personal list exists |
[EVIDENCE]

Not measured at all today: quiz starts, finishes and shares; Saved list shares; saves themselves; returning visitors; installed-app opens; where shared links bring people from. [OBSERVED in code]

### 2.7 Measurement gaps to fix before reading anything into growth
1. **UTM dimensions return HTTP 402** ("require an Enterprise plan or the Web Analytics Plus add-on"). The Island Updates share links and RSS links carry `utm_source/medium/campaign`, but we can't read them. [EVIDENCE: aggregate_pageviews and count_pageviews errors]
2. Test traffic in production analytics (Ask battery; 16 automated US mobile visitors). [EVIDENCE]
3. Visitor hash resets daily, so "returning" is invisible. [EVIDENCE]
4. Many share paths don't track (clipboard fallback on detail pages, quiz, Saved). [OBSERVED: `DetailClient.tsx` only tracks when `navigator.share` exists; `Quiz.tsx` and `SavedList.tsx` have no track calls]

---

## 3. Audit of every sharing and return mechanism (as a visitor, phone)

### 3.1 Share buttons: where they are and aren't [OBSERVED]
Present: guide pages (text pill under the title, `ShareButton`), Island Updates items (Share, Facebook, Copy link, Copy post), place and listing pages (action bar Share), /petrol (Share with this week's figures as text), quiz result, /saved (share icon).

Missing on: destinations (index, area, locality), /beaches, /must-see, every around page, events and Christmas markets (per event), pharmacies on duty, bus stop pages, weather months, distances routes, eat-drink, stay, hotels-near, Aphrodite answers.

Ranked by "people would genuinely forward this": pharmacies on duty tonight, an event this weekend, next buses from a stop, what's around our hotel, a weather month ("is May warm enough to swim?"), an airport route. None of these has a share. [OPINION]

What a share sends:
- Detail pages: title + current URL, no caption. Tracked only when the share sheet exists. [OBSERVED `DetailClient.tsx`]
- Updates: caption + URL tagged `?utm_source=share|facebook&utm_medium=social&utm_campaign=island-updates`. Good design, unreadable data (2.7). No `og:url`, so Facebook treats tagged and untagged links as different objects for counts (Meta: og:url "should be undecorated"). [OBSERVED + EVIDENCE, Meta Sharing for Webmasters, VERIFIED]
- Quiz: "I scored 3/10 on "How well do you know Cyprus?" I'm a Fresh off the plane. Can you beat it?" + /quiz. The article is wrong ("I'm a Fresh off the plane") and the link shows the generic brand card, not the score. [OBSERVED, `phone_quiz_result.png`]
- Saved: a plain text block "Adams Beach: https://.../listing/cy-00011" one line per place. The receiver gets links, not a list, and can't add them to their own Saved. [OBSERVED]

### 3.2 Share cards (Open Graph) [OBSERVED, `og_sheet.jpg`, `growth-scripts/og.json`]
Good: a single dynamic 1200x630 card system built from our data only (`src/lib/og.ts`), with title, eyebrow, chips and a pin on the island. Places, listings, beaches, hotels, guides, updates, destinations, /beaches, /must-see, /petrol (with live fuel figures), /christmas-markets, /events, /pharmacies-on-duty, /know-before-you-go, /living-in-cyprus, /cyprus-history have their own. The /petrol card ("Same litre, different price." with three figure chips) is the best share asset on the site. Locally the photos are missing (Commons doesn't load here); the live card for /places/makronissos came back about four times the size of the local one, which suggests the photo is there live. [EVIDENCE, indirect]

Falls back to the generic "Find your Cyprus." card: /quiz, /saved, /eat-drink and all area and cuisine pages, /stay and areas, /weather and every month, /pharmacies-on-duty/<district>, /hotels-near/*, /essentials/*, every /around page (/listing/*/around, /places/*/around, /around), /distances and routes, /things, /winter, /buses and stops, /explore and /explore/festivals, destination localities, /unesco, /wine. Titles are right (og:title is per page), only the picture is generic. [OBSERVED]

Without photos, many cards are a dark gradient with a map. Fine for utility pages (fuel, pharmacies); weak for hotels and restaurants where people expect a picture. 0 hotel photos and 0 restaurant photos per the data role. [OBSERVED + log]

Missing tags: `og:url` and `fb:app_id` (Meta lists both among the basic tags). [OBSERVED + EVIDENCE]

### 3.3 Landing from a Facebook post on an iPhone [OBSERVED, `phone_sheet1.jpg`]
- The warning bar and header take the top ~110px; fine and honest.
- /destinations/paphos: the hero photo plus title fills the whole first screen. No action, no share, no "start here" above the fold. The visitor has to scroll before anything useful happens. This is the 3rd biggest Facebook landing. [OBSERVED]
- /guides/cyprus-buses-for-visitors: title, standfirst, a small Share pill, then a grey image box, then the Quick answer. Good bones. The next step (find your stop, Where am I?) is far down. [OBSERVED]
- /updates/... : clear, the share row is right under the summary. Best landing of the set. [OBSERVED]
- Homepage: "Ask Cyprus anything." with four one-tap questions and Where am I. Strong for a curious visitor; it is a good place to land from a general post. [OBSERVED]
- The Ask Aphrodite floating pill overlaps body text on every page at 390px. Design will cover this. [OBSERVED]

Facebook in-app browser constraints that matter to us:
- Its storage is separate from Safari. Apple: "Local storage is not available across processes like WKWebView to Safari" (intended behaviour). [EVIDENCE, Apple Developer Forums thread 765680, VERIFIED]
- Home screen apps don't share storage with Safari either: "Home Screen apps are created as isolated entities without shared state with the browser." [EVIDENCE, WebKit bug 181849, VERIFIED]
- So on iPhone the same person can have three separate "Saved" lists and three "I'm staying here" settings. A visitor who taps the heart inside Facebook and later opens Safari or the home screen icon finds an empty list. [OPINION from EVIDENCE]
- Add to Home Screen is not possible inside the Facebook browser, but our install prompt showed there 3 times (iOS steps "Tap ••• then Share, View More, Add to Home Screen"). The iOS check in `InstallPrompt.tsx` matches the Facebook user agent. [EVIDENCE + OBSERVED]

### 3.4 Saved (/saved) [OBSERVED, `phone_saved.png`]
A nice "Your Cyprus" wallet: lists by kind, the base card ("Where I'm staying"), "Plan a day with these" (hands the list to Aphrodite; one real use). No account needed, which is right. But it is device-bound, browser-bound and unshareable as a list. It is the natural home for "our holiday", the most shareable object a travel product has, and today it cannot leave the phone. [OPINION]

### 3.5 Install prompt [OBSERVED in code + EVIDENCE]
From the 2nd visit, after the cookie choice, never again once dismissed. Polite, no blocking. 14 shown, 4 dismissed, 1 install (Android). Problems: shows in the Facebook browser on iPhone where it can't work; no event when the installed app is opened, so we can't count active installs; the manifest `start_url` is "/" with no marker. Shortcuts are Around you, Beaches, Saved; pharmacies tonight and buses near me would be stronger for residents. [OPINION]

### 3.6 RSS [OBSERVED]
/feed.xml (guides, linked in `<head>`, meant for Make.com to post to the Page) and /updates/feed.xml (Island Updates, tagged links, not linked in `<head>`). Both valid. Useful for automation, irrelevant to visitors. Fine as is.

### 3.7 Island Updates share and Copy post [OBSERVED]
The right idea: give the group (and Dami's team) a ready caption. "Copy post" is visible to every visitor; it works, but the label means nothing to a holidaymaker. Keep it, rename to "Copy text". Snow on Troodos is the proof of concept: 15 Facebook visitors and 3 shares from one item.

### 3.8 Add to calendar [OBSERVED]
42 events with .ics links; file is clean (all-day, location, description). The "More" link inside the file points to `https://welovecy.com/explore/events#...` (non-www, so one redirect). No per-event share; the event title isn't a link with its own card. 1 use in week one.

### 3.9 Quiz [OBSERVED]
28 questions, 10 per round, best score stored, answers link to pages (a good loop into the site). Share copy has a grammar slip, the card is generic, no tracking, no new rounds. It is the most "Facebook native" thing on the site and it's underpowered.

### 3.10 Facebook group links [OBSERVED]
"Ask the people who live here." on the homepage, a compact line on guides, footer links. 10 taps in a week. Good: it shows the community and site as one thing. [OPINION]

### 3.11 Deep links [OBSERVED in code]
Only Explore reads a URL parameter (`?when=`). Beach filters, area choices, Aphrodite questions and saved lists can't be put in a link. This matters because a post can only send people to a whole page, not to the exact answer ("Blue Flag beaches in Protaras", "Ask: rainy day ideas near Paphos").

### 3.12 Natural next step after landing [OPINION]
Place, listing and update pages do it well (around here, direct buses, more updates). Destinations bury it. Guides end with "Read next" but no "send this to whoever you're going with". Nowhere offers the move that matters most for a holidaymaker from Facebook: "I'm staying at X" then "here's everything around it", even though that feature exists.

---

## 4. External research

### 4.1 Facebook groups, Pages and links
- **Meta is testing a two-link cap for Pages and professional-mode profiles** unless they pay for Meta Verified (from $14.99/month); links in comments and links to Meta properties are exempt; publishers excluded; "a limited test". Groups are not mentioned. [VERIFIED, [TechCrunch, 17 Dec 2025](https://techcrunch.com/2025/12/17/facebook-is-testing-a-link-posting-limit-for-professional-accounts-and-pages)] Implication: the Page should be native-first (photo, text, card image) with the link in the first comment; the group stays the main link channel. If Dami's personal profile is in professional mode, check whether the test applies before relying on link posts from it. [OPINION]
- Old link-reach data is not a guide for groups in 2026: Jon Loomer's post cites Locowise (Feb 2015) link posts reaching 18% of fans vs photos 7%, and argues reach is the wrong measure; judge link posts by clicks. [VERIFIED, [Jon Loomer](https://www.jonloomer.com/facebook-organic-reach-links/), updated 1 Mar 2025] I could not open a current, credible study comparing link posts with native posts inside groups. Treat any "links kill reach" claim as unproven for our group; test it ourselves with the arrival event (section 7). [OPINION]
- Meta's own page on sharing: og:url should be the canonical, undecorated URL; shares aggregate at og:url; images are cached by URL, so changing a card means changing its URL (we already version with `v=2`). [VERIFIED, [Meta, Sharing for Webmasters](https://developers.facebook.com/documentation/sharing/webmasters)]
- Groups admin tools (Oct 2022): community chats, view-only announcement chats, top-contributor badges, Reels in groups, sharing group events to Instagram. [VERIFIED, [Meta Newsroom](https://about.fb.com/news/2022/10/facebook)] Relevant: an announcement chat could carry the weekly "this weekend" and fuel cards without cluttering the feed. [OPINION]

### 4.2 Audience reach
- Cyprus: 1.30 million internet users; Facebook ad reach 746,000 (54.3% of population); Instagram ad reach 760,000 (55.3%), late 2025. [VERIFIED, [DataReportal Digital 2026: Cyprus](https://datareportal.com/reports/digital-2026-cyprus)] A 300,000-member group is a very large share of the island's Facebook audience, though members include UK and other visitors. [OPINION]
- UK: WhatsApp reaches 90% of online adults; Facebook and Messenger together 93%; WhatsApp, Facebook and Google Maps are the three most used apps. [VERIFIED, [Ofcom, How the UK goes online in 2025](https://www.ofcom.org.uk/media-use-and-attitudes/online-habits/from-apps-to-ai-search-how-the-uk-goes-online-in-2025)] For our UK holidaymakers the share that matters is into a family or friends WhatsApp chat, so every share needs a good card and a short caption. [OPINION]

### 4.3 Community-led products
- **Secret London**: a Facebook group that reached 188,000 members in two weeks; why it worked: people like sharing secrets (it says something about them), Facebook is where they already are, it offers inspiration rather than search, and members felt shared ownership. [VERIFIED, [Made by Many](https://v2.madebymany.com/stories/why-the-secret-london-facebook-group-is-so-successful)] Lesson: our site should make members look good when they share (local knowledge, "found this"), not just carry our content. [OPINION]
- **Atlas Obscura**: readers add places ("Add a place"), send tips, and editors fact-check every entry before publishing. [VERIFIED, [Atlas Obscura, "The Atlas Obscura is made of you"](https://www.atlasobscura.com/articles/the-atlas-obscura-is-made-of-you)] Lesson: community input plus editorial checking fits our "every fact has a source" rule. A "suggest a place or correction" link with review would turn group knowledge into site content. [INSPIRATION]
- **Time Out "Out Here"**: a daily five-minute morning email condensing the best of the site. [VERIFIED, [Time Out London](https://www.timeout.com/london/news/timeout-has-a-new-daily-newsletter-and-you-should-sign-up-immediately-061622)] Lesson: a short, regular digest is how editorial sites create a return habit outside social feeds. For us weekly is enough. [INSPIRATION]

### 4.4 Lists, plans and personal summaries
- **Google Maps lists**: Private or Shared; send a link to view, or "Invite collaborators" to edit; the recipient taps "Save list" and it appears on their own map. [VERIFIED, [Google Maps Help](https://support.google.com/maps/answer/7280933?hl=en)] This is the pattern our Saved list should copy: one link, the recipient sees the list, one tap to keep it. [INSPIRATION for us]
- **Wanderlog**: itinerary and map in one view, user-shared guides, group collaboration on one trip, expense splitting (marketing page and reviews; I did not test the app). [VERIFIED as claims on [wanderlog.com](https://wanderlog.com)] Lesson: the shared object is the trip, not the page. [INSPIRATION]
- **Spotify Wrapped 2025**: 200 million engaged users and 500 million shares in about 24 hours (company figures). [VERIFIED, [IBTimes reporting Spotify and Daniel Ek](https://www.ibtimes.com/record-breaking-spotify-wrapped-2025-sees-200m-engage-500m-shares-day-3792059)] Lesson: a personal summary that says something about the person gets shared. A modest Cyprus version: "Your Cyprus" card from your base and saved places at the end of a trip. [INSPIRATION]

### 4.5 Instagram
- Link stickers in Stories have been open to all accounts since 27 Oct 2021 (new and repeat-violation accounts excluded). [VERIFIED, [Instagram](https://about.instagram.com/blog/announcements/expanding-sharing-links-in-stories-to-everyone)] Instagram brought us 2 visitors in week one. The cheap fix is a Story with a link sticker to the exact experience each time a post goes out, and a bio link that goes to a page that changes weekly (/updates or a "this week" view), not the homepage. [OPINION]

---

## 5. Strategy

### 5.1 The idea in one line
Every post answers a question in the feed, sends the curious to the exact screen that finishes the job, and that screen makes it easy to keep (save, home screen) and to send on (a card that looks good in WhatsApp). [OPINION]

### 5.2 One Facebook post, several meaningful interactions
Example: "Christmas villages are open."
1. The post itself is useful without clicking (nine villages, until 6 January, the photo). Link in the first comment for the Page, in the post for the group.
2. The link lands on /christmas-markets filtered to "this weekend" (Explore already reads `?when=`).
3. On the page: Add to calendar (exists), Share this event (missing), "How far from where I'm staying?" (base exists, not shown on events), "Directions" (exists on listings).
4. Save the village; the saved list now holds the plan for Saturday.
5. Send "our Saturday" to the family WhatsApp as one link with a card (portable list, missing).
6. Next Friday they come back because the weekend post is a habit, and the home screen icon opens straight into their list.
Today steps 1, 2 (partly) and 3 (calendar only) work. [OPINION + OBSERVED]

### 5.3 Turning recurring group questions into site experiences: a weekly workflow
Owner: one community admin plus Claude. About two hours a week.

| Day | Step | Tooling we already have |
|---|---|---|
| Mon | **Collect.** Top 15 questions from the group (admin search and the week's busiest threads) plus Aphrodite's real questions (Vercel `Ask` event, `eventData/q`, non-test) into one sheet: question, how often, where asked, our page that answers it, gap or not. | Vercel MCP query (read only), a sheet |
| Mon | **Match.** Each question gets one of: answered (link it), answered badly (fast-lane fact fix), missing data (research), missing experience (approval-lane proposal through the panel). | CLAUDE.md lanes |
| Tue | **Fix fast-lane items** (facts, hours, sources). | existing scripts |
| Wed | **Answer post.** One native "answer card" post in the group: the answer in plain text, a share card image, link to the exact screen. Saved replies so admins can answer the same question in threads with the same link all week. | OG cards, deep links (to build) |
| Thu | **Fuel card** post (petrol card exists, figures update weekly). | /petrol |
| Fri | **This weekend** post (events, markets, weather), pinned or in an announcement chat. | /explore/events?when=, Island Updates |
| Daily | Island Updates as they happen (already scheduled 07:40 and 17:40). | existing tasks |
| Next Mon | **Measure** arrivals per post, next-step rate, shares, saves (section 7); drop formats that don't move. | Vercel events |

Week-one evidence of what to put through it: taxis (Coral Bay, airport, clubs), boat trips, car hire, airport buses, "near my hotel", rainy days, what's on tonight. Taxi companies are a real gap: we have taxi fare ranges but no taxi operators, and people asked four ways in one session. Any taxi listing must come from official licensing sources, not recommendations. [EVIDENCE + OPINION]

### 5.4 Features that create distribution because they help
Ranked by value for effort. All reuse what exists; none needs accounts, pop-ups or sign-up.

| # | Feature | Problem it solves | Reuses | Effort | Lane |
|---|---|---|---|---|---|
| 1 | **Arrival event + test tagging.** On first page of a session, send a custom `Arrive` event with `{src, c, page}` read from `?s=`/utm; tag the Aphrodite test battery with `x-wlc-test`. | We can't see what posts and shares bring in (UTM is 402) and Ask data is polluted. | `@vercel/analytics` track, existing utm tags | Small | Fast lane for the test header (bug fix); the event is measurement, low risk |
| 2 | **Deep links for posts**: `?ask=` opens Aphrodite with the question; beach area and filters in the URL; per-event anchors with their own card. | Posts can only send people to whole pages. | `openAphrodite(q)`, Explore `?when=` pattern | Small | Approval (behaviour) |
| 3 | **Share cards for the ~25 fallback page types**, starting with around pages, pharmacies by district, weather months, airport routes, quiz results, events. Add `og:url`. | Shared links into WhatsApp look generic. | `ogFor()` | Small to medium | Approval (visual) |
| 4 | **Share where people forward things**: pharmacies tonight (caption lists tonight's names), next buses from a stop, around my hotel, events, destinations hero, end of guides. | No share on the most forwardable pages. | `ShareButton`, `ActionBar` | Small | Approval (visual) |
| 5 | **Portable trip list**: "Send our list" makes a link with the saved ids and base in the URL (no database, nothing personal), opening a read-only page with its own card ("4 places in Ayia Napa"), a map, and "Save all to my list". Offer it when someone saves inside the Facebook or Instagram browser ("Keep this list: copy your link"). | iPhone storage silos; lists can't be shared or moved to the home screen app. | `SavedList`, `store.ts`, `ogFor` (ids map to our data, never free text) | Medium | Approval (new page kind) |
| 6 | **In-app browser fixes**: don't show install steps in Facebook or Instagram browsers; count installed-app opens (`App open` when display-mode is standalone); shortcuts for Pharmacies tonight and Buses near me. | Wrong prompt; installs uncountable. | `InstallPrompt`, `manifest.ts` | Small | Fast lane for the bug, approval for shortcuts |
| 7 | **Quiz that earns its shares**: fix the copy, card per result level (`/quiz?r=honorary`), track start, finish, share; a new themed round each month announced in the group. | Most Facebook-native feature is underpowered. | `Quiz.tsx`, `quiz.json`, `ogFor` | Small | Approval |
| 8 | **"Which side of Cyprus suits you?" matcher**: 4 taps (who's coming, car or no car, beach type, nightlife) to one destination with reasons from our data, a result card, and "see hotels near those beaches". | Choosing between Paphos, Protaras, Ayia Napa is the top pre-booking question. | destinations, beaches, hotels-near, buses | Medium | Approval (new page kind, panel) |
| 9 | **Comparison pages** ("Ayia Napa or Protaras?"), facts side by side from our data. | Group debates; also search demand (coordinate with SEO). | destinations, distances, climate | Medium | Approval |
| 10 | **Weekly digest** (email, or a Facebook announcement chat first): this weekend, fuel, one answer, one update. | No return channel outside the feed. | Island Updates, events, RSS + the existing Make.com/Klaviyo stack (from memory: automation plans use Make.com and Klaviyo/Resend) | Medium | Approval (money and data) |
| 11 | **"Your Cyprus" end-of-trip card**: from base and saved places, a card with the places you saved and a link back. Shared because it says something about the person's holiday. | A reason to come back and to share after the trip. | Saved, base, og | Medium | Approval, later |
| 12 | **Suggest a place or correction** with editorial checking (Atlas Obscura model). | Group knowledge never reaches the site. | Email form, research workflow | Medium | Approval |

What I'd avoid: entry pop-ups, newsletter walls, "comment YES to get the link", fake urgency, auto-posting the same link repeatedly to the group, and gamified streaks. They cost trust in a community built over years. [OPINION]

### 5.5 Channel plan
| Channel | Job | Format | Lands on | Rhythm |
|---|---|---|---|---|
| **Facebook group** (about 300k) | The engine: questions in, answers out | Answer-first posts; links in the post are fine in our own group but max one link-led post a day; admins reply to repeat questions with the same deep link | Exact screens (deep links) | Daily updates, Wed answer, Thu fuel, Fri weekend |
| **Facebook Page** | Reach beyond the group; RSS automation of guides | Native photo or share-card image with the link in the first comment (the two-link test exempts comments) | Guides, updates | 3 to 5 a week |
| **Instagram** | UK and younger visitors; visuals | Reels and carousels of places; every Story gets a link sticker to the exact screen; bio link to a page that changes weekly | /updates or /explore/events?when=weekend | Stories daily in season |
| **WhatsApp** (visitors' own chats) | The real share network for UK families | Nothing we post; we make every page send well (card + caption) | Shared screens and trip lists | n/a |
| **Google** | Independent traffic (8 visitors so far) | SEO role owns this; growth asks for comparison and question pages that double as share answers | Guides, destinations, comparisons | ongoing |
| **Direct and returning** | Habit | Home screen app with useful shortcuts, weekly digest, "since you were last here" | Home, Saved, base | weekly |

### 5.6 Panel review (approval-lane proposals, per CLAUDE.md)
Research above; four lenses, then the call.

**Proposal A: Portable trip list (feature 5).**
- Maya: For the person on day 1 to 3 of a trip, and the planner at home the week before who has to convince the others. Real behaviour: they send links into a family chat.
- Dev: Only we can do this without accounts because our ids are stable and the card comes from our data. No database, no personal data in the link beyond place ids. Cost near zero.
- Lena: First three seconds on the receiving phone: a card with the place count and area, then a map and the list. Must not look like a spreadsheet of links.
- Sam: Every shared list is a free landing on a page that shows the product at its best, to someone who is going to Cyprus. This is the next thousand.
- Strongest disagreement: Lena vs Sam on prompting. Sam wants a nudge on every save; Lena says only when it solves a real problem (inside the Facebook browser, or at 3+ saves).
- Call: build it, with the nudge only in in-app browsers and at 3 saves. Measure: lists shared per 100 savers, arrivals with `src=list`, "Save all" taps.

**Proposal B: Deep links and arrival measurement (features 1 and 2).**
- Maya: Group members click because a post promised a specific answer; landing on a general page breaks that promise.
- Dev: Small change; `openAphrodite(q)` already exists. Must rate-limit `?ask=` the same as typed questions and never auto-send without a tap, so a link can't burn API spend.
- Lena: The sheet opens with the question typed and the send button ready; one tap. Never auto-play.
- Sam: Lets us learn which posts work within a week instead of guessing.
- Strongest disagreement: Dev vs Sam on auto-sending the question. Dev wins on cost and abuse.
- Call: ship `Arrive` and the test header first (fast), then `?ask=` prefilled but not sent, beach filters in the URL, event anchors. Measure: arrivals per post, next-step rate.

**Proposal C: Destination matcher (feature 8).**
- Maya: For the "not booked yet" visitor comparing resorts, often UK families.
- Dev: Rules from our data (beach types, bus links, nightlife venues, distances), not a model call. Results must say why.
- Lena: Four taps, no progress bars or confetti; the result is a real destination page section, not a badge.
- Sam: Personal results get shared ("we're Protaras people").
- Strongest disagreement: Maya vs Sam. Maya worries the "personality" framing feels like engagement bait and annoys locals in the group; Sam wants the playful share.
- Call: build it as a practical "which area suits your trip" tool with a plain result card, after A and B. Measure: completions, result shares, clicks to hotels-near.

---

## 6. Ten example posts (Dami's voice, each to one experience)

Facts used are from our own pages as of 1 Dec 2026. Items marked (needs deep link) point to the exact screen once feature 2 exists; until then use the page shown.

**1. Facebook group: pharmacies tonight**
> Need a pharmacy tonight? We've put the official duty rota on one page, by district, with directions. Save it to your home screen and you'll never be hunting at 11pm again.
> welovecy.com/pharmacies-on-duty
→ Pharmacies on duty (district view, share tonight's list)

**2. Facebook Page, Thursday: fuel**
> Same litre, different price. This week's island figures for unleaded, diesel and heating oil, straight from the official observatory. Find the station nearest you on the same page.
> Link in the first comment.
→ /petrol (the share card shows the figures)

**3. Group, Friday: Christmas villages**
> Nine Christmas villages are open in the hills until 6 January, plus markets in Nicosia and Larnaca. Every date is on one page. Add the ones you like straight to your calendar.
> welovecy.com/christmas-markets
→ /christmas-markets (Add to calendar, then save)

**4. Group: snow**
> First snow of the season on Troodos. If you're heading up this weekend, here's what you need to know before you go, and how long it takes from where you're staying.
> welovecy.com/updates/snow-on-troodos-first-of-the-season
→ Island Update, then /guides/snow-on-troodos and /places/troodos-square

**5. Group, answer post: airport bus**
> We get this one every day. Landing at Larnaca and going to Ayia Napa or Protaras without a car? Here's the bus, where to catch it and what to expect, all in one place.
> welovecy.com/guides/larnaca-airport-to-ayia-napa-and-protaras
→ Guide, then Buses near me on arrival

**6. Group: around your hotel**
> Tell us where you're staying and we'll show you what's around it. Nearest beach, supermarket, pharmacy, bus stop and somewhere to eat, with walking times. Tap "I'm staying here" and it remembers.
> welovecy.com/around
→ /around, set base, around page

**7. Instagram Story with link sticker: Where am I?**
> Just landed and no idea where anything is? One tap tells you which town you're in and when the next bus comes. Your location stays on your phone.
> [link sticker: Where am I?]
→ Homepage Where am I card (needs deep link to open it directly)

**8. Group: beaches**
> Blue Flag beaches with lifeguards around Protaras, all on one map. Pick your area, tap the filters, done. Save the ones you like for later.
> welovecy.com/beaches (needs deep link: Protaras, Blue Flag, Lifeguards)
→ /beaches filtered

**9. Group, rainy day**
> Rain on your holiday? Ask Aphrodite, our local guide. Tell her where you're staying and she'll find something indoors nearby, with how to get there.
> welovecy.com/?ask=rainy-day-ideas (needs deep link)
→ Aphrodite with the question ready to send

**10. Group or Page, quiz**
> How well do you really know Cyprus? Ten questions, no sign-up. Post your score in the comments and tell us which one caught you out.
> welovecy.com/quiz
→ /quiz, answers link into the site

(Post 10 asks for comments with a real reason to comment, which is conversation, not bait. If it starts to feel like bait to members, drop the second sentence.)

---

## 7. What to measure (Vercel Web Analytics)

Baseline is week one. Targets are for the end of a 4-week test, not forecasts.

| # | Metric | How to track | Week-one baseline |
|---|---|---|---|
| 1 | **Arrivals by source and post** | New custom event `Arrive {src, c, page}` on the first page of a session, `src` from `?s=` or `utm_source` (fb-group, fb-page, ig, wa, share, list, rss, pwa). Read with `aggregate_events by eventData/src`. Works without the UTM add-on. | not measurable (UTM 402) |
| 2 | **Facebook landings per post** | `aggregate_pageviews` filtered to Facebook referrer hosts, by requestPath and day | 220 visitor-days, top landing 45 |
| 3 | **Pages per Facebook visitor** | pageviews ÷ visitors for `browserName eq 'Facebook'` | 2.4 |
| 4 | **Next-step rate** | share of `Arrive` sessions that fire any of Save, Share, Ask, Map, Staying here, Add to calendar, Next buses, Beaches area. Add a `Save` event. | rough estimate: about 8% of Facebook visitor-days did something beyond reading and filtering, about 18% counting the beach filter |
| 5 | **Share rate and share arrivals** | one `Share {what, how, page}` event on every share path (including clipboard, quiz, Saved), and `Arrive src=share|list` | 7 shares, arrivals unknown |
| 6 | **Saves and portable lists** | `Save {kind}`, `List shared`, `List opened`, `List saved all` | not tracked |
| 7 | **Real Aphrodite use** | `Ask` excluding tests, per visitor; share of answers with tools "none" or `cut`; top questions weekly for the workflow | ~81 questions, ~24 visitor-days |
| 8 | **Home screen installs and use** | `Install shown/accepted/Installed` plus a new `App open` when display-mode is standalone (one per day) | 14 shown, 1 install, opens unknown |
| 9 | **Returning visitors** | after cookie Accept only, `Repeat visit {n: 2, 3-5, 6+}` from the visit counter `InstallPrompt` already keeps in localStorage | not measurable |
| 10 | **Non-Facebook share of traffic** | Google + direct-from-home-screen + Instagram arrivals ÷ all arrivals | about 6% of known referrers |

Notes: storing a visit counter for analytics should wait for cookie Accept (the site already gates Clarity this way). Keep event names stable; Vercel Pro allows a limited number of custom event properties, so keep `eventData` to 2 or 3 short fields. [OPINION]

---

## 8. Disagreements and self-criticism
- **With the current homepage approach**: "Ask first" is strong for curious visitors, but Facebook visitors in week one tapped filters, not the Ask box (4 asks from the Facebook browser all week). For posts, deep links into the exact screen will matter more than a better homepage. [OPINION from EVIDENCE]
- **With Island Updates as the main growth content**: it is the best share kit and should stay, but four items in a week can't carry the group. The weekly question workflow is the steadier source. [OPINION]
- **With "more content first"**: the site already has more pages than the group sees. The gap is landing quality, cards and loops, not page count. [OPINION]
- **On my own analysis**: eight days, launch week, team-heavy, daily visitor hashes. A single good post can double every number here. Re-read after four weeks with `Arrive` in place before deciding anything big. [EVIDENCE]

## 9. For other roles
- SEO: Google sent 8 visitor-days in 8 days; comparison pages and question pages would serve both search and the group; `og:url` missing.
- Design: destinations hero fills the first phone screen with no action (Facebook's 3rd landing); Ask pill overlaps text; share placement at the end of guides.
- Aphrodite: test battery not tagged (614 events); real gaps are taxis, boat trips, car hire; `?ask=` must prefill, never auto-send.
- Data: taxi operators from the official licensing register would close the most repeated real question.
- Journeys: Facebook-browser visitors average 2.4 pages, not 1.1; the Facebook-to-Safari storage split breaks "save now, use later".

## Files
- Scores: `/home/claude/research/findings/scores-growth.csv`
- Screenshots: `/home/claude/research/shots/growth/` (`phone_sheet1.jpg`, `og_sheet.jpg`, `phone_saved.png`, `phone_quiz_result.png`, per-page `phone_*.png`, `og_*.jpg`)
- Scripts and raw output: `/home/claude/research/growth-scripts/` (`og.js`, `og.json`, `phone.js`, `phone1.txt`, `saved.js`, `heads.js`, `links.js`, `scores.py`)
