"""Water sports centres -> data/watersports.json (the /water-sports hub).

Who is listed: the members the Cyprus Water Sports Association (CWSA) publishes by area, and the
kite and windsurf schools named by Visit Cyprus and the Larnaka Tourism Board. Read on 8 Dec 2026.
Name, beach or hotel and phone are as the association publishes them. Activities, seasons and
"since" years are only from the centre's own website, and only where that site loaded for us.
A website is linked only when it loaded (or an official page links it and it answered). Never prices.

Ayia Napa: water sports only. Boat hire, charters and boat trips are left out there, and no centre's
website is linked, because in Ayia Napa boat trips are our partner's (see CLAUDE.md, Boats).

Run: python3 scripts/data/build_watersports.py
"""
import json
import re

CW = "https://cywatersports.com/"
S = lambda t, u: {"t": t, "u": u}
SRC = {
    "protaras": S("Cyprus Water Sports Association: Protaras members", CW + "protaras-watersports/"),
    "ayianapa": S("Cyprus Water Sports Association: Ayia Napa members", CW + "ayia-napa/"),
    "larnaca": S("Cyprus Water Sports Association: Larnaca members", CW + "larnaca-watersports/"),
    "limassol": S("Cyprus Water Sports Association: Limassol members", CW + "limassol/"),
    "paphos": S("Cyprus Water Sports Association: Paphos members", CW + "paphos-watersports/"),
    "latchi": S("Cyprus Water Sports Association: Latchi licence", CW + "latchi/"),
}
VC = S("Visit Cyprus: kite and wind surfing", "https://www.visitcyprus.com/discover-cyprus/sun-sea/kite-wind-surfing/")
LTB = S("Larnaka Tourism Board: water sports operators", "https://larnakaregion.com/lifetime-experiences/thrilling-watersports")

