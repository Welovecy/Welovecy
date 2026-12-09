"""Import venue research: a venue's own page, its opening hours, and whether it is open this winter.

Usage: python3 scripts/research/import_venues.py <research_check dir[,older dir]> <file.csv> [<file.csv> ...]

Reads the 19-column "P1 venues" batches and the wider master file (the same 19 columns plus guide_name, category,
winter_status, winter_evidence_url, hours_evidence_url, tripadvisor_* and so on). A later file replaces an earlier
row for the same record. Rows without a site id are matched through data/source/research/winter_master_match.json,
which is reviewed by hand: no match there, no import, and never a new record.

Strict on purpose. A row changes the site only where a source we fetched ourselves supports it:
  link     the venue's own page loaded and carries its register phone or its name (a brand's store list counts for that brand)
  hours    all seven days given, every time found in the page's own text, nothing in the note that says hold, conflict,
           verify, duplicate, takeaway or closed, and proof it is open now: the page says all year AND the id is in
           data/work/venues_hours_ok.json (a yes from Dami or the owner), or its municipality lists it as open this winter
  Tripadvisor hours are used in one case only (Dami, 9 Dec 2026): the place is on a municipality's winter guide and we
           have no hours from its own page. They show as "Tripadvisor lists …. Call to check" and never give an open-now badge.
  winter   "open" only from a municipality's dated winter guide (WINTER_GUIDES); "closed" from the venue's own words
           on its own page (CLOSED) or from data/work/venues_local.json
  season   the months the venue says it opens, only when they are in the page's own text
  cuisine  only words that map to our own cuisine list, and only where we hold none
Otherwise Tripadvisor, Google and directory hours are leads: reported, never imported.
What Dami or an owner told us, or what we read on the venue's own dated Facebook or Instagram post in Dami's browser
(data/work/venues_local.json, with "seen" naming the post), outranks an undated page; hours with "seen" there come from
the venue's own dated post as Dami read it, and carry that as their label.
Everything else is kept in data/work/venues_held.json with the reason, and listed in data/work/venues_report.md.
Never touches a populated field: the merge in src/lib/data.ts only fills blanks.
Writes the "venues" section of data/research.json.
"""
import csv, json, os, re, sys, datetime, unicodedata

rc, files = sys.argv[1], sys.argv[2:]
COLS = ["site_id", "name", "status", "official_page_url", "official_page_type", "hours_mon", "hours_tue", "hours_wed", "hours_thu", "hours_fri",
        "hours_sat", "hours_sun", "season", "reopens", "cuisine", "evidence_url", "source_type", "checked_on", "note"]
DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
CUISINE = {"cypriot": "cypriot", "greek": "greek", "italian": "italian", "burger": "burger", "burgers": "burger", "grill": "grill", "seafood": "seafood", "fish": "seafood",
           "asian": "asian", "indian": "indian", "brunch": "brunch", "mexican": "mexican", "british": "british", "vegan": "vegan", "dessert": "dessert"}
HOLD = re.compile(r"\b(hold|conflict\w*|verify|duplicate|takeaway|closed|ambiguous|not explicitly)\b", re.I)
MONTHS = "january february march april may june july august september october november december".split()
# A municipality's own winter guide: the one dated, official statement that a place is open this winter.
WINTER_GUIDES = {
    "listed_open_winter_2026_2027": {
        "t": "Open. On the Paralimni-Deryneia Municipality's list of places open in winter 2026 to 2027.",
        "src": {"t": "Paralimni-Deryneia Municipality: Protaras Riviera winter guide 2026 to 2027 (reported by Famagusta News, 8 Dec 2026)",
                "u": "https://en.famagusta.news/local/dimos-paralimniou-deryneia-afta-einai-ta-xenodocheia-kai-ta-kentra-estiasis-pou-paramenoun-anoichta-ton-cheimona"},
        "areas": {"protaras"}, "must_say": ["winter guide", "3 hotels", "34"],
    },
}
# A venue's own words for "we are shut", and how we say it.
CLOSED = [
    (r"closed for (?:the )?winter\W+back in (\w+ \d{4})", "Closed for the winter. Back in {0}"),
    (r"closed for the season.{0,120}?back in (\w+ \d{4})", "Closed for the season. Back in {0}"),
    (r"opening first week of (\w+)", "Closed for the winter. Opening the first week of {0}"),
    (r"dinner is not available this season", "No dinner or buffet this season. The bar stays open"),
]

