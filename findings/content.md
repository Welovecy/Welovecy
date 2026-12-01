# Tourism research and content audit (role: content)

Auditor: tourism research and content lead (seasoned Cyprus travel editor lens). Date: 1 December 2026. Local server port 3205, plus source files in /home/claude/welovecy.
Scores: /home/claude/research/findings/scores-content.csv (Practical usefulness, Information accuracy and depth, every page type).
Working files (page text dumps of 193 pages): /home/claude/research/content_work/pages/

Labels: [OBSERVED] seen on the local site or in the source; [EVIDENCE] backed by a source I opened or by data; [OPINION] editorial judgement.

## 1. The short version

- [OBSERVED] The site has two content personalities. The **practical layer** (airport guides, snow day, pharmacies, public holidays, entry rules, Know before you go, Island Updates) is specific, dated, sourced and better than Visit Cyprus at answering "what do I do right now". The **place layer** (places, beaches, villages, food, wine, history) is thin, often a directory with one line on top.
- [EVIDENCE] 50 of the 71 `/places` pages (all records in `data/guide.json`) have no "Why go", no features, no hours, no fee. Only `intro`, `how`, `before`, `sources` exist (counted in the JSON). Kourion, Kykkos, Kakopetria, the Cyprus Museum and all ten painted churches are in this group.
- [OBSERVED] The 132 beach listings have zero descriptive words. Only facility chips and one boilerplate line.
- [EVIDENCE] Hard facts I could check are mostly right: 31 of 40 checks verified, 5 partly right or outdated, 4 wrong or contradicted. No em dashes anywhere in content or data (grep, 0 hits).
- [OBSERVED] Four clear errors to fix now: Green Monday "50 days before Easter" (it is 48); history page "from 11,500 BC, first permanent settlements" (c. 8800 BC); the skiing guide's lift list contradicts the snow guide; the Blue Lagoon guide names a non-partner boat operator with prices, which breaks the CY Cruises rule in CLAUDE.md.
- [OPINION] The voice is mostly human and good. The weak spot is the auto-written "Before you go" and "Getting there" lines in `guide.json`, which read like instructions to a search engine ("Include Nicosia in your map search").

## 2. Notes per page type

### Guides (36, `content/guides/*.md`)
[OBSERVED] Read all 36 in source. Average 466 words, range 320 (kids) to 914 (Christmas).

Exceptional (keep as the house standard):
- `snow-on-troodos`: dated road restrictions from January 2026, bus routes 87/408/64, ski-shop phone, Persephone start "150 m south of the square" (verified), what to wear with real temperatures. This is the voice and depth every guide should have.
- `larnaca-airport-to-ayia-napa-and-protaras` and `paphos-airport-to-paphos-and-coral-bay`: comparison tables, named stops, fares, "which one should you choose". Pafos fares (€2, €3 after 21:00, €6.50 day) and Kapnos stops and €13 fare verified.
- `pharmacies-on-duty-in-cyprus`, `cyprus-public-holidays-2027`, `entering-cyprus-...`, `christmas-new-year-and-epiphany`: strong, specific, useful for residents too.
- `cape-greco-sea-caves-and-walks`: 385 ha, €2 centre fee and seasonal hours, the May 2026 Forestry fencing notice. All verified.

Solid but thin (need depth, not rewrites): things-to-do in Ayia Napa, Limassol, Larnaca, Paphos, Protaras; one-day-in-Nicosia; Troodos villages; painted churches; Nissi; Aphrodite's Rock; Polis and Latchi.
- Limassol: the "Beach time" section is one sentence. No Molos, no Ladies Mile, no Governor's Beach, no Akrotiri salt lake and its flamingos, no food scene, no wine villages link.
- Nicosia: three museums only. No Venetian walls walk, Ledra Street, Archbishop's Palace and Byzantine Museum, the Shacolas tower view, Faneromeni, or how the old town works.
- Troodos villages: links Omodos and Platres to the generic `/destinations/troodos` even though `/places/platres` and `/places/kakopetria` exist. Only three villages are covered.
- Painted churches route: lists 8 of the 10 churches. It leaves out Panagia tou Moutoulla and Timios Stavros at Pelendri, and gives "Archangel Michael" without naming Pedoulas. The UNESCO page lists all 10 correctly.

