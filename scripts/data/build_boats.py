"""Build data/boats.json: boat trips and cruises by departure harbour, merged into POIS (th "boats") in src/lib/data.ts.

Agreed with Dami 3 Dec 2026: boat trips from every harbour go on the site, except Ayia Napa, where only our partner
CY Cruises is shown (data/partners.json). So no record here departs from Ayia Napa, and no line mentions Ayia Napa departures.
Facts come only from each operator's own page (research_check, 3 Dec 2026). Never prices.
Pins are the departure harbour (OpenStreetMap or our place pages), marked approximate.

Run: python3 scripts/data/build_boats.py
"""
import json, re

def S(t, u): return {"t": t, "u": u}
OSM = "Location: OpenStreetMap contributors"
def osm(oid): return {"t": OSM, "u": f"https://www.openstreetmap.org/{ {'n': 'node', 'w': 'way'}[oid[0]] }/{oid[1:]}"}

# Departure harbours: name, pin, OSM id (None = our own place page pin).
H = {
    "Latchi": ("Latchi Harbour", [35.04147, 32.39328], None),
    "Paphos": ("Paphos Harbour", [34.7535, 32.4058], None),
    "Limassol Marina": ("Limassol Marina", [34.6698, 33.0394], None),
    "St Raphael Marina": ("St Raphael Marina", [34.709784, 33.166406], "n219565877"),
    "Limassol": ("Limassol Old Port", [34.669741, 33.043062], "n9451291547"),
    "Larnaca Marina": ("Larnaca Marina", [34.916333, 33.640731], "n5076352423"),
    "Protaras": ("Protaras Pier", [35.021622, 34.051706], "w1071510305"),
}
# Hub sections, west to east.
GROUP = {"Latchi": "Latchi", "Paphos": "Paphos", "Limassol Marina": "Limassol", "St Raphael Marina": "Limassol", "Limassol": "Limassol", "Larnaca Marina": "Larnaca", "Protaras": "Protaras"}
TW = {"Latchi": "Latchi", "Paphos": "Paphos", "Limassol Marina": "Limassol", "St Raphael Marina": "Limassol", "Limassol": "Limassol", "Larnaca Marina": "Larnaca", "Protaras": "Protaras"}