biz = {b["i"]: b for b in json.load(open("data/businesses.json", encoding="utf-8"))}
# each run of the research check replaces its index, so several result folders may be given, comma-separated, newest first
RCS = [(d, json.load(open(os.path.join(d, "index.json"), encoding="utf-8"))) for d in rc.split(",")]
def page(u):
    """The page's own text, as our research check saw it (rendered first, then plain fetch)."""
    for d, idx in RCS:
        for k in (f"render:{u}", u):
            r = idx.get(k)
            if not r or "error" in r: continue
            if r.get("text"): return r["text"]
            if r.get("file"):
                p = os.path.join(d, r["file"])
                if os.path.exists(p): return open(p, encoding="utf-8", errors="ignore").read()
    return None

digits = lambda s: re.sub(r"\D", "", s or "")
def phones(b):
    return {d[-8:] for d in re.findall(r"\d{8,}", re.sub(r"[ \-()]", "", (b.get("p") or "").replace("+357", ""))) if len(d) >= 8}
def fold(s):
    s = unicodedata.normalize("NFD", (s or "").lower())
    return re.sub(r"[^a-z0-9]+", " ", "".join(c for c in s if unicodedata.category(c) != "Mn")).strip()
GENERIC = {"restaurant", "cafe", "bar", "snack", "tavern", "taverna", "the", "and", "on", "beach", "ayia", "agia", "napa", "protaras", "lounge", "grill", "wine", "experience", "pub"}
def names_it(b, text):
    words = [w for w in fold(b["n"]).split() if w not in GENERIC and len(w) > 2]
    t = fold(text)
    return bool(words) and all(w in t for w in words[:2])
def times_in(span, text):
    """Every clock time in "12:00-15:30, 18:00-23:00" appears on the page, as 12:00, 12.00, 12pm or 12 pm."""
    t = text.lower().replace(" ", " ")
    for h, m in re.findall(r"(\d{2}):(\d{2})", span):
        H = int(h); h12 = H % 12 or 12
        forms = [f"{H}:{m}", f"{H:02d}:{m}", f"{H}.{m}", f"{h12}:{m}", f"{h12}.{m}", f"{h12:02d}:{m}"] + ([f"{h12}pm", f"{h12} pm", f"{h12}am", f"{h12} am", f"{h12}:00"] if m == "00" else [])
        if H == 0: forms += ["midnight", "24:00", "00:00"]
        if not any(f in t for f in forms): return False
    return True
def say(span):
    return span if span == "closed" else span.replace("-", " to ").replace(",", " and")
def hours_text(h):
    if len(set(h.values())) == 1: return f"Daily {say(h['mon'])}"
    out, i = [], 0
    names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    while i < 7:
        j = i
        while j + 1 < 7 and h[DAYS[j + 1]] == h[DAYS[i]]: j += 1
        out.append(f"{names[i]}{' to ' + names[j] if j > i else ''} {say(h[DAYS[i]])}")
        i = j + 1
    return ", ".join(out)
TA_DAYS = {"mon": "Monday", "tue": "Tuesday", "wed": "Wednesday", "thu": "Thursday", "fri": "Friday", "sat": "Saturday", "sun": "Sunday"}
def ta_text(t):
    """"Mon-Sat 12:00-23:00; Sun 12:00-22:00" as a sentence: "Monday to Saturday 12:00 to 23:00, Sunday 12:00 to 22:00"."""
    t = re.sub(r"(\d{2}:\d{2})-(\d{2}:\d{2})", r"\1 to \2", t)
    t = re.sub(r"\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)-(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b", lambda m: f"{TA_DAYS[m[1].lower()]} to {TA_DAYS[m[2].lower()]}", t)
    t = re.sub(r"\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b", lambda m: TA_DAYS[m[1].lower()], t)
    return t.replace("; ", ", ").replace("Daily", "daily")
host = lambda u: re.sub(r"^www\.", "", re.sub(r"^https?://([^/]+).*", r"\1", u))

