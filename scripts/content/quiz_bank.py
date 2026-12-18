#!/usr/bin/env python3
"""Builds data/quiz.json, the question bank for /quiz.

Every factual question (kind "fact", "tf" or "pic") names where its fact comes from:
  P("slug")  a place page's checked facts (data/place_facts.json), first source
  K("id")    a Know before you go fact (data/knowledge.json), first source
  G("slug")  a guide's first source (content/guides/<slug>.md)
  U(t, u)    a page read for the question itself
A question whose source cannot be found fails the build. "fun" questions are jokes about island life,
shown as "Just for fun" and never counted as facts. Run: python3 scripts/content/quiz_bank.py
"""
import json, random, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CHECKED = "2026-12-17"
load = lambda p: json.loads((ROOT / p).read_text())
FACTS = load("data/place_facts.json")["places"]
KNOW = {f["id"]: f for f in load("data/knowledge.json")["facts"]}
IMAGES = load("data/images.json")
CONTENT = load("data/content.json")["PLACES"]
GUIDE = {p["slug"]: p for p in load("data/guide.json")["places"]}
NAME = {**{s: v["name"] for s, v in CONTENT.items()}, **{s: v["name"] for s, v in GUIDE.items()}}
DEST = {**{s: v.get("dest") for s, v in CONTENT.items()}, **{s: v.get("dest") for s, v in GUIDE.items()}}

def P(slug):
    s = FACTS[slug]["sources"][0]; return {"t": s["t"], "u": s["u"]}
def K(i):
    s = KNOW[i]["src"][0]; return {"t": s["t"], "u": s["u"]}
def G(slug, n=0):
    txt = (ROOT / f"content/guides/{slug}.md").read_text()
    src = re.findall(r'- t: "?(.*?)"?\n\s+u: (\S+)', txt.split("sources:")[1])
    return {"t": src[n][0], "u": src[n][1]}
def U(t, u): return {"t": t, "u": u}

COMM = U("Visit Cyprus: Commandaria", "https://www.visitcyprus.com/?p=469942")
GOV = lambda n: U("Republic of Cyprus: Cyprus, did you know that...", f"https://publications.gov.cy/assets/user/publications/2024/2024_202/HTML/{n}/")
COFFEE = U("Visit Cyprus: Cyprus coffee", "https://visitcyprus.com/?p=469936")
MOUFLON = U("Cyprus mouflon (summary)", "https://en.wikipedia.org/wiki/Cyprus_mouflon")
HALLOUMI = lambda: G("traditional-cypriot-food-and-meze", 1)
FOOD = lambda: G("traditional-cypriot-food-and-meze")

Q = []
def fact(id, cat, d, q, opts, why, src, href, link):
    Q.append({"id": id, "k": "fact", "cat": cat, "d": d, "q": q, "o": opts, "a": 0, "why": why, "href": href, "link": link, "src": src, "on": CHECKED})
def tf(id, cat, d, q, truth, why, src, href, link):
    Q.append({"id": id, "k": "tf", "cat": cat, "d": d, "q": q, "o": ["True", "False"], "a": 0 if truth else 1, "why": why, "href": href, "link": link, "src": src, "on": CHECKED})
def fun(id, q, opts, why):
    Q.append({"id": id, "k": "fun", "cat": "life", "d": 1, "q": q, "o": opts, "a": 0, "why": why, "href": "/living-in-cyprus", "link": "Living in Cyprus"})

pl = lambda s: f"/places/{s}"

