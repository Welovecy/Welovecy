#!/usr/bin/env python3
"""
The place index: every official town, village and municipal district in the government-controlled areas
(Statistical Service code list, December 2026 edition, reconciled in data/source/geo/towns_villages.csv),
plus the names visitors actually use. One place, one code, every spelling.

Display names are the names people know (Limassol, Paphos, Ayia Napa, Protaras), never relabelled to the
official spelling; official and Greek names are understood, not shown as the label (Dami, 8 Dec 2026).

Writes data/place_index.json. Nothing on the site shows it yet: search, the planner and Aphrodite join later.
Run: python3 scripts/data/build_place_index.py
"""
import collections, csv, json, re, statistics, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GEO = ROOT / "data" / "source" / "geo"

# The name on screen, where it differs from the official English spelling.
DISPLAY = {
    "Lefkosia": "Nicosia", "Lemesos": "Limassol", "Larnaka": "Larnaca", "Pafos": "Paphos", "Agia Napa": "Ayia Napa",
    "Poli Chrysochous": "Polis", "Pegeia": "Peyia", "Voroklini": "Oroklini", "Pano Platres": "Platres",
    "Lakatameia": "Lakatamia", "Egkomi": "Engomi", "Aglangia / Aglantzia": "Aglantzia", "Lakkia (Latsia)": "Latsia",
    "Kalopanagiotis": "Kalopanayiotis", "Idalion": "Dali", "Chlorakas": "Chloraka", "Kition - Kiti": "Kiti", "Perivolia": "Pervolia",
}
# Other spellings on our own records and in common use, by official name. Reviewed by hand, 8 Dec 2026.
SPELLINGS = {
    "Germasogeia": ["Yermasoyia", "Germasoyia"], "Geroskipou": ["Yeroskipou", "Paralia Geroskipou"], "Lakatameia": ["K. Lakatamia", "Kato Lakatameia"],
    "Aglangia / Aglantzia": ["Aglanzia", "Aglanatzia"], "Strovolos": ["Strovoos"], "Lythrodontas": ["Lythrodondas", "Lytrhodontas"],
    "Pera Chorio": ["Pera Chorio Nisou", "Pera Chorio Nisoy", "Pera Chorio Nisouy", "Pano Ch. Nisou"], "Alampra": ["Alambra", "Alamapra"],
    "Kato Deftera": ["Kato Devtera", "Kato Devera"], "Pano Deftera": ["Pano Devtera"], "Palaiometocho": ["Paliometocho"],
    "Temvria": ["Tebria"], "Kampi": ["Kambi"], "Kato Moni": ["K. Moni"], "Agios Tychonas": ["Agios Tychon"],
    "Chandria": ["Chantria"], "Kato Polemidia": ["K.Polemidia"], "Pano Platres": ["P.Platres"], "Apesia": ["Apaisia"],
    "Mouttagiaka": ["Mouttagiaka-lemesos"], "Omodos": ["Omodos-lemesos", "Plateia Omodous"], "Lemesos": ["Lemesos Lemesos"],
    "Souni-Zanakia": ["Souni", "Souni Zanatsia"], "Anglisides": ["Agklisides"], "Alethriko": ["Alefthriko"], "Kato Lefkara": ["Kato Levkara"],
    "Kritou Tera": ["Kritou Terra"], "Kato Akourdaleia": ["K. Akourdalia"], "Pano Akourdaleia": ["P. Akourdalia"],
    "Pafos": ["Pahos", "K Pafos", "Kato Pafos"], "Poli Chrysochous": ["Polis Chryschous", "Polis Chrysochous"], "Letymvou": ["Letybou"],
    "Neo Chorio": ["Neo Chorio Paphou"], "Pegeia": ["Pegeia Pafos"], "Acheritou": ["Acheriou"], "Pano Panagia": ["Panagia"],
    "Drouseia": ["Drousia-Paphos", "Drousia", "Droushia"], "Trachoni": ["Trachon I"], "Dromolaxia - Meneou": ["Dromolaxia", "Meneou"],
    "Chlorakas": ["Chloraka"], "Choirokoitia": ["Choirokitoia", "Khirokitia"], "Monagroulli": ["Monagrouli"], "Laneia": ["Lania"],
    "Palodeia": ["Palodia"], "Trachypedoula": ["Trachipedoula"], "Choulou": ["Houlou"], "Avdimou": ["Avdimou-lemesos"],
    "Pera": ["Pera Orinis"], "Agios Ioannis (Lefkosias)": ["Agios Ioannis Malountas"], "Agios Ioannis (Lemesou)": ["Agios Ioannis Agrou"],
    "Empa": ["Eba"], "Lempa": ["Leba"], "Kampia": ["Kabia"], "Kampos": ["Kabos"], "Lympia": ["Lybia"], "Ineia": ["Innia"],
}
# Names with the qualifier written without brackets: "Vasa Koilaniou" is "Vasa (Koilaniou)".
# Popular names that are not official units, and the official place each lies in. `sure` False = the commonly
# stated answer, waiting for an official source (research task 2, 8 Dec 2026). Never shown as fact until sure.
POPULAR = [
    ("Protaras", "Paralimni", "Famagusta", "resort", False), ("Pernera", "Paralimni", "Famagusta", "resort", False),
    ("Kapparis", "Paralimni", "Famagusta", "resort", False), ("Coral Bay", "Pegeia", "Paphos", "resort", False),
    ("Kolpos Ton Korallion", "Pegeia", "Paphos", "resort", False), ("Kato Paphos", "Pafos", "Paphos", "quarter", True),
    ("Latchi", "Neo Chorio", "Paphos", "resort", False), ("Potamos Germasogeias", "Germasogeia", "Limassol", "resort", False),
    ("Zakaki", "Lemesos", "Limassol", "quarter", True), ("Anavargos", "Pafos", "Paphos", "quarter", True),
    ("Larnaca Airport", "Dromolaxia - Meneou", "Larnaca", "airport", False), ("Dasaki Achnas", "Achna", "Famagusta", "settlement", False),
]

