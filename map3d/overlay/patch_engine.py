"""Our changes to the engine's own source, kept small and repeatable. Usage: python3 patch_engine.py <engine folder>
1. loads our layer; 2. a Cyprus palette (pale render, flat light roofs, some tile roofs; olive and pine greens; a Mediterranean sea).
Each step looks for its own marker (never the bare word CYPRUS, which once let one step switch another off on a fresh copy of the engine).
Each step checks the text it expects, so an engine update that moves it fails loudly instead of silently."""
import sys, re
root = sys.argv[1]
def edit(path, fn):
    p = f"{root}/{path}"; s = open(p).read(); t = fn(s)
    if t != s: open(p, "w").write(t)
def main_ts(s): return s if "wlc.ts" in s else s.rstrip("\n") + "\nimport './wlc.ts';\n"
def buildings(s):
    if "CYPRUS palette" in s: return s
    a = "  else { wall=pick(vec3(.56,.55,.53),vec3(.64,.60,.55),vec3(.40,.38,.37),vec3(.58,.40,.31),r); roof=vec3(.52,.51,.49); fh=3.4; ww=2.1; wf=.6; wfh=.62; glass=.35; }"
    assert a in s, "buildings.ts: style table moved"
    b = a + "\n  /* CYPRUS palette */ if(st!=5&&st!=6&&st!=8){ wall=pick(vec3(.90,.88,.82),vec3(.86,.82,.74),vec3(.93,.92,.88),vec3(.82,.77,.68),r); if(r3>.86) wall=vec3(.80,.66,.52); roof=pick(vec3(.78,.76,.72),vec3(.71,.69,.66),vec3(.83,.82,.79),vec3(.67,.63,.58),r2); if(tint==4) roof=mix(vec3(.62,.37,.27),vec3(.71,.46,.34),r2); /* terracotta only where the roof is pitched */ glass=0.; }"
    return s.replace(a, b)
def tree_colours(s):
    a = "vec3 g=mix(vec3(.115,.170,.070),vec3(.185,.225,.095),r2); if(con) g=mix(vec3(.060,.112,.072),vec3(.092,.140,.084),r2);"
    if a not in s: assert "CYPRUS: olive" in s, "trees.ts: colours moved"; return s
    return s.replace(a, "/* CYPRUS: olive and carob, pine */ vec3 g=mix(vec3(.170,.195,.105),vec3(.250,.265,.150),r2); if(con) g=mix(vec3(.085,.140,.075),vec3(.125,.180,.095),r2);")
def water(s):
    a = "vec3 wc=mix(vec3(.100,.200,.205),vec3(.040,.118,.150),smoothstep(0.,.13,sd)); wc=mix(wc,vec3(.020,.066,.104),smoothstep(.2,1.,sd));"
    if a not in s: assert "CYPRUS: turquoise" in s, "water.ts: colours moved"; return s
    return s.replace(a, "/* CYPRUS: turquoise shallows to a deep Mediterranean blue */ vec3 wc=mix(vec3(.085,.330,.345),vec3(.035,.205,.300),smoothstep(0.,.13,sd)); wc=mix(wc,vec3(.016,.095,.195),smoothstep(.2,1.,sd));")
def ground(s):
    if "CYPRUS ground" in s: return s
    new = {"land": "#d6c39a", "park": "#9fb56d", "wood": "#7f9a5c", "grass": "#b2bd7a", "pitch": "#7fae60", "golf": "#93b866", "beach": "#efdca6", "rock": "#bcab8e", "residential": "#dcd2bb", "commercial": "#e2d7c4",
           "parking": "#c2bcaf", "plaza": "#e4d7bd", "scrub": "#98a468", "reserve": "#93a868", "pool": "#35b4d8", "sidewalk": "#d2cabb", "footpath": "#dccfb4", "service": "#aaa498", "street": "#918e89", "avenue": "#86837f", "pier": "#b08c5e"}
    import re
    for k, v in new.items():
        pat = re.compile(r"\['" + k + r"', '#[0-9a-fA-F]{6}'\]"); assert pat.search(s), "ground.ts: no colour for " + k; s = pat.sub("['" + k + "', '" + v + "']", s, 1)
    return s.replace("const PAL: [string, string][] = [", "/* CYPRUS ground: warm earth, golden sand, bright pools, dry greens */ const PAL: [string, string][] = [", 1)
