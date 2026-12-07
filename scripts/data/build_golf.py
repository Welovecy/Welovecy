"""Build data/golf.json: Cyprus golf courses and driving ranges, merged into POIS in src/lib/data.ts.

Facts from Visit Cyprus's golf page (official) first, then each club's own page, read on 3 Dec 2026.
Academy and lesson details added on 7 Dec 2026 from the clubs' own pages (Minthis, Aphrodite Hills, Vikla).
Pins from OpenStreetMap (osm-lookup, 3 Dec 2026). No prices or green fees.

Run: python3 scripts/data/build_golf.py
"""
import json

VC = {"t": "Visit Cyprus: golf in Cyprus", "u": "https://www.visitcyprus.com/discover-cyprus/golf/"}
OSM = "Location: OpenStreetMap contributors"
def osm(oid): return {"t": OSM, "u": f"https://www.openstreetmap.org/{ {'n': 'node', 'w': 'way'}[oid[0]] }/{oid[1:]}"}
PINS = json.load(open("data/work/golf_pins.json"))

G = [
    {"i": "golf-aphrodite-hills", "n": "Aphrodite Hills Golf, PGA National Cyprus", "cat": "Golf course", "tw": "Kouklia", "osm": "n5454948951",
     "chips": ["18 holes", "Par 71", "6,299 m"],
     "desc": "An 18-hole championship course by Cabell B. Robinson, opened in 2002, on the resort between Paphos and Limassol.",
     "offers": [{"n": "Championship round", "line": "18 holes, par 71, 6,299 metres"}, {"n": "Practice range", "line": "A double-ended 350-metre range with four target greens and bunkers"},
                {"n": "PGA National Golf Academy", "line": "Lessons from resident professionals, with three academy holes"},
                {"n": "Academy programmes", "line": "Start Playing Golf for beginners, two and three-day performance programmes, a putting programme and a week pass. Ask the academy for the brochure"}],
     "web": "https://www.aphroditehills.com/golf/", "ph": "26828203",
     "srcs": [VC, {"t": "Aphrodite Hills: PGA National Golf Academy", "u": "https://www.aphroditehills.com/golf/academy/"},
              {"t": "Aphrodite Hills: PGA Golf Academy programmes", "u": "https://www.aphroditehills.com/golf/programmes-academy/"}]},
    {"i": "golf-secret-valley", "n": "Columbia Secret Valley Golf", "cat": "Golf course", "tw": "Kouklia", "osm": "w8103962",
     "chips": ["Par 71", "5,700 m", "Floodlit 3 holes"],
     "desc": "A valley course near Petra tou Romiou, rebuilt and reopened in 2013 with Tony Jacklin's signature.",
     "offers": [{"n": "A round", "line": "Par 71, 5,700 metres, designed by Hans-Georg Erhardt and Snorri Vilhjalmsson"}, {"n": "Evening golf", "line": "A floodlit three-hole loop"},
                {"n": "Practice", "line": "22 covered bays and putting, chipping and pitching greens"}, {"n": "Lessons", "line": "From a PGA professional"}],
     "web": "https://csvgolf.com/", "srcs": [VC]},
    {"i": "golf-elea", "n": "Eléa Golf Club", "cat": "Golf course", "tw": "Geroskipou", "osm": "w41529057",
     "chips": ["18 holes", "Par 71", "Sir Nick Faldo"],
     "desc": "Sir Nick Faldo's course near Paphos, through carob and olive trees and limestone ridges, with sea views. Open since 2010, 8 km from Paphos and its airport.",
     "offers": [{"n": "Championship round", "line": "18 holes, par 71, 6,775 yards from the black tees. Visitors welcome, book online"},
                {"n": "Practice", "line": "A full-length driving range, short-game area and putting green"}, {"n": "Lessons", "line": "PGA professionals teach adults and juniors"},
                {"n": "Lunch on the terrace", "line": "Kalithéa restaurant, open to golfers and non-golfers"}],
     "web": "https://eleaestate.com/", "srcs": [VC, {"t": "Eléa Golf Club", "u": "https://eleaestate.com/"}]},
    {"i": "golf-limassol-greens", "n": "Limassol Greens", "cat": "Golf course", "tw": "Limassol", "osm": None,
     "chips": ["18 holes", "6,404 m", "TrackMan range"],
     "desc": "Limassol's 18-hole championship course by Cabell B. Robinson, beside the Salt Lake, with dunes like nearby Lady's Mile.",
     "offers": [{"n": "Championship round", "line": "18 holes by Cabell B. Robinson"},
                {"n": "Driving range", "line": "30 bays, 15 with TrackMan. Clubs are free at the range, and non-golfers are welcome"},
                {"n": "The Academy", "line": "TrackMan coaching, short-game sessions and on-course lessons"}],
     "web": "https://limassolgreens.com/golf", "srcs": [VC, {"t": "Limassol Greens: golf", "u": "https://limassolgreens.com/golf"}]},
    {"i": "golf-minthis", "n": "Minthis Golf Club", "cat": "Golf course", "tw": "Tsada", "osm": None,
     "chips": ["18 holes", "Par 72", "Island green"],
     "desc": "A hill course at Tsada that winds past a 12th-century monastery, with views to the Troodos. The 15th is the only island green in Cyprus.",
     "offers": [{"n": "Championship round", "line": "18 holes, par 72, 5,902 metres. Designed by Donald Steel in 1994, renovated by Mackenzie & Ebert"},
                {"n": "TrackMan range", "line": "Check in at the pro shop"}, {"n": "Golf Academy", "line": "One-to-one or group lessons with a PGA professional. Book through the pro shop"},
                {"n": "Three-hole academy course", "line": "For adults and children from 5, by the hour. Clubs can be hired"},
                {"n": "Junior Golf Academy", "line": "Ages 5 to 18, January to June and September to November, with a PGA professional"},
                {"n": "Beginners clinic", "line": "Two to eight people, with clubs and range balls provided", "len": "Five 2-hour sessions"}],
     "web": "https://www.minthisresort.com/resort/golf-club/", "ph": "26842200",
     "srcs": [{"t": "Minthis: golf club", "u": "https://www.minthisresort.com/resort/golf-club/"}]},
    {"i": "golf-cap-st-georges-range", "n": "The Range at Cap St Georges", "cat": "Driving range", "tw": "Peyia", "osm": None,
     "chips": ["24 bays", "Toptracer", "Sea view"],
     "desc": "A two-tier, 24-bay driving range with Toptracer shot tracking, over the sea at Cap St Georges near Peyia. Beginners welcome.",
     "offers": [{"n": "A bay", "line": "Up to six players a bay, every shot tracked on screen"}, {"n": "PGA coaching", "line": "Tailored to your level"},
                {"n": "What to wear", "line": "Closed-toe shoes and a top at all times"}],
     "web": "https://www.capstgeorges.com/golf/", "ph": "26844200",
     "srcs": [{"t": "Cap St Georges: The Range", "u": "https://www.capstgeorges.com/golf/"}]},
    # Added 7 Dec 2026 from the club's own lessons page. Course length and par are not on the pages we could read, so they are left out.
    {"i": "golf-vikla", "n": "Vikla Golf and Country Club", "cat": "Golf club", "tw": "Vikla", "osm": None,
     "chips": ["Lessons", "English and Russian", "Book a day ahead"],
     "desc": "A golf and country club by the village of Vikla in Limassol district. Non-members can book tee times and lessons.",
     "offers": [{"n": "Lessons", "line": "For adults and children at every level, beginners included, alone or in pairs, in English or Russian", "len": "1 hour"},
                {"n": "Lesson packages", "line": "Sets of six or ten lessons"},
                {"n": "Booking", "line": "Call or WhatsApp at least 24 hours ahead, for tee times and lessons"}],
     "note": "Book tee times and lessons by phone, WhatsApp or email, at least 24 hours ahead.",
     "web": "https://www.vikla4golf.com/", "ph": "99312798",
     "srcs": [{"t": "Vikla Golf and Country Club: lessons", "u": "https://www.vikla4golf.com/lessons"}, {"t": "Location: Overture Maps Foundation", "u": "https://overturemaps.org/"}]},
]