# (area, name, where, phone, beach listing id, website, activities, note)
C = [
    # ---- Protaras, north to south
    ("protaras", "Kapparis Waterfun", "Kapparis, below Malama Holiday Village", "99658921", None, "https://www.kappariswaterfun.com/",
     ["Self-drive boats", "Jet skis", "Jet ski safari", "Paddleboards", "Kayaks", "Wakeboarding", "Water skiing", "Towables"],
     "Family-run since 1993. Their self-drive boats need no boat licence; drivers must be 25 or over with a car licence."),
    ("protaras", "Wet & Wild Watersports", "Pernera", "99625243", "bea-01045", None, [], None),
    ("protaras", "Frixos Watersport", "Pernera", "99729245", "bea-01045", None, [], None),
    ("protaras", "XS Watersports", "Sunrise Beach", "99612229", None, "https://www.xswatersports.com/",
     ["Parasailing", "Jet skis", "Speed boats", "Towables", "Water skiing", "Wakeboarding"], "Open daily 09:00 to 17:00, by their own website."),
    ("protaras", "Stephanos Watersports", "Main beach, below the Silver Sands Beach Hotel", "99567375", None, "https://www.stephanoswatersports.com/",
     ["Parasailing", "Jet skis", "Speedboats", "Fun rides", "Water skiing", "Wakeboarding", "Pedal boats", "Kayaks", "Paddleboards", "Kitesurfing"],
     "Now working together with XS Watersports."),
    ("protaras", "Power Watersports", "Protaras", "99236681", None, None, [], None),
    ("protaras", "Stavros Watersports", "Fig Tree Bay", "99431745", "bea-00985", "https://www.stavroswatersports.com/",
     ["Parasailing", "Wakesurfing", "Speed boats"], "On Fig Tree Bay since 1975."),
    ("protaras", "FTB Watersports", "Protaras", "99637791", None, None, [], None),
    ("protaras", "Wave Motion Watersports", "Vyzakia", "99437430", "bea-01074", None, [], None),
    ("protaras", "Greenbay Watersports", "Green Bay", "99658271", "bea-00991", None, [], None),
    # ---- Ayia Napa (water sports only, no websites: see the note at the top)
    ("ayianapa", "Mike Watersports", "Konnos Bay", "99605833", "bea-01003", None, ["Jet skis", "Wakesurfing"], None),
    ("ayianapa", "Andreas Charalambous Watersports", "Loukkos tou Mandi Beach", "99684735", "bea-01013", None, [], None),
    ("ayianapa", "Nissi Watersports", "Nissi Beach", "99684390", "bea-01027", None, ["Parasailing", "Jet skis", "Paddleboards"], "Open Monday to Sunday 09:30 to 18:00, by their own website."),
    ("ayianapa", "Sandy Bay Watersports", "Sandy Bay", "99684121", None, None, [], None),
    ("ayianapa", "Makronissos Watersports", "Makronissos Beach", "99048150", "bea-01017", None,
     ["Parasailing", "Jet skis", "Towables", "Water skiing", "Wakeboarding", "Kayaks", "Pedal boats"], "Running since 1981."),
    ("ayianapa", "Blue Waves Watersports", "Ayia Napa", "99660144", None, None, [], None),
    ("ayianapa", "AC Watersports", "Ayia Napa", "97644302", None, None, [], None),
    ("ayianapa", "Tasos Watersports", "Ayia Napa", "99637900", None, None, [], None),
    # ---- Larnaca
    ("larnaca", "Mackenzie Beach Water Sports", "Mackenzie Beach", "99628587", None, "https://mackenziebeachwatersports.com/",
     ["Water skiing", "Wakeboarding", "Wakesurfing", "Jet skis", "Paddleboards", "Towables", "Pedal boats", "Canoes", "Windsurfing", "Catamaran", "Wing foil"],
     "Since 1993. The season runs from April to the end of October, and beginners are welcome."),
    ("larnaca", "K&L Finikoudes Watersports", "Finikoudes Beach", "99475684", "bea-00986", None, [], None),
    ("larnaca", "Anemos Watersports", "Lordos Beach Hotel", "99432121", None, None, [], None),
    ("larnaca", "Panikkos Nikolaides Watersports", "Faros Beach, Pervolia", "99659755", "bea-00983", None, [], None),
    # ---- Limassol, east to west
    ("limassol", "Crest Watersports Centre", "St Raphael, Grand Resort and Elias Beach hotels, Pyrgos and Parekklisia", "99302077", None, None, [], None),
    ("limassol", "Andreas Hadjisterkotis", "Harmony Bay Hotel", "99415444", None, None, [], None),
    ("limassol", "Baywatch Watersports", "The Royal Apollonia hotel", "99550123", None, None, [], None),
    ("limassol", "Fly Me Watersports", "Atlantica Miramare Beach hotel", "99100555", None, None, [], None),
    ("limassol", "Windsurfers on Tour", "Atlantica Bay Hotel, Agios Tychonas", "99436343", None, None, [], None),
    ("limassol", "West Water Sports", "Four Seasons Hotel, Agios Tychonas", "99662780", None, None, [], None),
    ("limassol", "More Watersports", "Parklane resort beachfront", "99810818", None, "https://www.morewatersport.com/", [], "Since 1999."),
    ("limassol", "Seawolf Watersports", "Onisilos Beach, between the Poseidonia hotel and La Isla beach bar", "99999925", "bea-01031", "https://seawolfwatersports.com/",
     ["Jet ski tours", "Windsurfing", "Wakesurfing", "Wakeboarding", "Paddleboards and SUP yoga", "Water skiing", "Kayaks", "E-foil", "Fun rides"], None),
    ("limassol", "Theofilos Theofilou", "Dasoudi Beach", "99665980", "bea-00980", None, [], None),
    ("limassol", "Enaerios Watersports", "Akti Olympion B, Limassol seafront", "99679423", None, None, [], None),
    ("limassol", "Columbia Watersports", "Pissouri Bay, by the Columbia resort", "99612262", "bea-01048", None, [], None),
    # ---- Paphos
    ("paphos", "T.A.S. Watersports", "Geroskipou", "99007749", None, None, [], None),
    ("paphos", "San Antonio Watersports", "Sentido Cypria Bay and Athena Royal Beach hotels, Geroskipou", "99909838", None, None, [], None),
    ("paphos", "Octopus Watersports", "Pachyammos 2 Beach, Geroskipou", "96835544", "bea-01034", None, [], None),
    ("paphos", "Nick's Watersports Center", "Olympic Lagoon Resort, Poseidonos Avenue, Kato Paphos", "99809719", None, None, [], None),
    ("paphos", "Pafos Watersports", "Annabelle, Almyra and Alexander the Great hotels, Kato Paphos", "99739344", None, None, [], None),
    ("paphos", "Marinos and Michalis Georgiou Watersports", "St George Hotel and Laura Beach, Chloraka", "99419003", None, None, [], None),
    ("paphos", "Coral Bay Water Sports", "Coral Bay", "99675565", "bea-00977", None, [], "Also known as Papa Seasports."),
]