LOCAL = json.load(open("data/work/venues_local.json", encoding="utf-8")) if os.path.exists("data/work/venues_local.json") else {}
MATCH = json.load(open("data/source/research/winter_master_match.json", encoding="utf-8")) if os.path.exists("data/source/research/winter_master_match.json") else {}
DAY = lambda iso: f"{int(iso[8:10])} {MONTHS[int(iso[5:7]) - 1].capitalize()}"
OK = set(json.load(open("data/work/venues_hours_ok.json"))) if os.path.exists("data/work/venues_hours_ok.json") else set()

# the guides themselves: the report we cite must have loaded and say what we say it says
GUIDE_OK = {}
for k, g in WINTER_GUIDES.items():
    t = (page(g["src"]["u"]) or "").lower()
    GUIDE_OK[k] = bool(t) and all(w in t for w in g["must_say"])

rows = {}  # one row per record or per unmatched name; a later file wins
order = []
for path in files:
    rs = list(csv.DictReader(open(path, encoding="utf-8-sig")))
    if not rs or list(rs[0].keys())[:19] != COLS: sys.exit(f"{path}: the first 19 columns do not match the brief")
    for r in rs:
        r["_file"] = os.path.basename(path)
        gname = (r.get("guide_name") or r["name"]).strip()
        i = r["site_id"].strip() or MATCH.get(gname) or ""
        if i == "?": i = ""
        r["_id"], r["_how"] = i, ("" if r["site_id"].strip() else "matched by hand" if i else "none")
        key = i or f"?{gname}"
        if key not in rows: order.append(key)
        rows[key] = r

