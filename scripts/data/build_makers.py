"""Build data/makers.json: village makers and hands-on experiences, from the Larnaka Tourism Board's official
lists (checked 3 Dec 2026), with each maker's own page where we read it. Merged into POIS in src/lib/data.ts.

Pins: the maker's own OpenStreetMap feature where mapped (from the osm-lookup run of 3 Dec 2026), otherwise the
village centre, marked approximate. Phones and hours are as the tourism board publishes them.
Offers ("What you can do here") come only from a page we read.

Run: python3 scripts/data/build_makers.py
"""
import json, re

LTB = {"t": "Larnaka Tourism Board: traditional local experiences", "u": "https://www.larnakaregion.com/things-do/traditional-local-experiences"}
LTB_FOOD = {"t": "Larnaka Tourism Board: tours, demonstrations and markets", "u": "https://www.larnakaregion.com/food-tours-cooking-demonstrations"}
OSM = "Location: OpenStreetMap contributors"

# Village centres from OpenStreetMap (osm-lookup, 3 Dec 2026).
V = {
    "Kornos": [34.920537, 33.398299], "Kato Drys": [34.851068, 33.304508], "Vavla": [34.841537, 33.268605],
    "Pano Lefkara": [34.866552, 33.306852], "Skarinou": [34.82139, 33.357168], "Choirokoitia": [34.798232, 33.334616],
    "Athienou": [35.061861, 33.540495], "Vavatsinia": [34.893473, 33.228932], "Melini": [34.867512, 33.157683],
    "Agios Theodoros": [34.799797, 33.383812], "Maroni": [34.756569, 33.355876],
}
VID = {"Kornos": "n268847222", "Kato Drys": "n1629971213", "Vavla": "n2827590746", "Pano Lefkara": "n268651408", "Skarinou": "n291589386",
       "Choirokoitia": "n395251891", "Athienou": "n1637506794", "Vavatsinia": "n291311709", "Melini": "n1082660242", "Agios Theodoros": "n302027321", "Maroni": "n1621220303"}
PLACE = {"Kornos": "kornos", "Kato Drys": "kato-drys", "Vavla": "vavla", "Pano Lefkara": "lefkara"}
TOWN = {"Pano Lefkara": "Lefkara", "Vavatsinia": "Agioi Vavatsinias", "Agios Theodoros": "Agios Theodoros (Larnaca)"}

def osm_url(oid): return f"https://www.openstreetmap.org/{ {'n': 'node', 'w': 'way'}[oid[0]] }/{oid[1:]}"

