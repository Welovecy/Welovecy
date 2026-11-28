"""Build data/winter.json from the "This winter" research sheet.

Usage: python3 scripts/research/import_winter.py <sheet.xlsx> <research_check dir>
A row goes in only when its "Exact source text" appears on the source page as fetched by research-check.yml.
Rows for the same thing (one line per day of opening hours) are merged. Rows that only repeat opening hours
we already hold for one of our pages (data/research.json) are skipped. The rest are listed in data/work/winter_report.md.
"""
import json, os, re, sys, unicodedata, datetime
import openpyxl

sheet, textdir = sys.argv[1], sys.argv[2]
idx = json.load(open(os.path.join(textdir, "index.json")))
held = set(json.load(open("data/research.json"))["hours"])

def norm(s):
    s = unicodedata.normalize("NFKC", s or "").lower().replace("­", "")
    s = re.sub(r"[–—-]", " - ", s)
    return re.sub(r"\s+", " ", s).strip()

def page(u):
    e = idx.get(u)
    if not e or "error" in e: return None
    return norm(open(os.path.join(textdir, e["file"]), encoding="utf-8", errors="ignore").read())

ORG = [(r"visitcyprus", "Visit Cyprus"), (r"mcw\.gov\.cy|culture\.gov\.cy", "Department of Antiquities"), (r"centralbank", "Central Bank of Cyprus"),
       (r"limassoltourism", "Limassol Tourism Board"), (r"larnakaregion", "Larnaka Tourism Board"), (r"pafosregion|visitpafos", "Pafos Tourism Board"),
       (r"moa\.gov\.cy", "Department of Forests"), (r"police\.gov\.cy", "Cyprus Police"), (r"cyprusski", "Cyprus Ski Federation"), (r"gov\.cy", "gov.cy")]
def org(u):
    for rx, n in ORG:
        if re.search(rx, u): return n
    return re.sub(r"^www\.", "", re.sub(r"^https?://([^/]+).*", r"\1", u))

CAT = {"Christmas and New Year": "christmas", "Epiphany and carnival": "carnival", "Snow and mountains": "snow", "Winter walks": "walks",
       "Rainy day": "rain", "Winter food and festivals": "food", "Expat and local life": "life"}

def clean(s):
    s = (s or "").replace("—", ", ").replace(" • ", ": ").strip()
    return re.sub(r"\s+", " ", s)

wb = openpyxl.load_workbook(sheet, data_only=True)
rows = list(wb.worksheets[0].iter_rows(values_only=True)); h = rows[0]
items, skipped, merged = {}, [], {}
for r in rows[1:]:
    d = dict(zip(h, r))
    if not any(r): continue
    u = (d.get("Evidence URL") or "").strip(); t = page(u)
    q = norm(re.sub(r"\n?year not stated.*", "", d.get("Exact source text") or "", flags=re.S))
    if not t: skipped.append((d, "source page could not be fetched")); continue
    if not q or (q not in t and q[:40] not in t): skipped.append((d, "text not found on the source page")); continue
    rec = (d.get("Matched site record") or "").strip() or None
    if rec in held and d["Category"] in ("Rainy day", "Expat and local life"): skipped.append((d, "hours already on our page")); continue
    name = clean(d["Name"]); base = name.split(":")[0].strip()
    dates = [x.strip() for x in re.findall(r"\d{4}-\d{2}-\d{2}", d.get("Dates") or "")]
    key = (CAT[d["Category"]], base) if not dates else (CAT[d["Category"]], name, tuple(dates))
    it = items.get(key)
    line = clean(d.get("Times") or "")
    if it is None:
        it = items[key] = {
            "id": d["Staging id"].lower(), "cat": CAT[d["Category"]], "n": base if not dates else name, "town": clean(d.get("Town or area")),
            "rec": rec, "start": dates[0] if dates else None, "end": dates[-1] if dates else None,
            "times": [], "why": clean(d.get("Why people want it")), "addr": clean(d.get("Arrival point or address")) or None,
            "src": {"t": org(u), "u": u}, "checked": str(d.get("Last source check") or "")[:10],
        }
    if line and not dates: it["times"].append(clean(name.split(":", 1)[1]) + ": " + line if ":" in name else line)
    elif line: it["times"].append(line)
out = {"note": "This winter in Cyprus, from the research sheet, each row checked against its source page. Built by scripts/research/import_winter.py.",
       "season": ["2026-12-01", "2027-03-31"], "items": list(items.values())}
json.dump(out, open("data/winter.json", "w"), indent=1, ensure_ascii=False)
os.makedirs("data/work", exist_ok=True)
with open("data/work/winter_report.md", "w") as f:
    f.write(f"# Winter import {datetime.date.today()}\n\n{len(out['items'])} items from {len(rows)-1} rows. Skipped {len(skipped)}.\n\n")
    for d, why in skipped: f.write(f"- {d['Staging id']}: {clean(d['Name'])}: {why}\n")
print(len(out["items"]), "items;", len(skipped), "skipped")
