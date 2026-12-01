import json,re,collections
exec(open('analyse.py').read().split("fetched={")[0])
P=json.load(open('crawl.json'))
F={p:o for p,o in P.items() if not o.get('skipped') and o.get('status')==200}
B='https://www.welovecy.com'
bad=[(p,o['canon']) for p,o in F.items() if o['canon']!=B+(p if p!='/' else '/') and o['canon']!=B+p]
print('canonical mismatches',len(bad)); [print(' ',x) for x in bad[:15]]
nocanon=[p for p,o in F.items() if not o['canon']]; print('no canonical',len(nocanon),nocanon[:5])
idx={p:o for p,o in F.items() if not (o['robots'] and 'noindex' in o['robots'])}
tc=collections.Counter(o['title'] for o in idx.values()); d=[(t,c) for t,c in tc.items() if c>1]
print('indexable pages',len(idx),'dup titles groups',len(d),'pages',sum(c for t,c in d)); [print('  ',c,t) for t,c in sorted(d,key=lambda x:-x[1])[:12]]
dc=collections.Counter(o['desc'] for o in idx.values()); d=[(t,c) for t,c in dc.items() if c>1]
print('dup desc groups',len(d),'pages',sum(c for t,c in d)); [print('  ',c,t[:120]) for t,c in sorted(d,key=lambda x:-x[1])[:8]]
print('lang',collections.Counter(o['lang'] for o in F.values()),'hreflang',sum(o['hreflang']>0 for o in F.values()))
print('og image missing',sum(not o['ogImage'] for o in idx.values()))
print('og image hosts',collections.Counter(re.sub(r'\?.*','',o['ogImage'] or '') .split('/')[3] if o['ogImage'] else None for o in idx.values()).most_common(5))
ld=collections.Counter()
for p,o in idx.items():
  for j in o['ld']:
    if '@graph' in j: 
      for g in j['@graph']: ld[g.get('@type') if isinstance(g.get('@type'),str) else str(g.get('@type'))]+=1
    else: ld[str(j.get('@type'))]+=1
print('JSON-LD types on indexable',ld.most_common(30))
print('ld parse errors',sum(1 for o in F.values() for j in o['ld'] if '_err' in j))
print('no breadcrumb indexable',sum(not o['crumbs'] for o in idx.values()), [p for p,o in idx.items() if not o['crumbs']][:30])
print('img no alt pages',sum(o['imgNoAlt']>0 for o in F.values()))
# p ids
for p in sorted(x for x in F if re.match(r'/listing/p\d',x))[:5]: print(p,F[p]['title'],F[p]['robots'])
for p in [x for x in F if x.startswith('/listing/osm')][:3]: print(p,F[p]['title'],F[p]['desc'])
for p in [x for x in F if x.startswith('/essentials/')][:4]: print(p,F[p]['title'],F[p]['robots'],F[p]['inSitemap'])
