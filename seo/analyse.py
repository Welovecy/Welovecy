import json,re,collections,sys
P=json.load(open('crawl.json'))
def typ(p):
    s=p.split('/')
    if p=='/':return 'home'
    if p.startswith('/listing/'):
        if p.endswith('/around'):return 'listing-around'
        i=s[2]; pre=i.split('-')[0]
        return 'listing:'+pre
    if p.startswith('/buses/stop/'):return 'bus-stop'
    if p.startswith('/places/') and p.endswith('/around'):return 'place-around'
    return '/'.join(s[:2])+('/*'*(len(s)-2))
fetched={p:o for p,o in P.items() if not o.get('skipped') and not o.get('err')}
print('total known',len(P),'fetched',len(fetched),'skipped',sum(1 for o in P.values() if o.get('skipped')),'err',sum(1 for o in P.values() if o.get('err')))
st=collections.Counter(o['status'] for o in fetched.values()); print('status',st)
for p,o in fetched.items():
    if o['status']!=200: print(' non200',o['status'],p,o.get('loc'))
T=collections.defaultdict(list)
for p,o in fetched.items(): T[typ(p)].append((p,o))
print('\n%-26s %5s %5s %5s %6s %6s %5s %5s %5s %5s %6s %6s'%('type','n','insm','noidx','depthA','depthX','h1!=1','tLong','dNone','dLong','words','ms'))
for t,L in sorted(T.items(),key=lambda x:-len(x[1])):
    ok=[o for p,o in L if o['status']==200]
    if not ok: continue
    ds=[o['depth'] for o in ok if o['depth'] is not None]
    noidx=sum(1 for o in ok if o['robots'] and 'noindex' in o['robots'])
    print('%-26s %5d %5d %5d %6.1f %6s %5d %5d %5d %5d %6d %6d'%(t,len(ok),sum(o['inSitemap'] for o in ok),noidx,sum(ds)/len(ds) if ds else -1,max(ds) if ds else '-',sum(o['h1']!=1 for o in ok),sum(len(o['title'] or '')>65 for o in ok),sum(not o['desc'] for o in ok),sum(len(o['desc'] or '')>165 for o in ok),sorted(o['words'] for o in ok)[len(ok)//2],sorted(o['ms'] for o in ok)[len(ok)//2]))
