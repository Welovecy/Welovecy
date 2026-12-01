import csv
C=["Practical usefulness","Visual quality and premium feel","Ease of navigation","Mobile experience","Information accuracy and depth","Discoverability","Connection to other relevant features","Personalisation potential","Organic search potential","Shareability","Reasons to return","Overall visitor experience"]
# Each row: page_type, urls, [12 scores], [12 triples "why|missing|raise"]
R=[]
def add(pt,urls,sc,notes):
    assert len(sc)==12 and len(notes)==12,pt
    for c,s,n in zip(C,sc,notes):
        w,m,r=(n.split("|")+["",""])[:3]
        R.append([pt,c,s,urls,w.strip(),m.strip(),r.strip()])

add("home","/ ; / with base set",[7,8,7,8,7,6,8,5,5,5,6,7],[
"Answer box, 4 chips, Where am I and Now tiles put real tools above the fold [OBSERVED]|Answer box is dead without the API; no 'today' plan for someone already here|Make the first screen change with context: base set = 'Your day from <hotel>'",
"Calm hero, Aphrodite face, good type; reads like an app [OBSERVED 390px]|Long scroll (6,135px) of stacked sections after the fold dilutes it|Cut 2-3 lower sections (quiz of the day, interests duplicate Explore)",
"Tab bar + chips are clear|13 sections; 'Where to?', 'Explore by interest', must-see and beaches rail overlap Explore|One clear path per intent: Ask, Here, Plan",
"Thumb-friendly, no overflow, no layout shift seen|Warning bar + hero push Where am I below fold on 844px|Fold Where am I into the hero card",
"Tiles are live and sourced (rota count, sunset, fuel average)|Fuel figure was 11 days old on 1 Dec (SEO log)|Show the date on every live tile",
"Everything reachable from here|Buses, petrol, guides, weather not obviously reachable on phone|Surface 'Getting around' as one tile",
"Links to almost every feature|Base-aware block shows, but the generic Olympic Lagoon demo still appears under it [OBSERVED]|Hide the demo when a base exists; show base's next bus, nearest beach, tonight's pharmacy",
"Base, saved, location all exist on device|Homepage barely uses them|A 'For you today' card driven by base + time + weather",
"Brand query collides with lovecyprus.com.cy (SEO log)|Home is not a search landing|Low priority; let deep pages rank",
"Good OG card|Nothing on home that people would share|Shareable daily item (question of the day result, 'Cyprus today' card)",
"Updates, Now tiles, events change daily|Not personal; no reason to come back if not in Cyprus|Morning 'Cyprus today' strip tied to base",
"Strong first impression; clear it's a guide that answers|Locally the core promise (Ask) fails silently into Facebook|Fallback to search/answers when Ask is down; personalise the fold"])

add("explore (+events, festivals, christmas-markets)","/explore ; /explore/events ; /explore/festivals ; /christmas-markets",[7,7,7,7,8,6,6,4,6,6,7,7],[
"Dated, sourced events with filters and calendar export [OBSERVED ICS valid]|No distance from base, no 'free/kids/indoor' filter|Filter by family/indoor and sort by distance from base",
"Feature slides look editorial|Event lists are long text stacks (16,632px on events)|Collapse into day groups with a map toggle",
"Tabs Places/Events/Festivals/Updates clear|/updates h1 says 'Explore Cyprus' (tab shell) [OBSERVED]|Give each tab its own h1",
"Works at 390px|Very long lists on phone|Day-group accordions",
"Every event has an official source; dates_tbc handled|Two event stores (events.json vs winter.json) disagree (journeys log)|One events store",
"Tab bar 'Explore' reaches it|Events not in /search|Index events in search",
"Add to calendar, directions, source link|No 'what else nearby', no bus to the event, no place page link|Event card: Direct buses + nearest food from the event pin",
"Could filter by area/base|Doesn't read base|Default area = base district",
"Events are timely search demand|No Event JSON-LD (SEO log)|Event schema + one page per event",
"Calendar and directions are shareable|No share per event|Share per event card with OG image",
"Changes weekly; natural FB weekend post|No 'remind me'/follow|Weekly 'This weekend' post from the same data",
"Good, trustworthy what's-on|Plans stop at the event itself|Connect event to the surrounding evening (eat, bus back)"])