# ---------- The original 28, now with a category, a level and a source ----------
fact("aphrodite", "landmarks", 1, "Which goddess is said to have been born from the sea at Petra tou Romiou?", ["Aphrodite", "Athena", "Artemis", "Hera"], "Legend says Aphrodite rose from the sea foam at this rock on the Paphos coast, which is why it's also called Aphrodite's Rock.", P("aphrodite-rock"), pl("aphrodite-rock"), "Aphrodite's Rock")
fact("drive", "practical", 1, "Which side of the road do you drive on in Cyprus?", ["Left", "Right", "Left in towns, right on motorways", "Either, it's quiet"], "Cyprus drives on the left, like the UK. Distances and speed limits are in kilometres.", G("driving-in-cyprus"), "/guides", "Driving in Cyprus")
fact("plug", "practical", 1, "Which plug will you need for your phone charger?", ["The UK three-pin plug", "The European two-pin plug", "The American flat-pin plug", "A special Cyprus plug"], "Sockets take three square pins, the same as the UK, on a 230 volt supply.", G("cyprus-travel-essentials"), "/practical", "Practical info")
fact("euro", "practical", 1, "What currency do you pay with in Cyprus?", ["Euro", "Cyprus pound", "Drachma", "British pound"], "Cyprus uses the euro, and major cards are accepted in most places.", G("cyprus-travel-essentials"), "/practical", "Practical info")
fact("emergency", "practical", 1, "What number do you call in an emergency?", ["112", "999", "911", "100"], "112 reaches police, ambulance and fire, and the call is free.", G("cyprus-travel-essentials"), "/practical", "Practical info")
fact("halloumi", "food", 2, "Halloumi is traditionally stored in salt with which herb?", ["Mint", "Oregano", "Basil", "Thyme"], "The island's own cheese is traditionally kept in salt with mint. Try it grilled.", HALLOUMI(), "/guides", "Cypriot food and meze")
fact("olympus", "nature", 1, "What is the highest mountain in Cyprus?", ["Mount Olympus", "Mount Athos", "Mount Ida", "Stavrovouni"], "Mount Olympus in the Troodos range is the highest point on the island, and in winter there's a ski area up there.", G("skiing-on-mount-olympus"), "/destinations/troodos", "Troodos")
fact("ski", "surprise", 1, "Can you go skiing in Cyprus?", ["Yes, on Mount Olympus in winter", "No, it never snows", "Only on artificial slopes", "Only by helicopter"], "The season on Mount Olympus usually runs from early January to the end of March, depending on the snow.", G("skiing-on-mount-olympus"), "/destinations/troodos", "Troodos")
fact("commandaria", "food", 2, "Commandaria is one of the oldest named wines in the world. What kind of wine is it?", ["A sweet dessert wine", "A dry white", "A sparkling rosé", "A light red"], "Commandaria is a sweet dessert wine, named during the crusades in the 12th century.", COMM, "/wine", "Wine routes")
fact("churches", "history", 2, "How many painted churches in the Troodos mountains are on the UNESCO World Heritage list?", ["Ten", "Three", "Twenty-five", "One"], "The Painted Churches in the Troodos Region are one World Heritage Site made up of ten monuments.", G("troodos-painted-churches-route"), "/unesco", "UNESCO sites")
fact("choirokoitia", "history", 2, "Choirokoitia, a UNESCO site between Larnaca and Limassol, is a village from which age?", ["The Neolithic, the late Stone Age", "The Roman Empire", "The Middle Ages", "The Bronze Age"], "It is a Neolithic settlement, with round stone houses rebuilt near the entrance to show how people lived.", P("choirokoitia"), pl("choirokoitia"), "Choirokoitia")
fact("mosaics", "landmarks", 1, "Kato Paphos Archaeological Park is best known for its…", ["Roman floor mosaics", "Egyptian pyramids", "Viking ships", "Medieval tapestries"], "Four Roman villas here have mosaic floors with scenes from Greek myth.", P("kato-paphos"), pl("kato-paphos"), "Kato Paphos")
fact("tombs", "history", 2, "At the Tombs of the Kings in Paphos, who was actually buried there?", ["Wealthy officials and aristocrats, not kings", "The kings of Cyprus", "Roman emperors", "Crusader knights"], "No kings: the name comes from how grand the rock-cut tombs are.", P("tombs-kings"), pl("tombs-kings"), "Tombs of the Kings")
fact("nissi", "beaches", 1, "Which Ayia Napa beach has a small islet you can reach over a sandbar?", ["Nissi Beach", "Fig Tree Bay", "Coral Bay", "Mackenzie Beach"], "In calm seas you can cross the sandbar to the small islet.", P("nissi"), pl("nissi"), "Nissi Beach")
fact("figtree", "beaches", 1, "How did Fig Tree Bay in Protaras get its name?", ["From a fig tree that has stood there for centuries", "From a fig-shaped rock", "From a fig market", "From its first hotel"], "A fig tree has stood by the beach since the 17th century.", P("fig-tree-bay"), pl("fig-tree-bay"), "Fig Tree Bay")
fact("capegreco", "nature", 1, "What is Cape Greco best known for?", ["Sea cliffs, caves and clear water", "Ski slopes", "Vineyards", "A medieval castle"], "It is a protected headland of sea cliffs and caves, with marked trails across it.", P("cape-greco"), pl("cape-greco"), "Cape Greco")
fact("flamingos", "nature", 1, "Which birds turn Larnaca Salt Lake pink in winter?", ["Flamingos", "Pelicans", "Herons", "Swans"], "Thousands of flamingos spend the winter here, roughly November to March.", P("salt-lake"), pl("salt-lake"), "Larnaca Salt Lake")
fact("lazarus", "landmarks", 1, "Which saint is the famous church in the centre of Larnaca named after?", ["Saint Lazarus", "Saint Paul", "Saint Barnabas", "Saint George"], "The church was built over the tomb of Saint Lazarus, which you can still see under the sanctuary.", P("st-lazarus"), pl("st-lazarus"), "Church of Saint Lazarus")
fact("lefkara", "villages", 1, "Lefkara village is famous for which handmade craft?", ["Lace embroidery", "Pottery", "Glass blowing", "Carpet weaving"], "Lefkaritika lace is still made in the village, and you can watch it being done.", P("lefkara"), pl("lefkara"), "Lefkara")
fact("turtles", "nature", 1, "Which animals come ashore to nest on the beaches of the Akamas, around Lara Bay?", ["Sea turtles", "Seals", "Penguins", "Flamingos"], "Lara and Toxeftra are turtle nesting beaches, with summer rules to protect the nests.", K("turtles"), "/destinations/akamas", "Akamas")
fact("mouflon", "nature", 2, "Which wild sheep is the national animal of Cyprus?", ["The mouflon", "The ibex", "The chamois", "The bighorn"], "The Cyprus mouflon is found only on the island, in the mountains of the Paphos district.", MOUFLON, "/destinations/troodos", "Troodos")
fact("kalimera", "words", 1, "A Cypriot says “Kalimera!” as you arrive for breakfast. What does it mean?", ["Good morning", "Good night", "Cheers", "Goodbye"], "Kalimera is good morning. A few words go a long way here.", K("language"), "/know-before-you-go", "Know before you go")
fact("coffee", "food", 2, "Ordering a Cyprus coffee “metrio” gets you…", ["One teaspoon of sugar", "No sugar at all", "Milk on the side", "A double measure"], "Sketo is plain, metrio has one teaspoon of sugar and glyki has two.", COFFEE, "/guides", "Cypriot food and meze")
fact("kleftiko", "food", 1, "What is kleftiko?", ["Slow-cooked lamb", "A grilled cheese", "A honey pastry", "A fish soup"], "Kleftiko is lamb cooked slowly until it falls off the bone.", FOOD(), "/guides", "Cypriot food and meze")
fact("meze", "food", 1, "If you order a meze in a Cypriot taverna, what arrives?", ["Many small dishes, in waves", "One large platter", "A soup and a salad", "A dessert trolley"], "A meze is a meal of many small dishes shared round the table. It usually begins with olives and dips.", FOOD(), "/guides", "Cypriot food and meze")
fact("island", "general", 2, "Cyprus is the Mediterranean's third largest island. Which two are bigger?", ["Sicily and Sardinia", "Crete and Corsica", "Malta and Rhodes", "Mallorca and Crete"], "Only Sicily and Sardinia are larger.", GOV(6), "/destinations", "Where to go")
fact("kolossi", "history", 2, "Kolossi Castle near Limassol was headquarters of which order of knights after 1291?", ["The Knights of St John", "The Teutonic Knights", "The Knights of the Garter", "The Knights of Santiago"], "The Knights of St John made it their headquarters, and the Templars held it for a time.", P("kolossi-castle"), pl("kolossi-castle"), "Kolossi Castle")
fact("kourion", "landmarks", 1, "What is the star sight at ancient Kourion, on the cliffs west of Limassol?", ["A theatre still used for performances", "A lighthouse", "A waterfall", "A pyramid"], "The theatre was built in the 2nd century BC and still hosts summer performances.", P("kourion"), pl("kourion"), "Kourion")