Thin (rewrite with depth):
- `cyprus-with-kids` (320 words): no Limassol or Larnaca section; no Fasouri Watermania, Paphos Aphrodite Waterpark, Pafos Zoo, Limassol Zoo or Mazotos Camel Park, though all are already in `attractions.json`. No ages, no heat advice, no baby essentials, no list of beaches with playgrounds (the /beaches filter has this data).
- `best-beaches-in-paphos-and-coral-bay`: three beaches. "Faros is on the Paphos tourist board's list of beaches, and an option if you want somewhere nearer the town" says nothing. Missing: Lighthouse/Faros character, Alykes, Vrysoudia, Pachyammos, Kissonerga, Lara (link to the turtle rules), Petra tou Romiou.
- `traditional-cypriot-food-and-meze`: leaves out souvla, sheftalia, koupepia, kolokasi, loukoumades, commandaria and zivania (0 hits for souvla and sheftalia in all content).
- `driving-in-cyprus`: no speed limits, drink-drive limit, roundabout priority, speed cameras, parking or fuel. "The tourist board flags extra conditions for some younger drivers" is vague.
- `cyprus-travel-essentials`: no tap water, sun and UV, SIM or roaming, time zone. Some of this is already on KBYG, so link it.
- `wine` hub and route copy (see below).

Policy and consistency:
- [OBSERVED] `blue-lagoon-boat-trips-from-latchi.md` names **Crystal Sea** with times and €30/€15 prices in the quick facts, sources and body. CLAUDE.md says "Other boat operators stay off the site while CY Cruises is our boat partner". This needs Dami's decision: approval lane, partner and commercial.
- [OBSERVED] The airport guides quote the 2021 Ministry fixed taxi fares ("€50 by day"). The house rule is "Taxi fares are always a range (€X–Y by taxi (estimate))". `new-flights-to-cyprus` also promises "official taxi fare ranges" that the airport guides don't show.
- [OBSERVED] Lifeguard seasons conflict. The beach guides say "April to October" (Visit Cyprus listings, verified for Nissi and Konnos). KBYG says "mainly on duty from June to September" (Cyprus Mail). Both can be true in different places, but the page should say so.
- [OBSERVED] Sea temperature conflicts. `/weather/january` gives 18°. `cyprus-in-winter` gives "about 16 or 17°C from January to March".

### Destinations (8) and localities (16)
- [OBSERVED] Ayia Napa has a proper human intro paragraph. Nicosia, Troodos, Akamas and Larnaca open straight into lists, with one tagline at most ("Courtyards, museums and a capital that stays up late.").
- [OBSERVED] Placeholders visible to visitors: Akamas "Sights and stories for this area are being written."; Larnaca Plan "Unconfirmed: Routes and fares to be added."; eight eat-drink pages "Our own picks ... are coming soon"; /stories "Stories are on their way"; one festival "Dates coming soon".
- [OBSERVED] Data-led oddities that a travel editor would never let through:
  - Troodos "Closest to the sea" shows mountain hotels "22 km to Pissouri Bay", and "To Apokryfo 1 · Limassol" under Troodos.
  - Nicosia's beaches are Kato Pyrgos, Pachyammos and Omega, with no line explaining that this is the Tillyria enclave of Nicosia district, 2 hours away.
- [OBSERVED] Localities exist only for Ayia Napa (5), Protaras (6) and Paphos (5). Limassol, Larnaca, Nicosia, Troodos and Akamas have none. Locality intros are one sentence, then lists.
- [EVIDENCE] Larnaca Airport to Ayia Napa is shown as "60 km · about 55 min" (`distances.json` 59.6 km/51 min). Kapnos says about 50 km, 44 to 45 minutes via the A3, and our own airport guide says 45 minutes.

### Place pages (71; sampled 30, plus all 50 records read in JSON)
- [OBSERVED] The 21 curated places in `content.json` (Nissi, Lefkara, Choirokoitia, Cape Greco, Finikoudes...) are good. They have a why-go line, features, a legend note (the Lefkara da Vinci line is handled honestly) and practical rows.
- [OBSERVED] The 50 `guide.json` places are the biggest content gap on the site. Kourion shows "Opening hours aren't confirmed yet" even though `things-to-do-in-limassol` quotes the official hours and fee (verified). Kykkos says nothing about the museum, the Makarios tomb at Throni or the dress code. The ten painted churches have no date, no description of the frescoes and no keyholder phone.
- [OBSERVED] Good example: the Avakas Gorge closure banner is clear, dated, sourced and honest about what we don't know.

### Beaches
- [OBSERVED] `/beaches` is the strongest tool page for content: filters, near me, live sea and wind, Blue Flag.
- [OBSERVED] Each beach listing is a facility checklist with no character. The Department of Environment bathing-water profiles are already linked as a source and describe each beach. Visit Cyprus beach pages give length, sand type and lifeguard months (verified for Nissi and Konnos).