add("updates (list + item)","/updates ; /updates/yellow-warning-thunderstorms-1-december",[8,7,7,8,8,6,6,4,6,8,7,7],[
"Status labels (confirmed/announced/warning) are rare and valuable [OBSERVED]|Only 4 items; thin coverage of strikes, closures, outages|Cover outages, closures, strikes from official feeds",
"Clean article, category tiles|List page is sparse|Lead image or map for warnings",
"Clear from home strip and warning bar|List h1 'Explore Cyprus'|Own h1",
"Good|-|-",
"Sourced with times, expiry handled|Only as fresh as the twice-daily job|Show 'checked at' time",
"Warning bar on every page is excellent discovery|List not in main nav|Fine as is",
"Updates appear on place pages (updatesFor)|Warnings don't change beaches/events advice|Let warnings flag affected beaches, trails, events",
"Could filter to base area|No area filter by base|Area default",
"NewsArticle + RSS|Short-lived URLs|Evergreen hubs (Troodos snow, Schengen) that updates feed",
"Share sheet with copy post for Facebook is purpose-built [OBSERVED]|-|-",
"Real reason to check back|No notifications|Opt-in web push for warnings in your area (later)",
"Trustworthy and useful|Small volume|More items, same discipline"])

add("destinations (index, area, locality)","/destinations ; /destinations/ayianapa ; /destinations/nicosia",[7,7,7,7,7,7,8,4,7,5,4,7],[
"Area hub pulls sights, beaches, eat, stay, airports, weather [OBSERVED 54 links]|No 'who this area suits' verdict at top; no compare|Top line: suits / not for, from knowledge 'areas'",
"Good on area pages|Index is 124 words, no h2; 'Chapter in progress' on 4 of 8 areas [OBSERVED]|Remove 'Chapter in progress' labels or finish chapters",
"Logical sections|Index is a flat card list|-",
"Fine at 390|Long (9,997px)|Jump links",
"Facts from registers|Editorial depth uneven between areas|Finish Limassol, Nicosia, Troodos, Polis",
"Second most visited route (95 visitors)|-|-",
"Best-connected page type|No events or updates for the area on the page|Add 'This week in <area>'",
"Area could be default for returning visitor|Not personalised|Remember last area",
"Strong intent (Ayia Napa guide)|Competes with big publishers|Comparison pages (Protaras vs Ayia Napa) from same data",
"Low|Nothing compact to share|Area 'in one card' summary",
"Low once read|Static|Seasonal section",
"Solid hub|Uneven, unfinished labels visible|Finish chapters, add compare"])

add("places (place page, around page)","/places/cape-greco ; /places/nissi ; /places/cape-greco/around",[8,8,8,8,7,6,9,7,7,6,5,8],[
"Why go + getting there + direct buses + walks + around: best page on the site [OBSERVED]|No 'last bus back', no best time of day, no sea/wind for beaches|Last bus back + 'best time today' line",
"Editorial, calm, good hierarchy|Photos blank locally (expected)|Own photography",
"Breadcrumb, Around, Ask chips|Around page duplicates much of the place page|Merge around into place tabs",
"Good, no overflow|-|-",
"Sourced practical lines|Some contradictions (guide vs place on Aphrodite's Rock buses, journeys log)|One source per fact",
"Reached via rails and must-see|Only 71 places|Grow places from attractions",
"Direct buses, base distance, Ask, around, related [OBSERVED]|Events nearby, updates not always|Nearby events strip",
"Base distance + taxi range already personal [OBSERVED]|-|Suits-you badges (kids, no car) from facilities",
"Good landing pages|Thin vs Tripadvisor on reviews|Unique angle: getting there without a car",
"Share present|OG is a map/photo card only|Share 'how to get here from <hotel>' card",
"Low|-|Saved + day plan",
"The model page type for the site|Missing last bus back|Add it"])