# id, name, category, village, phone, hours, line, own pin (osm id, lat, lng) or None, offers, extra sources
M = [
    ("eleni-mini-dairy", "Eleni Mini Dairy", "Halloumi making", "Skarinou", "24322014", "Monday to Saturday; demonstrations by request",
     "A small dairy in Skarinou that makes halloumi by hand the traditional way, with demonstrations and a tasting.", None, [], []),
    ("loulla-efthymiou", "Loulla Efthymiou", "Halloumi making", "Choirokoitia", "99639388", "10:00 to 17:00, more hours by request",
     "Halloumi made by hand in Choirokoitia, the traditional way, with a demonstration and a tasting.", None, [], []),
    ("athienou-halloumi", "Athienou halloumi demonstrations", "Halloumi making", "Athienou", "24524002", "For groups all year, by request",
     "Halloumi demonstrations and tastings for groups, run by Athienou Municipality at the restored house of Father Kallinikos Stavrovouniotis.", None, [], []),
    ("petros-nicolaou", "Petros Nicolaou", "Basket weaving and halloumi", "Choirokoitia", "99205833", "By request",
     "Folk basket weaving and halloumi making in a traditional house in Choirokoitia, using the baskets halloumi was once made in.", None, [], []),
    ("cyprus-art-retreat", "Cyprus Art Retreat", "Art workshops", "Vavatsinia", "99893354", "Monday to Friday and Sunday 09:00 to 17:00, Saturday 09:00 to 21:00",
     "One-day workshops and longer retreats in Agioi Vavatsinias that mix nature, arts and crafts and food. In English, Greek and French.", None, [], []),
    ("lumina-botanical-gardens", "Lumina Botanical Gardens", "Herb workshops", "Kornos", "99973631", "By request",
     "A botanical garden at Kornos with hands-on herb and plant activities.", ("w1222771628", 34.931137, 33.388868),
     [{"n": "Oil distillation", "line": "A demonstration of distilling oils from plants"}, {"n": "Herb and plant workshops", "line": "Crafts, decorations and natural cosmetics made from herbs"}], []),
    ("ktima-christoudia", "Ktima Christoudia", "Family winery", "Kato Drys", "99034828", "Daily 09:00 to 17:00",
     "A family winery in the hills at Kato Drys, near Lefkara, with tastings among the vines and a small museum of village products.", ("n5022810522", 34.843029, 33.29163),
     [{"n": "Wine tasting", "line": "Two, four or all nine of their wines"}, {"n": "Winery tour", "line": "On request, for four or more, with a short behind-the-scenes film"},
      {"n": "Village brunch", "line": "Local produce, wine sausages, eggs and their own honey, for two or more"}, {"n": "Grape harvest", "line": "Join the harvest in autumn"}],
     [{"t": "Ktima Christoudia: wine tours and tastings", "u": "https://www.christoudia.com/visit-us/wine-tours-tastings/"}, LTB_FOOD]),
    ("ktima-dafermou", "Ktima Dafermou", "Wine and spirit tasting", "Pano Lefkara", "70008373", "By request",
     "Cypriot wine and spirit tastings in Lefkara.", None, [], []),
    ("ecophysis", "EcoPhysis Bee and Nature Centre", "Beekeeping", "Vavla", "99171405", "Tuesday to Sunday 09:00 to 17:00, more hours by request",
     "Bees, honey and wild herbs in Vavla, one of rural Larnaka's honey villages.", ("n4811373622", 34.840338, 33.275851),
     [{"n": "Beekeeper for a day", "line": "Bees and beekeeping", "len": "2 to 3 hours"}, {"n": "Wild plant walk", "line": "A guided walk collecting wild plants and herbs", "len": "2 to 3 hours"},
      {"n": "Candle making", "line": "Natural candles from beeswax and fresh herbs", "len": "2 hours"}, {"n": "Honey tasting", "line": "Honey and a farmer's picnic outdoors", "len": "1 hour"},
      {"n": "Kids' bee parties", "line": "Games and the life of bees", "len": "Up to 5 hours"}],
     [{"t": "EcoPhysis: activities", "u": "https://ecophysiscy.com/index.php/en/activities"}, LTB_FOOD]),
    ("oros-maxaira", "Oros Maxaira", "Beekeeping", "Melini", "25622305", "Monday to Friday 08:00 to 16:00, weekends by reservation",
     "Guided beekeeping and honey tours in Melini, with honey tastings.", None, [], [LTB_FOOD]),
    ("ermi-sweets", "Ermi Traditional Sweets", "Traditional sweets", "Vavatsinia", "99682817", "Daily 07:00 to 16:00",
     "Over 40 spoon sweets, jams, fig pies and soutzoukos made the traditional way in Agioi Vavatsinias. Tour the kitchen and taste.", None, [], [LTB_FOOD]),
    ("lefkara-loukoumi", "Lefkara Loukoumi Factory (Ta Oraia Lefkara)", "Loukoumi", "Pano Lefkara", "24342525", "Daily 07:00 to 18:00",
     "Loukoumi made in Lefkara, with demonstrations and tastings.", None, [], []),
    ("madratzi-tis-yiayias", "To Madratzi tis Yiayias", "Traditional delicacies", "Kato Drys", "97807307",
     "Daily 09:00 to 13:00 and 15:00 to 19:00 in summer, 09:00 to 13:00 and 14:30 to 16:30 in winter",
     "Handmade sweet and savoury delicacies from old family recipes, made and tasted in Kato Drys.", None, [], []),
    ("rouvis-lace-silver", "Rouvis Lace and Silver", "Lace and silver", "Pano Lefkara", "24342559", "09:00 to 18:00",
     "Lefkara's two crafts in one place: hand-embroidered lace and silverwork.", None, [], []),
    ("lefkara-handicraft-centre", "Lefkara Handicraft Centre", "Lace and crafts", "Pano Lefkara", "24342822", "For organised groups, by request",
     "Lace and craft demonstrations in Lefkara for organised groups.", None, [], []),
    ("demetris-stafylaris", "Demetris Stafylaris", "Silversmith", "Pano Lefkara", "99526577", "Mornings by request, afternoons 16:00 to 19:30",
     "A Lefkara silversmith working in the village's tradition of fine silverwork, including filigree.", None, [], []),
    ("marina-xenofontos", "Marina Xenofontos", "Handmade pasta", "Agios Theodoros", "99909042", "By request",
     "Demonstrations of makaronia tis smilas, the thin handmade pasta that carries an EU protected name.", None, [], []),
    ("theodora-demetrou", "Theodora Demetrou", "Handmade pasta", "Maroni", "99782951", "By request",
     "Demonstrations of traditional handmade pasta in Maroni.", None, [], []),
    ("louiza-constantinou", "Louiza Constantinou", "Pottery", "Kornos", "99781458", "By request",
     "A Kornos potter continuing the village's clay tradition. Visits by request.", None, [], []),
    ("kornos-pottery-coop", "Kornos Pottery Co-op", "Pottery", "Kornos", "22533712", "10:00 to 13:00, more hours by request",
     "The village potters of Kornos, known for its handmade clay pottery.", None, [], []),
    ("stelios-christou", "Stelios Christou", "Icon painting", "Kornos", "22533293", "Daily 07:30 to 13:00 and 15:00 to 19:00",
     "A Byzantine icon painter at work in Kornos.", None, [], []),
    ("george-leonidas", "George Leonidas", "Icon painting", "Kornos", "99901124", "By request",
     "A Byzantine icon painter in Kornos. Visits by request.", None, [], []),
    ("ktima-erokritos", "Ktima Erokritos", "Olive mill", "Choirokoitia", "99172691", "Monday to Saturday 08:00 to 17:00, Sunday by appointment",
     "A working olive mill at Choirokoitia: follow olives to oil and paste, then taste. Fully accessible.", None, [], [LTB_FOOD]),
    ("terra-oliva", "Terra Oliva Bio Olive Farm", "Olive farm", "Pano Lefkara", "99409223", None,
     "Olive groves and fruit orchards near Lefkara. Walk the grounds, learn how olives are grown and taste in the farm shop.", ("n6497700287", 34.872946, 33.293568), [], [LTB_FOOD]),
]

