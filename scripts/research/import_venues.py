"""Import "P1 venues" research batches: a venue's own page, its opening hours and its season.

Usage: python3 scripts/research/import_venues.py <research_check dir> <batch.csv> [<batch.csv> ...]

Strict on purpose. A row changes the site only where the venue's own page, as fetched by the research-check job,
supports it:
  link     the page loaded and names the venue (or carries its register phone); a brand's store list counts for that brand
  hours    all seven days given, every time found in the page's own text, the season stated as all year, and nothing
           in the note that says hold, conflict, verify, duplicate, takeaway or closed
           and the id listed in data/work/venues_hours_ok.json (a yes from Dami or the owner: restaurant sites are
           rarely dated, and "open now" on a closed door is the one mistake we cannot make)
  season   the months the venue says it opens, only when they are in the page's own text
  cuisine  only words that map to our own cuisine list, and only where we hold none
Everything else is kept in data/work/venues_held.json with the reason, and listed in data/work/venues_report.md.
Never touches a populated field: the merge in src/lib/data.ts only fills blanks.
Writes the "venues" section of data/research.json.
"""
import csv, json, os, re, sys, datetime

rc, batches = sys.argv[1], sys.argv[2:]
COLS = ["site_id", "name", "status", "official_page_url", "official_page_type", "hours_mon", "hours_tue", "hours_wed", "hours_thu", "hours_fri",
        "hours_sat", "hours_sun", "season", "reopens", "cuisine", "evidence_url", "source_type", "checked_on", "note"]
DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
CUISINE = {"cypriot": "cypriot", "greek": "greek", "italian": "italian", "burger": "burger", "burgers": "burger", "grill": "grill", "seafood": "seafood", "fish": "seafood",
           "asian": "asian", "indian": "indian", "brunch": "brunch", "mexican": "mexican", "british": "british", "vegan": "vegan", "dessert": "dessert"}
HOLD = re.compile(r"\b(hold|conflict\w*|verify|duplicate|takeaway|closed|ambiguous|not explicitly)\b", re.I)
MONTHS = "january february march april may june july august september october november december".split()

biz = {b["i"]: b for b in json.load(open("data/businesses.json", encoding="utf-8"))}
idx = json.load(open(os.path.join(rc, "index.json"), encoding="utf-8"))
def page(u):
    """The page's own text, as our research check saw it (rendered first, then plain fetch)."""
    for k in (f"render:{u}", u):
        r = idx.get(k)
        if not r or "error" in r: continue
        if r.get("text"): return r["text"]
        if r.get("file"):
            p = os.path.join(rc, r["file"])
            if os.path.exists(p): return open(p, encoding="utf-8", errors="ignore").read()
    return None

digits = lambda s: re.sub(r"\D", "", s or "")
def phones(b):
    return {d[-8:] for d in re.findall(r"\d{8,}", re.sub(r"[ \-()]", "", (b.get("p") or "").replace("+357", ""))) if len(d) >= 8}
fold = lambda s: re.sub(r"[^a-z0-9]+", " ", (s or "").lower()).strip()
GENERIC = {"restaurant", "cafe", "bar", "snack", "tavern", "taverna", "the", "and", "on", "beach", "ayia", "agia", "napa", "protaras", "lounge", "grill", "wine", "experience"}
def names_it(b, text):
    words = [w for w in fold(b["n"]).split() if w not in GENERIC and len(w) > 2]
    t = fold(text)
    return bool(words) and all(w in t for w in words[:2])
def times_in(span, text):
    """Every clock time in "12:00-15:30, 18:00-23:00" appears on the page, as 12:00, 12.00, 12pm or 12 pm."""
    t = text.lower().replace(" ", " ")
    for h, m in re.findall(r"(\d{2}):(\d{2})", span):
        H = int(h); h12 = H % 12 or 12
        forms = [f"{H}:{m}", f"{H:02d}:{m}", f"{H}.{m}", f"{h12}:{m}", f"{h12}.{m}"] + ([f"{h12}pm", f"{h12} pm", f"{h12}am", f"{h12} am", f"{h12}:00"] if m == "00" else [])
        if H == 0: forms += ["midnight", "24:00", "00:00"]
        if not any(f in t for f in forms): return False
    return True
def say(span):
    return span.replace("-", " to ").replace(",", " and")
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
host = lambda u: re.sub(r"^www\.", "", re.sub(r"^https?://([^/]+).*", r"\1", u))

