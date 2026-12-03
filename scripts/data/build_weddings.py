"""Build data/wedding_venues.json from the ChatGPT staging sheet (data/work/wedding_venues_sheet.csv).

Only official municipal rows whose venue name was found on the municipality's own page
(checked by the research-check job on 2 Dec 2026) are imported. Commercial rows and anything
unverified go to data/work/wedding_review.txt for Dami. Hotels are matched to our licensed
hotel records so guests can open them.

Run: python3 scripts/data/build_weddings.py
"""
import csv, json, re, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SHEET = ROOT / "data/work/wedding_venues_sheet.csv"
OUT = ROOT / "data/wedding_venues.json"
REVIEW = ROOT / "data/work/wedding_review.txt"
CHECKED = "2026-12-02"

# Rows held back: not on the official page when we checked.
HOLD = {"Grecian Park Hotel": "not on Paralimni's English venue page on 2 Dec 2026"}

# Paralimni's page blocks our checker; Claude read it directly on 2 Dec 2026, so its rows use this URL.
URL_FIX = {"https://www.paralimni.org.cy/en/civil-weddings/": "https://www.paralimni.org.cy/en/civil-weddings/"}

# Municipal names that differ from the hotel register's (same town, same hotel).
HOTEL_ALIAS = {"Nestor Hotel": "cy-00045", "Pavlo Napa Beach Hotel": "cy-00054", "Atlantica Club Sungarden Beach Hotel": "cy-00060"}

# Venues from official pages the sheet missed.
EXTRA = [
    {"n": "Ayia Triada beach venue", "m": "Paralimni-Deryneia", "type": "beach", "src": "https://en.politis.com.cy/news/cy-news/1012988/civil-weddings-surge-in-protaras-as-bookings-reach-2028", "note": "On the sand in front of Ayia Triada church"},
    {"n": "Agrotouristic lodgement", "m": "Athienou", "type": "historic site", "src": "https://www.athienou.org.cy/en/enimerosi/politikoi-gamoi/", "note": "Ceremony in the indoor yard or inside"},
]

# Each town's wedding office, from Visit Cyprus's list of municipal offices and the towns' own pages.
TOWNS = {
    "Ayia Napa": {"id": "ayia-napa", "area": "ayianapa", "tel": "+357 23 816309", "email": "weddings@agianapa.org.cy", "hours": "Monday to Friday 11:00 to 18:00, Saturday 11:00 to 14:00, not on bank holidays", "src": "https://www.agianapa.org.cy/en/services/wedding-ceremonies-honeymoons", "towns": ["Ayia Napa", "Agia Napa"]},
    "Paralimni-Deryneia": {"id": "paralimni", "name": "Paralimni & Protaras", "area": "protaras", "tel": "+357 23 744268", "email": "marriage@paralimni.org.cy", "hours": "Office Monday to Friday 07:30 to 15:00; town hall ceremonies also at weekends and evenings", "src": "https://www.paralimni.org.cy/en/civil-weddings/", "towns": ["Protaras", "Paralimni", "Pernera"]},
    "Larnaca": {"id": "larnaca", "area": "larnaca", "tel": "+357 24 816311", "email": "civilmarriage@larnaka.com", "src": "https://www.larnaka.org.cy/en/service/civil-marriage/", "towns": ["Larnaca"]},
    "Limassol": {"id": "limassol", "area": "limassol", "tel": "+357 25 884354", "email": "weddings@limassol.org.cy", "hours": "Saturdays and out of hours for an extra charge", "src": "https://www.limassol.org.cy/en/civil-weddings", "towns": ["Limassol"]},
    "Paphos": {"id": "paphos", "area": "paphos", "tel": "+357 26 822350", "email": "civil.marriages@pafos.org.cy", "src": "https://pafos.org.cy/wp-content/uploads/2026/01/Wedding-venues-guide-2026.pdf", "also": "Also hotels, yachts in Paphos harbour, beaches and private villas, wineries and estates.", "towns": ["Paphos"]},
    "Akamas (Peyia)": {"id": "peyia", "name": "Peyia & Coral Bay", "area": "paphos", "tel": "+357 26 621113", "email": "info@akamasmunicipality.org.cy", "hours": "Monday to Friday, not on public holidays", "src": "https://akamasmunicipality.org.cy/en/civil-weddings/", "also": "Also a chapel, hotels, beaches and a spot near the sea caves.", "towns": ["Peyia", "Coral Bay"]},
    "Polis Chrysochous": {"id": "polis", "name": "Polis & Latchi", "area": "akamas", "tel": "+357 26 321321", "email": "info@polis.org.cy", "src": "https://www.polis.org.cy/en/ceremony-venues", "towns": ["Polis", "Latchi"]},
    "Nicosia": {"id": "nicosia", "area": "nicosia", "tel": "+357 22 797238", "email": "civilmarriages@nicosiamunicipality.org.cy", "src": "https://www.nicosia.org.cy/en-GB/municipality/civil-marriages/", "also": "Also other municipal venues, function halls and hotels in the city, for an extra charge.", "towns": ["Nicosia"]},
    "Athienou": {"id": "athienou", "area": "larnaca", "tel": "+357 24 811370", "email": "mail@athienou.org.cy", "src": "https://www.athienou.org.cy/en/enimerosi/politikoi-gamoi/", "towns": ["Athienou"]},
}