out = []
for g in G:
    pin = PINS.get(g["i"])
    oid = g["osm"] or (pin or {}).get("osm")
    if g["osm"]:
        ll, pr, note = PINS[g["i"]]["ll"], "osm", "From OpenStreetMap."
    elif pin:
        ll, pr, note = pin["ll"], pin.get("pr", "approx"), pin["note"]
    else:
        raise SystemExit(f"no pin for {g['i']}")
    srcs = list(g["srcs"]) + ([osm(oid)] if oid else [])
    r = {"i": g["i"], "k": "activity", "golf": True, "cat": g["cat"], "n": g["n"], "tw": g["tw"], "ll": ll, "pr": pr, "desc": g["desc"], "offers": g["offers"],
         "chips": g["chips"], "web": g["web"], "srcs": srcs, "pinNote": note, "hrsNote": g.get("note") or "Book a tee time or bay ahead on their website."}
    if g.get("ph"): r["ph"] = g["ph"]
    for v in (r["desc"], *[o["line"] for o in r["offers"]]):
        assert "—" not in v and "€" not in v
    out.append({k: v for k, v in r.items() if v is not None})
json.dump({"note": "Built by scripts/data/build_golf.py from Visit Cyprus and the clubs' own pages.", "checked": "2026-12-03", "items": out},
          open("data/golf.json", "w"), ensure_ascii=False, indent=1)
print(len(out), "golf records")
