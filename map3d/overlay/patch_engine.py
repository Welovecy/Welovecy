"""Our changes to the engine's own source, kept small and repeatable. Usage: python3 patch_engine.py <engine folder>
1. loads our layer; 2. a Cyprus palette (pale render, flat light roofs, some tile roofs; olive and pine greens; a Mediterranean sea).
Each step checks the text it expects, so an engine update that moves it fails loudly instead of silently."""
import sys, re
root = sys.argv[1]
def edit(path, fn):
    p = f"{root}/{path}"; s = open(p).read(); t = fn(s)
    if t != s: open(p, "w").write(t)
def main_ts(s): return s if "wlc.ts" in s else s.rstrip("\n") + "\nimport './wlc.ts';\n"
def buildings(s):
    if "CYPRUS" in s: return s
    a = "  else { wall=pick(vec3(.56,.55,.53),vec3(.64,.60,.55),vec3(.40,.38,.37),vec3(.58,.40,.31),r); roof=vec3(.52,.51,.49); fh=3.4; ww=2.1; wf=.6; wfh=.62; glass=.35; }"
    assert a in s, "buildings.ts: style table moved"
    b = a + "\n  /* CYPRUS palette */ if(st!=5&&st!=6&&st!=8){ wall=pick(vec3(.90,.88,.82),vec3(.86,.82,.74),vec3(.93,.92,.88),vec3(.82,.77,.68),r); if(r3>.86) wall=vec3(.80,.66,.52); roof=pick(vec3(.78,.76,.72),vec3(.71,.69,.66),vec3(.83,.82,.79),vec3(.67,.63,.58),r2); if(H<9.&&r2>.62) roof=vec3(.62,.37,.27); glass=0.; }"
    return s.replace(a, b)
def trees(s):
    a = "vec3 g=mix(vec3(.115,.170,.070),vec3(.185,.225,.095),r2); if(con) g=mix(vec3(.060,.112,.072),vec3(.092,.140,.084),r2);"
    if a not in s: assert "CYPRUS" in s, "trees.ts: colours moved"; return s
    return s.replace(a, "/* CYPRUS: olive and carob, pine */ vec3 g=mix(vec3(.170,.195,.105),vec3(.250,.265,.150),r2); if(con) g=mix(vec3(.085,.140,.075),vec3(.125,.180,.095),r2);")
def water(s):
    a = "vec3 wc=mix(vec3(.100,.200,.205),vec3(.040,.118,.150),smoothstep(0.,.13,sd)); wc=mix(wc,vec3(.020,.066,.104),smoothstep(.2,1.,sd));"
    if a not in s: assert "CYPRUS" in s, "water.ts: colours moved"; return s
    return s.replace(a, "/* CYPRUS: turquoise shallows to a deep Mediterranean blue */ vec3 wc=mix(vec3(.085,.330,.345),vec3(.035,.205,.300),smoothstep(0.,.13,sd)); wc=mix(wc,vec3(.016,.095,.195),smoothstep(.2,1.,sd));")
edit("web/src/main.ts", main_ts); edit("web/src/engine/buildings.ts", buildings); edit("web/src/engine/trees.ts", trees); edit("web/src/engine/water.ts", water)
print("engine patched")