def layers(s):
    a = "{ id: 'traffic', name: 'Ambient traffic', group: 'Moving', on: true,"
    if a not in s: assert "on: false, icon: 'car', color: '#8d8a86'" in s, "layers.ts: traffic layer moved"; return s
    return s.replace(a, "{ id: 'traffic', name: 'Ambient traffic', group: 'Moving', on: false,")  # simulated cars could be mistaken for live traffic
def bounce(s):
    if "CYPRUS bounce" in s: return s
    a = "  vec3 c=lit(alb,N,vW,ao);"
    assert a in s, "buildings.ts: lighting line moved"
    # pale ground under strong sun throws light back into the shade: walls facing away from the sun are not grey here
    return s.replace(a, "  /* CYPRUS bounce */ if(st!=5&&st!=6&&st!=8) ao=mix(ao,1.,.35);\n" + a + "\n  if(st!=5&&st!=6&&st!=8) c+=alb*vec3(.17,.15,.12)*(1.-clamp(up,0.,1.))*clamp(1.-uLamps,0.,1.);")
def kerbs(s):
    if "CYPRUS kerb" in s: return s
    a = "    alb*=.94+.1*noise(vW.xz*.021);"
    assert a in s, "ground.ts: road shading moved"
    # close-range detail, drawn by how large a pixel is on the ground, so it costs nothing from afar: asphalt grain, and a pale kerb stone
    # along the true edge of every carriageway (the edge is surveyed; the stone itself is illustrative)
    return s.replace(a, a + "\n    /* CYPRUS kerb */ { float near=smoothstep(.5,.08,px); alb*=1.-.10*near*(noise(vW.xz*2.3)-.5)-.06*near*(noise(vW.xz*9.)-.5); if(m>=29&&m<=32){ float k=band(abs(d),hw-.14,.13,aa)*smoothstep(1.1,.25,px); alb=mix(alb,vec3(.80,.78,.73),k*.9); alb*=1.-.22*band(abs(d),hw-.36,.08,aa)*smoothstep(.6,.15,px); } }")
def trees(s):
    if "CYPRUS crown" in s: return s
    a = "  float ao=mix(.42,1.,smoothstep(.05,.85,vY));"
    assert a in s, "trees.ts: shading moved"
    b = "  if(con){ float t=clamp((p.y-.12)/.88,0.,1.); p.xz*=mix(1.25,.18,t)*.62; rad*=.85; H*=1.08; }"
    assert b in s, "trees.ts: conifer shape moved"
    # illustrative: the dark 'conifer' share of trees becomes the slim Mediterranean cypress instead of a northern fir;
    # crowns get clumps of leaf and shade, a ragged leafy outline up close, and a brown trunk
    s = s.replace(b, "  if(con){ float t=clamp((p.y-.12)/.88,0.,1.); p.xz*=mix(.78,.16,t*t)*.40; rad*=.85; H*=1.45; }")
    s = s.replace("fragmentShader: FRAG, alphaToCoverage: true });", "fragmentShader: FRAG, alphaToCoverage: true, side: THREE.DoubleSide });")
    assert "side: THREE.DoubleSide" in s, "trees.ts: material line moved"
    return s.replace(a, "  /* CYPRUS crown */ float tpx=length(dFdx(vW)); bool trunk=vLp.y<.27&&length(vLp.xz)<.13;\n  if(!trunk){ float lf=sin(vLp.x*47.+vR*50.)*sin(vLp.y*53.+vLp.z*43.)+.7*sin(vLp.z*97.+vLp.x*31.)*sin(vLp.y*89.+vR*9.)+.4*sin(vLp.x*171.+vLp.y*140.)*sin(vLp.z*163.); if(tpx<.22&&lf>mix(1.2,.62,smoothstep(.22,.04,tpx))) discard; g*=.80+.30*sin(vLp.x*9.+vR*30.)*sin(vLp.y*11.+vLp.z*8.); g=mix(g,g*vec3(1.28,1.24,.95),smoothstep(.55,.95,vLp.y)*.5); if(!gl_FrontFacing) g*=.5; } else g=vec3(.27,.20,.14);\n" + a)