# ---------- New questions, from the checked facts on our place pages ----------
fact("kourion-century", "history", 3, "The theatre at Kourion was first built in which century?", ["The 2nd century BC", "The 5th century BC", "The 1st century AD", "The 4th century AD"], "Built in the 2nd century BC and extended in the 2nd century AD.", P("kourion"), pl("kourion"), "Kourion")
fact("eustolios", "history", 3, "Which house at Kourion has 5th-century mosaics and its own bath complex?", ["The House of Eustolios", "The House of Dionysos", "The House of Leda", "The House of Aion"], "The House of Eustolios has four mosaic panels and baths under a roof.", P("kourion"), pl("kourion"), "Kourion")
fact("paphos-villas", "history", 3, "Which of these is NOT one of the mosaic villas in Kato Paphos Archaeological Park?", ["The House of Eustolios", "The House of Dionysos", "The House of Theseus", "The House of Orpheus"], "Eustolios is at Kourion. Paphos has the houses of Dionysos, Theseus, Aion and Orpheus.", P("kato-paphos"), pl("kato-paphos"), "Kato Paphos")
fact("paphos-unesco", "history", 3, "In which year did Paphos join the UNESCO World Heritage list?", ["1980", "1998", "1960", "2004"], "Paphos was inscribed in 1980.", P("kato-paphos"), "/unesco", "UNESCO sites")
fact("choirokoitia-unesco", "history", 3, "Choirokoitia has been a UNESCO World Heritage Site since…", ["1998", "1980", "1974", "2009"], "The Neolithic settlement was listed in 1998.", P("choirokoitia"), "/unesco", "UNESCO sites")
fact("saranta", "landmarks", 2, "Saranta Kolones, the ruined castle in Kato Paphos, means…", ["Forty Columns", "Seven Towers", "A Hundred Steps", "Three Gates"], "Saranta Kolones is the Forty Columns castle, inside the archaeological park.", P("kato-paphos"), pl("kato-paphos"), "Kato Paphos")
fact("paphos-castle", "surprise", 3, "What did the British use Paphos Castle for until 1935?", ["A salt store", "A customs house", "A lighthouse", "A wine cellar"], "The harbour fort that guarded Paphos ended up storing salt.", P("paphos-castle"), pl("paphos-castle"), "Paphos Castle")
fact("lefkara-unesco", "villages", 2, "Lefkara lace has been on which UNESCO list since 2009?", ["Intangible Cultural Heritage", "World Heritage Sites", "Memory of the World", "Creative Cities"], "Lefkaritika lace was added to the list of Intangible Cultural Heritage in 2009.", P("lefkara"), pl("lefkara"), "Lefkara")
fact("lefkara-silver", "villages", 2, "Besides lace, which craft has Lefkara been known for since Venetian times?", ["Silver filigree", "Pottery", "Basket weaving", "Glass blowing"], "Silver filigree has been made in Lefkara since Venetian times.", P("lefkara"), pl("lefkara"), "Lefkara")
fact("brine", "nature", 2, "What do the flamingos at Larnaca Salt Lake come to feed on?", ["Brine shrimp", "Small fish", "Seaweed", "Olives"], "They feed on the brine shrimp in the salty water.", P("salt-lake"), pl("salt-lake"), "Larnaca Salt Lake")
fact("kamares", "landmarks", 2, "The nature trail at Larnaca Salt Lake leads to which old landmark?", ["The Kamares aqueduct", "Kolossi Castle", "The Famagusta Gate", "Kourion theatre"], "A 4 km trail runs to the old Kamares aqueduct.", P("salt-lake"), pl("salt-lake"), "Larnaca Salt Lake")
fact("hala-lake", "landmarks", 2, "Hala Sultan Tekke stands on the shore of which lake?", ["Larnaca Salt Lake", "Akrotiri Salt Lake", "Kouris reservoir", "Paralimni Lake"], "The mosque sits on the west shore of Larnaca Salt Lake.", P("hala-sultan"), pl("hala-sultan"), "Hala Sultan Tekke")
fact("umm-haram", "history", 3, "Whose tomb is at Hala Sultan Tekke?", ["Umm Haram", "Saint Helena", "Queen Berengaria", "Archbishop Makarios III"], "Umm Haram died here in the 7th century.", P("hala-sultan"), pl("hala-sultan"), "Hala Sultan Tekke")
fact("leo", "history", 3, "Which Byzantine emperor built the church of Saint Lazarus in Larnaca?", ["Leo VI", "Justinian", "Constantine the Great", "Alexios I Komnenos"], "Emperor Leo VI built it in the 9th century over the saint's tomb.", P("st-lazarus"), pl("st-lazarus"), "Church of Saint Lazarus")
fact("finikoudes", "beaches", 1, "What lines the promenade at Finikoudes Beach in Larnaca?", ["Palm trees", "Pine trees", "Olive trees", "Fig trees"], "Finikoudes is 600 metres of sand along a palm-lined promenade.", P("finikoudes"), pl("finikoudes"), "Finikoudes")
fact("sugar-mill", "history", 2, "What stands in ruins beside Kolossi Castle?", ["A 14th-century sugar mill", "A Roman bath", "A lighthouse", "A windmill"], "The ruins of the sugar mill stand next to the castle.", P("kolossi-castle"), pl("kolossi-castle"), "Kolossi Castle")
fact("apollo", "history", 2, "Which god was worshipped as the protector of ancient Kourion?", ["Apollo Hylates", "Zeus", "Poseidon", "Dionysos"], "His sanctuary near Kourion was in use from the 8th century BC to the 4th century AD.", P("apollo-hylates"), pl("apollo-hylates"), "Sanctuary of Apollo Hylates")
fact("louvre", "surprise", 3, "A giant stone vessel from ancient Amathous is now in which museum?", ["The Louvre", "The British Museum", "The Vatican Museums", "The Acropolis Museum"], "The original is in the Louvre, and a replica stands on the site.", P("amathous"), pl("amathous"), "Amathous")
fact("kition-ships", "history", 3, "What is etched into the walls by the ancient harbour at Kition?", ["Ships", "Fish", "Horses", "Olive trees"], "Ancient ship drawings survive on the walls near the old harbour.", P("kition"), pl("kition"), "Kition")
fact("phoenicians", "history", 2, "Which seafaring people built a temple at Kition in the 9th century BC?", ["The Phoenicians", "The Vikings", "The Venetians", "The Normans"], "The Phoenicians built the Temple of Aphrodite-Astarte.", P("kition"), pl("kition"), "Kition")
fact("tenta", "surprise", 3, "The Neolithic site of Kalavasos-Tenta is sheltered by what?", ["A modern cone-shaped roof", "A glass dome", "An olive grove", "A stone vault"], "The cone-shaped roof was built as a landmark in its own right.", P("kalavasos-tenta"), pl("kalavasos-tenta"), "Kalavasos-Tenta")
fact("kykkos-icon", "history", 2, "Kykkos Monastery's famous icon of the Virgin is attributed to which saint?", ["Saint Luke", "Saint Paul", "Saint Barnabas", "Saint Lazarus"], "The icon is attributed to Saint Luke and kept in a tortoiseshell and mother-of-pearl shrine.", P("kykkos"), pl("kykkos"), "Kykkos Monastery")
fact("makarios", "history", 2, "Which first President of Cyprus served as a novice at Kykkos Monastery?", ["Archbishop Makarios III", "Glafcos Clerides", "Spyros Kyprianou", "George Vassiliou"], "Makarios III was a novice at Kykkos before becoming Archbishop and President.", P("kykkos"), pl("kykkos"), "Kykkos Monastery")
fact("helena", "history", 2, "By tradition, who founded Stavrovouni Monastery in the 4th century?", ["Saint Helena", "Saint Barnabas", "Saint Neophytos", "Emperor Leo VI"], "Tradition says Saint Helena left a piece of the Holy Cross here.", P("stavrovouni"), pl("stavrovouni"), "Stavrovouni")
fact("machairas", "words", 3, "Machairas Monastery takes its name from the Greek word for…", ["Knife", "Honey", "Mountain", "Cave"], "Machairi is the Greek for knife.", P("machairas"), pl("machairas"), "Machairas Monastery")
fact("enkleistra", "history", 3, "What is the Enkleistra at Agios Neophytos Monastery, near Paphos?", ["The saint's cave cell, with frescoes", "A bell tower", "A wine cellar", "A walled garden"], "Neophytos lived in the cave cell, which has frescoes from the 12th to 15th centuries.", P("agios-neophytos"), pl("agios-neophytos"), "Agios Neophytos")
fact("caledonia", "nature", 2, "Which waterfall near Platres is one of the highest in Cyprus?", ["Caledonia", "Chantara", "Kremiotis", "Adonis"], "Caledonia waterfall is said to be named after Scottish or English visitors in 1878.", P("platres"), pl("platres"), "Platres")
fact("seferis", "surprise", 3, "Which Greek poet wrote about Platres in one of his best-known poems?", ["Giorgos Seferis", "Constantine Cavafy", "Odysseas Elytis", "Lord Byron"], "Platres appears in one of Seferis's best-known poems.", P("platres"), pl("platres"), "Platres")
fact("mylos", "villages", 3, "The Mylos tis Gonias in Kakopetria, working since 1754, is a…", ["Watermill", "Wine press", "Olive press", "Bakery"], "The watermill ground grain from 1754 and was restored in 1980.", P("kakopetria"), pl("kakopetria"), "Kakopetria")
fact("stegis", "words", 2, "The painted church of Agios Nikolaos tis Stegis is named after its…", ["Steep timber roof", "Bell tower", "Holy spring", "Founder"], "The 11th-century domed church was later given a steep timber roof, which gives it its name.", P("agios-nikolaos-tis-stegis"), pl("agios-nikolaos-tis-stegis"), "Agios Nikolaos tis Stegis")
fact("venetian-bridge", "villages", 3, "Who built the stone bridge at Kalopanagiotis in the 16th century?", ["The Venetians", "The Ottomans", "The British", "The Romans"], "The Venetian bridge was long the only way across to the monastery.", P("kalopanagiotis"), pl("kalopanagiotis"), "Kalopanagiotis")
fact("lampadistis", "villages", 3, "The UNESCO-listed monastery of Agios Ioannis Lampadistis is in which village?", ["Kalopanagiotis", "Kakopetria", "Omodos", "Lefkara"], "It stands across the river from Kalopanagiotis, in the Marathasa Valley.", P("kalopanagiotis"), pl("kalopanagiotis"), "Kalopanagiotis")
fact("asinou", "history", 3, "Panagia Asinou, one of the painted churches, was built in which year?", ["1099", "1192", "1474", "1502"], "It was built in 1099 as a monastery church.", P("panagia-asinou"), pl("panagia-asinou"), "Panagia Asinou")
fact("agiasmati", "surprise", 3, "What makes the church of Stavros tou Agiasmati unique in Cyprus?", ["A porch round all four sides", "Two bell towers", "A round nave", "A glass floor"], "Its porch runs round all four sides of the church.", P("stavros-tou-agiasmati"), pl("stavros-tou-agiasmati"), "Stavros tou Agiasmati")
fact("savorgnano", "history", 3, "Who designed Nicosia's Famagusta Gate in 1567?", ["Giulio Savorgnano", "Leonardo da Vinci", "Andrea Palladio", "Michelangelo"], "Savorgnano designed it as part of the Venetian walls. It was first called Porta Giuliana.", P("famagusta-gate"), pl("famagusta-gate"), "Famagusta Gate")
fact("laiki", "landmarks", 2, "Laiki Geitonia in Nicosia is…", ["A restored old neighbourhood inside the walls", "A fishing harbour", "A hilltop monastery", "A covered market"], "Its 18th-century houses were restored as homes, shops, tavernas and workshops.", P("laiki-geitonia"), pl("laiki-geitonia"), "Laiki Geitonia")
fact("avgas", "nature", 3, "The Avakas Gorge trail in the Akamas follows which river?", ["The Avgas", "The Diarizos", "The Kouris", "The Pedieos"], "The 1.2 km trail follows the Avgas, and the last stretch runs in the stream itself.", P("avakas-gorge"), pl("avakas-gorge"), "Avakas Gorge")
fact("adonis", "landmarks", 2, "In legend, who stopped to drink at the Baths of Aphrodite and fell for the goddess?", ["Adonis", "Apollo", "Hercules", "Odysseus"], "Legend says Adonis was out hunting when he stopped at the grotto.", P("baths-of-aphrodite"), pl("baths-of-aphrodite"), "Baths of Aphrodite")
fact("three-times", "surprise", 2, "Folk belief says swimming round Aphrodite's Rock how many times brings luck, youth and love?", ["Three times", "Once", "Seven times", "Ten times"], "Three times round the rock, according to the folk belief.", P("aphrodite-rock"), pl("aphrodite-rock"), "Aphrodite's Rock")
fact("digenis", "history", 3, "A later legend says which Byzantine hero threw the rocks at Petra tou Romiou to hold off raiders?", ["Digenis Akritas", "Alexander the Great", "Richard the Lionheart", "Saint George"], "That legend is where the name Petra tou Romiou, the Rock of the Greek, comes from.", P("aphrodite-rock"), pl("aphrodite-rock"), "Aphrodite's Rock")
fact("napa-church", "surprise", 2, "What is unusual about the church at Ayia Napa Monastery?", ["It is partly underground, cut into the rock", "It has no roof", "It is perfectly round", "It stands on an islet"], "The monastery was built around 1500, and its church is partly cut into the rock.", P("napa-monastery"), pl("napa-monastery"), "Ayia Napa Monastery")
fact("sycamore", "nature", 3, "The tree in front of Ayia Napa Monastery, said to be over 600 years old, is a…", ["Sycamore", "Olive", "Fig", "Carob"], "The old sycamore stands in front of the monastery.", P("napa-monastery"), pl("napa-monastery"), "Ayia Napa Monastery")
fact("steps", "landmarks", 2, "How many steps lead up to the chapel of Profitis Ilias in Protaras?", ["156", "56", "256", "365"], "156 steps climb the rock to the chapel.", P("profitis-ilias"), pl("profitis-ilias"), "Profitis Ilias")
fact("strawberry", "villages", 2, "Deryneia holds a festival every two years for which fruit?", ["Strawberries", "Watermelons", "Oranges", "Figs"], "The Strawberry Festival comes with fresh strawberries, jam, juice and ice cream.", P("deryneia"), pl("deryneia"), "Deryneia")
fact("makronissos", "history", 3, "How many rock-cut tombs are on the headland beside Makronissos Beach?", ["19", "3", "50", "120"], "There are 19 tombs from the Hellenistic and Roman periods.", P("makronissos-tombs"), pl("makronissos-tombs"), "Makronissos tombs")
fact("konnos", "beaches", 2, "Konnos Bay sits at the edge of which protected headland?", ["Cape Greco", "The Akamas", "Cape Gata", "Cape Kiti"], "The sheltered cove is about 4 km east of the centre of Ayia Napa, at the edge of Cape Greco.", P("konnos"), pl("konnos"), "Konnos Bay")
fact("latchi", "beaches", 2, "Boat trips to the Blue Lagoon usually start from which harbour?", ["Latchi", "Paphos", "Limassol Old Port", "Zygi"], "Boats from Latchi take about 30 to 45 minutes along the Akamas coast.", P("latchi-harbour"), pl("latchi-harbour"), "Latchi harbour")
fact("old-port", "history", 3, "Limassol's Old Port was the city's main port until the New Port opened in…", ["1973", "1881", "1960", "1990"], "Since the 1980s the Old Port has been for small boats and fishing.", P("limassol-old-port"), pl("limassol-old-port"), "Limassol Old Port")
fact("kornos", "villages", 2, "Kornos village is known for which handmade craft?", ["Clay pottery", "Lace", "Silver filigree", "Basket weaving"], "Handmade clay pottery is still made in Kornos.", P("kornos"), pl("kornos"), "Kornos")
fact("vavla", "villages", 3, "What is a main living in the tiny stone village of Vavla?", ["Beekeeping", "Fishing", "Lace making", "Salt gathering"], "Fewer than 100 people live in Vavla, and its honey comes from thyme and wildflowers.", P("vavla"), pl("vavla"), "Vavla")
fact("kato-drys", "words", 3, "The village name Kato Drys means…", ["Lower oak", "Old bridge", "Dry river", "High rock"], "Kato Drys means lower oak. The village goes back to Byzantine times.", P("kato-drys"), pl("kato-drys"), "Kato Drys")
fact("trooditissa", "surprise", 3, "Couples hoping for a child traditionally pray to the icon at which Troodos monastery?", ["Trooditissa", "Kykkos", "Machairas", "Stavrovouni"], "The silver-leaf icon of the Virgin at Trooditissa is the one.", P("trooditissa"), pl("trooditissa"), "Trooditissa")
fact("kouklia", "history", 3, "The ancient Sanctuary of Aphrodite at Palaipafos is in which village?", ["Kouklia", "Geroskipou", "Pegeia", "Lemba"], "The sanctuary at Kouklia was a place of worship from the 12th century BC.", P("palaipafos"), pl("palaipafos"), "Palaipafos")