### Must-see, things, UNESCO, wine
- [OBSERVED] Must-see mixes malls, cinemas and escape rooms with sights. It also has duplicates: Ayia Napa lists both "Thalassa Municipal Museum" and "Thalassa Museum of the Sea". `/winter`'s rain list has two district archaeological museums each for Paphos and Limassol, and the raw register name "Deryneia Folkloric Museum / Open Air Museum for Traditional Professions -Ammochostos district".
- [OBSERVED] `/things/villages` lists only 4 real villages. The rest are churches and monasteries. Omodos has no place page of its own (only its monastery does).
- [EVIDENCE] UNESCO page: accurate. 10 churches including Palaichori, added 2001 (Wikipedia list of the UNESCO components).
- [OBSERVED] Wine: 7 wineries for the whole island. The Commandaria and Mountainous Larnaca-Nicosia routes have no producers listed. There's nothing on grapes (xynisteri, maratheftiko), the Commandaria story or the Limassol Wine Festival. Well-known visitable wineries aren't covered: Vlassides, Zambartas, Kyperounda's neighbours, Ktima Gerolemo, Ezousa, Kolios, Tsangarides, Aes Ambelis and Fikardos (0 hits for Vlassides and Zambartas).

### History, living, Know before you go, winter, weather
- [OBSERVED] `/cyprus-history` is titled "in 15 minutes" but runs to 361 words, about a 2-minute read. The Ottoman era is the two words "Ottoman rule." The page stops in 2004. The idea of pinning each era to a place you can visit is excellent; the execution is thin.
- [OBSERVED] `/know-before-you-go` is the best editorial page on the site: roaming charges by network, drone and e-scooter rule changes in 2026, turtle-beach rules, eleven village profiles with altitude and festival dates. 18 of 81 sources are newspapers or Wikipedia, though, so official sources aren't always first.
- [EVIDENCE] The EHIC co-pay of €0.50 per medicine (KBYG, European Commission) and the GESY co-pay of €1 per medicine (living page, GOV.UK) are both correct for their own context. Shown on neighbouring pages with no explanation, they look like a contradiction.
- [OBSERVED] `/living-in-cyprus` is useful but short: 5 topics. It leaves out tax, renting, banking, non-EU residence ("pink slip"), car import, finding a GP, utilities beyond electricity, schools beyond the public system, and cost of living.
- [OBSERVED] `/winter` is genuinely useful right now (coming up, Christmas villages, rainy-day lists, snow, holidays). Weather months answer real questions in an FAQ style. Sea temperatures come from weather2travel rather than an official source.

### Eat-drink and stay intros
- [OBSERVED] Both are register directories ("601 licensed restaurants, cafés, bars and clubs, sorted by distance"). They have no local food identity per area: fish in Latchi, meze in the villages, Limassol's dining scene, Nicosia old-town tavernas. The "which area suits your trip" copy lives on KBYG, not on `/stay`, where people choose.

### Island Updates
- [OBSERVED] Human, useful and dated, with a "What it means for you" section and links back into guides. They rely on news sources (Sigmalive, Politis) when the Department of Meteorology is the primary source.

## 3. Fact-check table (40 checks)

