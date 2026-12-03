"""Build data/activities.json: adventure parks, riding stables, spas and hotel day passes. Merged into POIS in src/lib/data.ts.

Every fact comes from the operator's own page, read on 3 Dec 2026 (research_check), and the Larnaka Tourism Board where named.
Pins: OpenStreetMap (osm-lookup run of 3 Dec 2026), the operator's own GPS, or the hotel's record in our register.
No prices, fees or discounts, ever.

Run: python3 scripts/data/build_activities.py
"""
import json

OSM = "Location: OpenStreetMap contributors"
def osm(oid): return {"t": OSM, "u": f"https://www.openstreetmap.org/{ {'n': 'node', 'w': 'way'}[oid[0]] }/{oid[1:]}"}
BIZ = {b["i"]: b for b in json.load(open("data/businesses.json"))}

def S(t, u): return {"t": t, "u": u}

# pin: ("osm", id, lat, lng) | ("own", lat, lng, note) | ("biz", id, note) | ("approx", lat, lng, note, osm id)
A = [
    # ---------- Adventure ----------
    {"i": "ac-copperfox", "th": "adventure", "n": "CopperFox", "cat": "Rope park and ziplines", "tw": "Chloraka",
     "desc": "A forest rope park on Chlorakas Avenue above Paphos, with five levels of treetop courses, four ziplines and a giant swing, and a café under the pines.",
     "chips": ["Ages 4+", "Open daily", "Café"], "hrs": "Open daily",
     "offers": [{"n": "Mini course", "line": "For children from 4"}, {"n": "Rope park", "line": "Five levels of treetop courses, from age 8"},
                {"n": "Ziplines", "line": "Four lines, from age 10"}, {"n": "Giant swing", "line": "Ask when you book"},
                {"n": "Café Eliva", "line": "Coffee, brunch, lunch and a kids' menu all day, open to everyone"}],
     "note": "Walk-ins are possible, but weekends fill up days ahead, so book. They run in light rain.",
     "web": "https://copperfox.cy/", "srcs": [S("CopperFox", "https://copperfox.cy/")],
     "pin": ("biz", "cy-02799", "Near the King Evelthon Hotel: CopperFox is just up Chlorakas Avenue from it. Use their directions.")},
    {"i": "ac-zipline-cyprus", "th": "adventure", "n": "Zipline Cyprus", "cat": "Zipline", "tw": "Gerasa",
     "desc": "Two ziplines over a forest valley above Gerasa in the Limassol hills, about 30 minutes from the coast: 230 and 310 metres, up to 40 metres up, joined by a short forest walk.",
     "chips": ["2 lines", "540 m", "Ages 3+"],
     "offers": [{"n": "Forest zipline", "line": "Both lines with two instructors, from the safety talk to the landing"},
                {"n": "Solo", "line": "From age 6, at least 25 kg"}, {"n": "Tandem", "line": "Children from 3 ride with a parent"}],
     "ph": "94595594", "web": "https://www.zipline.cy/", "srcs": [S("Zipline Cyprus", "https://www.zipline.cy/")],
     "pin": ("approx", 34.802722, 32.998373, "The pin is the centre of Gerasa. The ziplines are in the hills above the village, so use their directions.", "n893276436")},
    {"i": "ac-sparti", "th": "adventure", "n": "Sparti Rope Park", "cat": "Rope park", "tw": "Pano Platres", "place": "platres",
     "desc": "A big rope park in the pines at Pano Platres, opposite the hospital: 25 lines and about 250 games, for ages 3 to 80. No booking needed unless you're a group of more than 10.",
     "chips": ["25 lines", "Ages 3 to 80", "Weekends"],
     "hrs": "Closed January and February. March: Sundays 10:00 to 16:00. April to November: mostly weekends, 09:30 or 10:00 to 17:00. December: Sundays 11:00 to 16:00",
     "offers": [{"n": "Children's lines", "line": "15 lines for children"}, {"n": "Adult lines", "line": "8 lines, including a long zipline for adults only"},
                {"n": "What to wear", "line": "Long trousers, long sleeves, trainers and gloves; bring a layer for rain"},
                {"n": "By bus", "line": "Route 64 from Limassol to Troodos stops at Sparti in Pano Platres"}],
     "ph": "99100040", "web": "https://spartipark.com/en/", "srcs": [S("Sparti Rope Park", "https://spartipark.com/en/")],
     "pin": ("osm", "n4242446089", 34.882997, 32.863066)},
    {"i": "ac-adventure-mountain-park", "th": "adventure", "n": "Adventure Mountain Park", "cat": "Adventure park", "tw": "Kyperounta",
     "desc": "A family-run outdoor park near Kyperounta in the Troodos, since 2008: climbing, e-mountain biking, paintball and archery, with a restaurant and campsite. Everything is by booking, mostly for groups.",
     "chips": ["Troodos", "Groups", "Campsite"],
     "offers": [{"n": "Rock climbing", "line": "With the park's team and equipment"}, {"n": "E-mountain bikes", "line": "Guided tours, rentals and multi-day tours"},
                {"n": "Paintball", "line": "For groups"}, {"n": "Archery", "line": "For groups"}, {"n": "Orienteering", "line": "In the forest around the park"},
                {"n": "Mountain restaurant", "line": "Traditional and modern Cypriot food"}],
     "note": "All activities are by advance booking only.",
     "web": "https://www.adventuremountainpark.com/", "srcs": [S("Adventure Mountain Park", "https://www.adventuremountainpark.com/")],
     "pin": ("osm", "n2765689901", 34.953976, 32.963276)},
    {"i": "ac-city-of-dreams-park", "th": "adventure", "n": "City of Dreams Adventure Park", "cat": "Adventure park", "tw": "Limassol", "biz": "cy-01279",
     "desc": "An outdoor adventure park at City of Dreams Mediterranean in Limassol, open to the public as well as resort guests. Allow about three hours.",
     "chips": ["Ropes", "Zipline coaster", "Mini golf"], "hrs": "Wednesday to Sunday 10:00 to 17:00; closed Monday and Tuesday, and when it rains",
     "offers": [{"n": "High ropes", "line": "Two levels, from age 10 and 140 cm"}, {"n": "Family ropes", "line": "From age 6 and 120 cm"},
                {"n": "Zipline coaster", "line": "Ask about the height limit when you book"}, {"n": "Climbing walls", "line": "In the park"},
                {"n": "Mini golf", "line": "18 holes"}, {"n": "Shipwreck play area", "line": "For younger children"}],
     "note": "Book online on the City of Dreams website; walk-ins aren't guaranteed.",
     "web": "https://www.cityofdreamsmed.com.cy/", "srcs": [S("City of Dreams Mediterranean: Adventure Park questions and answers", "https://www.cityofdreamsmed.com.cy/assets/public/2025-12/FAQ_AdventurePark_0_0.pdf")],
     "pin": ("biz", "cy-01279", "The resort's position. The park is inside City of Dreams Mediterranean.")},
    # ---------- Riding ----------
    {"i": "ac-aphrodite-hills-riding", "th": "riding", "n": "Aphrodite Hills Riding Club", "cat": "Riding stables", "tw": "Kouklia",
     "desc": "Riding at Aphrodite Hills, run by an outside provider: private lessons for beginners and experienced riders, trail rides off-road through the countryside, and pony rides.",
     "chips": ["Lessons", "Trail rides", "Pony rides"],
     "offers": [{"n": "Pony ride", "line": "Height and age limits apply", "len": "15 minutes"}, {"n": "Private lesson", "line": "Beginners and experienced riders, in a large outdoor arena", "len": "30 or 45 minutes"},
                {"n": "Trail ride", "line": "Off-road through the countryside", "len": "1 or 1.5 hours"}],
     "note": "Book ahead, direct with the stables.",
     "ph": "99998989", "web": "https://www.aphroditehills.com/riding-club/", "srcs": [S("Aphrodite Hills: riding club", "https://www.aphroditehills.com/riding-club/")],
     "pin": ("osm", "w1180184200", 34.693523, 32.64903)},
    {"i": "ac-eagle-mountain-ranch", "th": "riding", "n": "Eagle Mountain Ranch", "cat": "Riding stables", "tw": "Mesogi", "a": "34 Evagora Pallikaride, Mesogi 8280",
     "desc": "A ranch in the quiet countryside at Mesogi, about 10 minutes from Paphos, with treks in the hills around it and lessons in an arena for every level and age.",
     "chips": ["Hill treks", "Lessons", "Pony rides"],
     "offers": [{"n": "Hill trek", "line": "Views over the hills by the ranch", "len": "1.5 or 2 hours"}, {"n": "Arena lesson", "line": "Beginners and experienced riders", "len": "30 or 45 minutes"},
                {"n": "Pony ride", "line": "For children, in the countryside", "len": "30 minutes or 1 hour"}],
     "note": "When you book, send each rider's height, weight and riding experience.",
     "ph": "96589824", "web": "https://www.horseridingpaphos.com/", "srcs": [S("Eagle Mountain Ranch", "https://www.horseridingpaphos.com/")],
     "pin": ("osm", "w1501339484", 34.822592, 32.461811)},
    {"i": "ac-georges-ranch", "th": "riding", "n": "George's Ranch", "cat": "Equestrian centre", "tw": "Peyia",
     "desc": "An equestrian centre at Agios Georgios, Peyia, with one-to-one lessons from internationally qualified instructors and trail rides for every level, including family rides to the Sea Caves.",
     "chips": ["Sea Caves rides", "Ages 6+", "Pony club"],
     "offers": [{"n": "Riding lessons", "line": "One-to-one, from age 6. New riders start on a lunge rope", "len": "30 or 45 minutes"},
                {"n": "Trail rides", "line": "Beginners to experienced: the Sea Caves, banana plantations and along the sea"},
                {"n": "Dressage and show jumping", "line": "For experienced riders", "len": "40 minutes"},
                {"n": "Pony club", "line": "Three-day holiday events: horse care, stable skills, daily lessons and lunch"},
                {"n": "Trotting Toddlers", "line": "The little ones meet the ponies, help feed and saddle. Bring a carrot", "len": "30 minutes"},
                {"n": "Therapy riding", "line": "Sessions with qualified staff; call to arrange"}],
     "ph": "99647790", "web": "https://georgesranchcyprus.com/",
     "srcs": [S("George's Ranch", "https://georgesranchcyprus.com/"), S("George's Ranch: riding lessons", "https://georgesranchcyprus.com/riding_lessons"), S("George's Ranch: pony club", "https://georgesranchcyprus.com/ponyclub")],
     "pin": ("osm", "n11510688600", 34.888483, 32.338496)},
    {"i": "ac-pittakouris", "th": "riding", "n": "Pittakouris Riding Club", "cat": "Riding club and laser tag", "tw": "Lythrodontas",
     "desc": "A riding club on a farm on the slopes at Lythrodontas, 30 to 40 minutes' drive from Nicosia, Larnaca or Limassol, with outdoor laser tag in the pine forest.",
     "chips": ["Lessons", "Laser tag", "Playground"],
     "offers": [{"n": "Riding lessons", "line": "Individual lessons for any age and level"}, {"n": "Horse walks", "line": "Along their nature trail"},
                {"n": "For little ones", "line": "Riding activities for young children"}, {"n": "Laser tag", "line": "Outdoors in a real pine forest", "len": "Up to 2 hours"},
                {"n": "Playground", "line": "A multi-level playground for children"}, {"n": "Photo session", "line": "With the horses"}],
     "note": "Ask through the form on their website and they call you back.",
     "web": "https://pittakourisridingclub.com/", "srcs": [S("Pittakouris Riding Club", "https://pittakourisridingclub.com/")],
     "pin": ("osm", "w1157139383", 34.938621, 33.308318)},
    # ---------- Wellness ----------
    {"i": "ac-hamam-omerye", "th": "wellness", "n": "Hamam Omerye", "cat": "Hammam", "tw": "Nicosia",
     "desc": "A traditional hammam in a historic building in the old town of Nicosia: steam bath, scrubs and Ottoman foam massage, and yoga.",
     "chips": ["Old Nicosia", "Steam bath", "Yoga"],
     "offers": [{"n": "Merhaba", "line": "Bath, body scrub and massage", "len": "1 hour 25 minutes"},
                {"n": "Kesse Genis", "line": "Bath and the traditional foam massage", "len": "1 hour 25 minutes"},
                {"n": "Kahve", "line": "Bath, coffee body peel and massage, then Cyprus coffee", "len": "2.5 hours"},
                {"n": "Yavas Yavas", "line": "Bath, facial and massage", "len": "2.5 hours"},
                {"n": "Kafayak", "line": "Head and legs", "len": "25 minutes"}, {"n": "Yoga", "line": "Classes in the hammam"}],
     "web": "https://hamamomerye.com/", "srcs": [S("Hamam Omerye: packages", "https://hamamomerye.com/packages/"), S("Hamam Omerye", "https://hamamomerye.com/")],
     "pin": ("osm", "w116919987", 35.172562, 33.365316)},
    {"i": "ac-myrianthousa-spa", "th": "wellness", "n": "Myrianthousa Spa, Casale Panayiotis", "cat": "Spa", "tw": "Kalopanayiotis", "place": "kalopanagiotis",
     "desc": "The spa of Casale Panayiotis in Kalopanayiotis, a village that has drawn visitors to its sulphur springs for centuries.",
     "chips": ["Thermal suite", "Mud cabin", "Mountain village"],
     "offers": [{"n": "Thermal journey", "line": "Sauna, mint ice mist, herbal steam room, snow cabin, tropical rain and foot baths"},
                {"n": "Rasul mud cabin", "line": "A mud body treatment"}, {"n": "Hydrotherapy pool", "line": "With private whirlpools"},
                {"n": "Bath rituals", "line": "In a hydro bath with natural sulphur spring water"}, {"n": "Treatments", "line": "Seven treatment rooms"}],
     "note": "Book treatments in their spa webshop. The snow cabin closes a few days each month for maintenance.",
     "web": "https://www.casalepanayiotis.com/m/spa", "srcs": [S("Casale Panayiotis: Myrianthousa Spa", "https://www.casalepanayiotis.com/m/spa")],
     "pin": ("osm", "n3209243697", 34.993256, 32.829354)},
    {"i": "ac-secret-forest-spa", "th": "wellness", "n": "Secret Forest spa", "cat": "Spa and retreat", "tw": "Miliou", "biz": "cy-03546",
     "desc": "A wellness retreat in the hills at Miliou, with three mineral pools fed by the sulphur-rich spring of Agia Anastasia. Adults only.",
     "chips": ["Mineral pools", "Adults only", "Retreat"],
     "offers": [{"n": "Mineral pools", "line": "Three pools in the Wellness House, from spring water 100 metres down"},
                {"n": "Treatments", "line": "Massage, sulphur jet and underwater massage, mud and body wraps"},
                {"n": "Retreat days", "line": "Forest hikes, yoga and meditation, mindfulness workshops"}],
     "web": "https://secretfo.rest/en/", "srcs": [S("Secret Forest: the spa", "https://secretfo.rest/en/the-spa/"), S("Secret Forest", "https://secretfo.rest/en/")],
     "pin": ("approx", 34.939907, 32.461729, "The pin is Miliou. Use their directions to the retreat.", "n5617698408")},
    {"i": "ac-earth-spa", "th": "wellness", "n": "Earth Spa", "cat": "Day spa", "tw": "Larnaca", "a": "Costa Markidi 10, Panorama Court, Mackenzie",
     "desc": "A day spa in Mackenzie, Larnaca, with half-day packages for one or two, and Pilates.",
     "chips": ["Mackenzie", "Day packages", "Pilates"], "hrs": "Monday and Wednesday to Saturday 09:00 to 18:00; closed Tuesday and Sunday",
     "offers": [{"n": "Total Rejuvenation", "line": "Foot soak, body scrub, full massage and express facial", "len": "2.5 hours"},
                {"n": "Ultimate Escape", "line": "Aroma bath, salt scrub, aromatherapy massage, facial and pedicure", "len": "4 hours"},
                {"n": "Korean Serenity Ritual", "line": "Back massage, foot scrub, Korean head spa and facial", "len": "2 hours"},
                {"n": "Pilates and Gyrotonic", "line": "Ask for sessions"}],
     "ph": "24658808", "web": "https://earthspa.com.cy/", "srcs": [S("Earth Spa: day packages", "https://earthspa.com.cy/packages/")],
     "pin": ("approx", 34.893189, 33.636954, "Mapped in Mackenzie on OpenStreetMap. Check the address before you go.", "n4264568900")},
    {"i": "ac-althaea-spa", "th": "wellness", "n": "Althaea Spa, Anemi Hotel", "cat": "Hotel spa", "tw": "Paphos", "biz": "cy-02967",
     "desc": "The spa at the Anemi Hotel in Paphos, open to visitors, with a thermal circuit and spa days.",
     "chips": ["Thermal circuit", "Spa days", "Couples"],
     "offers": [{"n": "Spa access", "line": "Sauna, steam bath, sensory shower and pool", "len": "2 hours"},
                {"n": "Spa days", "line": "Thermal access with a massage or facial"}, {"n": "For two", "line": "A couples spa day"}],
     "web": "https://althaea.paphosspa.com/", "srcs": [S("Althaea Spa", "https://althaea.paphosspa.com/")],
     "pin": ("biz", "cy-02967", "The Anemi Hotel's position.")},
    {"i": "ac-elysium-spa", "th": "wellness", "n": "O'Spa at Elysium", "cat": "Hotel spa", "tw": "Paphos", "biz": "cy-02979",
     "desc": "The spa of the Elysium in Paphos, with spa days for visitors that end with afternoon tea.",
     "chips": ["Spa days", "Afternoon tea", "Sunday yoga"],
     "offers": [{"n": "One Day Retreat", "line": "Sundays only: vinyasa yoga at 10:00, a 60-minute ESPA treatment, the spa and afternoon tea"},
                {"n": "Afternoon Tea Spa Day", "line": "Any day: a 60-minute ESPA treatment, the spa from 07:00 to 15:00, then afternoon tea"}],
     "note": "Book and pay ahead; there's a 48-hour cancellation policy on the Sunday retreat.",
     "web": "https://www.elysium-hotel.com/", "srcs": [S("Elysium: O'Spa One Day Retreat", "https://www.elysium-hotel.com/spa/o-spa-one-day-retreat/"), S("Elysium: Afternoon Tea Spa Day", "https://www.elysium-hotel.com/spa/afternoon-tea-spa-day-package/")],
     "pin": ("biz", "cy-02979", "The hotel's position.")},
    {"i": "ac-thalassa-spa", "th": "wellness", "n": "Anagenisis Spa, Thalassa", "cat": "Hotel spa", "tw": "Coral Bay", "biz": "cy-03350",
     "desc": "The spa of the Thalassa hotel on the cliff at Coral Bay. A spa day pass covers the spa, gym and pools.",
     "chips": ["Day pass", "Coral Bay", "Indoor pool"],
     "offers": [{"n": "Spa day pass", "line": "Spa, gym, and indoor and outdoor pools, towel included. No outdoor area in July and August"},
                {"n": "Tennis", "line": "Courts to rent by the hour"}],
     "ph": "26881618", "web": "https://thalassa.com.cy/", "srcs": [S("Thalassa: Anagenisis Spa membership and day pass", "https://thalassa.com.cy/wp-content/uploads/2026/02/ANAGENISIS-SPA-MEMBERSHIP-2026.pdf")],
     "pin": ("biz", "cy-03350", "The hotel's position.")},
    {"i": "ac-crowne-plaza-limassol", "th": "wellness", "n": "Crowne Plaza Limassol day pass", "cat": "Hotel day pass", "tw": "Limassol", "biz": "cy-01143",
     "desc": "Spend the day at the Crowne Plaza by the sea in Limassol: pools, sauna, gym and seafront gardens, with Quick Spa by the Sea for treatments.",
     "chips": ["Day pass", "Heated indoor pool", "Seafront"],
     "offers": [{"n": "Day pass", "line": "Swim, relax and dine, with unlimited use of the facilities"},
                {"n": "Indoor pool", "line": "Heated to 29 to 30°C from November to April, 06:30 to 21:00. Over 16s only from 18:00"},
                {"n": "Sauna and steam room", "line": "08:00 to 20:00"}, {"n": "Quick Spa by the Sea", "line": "Massage, face and body treatments, nails, hair"}],
     "ph": "25851515", "web": "https://limassol.crowneplaza.com/experience/spa-wellness/", "srcs": [S("Crowne Plaza Limassol: spa and wellness", "https://limassol.crowneplaza.com/experience/spa-wellness/")],
     "pin": ("biz", "cy-01143", "The hotel's position.")},
    {"i": "ac-parklane-day-pass", "th": "wellness", "n": "Parklane resort day pass", "cat": "Hotel day pass", "tw": "Limassol", "biz": "cy-01758",
     "desc": "A day at Parklane, a Luxury Collection resort in Limassol: all the pools, the beach and the health club. Children's passes include a kids' club session.",
     "chips": ["Day pass", "Beach", "Kids' club"],
     "offers": [{"n": "Adult day pass", "line": "All pools, the resort's beach and the health club (gym, indoor pool, sauna)"},
                {"n": "Child day pass", "line": "Up to age 11: pools, beach and a 4-hour kids' club session for children over 3. Book the session a day ahead"}],
     "note": "Book at least 7 days ahead. No day passes on summer weekends (June to August).",
     "ph": "25862000", "web": "https://parklanecyprus.skchase.com/", "srcs": [S("Parklane: resort day pass, adult", "https://parklanecyprus.skchase.com/vouchers/a42a93d3-0c54-04e2-6b04-330a60512ebe/resort-day-pass-adult"), S("Parklane: resort day pass, child", "https://parklanecyprus.skchase.com/vouchers/0b613d62-2ef5-7177-f1ef-4506c681ab79/resort-day-pass-child")],
     "pin": ("biz", "cy-01758", "The hotel's position.")},
    {"i": "ac-st-raphael-day-pass", "th": "wellness", "n": "St Raphael Resort day pass", "cat": "Hotel day pass", "tw": "Limassol", "biz": "cy-01759",
     "desc": "A day at St Raphael Resort east of Limassol, with the pools, gym, sauna and steam bath, or a longer day with lunch, the beach and the kids' club.",
     "chips": ["Day pass", "With lunch", "Kids' club"],
     "offers": [{"n": "Day pass", "line": "All pools, gym, sunbeds and umbrellas, sauna and steam bath"},
                {"n": "Day pass with lunch", "line": "Adds the beach, jacuzzi, towels, kids' club and playgrounds, and lunch at the Octagon from 12:30 to 15:00"}],
     "note": "Children must be with an adult.",
     "web": "https://shop.straphael.com/", "srcs": [S("St Raphael Resort: day pass", "https://shop.straphael.com/hotel-services/p/day-pass"), S("St Raphael Resort: day pass with lunch", "https://shop.straphael.com/hotel-services/p/day-pass-with-buffet-lunch")],
     "pin": ("biz", "cy-01759", "The hotel's position.")},
    {"i": "ac-medbeach-spa-day", "th": "wellness", "n": "Aquum Spa day, Mediterranean Beach", "cat": "Hotel spa", "tw": "Limassol", "biz": "cy-01167",
     "desc": "A full spa day at the Mediterranean Beach Hotel in Limassol, from breakfast to a glass of sparkling wine.",
     "chips": ["Spa day", "Breakfast", "Classes"],
     "offers": [{"n": "Mediterranean Spa Day", "line": "Breakfast, a foot ritual, 55-minute aromatic massage and mini facial"},
                {"n": "All day", "line": "Gym, sauna, steam bath, jacuzzi, indoor and outdoor pools, and Pilates and fitness classes"}],
     "note": "Every day during the spa's opening hours. Book on extension 7.",
     "ph": "25559999", "web": "https://www.medbeach.com/offers/mediterranean-spa/", "srcs": [S("Mediterranean Beach Hotel: Mediterranean Spa Day", "https://www.medbeach.com/offers/mediterranean-spa/")],
     "pin": ("biz", "cy-01167", "The hotel's position.")},
    {"i": "ac-tochni-yoga", "th": "wellness", "n": "Tochni yoga retreat", "cat": "Yoga retreat", "tw": "Tochni", "place": "tochni",
     "desc": "A week of daily yoga in restored stone houses in Tochni, with time by the pool and optional guided trips to beaches and villages. Run by Cyprus Villages, with 2027 dates.",
     "chips": ["A week", "Stone houses", "2027"],
     "offers": [{"n": "Yoga week", "line": "Daily yoga, free time and optional guided trips", "len": "A week"}],
     "web": "https://www.cyprusvillages.com.cy/fr/vacances-de-yoga/", "srcs": [S("Cyprus Villages: yoga holidays (French)", "https://www.cyprusvillages.com.cy/fr/vacances-de-yoga/")],
     "pin": ("approx", 34.779922, 33.322671, "The pin is the centre of Tochni. The houses are in the village.", "n394758126")},
]

