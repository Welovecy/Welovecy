# We Love Cyprus: full product audit (started 1 Dec 2026)

Brief from Dami: `/mnt/user-data/attachments/576dc14c-b0d7-53bd-a41f-b1146e9d9f2e/3788a7d6-attachment.txt` (read it in full before starting).

## Rules for every researcher (read twice)
- RESEARCH ONLY. Never push, commit, deploy, change Vercel settings, change scheduled tasks, write to artifacts/databases, or edit files in /home/claude/welovecy. Read the code; don't change it. Prototypes, scripts and screenshots go only in /home/claude/research/.
- The site is the Republic of Cyprus only. Owner: Dami Adufe. Repo docs: /home/claude/welovecy/CLAUDE.md (read it: it lists every feature and data file).
- Experience the site as a visitor. The live production code is built in /home/claude/welovecy/.next. Run your OWN server on your own port so you don't collide: `cd /home/claude/welovecy && (nohup npx next start -p <YOUR_PORT> > /tmp/ns-<YOUR_PORT>.log 2>&1 &)` then wait until `curl -s localhost:<YOUR_PORT>` answers. Never run `npm run build` (it rewrites .next while others are using it).
- Use Playwright (`require('playwright')` works from any dir; chromium.launch() needs no options). Phone = 390x844 (most visitors are on phones, 92%), desktop = 1440x900. Dismiss the cookie banner with `.consent .btn-ghost`.
- Known limits of the local copy: Wikimedia Commons photos don't load in this workspace (blank boxes are expected locally, they work live); Aphrodite (/api/ask) needs an API key that isn't here, so she can't be chatted with locally; live bus delays and weather API may fail. Don't report those as bugs. For the true live site you can GET pages with the Vercel tool mcp__Vercel__web_fetch_vercel_url (load with ToolSearch) on https://www.welovecy.com/<path>.
- Vercel team team_6EBigkmZQQ77cM4f6619xRvn, project prj_Y17eYzFLvNXRlzW8LJ29A4evbk17 (Web Analytics data since 24 Nov 2026: aggregate_pageviews, aggregate_events; read-only).
- Be critical, including of earlier work. Don't inflate. Don't recommend redesigning what already works. Label every finding: [OBSERVED] (you saw it happen, say where), [EVIDENCE] (supported by a source or data, give it), [OPINION] (judgement).
- External claims need source links you actually opened. Mark [VERIFIED] (you saw the feature/page) vs [INSPIRATION] (concept).
- Copy rules if you draft any wording: no em dashes, human tone, short headlines, price never the lead.
- Scores are out of 10 and must say why, what's missing, and what would realistically raise them.

## Shared log
Append one line to /home/claude/research/log.md when you start, when you finish a chunk, and for any finding another role should know ("for SEO: ..."). Read it before you start and now and then, so you don't duplicate.

## Output
Write your findings to /home/claude/research/findings/<role>.md. Screenshots to /home/claude/research/shots/<role>/. Keep the file structured with headings; your final reply to the lead should be a 10-line summary plus the file path.

## Inventory (from the sitemap, 4,522 URLs)
See /home/claude/research/sitemap_paths.txt. Page types and counts:
/ (home) · /explore, /explore/events, /explore/festivals · /christmas-markets · /updates (+4 items) · /destinations (+8, +16 localities) · /places (71) and /places/<slug>/around · /must-see · /beaches · /stay (+8 areas) · /around · /essentials (+area, +area/kind) · /practical · /know-before-you-go · /cyprus-history · /living-in-cyprus · /petrol · /buses (+ /buses/stop/<id>) · /unesco · /wine · /weather (+12 months) · /quiz · /guides (+36) · /distances (+38) · /hotels-near (+69) · /pharmacies-on-duty (+5 districts) · /eat-drink (+8 areas, +103 area/cuisine) · /things (+6) · /stories · /about · /privacy · /listing/<id> (4,106: hotels, restaurants, bars, pharmacies, supermarkets, beaches as POIs, sights) and /listing/<id>/around · /experiences/<slug> · /makers/<slug> · /partners/<id> (unlisted) · /saved · /search · /winter · /list-your-business · /credits · /offline.
APIs: /api/ask (Aphrodite: src/app/api/ask/route.ts, tools in src/lib/ask/tools.ts), /api/bus-live, /api/weather/[id], /api/ics/[id], /api/og.
Data: businesses 3,842 (official registers) · pois 1,131 (132 beaches) · attractions 125 · events 48 · knowledge facts 68 · photos 153 · petrol/car hire 548 · partners 4 · quiz 28 · guides 36 · Island Updates 4.
Home components: HomeHero, HomeAsk (Aphrodite), NowTiles, HereCard ("Where am I?"), QuickLinks, Updates strip, FeatureSlides on Explore.

## Ports
product 3201 · design 3202 · performance 3203 · data 3204 · content 3205 · seo 3206 · growth 3207 · aphrodite 3208 · journeys 3209 · benchmarks (no server needed)

## Shared scoring sheet (section 3 of the brief)
Score these page types (open at least 2 real examples of each, phone first). Write CSV rows to /home/claude/research/findings/scores-<role>.csv with header
`page_type,criterion,score,example_urls,why,missing,what_would_raise_it`
Page types: home · explore (+events, festivals, christmas-markets) · updates (list + item) · destinations (index, area, locality) · places (place page, around page) · must-see · beaches index · beach listing (/listing/bea-*) · hotel listing (/listing/cy-* hotels) · restaurant/bar listing · pharmacy/supermarket listing · listing around page · stay (index, area) · hotels-near (beach) · eat-drink (area, area/cuisine) · essentials · buses (index, stop page) · petrol · pharmacies-on-duty · weather (index, month) · know-before-you-go · practical · living-in-cyprus · cyprus-history · guides (index, guide) · distances (index, route) · things (index, category) · unesco · wine · winter · quiz · search · saved · experiences · partners page · about/list-your-business · Aphrodite (sheet + answers).
Criteria (use these exact words): Practical usefulness · Visual quality and premium feel · Ease of navigation · Mobile experience · Information accuracy and depth · Discoverability · Connection to other relevant features · Personalisation potential · Organic search potential · Shareability · Reasons to return · Overall visitor experience.
Who scores what: design = Visual quality, Mobile experience, Ease of navigation · content = Practical usefulness, Information accuracy and depth · seo = Organic search potential, Discoverability · growth = Shareability, Reasons to return · data = Connection to other relevant features, Personalisation potential · journeys = Overall visitor experience · product = all 12 criteria for every type, as an independent second opinion.

## Status (1 Dec 2026, end of session)
Audit complete. Final report: Claude Doc https://claude.ai/artifact/P7FxxYTYus8h31WwN3ZUy8 (fact-checked; factcheck.md lists what was corrected). Nothing changed on the live site. Next: Dami's decisions in section 14 of the report; "Now" phase starts with last bus back and the Aphrodite correctness pack.
