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
    # confirmed by the Statistical Service's own list of localities (the Toponyms sheet of the code workbook)
    ("Protaras", "Paralimni", "Famagusta", "resort", True), ("Coral Bay", "Pegeia", "Paphos", "resort", True),
    ("Kolpos Ton Korallion", "Pegeia", "Paphos", "resort", True), ("Latchi", "Poli Chrysochous", "Paphos", "resort", True),
    ("Latsi", "Poli Chrysochous", "Paphos", "resort", True), ("Baths of Aphrodite", "Neo Chorio", "Paphos", "landmark", True),
    ("Vrysoulles", "Acheritou", "Famagusta", "settlement", True), ("Dasaki Achnas", "Achna", "Famagusta", "settlement", True),
    ("Amathous", "Agios Tychonas", "Limassol", "landmark", True), ("Governor's Beach", "Pentakomo", "Limassol", "beach area", True),
    ("Saittas", "Moniatis", "Limassol", "locality", True), ("Filagra", "Moniatis", "Limassol", "locality", True),
    ("Moni Kykkou", "Tsakistra", "Nicosia", "landmark", True), ("Agios Neophytos", "Tala", "Paphos", "landmark", True),
    ("Dekeleia", "Xylotymvou", "Larnaca", "locality", True), ("Fasouri", "Asomatos", "Limassol", "locality", True),
    # official quarters of their town
    ("Kato Paphos", "Pafos", "Paphos", "quarter", True), ("Zakaki", "Lemesos", "Limassol", "quarter", True), ("Anavargos", "Pafos", "Paphos", "quarter", True),
    # the commonly stated answer, waiting for an official source
    ("Pernera", "Paralimni", "Famagusta", "resort", False), ("Kapparis", "Paralimni", "Famagusta", "resort", False),
    ("Potamos Germasogeias", "Germasogeia", "Limassol", "resort", False), ("Larnaca Airport", "Dromolaxia - Meneou", "Larnaca", "airport", False),
]

# How people write the popular names, in Latin and Greek letters.
POPULAR_SPELL = {
    "Protaras": ["Πρωταράς", "Protara"], "Coral Bay": ["Κόλπος Κοραλλίων", "Kolpos Ton Korallion", "Coral Beach"], "Latchi": ["Latsi", "Lachi", "Λατσί", "Λατχί"],
    "Pernera": ["Περνέρα"], "Kapparis": ["Κάππαρης", "Kaparis"], "Kato Paphos": ["Kato Pafos", "Κάτω Πάφος"], "Baths of Aphrodite": ["Λουτρά της Αφροδίτης", "Loutra Afroditis"],
    "Governor's Beach": ["Governors Beach", "Ακτή του Κυβερνήτη"], "Potamos Germasogeias": ["Potamos Yermasoyias", "Ποταμός Γερμασόγειας"],
    "Larnaca Airport": ["Larnaka Airport", "Αεροδρόμιο Λάρνακας"], "Vrysoulles": ["Βρυσούλλες"], "Dasaki Achnas": ["Δασάκι Άχνας"], "Amathous": ["Amathus", "Αμαθούς"],
    "Saittas": ["Σαϊττάς"], "Zakaki": ["Ζακάκι"], "Dekeleia": ["Dhekelia", "Δεκέλεια"],
}
SKIP_POPULAR = {"Kolpos Ton Korallion", "Latsi"}  # spellings of another popular name, not names of their own

def fold(s):
    """A name as the index keys it: no accents, case or punctuation, in Latin or Greek letters."""
    s = "".join(ch for ch in unicodedata.normalize("NFD", s) if not unicodedata.combining(ch)).lower().replace("ς", "σ")
    return re.sub(r"\s+", " ", re.sub(r"[^a-zα-ω ]", " ", s)).strip()

def main():
    rows = list(csv.DictReader(open(GEO / "towns_villages.csv", encoding="utf-8-sig")))
    assert len(rows) == 406 and len({r["cystat_code"] for r in rows}) == 406
    # Kalopanagiotis: the workbook marks it partly occupied, yet the official tourism register licenses 20 businesses
    # there. Included, with the note. The other 26 held exceptions stay out until each has an official source.
    held = list(csv.DictReader(open(GEO / "exceptions_held.csv", encoding="utf-8-sig")))
    kal = next(h for h in held if h["name_en"] == "Kalopanagiotis")
    rows.append({"id": "R407", "name_en": "Kalopanagiotis", "name_el": "Καλοπαναγιώτης", "other_names": "Kalopanayiotis", "district": "Nicosia", "type": "community",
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
        for sp in [n] + POPULAR_SPELL.get(n, []): names[fold(sp)].add(c)
        if n in SKIP_POPULAR: continue
        popular.append({"n": n, "in": c, "k": kind, "d": district, "a": POPULAR_SPELL.get(n, []), **({} if sure else {"unsure": True})})
    for row in csv.DictReader(open(GEO / "quarters.csv", encoding="utf-8")):
        for nm in (row["name_en"], row["name_el"]):  # an official quarter is its municipal district
            if nm and fold(nm) not in names: names[fold(nm)].add(row["parent_code"])
    # the Statistical Service's own localities (Protaras, Latsi, monasteries, settlements), in Greek, each under its place
    for row in csv.DictReader(open(GEO / "toponyms.csv", encoding="utf-8")):
        k = fold(re.sub(r"\s*\(.*\)$", "", row["toponym_el"]))
        if k and k not in names and row["parent_code"] in {p["c"] for p in places}: names[k].add(row["parent_code"])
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