def shore(s):
    if "CYPRUS shore" in s: return s
    a = "    c+=(vec3(.8)*foam*.22+vec3(.75)*cap)*(uSunCol*.19+uSkyCol*.6);"
    assert a in s, "water.ts: foam line moved"
    # illustrative coast: pale sand showing through the shallows, lines of surf rolling in and breaking, and lace of foam on the waterline.
    # dm is metres from the shore (from the baked shore map, about 7 m a step, so the bands are soft, not surveyed depth)
    return s.replace(a, a + """
    /* CYPRUS shore */ { float dm=sd*1800.; vec3 lite=uSunCol*.62+uSkyCol*.78; float shal=smoothstep(60.,5.,dm);
      c=mix(c,vec3(.30,.70,.68)*lite,shal*.50); c=mix(c,vec3(.74,.80,.66)*lite,smoothstep(14.,0.,dm)*.42);
      c+=shal*.05*smoothstep(4.,.6,px)*noise(vW.xz*.31+vec2(uTime*.02,-uTime*.015))*uSunCol;
      float n1=noise(vW.xz*.012)*2.2+noise(vW.xz*.05)*.5; float w=fract(dm/11.+uTime*.085+n1); float grow=smoothstep(58.,10.,dm)*smoothstep(0.,6.,dm);
      float crest=smoothstep(0.,.06,w)*smoothstep(.30,.07,w); float lace=smoothstep(.35,.7,noise(vW.xz*.22+vec2(uTime*.03,0.))*.6+noise(vW.xz*.9)*.4);
      float surf=crest*grow*mix(.45,1.,lace)*smoothstep(11.,1.2,px);
      float reach=4.5+3.*sin(uTime*.55+n1*6.); float swash=smoothstep(reach,reach-3.5,dm)*mix(.55,1.,lace); swash=max(swash,smoothstep(2.2,0.,dm)*.8)*smoothstep(26.,2.,px);
      c=mix(c,vec3(.97,.98,.96)*lite,clamp(max(surf*.85,swash*.9),0.,1.)); }""")
def loader(s):
    if "wl-waves" in s: return s
    a = "<h1>%CITY_TITLE%</h1><p>Laying out the streets</p>"
    assert a in s, "index.html: loading screen moved"
    return s.replace(a, a + '<div class="wl-waves" aria-hidden="true"><i></i><i></i><i></i></div><div class="wl-early">An early release. We are still improving it, and more regions are on the way.</div>')
def fallback(s):
    if "Open the guide instead" in s: return s
    a = "h('video', { src: '/media/preview.mp4', poster: '/media/poster.jpg', autoplay: true, muted: true, loop: true, playsInline: true })"
    b = "location.reload(); } }, 'Try it anyway') : null));"
    c = "  f.querySelector('video')!.muted = true; document.body.append(f);"
    assert a in s and b in s and c in s, "main.ts: fallback moved"
    # a phone that cannot run the scene is sent back to the guide: the hotel's own 'what's around' page when it came for a hotel
    s = s.replace(a, "h('span', {})").replace(c, "  document.body.append(f);")
    return s.replace(b, "location.reload(); } }, 'Try it anyway') : null, h('a', { class: 'go', style: 'margin-left:8px', href: (() => { const id = new URLSearchParams(location.search).get('h'); return id ? '/listing/' + encodeURIComponent(id) + '/around' : '/protaras-riviera'; })() }, 'Open the guide instead')));")
def entry(s):
    if "wlc-3d" in s: return s
    a = "</div>\n<noscript>"
    assert a in s and "<style>" in s, "index.html: loading screen moved"
    # one product, not two: the browser cross-fades from the site page into this one (same-origin view transition), the loading
    # screen wears a still of this very scene at the camera's starting point (day or dusk by the Cyprus clock; each scene keeps its own two stills beside its page), so the real scene
    # fades in over its own picture, and a hotel's name is on the screen from the first frame (handed over by the door on the site)
    s = s.replace("<style>", "<style>@view-transition{navigation:auto}", 1)
    js = "<script>(function(){try{var b=document.querySelector('.boot'),h=+new Date().toLocaleString('en-GB',{timeZone:'Asia/Nicosia',hour:'numeric',hour12:false});b.style.backgroundImage='linear-gradient(rgba(12,20,28,.30),rgba(12,20,28,.74)),url(/3d/'+(location.pathname.split('/')[2]||'protaras')+'/'+(h>=7&&h<16?'day':'dusk')+'.jpg)';var s=JSON.parse(sessionStorage.getItem('wlc-3d')||'null'),id=new URLSearchParams(location.search).get('h');if(s&&s.n&&id&&s.id===id)b.querySelector('h1').textContent=s.n;}catch(e){}})();</script>"
    return s.replace(a, "</div>\n" + js + "\n<noscript>", 1)