# Venues that say on their own website that they host weddings (category "commercial" in the sheet).
# Checked 2 Dec 2026 by the research-check job: page loads, the space is named, weddings are offered.
# Area is where the venue is; biz links our register record. Zappeion Palace held: its page returned 404.
COMMERCIAL = {
    "Almyra": {"area": "Paphos", "biz": "cy-02966"},
    "Elysium": {"area": "Paphos", "biz": "cy-02979", "name": "Elysium Beach Resort"},
    "Anassa": {"area": "Latchi (Neo Chorio)", "biz": "cy-03548"},
    "Columbia Beach Resort": {"area": "Pissouri", "biz": "cy-01716"},
    "Ktima Alassos": {"area": "Lemba, Paphos", "biz": "cy-03481"},
    "Vasilias Nikoklis Inn": {"area": "Nikoklia, Paphos", "biz": "cy-02996"},
    "Paliomonastiro": {"area": "Peyia", "biz": "cy-03399"},
    "L’Château": {"area": "Tala, Paphos", "name": "L'Château"},
    "OZEA": {"area": "Sea caves, Peyia"},
    "Atlantida Beach": {"area": "Geroskipou, Paphos", "biz": "cy-02869"},
    "Santa Irini": {"area": "Pervolia, Larnaca"},
    "Ktima Christoudia": {"area": "Kato Drys, Larnaca"},
    "Lemon Park": {"area": "Latsia, Nicosia", "biz": "cy-02227"},
    "AMARA": {"area": "Limassol", "name": "Amara"},
    "Mountain City": {"area": "Korfi, Limassol hills"},
    "Ayia Napa Marina": {"area": "Ayia Napa"},
    "Thalassines Villas": {"area": "Ayia Thekla, Ayia Napa"},
    "Arkastis": {"area": "Dasaki Achnas"},
}
COMMERCIAL_HOLD = {"Zappeion Palace (Ζάππειον Παλάς)": "venue website returned 404 on 2 Dec 2026"}

KIND = {"town hall": "Town hall", "beach": "Beach", "garden": "Garden", "historic site": "Historic", "hotel": "Hotel", "restaurant/events venue": "Venue", "chapel": "Chapel"}
OUTDOOR = {"beach", "garden"}
INDOOR = {"town hall"}
HOTEL_WORDS = {"hotel", "resort", "spa", "suites", "village", "beach", "and", "the", "club"}


# Wedding planners (Dami agreed 3 Dec 2026). Facts from each planner's own website, read 3 Dec 2026; no ratings, prices or deposits.
PLANNERS = [
    {"id": "veniz-events", "n": "Veniz Events", "base": "Larnaca", "what": "Planning, decoration, flowers, lighting, equipment, fireworks and singers", "web": "https://weddingincyprusveniz.com/"},
    {"id": "paphos-weddings-made-easy", "n": "Paphos Weddings Made Easy", "base": "Paphos", "what": "Planning with photography, video, DJ, decorations, cake and flowers, all in house", "web": "https://paphosweddingsmadeeasy.com/services/"},
    {"id": "marry-me-cyprus", "n": "Marry Me Cyprus", "base": "Paphos", "what": "Full planning, help with the legal side, on-the-day management, vow renewals, elopements and symbolic weddings", "ph": "+357 26 323209", "web": "https://www.marrymecyprus.co.uk/"},
    {"id": "book-my-wedding-in-cyprus", "n": "Book My Wedding In Cyprus", "base": "Protaras", "what": "Weddings, proposals and vow renewals in Protaras and Ayia Napa", "ph": "+357 99 104241", "web": "https://www.bookmyweddingincyprus.com/"},
    {"id": "cyprus-weddings-ltd", "n": "Cyprus Weddings Ltd", "base": "Paralimni", "what": "Weddings and blessings, from elopements to 100 guests and more: venue, suppliers and the day itself", "web": "https://www.cyprusweddingsltd.com/"},
    {"id": "best-of-cyprus-weddings", "n": "Best of Cyprus Weddings", "base": "Peyia", "what": "Planning and design, with photography, flowers, cakes, entertainment and transport; Paphos, Limassol, Larnaca and Ayia Napa", "ph": "+357 97 806550", "web": "https://www.bestofcyprusweddings.com/"},
]