out = []
for i, n, cat, vil, ph, hrs, line, pin, offers, extra in M:
    srcs = [] if i in ("ktima-erokritos", "terra-oliva") else [LTB]  # these two are on the food page only
    for x in extra:
        if x not in srcs: srcs.append(x)
    town = TOWN.get(vil, vil)
    if pin:
        oid, la, lo = pin
        ll, pr, note = [la, lo], "osm", "From OpenStreetMap."
    else:
        oid, ll, pr = VID[vil], V[vil], "approx"
        note = f"The pin is the centre of {town}. Call ahead for directions."
    srcs.append({"t": OSM, "u": osm_url(oid)})
    r = {"i": f"mk-{i}", "k": "activity", "maker": True, "cat": cat, "n": n, "tw": town, "ll": ll, "pr": pr, "ph": ph, "desc": line, "srcs": srcs, "pinNote": note}
    if hrs: r["hrs"] = hrs
    if vil in PLACE: r["place"] = PLACE[vil]
    if offers: r["offers"] = offers
    for s in (line, n, cat, hrs or "", *[json.dumps(o) for o in offers]):
        assert "—" not in s, i
    out.append(r)
assert len({r["i"] for r in out}) == len(out)
json.dump({"note": "Built by scripts/data/build_makers.py from the Larnaka Tourism Board's lists and makers' own pages.", "checked": "2026-12-03", "items": out},
          open("data/makers.json", "w"), ensure_ascii=False, indent=1)
print(len(out), "makers,", sum(1 for r in out if r["pr"] == "osm"), "with their own pin,", sum(1 for r in out if "offers" in r), "with offers")