def markings(s):
    a = "vec3 wl=vec3(.93,.91,.86), yl=vec3(.86,.66,.2);"
    if a not in s: assert "CYPRUS lines" in s, "ground.ts: road markings moved"; return s
    s = s.replace(a, "/* CYPRUS lines: centre lines are white here, not yellow */ vec3 wl=vec3(.93,.91,.86), yl=vec3(.93,.91,.86);")
    b = "  vec3 alb=uPal[m]; vec3 N=terrainN(vW.xz,2.1); float rough=noise(vW.xz*.011)*.6+noise(vW.xz*.0017)*.4; vec3 emit=vec3(0.); float road=0.;"
    assert b in s, "ground.ts: albedo line moved"
    # illustrative texture only: open ground and sand are not one flat colour, and this plain has patches of red earth
    return s.replace(b, b + "\n  if(m==0||m==7||m==10||m==11||m==17){ float mo=noise(vW.xz*.06)*.5+noise(vW.xz*.009+7.)*.5; alb*=.87+.26*mo; if(m==0) alb=mix(alb,vec3(.70,.50,.34),smoothstep(.55,.92,noise(vW.xz*.0035+11.))*.32); if(m==7) alb*=.97+.06*noise(vW.xz*.9); }")
def facades(s):
    if "CYPRUS facade" in s: return s
    a = "      if(st!=5&&px<.45&&lod>.5) alb*=1.-.18*smoothstep(wf*.5+.06,wf*.5,abs(fr.x))*smoothstep(wfh*.5+.02,wfh*.5+.10,-(fr.y-.04)+.02)*(1.-win);"
    assert a in s, "buildings.ts: window shading moved"
    # illustrative, not surveyed: a floor slab line and the shade under it on each storey, the look of balconied resort buildings
    return s.replace(a, a + "\n      /* CYPRUS facade */ if(st!=5&&st!=6&&st!=8&&H>6.5&&px<1.4){ float bf=fract(fv+.5); float slab=smoothstep(.11,.07,bf)*smoothstep(0.,.02,bf); alb=mix(alb,min(alb*1.14+.03,vec3(1.)),slab*.85); alb*=1.-.24*smoothstep(.36,.11,bf)*(1.-slab); }")
def rim(s):
    if "CYPRUS edge" in s: return s
    a = "e-=(noise(wp.xz*.00017)-.5)*2600.; f=max(f,1.-smoothstep(-200.,3000.,e));"
    assert a in s, "env.ts: edge fade moved"
    # the engine fades the last 3 to 5 km of a scene into haze; our resorts sit near the edges (Paphos harbour, Coral Bay, Ayia Thekla)
    return s.replace(a, "e-=(noise(wp.xz*.00017)-.5)*500.; f=max(f,1.-smoothstep(-200.,900.,e)); /* CYPRUS edge: a short fade at the rim, so resorts near the edge of a scene (Paphos harbour, Coral Bay, Ayia Thekla) stay clear */")
def extract(s):
    if "CYPRUS piers" in s: return s
    a = "        if not (hw or rw or ww or ae or mm == 'breakwater' or t.get('barrier') in ('city_wall', 'wall')): continue"
    b = "        if hw in ROAD:"
    c = "        if 'place' in t and 'name' in t: L['place'].append((x, y, t['place'], t['name'], t.get('population', '')))"
    assert a in s and b in s and c in s, "osm_extract.py: way branch moved"
    # CYPRUS piers: most jetties here are mapped as a single line, which the engine drops. A line pier becomes a deck 3 m wide
    # (a breakwater or groyne 5 m): the position is mapped, the width is our estimate.
    s = s.replace(a, a.replace("mm == 'breakwater'", "mm in ('breakwater', 'pier', 'groyne')"))
    s = s.replace(b, "        if mm in ('pier', 'groyne', 'breakwater') and not (hw or rw or ww or ae):  # CYPRUS piers\n            if g.length > 6: L['pier'].append((g.buffer(1.5 if mm == 'pier' else 2.5, cap_style='flat'), mm, t.get('floating', '')))\n            continue\n" + b, 1)
    # the name on screen is the one visitors know: the English name where the map has one
    return s.replace(c, c.replace("t['name'], t.get", "{'Peyia': 'Pegeia', 'Agia Napa': 'Ayia Napa', 'Pafos': 'Paphos', 'Yeroskipou': 'Geroskipou', 'Kato Pafos': 'Kato Paphos', 'Agia Thekla': 'Ayia Thekla'}.get(t.get('name:en') or t.get('int_name') or t['name'], t.get('name:en') or t.get('int_name') or t['name']), t.get"))  # and the spelling the guide uses
