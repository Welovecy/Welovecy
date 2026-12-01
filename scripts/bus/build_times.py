"""Build data/bus_times.json.gz: scheduled departures per bus stop, from the official GTFS feeds.

Source: Ministry of Transport, Communications and Works, via Motion Bus Card open data (CC BY 4.0).
Usage: python3 scripts/bus/build_times.py <folder with gtfs_<n>.zip files>

Each stop gets the routes that leave from it, where the trip ends, and departure times grouped by
service. A service is a set of dates, stored as a string of 0/1 per day from the feed start date.
Stops where a trip only ends (drop off only) are left out. Stops north of the line are not in
data/bus.json and are skipped.
"""
import csv, gzip, io, json, math, sys, zipfile
from collections import Counter, defaultdict
from datetime import date, timedelta

FEEDS = [2, 4, 5, 6, 9, 10, 11]
OP = {"2": "OSYPA", "4": "OSEA", "5": "Intercity", "6": "EMEL", "9": "Nicosia", "10": "Larnaca", "11": "PAME Express"}


def read(z, name):
    with z.open(name) as f:
        yield from csv.DictReader(io.TextIOWrapper(f, encoding="utf-8-sig"))


def d(s): return date(int(s[:4]), int(s[4:6]), int(s[6:]))


def main(folder):
    bus = json.load(open("data/bus.json"))
    ours = {s["i"]: s for s in bus["stops"]}
    # merged stops: index ours by rounded position + name to map the other operator's id
    cell = defaultdict(list)
    for s in bus["stops"]:
        cell[(round(s["ll"][0], 3), round(s["ll"][1], 3))].append(s)

    def match(a, st):
        sid = f"bus-{a}-{st['stop_id']}"
        if sid in ours: return sid
        lat, lon = float(st["stop_lat"]), float(st["stop_lon"])
        best, bd = None, 30.0
        for dy in (-0.001, 0, 0.001):
            for dx in (-0.001, 0, 0.001):
                for s in cell.get((round(lat + dy, 3), round(lon + dx, 3)), []):
                    m = math.hypot((s["ll"][0] - lat) * 111000, (s["ll"][1] - lon) * 91000)
                    if m < bd: best, bd = s["i"], m
        return best

    feeds, svc_dates = [], {}
    start, end = None, None
    for n in FEEDS:
        z = zipfile.ZipFile(f"{folder}/gtfs_{n}.zip")
        info = next(read(z, "feed_info.txt"))
        feeds.append(info["feed_version"])
        for r in read(z, "calendar_dates.txt"):
            if r["exception_type"] != "1": continue
            svc_dates.setdefault(f"{n}:{r['service_id']}", set()).add(d(r["date"]))
        z.close()
    all_days = sorted(set().union(*svc_dates.values()))
    start, end = all_days[0], all_days[-1]
    days = (end - start).days + 1
    mask = {k: "".join("1" if start + timedelta(i) in v else "0" for i in range(days)) for k, v in svc_dates.items()}

    route_names = {}
    out = defaultdict(lambda: defaultdict(lambda: defaultdict(list)))  # stop -> (route,to,op,col) -> svc -> [mins]
    pos = defaultdict(lambda: defaultdict(Counter))
    ends = defaultdict(set)  # stop -> "route|to" of trips that finish here  # stop -> (route,to,op,col) -> position along the trip -> trips
    for n in FEEDS:
        z = zipfile.ZipFile(f"{folder}/gtfs_{n}.zip")
        stops = {r["stop_id"]: r for r in read(z, "stops.txt")}
        sid = {k: match(n, v) for k, v in stops.items()}
        routes = {r["route_id"]: r for r in read(z, "routes.txt")}
        for k, r in routes.items(): route_names[k] = r["route_short_name"]
        trips = {r["trip_id"]: r for r in read(z, "trips.txt")}
        by_trip = defaultdict(list)
        for r in read(z, "stop_times.txt"):
            by_trip[r["trip_id"]].append(r)
        for tid, rows in by_trip.items():
            t = trips.get(tid)
            if not t: continue
            rows.sort(key=lambda r: int(r["stop_sequence"]))
            last = rows[-1]["stop_id"]
            lid = sid.get(last)
            to = ours[lid]["n"] if lid else stops[last]["stop_name"]
            rt = routes[t["route_id"]]
            key = (rt["route_short_name"], to, OP[str(n)], rt.get("route_color") or "")
            sk = f"{n}:{t['service_id']}"
            if sk not in mask: continue
            if lid: ends[lid].add(f"{rt['route_short_name']}|{to}")
            for i, r in enumerate(rows[:-1]):
                if r.get("pickup_type") == "1": continue
                s = sid.get(r["stop_id"])
                if not s: continue
                hh, mm, _ = r["departure_time"].split(":")
                if s == lid: continue  # loops back to the same stop
                out[s][key][sk].append(int(hh) * 60 + int(mm))
                pos[s][key][i] += 1
        z.close()

    stops_out = {}
    for s, groups in out.items():
        rows = []
        for (r, to, op, col), svcs in sorted(groups.items()):
            # 6th field: the stop's usual position along the trip, so two stops on one route can be put in order
            rows.append([r, to, op, col, {k: " ".join(str(m) for m in sorted(set(v))) for k, v in svcs.items()}, pos[s][(r, to, op, col)].most_common(1)[0][0]])
        stops_out[s] = rows
    doc = {"v": sorted(feeds), "d0": start.isoformat(), "days": days, "svc": mask, "stops": stops_out, "ends": {k: sorted(v) for k, v in sorted(ends.items())},
           "src": {"t": "Ministry of Transport, Communications and Works, via Motion Bus Card open data (CC BY 4.0)",
                   "u": "https://www.motionbuscard.org.cy/opendata"}}
    raw = json.dumps(doc, ensure_ascii=False, separators=(",", ":")).encode()
    with open("data/bus_times.json.gz", "wb") as f:
        f.write(gzip.compress(raw, compresslevel=9, mtime=0))
    json.dump(dict(sorted(route_names.items())), open("data/bus_routes.json", "w"), separators=(",", ":"))
    print(f"stops with departures {len(stops_out)} of {len(ours)} · services {len(mask)} · days {days} from {start} · {len(raw)//1024} KB raw")


if __name__ == "__main__":
    main(sys.argv[1])