doc = json.load(open("data/research.json", encoding="utf-8"))
doc["venues"] = {}
venues, held, report, nomatch, leads = doc["venues"], {}, [], [], []
for key in order:
    r = rows[key]; i = r["_id"]; b = biz.get(i)
    gname = (r.get("guide_name") or r["name"]).strip()
    why, got = [], {}
    ws = (r.get("winter_status") or "").strip()
    if not b:
        nomatch.append((gname, ws, r.get("hours_evidence_url") or r.get("winter_evidence_url") or "", "we may hold it under another name: for Dami" if MATCH.get(gname) == "?" else "no record of ours"))
        continue
    stay = b["g"] in ("hotel", "apart")
    if stay and r.get("category") != "hotel": report.append(f"- **{i} {r['name']}**: a place to stay, not a venue. Skipped."); continue
    loc = LOCAL.get(i, {})
    note = r["note"] + " " + (r.get("hours_note") or "")
    # the venue's own page: the row's official page, or the own page its hours or closure came from
    own_hours = r.get("hours_source_type") == "own_page" and (r.get("hours_evidence_url") or "").startswith("https://")
    own_winter = r.get("winter_source_type") == "own_page" and (r.get("winter_evidence_url") or "").startswith("https://")
    url = r["official_page_url"] or (r["hours_evidence_url"] if own_hours else "") or (r["winter_evidence_url"] if own_winter else "") or loc.get("page", "")
    ev = r["evidence_url"] if r["source_type"] == "own_page" and r["evidence_url"] else url
    own = url.startswith("https://") and (r["source_type"] == "own_page" or own_hours or own_winter or bool(loc.get("page")))
    urls = {url, ev} | ({r["hours_evidence_url"]} if own_hours else set()) | ({r["winter_evidence_url"]} if own_winter else set())
    text = "\n".join(t for t in (page(u) for u in sorted(urls) if u) if t) if own else ""
    if own and not text.strip(): why.append("the page did not load in our check")
    if own and text.strip() and not stay:
        match_phone = any(p in digits(text) for p in phones(b))
        if match_phone or names_it(b, text):
            got["w"] = url; got["wt"] = r["official_page_type"] or "website"
            got["by"] = "phone" if match_phone else "name"
        else: why.append("the page names neither the venue nor its register phone")
    elif not own and not stay and r["status"] == "not_found": why.append({"lead_only": "directory lead only, no own page", "official": "official listing only, no own page"}.get(r["source_type"], "no own page found"))

    # this winter, from the municipality's own guide
    g = WINTER_GUIDES.get(ws)
    if g:
        if not GUIDE_OK[ws]: why.append("winter listing held: the report of the guide did not load or does not say what we cite")
        elif b["d"] not in g["areas"]: why.append(f"winter listing held: the guide covers another area than this record ({b['d']})")
        else: got["winter"] = {"open": True, "t": g["t"]}; got["wsrc"] = g["src"]
    listed = bool(got.get("winter"))

    h = loc.get("hours") or {d: r[f"hours_{d}"].strip() for d in DAYS}
    yes = i in OK or bool(loc.get("pause")) or listed
    if any(h.values()) and not stay:
        if loc.get("hours") and loc.get("seen"):
            # hours Dami or the owner read off the venue's own dated post and passed on: no page of ours to check them against
            got["hrs"] = hours_text(h); got["label"] = loc["seen"]
        elif "w" not in got: why.append("hours not used: the venue's page is not confirmed")
        elif not all(h.values()): why.append("hours not used: not all seven days given")
        elif loc.get("hold_hours"): why.append("hours held: " + loc["hold_hours"])
        elif HOLD.search(note) and not loc.get("hours"): why.append(f"hours held: the note flags it ({HOLD.search(note).group(0).lower()})")
        elif not all(times_in(v, text) for v in set(h.values()) if v != "closed"): why.append("hours held: the times are not in the page's own text")
        elif not yes: why.append(f"hours ready ({hours_text(h)}), waiting for proof it is open this winter" if r["season"] != "all_year" else f"hours ready ({hours_text(h)}), waiting for a yes: its website says all year, but the page carries no date")
        else: got["hrs"] = hours_text(h)

    # Tripadvisor's hours, only for a place its municipality lists as open this winter and only when we have nothing better
    # (Dami, 9 Dec 2026): shown as Tripadvisor's, with "call to check", and never read as open now
    ta, tan = (r.get("tripadvisor_hours") or "").strip(), r.get("tripadvisor_note") or ""
    if ta and listed and not got.get("hrs"):
        if re.search(r"conflict|anomal|differs|do not use", tan, re.I): why.append(f"Tripadvisor hours not used ({ta}): " + tan.split(". ")[-1].strip().lower())
        else:
            got["hrs"] = f"Tripadvisor lists {ta_text(ta)}. Call to check"
            got["label"] = f"Tripadvisor, {DAY(r.get('tripadvisor_checked_on') or r['checked_on'])}"
            got["ta"] = r.get("tripadvisor_url") or ""
    elif ta: leads.append(f"- {i} {b['n']}: Tripadvisor says {ta} ({tan.split('. ')[-1].strip() or 'lead only'})")

    # closed, in the venue's own words
    if "w" in got and (r["season"] == "closed_winter" or ws == "closed_winter"):
        flat = re.sub(r"\s+", " ", text.lower())
        hit = next(((m, say_) for rx, say_ in CLOSED for m in [re.search(rx, flat)] if m), None)
        rng = re.search(r"\b(" + "|".join(MONTHS) + r")\b\s*(?:-|–|to|until|through)\s*\b(" + "|".join(MONTHS) + r")\b", flat)
        if hit:
            got.pop("hrs", None)
            got["season"] = hit[1].format(*[" ".join(w.capitalize() if w in MONTHS else w for w in x.split()) for x in hit[0].groups()])
            got["winter"] = {"open": False, "t": got["season"]}; got.pop("wsrc", None)
        elif rng: got["season"] = f"Open {rng.group(1).capitalize()} to {rng.group(2).capitalize()}"
        else: why.append("closure held: the words are not on the venue's own page as we read it")
    # what Dami or the owner told us outranks a page with no date on it
    if loc.get("winter") == "open" and loc.get("seen"):
        # the venue's own dated posts this winter, read by us: as good as a guide for that one place
        got["winter"] = {"open": True, "t": f"Open. {loc['seen']}"}
    if loc.get("winter") == "closed":
        got.pop("hrs", None)
        got["season"] = loc.get("text") or ("Closed for the winter" + (f". Opens again in {loc['reopens']}" if loc.get("reopens") else ""))
        got["label"] = loc.get("seen") or f"checked by We Love Cyprus, {DAY(loc['sd'])}"
        got["winter"] = {"open": False, "t": got["season"]}; got.pop("wsrc", None)
        why[:] = [w for w in why if not w.startswith("hours")]
    if loc.get("pause") and got.get("hrs"):
        a, z = loc["pause"]["from"], loc["pause"]["to"]
        got["pause"] = {"to": z, "t": f"Closed for {loc['pause'].get('why', 'a break')} from {DAY(a)} to {DAY(z)} {z[:4]}. Other days {got['hrs'][0].lower() + got['hrs'][1:]}", "label": f"checked by We Love Cyprus, {DAY(loc['sd'])}"}
    if r["cuisine"] and "w" in got and not b.get("cz"):
        cz = sorted({CUISINE[c] for c in (fold(x) for x in re.split(r"[;,/]| and ", r["cuisine"])) if c in CUISINE})
        if cz: got["cz"] = cz
        else: why.append(f"cuisine not used: '{r['cuisine']}' is not in our list")
    if b.get("ll") and not stay:
        k = tuple(b["ll"]); other = next((x["i"] for x in biz.values() if x["i"] != i and x.get("ll") and tuple(x["ll"]) == k and x["g"] == b["g"]), None)
        if other: why.append(f"shares its pin with {other} ({biz[other]['n']}): possible duplicate, for Dami")
    if re.search(r"vs register|differs from register|differ from register", note): why.append("register phone or address differs from the venue's page: " + r["note"].split(". ")[0])
    if r["_how"] == "matched by hand" and fold(b["n"]) != fold(gname): got["as"] = gname
    if got.get("w") or got.get("winter") or got.get("season"):
        if got.get("w"): got["src"] = {"t": f"{b['n']}: own {'website' if got['wt'] == 'website' else got['wt'].capitalize() + ' page'}", "u": ev or url}
        got["sd"] = r.get("winter_checked_on") or r["checked_on"]
        venues[i] = got
    if why or not got: held[i] = {"name": b["n"], "why": why, "row": {k: v for k, v in r.items() if v and not k.startswith("_")}}
    used = ", ".join(x for x in [f"link ({host(got['w'])}, matched by {got['by']})" if got.get("w") else "", "open this winter (municipal guide)" if listed and got.get("winter", {}).get("open") else "",
                                 f"hours: {got['hrs']}" if got.get("hrs") else "", got.get("season", ""), got["pause"]["t"] if got.get("pause") else "", ("cuisine: " + ", ".join(got["cz"])) if got.get("cz") else ""] if x)
    report.append(f"- **{i} {b['n']}**{' (the guide calls it ' + gname + ')' if got.get('as') else ''}: {used or 'nothing imported'}{'. Held: ' + '; '.join(why) if why else ''}")