# ---------- Villages, history and daily life, from Know before you go ----------
fact("omodos", "villages", 2, "Omodos holds its big Holy Cross fair on which date?", ["14 September", "15 August", "1 October", "6 January"], "The fair fills the cobbled square every 14 September.", K("village-omodos"), pl("timios-stavros-omodos"), "Omodos")
fact("agros", "villages", 2, "Agros, in the Pitsilia hills, is known for growing and distilling…", ["Roses", "Lavender", "Oranges", "Saffron"], "You can watch rose oil being distilled in Agros.", K("village-agros"), "/know-before-you-go", "Villages worth a stop")
fact("fikardou", "villages", 3, "Which whole village was declared an ancient monument in 1978?", ["Fikardou", "Lefkara", "Omodos", "Kakopetria"], "Fikardou has two house museums of rural life.", K("village-fikardou"), "/know-before-you-go", "Villages worth a stop")
fact("pissouri", "villages", 3, "Pissouri is known for halloumi and which sweet grape?", ["Sultana", "Xynisteri", "Maratheftiko", "Mavro"], "The hillside village is known for halloumi and sweet sultana grapes.", K("village-pissouri"), "/know-before-you-go", "Villages worth a stop")
fact("richard", "history", 2, "Which English king conquered Cyprus in 1191 and sold it to the Knights Templar?", ["Richard the Lionheart", "Henry VIII", "King John", "Edward I"], "Richard took the island in 1191 and sold it on within a year.", K("hist-richard"), "/cyprus-history", "Cyprus history")
fact("republic", "history", 3, "On which date in 1960 was the Republic of Cyprus proclaimed?", ["16 August", "1 October", "25 March", "1 April"], "The Republic was proclaimed on 16 August 1960. Independence Day is marked on 1 October.", K("hist-independence"), "/cyprus-history", "Cyprus history")
fact("eu", "general", 1, "In which year did Cyprus join the European Union?", ["2004", "1995", "2008", "2013"], "Cyprus joined on 1 May 2004.", K("hist-eu"), "/cyprus-history", "Cyprus history")
fact("walls", "history", 2, "Who built the great walls around old Nicosia?", ["The Venetians", "The Romans", "The Ottomans", "The British"], "Venice ruled from 1489 to 1571 and built the great walls.", K("hist-venetian"), "/cyprus-history", "Cyprus history")
fact("lusignan", "history", 3, "The Lusignans, who ruled Cyprus from 1192 to 1489, were…", ["Frankish kings", "Venetian merchants", "Byzantine emperors", "Ottoman governors"], "Three centuries of Frankish kings followed Richard the Lionheart.", K("hist-lusignan"), "/cyprus-history", "Cyprus history")
fact("british", "history", 2, "In which year did Cyprus pass to Britain?", ["1878", "1914", "1925", "1945"], "British rule ran from 1878 to 1960.", K("hist-british"), "/cyprus-history", "Cyprus history")
fact("paul", "history", 3, "Who brought Christianity to Cyprus in 45 AD?", ["Paul and Barnabas", "Peter and Andrew", "Luke and Mark", "Lazarus and Helena"], "Paul and Barnabas came in the Roman period.", K("hist-roman"), "/cyprus-history", "Cyprus history")
fact("copper", "history", 2, "Which metal did Cyprus work and trade across the eastern Mediterranean in the Bronze Age?", ["Copper", "Gold", "Tin", "Iron"], "Copper mining began on a small scale even earlier, around 3900 BC.", K("hist-bronze"), "/cyprus-history", "Cyprus history")
fact("ptolemies", "history", 3, "After Alexander the Great, which dynasty ruled Cyprus?", ["The Ptolemies", "The Seleucids", "The Caesars", "The Komnenoi"], "The Ptolemies ruled from 310 to 30 BC.", K("hist-hellenistic"), "/cyprus-history", "Cyprus history")
fact("gmt", "practical", 1, "In winter, Cyprus time is how far ahead of GMT?", ["Two hours", "One hour", "Three hours", "It's the same"], "Cyprus is on GMT+2, and the clocks go forward an hour in summer.", K("time"), "/know-before-you-go", "Know before you go")
fact("alcohol", "practical", 1, "How old must you be to buy alcohol in Cyprus?", ["18", "16", "17", "21"], "You must be 18 to buy or be served alcohol.", K("alcohol-age"), "/know-before-you-go", "Know before you go")
fact("cat-grave", "surprise", 2, "The oldest known grave of a person buried with a cat was found near Limassol. Roughly how old is it?", ["About 9,500 years", "About 950 years", "About 2,500 years", "About 5,000 years"], "It was found at Shillourokambos. Cats aren't native, so people brought them.", K("cats-why"), "/know-before-you-go", "Know before you go")
fact("cat-cape", "surprise", 3, "Saint Nicholas of the Cats is a convent on which cape?", ["Cape Gata", "Cape Greco", "Cape Kiti", "Cape Aspro"], "Tradition says cats were brought to fight snakes in Saint Helena's time.", K("cats-monastery"), "/know-before-you-go", "Know before you go")
fact("bathing", "beaches", 2, "In the 2025 EU report, how many of Cyprus's 123 monitored bathing sites were rated excellent?", ["All 123", "About 100", "About 80", "About 60"], "Every one of the 123 monitored sites was rated excellent.", K("bathing-water"), "/beaches", "Beaches")
fact("lara-rule", "beaches", 2, "On the turtle beaches of Lara, what is banned all year round?", ["Driving on the sand", "Swimming", "Walking", "Taking photos"], "In summer there are also no umbrellas, sunbeds or tents.", K("turtles"), "/destinations/akamas", "Akamas")
fact("efharisto", "words", 1, "“Efharisto” means…", ["Thank you", "Please", "Hello", "Goodbye"], "Efharisto is thank you.", K("language"), "/know-before-you-go", "Know before you go")
fact("parakalo", "words", 1, "“Parakalo” means…", ["Please", "Thank you", "Good night", "Cheers"], "Parakalo is please.", K("language"), "/know-before-you-go", "Know before you go")
fact("yiasas", "words", 2, "“Yia sas” is a way to say…", ["Hello", "Sorry", "How much?", "Good morning"], "Yia sas is hello.", K("language"), "/know-before-you-go", "Know before you go")
fact("church-dress", "life", 1, "Visiting a church or monastery, what should be covered?", ["Shoulders and knees", "Your head only", "Your hands", "Nothing in particular"], "Dress modestly, with shoulders and knees covered.", K("church-dress"), "/know-before-you-go", "Know before you go")