add("must-see","/must-see",[7,7,7,7,7,7,7,4,7,5,3,7],[
"Unpaid area-by-area picks|No time needed, no 'if you only have a day'|Add time needed and best season",
"Good list design|147 links is a wall|Collapse per area",
"Area headings help|No jump nav|Area pills",
"OK|Long|-",
"Picks are sensible|Little reasoning per pick|One line of why per pick",
"In menu and home|-|-",
"Links to places|No 'from your base' distance|Sort by base",
"Could sort by base|Doesn't|Sort by base",
"'Must see Cyprus' is real demand|Generic competition|-",
"A list people might send|No share|Share",
"Read once|-|-",
"Useful shortlist|Doesn't adapt|Base-aware"])

add("beaches index","/beaches ; /beaches with base",[9,8,8,8,8,7,8,8,7,6,6,8],[
"Filters people actually need (lifeguards, kids, sunbeds, wheelchair), sorted from your hotel, wind now [OBSERVED]|No 'calm water today' (wind vs which way a beach faces); no crowd/sunbed price info|Sheltered-today ranking from wind + coast orientation",
"Map + list feels like an app|-|-",
"Area pills + Near me clear|-|-",
"Good|Map plus long list on phone|-",
"EU water quality profiles and facilities|Facility data not always current|Show checked date per beach",
"Menu + home|-|-",
"Hotels near, places, buses|Events/updates for beaches (jellyfish, red flags) absent|Hook warnings to beaches",
"Base sort already live [OBSERVED]|Filters not saved|Remember filters",
"'Beaches in Cyprus' high demand|Filter states have no URLs (growth log)|Shareable filter URLs",
"Could share a filtered list|Can't|URL state",
"Daily wind makes it a daily tool|Wind isn't translated into advice|'Calm today' line",
"One of the strongest pages|Wind not used|Calm-water ranking"])

add("beach listing (/listing/bea-*)","/listing/bea-00966 ; /listing/bea-01015",[7,6,7,8,8,5,8,6,6,5,4,7],[
"Facilities, Blue Flag, water profile, direct buses|No photo, no orientation/wind, no sunbed info|Calm/wind line + best time",
"Map hero when no photo|Plainer than /places beach pages|Reuse place layout",
"Fine|-|-",
"Good|-|-",
"Official sources (beaches.about-cyprus, EU profile)|-|Show bathing water class badge (benchmarks)",
"Via beaches list|Duplicate with /places/nissi style pages (two page kinds for beaches)|Canonical one beach page",
"Buses, around, Ask|-|-",
"Base distance|-|-",
"Name searches|Thin vs places|-",
"Low|-|-",
"Low|-|-",
"Useful reference|Two beach page kinds confuse|Unify"])

add("hotel listing (/listing/cy-* hotels)","/listing/cy-02787 ; /listing/cy-01276",[7,6,8,8,7,6,8,8,6,5,6,7],[
"Register facts + 'I'm staying here' unlock the whole site [OBSERVED]|No photo, no price, no booking, no reviews|Lead with 'what's around' answers: nearest beach, supermarket, bus",
"Map hero with dot; clean buttons|Looks bare without photos|Hotel-provided photos (permission)",
"Directions/Around/Call/Save/Share row clear|-|-",
"Good|-|-",
"Official register (stars, rooms)|1 business of 3,842 has hours (SEO log)|-",
"From stay, hotels-near, search|-|-",
"In this hotel + around + base [OBSERVED]|-|-",
"Base is the site's core personalisation|Only one base, no dates|Trip dates to tailor events/weather",
"Hotel name searches are real|Booking sites dominate|Angle: 'around <hotel>' answers",
"Low|-|Share 'my hotel's surroundings' card",
"Return after setting base|-|-",
"Quietly powerful|Feature unexplained|Explain base benefit in one line"])

add("restaurant/bar listing","/listing/cy-00002 ; /listing/cy-02814",[4,5,7,8,4,4,7,5,5,3,2,4],[
"Name, type, address, phone, around|No hours, menu, price level, photo, reviews: can't decide from it|Hours from OSM/owner; 'claim this listing'",
"Bare|No visuals|Venue photos via permission",
"Fine|-|-",
"OK|-|-",
"Licensed status is true but thin (196-208 words)|No quality signal|Community votes from FB group",
"517 restaurants unreachable by plain links (SEO log)|-|-",
"Around + Ask chips|-|-",
"Base distance|-|-",
"3,000 thin pages risk|-|Noindex thinnest (SEO)",
"Nothing to share|-|-",
"None|-|-",
"A directory entry|Can't help choose|Community signal + hours"])

