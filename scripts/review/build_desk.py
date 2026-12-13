"""Build Dami's review desk page (a private artifact) from what is waiting in the queues.
Usage: python3 scripts/review/build_desk.py <items.json> <out index.html>

items.json is a list, contributors first then businesses, each:
  {"sid", "kind": "contributor"|"business", "name", "sent": "13 December", "area",
   "lines": [["Label", "value"], ...], "note": "one line from us", "photos": [{"n": 1, "file": "/path/to/1.jpg"}]}
Photos are shrunk to 900 px and embedded, so the page needs nothing else. The page holds private details
(emails, unpublished photos): publish it only as a private artifact, never commit its output.
Decisions are kept by the page in its db collection `decisions` (doc id = sid): decision approve|ask|skip, note, photos.
"""
import base64, json, sys, os
import cv2

items = json.load(open(sys.argv[1]))
for it in items:
    for p in it.get("photos", []):
        f = p.pop("file", None)
        if not f or "src" in p: continue
        im = cv2.imread(f); h, w = im.shape[:2]; s = min(1, 900 / w, 1200 / h)
        ok, buf = cv2.imencode(".jpg", cv2.resize(im, (int(w * s), int(h * s)), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 76])
        p["src"] = "data:image/jpeg;base64," + base64.b64encode(buf).decode()
tpl = open(os.path.join(os.path.dirname(__file__), "desk_template.html")).read()
open(sys.argv[2], "w").write(tpl.replace("__ITEMS__", json.dumps(items, ensure_ascii=False).replace("<", "\\u003c")))
print(len(items), "items")