def reach(s):
    if "CYPRUS reach" in s: return s
    a = "if (/swiftshader|llvmpipe|softpipe|basic render|software/.test(g)) return 'software';"
    assert a in s, "device.ts: tier guess moved"
    s = s.replace(a, a.replace("'software'", "'mini'"))  # a software renderer gets the lightest tier, with the guide link as its way out, not a dead end
    # CYPRUS reach: the engine's detail ranges were set for a city of towers seen from far off. Our scenes are small (5 to 11 MB of tiles
    # against budgets of 80 MB and up), and at the old ranges the opening view on every device was past the full-detail distance:
    # box buildings, no trees, no pools. Full buildings now reach about 3.6 km on the lightest tier and 5.4 km on most phones.
    for tier, old, new in (('high', 'city: 1,', 'city: 1.25,'), ('medium', 'city: 0.72,', 'city: 1.1,'), ('low', 'city: 0.5,', 'city: 0.9,'), ('mini', 'city: 0.36,', 'city: 0.6,')):
        m = re.search(r"  " + tier + r": \{[^\n]*\n", s); assert m and old in m.group(0), "device.ts: settings moved (" + tier + ")"
        s = s.replace(m.group(0), m.group(0).replace(old, new))
    return s.replace("export const SETTINGS", "/* CYPRUS reach */ export const SETTINGS", 1)
def pools(s):
    if "CYPRUS pool" in s: return s
    a = "  bool veg=(m>=1&&m<=6)||m==8||m==18||m==24||m==25;"
    b = "  vec3 c=lit(alb,N,vW,1.);"
    assert a in s and b in s, "ground.ts: material lines moved"
    # illustrative water: a pool is mapped as an outline only. Light moving over a pale floor by day; lit from below after dark, as resort pools are.
    s = s.replace(a, a + "\n  /* CYPRUS pool */ float pool=0., prp=.5; if(m==26){ pool=1.; float near=smoothstep(1.8,.3,px); vec2 q=vW.xz*.85; prp=noise(q+vec2(uTime*.33,uTime*.21))*.6+noise(q*2.4-vec2(uTime*.27,-uTime*.30))*.4; alb=mix(vec3(.20,.72,.88),vec3(.46,.92,.98),mix(.5,prp,near)); alb=mix(alb,vec3(.88,.98,1.),near*smoothstep(.66,.80,prp)*.5); }")
    return s.replace(b, b + "\n  if(pool>.5){ c+=uSunCol*.09*smoothstep(.72,.86,prp)*smoothstep(1.8,.3,px); emit+=vec3(.06,.52,.62)*uLamps*(.55+.3*prp); }")
def floors(s):
    if "CYPRUS floors" in s: return s
    a = "int st=int(vA.x+.5);"
    b = "  if(tint==2){ wall=vec3(.13,.21,.30);"
    assert a in s and b in s, "buildings.ts: attribute decode moved"
    # the style byte carries the surveyed number of floors in its high bits (0 = not surveyed): window rows then follow the real storeys
    s = s.replace(a, "/* CYPRUS floors */ float fq=floor(vA.x/16.+.01); int st=int(vA.x-fq*16.+.5);")
    return s.replace(b, "  if(fq>.5){ float f2=floor(vA.z+.5)/fq; if(f2>2.4&&f2<5.4) fh=f2; }\n" + b)
