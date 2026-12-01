import json,math,re,glob,collections,gzip
D='/home/claude/welovecy/'
J=lambda f: json.load(open(D+'data/'+f))
def km(a,b):
    R=6371;la1,lo1,la2,lo2=map(math.radians,[a[0],a[1],b[0],b[1]])
    return 2*R*math.asin(math.sqrt(math.sin((la2-la1)/2)**2+math.cos(la1)*math.cos(la2)*math.sin((lo2-lo1)/2)**2))
b=J('businesses.json'); p=J('pois.json'); bus=J('bus.json')['stops']; ev=J('events.json')['events']; att=J('attractions.json')['items']
c=J('content.json'); g=J('guide.json'); w=J('winter.json')['items']
be=[r for r in p if r['k']=='beach']
eat=[r for r in b if r['g'] in('eat','cafe','night') and r.get('ll') and not r.get('pr')]
stay=[r for r in b if r['g'] in('hotel','apart') and r.get('ll')]
def within(x,pool,d): return sum(1 for y in pool if km(x['ll'],y['ll'])<=d)
print('beaches with >=1 precise eat within 500m', sum(1 for r in be if within(r,eat,0.5)), '/',len(be))
print('beaches with >=3 eat within 1km', sum(1 for r in be if within(r,eat,1.0)>=3))
print('beaches with bus stop within 500m', sum(1 for r in be if within(r,bus,0.5)))
print('hotels/apts (pinned) with bus stop within 400m', sum(1 for r in stay if within(r,bus,0.4)),'/',len(stay))
print('hotels with beach within 1.5km', sum(1 for r in stay if within(r,be,1.5)))
# events -> places by town string
towns=set(r['tw'] for r in b)|set(r.get('tw','') for r in p)
places={**{s:v for s,v in c['PLACES'].items()},**{x['slug']:x for x in g['places']}}
pnames={s:(v.get('name') or '') for s,v in places.items()}
locs=set((v.get('loc') or '') for v in places.values())
m_town=sum(1 for e in ev if e['town'] in towns); print('events whose town string matches a business/poi town',m_town,'/',len(ev))
print('events with venue',sum(1 for e in ev if e.get('venue')),'events whose venue/town names a place page', sum(1 for e in ev if any(n and (n.lower() in (e.get('venue','')+' '+e['town']).lower()) for n in pnames.values())))
print('events district',collections.Counter(e['district'] for e in ev))
# guides -> internal links
inl=collections.Counter(); gl={}
for f in glob.glob(D+'content/guides/*.md'):
    t=open(f).read(); links=re.findall(r'\]\((/[^)\s]+)\)',t)+re.findall(r'href:\s*(/\S+)',t)
    gl[f.split('/')[-1][:-3]]=links
    for l in links: inl[l.split('#')[0].split('/')[1]]+=1
print('guide internal link targets by section',inl.most_common())
plinked=set(l.split('/')[2].split('#')[0] for ls in gl.values() for l in ls if l.startswith('/places/'))
print('places linked from >=1 guide',len(plinked),'of',len(places))
llinked=set(l.split('/')[2] for ls in gl.values() for l in ls if l.startswith('/listing/'))
print('listings linked from guides',len(llinked))
print('guides with 0 internal links',[k for k,v in gl.items() if not v])
# related field
rel=0
for f in glob.glob(D+'content/guides/*.md'):
    if re.search(r'^related:',open(f).read(),re.M): rel+=1
print('guides with related:',rel)
# guide image/ topic
# updates places
for f in glob.glob(D+'content/updates/*.md'):
    t=open(f).read(); m=re.search(r'^places:(.*?)^\w',t,re.M|re.S); print('update',f.split('/')[-1],(m.group(1).strip() if m else '')[:120].replace('\n',' '))
# winter items match attractions by name?
attn={a['n'].lower():a['i'] for a in att}
print('winter items',len(w),'with town',sum(1 for i in w if i.get('town')),'with addr',sum(1 for i in w if i.get('addr')), 'rec ids?',collections.Counter(type(i.get('rec')).__name__ for i in w), [i.get('rec') for i in w][:8])
# places with nearby set
print('places with nearby',sum(1 for v in places.values() if v.get('nearby')))
# places interests
print('interests',collections.Counter(x for v in places.values() for x in v.get('interests',[])))
# hotel 'in' fields
print('venues inside hotels', sum(1 for r in b if r.get('in')), 'inside attractions', sum(len(a['inside']) for a in att))
# beaches: family proxies
print('beach family-proxy: lifeguards+sand+toilets', sum(1 for r in be if 'Lifeguards' in (r.get('fac') or []) and (r.get('sf') or '').startswith('Sand') and 'Toilets' in (r.get('fac') or [])))
# duty pins approx
dd=J('duty.json')['d']; n=a=0
for dist,days in dd.items():
    for day,lst in days.items():
        for x in lst: n+=1; a+= 1 if x.get('approx') else 0
print('duty entries',n,'approx pins',a)