add("pharmacy/supermarket listing","/listing/pha-00008 ; /listing/sup-00845",[5,4,6,8,6,3,4,4,2,2,2,4],[
"Phone and directions work; links to duty rota|Pharmacy headline is pharmacist's Greek name [OBSERVED]; no hours|Title 'Pharmacy in Achna' with name below; regular hours",
"Very bare (42-53 words)|-|-",
"Only 2-3 links|Dead end|Link to around and nearest alternatives",
"Fine|-|-",
"Official register|-|-",
"noindex by design|-|-",
"Weak|No 'other pharmacies nearby'|Add nearest 3",
"Low|-|-",
"noindex (right call)|-|-",
"-|-|-",
"-|-|-",
"Functional, unfriendly to tourists|Greek names|English label first"])

add("listing around page","/listing/cy-01276/around ; /places/cape-greco/around",[8,7,7,7,7,5,8,8,3,5,6,7],[
"Tabs for every need, distance radar, buses from here [OBSERVED]|No hours, so 'open now' impossible|Open-now where hours exist",
"Radar is distinctive|Many tabs|-",
"Tabs clear|Duplicates listing sections|-",
"Tabs scroll fine|-|-",
"Walk/drive estimates labelled|Missing venues (MapNote admits it)|-",
"Via Around button and tab|noindex|Fine",
"Base, buses, everything|-|-",
"This is personalisation|-|-",
"noindex by design|-|-",
"Could share 'around my villa'|-|Share card",
"Used repeatedly during a stay|-|-",
"Core in-trip utility|-|Open now"])

add("stay (index, area)","/stay ; /stay/ayianapa",[6,6,6,7,7,6,6,5,7,3,2,6],[
"Every licensed property, by beach, closest to sea|No price, availability, booking, star filter visible|Filters: stars, apartments vs hotels, family",
"Island map nice|Area pages are long text lists (2,083 words)|Card thumbnails or map",
"Choose by beach is clever|'Not mapped yet' section exposes gaps|-",
"OK|Long|-",
"Official tourism register|-|-",
"Menu|-|-",
"Links hotels, beaches|No 'where to stay' verdict (areas knowledge)|Lead with which area suits which trip",
"Could filter by trip type|-|Trip type picker",
"'Where to stay in X' demand|-|-",
"Low|-|-",
"Low|-|-",
"Complete but not decisive|-|Verdict first"])

add("hotels-near (beach)","/hotels-near/agia-thekla-beach",[6,6,7,7,7,5,7,4,7,3,2,6],[
"Answers 'hotels near X beach' directly|No prices or booking|Booking hand-off (affiliate) clearly labelled",
"Plain list|-|-",
"Clear|-|-",
"OK|-|-",
"Distances estimated and labelled|-|-",
"Google-led|-|-",
"Airport line, nearby beaches|-|-",
"-|-|-",
"Good long-tail intent|Thin vs OTAs|-",
"-|-|-",
"-|-|-",
"Useful niche page|-|-"])

add("eat-drink (area, area/cuisine)","/eat-drink/ayianapa ; /eat-drink/ayianapa/tavernas ; /eat-drink/paphos",[5,6,7,7,5,6,6,7,7,3,3,5],[
"Lists by cuisine, sub-area, sorted from base [OBSERVED]|No way to tell good from bad; no hours; 'licensed' isn't a reason to go|Community picks (FB group votes) or editor's few per area",
"Clean chips|Long text lists|-",
"Area/cuisine chips good|-|-",
"OK|-|-",
"Register is accurate on existence only|Cuisine tagging imperfect|-",
"121 views on area/cuisine pages: real interest|-|-",
"Base sort, Where I am|-|-",
"Sort from base live|-|-",
"'<cuisine> in <area>' demand|Copy grammar issues (SEO log)|-",
"Low|-|-",
"Low|-|-",
"A directory where people want a recommendation|-|Curated layer"])