def roofkit(s):
    if "CYPRUS roof" in s: return s
    a = "    if(pitched<.5&&st!=0&&st!=8){ float g=h21(floor(vP.xz/5.)+r*91.); alb=mix(alb,alb*.72,step(.94,g)*smoothstep(3.,.8,px)); } ao=1.;"
    assert a in s, "buildings.ts: flat roof line moved"
    # illustrative, not surveyed: the solar water heater that stands on almost every flat roof here (a dark panel facing south, a white tank
    # behind it), drawn only when close enough to tell them apart. Placed by rule, so not where any real heater stands.
    return s.replace(a, "    /* CYPRUS roof */ if(pitched<.5&&st!=8){ vec2 cg=floor(vP.xz/4.6), cf=fract(vP.xz/4.6)-.5; float g=h21(cg+r*91.); float near=smoothstep(.85,.22,px);\n      if(st!=5&&st!=6&&g>.78&&near>.01){ vec2 d=cf-(vec2(h21(cg+3.1),h21(cg+7.7))-.5)*.34; float pan=step(abs(d.x),.19)*step(abs(d.y-.07),.12), tank=step(abs(d.x),.16)*step(abs(d.y+.13),.05), shd=step(abs(d.x-.03),.19)*step(abs(d.y+.20),.03); alb=mix(alb,alb*.62,shd*near); alb=mix(alb,vec3(.09,.12,.18),pan*near); alb=mix(alb,vec3(.96,.96,.94),tank*near); }\n      if(st!=0) alb=mix(alb,alb*.76,step(.955,g)*smoothstep(3.,.8,px)); } ao=1.;")
def night(s):
    if "CYPRUS night" in s: return s
    a = "  vec3 c=lit(alb,N,vW,ao);"
    b = "  c+=emit*1.15;"
    c = "    ao=mix(.52,1.,smoothstep(-1.,9.,v)); if(glass>.5) ao=mix(ao,1.,.3);"
    assert a in s and b in s and c in s, "buildings.ts: lighting lines moved"
    # after dark: pale flat roofs under moonlight read as bright blue slabs, so roofs sit back; windows carry more of the picture;
    # and walls catch a little warm light near the ground, as they do on any lit street (illustrative, like the windows themselves)
    s = s.replace(a, a + "\n  /* CYPRUS night */ if(st!=5&&st!=8&&up>.32){ c=mix(c,vec3(dot(c,vec3(.3,.4,.3)))*vec3(.95,.96,1.),.6*uLamps); c*=mix(1.,.36,uLamps); }")
    s = s.replace(b, "  c+=emit*(st!=5&&st!=6&&st!=8?1.65:1.15);")
    d = "occ=office?off*.56+.06:home*.42+.03;"
    assert d in s, "buildings.ts: occupancy moved"
    s = s.replace(d, "occ=office?off*.56+.06:home*.60+.04;")  # resort evenings: more rooms lit than a northern suburb
    return s.replace(c, c + "\n    if(st!=6&&st!=8) emit+=alb*vec3(1.,.64,.36)*uLamps*.10*smoothstep(7.,.4,v);")
# tree_colours (olive and pine greens) has never run on the live scene: a second def named trees replaced it. Switch it on only as a looked-at change.
edit("web/src/main.ts", main_ts); edit("web/src/engine/ground.ts", markings); edit("web/src/engine/ground.ts", kerbs); edit("web/src/engine/trees.ts", trees); edit("web/src/engine/water.ts", shore); edit("web/index.html", loader); edit("web/src/main.ts", fallback); edit("web/index.html", entry); edit("web/src/engine/buildings.ts", facades); edit("web/src/engine/buildings.ts", bounce); edit("web/src/live/layers.ts", layers); edit("web/src/engine/ground.ts", ground); edit("web/src/engine/buildings.ts", buildings); edit("web/src/engine/trees.ts", trees); edit("web/src/engine/water.ts", shore); edit("web/index.html", loader); edit("web/src/main.ts", fallback); edit("web/index.html", entry); edit("web/src/engine/water.ts", water)
edit("web/src/engine/env.ts", rim)
edit("tools/bake/osm_extract.py", extract)
edit("web/src/engine/device.ts", reach); edit("web/src/engine/ground.ts", pools); edit("web/src/engine/buildings.ts", floors); edit("web/src/engine/buildings.ts", roofkit); edit("web/src/engine/buildings.ts", night)
print("engine patched")
