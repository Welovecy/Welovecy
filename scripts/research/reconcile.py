"""Reconcile a research sheet (CSV) with what the site already holds, so nothing is added twice.

Matches each row's Name and "Aliases to match" against every name in data/*.json and prints,
per category, MATCH (already on site: enrich), maybe (check by hand) or new.
Writes the full result as JSON for the next step. It changes no data.

Run: python3 scripts/research/reconcile.py <sheet.csv> [out.json]
"""
import csv,json,re,glob,collections,sys,difflib,unicodedata
f=sys.argv[1]
OUT=sys.argv[2] if len(sys.argv)>2 else "data/work/reconcile.json"
rows=list(csv.DictReader(open(f,encoding='utf-8-sig')))
STOP=set("the a an and of at in by to for cyprus ltd co hotel resort spa club centre center experience experiences tour tours day trip cruise cruises paphos limassol larnaca latchi village traditional workshop private public park family golf with from la le el de".split())
def norm(s):
    s=unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9 ]+',' ',s)
def toks(s): return [t for t in norm(s).split() if t not in STOP and len(t)>2]
site=[]  # (name, source, id)
def add(n,src,i=""):
    if n and isinstance(n,str): site.append((n,src,i))
def walk(o,src):
    if isinstance(o,dict):
        n=o.get('n') or o.get('name') or o.get('title'); i=o.get('i') or o.get('id') or o.get('slug') or ''
        if n: add(n,src,str(i))
        for k in ('aka','alias','aliases'):
            v=o.get(k)
            if isinstance(v,list):
                for x in v: add(x,src,str(i))
        for v in o.values(): walk(v,src)
    elif isinstance(o,list):
        for v in o: walk(v,src)
for p in ['businesses','extra_businesses','pois','attractions','activities','boats','golf','makers','events','guide','wedding_venues','partners','partner_offers','place_facts','content']:
    try: walk(json.load(open(f'data/{p}.json')),p)
    except Exception as e: print('skip',p,e,file=sys.stderr)
try:
    al=json.load(open('data/aliases.json'))
    for k,v in (al.items() if isinstance(al,dict) else []):
        for x in (v if isinstance(v,list) else [v]): add(x,'aliases',k)
except Exception as e: pass
idx=collections.defaultdict(set)
for j,(n,src,i) in enumerate(site):
    for t in set(toks(n)): idx[t].add(j)
def match(name,aliases=""):
    best=(0,None)
    for cand in [name]+[a.strip() for a in aliases.split(';') if a.strip()]:
        # operator part before an en dash, too
        parts=[cand]+[x.strip() for x in re.split(r' [–-] |: ',cand)][:1]
        for c in parts:
            tk=set(toks(c))
            if not tk: continue
            pool=collections.Counter()
            for t in tk:
                for j in idx.get(t,()): pool[j]+=1
            for j,cnt in pool.most_common(40):
                sn=site[j][0]; st=set(toks(sn))
                if not st: continue
                jac=len(tk&st)/len(tk|st)
                ratio=difflib.SequenceMatcher(None,norm(c),norm(sn)).ratio()
                sc=max(jac,ratio*0.95)
                if len(tk&st)>=2 and jac>=0.5: sc=max(sc,0.8)
                if sc>best[0]: best=(sc,site[j])
    return best
out=[]
for r in rows:
    sc,m=match(r['Name'],r['Aliases to match'])
    out.append((r,sc,m))
json.dump([{**r,'_sc':round(sc,2),'_m':m} for r,sc,m in out],open(OUT,'w'),ensure_ascii=False)
cats=collections.defaultdict(list)
for r,sc,m in out: cats[r['Category']].append((r,sc,m))
for c,L in cats.items():
    print(f"\n## {c} ({len(L)})")
    for r,sc,m in L:
        tag='MATCH' if sc>=0.78 else ('maybe' if sc>=0.55 else 'new? ')
        print(f" {tag} {sc:.2f} | {r['Name'][:52]:52} | {(r['Town or area'] or r['Region'])[:12]:12} | {r['Status'][:8]:8} | {(m[0][:34]+' ['+m[1]+']') if m and sc>=0.55 else ''}")
