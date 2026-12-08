# Day planner: working notes

Not live. Design B from the prototype (https://claude.ai/artifact/MNaXzbvhNdSiwXzMm5Enkq).

## Decided with Dami, 8 Dec 2026
- Design B, answer first. A's four questions become B's switches.
- Rules build the day in the browser; no AI call per plan.
- "Free to enter" only, for now. Price bands wait for dated prices.
- Protaras and Ayia Napa are mostly closed until April: build now, switch those two areas on when they reopen. Winter runs on Paphos, Limassol, Larnaca, Nicosia, Troodos and Polis.

## What the prototype does (planner/src.html in the session scratchpad; data export of 370 places)
- Pool: beaches, sights, museums and indoor places, trails, makers, family days out, boats, spas, wineries, adventure, golf, villages.
- Guardrails: rain = indoor only; family = no adult-only places and no grade 3 trails; winter = no boats, waterparks or summer shows, and beaches are "for the walk".
- Fit: time budget includes travel (straight line x 1.35 at 55 km/h plus 6 minutes, an estimate); one stop for 2 hours, two for a half day, three for a full day; no two stops of the same kind.

## Gaps to close before it goes live
- Opening hours: held for about 54 of 370 places.
- Admission: nothing recorded. Free by nature today: beaches, trails, waterfalls, sculpture parks.
- Ages and heights for family places: nothing recorded.
- Typical visit length per place (only trails have one).

## Research check, 8 Dec (operators' own pages; to add as facts with the planner release)
- A. G. Leventis Gallery: Wednesday to Sunday 10:00 to 17:00, closed Monday and Tuesday.
- Museum of the History of Cypriot Coinage: Monday to Sunday 10:00 to 19:00.
- Kyriazis Medical Museum (Visit Cyprus): Wednesday and Saturday 09:00 to 12:00, closed public holidays, entrance free.
- Paradox Museum Limassol: 10:00 to 20:00 (days to confirm on the page).
- Paphos Aphrodite Waterpark: closed for 2026; season hours April to October.
- NiMAC: two sets of hours on the page (office and exhibitions); read again before using.
- Did not load: the Department of Antiquities pages (old culture.gov.cy addresses), wine museum, motor museum, fairy tale museum, CVAR, Thalassa museum.

## Opening hours and free entry, 8 Dec (second pass)
- The pool already held hours for 114 of 383 places once `data/research.json` is counted; 72 are readable by `parseHours`.
- Added from Visit Cyprus (checked 8 Dec 2026): hours for the Ethnographical Museum of Paphos, Fikardou Rural Museum, the Limassol District Archaeological Museum, Thalassa Museum and the Athalassa visitor centre; free entry for Geroskipou Folk Art Museum, Marion-Arsinoe, Idalion, Fikardou, the Limassol District Archaeological Museum and the Kyriazis Medical Museum.
- Still without hours (about 30): Camel Park, Limassol Zoo, CyHerbia, the motor and motorcycle museums, Fairy Tale Museum, Pancyprian Gymnasium museums, Zampelas, Paphos District Archaeological Museum, Makarios family home, Kato Drys rural museum, Salt and Pepper Museum, Troodos Geopark centre, Technopolis 20, Play4Kidz, Paphos Playland, Toy Town, and the monasteries at Omodos, Trikoukkia and Agia Moni. Their home pages loaded but carry no hours; the visit pages need listing one by one.
- Hours held but not machine-readable (so no "Open today"): Pafos Zoo, CVAR, NiMAC, Lefkara museum, Geroskipou ("winter/summer"), Tamassos, Agios Georgios, Machairas, Trooditissa, Famagusta Gate, Ayia Napa Monastery.
- Thalassa Museum is in the pool twice (p35 and att-thalassa-museum).