# ---------- From our guides ----------
fact("trains", "general", 1, "How many railway lines does Cyprus have today?", ["None", "One, along the coast", "Two", "A metro in Nicosia"], "Cyprus has no trains or metro. Buses run within towns, between towns and out to the villages.", G("cyprus-buses-for-visitors"), "/buses", "Buses")
fact("kataklysmos", "life", 2, "Kataklysmos, the Festival of the Flood, falls on…", ["Pentecost Monday", "Easter Monday", "15 August", "New Year's Day"], "It is Pentecost Monday, and a public holiday.", G("green-monday-and-kataklysmos-2027", 1), "/guides", "Green Monday and Kataklysmos")
fact("epiphany", "life", 2, "On Epiphany morning, what is thrown into the sea for swimmers to bring back?", ["A cross", "A wreath", "Coins", "A loaf of bread"], "Processions walk from the church to the sea, and swimmers dive for the cross.", G("christmas-new-year-and-epiphany-in-cyprus"), "/guides", "Christmas, New Year and Epiphany")
fact("cyprus-museum", "landmarks", 2, "The Cyprus Museum in Nicosia is the island's main museum of…", ["Archaeology", "Modern art", "Seafaring", "Folk costume"], "It is the island's main archaeology museum.", G("one-day-in-nicosia"), pl("cyprus-museum"), "Cyprus Museum")
fact("lifts", "surprise", 3, "How many ski lifts does the Cyprus Ski Club list on Mount Olympus?", ["Four", "One", "Two", "Nine"], "Four lifts, running when there's enough snow.", G("skiing-on-mount-olympus"), "/destinations/troodos", "Troodos")
fact("ski-season", "nature", 2, "When does the ski season on Mount Olympus usually run?", ["Early January to the end of March", "October to December", "All year", "Only in February"], "It depends on the snow, but January to March is usual.", G("skiing-on-mount-olympus"), "/destinations/troodos", "Troodos")
fact("lountza", "food", 2, "What is lountza?", ["Cured pork loin", "A sesame dip", "An Easter pastry", "A lamb stew"], "Lountza is cured pork loin, often served with halloumi.", FOOD(), "/guides", "Cypriot food and meze")
fact("tarama", "food", 2, "Taramosalata is a dip made with…", ["Fish roe", "Chickpeas", "Aubergine", "Yoghurt"], "It is made with fish roe, worth knowing if you have an allergy.", FOOD(), "/guides", "Cypriot food and meze")
fact("skordalia", "food", 2, "Skordalia is a dip of potato and…", ["Garlic", "Lemon", "Olives", "Sesame"], "Potato and garlic.", FOOD(), "/guides", "Cypriot food and meze")
fact("tahini", "food", 1, "Tahini, on every meze table, is made from…", ["Sesame", "Chickpeas", "Almonds", "Yoghurt"], "Tahini is a sesame dip.", FOOD(), "/guides", "Cypriot food and meze")
fact("flaounes", "food", 2, "Flaounes are cheese pastries baked for which celebration?", ["Easter", "Christmas", "Green Monday", "Kataklysmos"], "Look out for flaounes at Easter.", FOOD(), "/guides", "Cypriot food and meze")
fact("elliopittes", "food", 2, "Elliopittes are little pies filled with…", ["Olives", "Cheese", "Spinach", "Minced lamb"], "Elliopittes are olive pies.", FOOD(), "/guides", "Cypriot food and meze")