LOCAL = json.load(open("data/work/venues_local.json", encoding="utf-8")) if os.path.exists("data/work/venues_local.json") else {}
DAY = lambda iso: f"{int(iso[8:10])} {MONTHS[int(iso[5:7]) - 1].capitalize()}"
OK = set(json.load(open("data/work/venues_hours_ok.json"))) if os.path.exists("data/work/venues_hours_ok.json") else set()
doc = json.load(open("data/research.json", encoding="utf-8"))
doc["venues"] = {}
venues, held, report = doc["venues"], {}, []
seen_pin = {}
for path in batches:
    rows = list(csv.DictReader(open(path, encoding="utf-8-sig")))
    if not rows or list(rows[0].keys()) != COLS: sys.exit(f"{path}: columns do not match the brief")
    report.append(f"## {os.path.basename(path)}: {len(rows)} rows\n")
    for r in rows:
        i, b = r["site_id"], biz.get(r["site_id"])
        why, got = [], {}
        if not b or b["g"] not in ("eat", "cafe", "night"): report.append(f"- **{i} {r['name']}**: not one of our eating or drinking records. Skipped."); continue
        if fold(b["n"]) != fold(r["name"]): why.append(f"name differs from ours ({b['n']})")
        url, ev, note = r["official_page_url"], r["evidence_url"], r["note"]
        text = (page(ev) or "") + "\n" + (page(url) or "") if url or ev else ""
        own = r["status"] == "found" and r["source_type"] == "own_page" and url.startswith("https://")
        if own and not text.strip(): why.append("the page did not load in our check")
        if own and text.strip():
            ph = phones(b); flat = digits(text)
            match_phone = any(p in flat for p in ph)
            if match_phone or names_it(b, text):
                got["w"] = url; got["wt"] = r["official_page_type"] or "website"
                got["by"] = "phone" if match_phone else "name"
            else: why.append("the page names neither the venue nor its register phone")
        elif r["status"] != "found": why.append({"lead_only": "directory lead only, no own page", "official": "official listing only, no own page"}.get(r["source_type"], "no own page found"))
        loc = LOCAL.get(i, {})
        h = loc.get("hours") or {d: r[f"hours_{d}"].strip() for d in DAYS}
        yes = i in OK or bool(loc.get("pause"))
        if any(h.values()):
            if "w" not in got: why.append("hours not used: the venue's page is not confirmed")
            elif not all(h.values()): why.append("hours not used: not all seven days given")
            elif HOLD.search(note): why.append(f"hours held: the note flags it ({HOLD.search(note).group(0).lower()})")
            elif not all(times_in(v, text) for v in set(h.values()) if v != "closed"): why.append("hours held: the times are not in the page's own text")
            elif r["season"] != "all_year" and not yes: why.append("hours held: the page does not say it is open in winter")
            elif not yes: why.append(f"hours ready ({hours_text(h)}), waiting for a yes: its website says all year, but the page carries no date")
            else: got["hrs"] = hours_text(h)
        if r["season"] == "closed_winter" and "w" in got:
            m = re.search(r"\b(" + "|".join(MONTHS) + r")\b\s*(?:-|–|to|until|through)\s*\b(" + "|".join(MONTHS) + r")\b", text.lower())
            if m: got["season"] = f"Open {m.group(1).capitalize()} to {m.group(2).capitalize()}"
            else: why.append("season held: the months are not in the page's own text")
        # what Dami or the owner told us outranks a page with no date on it
        if loc.get("winter") == "closed":
            got.pop("hrs", None)
            got["season"] = "Closed for the winter" + (f". Opens again in {loc['reopens']}" if loc.get("reopens") else "")
            got["label"] = f"checked by We Love Cyprus, {DAY(loc['sd'])}"
            why[:] = [w for w in why if not w.startswith("hours")]
        if loc.get("pause") and got.get("hrs"):
            a, z = loc["pause"]["from"], loc["pause"]["to"]
            got["pause"] = {"to": z, "t": f"Closed for {loc['pause'].get('why', 'a break')} from {DAY(a)} to {DAY(z)} {z[:4]}. Other days {got['hrs'][0].lower() + got['hrs'][1:]}", "label": f"checked by We Love Cyprus, {DAY(loc['sd'])}"}
        if r["cuisine"] and "w" in got and not b.get("cz"):
            cz = sorted({CUISINE[c] for c in (fold(x) for x in re.split(r"[;,/]", r["cuisine"])) if c in CUISINE})
            if cz: got["cz"] = cz
            else: why.append(f"cuisine not used: '{r['cuisine']}' is not in our list")
        if b.get("ll"):
            k = tuple(b["ll"]); other = seen_pin.get(k) or next((x["i"] for x in biz.values() if x["i"] != i and x.get("ll") and tuple(x["ll"]) == k and x["g"] == b["g"]), None)
            seen_pin[k] = i
            if other: why.append(f"shares its pin with {other} ({biz[other]['n']}): possible duplicate, for Dami")
        if re.search(r"vs register|differs from register", note): why.append("register phone or address differs from the venue's page: " + note.split(". ")[0])
        if got.get("w"):
            got["src"] = {"t": f"{b['n']}: own {'website' if got['wt'] == 'website' else got['wt'].capitalize() + ' page'}", "u": ev or url}
            got["sd"] = r["checked_on"]
            venues[i] = {**venues.get(i, {}), **got}
        if why or not got: held[i] = {"name": b["n"], "why": why, "row": {k: v for k, v in r.items() if v}}
        used = ", ".join(x for x in [f"link ({host(got['w'])}, matched by {got['by']})" if got.get("w") else "", f"hours: {got['hrs']}" if got.get("hrs") else "", got.get("season", ""), got["pause"]["t"] if got.get("pause") else "", "cuisine: " + ", ".join(got["cz"]) if got.get("cz") else ""] if x)
        report.append(f"- **{i} {b['n']}**: {used or 'nothing imported'}{'. Held: ' + '; '.join(why) if why else ''}")
    report.append("")

json.dump(doc, open("data/research.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
os.makedirs("data/work", exist_ok=True)
json.dump(held, open("data/work/venues_held.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
n = lambda k: sum(1 for v in venues.values() if v.get(k))
head = f"# Venue research import, {datetime.date.today().isoformat()}\n\nOn the site: {n('w')} own pages linked, {n('hrs')} with opening hours, {n('season')} with a season, {n('cz')} with a cuisine. Held: {len(held)}.\n\n"
open("data/work/venues_report.md", "w", encoding="utf-8").write(head + "\n".join(report) + "\n")
print(head.strip().split("\n")[-1])