add("essentials","/essentials ; /essentials/ayianapa ; /essentials/ayianapa/fuel",[7,5,6,7,8,4,6,6,5,2,4,6],[
"Pharmacies, clinics, supermarkets, fuel, car hire by area|Area page h1 'Pharmacies in Ayia Napa' though it's the essentials hub; no open now|Kind tabs",
"Plain|-|-",
"Only in phone menu|-|-",
"OK|-|-",
"Official registers + OSM|-|-",
"48 kind pages missing from sitemap (SEO log)|-|-",
"PartnerSlot on car hire|-|-",
"Base distance|-|-",
"Weak|-|-",
"-|-|-",
"In-trip need|-|-",
"Useful utility|-|-"])

add("buses (index, stop page)","/buses ; /buses/stop/bus-6-3916",[9,7,6,8,8,4,8,8,4,5,8,8],[
"Near me with direction and next 3 times per stop is genuinely better than most [OBSERVED]|No last bus back; no fare/payment info on page (cash, Motion card)|Last bus back + 'how to pay' line",
"Clear rows|Route lists are a wall|-",
"Near me first is right|/buses has 1 internal link; stops named 'Ag. Napa Church' are in Limassol (confusing) [OBSERVED]|Show town on every stop name",
"Good|-|-",
"Official GTFS + live|Pame app (Sept 2026) now offers real-time and journey planning (Cyprus Mail)|Differentiate: tourist-language directions, from your hotel",
"Only in phone menu, not top nav|-|Promote in tab or home",
"Home Where am I, place Direct buses, Ask|-|-",
"Pick my hotel works|-|-",
"Stop pages noindex; no route pages|Route pages (SEO)|Route pages",
"Low|-|-",
"Used daily by bus users|-|-",
"Strong|Hidden|Promote"])

add("petrol","/petrol",[7,8,7,8,8,5,6,6,6,6,5,7],[
"Spread between cheapest and dearest on your litres is a clever framing [OBSERVED]|No station prices (CAPTCHA, by policy)|Link remains; nearest cheap brand pattern",
"Well designed|-|-",
"Clear|-|-",
"Good|-|-",
"Official observatory|Figure 11 days old on 1 Dec (SEO log)|Freshness alarm",
"Home tile|-|-",
"Stations by drive time|-|-",
"Where I am|-|-",
"'Petrol prices Cyprus' is resident demand|-|-",
"Share exists|-|Weekly share card",
"Weekly for residents|-|-",
"Good resident tool|-|-"])

add("pharmacies-on-duty","/pharmacies-on-duty ; /pharmacies-on-duty/famagusta",[9,7,8,8,8,6,7,7,7,6,7,8],[
"Official rota, tonight, sort by distance, 112 advice [OBSERVED]|Not available offline unless visited|Precache visitor's district",
"Clean|-|-",
"Clear|-|-",
"Good|-|-",
"Official|Summer rota needed by April 2027 (CLAUDE.md)|-",
"Home chip and tile|-|-",
"Where am I links here|-|-",
"Sort by me works|-|-",
"High-intent local search|Greek-language demand unserved (SEO)|Greek titles",
"Residents share in FB|-|-",
"Residents need it monthly|-|-",
"Excellent|Offline|-"])

add("weather (index, month)","/weather ; /weather/january",[6,6,7,7,7,5,5,4,7,3,4,6],[
"Month by area with sea temp answers 'can I swim'|No decision ('good beach day?', 'which side is calmer')|Turn it into decisions",
"OK|Mostly lists of numbers|Lead with one decision per month",
"Month picker clear|Not in phone menu|-",
"OK|-|-",
"Climate data with sources|-|-",
"Low|-|-",
"Weak link to beaches/indoor|-|Rain → indoor ideas; wind → calm beaches",
"Not base-aware [OBSERVED]|-|Default to base area",
"'Cyprus in January' demand|-|-",
"-|-|-",
"-|-|-",
"Informational|Not actionable|-"])

add("know-before-you-go","/know-before-you-go",[8,6,6,7,8,5,4,3,7,5,3,7],[
"68 sourced facts answering real pre-trip worries|No jellyfish, heat-safety specifics, car hire deposits, Sunday/holiday shop closures beyond basics|Fill the gaps in section 'Real visitor questions'",
"Long text (1,709 words)|-|Accordion",
"8 sections|Only 7 internal links|Link each fact to its tool page",
"Long scroll|-|-",
"Strong sourcing|-|-",
"Not in nav|-|-",
"Weak|-|-",
"-|-|-",
"Good FAQ intent|-|FAQ schema",
"Shareable per fact|No deep links|Anchors",
"-|-|-",
"Valuable reference|-|-"])