B = [
    # ---------- Latchi ----------
    {"i": "bt-cyprus-mini-cruises", "n": "Cyprus Mini Cruises", "cat": "Boat trips and private yachts", "h": "Latchi",
     "desc": "Daily cruises from Latchi along the Akamas coast to the Blue Lagoon, past the Baths of Aphrodite, St George's Island and the sea caves, on Nafsika II and the Koulla BBQ boat. Private yachts too.",
     "chips": ["Blue Lagoon", "BBQ boat", "Private yachts"],
     "offers": [{"n": "Nafsika II morning or afternoon", "line": "Swim and snorkel at the Blue Lagoon, with fresh fruit, local wine and squash", "len": "10:15 to 12:45, or 13:00 to 15:30"},
                {"n": "Koulla BBQ boat", "line": "A traditional boat with Cypriot souvla and village salad", "len": "10:30 to 14:30"},
                {"n": "Sunset BBQ cruise", "line": "On Nafsika II from 16:00 until sunset, with a Cypriot BBQ"},
                {"n": "Private yachts", "line": "Latchi Pearl, Latchi Oasis, Latchi Icon, Serenity Kallia and Voyager, for families, celebrations and groups"}],
     "ph": "99302879", "web": "https://cyprusminicruises.com/",
     "srcs": [S("Cyprus Mini Cruises", "https://cyprusminicruises.com/"), S("Blue Lagoon Charters", "https://www.bluelagooncharters.com/")]},
    {"i": "bt-latchi-blue-lagoon-charters", "n": "Latchi Blue Lagoon Charters", "cat": "Boat trips and private charters", "h": "Latchi",
     "desc": "A family-owned company cruising the Akamas coast from Latchi Harbour for more than 20 years, with a BBQ boat and private charters to the Blue Lagoon.",
     "chips": ["Family-owned", "BBQ boat", "Private"],
     "offers": [{"n": "Demetris Chara BBQ boat", "line": "A public cruise with a BBQ buffet"},
                {"n": "Private charter", "line": "Leaves at 10:20 or 15:30: Baths of Aphrodite, St George's Island, Manolis sea caves, Blaji Bay, Fontana Amorosa and the Blue Lagoon"},
                {"n": "Amore Mio", "line": "A private motor catamaran for up to 14 guests"}],
     "web": "https://latchibluelagooncharters.com/", "srcs": [S("Latchi Blue Lagoon Charters", "https://latchibluelagooncharters.com/")]},
    # ---------- Paphos ----------
    {"i": "bt-super-jumbo", "n": "Super Jumbo St Raphael I", "cat": "Glass-bottom boat", "h": "Paphos",
     "desc": "A 22-metre glass-bottom boat from Paphos Harbour: watch fish, reefs and the Vera K shipwreck through the floor, look out for turtles in season, then swim at the local Blue Lagoon.",
     "chips": ["Glass bottom", "Turtles", "Sea slide"],
     "offers": [{"n": "Glass-bottom trip", "line": "Fish, reefs, the Vera K wreck and a swim stop", "len": "90 minutes, daily at 11:00 and 13:00, and Tuesday and Thursday at 15:00"},
                {"n": "Sea slide trip", "line": "With the giant slide and jumping platform", "len": "2 hours, Monday, Wednesday, Friday, Saturday and Sunday at 15:00"},
                {"n": "Sunset cruise", "line": "Turtles, a swim and the sunset, with the slide", "len": "2 hours, Tuesday and Thursday at 17:00, to the end of September"},
                {"n": "On board", "line": "Free snorkel gear, noodles and children's life jackets, a bar, toilets and a fresh-water shower"}],
     "note": "Book by phone, WhatsApp or Viber within 24 hours.",
     "ph": "99404193", "web": "https://paphosglassbottomboat.com/", "srcs": [S("Super Jumbo St Raphael I", "https://paphosglassbottomboat.com/")]},
    {"i": "bt-wave-dancer", "n": "Wave Dancer", "cat": "Cruises and night shows", "h": "Paphos",
     "desc": "Day, sunset and night cruises from Paphos Harbour, from a BBQ swim day to Coral Bay to an evening with dinner, a show and fireworks. Optional hotel transfers within the Paphos area.",
     "chips": ["BBQ cruise", "Fireworks", "Live music"],
     "offers": [{"n": "Half Day BBQ Cruise", "line": "To Coral Bay with a swim stop, snorkelling, kayaks, a BBQ lunch, local drinks and live music", "len": "Tuesday, Thursday, Friday and Sunday, 11:00 to 15:00"},
                {"n": "Fireworks dinner and show", "line": "A three-course buffet at your own table, a show and fireworks at anchor", "len": "Tuesday, Thursday and Friday, 18:30 to 22:30"},
                {"n": "Sunset and Fireworks", "line": "To Atlantida Bay with a swim, BBQ, an aerial dance show and fireworks", "len": "Saturday, 17:30 to 21:30"},
                {"n": "More cruises", "line": "A full-day cruise, a sunset BBQ cruise, an adults-only night cruise and a variety show evening"}],
     "ph": "96776068", "web": "https://www.wavedancercyprus.com/",
     "srcs": [S("Wave Dancer: half day BBQ cruise", "https://www.wavedancercyprus.com/bbq-half-day-cruise/"), S("Wave Dancer: fireworks night cruise", "https://www.wavedancercyprus.com/fireworks-night-cruise/"), S("Wave Dancer: sunset and fireworks cruise", "https://www.wavedancercyprus.com/sunset-fireworks-cruise/")]},
    # ---------- Limassol ----------
    {"i": "bt-lydia-yachts", "n": "Lydia Yachts", "cat": "Private catamarans and yachts", "h": "Limassol Marina",
     "desc": "Private catamaran and yacht cruises from Limassol Marina: day, sunset, full-day and multi-day trips to sea caves, beaches and beach bars along the coast.",
     "chips": ["Catamarans", "Sunset", "Multi-day"],
     "offers": [{"n": "Catamarans", "line": "Lagoon 42 and Lagoon 40, private, for celebrations and family days"},
                {"n": "Yachts", "line": "Sun Odyssey 439, Bavaria Cruiser 51, Azimut 43 and Azimut S6"},
                {"n": "Where you go", "line": "Sea caves and sandy beaches to swim and snorkel, and beach bars on the Limassol coast"}],
     "hrs": "Rental office Monday to Saturday 08:00 to 17:30",
     "ph": "99457268", "web": "https://lydiayachts.com/index.php/en/", "srcs": [S("Lydia Yachts", "https://lydiayachts.com/index.php/en/")]},
    {"i": "bt-smart-yacht", "n": "Smart Yacht Cyprus", "cat": "Private yacht and catamaran", "h": "St Raphael Marina",
     "desc": "The whole yacht with captain and crew from St Raphael Marina, a short walk from the St Raphael and Grand Resort hotels. Masks, a SUP board and drinks are included.",
     "chips": ["Up to 12", "SUP included", "Sunset"],
     "offers": [{"n": "Sunseeker 50 Dry Gin", "line": "A private motor yacht for up to 12 guests, most comfortable with 10", "len": "From 3 hours"},
                {"n": "Bali 4.1 Dry Martini", "line": "A private catamaran for up to 14 guests", "len": "From 4 hours"},
                {"n": "On board", "line": "Soft drinks, coffee, beer, towels, masks and a paddleboard are included. Bring your own food, or order catering through them"},
                {"n": "Not allowed", "line": "Red wine and red juices, open flames, shisha and high heels"},
                {"n": "Routes", "line": "Governor's Beach and White Stones (3 to 4 hours), Lady's Mile (4 hours), Akrotiri in good weather (5 hours or more)"}],
     "note": "They reply on WhatsApp every day from 08:00 to 22:00. Meet at the marina 10 minutes before you sail.",
     "ph": "99837213", "web": "https://promo.smart-yacht.com.cy/yacht-rental-limassol/", "srcs": [S("Smart Yacht Cyprus: private charter in Limassol", "https://promo.smart-yacht.com.cy/yacht-rental-limassol/"), S("Smart Yacht Cyprus: private yacht charter", "https://smart-yacht.com.cy/en/trips/private-yacht-charter/")]},
    {"i": "bt-reality-yacht", "n": "Reality Yacht", "cat": "Private yacht", "h": "St Raphael Marina",
     "desc": "A 14-metre Sea Ray 455 motor yacht at St Raphael Marina for up to 15 guests: sunset cruises, birthdays, family days and fishing.",
     "chips": ["Up to 15", "Sunset", "Fishing"],
     "offers": [{"n": "Private cruise", "line": "Sunset trips, celebrations and relaxed days at sea, with crew"}],
     "note": "Send a request with your date and group size; they confirm with you personally.",
     "ph": "96900732", "web": "https://realityboat.com/", "srcs": [S("Reality Yacht", "https://realityboat.com/")]},
    {"i": "bt-matzios", "n": "Matzios Luxury Cruises", "cat": "Private cruises and fishing", "h": "Limassol",
     "desc": "A Limassol company with two private boats, a Sea Ray 455 Sundancer and a 40-foot SACS RIB, for sunset cruises, celebrations and fishing trips.",
     "chips": ["Private", "Sunset", "Fishing"],
     "offers": [{"n": "Sunset and coastal cruise", "line": "Along the coast from Limassol", "len": "2 or 3 hours"}, {"n": "Half day", "line": "For celebrations and proposals", "len": "4 hours"},
                {"n": "Full day on the RIB", "line": "Secluded coves", "len": "6 or 8 hours"}, {"n": "Fishing", "line": "Fishing trips on request"},
                {"n": "Extras", "line": "Food, drinks, a DJ, decorations and a photographer, on request"}],
     "ph": "97481048", "web": "https://www.matziosluxurycruises.com/en", "srcs": [S("Matzios Luxury Cruises", "https://www.matziosluxurycruises.com/en")],
     "pinNote": "The pin is Limassol Old Port. Ask where you board when you book."},
    {"i": "bt-charter-cy", "n": "Charter.cy", "cat": "Yachts, catamarans and fishing boats", "h": "Limassol",
     "desc": "Private charters from Limassol: motor yachts, sailing yachts, catamarans and fishing boats, all with crew, and a 31-metre power catamaran for events of up to 150 guests.",
     "chips": ["Catamarans", "Fishing", "Events"],
     "offers": [{"n": "Catamarans", "line": "Lagoon 40 and Lagoon 42, up to 20 guests, half day, full day or overnight"},
                {"n": "Fishing", "line": "Boats with guides for tuna, mahi-mahi and deep drop"},
                {"n": "Salone", "line": "A power catamaran for weddings and parties, up to 150 guests cruising"},
                {"n": "Where you go", "line": "Akrotiri, Lady's Mile, Limassol Bay, Pissouri and Aphrodite's Rock"}],
     "ph": "96767445", "web": "https://charter.cy/", "srcs": [S("Charter.cy", "https://charter.cy/"), S("Charter.cy: catamarans", "https://charter.cy/charters/catamaran")],
     "pinNote": "The pin is Limassol Old Port. They send the meeting point when you book."},
    {"i": "bt-sunny-day-yacht", "n": "Sunny Day yacht (Paphos Adventures)", "cat": "Private yacht", "h": "Limassol Marina",
     "desc": "A private 12-metre Sealine 35 from Limassol Marina for up to 8 guests, with a crew of two, bar and fruit on board, and lunch on the longest trip. Free hotel pickup.",
     "chips": ["Up to 8", "Hotel pickup", "Lunch on 6 h"],
     "offers": [{"n": "Short trip", "line": "One swim stop; sunset slot available", "len": "2 hours"}, {"n": "Sunset", "line": "Two swim stops, back after sunset", "len": "3 hours"},
                {"n": "Half day", "line": "Coast, bays and snorkelling", "len": "4 hours"}, {"n": "With lunch", "line": "Lunch cooked on board", "len": "6 hours"}],
     "note": "Book on WhatsApp through their website.",
     "web": "https://paphosadventures.com/yacht/", "srcs": [S("Paphos Adventures: private yacht cruise from Limassol", "https://paphosadventures.com/yacht/")]},
    {"i": "bt-sea-passion", "n": "Sea Passion Yachting", "cat": "Private yachts", "h": "Limassol",
     "desc": "Private yacht charters with professional captains since 2001, from Limassol and from Latchi for the Akamas coast and the Blue Lagoon.",
     "chips": ["Since 2001", "Also Latchi", "Private"],
     "offers": [{"n": "From Limassol", "line": "Azimut S6, for up to 15 guests"}, {"n": "From Latchi", "line": "Sea Ray 52, for up to 22 guests, to the Akamas and the Blue Lagoon"}],
     "web": "https://www.seapassionyachting.com/", "srcs": [S("Sea Passion Yachting", "https://www.seapassionyachting.com/")],
     "pinNote": "The pin is Limassol Old Port. They also sail from Latchi; ask where you board."},
    # ---------- Larnaca ----------
    {"i": "bt-yellow-semi-submarine", "n": "Yellow Semi-Submarine", "cat": "Semi-submarine", "h": "Larnaca Marina",
     "desc": "A semi-submarine from Larnaca Marina with an underwater cabin, over the Zenobia shipwreck, the ferry that sank in 1980 with its lorries still on board. Look out for turtles.",
     "chips": ["Zenobia wreck", "Turtles", "Air con"],
     "offers": [{"n": "Zenobia and turtle cruise", "line": "See the wreck from the underwater cabin, or snorkel", "len": "2 hours"},
                {"n": "Mini cruise", "line": "Around Larnaca Bay with a swim stop", "len": "90 minutes"},
                {"n": "Sunset cruise", "line": "A glass of bubbly and a swim stop", "len": "90 minutes"}],
     "ph": "99634215", "web": "https://www.yellowsemisubmarinelarnaca.com/", "srcs": [S("Yellow Semi-Submarine Larnaca", "https://www.yellowsemisubmarinelarnaca.com/"), S("Larnaca Sea Lines: tours", "https://larnacasealines.com/tours/")]},
    {"i": "bt-koursaros", "n": "Koursaros Sailing", "cat": "Sailing yachts", "h": "Larnaca Marina",
     "desc": "Sailing yachts from Larnaca Marina, including the classic wooden Panormitis for up to 45 guests. Sunset sails along the Larnaca coast and private charters.",
     "chips": ["Wooden yacht", "Sunset sails", "Private"],
     "offers": [{"n": "Sunset cruise", "line": "Along the Larnaca coast", "len": "3 hours"},
                {"n": "Panormitis", "line": "A classic wooden sailing yacht for up to 45 guests, from 15 May"},
                {"n": "Koursaros and Ocean", "line": "Sailing yachts for up to 10 and 12 guests, spring to autumn"},
                {"n": "Private charter", "line": "Half or full day; overnight on Ocean"}],
     "web": "https://www.cypruscruises.online/", "srcs": [S("Koursaros Sailing Cyprus", "https://www.cypruscruises.online/")]},
    {"i": "bt-delta-larnaca", "n": "Fun Fishing and Odyssey cruises (Delta Wings)", "cat": "Boat trips", "h": "Larnaca Marina",
     "desc": "Day cruises from Larnaca Marina sold by Delta Wings Leisure: a fishing and swimming morning where your catch is cooked for lunch, and a boat safari over the Zenobia wreck to the Cape Pyla caves and beyond.",
     "chips": ["Fishing", "Zenobia", "BBQ lunch"],
     "offers": [{"n": "Fun Fishing and Relaxing Cruise", "line": "Fishing, a snorkel at the Zenobia wreck, a swim and a Cypriot buffet with BBQ; any fish you catch is cooked on board", "len": "09:00 to about 13:00"},
                {"n": "Odyssey Boat Safari", "line": "The Zenobia wreck, a swim at Cape Pyla's caves and red cliffs, and on along the coast"}],
     "web": "https://deltacy.com/boat-trips/", "srcs": [S("Delta Wings Leisure: boat trips", "https://deltacy.com/boat-trips/")]},
    # ---------- Protaras ----------
    {"i": "bt-protaras-cruises", "n": "Protaras Cruises (Lady Popi I)", "cat": "Boat trips and sunset cruises", "h": "Protaras",
     "desc": "Daily cruises from Protaras Pier on Lady Popi I and the rest of their fleet, along the coast past Fig Tree Bay and Turtle Bay to the Cape Greco sea caves, Lover's Bridge and the Blue Lagoon.",
     "chips": ["Lady Popi I", "Sunset party", "Blue Lagoon"],
     "offers": [{"n": "Lady Popi I Relax Morning Cruise", "line": "A calm cruise to swim", "len": "Tuesday and Saturday 10:00 to 13:30; Wednesday, Thursday, Friday and Sunday 12:00 to 15:30"},
                {"n": "Lady Popi I Party Sunset Cruise", "line": "The Famagusta ghost town from the sea, Fig Tree Bay, Turtle Bay, the Cape Greco caves, Lover's Bridge and the Blue Lagoon, with a buffet dinner and bar", "len": "3.5 hours"},
                {"n": "Sirena One", "line": "Blue Lagoon and turtle cruise"},
                {"n": "Aretousa", "line": "Adults-only lazy day and swim cruises with paddleboards"},
                {"n": "Med II", "line": "Chill-out morning and sunset cruises, and adults-only VIP cruises"},
                {"n": "Private charter", "line": "Lady Popi I for your own group"}],
     "web": "https://protarascruises.com/", "srcs": [S("Protaras Cruises: Lady Popi I party sunset cruise", "https://protarascruises.com/tours/lady-popi-i-party-sunset-cruise/"), S("Protaras Cruises: tours from Protaras", "https://protarascruises.com/tour-destination/protaras/")]},
    {"i": "bt-sunset-yacht-party", "n": "Sunset Yacht Party", "cat": "Sunset boat party", "h": "Protaras",
     "desc": "A Saturday sunset party on the yacht Lady Popi I from Protaras Pier: free shots, an Afro-Caribbean meal and a live DJ from golden hour into the night. Closed for winter; back from the end of April 2027.",
     "chips": ["Saturdays", "Live DJ", "4 to 6 hours"],
     "offers": [{"n": "Sunset party", "line": "Free shots, an Afro-Caribbean meal and a live DJ on Lady Popi I", "len": "4 to 6 hours"},
                {"n": "VIP tables", "line": "Floor, back-deck and front-deck tables with bottles, for 2 to 10 guests"},
                {"n": "Meeting point", "line": "Luna Park Parking, opposite the Pierre Anne Hotel in Ayia Napa, with a coach to Protaras Pier"}],
     "notice": "Closed for winter. Back from the end of April 2027.",
     "note": "Book on their website. They answer questions on WhatsApp.",
     "web": "https://theonecy.com/experience/sunset-yacht-party", "srcs": [S("Sunset Yacht Party", "https://theonecy.com/experience/sunset-yacht-party")]},
    {"i": "bt-crystal-sea", "n": "Crystal Sea", "cat": "Daily cruises and private boats", "h": "Latchi",
     "desc": "Daily cruises from Latchi Harbour past the Baths of Aphrodite, Agios Georgios Island and the sea caves to the Blue Lagoon, plus private trips to Fontana Amorosa.",
     "chips": ["Blue Lagoon", "Sunset cruise", "Private"],
     "offers": [{"n": "Morning cruise", "line": "With orange squash, local wine and fruit", "len": "10:30 to 13:15"},
                {"n": "Afternoon cruise", "line": "The same route in the afternoon", "len": "14:00 to 17:00"},
                {"n": "Sunset cruise", "line": "Out to the Blue Lagoon as the sun goes down", "len": "17:00 to 20:00"},
                {"n": "Private boat", "line": "Your own boat and route, with a cooler box and ice", "len": "3 to 6 hours"}],
     "note": "Book on WhatsApp; times depend on the weather and the captain confirms.",
     "ph": "97941901", "web": "https://crystalsealatchi.com/", "srcs": [S("Crystal Sea", "https://crystalsealatchi.com/")]},
]

