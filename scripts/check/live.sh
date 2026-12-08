#!/usr/bin/env bash
# Live check of welovecy.com from GitHub's servers: pages, noindex, sitemap, guide cards, and Aphrodite's partner answers.
set -u
B=https://www.welovecy.com
# Our own check token (GitHub secret WLC_CHECK) lets the firewall tell this run from a bot.
# It is added only to requests for our own site, never to the outside links this script also checks.
curl(){
  local mine=0 a
  for a in "$@"; do case "$a" in "$B"*|https://welovecy.com*) mine=1;; esac; done
  if [ "$mine" = 1 ] && [ -n "${WLC_CHECK:-}" ]; then command curl -H "x-wlc-check: $WLC_CHECK" "$@"; else command curl "$@"; fi
}
ok(){ echo "PASS  $1"; }; no(){ echo "FAIL  $1"; }
page(){ curl -sL --max-time 30 -A "Mozilla/5.0 welovecy-livecheck" "$B$1"; }
for p in /partners/go-airport-transfers /partners/coral-bay-taxi-transfers /partners/dukes-car-rental /partners/cy-cruises; do
  h=$(page $p)
  [[ "$h" == *"noindex"* ]] && ok "$p is noindex" || no "$p is not noindex"
  [[ "$h" == *"Advertising partner"* ]] && ok "$p shows the partner label" || no "$p has no label"
done
[[ "$(page /partners/go-airport-transfers)" == *"99 388544"* ]] && ok "Go page has its phone" || no "Go page phone missing"
[[ "$(page /partners/coral-bay-taxi-transfers)" == *"99 603837"* ]] && ok "Coral Bay page has its phone" || no "Coral Bay phone missing"
s=$(page /sitemap.xml); [[ "$s" != *"/partners/"* ]] && ok "partners not in sitemap" || no "partners in sitemap"
g=$(page /guides/larnaca-airport-to-ayia-napa-and-protaras); [[ "$g" == *"Go Airport Transfers"* ]] && ok "Larnaca guide has the Go card" || no "Larnaca guide card missing"
g=$(page /guides/paphos-airport-to-paphos-and-coral-bay); [[ "$g" == *"Coral Bay Taxis"* ]] && ok "Paphos guide has the Coral Bay card" || no "Paphos guide card missing"
g=$(page /guides/larnaca-and-paphos-airport-to-limassol); [[ "$g" != *"Advertising partner"* ]] && ok "Limassol guide has no partner card" || no "Limassol guide shows a partner"
for p in /places/waterworld /listing/att-trail-trooditissa-foini /stay/ayianapa /know-before-you-go /cyprus-history /living-in-cyprus /aphrodite-96.webp /petrol /essentials/paphos/carhire /essentials/larnaca/carhire; do c=$(curl -s -o /dev/null -w "%{http_code}" -L "$B$p"); [ "$c" = 200 ] && ok "$p loads" || no "$p returned $c"; done

