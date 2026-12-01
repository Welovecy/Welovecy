import json,collections,datetime,gzip,os,re,glob
D='/home/claude/welovecy/data/'
J=lambda f: json.load(open(D+f))
b=J('businesses.json'); ex=J('extra_businesses.json'); p=J('pois.json'); att=J('attractions.json')['items']
mot=J('motoring.json')['items']; img=J('images.json'); c=J('content.json'); g=J('guide.json')
ev=J('events.json')['events']; kn=J('knowledge.json'); res=J('research.json'); duty=J('duty.json')
fuel=J('fuel.json'); bus=J('bus.json'); w=J('winter.json'); pa=J('partners.json')['partners']
pct=lambda a,n: f"{a}/{n} ({100*a/n:.0f}%)" if n else "0/0"
print('img prefixes',collections.Counter(k.split('-')[0] for k in img))
print('img licences',collections.Counter(v.get('l') for v in img.values()))
def bstats(name,rs):
    n=len(rs)
    ll=sum(1 for r in rs if r.get('ll')); prec=sum(1 for r in rs if r.get('ll') and not r.get('pr'))
    ph=sum(1 for r in rs if f"biz-{r['i']}" in img)
    print(f"| {name} | {n} | pin {pct(ll,n)} | precise {pct(prec,n)} | photo {pct(ph,n)} | cuisine {pct(sum(1 for r in rs if r.get('cz')),n)} | stars {pct(sum(1 for r in rs if r.get('c')),n)} | web {pct(sum(1 for r in rs if r.get('w')),n)} | phone {pct(sum(1 for r in rs if r.get('p')),n)} | hrs {pct(sum(1 for r in rs if r.get('hrs')),n)} | vt {pct(sum(1 for r in rs if r.get('vt')),n)}")
for gg in ['hotel','apart','eat','cafe','night']:
    bstats(gg,[r for r in b if r['g']==gg])
print('ls by g',{gg:collections.Counter(r.get('ls') for r in b if r['g']==gg) for gg in ['hotel','apart','eat']})
print('pr by g',{gg:collections.Counter(r.get('pr') for r in b if r['g']==gg) for gg in ['hotel','apart','eat','cafe','night']})
print('b by d',collections.Counter(r['d'] for r in b))
print('sd dates',collections.Counter(r['sd'] for r in b).most_common(10))
print('extra',len(ex),collections.Counter(r['g'] for r in ex))
print('vt',collections.Counter(r.get('vt') for r in b).most_common(30))
print('cz',collections.Counter(x for r in b for x in r.get('cz',[])).most_common(20))
# beaches
be=[r for r in p if r['k']=='beach']
print('beach pr',collections.Counter(r['pr'] for r in be), 'bf',sum(1 for r in be if r['bf']))
# place pages
places={**c['PLACES']}; gp={x['slug']:x for x in g['places']}
allp=list(places)+list(gp)
print('places',len(places),len(gp),len(allp))
def has(slug,f):
    v=(places.get(slug) or {}).get(f) or (g['enrich'].get(slug) or {}).get(f) or (gp.get(slug) or {}).get(f)
    return bool(v)
for f in ['intro','why','features','how','before','legend','nearby','sources','interests','checked','unesco']:
    print(' place field',f,pct(sum(has(s,f) for s in allp),len(allp)))
print(' place photo',pct(sum(f'place-{s}' in img for s in allp),len(allp)))
print(' place cats',collections.Counter((places.get(s) or gp.get(s)).get('cat') for s in allp))
print(' place dests',collections.Counter((places.get(s) or gp.get(s)).get('dest') for s in allp))
# beach photos: beach-<id> or a place page (approx: place beach within 350m)
import math
def km(a,b2):
    R=6371;la1,lo1,la2,lo2=map(math.radians,[a[0],a[1],b2[0],b2[1]])
    return 2*R*math.asin(math.sqrt(math.sin((la2-la1)/2)**2+math.cos(la1)*math.cos(la2)*math.sin((lo2-lo1)/2)**2))
pll=c['PLL']; 
placell={s:(pll.get(s) or (gp.get(s) or {}).get('ll')) for s in allp}
beachplaces=[s for s in allp if (places.get(s) or gp.get(s)).get('cat')=='Beach']
bp=set()
for s in beachplaces:
    if not placell[s]: continue
    best=min(be,key=lambda r: km(placell[s],r['ll']))
    if km(placell[s],best['ll'])<0.35: bp.add(best['i'])