out = []
for b in B:
    hname, ll, oid = H[b["h"]]
    srcs = list(b["srcs"]) + ([osm(oid)] if oid else [])
    r = {"i": b["i"], "k": "activity", "th": "boats", "harbour": GROUP[b["h"]], "cat": b["cat"], "n": b["n"], "tw": TW[b["h"]], "ll": ll, "pr": "approx",
         "desc": b["desc"], "offers": b["offers"], "chips": b["chips"], "web": b["web"], "srcs": srcs,
         "pinNote": b.get("pinNote") or f"The pin is {hname}, where the boat leaves from."}
    for k in ("ph", "hrs", "notice"):
        if b.get(k): r[k] = b[k]
    r["hrsNote"] = b.get("note") or "Book ahead with them; times and what's on change with the season."
    blob = json.dumps(r, ensure_ascii=False)
    assert "—" not in blob and "€" not in blob, b["i"]
    # Ayia Napa is CY Cruises only: no boat here sails from there. A coach pickup point is the one allowed mention.
    sails = json.dumps({k: v for k, v in r.items() if k != "offers"}, ensure_ascii=False) + json.dumps([o for o in r["offers"] if o["n"] != "Meeting point"], ensure_ascii=False)
    assert not re.search(r"ayia napa|agia napa", sails, re.I), b["i"]
    out.append(r)
assert len({r["i"] for r in out}) == len(out)
json.dump({"note": "Built by scripts/data/build_boats.py from operators' own pages. Ayia Napa: our partner only (see data/partners.json).", "checked": "2026-12-03", "items": out},
          open("data/boats.json", "w"), ensure_ascii=False, indent=1)
from collections import Counter
print(len(out), "boat records", dict(Counter(r["harbour"] for r in out)))