# ---------- From pages read for these questions ----------
fact("sketo", "food", 2, "Order a Cyprus coffee “sketo” and it comes…", ["Plain, with no sugar", "Extra sweet", "With cold milk", "Over ice"], "Sketo is plain. Metrio has one teaspoon of sugar, glyki has two.", COFFEE, "/guides", "Cypriot food and meze")
fact("coffee-water", "food", 1, "A Cyprus coffee is traditionally served with a glass of…", ["Water", "Milk", "Brandy", "Orange juice"], "It is strong, and it comes with a glass of water.", COFFEE, "/guides", "Cypriot food and meze")
fact("commandaria-king", "surprise", 2, "Who is said to have called Commandaria “the wine of kings and the king of wines”?", ["Richard the Lionheart", "Napoleon", "Julius Caesar", "Winston Churchill"], "The line is credited to Richard the Lionheart.", GOV(18), "/wine", "Wine routes")
fact("commandaria-grapes", "food", 3, "Commandaria is made from sun-dried grapes of which two local varieties?", ["Xynisteri and Mavro", "Merlot and Shiraz", "Maratheftiko and Promara", "Muscat and Grenache"], "Xynisteri is the white grape and Mavro the red.", GOV(18), "/wine", "Wine routes")
fact("agrino", "words", 3, "What do Cypriots call the mouflon?", ["Agrino", "Gaidouri", "Kouneli", "Aetos"], "The wild sheep is called agrino on the island.", MOUFLON, "/destinations/troodos", "Troodos")