bph=sum(1 for r in be if f"beach-{r['i']}" in img or r['i'] in bp)
print('beaches with place page',len(bp),'of',len(be),'beach photos (own or via place)',pct(bph,len(be)), 'beach-<id> photos',sum(1 for r in be if f"beach-{r['i']}" in img))
print('beach fac',pct(sum(1 for r in be if r.get('fac')),len(be)),'bw',pct(sum(1 for r in be if r.get('bw')),len(be)),'info',pct(sum(1 for r in be if r.get('info')),len(be)))
print('beach acc vals',collections.Counter(str(r.get('acc'))[:30] for r in be).most_common(5))
print('beach sf',collections.Counter(r.get('sf') for r in be))
print('beach desc',sum(1 for r in be if r.get('desc')))
# family suitability proxy fields
print('family proxies: lifeguards',sum(1 for r in be if 'Lifeguards' in (r.get('fac') or [])),'playground',sum(1 for r in be if 'Playground' in (r.get('fac') or [])),'sandy',sum(1 for r in be if (r.get('sf') or '').lower().startswith('sand')))
# attractions
print('attr',len(att),'desc',sum(1 for r in att if r.get('desc')),'hrs',pct(sum(1 for r in att if r.get('hrs')),len(att)),'photo',pct(sum(1 for r in att if f"poi-{r['i']}" in img),len(att)),'inside>0',sum(1 for r in att if r['inside']),'place link',sum(1 for r in att if r.get('place')))
print('attr research hours',len(res['hours']))
# pharmacies
ph=[r for r in p if r['k']=='pharmacy']
print('pharm pin',pct(sum(1 for r in ph if r.get('ll')),len(ph)),'precise',pct(sum(1 for r in ph if r.get('ll') and not r.get('pr')),len(ph)))
for k in ['market','health']:
    rs=[r for r in p if r['k']==k]
    print(k,'pin',pct(sum(1 for r in rs if r.get('ll')),len(rs)),'precise',pct(sum(1 for r in rs if r.get('ll') and r.get('pr') not in ('approx','area')),len(rs)),'hrs',pct(sum(1 for r in rs if r.get('hrs')),len(rs)))
# duty
print('duty',duty['from'],duty['to'],duty['built'],{k:len(v) if hasattr(v,'__len__') else v for k,v in duty['d'].items()})
k0=list(duty['d'])[0]; v0=duty['d'][k0]; print(' sample duty', type(v0), str(v0)[:300])
# events
today='2026-12-01'
print('events',len(ev),collections.Counter(e.get('status') for e in ev),collections.Counter(e.get('type') for e in ev))
print(' ev source',pct(sum(1 for e in ev if e.get('source')),len(ev)),'guide link',sum(1 for e in ev if e.get('guide')),'with ll',sum(1 for e in ev if e.get('ll')),'past (end<today)',sum(1 for e in ev if (e.get('end') or e.get('start') or '9')<today))
print(' ev keys',collections.Counter(k for e in ev for k in e))
print(' ev town',collections.Counter(e.get('town') for e in ev).most_common(15))
print(' ev checked',collections.Counter(e.get('checked') for e in ev).most_common(5))
# winter
print('winter',len(w['items']),collections.Counter(i['cat'] for i in w['items']), 'll',sum(1 for i in w['items'] if i.get('ll')))
# knowledge
print('know',len(kn['facts']),kn['checked'],collections.Counter(f['sec'] for f in kn['facts']),'src',sum(1 for f in kn['facts'] if f.get('src')))
# fuel
print('fuel weeks',[x['date'] for x in fuel['weeks']])
# bus
print('bus stops',len(bus['stops']),'routes',len(bus['routes']),'source',bus['source'])
print('bus stops north of ?', )
gz=gzip.open(D+'bus_times.json.gz').read(); bt=json.loads(gz)
print('bus_times keys',list(bt.keys())[:5] if isinstance(bt,dict) else type(bt), len(gz))
for k,v in list(bt.items())[:3]: print('  ',k,str(v)[:300])
# partners
print('partners',[(x['id'],x['status'],x['kind']) for x in pa])
# updates
for f in glob.glob('/home/claude/welovecy/content/updates/*.md'):
    t=open(f).read(); fm=t.split('---')[1]
    print('update',os.path.basename(f),re.findall(r'^(expires|status|places|place|published|updated|warning|category):.*$',fm,re.M))
# guides
gl=glob.glob('/home/claude/welovecy/content/guides/*.md')
for f in gl[:3]:
    print('guide fm',open(f).read().split('---')[1][:600])
print('aliases',len(J('aliases.json')['aliases']))
print('climate areas',list(J('climate.json')['areas'])[:8],J('climate.json')['source'])
print('profiles', {k:[l['slug'] for l in v['localities']] for k,v in J('profiles.json')['profiles'].items()})
print('quiz',len(J('quiz.json')))