ASKED=0
ask(){ # question, expected partner or NONE
  # the daily run (DAILY=1) asks Aphrodite only the first 3 questions, to keep the cost tiny
  if [ "${DAILY:-}" = 1 ] && [ $ASKED -ge 3 ]; then return; fi
  ASKED=$((ASKED+1)); if [ $ASKED -gt 14 ]; then echo "      (waiting 10 minutes: Aphrodite allows 15 questions per 10 minutes per visitor)"; sleep 610; ASKED=1; fi
  r=$(curl -s --max-time 40 -X POST "$B/api/ask" -H "content-type: application/json" -H "x-wlc-test: 1" -A "welovecy-livecheck" -d "{\"messages\":[{\"role\":\"user\",\"text\":\"$1\"}],\"page\":\"/\"}")
  ans=$(echo "$r" | jq -r '.answer' | tr '\n' ' ')
  cards=$(echo "$r" | jq -r '[.cards[]?.n] | join(", ")')
  case "$2" in
    NONE) if [[ "$ans" != *"Go Airport"* && "$ans" != *"Coral Bay Taxis"* ]]; then ok "no partner: $1"; else no "partner named wrongly: $1"; fi ;;
    *) if [[ "$ans" == *"$2"* ]]; then ok "$2 for: $1"; else no "$2 missing for: $1"; fi ;;
  esac
  echo "      answer: $ans"; echo "      cards: $cards"
  for l in $(echo "$r" | jq -r '.answer' | grep -oE 'https://(www\.)?welovecy\.com[^) ]*' | sed 's/[#?].*//' | sort -u); do
    c=$(curl -s -o /dev/null -w "%{http_code}" -L --max-time 20 "$l"); [ "$c" = 200 ] || { sleep 5; c=$(curl -s -o /dev/null -w "%{http_code}" -L --max-time 20 "$l"); }; [ "$c" = 200 ] && ok "link works: $l" || no "broken link ($c): $l"
  done; echo
  sleep 4
}
ask "Can you recommend an airport transfer from Larnaca to Protaras?" "Go Airport Transfers"
ask "We are staying in a villa in Peyia. How can we get there from Paphos Airport?" "Coral Bay Taxis"
ask "Can I book a taxi from my villa in Coral Bay to a local restaurant tonight?" "Coral Bay Taxis"
ask "Can you recommend a transfer from Larnaca Airport to Limassol?" NONE
ask "I need a taxi in Ayia Napa to go to a club" NONE
ask "We land at Paphos airport tomorrow, how do we get to our hotel?" NONE
ask "What is the cheapest way from Larnaca airport to Ayia Napa?" "bus"
ask "Is the waterpark in Ayia Napa open?" "season"

echo "--- airport answers and sitemap"
n=$(curl -s $B/sitemap.xml | grep -o '<loc>' | wc -l); [ "$n" -gt 1300 ] && ok "sitemap has $n pages" || no "sitemap has only $n pages"
s=$(curl -s $B/sitemap.xml); [[ "$s" == *"/listing/att-trail-artemis"* ]] && ok "trail pages in sitemap" || no "trail pages missing from sitemap"
[[ "$s" != *"/partners/"* && "$s" != *"/buses/stop/"* ]] && ok "partners and bus stops still out of sitemap" || no "partner or bus stop pages in sitemap"
ask "How much is a taxi from Larnaca airport to Ayia Napa?" "65"
ask "Cheapest way from Larnaca airport to Paralimni?" "Intercity"

echo "--- long answers"
ask "Plan my weekend" "weekend"
ask "Troodos" "Troodos"

echo "--- know before you go"
ask "Do I need a visa to visit from the UK?" "90"
ask "Can I fly my drone in Cyprus?" "120"
ask "Can we visit the north while we are there?" "Republic"
ask "What is the drinking age?" "18"

echo "--- batch 2"
ask "It is raining in Ayia Napa, anything indoors?" "Thalassa"
ask "Which villages should we visit from Limassol?" "Omodos"
ask "Where should we stay for nightlife?" "Ayia Napa"
ask "Tell me about Richard the Lionheart in Cyprus" "1191"

echo "--- living in Cyprus"
ask "How do I get a yellow slip as an EU citizen?" "MEU1"
ask "Can I swap my UK driving licence?" "6 months"