add("practical","/practical",[7,5,5,7,8,4,3,2,5,3,2,5],[
"Emergency numbers + taxi tariff|2 internal links|Link to duty pharmacies, clinics, know",
"Plain tables|-|-",
"Dead end|-|-",
"OK|-|-",
"Official|-|-",
"Phone menu only|-|-",
"Weak|-|-",
"-|-|-",
"Some|-|-",
"-|-|-",
"-|-|-",
"Basic|-|-"])

add("living-in-cyprus","/living-in-cyprus",[6,5,6,7,7,4,3,3,6,4,4,5],[
"Residence, GESY, licence, bills, schools|No step-by-step, no office finder, no waiting-time reality (expat.com threads)|Checklists with office locations",
"Plain|-|-",
"3 links|-|-",
"OK|-|-",
"Sourced|-|-",
"Low|-|-",
"Weak|-|-",
"-|-|-",
"Expat demand is high|-|-",
"-|-|-",
"Residents would return if useful|-|-",
"A start|-|-"])

add("cyprus-history","/cyprus-history",[5,6,6,7,7,4,3,2,6,5,2,5],[
"Quick context|Periods don't link to sites to visit|Link each period to places",
"OK|-|-",
"-|-|-",
"-|-|-",
"Sourced|-|-",
"-|-|-",
"Weak|-|-",
"-|-|-",
"-|-|-",
"-|-|-",
"-|-|-",
"Pleasant|-|-"])

add("guides (index, guide)","/guides ; /guides/best-beaches-in-ayia-napa",[8,7,7,8,8,6,6,3,8,7,4,7],[
"Practical, specific answers (airports, buses, winter) [OBSERVED]|Some contradict place pages (journeys log)|Single fact source",
"Readable|-|-",
"Read next|Guides not in main nav or /search|Index in search",
"Good|-|-",
"Strong sourcing (content: 31/40 facts verified)|-|-",
"3rd most visited route|-|-",
"PartnerSlot after advice|Few links into tools|Embed live widgets (next bus, duty)",
"-|-|-",
"Best organic asset|-|-",
"Share present|-|-",
"-|-|-",
"Good|-|-"])

add("distances (index, route)","/distances ; /distances/larnaca-airport-to-ayia-napa",[4,5,6,7,6,4,4,3,6,3,2,4],[
"Route page is 94 words: km and minutes only|No bus, taxi range, shuttle inline|Merge into airport transfer hubs (SEO)",
"Bare|-|-",
"-|-|-",
"-|-|-",
"OSM based|-|-",
"-|-|-",
"Links to guide only|-|-",
"-|-|-",
"Demand exists but page is thin|-|-",
"-|-|-",
"-|-|-",
"Thin|-|Merge"])

add("things (index, category)","/things ; /things/family",[5,6,6,7,6,5,5,4,5,4,3,5],[
"Interest hubs|Index 78 words; family page 9 cards|Add age, indoor, season tags",
"Cards fine|-|-",
"-|Duplicates Explore and home interests|Merge with Explore",
"-|-|-",
"-|-|-",
"Home interests|-|-",
"-|-|-",
"-|-|-",
"-|-|-",
"-|-|-",
"-|-|-",
"Duplicative|-|-"])