# ---------- Fact or fiction ----------
tf("tf-trains", "general", 1, "Cyprus has no trains and no metro.", True, "True. Buses do the work, within towns and between them.", G("cyprus-buses-for-visitors"), "/buses", "Buses")
tf("tf-schengen", "practical", 2, "Cyprus is in the Schengen area.", False, "Not yet. Days in Cyprus don't count towards the Schengen 90 days.", K("not-schengen"), "/know-before-you-go", "Know before you go")
tf("tf-milk", "food", 2, "Cyprus coffee is traditionally served with milk.", False, "Milk is never added. It comes with a glass of water.", COFFEE, "/guides", "Cypriot food and meze")
tf("tf-kings", "history", 1, "Kings are buried in the Tombs of the Kings in Paphos.", False, "No kings. The tombs are simply grand enough to deserve the name.", P("tombs-kings"), pl("tombs-kings"), "Tombs of the Kings")
tf("tf-ski", "surprise", 1, "You can ski in Cyprus.", True, "On Mount Olympus, usually from January to the end of March.", G("skiing-on-mount-olympus"), "/destinations/troodos", "Troodos")
tf("tf-lagoon", "beaches", 2, "The Blue Lagoon in the Akamas has a beach bar and sunbeds.", False, "Nothing on shore: no bar, toilets, shade or sunbeds. Bring what you need.", P("akamas-blue-lagoon"), pl("akamas-blue-lagoon"), "Blue Lagoon")
tf("tf-flamingos", "nature", 1, "Flamingos spend the summer at Larnaca Salt Lake.", False, "They come for the winter, roughly November to March.", P("salt-lake"), pl("salt-lake"), "Larnaca Salt Lake")
tf("tf-churches", "history", 2, "The ten painted churches of Troodos count as one single UNESCO World Heritage Site.", True, "One site, ten monuments.", G("troodos-painted-churches-route"), "/unesco", "UNESCO sites")
tf("tf-mint", "food", 2, "Halloumi is traditionally stored in salt with mint.", True, "That's the traditional way to keep it.", HALLOUMI(), "/guides", "Cypriot food and meze")
tf("tf-underground", "surprise", 2, "The church at Ayia Napa Monastery is partly underground.", True, "It is cut into the rock.", P("napa-monastery"), pl("napa-monastery"), "Ayia Napa Monastery")
tf("tf-eu", "general", 1, "Cyprus joined the European Union in 2004.", True, "On 1 May 2004.", K("hist-eu"), "/cyprus-history", "Cyprus history")
tf("tf-plug", "practical", 1, "Cyprus uses the same three-pin plug as the UK.", True, "Three square pins, 230 volts.", G("cyprus-travel-essentials"), "/practical", "Practical info")
tf("tf-right", "practical", 1, "In Cyprus you drive on the right.", False, "On the left, like the UK.", G("driving-in-cyprus"), "/guides", "Driving in Cyprus")
tf("tf-lace", "villages", 2, "Lefkara lace is on UNESCO's list of Intangible Cultural Heritage.", True, "Since 2009.", P("lefkara"), pl("lefkara"), "Lefkara")
tf("tf-cats", "surprise", 2, "Cats are native to Cyprus.", False, "People brought them, at least 9,500 years ago.", K("cats-why"), "/know-before-you-go", "Know before you go")
tf("tf-smoking", "practical", 2, "Smoking is allowed inside bars in Cyprus.", False, "It is banned indoors. Terraces and outdoors are fine.", K("smoking"), "/know-before-you-go", "Know before you go")
tf("tf-scooter", "practical", 2, "E-scooter riders in Cyprus must wear a helmet.", True, "A fastened helmet, and riders must be 17 or over.", K("e-scooters"), "/know-before-you-go", "Know before you go")
tf("tf-mosque", "landmarks", 2, "The mosque at Hala Sultan Tekke is still in use.", True, "It was built in stages from 1760 to 1817 and is still used.", P("hala-sultan"), pl("hala-sultan"), "Hala Sultan Tekke")
tf("tf-theatre", "landmarks", 1, "The ancient theatre at Kourion is still used for performances.", True, "Summer performances are still held there.", P("kourion"), pl("kourion"), "Kourion")
tf("tf-lara", "beaches", 2, "In winter you may drive on the sand at Lara turtle beach.", False, "Driving on the sand is banned all year.", K("turtles"), "/destinations/akamas", "Akamas")
tf("tf-time", "practical", 1, "Cyprus keeps the same time as the UK.", False, "Cyprus is two hours ahead of GMT.", K("time"), "/know-before-you-go", "Know before you go")
tf("tf-fig", "beaches", 1, "Fig Tree Bay is named after a real fig tree.", True, "It has stood by the beach since the 17th century.", P("fig-tree-bay"), pl("fig-tree-bay"), "Fig Tree Bay")
tf("tf-road", "beaches", 2, "You can drive an ordinary car to the Blue Lagoon.", False, "There's no road for ordinary cars. Boats go from Latchi.", P("akamas-blue-lagoon"), pl("akamas-blue-lagoon"), "Blue Lagoon")
tf("tf-vessel", "surprise", 3, "A giant stone vessel from Amathous sits in the Louvre.", True, "A replica stands on the site near Limassol.", P("amathous"), pl("amathous"), "Amathous")