json.dump(doc, open("data/research.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
os.makedirs("data/work", exist_ok=True)
json.dump(held, open("data/work/venues_held.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
n = lambda f: sum(1 for v in venues.values() if f(v))
head = (f"# Venue research import, {datetime.date.today().isoformat()}\n\nFrom {', '.join(files and [os.path.basename(f) for f in files])}: {len(order)} rows.\n\n"
        f"On the site: {n(lambda v: v.get('w'))} own pages linked, {n(lambda v: v.get('hrs'))} with opening hours, {n(lambda v: v.get('winter', {}).get('open'))} listed open this winter, "
        f"{n(lambda v: v.get('winter', {}).get('open') is False)} closed for the winter, {n(lambda v: v.get('season') and 'winter' not in v)} with a season, {n(lambda v: v.get('cz'))} with a cuisine. "
        f"Held with a reason: {len(held)}. No record of ours: {len(nomatch)}.\n\n")
body = "## Our records\n\n" + "\n".join(report) + "\n\n## In the research, not on the site\n\n" + "\n".join(f"- **{a}**: {'listed open this winter by the municipality' if w.startswith('listed') else w or 'no status'}; {why}{' (' + u + ')' if u else ''}" for a, w, u, why in nomatch) + "\n\n## Leads only, never imported\n\n" + "\n".join(leads) + "\n"
open("data/work/venues_report.md", "w", encoding="utf-8").write(head + body)
print(head.strip().split("\n")[-1])