add("unesco","/unesco",[6,6,6,7,8,4,5,2,6,4,2,6],["Clear|-|-","OK|-|-","-|-|-","-|-|-","Sourced|-|-","Low|-|-","Links to places|-|-","-|-|-","-|-|-","-|-|-","-|-|-","Fine niche page|-|-"])
add("wine","/wine",[6,6,6,7,7,4,5,3,6,5,3,6],["7 routes|No tasting booking/hours|-","OK|-|-","-|-|-","-|-|-","Official routes|-|-","Low|-|-","-|-|-","-|-|-","-|-|-","-|-|-","-|-|-","Fine|-|-"])
add("winter","/winter",[8,7,7,7,8,6,8,5,7,6,7,8],[
"Best seasonal hub: coming up, rain, snow, closures [OBSERVED]|Two event stores|One store",
"Good|-|-","Clear|-|-","OK|-|-","Sourced|-|-","Home strip|-|-",
"72 links, Ask chips|-|-","Area chips|-|-","Winter demand|-|-","-|-|-","Weekly|-|-","Strong|-|-"])
add("quiz","/quiz",[3,7,7,8,7,4,3,2,4,6,4,6],[
"Fun, not useful|-|-","Nice|-|-","-|-|-","Good|-|-","Correct facts|-|-","Home|-|-",
"Answers don't link to the place|-|Link each answer to its page","-|-|-","-|-|-",
"No score share|-|Share result card","Fresh set each play|-|-","Pleasant|-|-"])
add("search","/search",[5,7,6,8,5,8,5,5,1,2,5,5],[
"Names work (nissi, meze)|'larnaca airport' gives car hire desks; 'bus' tops with a veg shop; 'kids rain' = Nothing found [OBSERVED]|Index guides, pages, events; intent fallback to Aphrodite",
"Clean|-|-","Tab|-|-","Good|-|-","Ranking weak|-|-","Tab bar|-|-",
"No hand-off to Ask on no result|-|Hand-off","Recent searches|-|-","n/a|-|-","-|-|-","Used 98 times/week|-|-","Half-good|-|Fix ranking + scope"])
add("saved","/saved",[6,6,7,8,7,6,6,7,1,2,6,6],[
"List + base + 'Plan a day' into Aphrodite [OBSERVED]|No share, no map, device-only (FB in-app browser strands lists: growth log)|Share list as link (URL-encoded ids)",
"OK|-|-","Tab badge|-|-","Good|-|-","-|-|-","Tab|-|-","Plan a day|-|-","Core|-|-","noindex|-|-","Can't share|-|Share link","-|-|-","Promising|-|-"])
add("experiences","/experiences/* (none exist)",[0,0,0,0,0,0,0,0,0,0,0,0],["Empty template|Nothing published|Decide: build or delete"]*12)
add("partners page","/partners/cy-cruises ; /partners/go-airport-transfers",[6,6,4,7,7,2,2,3,1,3,2,5],[
"Offer cards with what's included|0-1 internal links: dead end|Back to the guide/beach that sent them",
"Template good|-|-","Dead end [OBSERVED]|-|-","OK|-|-","Public facts only|-|-","noindex/unlisted by design|-|-","No links|-|-","-|-|-","noindex|-|-","-|-|-","-|-|-","Acceptable|-|-"])
add("about/list-your-business","/about ; /list-your-business",[4,5,5,7,7,3,2,1,3,2,1,4],[
"97 words; doesn't show the 300k community, the registers or checking method|-|Trust page with numbers and method",
"Plain|-|-","1 link|-|-","-|-|-","-|-|-","Footer|-|-","-|-|-","-|-|-","-|-|-","-|-|-","-|-|-","Undersells the brand|-|-"])
add("Aphrodite (sheet + answers)","sheet on / ; /places/cape-greco (answers untestable locally; see aphrodite role)",[8,8,7,8,6,8,8,8,2,4,6,7],[
"14 tools over real data; buses, duty, transfers [code read]|No sea/wind, hours, 'open now', last bus back|Add tools for these",
"Glass sheet, face, cards|-|-","Orb on every page, home box|-|-","Good|-|-",
"Aphrodite role scored 6/10 on accuracy (resolver, drive times)|-|Fix resolver and page context",
"Everywhere|-|-","Page context for some page types only (data log)|-|Context for all pages",
"Base, here, page|-|-","n/a|-|-","Answers not shareable|-|Share an answer as a page",
"Analytics mostly test traffic; real use ~10-15 people/week|-|Measure real use separately",
"The differentiator, not yet proven with real users|-|-"])

with open('/home/claude/research/findings/scores-product.csv','w',newline='') as f:
    w=csv.writer(f); w.writerow(["page_type","criterion","score","example_urls","why","missing","what_would_raise_it"]); w.writerows(R)
print(len(R))
import collections
avg=collections.OrderedDict()
for r in R: avg.setdefault(r[0],[]).append(r[2])
for k,v in avg.items(): print(f"{k}: {sum(v)/12:.1f} (overall {v[11]})")