# ---------- Just for fun: island life, with affection. Not facts, and shown that way. ----------
fun("fun-siga", "Someone in Cyprus tells you “siga siga”. What are they telling you?", ["Slowly, slowly. There's no rush", "Hurry up, we're late", "Turn left at the church", "The bill, please"], "Siga siga: slowly, slowly. Less a phrase than a way of life.")
fun("fun-five", "Your Cypriot friend says they'll be there in five minutes. What should you do?", ["Put the kettle on. You have time", "Wait by the door with your shoes on", "Call to check they're all right", "Start walking to meet them"], "Island minutes are generous. So is the welcome when they arrive.")
fun("fun-coffee", "You've been invited round for “a coffee”. What should you expect?", ["Coffee, cake, fruit, and possibly dinner", "One coffee, then home", "A glass of water", "A business meeting"], "Nobody leaves a Cypriot home hungry. Nobody.")
fun("fun-meze", "The meze has reached dish twelve and you're full. What happens next?", ["More dishes arrive", "The bill arrives", "Everyone goes home", "Dessert, and only dessert"], "The best dishes often come later. Pace yourself.")
fun("fun-winter", "It's 18 degrees in January. Who's wearing the big coat?", ["The local. The visitor is in shorts", "The visitor. The local is in shorts", "Nobody", "Everybody"], "You can tell how long someone has lived here by their January wardrobe.")
fun("fun-summer", "How do you know it's properly summer in Cyprus?", ["The steering wheel is too hot to hold", "The swallows have arrived", "The clocks change", "Someone mentions it"], "Park in the shade. Any shade. Even if it's a long walk.")
fun("fun-lemons", "A neighbour hands you a bag over the fence. What's in it?", ["More lemons than you can use in a month", "Their post", "A bill", "Nothing, it's a mistake"], "Lemons, oranges, a cucumber the size of your arm. Say thank you and hand back the bag full next week.")
fun("fun-ela", "Someone answers the phone with “ela”. What do they mean?", ["Hello, come on, go on. It does everything", "Goodbye", "Wrong number", "I'm busy"], "Ela is the Swiss army knife of Cyprus Greek.")
fun("fun-directions", "You ask for directions in a village. What do you get?", ["Directions, a life story and an offer of coffee", "A map", "A shrug", "A taxi number"], "Allow an extra twenty minutes. It's worth it.")
fun("fun-souvla", "The souvla is “nearly ready”. How long have you got?", ["Long enough for another round of dips", "Thirty seconds", "Exactly five minutes", "It was ready an hour ago"], "Good souvla can't be hurried. See also: siga siga.")
fun("fun-rain", "It rains for ten minutes in October. What does the island do?", ["Talks about nothing else all day", "Carries on as normal", "Goes to the beach", "Cancels summer"], "The first rain is an event. Photos will be posted.")
fun("fun-yiamas", "Glasses are raised and someone says “Yiamas!”. You…", ["Raise yours and say it back", "Check your watch", "Ask for the menu", "Stand up"], "Yiamas: to our health. Eye contact is good form.")

# ---------- Guess where: photos we are licensed to show (data/images.json) ----------
rnd = random.Random(1712)
pics = sorted(k[6:] for k in IMAGES if k.startswith("place-") and "." not in k and k[6:] in NAME and IMAGES[k].get("u") and IMAGES[k].get("l") != "Courtesy of the venue")  # a venue's own photos are for its page, not a guessing game
for s in pics:
    im = IMAGES["place-" + s]
    same = [x for x in pics if x != s and DEST.get(x) != DEST.get(s)] or [x for x in pics if x != s]
    wrong = rnd.sample(same, 3)
    Q.append({"id": "pic-" + s, "k": "pic", "cat": "landmarks", "d": 2, "q": "Where in Cyprus is this?", "img": im["u"], "o": [NAME[s]] + [NAME[w] for w in wrong], "a": 0,
              "why": f"This is {NAME[s]}.", "href": pl(s), "link": NAME[s], "src": {"t": f"Photo: {im.get('a', 'see credits')}, {im.get('l', '')}".strip(", "), "u": im["p"] if str(im.get("p", "")).startswith("http") else "https://www.welovecy.com/credits"}, "on": CHECKED})

# ---------- checks ----------
ids = [q["id"] for q in Q]
assert len(ids) == len(set(ids)), [i for i in ids if ids.count(i) > 1]
for q in Q:
    assert len(set(q["o"])) == len(q["o"]), q["id"]
    assert q["k"] == "fun" or (q["src"]["u"].startswith("http") and q["on"]), q["id"]
    assert "—" not in json.dumps(q, ensure_ascii=False), q["id"]
# Dated changes (from 18 Dec 2026). The daily ten are dealt from the bank as it stood on each day (dailySet in
# src/lib/quiz.ts), so a change made here alters the days after it and never a day already played.
#   "was":  the level a question had up to and including a day, when it is regraded
#   "from": the first day a new question joins the daily ten (always a day after today)
# yiasas: graded easy, but the most-missed easy question of No. 1 (151 misses; the other easy ones had 26 to 105).
DATED = {
    "yiasas": {"was": [{"until": "2026-12-18", "d": 1}]},
}
for q in Q:
    if q["id"] in DATED: q.update(DATED[q["id"]])
assert all(k in {q["id"] for q in Q} for k in DATED), "DATED names a question that is not in the bank"
(ROOT / "data/quiz.json").write_text(json.dumps(Q, ensure_ascii=False, indent=1) + "\n")
by = {}
for q in Q: by[q["k"]] = by.get(q["k"], 0) + 1
print(len(Q), by)