out = []
for a in A:
    kind, *p = a["pin"]
    oid = None
    if kind == "osm":
        oid, la, lo = p; ll, pr, note = [la, lo], "osm", "From OpenStreetMap."
    elif kind == "biz":
        b = BIZ[p[0]]; assert b.get("ll"), p[0]; ll, pr, note = b["ll"], "source", p[1]
    else:
        la, lo, note, oid = p; ll, pr = [la, lo], "approx"
    srcs = list(a["srcs"]) + ([osm(oid)] if oid else [])
    r = {"i": a["i"], "k": "activity", "th": a["th"], "cat": a["cat"], "n": a["n"], "tw": a["tw"], "ll": ll, "pr": pr, "desc": a["desc"],
         "offers": a["offers"], "chips": a["chips"], "web": a["web"], "srcs": srcs, "pinNote": note}
    for k in ("a", "ph", "hrs", "place", "biz"):
        if a.get(k): r[k] = a[k]
    if not a.get("hrs"): r["hrsNote"] = a.get("note") or "Book ahead on their website."
    elif a.get("note"): r["hrsNote"] = a["note"]
    if "biz" in a: assert a["biz"] in BIZ, a["biz"]
    blob = json.dumps(r, ensure_ascii=False)
    assert "—" not in blob and "€" not in blob, a["i"]
    out.append(r)
assert len({r["i"] for r in out}) == len(out)
json.dump({"note": "Built by scripts/data/build_activities.py from the operators' own pages.", "checked": "2026-12-03", "items": out},
          open("data/activities.json", "w"), ensure_ascii=False, indent=1)
from collections import Counter
print(len(out), "records", dict(Counter(r["th"] for r in out)))