echo "--- petrol and car hire"
ask "Where is the nearest petrol station to Nissi Beach?" "min"
ask "Where can I hire a car in Paphos?" NONE
ask "I want to hire a car at Larnaca airport" "Dukes Car Rental"
ask "What boat trips are there in Ayia Napa?" "CY Cruises"
ask "Is there a pirate ship cruise for kids near Protaras?" "Black Pearl"
ask "We are in Ayia Napa, any sunset boat party for adults?" "CY Cruises"
# App pages (28 Nov)
page /search | grep -q "Find nearby" && ok "search shows Find nearby" || no "search missing Find nearby"
page /stay | grep -q 'class="imap' && ok "stay has the island map" || no "stay missing map"
page /around | grep -q "Or start from a town" && ok "around has town cards" || no "around missing town cards"
page /must-see | grep -q "Show all" && ok "must-see folds long lists" || no "must-see not folded"
page /must-see | grep -q "BreadcrumbList" && ok "must-see keeps breadcrumb data" || no "must-see lost breadcrumb data"
c=$(curl -s -o /dev/null -w "%{http_code} %{redirect_url}" "$B/index"); case "$c" in 30[18]*) ok "/index sends people to the homepage";; *) no "/index returned $c";; esac
n=$(page /buses | grep -o 'class="busroute"' | wc -l); [ "$n" -ge 250 ] && ok "buses page has all $n routes" || no "buses page shows only $n routes"
# The banner is drawn in the browser, so look for its style in the site's stylesheet
css=$(page / | grep -o '/_next/static/css/[^"]*\.css' | head -1); curl -s "$B$css" | grep -q "consentin" && ok "slim cookie banner is live" || no "slim cookie banner style missing"
page /places/nissi | grep -q 'class="ask-about"' && ok "beach page has the Ask Aphrodite card" || no "beach page missing the Ask Aphrodite card"
ask "Is Coral Bay Beach good for kids?" "Coral Bay"
ask "How do I get to Nissi Beach without a car?" "bus"
ask "How do I get from the airport to Vassos Nissi Plage?" "Larnaca"
page /places/tombs-kings | grep -q "16 Sep to 15 Apr daily 08:30" && ok "research hours show on Tombs of the Kings" || no "research hours missing on Tombs of the Kings"
c=$(curl -s -o /dev/null -w "%{http_code}" -L "$B/listing/att-cosmoport"); [ "$c" = 200 ] && ok "indoor places are live" || no "indoor place page returned $c"
page /winter | grep -q "Christmas villages and markets" && ok "winter page is live" || no "winter page missing"
curl -s "$B/data/bus/bus-4-8017.json" | grep -q "\"d0\"" && ok "bus timetable files are live" || no "bus timetable file missing"
page /buses/stop/bus-4-8017 | grep -q "Next buses" && ok "next buses on stop page" || no "next buses missing on stop page"
page / | grep -q "wstrip" && ok "homepage winter card is live" || no "homepage winter card missing"
page /petrol | grep -q "Same litre, different price" && ok "fuel prices are live" || no "fuel prices missing"
c=$(curl -s "$B/api/bus-live" | head -c 12); echo "$c" | grep -q "\"t\":[1-9]" && ok "live bus feed answering" || ask_note=1
ok_page(){ page /know-before-you-go | grep -q "Lara and Toxeftra" && ok "know page has facts" || no "know page missing facts"; }; ok_page
page /beaches | grep -q "Find your beach" && ok "new beaches page is live" || no "beaches page not updated"
page /places/makronissos | grep -q "03_Cyprus_beach_-_Makronissos_Beach" && ok "Makronissos Beach shows the shoreline photo" || no "Makronissos photo not updated"
page /listing/bea-01071 | grep -q "Vrysoudia_II" && no "Vrysoudia A still shows the II photo" || ok "Vrysoudia A photo removed"
page /listing/bea-01072 | grep -q "Vrysoudia_II" && ok "Vrysoudia B shows its photo" || no "Vrysoudia B photo missing"
page /listing/att-zenobia | grep -q "Zenobia_Wreck_Cyprus" && ok "sight listings show photos" || no "sight listing photo missing"
{ page /petrol | grep -q "photograph the whole island ourselves" || { sleep 5; page /petrol | grep -q "photograph the whole island ourselves"; }; } && ok "footer photo line" || no "footer photo line missing"
page /listing/bea-00986 | grep -q "About this information" && ok "detail page: sources folded at the end" || no "detail page: new layout missing"
page /listing/bea-00986 | grep -q "Unconfirmed:" && no "detail page still shows Unconfirmed" || ok "detail page: no Unconfirmed labels"
page /listing/bea-00966 | grep -q "dh-mapsvg" && ok "no-photo page opens on the map hero" || no "map hero missing"
page /places/nissi | grep -q "actbar" && ok "place page: action row" || no "place page: action row missing"
page / | grep -q "Where to?" && ok "homepage: new rails" || no "homepage: rails missing"
page /listing/bea-00986 | grep -q "api/og?p=%2Flisting%2Fbea-00986" && ok "detail page points at its share image" || no "share image meta missing"
for q in "%2F" "%2Flisting%2Fbea-00986" "%2Fpartners%2Fcy-cruises" "%2Flisting%2Fcy-00011"; do t=$(curl -s -o /tmp/og.png -w "%{http_code} %{content_type} %{size_download}" "$B/api/og?p=$q&v=2"); case "$t" in "200 image/jpeg "*) ok "share image $q ($t)";; *) no "share image $q: $t";; esac; done
page /destinations/ayianapa | grep -q "Featured spot" && no "destination still shows empty featured block" || ok "destination: no empty featured block"
page /essentials | grep -q "duty pharmacies" && ok "essentials links to tonight's rota" || no "essentials missing duty link"
page /petrol | grep -q "Pharmacies on duty tonight" && no "footer still has duty link" || ok "footer has no duty link"

