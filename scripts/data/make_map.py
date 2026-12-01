# Generates findings/data-map.mmd. Edge kinds: S = exists and shown, D = data exists but not shown, R = missing data/link.
nodes = {
 'DEST':'Destinations<br/>8 areas + 16 localities','PLACE':'Place pages<br/>71 (21 full write-ups)','BEACH':'Beaches<br/>132 official records','HOTEL':'Hotels + apartments<br/>770 (75% pinned)',
 'EAT':'Restaurants, cafés, bars<br/>3,072 (45% cuisine)','ATT':'Attractions<br/>125 museums, walks, dive','PHARM':'Pharmacies 670<br/>+ duty rota to 30 Apr','ESS':'Supermarkets, clinics<br/>317','MOTOR':'Petrol + car hire 548<br/>+ weekly fuel price',
 'BUS':'Bus stops 4,821<br/>timetable + live delays','EVENT':'Events 48<br/>town + district only','WINTER':'Winter items 72','UPD':'Island Updates 4','GUIDE':'Guides 36','WX':'Weather<br/>live 8 areas + climate by month',
 'KNOW':'Know before you go<br/>68 facts','PART':'Partners 4 + offers','PHOTO':'Photos 153<br/>(0 hotels, 0 venues)','APH':'Aphrodite<br/>14 tools','BASE':'Your base / Where am I<br/>(on the phone only)','SAVED':'Saved list<br/>(name + link only)','SEARCH':'Site search index<br/>5,736 rows',
 'G_DESC':'MISSING: beach write-ups<br/>4 of 132 have one','G_HRS':'MISSING: venue opening hours<br/>1 of 3,842','G_FAM':'MISSING: verified family<br/>and age data','G_SEA':'MISSING: sea and wind<br/>per beach','G_EVLL':'MISSING: event pins<br/>0 of 48',
}
E = [
 ('DEST','PLACE','S','dest id'),('DEST','HOTEL','S','area code d'),('DEST','WX','S','area centre'),('DEST','BEACH','S','area code'),('DEST','EAT','S','area + cuisine pages'),
 ('PLACE','BEACH','S','pin within 350 m'),('PLACE','ATT','S','place field (walks)'),('UPD','PLACE','S','places: slugs'),('GUIDE','PLACE','S','links in text (18 places)'),
 ('BEACH','HOTEL','S','hotels-near 1.5 km'),('BEACH','BUS','S','direct buses'),('PLACE','BUS','S','direct buses'),('ATT','EAT','S','inside list'),
 ('HOTEL','PHARM','S','district link'),('BUS','HOTEL','S','near this stop'),('EVENT','GUIDE','S','guide field (6)'),('MOTOR','BASE','S','nearest by drive'),
 ('BASE','BEACH','S','distance + taxi range'),('BASE','APH','S','my base'),('PART','GUIDE','S','airport guides slot'),('WINTER','ATT','S','record ids (16)'),
 ('APH','PHARM','S','tool'),('APH','BUS','S','tool'),('APH','EVENT','S','tool by district'),('APH','UPD','S','tool'),('APH','GUIDE','S','tool'),('APH','KNOW','S','tool'),('APH','WX','S','tool'),('APH','PART','S','tool'),
 ('HOTEL','EAT','S','around: distance'),('BEACH','EAT','S','around: distance'),
 # data exists, not shown
 ('PLACE','GUIDE','D','reverse of guide links'),('HOTEL','BUS','D','93% have a stop in 400 m'),('HOTEL','WX','D','area code'),('BEACH','WX','D','area code'),
 ('EVENT','DEST','D','district + town'),('EVENT','HOTEL','D','town string 37/48'),('WX','ATT','D','indoor flag (Aphrodite only)'),('WX','EVENT','D','month overlap'),
 ('BEACH','KNOW','D','lifeguard, turtle, sea facts'),('HOTEL','GUIDE','D','airport guide by area'),('HOTEL','BEACH','D','hotels-near page by id'),
 ('SEARCH','GUIDE','D','not indexed'),('SEARCH','EVENT','D','not indexed'),('SEARCH','UPD','D','not indexed'),('BASE','EVENT','D','area to district'),('BASE','WX','D','area'),
 ('APH','GUIDE','D','page context missing on guides'),('SAVED','BASE','D','no pins saved'),('UPD','EVENT','D','no shared ids'),('PART','BEACH','D','boat partner near harbour (approval lane)'),
 # missing
 ('EVENT','G_EVLL','R','blocks events near you'),('PHOTO','HOTEL','R','0 of 770'),('PHOTO','EAT','R','0 of 3,072'),('BEACH','G_DESC','R','what makes it special'),
 ('EAT','G_HRS','R','open now'),('ATT','G_FAM','R','suits my family'),('BEACH','G_FAM','R','suits my family'),('BEACH','G_SEA','R','calm today'),
 ('ESS','HOTEL','S','around: nearest essentials'),
]
cls = {'S':'solid','D':'dashed','R':'red'}
out = ['%% We Love Cyprus: entity relationship map (data audit, 1 Dec 2026)',
       '%% Solid = data exists and a page shows it. Dashed = data exists, not shown. Red = data or link missing.',
       'flowchart LR']
for k,v in nodes.items(): out.append(f'  {k}["{v}"]')
idx = {'S':[], 'D':[], 'R':[]}
for i,(a,b,t,l) in enumerate(E):
    arrow = '-->' if t=='S' else '-.->' if t=='D' else '-->'
    out.append(f'  {a} {arrow}|"{l}"| {b}')
    idx[t].append(str(i))
out.append('  classDef core fill:#E8F1F6,stroke:#2E6E8E,color:#0f2a3a')
out.append('  classDef gap fill:#FBEAEA,stroke:#B3261E,color:#4a0f0b')
out.append('  classDef me fill:#FFF4DC,stroke:#A86B00,color:#3d2a00')
out.append('  class DEST,PLACE,BEACH,HOTEL,EAT,ATT,PHARM,ESS,MOTOR,BUS,WX,KNOW,GUIDE,UPD,EVENT,WINTER,PART core')
out.append('  class PHOTO,G_DESC,G_HRS,G_FAM,G_SEA,G_EVLL gap')
out.append('  class APH,BASE,SAVED,SEARCH me')
out.append(f'  linkStyle {",".join(idx["S"])} stroke:#2E6E8E,stroke-width:2px')
out.append(f'  linkStyle {",".join(idx["D"])} stroke:#8a8a8a,stroke-width:1.5px,stroke-dasharray:6 4')
out.append(f'  linkStyle {",".join(idx["R"])} stroke:#B3261E,stroke-width:2.5px')
open('/home/claude/research/findings/data-map.mmd','w').write('\n'.join(out)+'\n')
print(len(E),'edges', {k:len(v) for k,v in idx.items()})