| # | Claim | Page | Verdict | Source opened |
|---|---|---|---|---|
| 1 | Kourion €4.50; 08:30–19:30 (16 Apr–15 Sep), 08:30–17:00 otherwise; 19 km west of Limassol; partly accessible | guides/things-to-do-in-limassol | Verified | [Visit Cyprus Kourion](https://www.visitcyprus.com/?p=469152) |
| 2 | Kourion place page: "Opening hours aren't confirmed yet" | places/kourion | Wrong (hours are published) | same as 1 |
| 3 | Kato Paphos park €4.50, same seasonal hours, partly accessible | guides/things-to-do-in-paphos | Verified | [Visit Cyprus Kato Pafos](https://www.visitcyprus.com/?p=469259) |
| 4 | Tombs of the Kings €2.50; nobles, not kings; view from above for wheelchairs | guides/things-to-do-in-paphos | Verified | [Visit Cyprus Tombs](https://www.visitcyprus.com/?p=469343) |
| 5 | Hala Sultan Tekke free, seasonal hours, partly accessible | guides/things-to-do-in-larnaca | Verified | [Visit Cyprus Hala Sultan](https://www.visitcyprus.com/?p=468907) |
| 6 | Salt Lake second largest, 2.2 km², flamingos in winter | guides/things-to-do-in-larnaca | Verified (Nov–Mar) | [Visit Cyprus Salt Lake](https://visitcyprus.com/?p=469487) |
| 7 | Salt Lake "nature trail" | same | Verified; add the detail "4 km linear" | same |
| 8 | Cyprus Museum free; Tue–Fri 08:00–18:00, Sat 09:00–17:00, Sun 10:00–13:00, closed Mon; ramp, chair lifts | guides/one-day-in-nicosia | Verified (could add first Wednesday to 20:00) | [Visit Cyprus Cyprus Museum](https://www.visitcyprus.com/?p=468555) |
| 9 | Leventis Municipal Museum, 15–17 Ippokratous, Tue–Sun 10:00–16:30, European Museum of the Year 1991 | guides/one-day-in-nicosia | Verified (also free) | [Visit Cyprus Leventis](https://www.visitcyprus.com/?p=468646) |
| 10 | Cape Greco park 385 ha | guides/cape-greco | Verified | [Visit Cyprus Cape Greco centre](https://www.visitcyprus.com/discover-cyprus/nature/excursions/environmental-information-and-education-centre-at-cape-gkreko/) |
| 11 | Cape Greco centre €2; 1 May–31 Oct daily 10:00–18:30; 1 Nov–30 Apr Mon–Fri 10:00–14:30; closed public holidays | guides/cape-greco | Verified | same as 10 |
| 12 | Nissi 600 m, 3.3 km west of centre, fine golden sand, lifeguards Apr–Oct | guides/nissi-beach-guide | Verified | [Visit Cyprus Nissi](https://www.visitcyprus.com/?p=470512) |
| 13 | Konnos 200 m cove, lifeguards Apr–Oct | guides/best-beaches-protaras | Verified | [Visit Cyprus Konnos](https://www.visitcyprus.com/?p=470494) |
| 14 | Protaras promenade "more than 4 km" | guides/things-to-do-in-protaras | Verified | [Visit Famagusta](https://visitfamagusta.com.cy/?p=391) |
| 15 | Mount Olympus 1,951 m | guides/skiing-on-mount-olympus | Verified (Visit Cyprus often says 1,952) | [Cyprus Ski Club](https://cyprusski.com/) |
| 16 | Ski lifts: "chairlift Zeus, T-bar Aphrodite, T-bar Hermes" | guides/skiing-on-mount-olympus | Partly. Four lifts: Zeus chairlift, Hera T-bar, two Sun Valley T-bars to the Aphrodite and Hermes slopes. Leaves out Hera and contradicts the snow guide | [Cyprus Ski Club](https://cyprusski.com/) |
| 17 | Zeus chairlift, Hera T-bar, two Sun Valley T-bars; lifts from 09:00; Jan to end March | guides/snow-on-troodos | Verified | same |
| 18 | Artemis trail 7 km circular, 2.5–3 h | guides/troodos-villages-day-trip | Verified (difficulty 1) | [Visit Cyprus Artemis](https://www.visitcyprus.com/?p=471258) |
| 19 | Persephone 3 km, about 1 h, starts 150 m south of the square | guides/snow-on-troodos | Verified | [Visit Cyprus Persephone](https://www.visitcyprus.com/?p=471246) |
| 20 | Ten painted churches, Palaichori added later | unesco, painted-churches guide | Verified (inscribed 1985, extended 2001). The guide lists only 8 of the 10 | [Wikipedia, UNESCO component list](https://en.wikipedia.org/wiki/Painted_Churches_in_the_Troodos_Region) |
| 21 | Green Monday "falls 50 days before Orthodox Easter"; 15 March 2027 | guides/green-monday-and-kataklysmos-2027 | Date verified; "50 days" wrong (48) | [Office Holidays Cyprus 2027](https://www.officeholidays.com/countries/cyprus/2027) |
| 22 | 2027 public holiday list incl. Easter Tuesday as banks only | guides/cyprus-public-holidays-2027 | Verified (Easter Sunday 2 May is missing from the table) | same |
| 23 | Kataklysmos Monday 21 June 2027 | same | Verified | same |
| 24 | Kapnos: stops at Arch. Makariou III 19 and Nissi Ave 80; from €13 to Ayia Napa; about 45 min | guides/larnaca-airport-to-ayia-napa | Verified (Protaras €15 not confirmed on the page I opened) | [Kapnos Ayia Napa](https://kapnosairportshuttle.com/blog/cyprus-shuttle-airport-transfer-ayia-napa) |
| 25 | Intercity from Finikoudes, 06:00 first, 21:00 last, about 1 h 15, €5 | same | Verified | [Intercity Buses](https://intercity-buses.com/en/?p=1572) |
| 26 | Pafos Buses €2, €3 after 21:00, day ticket €6.50, under-6 free, half fare to 12 | guides/paphos-airport | Verified (paper night ticket up to €3.50) | [Pafos Buses tickets](https://pafosbuses.com/tickets) |
| 27 | Limassol Airport Express €10 adult, €5 child, Havouzas stop, St Raphael stop | guides/larnaca-and-paphos-airport-to-limassol | Verified | [Limassol Tourism](https://www.limassoltourism.com/airport-transfers/) |
| 28 | Urban taxi day tariff €3.80 + €0.95/km | destinations/* Plan | Verified | [Visit Cyprus taxis](https://visitcyprus.com/?p=269006) |
| 29 | Airport fixed taxi fares (Ayia Napa €50/€60, Paphos/Peyia €20/€25) | airport guides | Outdated (2021 list) and breaks the range rule | [Cyprus Mail 2021](https://cyprus-mail.com/2021/01/22/transport-ministry-issues-fixed-price-list-for-airport-taxi-fares) (found in search) |
| 30 | Route 425 links airport and Finikoudes | guides/things-to-do-in-larnaca | Verified | [Cyprus Mail 2021](https://cyprus-mail.com/2021/11/10/cpt-bus-route-links-larnaca-airport-with-phinikoudes) |
| 31 | Larnaca Airport to Ayia Napa 60 km / 55 min | destinations/ayianapa | Likely overstated (Kapnos: about 50 km, 45 min) | Kapnos page above |
| 32 | Cyprus aims to join Schengen 1 July 2027, not decided | guides/entering-cyprus, update | Verified as a stated target | [Cyprus Mail Oct 2026](https://cyprus-mail.com/2026/10/11/cyprus-to-be-fully-integrated-into-schengen-area-by-next-year) (search result), [Greek City Times](https://greekcitytimes.com/2026/11/19/cyprus-schengen-membership-july-2027-mitsotakis/) (search result) |
| 33 | ETIAS "planned for 2027", fee €20, no applications yet | guides/entering-cyprus | Partly. Commission says start date not set, fee €20 pending review, no applications taken | [EC ETIAS](https://home-affairs.ec.europa.eu/policies/schengen/smart-borders/european-travel-information-authorisation-system_en) |
| 34 | EHIC: GP €3, specialist €6, A&E €10, €0.50 per medicine | know-before-you-go | Verified | [European Commission EHIC Cyprus](https://employment-social-affairs.ec.europa.eu/policies-and-activities/moving-working-europe/eu-social-security-coordination/european-health-insurance-card/how-use-card/cyprus-european-health-insurance-card_en) |
| 35 | GESY: €1 per medicine, €6 or €25 specialist, €10 A&E, GP up to €15 after free visits | living-in-cyprus | Verified | [GOV.UK healthcare in Cyprus](https://www.gov.uk/guidance/healthcare-in-cyprus) |
| 36 | UK residents must exchange their licence within 6 months, no test | living-in-cyprus | Verified | [GOV.UK driving in the EU](https://www.gov.uk/guidance/driving-in-the-eu-uk-licence-holders-living-in-the-eu) |
| 37 | Kakopetria 1754 watermill, Stegis church 5 km, protected old quarter | know-before-you-go | Verified | [Visit Cyprus Kakopetria](https://www.visitcyprus.com/?p=472526) |
| 38 | "from 11,500 BC Neolithic: the first permanent settlements" | cyprus-history | Wrong. Hunter-gatherers c. 11,000–10,000 BC; earliest permanent settlement c. 8800–8600 BC | [Wikipedia Prehistoric Cyprus](https://en.wikipedia.org/wiki/Prehistoric_Cyprus) (check against the Department of Antiquities before publishing) |
| 39 | Halloumi "traditionally stored in salt with mint" | guides/traditional-cypriot-food | Partly. Kept in salted whey (brine), with mint leaves | [Gov.cy gastronomy publication](https://publications.gov.cy/assets/user/publications/2025/2025_91/HTML/8/) |
| 40 | Pafos Buses fares unchanged after the August 2026 fare rise | buses guide (no fares stated) | Note: CPT (Nicosia and Larnaca) rose to €2.70 day and €4.70 night from 3 Aug 2026. Our bus guide wisely quotes no CPT numbers | [Cyprus Mail Jul 2026](https://cyprus-mail.com/2026/07/20/bus-fare-hike-to-go-live-in-august) |

Lefkara lace on the UNESCO intangible list in 2009 is cited to the UNESCO page in our data. That page wasn't on the fetch allowlist, so it is not counted above.
Totals: 31 verified, 5 partly right or outdated (16, 29, 31, 33, 39), 4 wrong or contradicted (2, 21, 38, plus the lifeguard-season and sea-temperature internal contradictions noted in section 2).

## 4. AI-sounding or empty passages to fix

[OBSERVED] Each is quoted as it appears now, followed by a suggested rewrite (no em dashes).

1. "Include Nicosia in your map search." (places/famagusta-gate). Fix: "It's the big stone gate on the east side of the walls, ten minutes' walk from Laiki Geitonia. Evenings, it's often a concert venue."
2. "Search for both Dali and Idalion." / "Use Pedoulas in your map search to find the right church." / "Search for Asinou as well as the formal church name." This is a whole family of 10 or so lines in `guide.json`. Fix: say something about the place. "Asinou's frescoes are the oldest of the ten. If the door is locked, the keyholder's number is on the sign."
3. "Pick a specific museum, restaurant or car park as your next stop." (places/limassol-old-port). Fix: "Come for lunch by the fishing boats, then walk five minutes to the castle."
4. "Open directions to the shore location. Use signed public beach access and nearby lawful parking; the last section may be on foot." (all 132 beach listings). Legal-sounding filler. Fix: "Park by the road above and walk down. Shallow sand to the waist, busy by 11 in August."
5. "Don't rely on a village name alone to find a tasting room." (wine, Diarizos). Fix: "Nelion is a small family winery. Ring before you drive up the valley."
6. "Use a specific museum or the village square as your map destination." (places/deryneia).
7. "Faros is on the Paphos tourist board's list of beaches, and an option if you want somewhere nearer the town." (beaches in Paphos guide). A sentence with no information in it.
8. "Choose by who needs shade, toilets or lunch close by." (Polis guide). Generic.
9. "Opening times, prices, ride height limits and accessibility vary by venue and season, so check with each place before you go." (kids guide). Hedges like this, repeated across many pages, read as a liability disclaimer rather than help. Keep one honest "check before you go" per page, next to a phone or link.
10. "It's the beach most people picture when they think of Paphos, and it deserves a full day." Fine in itself, but phrasing like "a different Cyprus", "lives up to them" and "rewards a slow walk" recurs. Watch for stock travel phrases.
11. History: "Ottoman rule." as an entire era description.
12. "Courtyards, museums and a capital that stays up late." (Nicosia tagline) is a nice line with no follow-through. Nothing on the page shows the late-night side.

Good voice examples to copy (from the site):
- "On busy snow days the mountain roads get crowded, so go early." (snow guide)
- "If you're in a group, agree a meeting point before people split up: the beach and the bay can feel like two different places." (Nissi)
- "It's a much-loved story, but it isn't documented history." (Lefkara legend)
- "Despite the name, the people buried here were nobles and high officials, not kings." (Paphos)
- "Choose a base where a rainy morning still gives you something good to do on foot." (winter)

## 5. Coverage gaps

Compared with [Visit Cyprus regions](https://www.visitcyprus.com/discover-cyprus/regions-cities/) (6 regions, 4 cities and a full villages section, including a [Tillyria page](https://www.visitcyprus.com/de/?p=744748)), [Rough Guides Troodos](https://www.roughguides.com/destinations/europe/cyprus/troodos-mountains) (sub-regions Solea, Marathasa, Pitsilia and Machairas, with road numbers, drive times, named shops and a festival calendar) and [National Geographic Troodos](https://www.nationalgeographic.com/travel/article/what-to-do-in-cyprus-troodos-mountains-guide) (named producers, potters, trout farm, observatory, rose harvest). All three were opened.

| Gap | What we have | What's missing | Visitor value |
|---|---|---|---|
| Villages | 4 village places, 11 short village facts in KBYG | Omodos, Lania, Agros, Fikardou, Lofou, Vouni, Pissouri, Tochni, Kathikas, Pedoulas, Kalavasos, Kato Drys, Arsos, Phini, Pano Panagia, Kalopanagiotis in depth | Very high: "hidden gems" and returning visitors |
| Troodos sub-regions | one Troodos area | Marathasa, Solea, Pitsilia, Krasochoria localities, as Rough Guides does | High |
| Akamas | 3 must-sees, 1 guide | Lara and Toxeftra turtles, Aphrodite and Adonis trails, Smigies, Avakas status, Neo Chorio, Drouseia, Inia, 4x4 tracks | High |
| Limassol | 1 guide, no localities | Molos and seafront, Germasogeia, Akrotiri salt lake and flamingos, Kourion beach, Governor's Beach, Pissouri, Platres link, food scene | High (largest dining city) |
| Larnaca | 1 guide | Mackenzie, Zenobia wreck (world-class dive, in data only), Kiti, Mazotos, Kalavasos, Choirokoitia day, Lefkara in depth | High |
| Nicosia | 1 museum guide | Walls and old town walk, Ledra, Byzantine Museum, food, nightlife | Medium-high (residents) |
| Kokkinochoria (red villages) | none (0 hits) | Avgorou, Liopetri, Xylofagou, Sotira, potatoes, Liopetri river | Medium (east-coast guests, Dami's home turf) |
| Pitsilia | wine route line | Agros roses, Kyperounta, Palaichori | Medium |
| Tillyria | data only, unexplained | Kato Pyrgos, Pomos, Pachyammos as "the quiet coast" | Medium |
| Paphos villages | Kathikas line | Pegeia, Kissonerga, Tala, Emba, Geroskipou loukoumi | Medium |
| Food and drink | meze guide, register | Dish glossary, souvla Sunday, halloumi, commandaria, zivania, markets, where locals eat per area | Very high |
| Wine | 7 wineries | 20+ wineries, grapes, festival | High (premium, couples) |
| Families | 320-word guide | By-age guide, playground beaches, heat, baby kit, rainy days | Very high |
| Couples and premium | none | Sunset spots, boutique village stays, fine dining, spa, private boat (CY Cruises partner fit) | High commercially |
| Accessibility | scattered "partly accessible" | One guide built from [Visit Cyprus Accessible Cyprus](https://www.visitcyprus.com/wp-content/uploads/2025/03/accessible_cyprus.pdf) (already a source) plus beach wheelchair data | High, and underserved |
| No car | good guide | Day-trip-by-bus guides per base | High, cheap to build from bus data |
| Seasons | winter strong | Spring (wildflowers, Easter, Anthestiria), summer heat survival, autumn (harvest, zivania, swimming into November) | High |
| Residents | living page (5 topics) | This weekend, school holidays, expat admin, seasonal local events | High for repeat use |
| Activities | data only | Diving (Zenobia, MUSAN), hiking (E4), cycling, golf, birding | Medium |
| History | thin page | Era pages tied to places; 1974 and the Green Line, handled factually | Medium |

## 6. Editorial strategy

### What to write next (ranked by visitor value per hour of work)
1. **Fill the 50 thin place pages** (fast lane for official facts, approval lane for the human line). For each one: hours, fee and accessibility from Visit Cyprus or the Department of Antiquities, 3 features, a "why go", how long to allow, and an insider line. This fixes the worst gap and gives Aphrodite better answers.
2. **Beach descriptions for 132 beaches.** Two sentences each, built from the Department of Environment bathing-water profile (sand, depth, exposure) and Visit Cyprus (length, lifeguard months), plus one community tip. A template plus a human check takes about 10 hours.
3. **Village profiles (20).** Format: an "at a glance" block built from records (altitude, district, drive times from `distances.json`, nearest stops, Christmas village or festival dates from `events.json`, places to stay and eat), then **one paragraph written by a person**, a "do this" line, and a local's tip from the community. Start with the 11 villages already in KBYG, then Pissouri, Vouni, Arsos, Pedoulas, Kato Drys, Avgorou, Liopetri, Pomos and Kato Pyrgos.
4. **Rewrite the 8 thin guides** (kids, Paphos beaches, meze, driving, essentials, Limassol, Nicosia, painted churches) to the snow-guide standard.
5. **New guides:** "Cyprus with a baby or toddler"; "Accessible Cyprus"; "Larnaca beaches and Mackenzie"; "Limassol beaches and seafront"; "Akamas walks and Lara turtles"; "Omodos and the wine villages"; "Cypriot dishes, a glossary"; "Spring in Cyprus"; "Surviving August heat"; "Day trips without a car from Paphos, Larnaca and Ayia Napa"; "Diving the Zenobia"; "Kokkinochoria, the red villages". The last one is Dami's home turf, and nobody else covers it well.
6. **Area intros** for the 7 destinations that lack one (120 words of human copy each), plus hiding the "closest to the sea" block on inland areas.
7. **Eat and drink identity per area**: what to eat here, where locals go, 5 picks sourced from the community (approval lane, never paid unless labelled).

### Formats that fit our data
- **Record plus one human paragraph** (villages, places, beaches): the data gives the facts and the person gives the reason to go.
- **"Stand here" history**: each era tied to a place page you can visit.
- **"This week" seasonal block** on /winter and the homepage, generated from `events.json` plus one editor line.
- **Comparison cards** ("Paphos or Protaras for a family?") built from the beach filters, hotel counts and the bus data.

### Keeping facts fresh
- Add a `checked` date to every fact block in guides (front matter per section). Use the daily check to flag any guide fact older than 180 days, and any year-named guide (2027) when the year changes.
- Recheck monthly: entry rules, ETIAS and Schengen, taxi fares, bus fares (the CPT fare rise in August 2026 shows they move), ski status, Avakas, sea caves.
- One source of truth per number: sea temperature, lifeguard season, airport drive time. Guides should read these from data rather than restating them.
- Official first: replace Cyprus Mail and Politis with the department page wherever one exists (Meteorology, Health, Road Transport, Civil Aviation). Keep news only as a "reported by" second link.

### Using Dami's photos and community knowledge
- [EVIDENCE] /stories is an empty page in the sitemap. Commons photos are temporary (CLAUDE.md).
- Run a monthly "Ask the group" post in We Love Cyprus (about 300k members): "Your favourite village taverna in Pitsilia?" Each post gets read, cross-checked against the register and fed into the village and eat-drink pages as "Recommended by the We Love Cyprus community", with a count. This is something nobody else can do.
- Dami's own and Tobias's photography: commission a shot list of the 30 most-visited place pages first (Nissi, Cape Greco, Konnos, Fig Tree, Kourion, Lefkara, Omodos, Kakopetria, Latchi, Paphos harbour). Every new photo replaces a Commons image and the credits list.
- "Locals' tip" field: one line per place from a named community member (first name and village), with consent. This is the human texture the place layer lacks.

### Voice guide
- Lead with the feeling or the reason, then the fact. "Step into the courtyard and the noise of the resort drops away." (Ayia Napa monastery) Good.
- One concrete detail beats three adjectives. Say "200-metre cove below pines", not "stunning hidden gem".
- Tell people what to do and when: "Go early", "Leave before dark", "Ring before you drive up".
- Be honest about uncertainty once, with a way to check (a phone number or link). Don't scatter hedges.
- Never write instructions for the map app ("use X in your search"). Describe the place instead.
- Banned: em dashes; "hidden gem", "nestled", "boasts", "a must", "something for everyone", "rich history"; price as the headline; a description that just repeats the category ("Ottoman rule.").
- Keep the strong habits: legends labelled as legends, dates on everything time-sensitive, sources at the foot.

## 7. Top 10 content recommendations

| # | Recommendation | Problem | Audience | Reuse | Effort | Lane | Measure |
|---|---|---|---|---|---|---|---|
| 1 | Fix the 4 factual errors and the 2 internal contradictions (Green Monday 48 days, history date, ski lifts, Kourion hours, lifeguard season, January sea temperature) | Trust | All | guides, `knowledge.json` | 1 h | Fast | Error count 0 |
| 2 | Decide on Crystal Sea in the Blue Lagoon guide, and move airport taxi fares to estimate ranges | Partner rule, copy rule | Akamas, arrivals | `partner_offers.json`, `geo.ts` `taxiRange` | 1 h | Approval | Rule compliance |
| 3 | Fill the 50 thin place pages with official hours, fees and access, plus why go and features | Biggest depth gap | All, Aphrodite | Visit Cyprus, Department of Antiquities | 2–3 days | Fast (facts) and approval (copy) | Time on page, Ask questions answered without "not confirmed" |
| 4 | Two-sentence descriptions for 132 beaches | Beaches have no character | Beach choosers, families | bathing profiles already linked | 1–2 days | Approval | Beach listing engagement, Save rate |
| 5 | 20 village profiles (record plus one human paragraph plus community tip), with Omodos first | Villages absent | Returning visitors, couples, residents | distances, events, register | 1 week | Approval (new page type) | Organic entries on village names |
| 6 | Remove visible placeholders (Akamas, Larnaca buses, stories, eat-drink "coming soon") or noindex them | Unfinished feel | All | n/a | 1 h | Fast | n/a |
| 7 | Rewrite 8 thin guides to the snow-guide standard, starting with kids, Paphos beaches and meze | Thin advice | Families, first-timers | existing data and filters | 1 week | Approval | Guide scroll depth, outbound to listings |
| 8 | Area intros plus Troodos, Limassol and Larnaca localities; hide sea distance inland | Generic area pages | Choosers before booking | `content.json` DEST | 3 days | Approval | Destination to stay clicks |
| 9 | Community knowledge loop (monthly group question, then "recommended by the community" on eat-drink and village pages) | No insider layer | Visitors and residents | Facebook group | Ongoing | Approval (commercial-adjacent) | Group click-through, page saves |
| 10 | Freshness system: `checked` dates per fact, a 180-day stale flag in the daily check, official-first sourcing | Facts drift (fares rose in Aug 2026) | All | `live.sh` | 1 day | Fast | Stale-fact count |

## 8. Notes for other roles
- Aphrodite: she inherits the thin `guide.json` places. Questions like "When is Kykkos open?" or "What's at Kourion?" currently have nothing to draw on beyond a link.
- SEO: beach and village pages are the obvious organic wins once they have text. /stories is indexed while empty.
- Data: duplicate attractions (Thalassa x2; district archaeological museums x2 for Paphos and Limassol); raw register names; LCA to Ayia Napa distance; inland "closest to the sea".
- Analytics context [EVIDENCE]: Vercel Web Analytics for 24 Nov to 1 Dec shows guides 69 visitors and places 45, from about 170 site visitors in total. That's too little traffic to rank content by demand yet.

## 9. Resume point
Done: all 36 guides, all 8 destinations and 16 localities, all 71 place records (30 rendered), the hubs listed in the brief, and 40 fact checks.
Not done: individual eat-drink area/cuisine pages were sampled only through the area pages (two cuisine URLs I guessed returned 404); the 12 weather months were sampled (January, August, index); quiz content was not checked.