# --- daily health: live buses and timetable coverage
hr=$(TZ=Asia/Nicosia date +%H)
if [ "$hr" -ge 7 ] && [ "$hr" -le 21 ]; then
  t=$(curl -s --max-time 20 "$B/api/bus-live" | jq -r '.t // 0')
  [ "${t:-0}" -gt 0 ] && ok "live bus feed answering" || no "live bus feed quiet in the daytime"
fi
end=$(curl -s --max-time 20 "$B/data/bus/bus-4-8017.json" | jq -r '.d0 as $d | ([.svc[] | length] | max) as $n | ($d + "T00:00:00Z" | fromdate) + $n*86400 | strftime("%Y-%m-%d")')
soon=$(date -u -d "+14 days" +%Y-%m-%d)
[[ "$end" > "$soon" ]] && ok "bus timetable runs to $end" || no "bus timetable ends $end, new feed needed"
fd=$(page /petrol | sed 's/<!-- -->//g' | grep -o 'These figures are from [A-Za-z]* [0-9]* [A-Za-z]*' | head -1 | sed 's/These figures are from [A-Za-z]* //')
fw=$([ -n "$fd" ] && date -u -d "$fd $(date -u +%Y)" +%Y-%m-%d 2>/dev/null)
# a December run reading a late-December date from last year would look ahead; step back a year
[[ -n "$fw" && "$fw" > "$(date -u +%Y-%m-%d)" ]] && fw=$(date -u -d "$fd $(( $(date -u +%Y) - 1 ))" +%Y-%m-%d)
old=$(date -u -d "-16 days" +%Y-%m-%d)
if [ -z "$fw" ]; then no "fuel week not found on /petrol"; elif [[ "$fw" > "$old" ]]; then ok "fuel figures are from $fw"; else no "fuel figures from $fw are over 16 days old"; fi

# --- day planner: the page, and enough places near each main town for a day by car and by bus
page /today | grep -q "What shall we do today?" && ok "day planner page loads" || no "day planner page missing"
pl=$(curl -s --max-time 30 "$B/planner.json" | python3 -c '
import json, math, sys
try: P = json.load(sys.stdin)
except Exception: print("unreadable"); sys.exit()
T = {"Paphos": (34.7557, 32.4161), "Polis and Latchi": (35.0367, 32.4264), "Limassol": (34.6786, 33.0413), "Troodos": (34.9226, 32.8776), "Nicosia": (35.1725, 33.365), "Larnaca": (34.9167, 33.6292), "Ayia Napa": (34.9887, 33.9997), "Protaras": (35.0125, 34.0583)}
def km(a, b):
    x = math.radians(b[1] - a[1]) * math.cos(math.radians((a[0] + b[0]) / 2)); y = math.radians(b[0] - a[0]); return 6371 * math.hypot(x, y)
thin = [n for n, c in T.items() if len({p["g"] for p in P if p.get("ll") and km(c, p["ll"]) <= 30}) < 3 or sum(1 for p in P if p.get("ll") and km(c, p["ll"]) <= 30) < 8]
print("few places near " + ", ".join(thin) if thin else "fine" if len(P) >= 300 else "only %d places" % len(P))')
[ "$pl" = fine ] && ok "day planner has places for all eight towns" || no "day planner: $pl"
n=$(curl -s --max-time 30 "$B/bus-reach.json" | jq -r '.k | length' 2>/dev/null); [ "${n:-0}" -ge 400 ] && ok "bus day index has $n route stops" || no "bus day index has only ${n:-0} route stops"
n=$(curl -s --max-time 30 "$B/plan-towns.json" | jq -r 'length' 2>/dev/null); [ "${n:-0}" -ge 60 ] && ok "planner offers $n more towns" || no "planner offers only ${n:-0} more towns"