def norm(s):
    s = unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9 ]", " ", s.replace("&", " and "))


def core(s):
    return " ".join(w for w in norm(s).split() if w not in HOTEL_WORDS)


def slug(s):
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", norm(s))).strip("-")


def main():
    biz = json.loads((ROOT / "data/businesses.json").read_text())
    stays = [b for b in biz if b.get("g") in ("hotel", "apart")]
    rows = list(csv.DictReader(SHEET.open()))
    cols = list(rows[0].keys())
    venues, review, com = [], [], {}
    for r in rows:
        name, cat, muni, url = r[cols[2]].strip(), r[cols[1]].strip(), r[cols[3]].strip(), r[cols[10]].strip()
        if not name:
            continue
        if cat == "commercial":
            brand, _, space = [x.strip() for x in name.partition("–")]
            if name in COMMERCIAL_HOLD or brand not in COMMERCIAL:
                review.append(f"HELD commercial  {name} | {COMMERCIAL_HOLD.get(name, 'not in COMMERCIAL map')}")
                continue
            sp = {"n": space} if space else {}
            io = r[cols[7]].strip()
            if io in ("indoor", "outdoor", "both", "semi-outdoor"):
                sp["io"] = {"indoor": "Indoor", "outdoor": "Outdoor", "both": "Indoor and outdoor", "semi-outdoor": "Covered outdoor"}[io]
            cap = r[cols[8]].strip()
            if cap and cap != "unknown":
                sp["cap"] = cap.replace("–", " to ")
            if r[cols[6]].strip() == "yes":
                sp["civil"] = True
            com.setdefault(brand, {"urls": [], "spaces": []})
            if url not in com[brand]["urls"]:
                com[brand]["urls"].append(url)
            if sp:
                com[brand]["spaces"].append(sp)
            continue
        if cat != "civil-municipal" or muni not in TOWNS:
            review.append(f"{cat:16} {name} | {muni} | {r[cols[6]]} civil | {r[cols[8]]} | {url}")
            continue
        if name in HOLD:
            review.append(f"HELD             {name} | {muni} | {HOLD[name]}")
            continue
        venues.append({"n": name, "m": muni, "type": r[cols[5]].strip(), "src": URL_FIX.get(url, url), "note": "", "cap": r[cols[8]].strip()})
    venues += [dict(x, cap="") for x in EXTRA]
    out = []
    for v in venues:
        t = TOWNS[v["m"]]
        rec = {"id": slug(f"{t['id']} {v['n']}"), "n": v["n"], "town": t["id"], "kind": KIND.get(v["type"], "Venue"), "src": v["src"]}
        if v["type"] in OUTDOOR:
            rec["io"] = "out"
        elif v["type"] in INDOOR:
            rec["io"] = "in"
        if v["cap"].isdigit():
            rec["cap"] = int(v["cap"])
        if v["note"]:
            rec["note"] = v["note"]
        if v["type"] == "hotel":
            c = core(v["n"].split("(")[0])
            hits = [b for b in stays if b["i"] == HOTEL_ALIAS[v["n"]]] if v["n"] in HOTEL_ALIAS else [b for b in stays if b.get("tw") in t["towns"] and core(b["n"]) == c]
            if len(hits) == 1:
                rec["biz"] = hits[0]["i"]
            else:
                review.append(f"NO HOTEL MATCH   {v['n']} | {v['m']} ({len(hits)} candidates)")
        out.append(rec)
    towns = [{"id": t["id"], "name": t.get("name", k), "area": t["area"], "tel": t["tel"], "email": t["email"], "hours": t.get("hours"), "also": t.get("also"), "src": t["src"]} for k, t in TOWNS.items()]
    receptions = []
    for brand, c in com.items():
        m = COMMERCIAL[brand]
        rec = {"id": slug(brand), "n": m.get("name", brand), "area": m["area"], "src": c["urls"][0], "spaces": c["spaces"]}
        if m.get("biz"):
            if not any(b["i"] == m["biz"] for b in biz):
                raise SystemExit(f"unknown biz {m['biz']} for {brand}")
            rec["biz"] = m["biz"]
        receptions.append(rec)
    data = {"checked": CHECKED, "note": "Official municipal ceremony venues; built by scripts/data/build_weddings.py", "towns": towns, "venues": out, "receptions": receptions, "planners": PLANNERS}
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n")
    REVIEW.write_text("\n".join(review) + "\n")
    print(f"{len(out)} venues in {len(towns)} towns, {sum('biz' in v for v in out)} hotels linked, {len(receptions)} reception venues, {len(review)} rows for review")


if __name__ == "__main__":
    main()