def fold(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"\s+", " ", re.sub(r"[^a-z ]", " ", s)).strip()

def main():
    rows = list(csv.DictReader(open(GEO / "towns_villages.csv", encoding="utf-8-sig")))
    assert len(rows) == 406 and len({r["cystat_code"] for r in rows}) == 406
    # Kalopanagiotis: the workbook marks it partly occupied, yet the official tourism register licenses 20 businesses
    # there. Included, with the note. The other 26 held exceptions stay out until each has an official source.
    held = list(csv.DictReader(open(GEO / "exceptions_held.csv", encoding="utf-8-sig")))
    kal = next(h for h in held if h["name_en"] == "Kalopanagiotis")
    rows.append({"id": "R407", "name_en": "Kalopanagiotis", "name_el": "", "other_names": "Kalopanayiotis", "district": "Nicosia", "type": "community",
                 "governed_by": "", "municipal_district": "", "cluster": "", "cystat_code": kal["cystat_code"], "flag": "",
                 "notes": "Marked partly occupied in the CYSTAT workbook; licensed tourist village in the official register. Included 8 Dec 2026."})
    by_name = collections.defaultdict(list)
    for r in rows: by_name[r["name_en"]].append(r)
    for k in list(DISPLAY) + list(SPELLINGS): assert k in by_name, k
    places, names = [], collections.defaultdict(set)   # folded name -> set of codes
    for r in rows:
        official = r["name_en"]
        base, qual = re.match(r"^(.*?)(?:\s*\((.*)\))?$", official).groups()
        shown = DISPLAY.get(official) or (base if len(by_name) and sum(1 for x in rows if re.sub(r"\s*\(.*\)$", "", x["name_en"]) == base) == 1 else official)
        alts = {official, base, shown, *[x for x in r["other_names"].split("|") if x], *SPELLINGS.get(official, [])}
        if qual: alts.add(f"{base} {qual}")
        if r["name_el"]: alts.add(r["name_el"])
        p = {"c": r["cystat_code"], "n": shown, "o": official, "d": r["district"], "t": {"municipality_seat": "seat", "municipal_district": "district", "community": "community"}[r["type"]]}
        if r["name_el"]: p["el"] = r["name_el"]
        m = r["governed_by"]
        if m.endswith(" Municipality"): p["m"] = m[: -len(" Municipality")]
        if r["flag"]: p["f"] = r["flag"]
        p["a"] = sorted(a for a in alts if a and a != shown)
        places.append(p)
        for a in alts | {shown}:
            if a and fold(a): names[fold(a)].add(p["c"])
    code = {p["o"]: p["c"] for p in places}
    popular = []
    for n, inside, district, kind, sure in POPULAR:
        c = next(p["c"] for p in places if p["o"] == inside and p["d"] == district)
        popular.append({"n": n, "in": c, "k": kind, **({} if sure else {"unsure": True})})
        names[fold(n)].add(c)
    for row in csv.DictReader(open(GEO / "quarters.csv", encoding="utf-8")):
        if fold(row["name_en"]) not in names: names[fold(row["name_en"])].add(row["parent_code"])  # an official quarter is its municipal district
    # a centre for distance sums only, from our own pins: an estimate, never drawn as the village's position
    biz = json.load(open(ROOT / "data" / "businesses.json", encoding="utf-8"))
    AREA = {"limassol": "Limassol", "nicosia": "Nicosia", "paphos": "Paphos", "akamas": "Paphos", "larnaca": "Larnaca", "protaras": "Famagusta", "ayianapa": "Famagusta"}
    pc = {p["c"]: p for p in places}
    pins, tagged, loose = collections.defaultdict(list), 0, collections.Counter()
    for b in biz:
        t = b.get("tw")
        if not t or t == "Not specified": loose["(no town on the record)"] += 1; continue
        cs = names.get(fold(t), set())
        if len(cs) > 1:
            d = AREA.get(b.get("d"))
            cs = {c for c in cs if pc[c]["d"] == d} if d else set()
        if len(cs) != 1: loose[t] += 1; continue
        tagged += 1
        if b.get("ll") and b.get("pr") != "area": pins[next(iter(cs))].append(b["ll"])
    for c, ll in pins.items():
        if len(ll) >= 3: pc[c]["e"] = [round(statistics.median(x[0] for x in ll), 4), round(statistics.median(x[1] for x in ll), 4)]
    amb = {k: sorted(v) for k, v in names.items() if len(v) > 1}
    out = {
        "note": "Built by scripts/data/build_place_index.py. c code, n name on screen, o official name, d district, t type, m municipality, a other spellings, e centre estimate from our pins (sums only), f flag.",
        "checked": "2026-12-08", "source": {"t": "Statistical Service of Cyprus: Statistical Codes of Municipalities, Communities and Quarters, 2026", "u": "https://www.cystat.gov.cy/en/StaticPage?id=1132"},
        "places": sorted(places, key=lambda p: p["c"]), "popular": popular,
        "names": {k: sorted(v) for k, v in sorted(names.items())},
        "unmapped": dict(sorted(loose.items())),
    }
    json.dump(out, open(ROOT / "data" / "place_index.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(f"{len(places)} places, {len(popular)} popular names, {len(names)} spellings ({len(amb)} shared by two places), {tagged} of {len(biz)} records placed, {sum(loose.values())} loose under {len(loose)} names, {sum(1 for p in places if 'e' in p)} centres")

if __name__ == "__main__":
    main()