# The licensed centre at Latchi: the association publishes its licence and equipment. It already has a listing.
LATCHI = {"i": "ws-latchi", "area": "latchi", "n": "Latchi Watersports Centre", "at": "Latchi municipal beach, and Chalavro opposite the Anassa hotel", "listing": "att-latchi-watersports",
          "acts": ["Speed boats", "Jet skis", "Water skiing", "Towables", "Pedal boats", "Canoes", "Windsurfing"], "srcs": [SRC["latchi"]]}

# Kite and windsurf schools named by Visit Cyprus and the Larnaka Tourism Board.
K = [
    {"i": "ws-kahuna", "n": "Kahuna Surfhouse", "at": "Softades Beach, Kiti", "ph": "99953800", "web": "https://kahunasurfhouse.eu/",
     "acts": ["Kitesurfing", "Surf", "Wing foil", "E-foil", "Paddleboards"],
     "note": "A kite school on Softades Beach since 2008, open all year, 10 to 15 minutes from Larnaca airport by their own count.",
     "srcs": [S("Kahuna Surfhouse", "https://kahunasurfhouse.eu/"), VC, LTB]},
    {"i": "ws-kitemed", "n": "KiteMed", "at": "Softades, near Kiti", "web": "https://kitemed.com/",
     "acts": ["Kitesurfing courses", "Paddleboards"],
     "note": "Run by the Lefkosia Kitesurfing Club, with IKO instructors for beginners to advanced riders.", "srcs": [LTB, VC]},
    {"i": "ws-windsurf-city", "n": "Windsurf City Cyprus", "at": "Mackenzie Beach, Larnaca", "web": "https://windsurfcitycyprus.com/",
     "acts": ["Windsurfing", "Wing foil", "E-foil", "Paddleboards", "Catamaran"],
     "note": "Lessons for beginners, and kit to rent if you already sail.", "srcs": [S("Windsurf City Cyprus", "https://windsurfcitycyprus.com/"), VC, LTB]},
]

AREAS = [
    ("protaras", "Protaras and Kapparis", "Ten centres, from Kapparis down to Green Bay"),
    ("ayianapa", "Ayia Napa", "From Konnos Bay to Makronissos"),
    ("larnaca", "Larnaca", "Mackenzie, Finikoudes and the Pervolia coast"),
    ("limassol", "Limassol", "Mostly on the hotel beaches east of town, plus Pissouri Bay"),
    ("paphos", "Paphos", "Geroskipou, Kato Paphos, Chloraka and Coral Bay"),
    ("latchi", "Latchi", "The bay beside the Akamas"),
]

slug = lambda n: "ws-" + re.sub(r"[^a-z0-9]+", "-", n.lower().replace("&", "and")).strip("-")
items = []
for area, n, at, ph, beach, web, acts, note in C:
    r = {"i": slug(n), "area": area, "n": n, "at": at, "ph": ph, "member": True, "srcs": [SRC[area]]}
    if beach: r["beach"] = beach
    if acts: r["acts"] = acts
    if note: r["note"] = note
    if web:
        r["web"] = web
        r["srcs"] = [S(n, web)] + r["srcs"]
    items.append(r)
items.append(LATCHI | {"member": True})
kite = [k | {"area": "kite"} for k in K]

blob = json.dumps(items + kite, ensure_ascii=False)
assert "—" not in blob and "€" not in blob
assert len({r["i"] for r in items + kite}) == len(items) + len(kite)
for r in items + kite:
    assert not r.get("ph") or re.fullmatch(r"\d{8}", r["ph"]), r["n"]
    # Ayia Napa: no websites and no boats (boat trips there are the partner's).
    if r["area"] == "ayianapa":
        assert "web" not in r and not re.search(r"speed ?boat|self-drive|boat (hire|trip|rental)|yacht|cruise|charter", json.dumps(r), re.I), r["n"]
    assert "larnacawatersports.com" not in json.dumps(r)  # that address now belongs to someone else

out = {"note": "Built by scripts/data/build_watersports.py. Members as published by the Cyprus Water Sports Association; details from each centre's own website.",
       "checked": "2026-12-08", "areas": [{"id": a, "name": n, "line": l} for a, n, l in AREAS],
       "tips": [
           {"t": "Jet ski and speedboat drivers must be 18 or over, and get a safety briefing first.", "src": LTB},
           {"t": "Wind for kites and sails is steady through the year and strongest from May to October.", "src": VC},
       ],
       "items": items, "kite": kite}
json.dump(out, open("data/watersports.json", "w"), ensure_ascii=False, indent=1)
print(len(items), "centres,", len(kite), "kite and windsurf schools,", sum(1 for r in items if r.get("acts")), "with activities")
