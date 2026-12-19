/**
 * The We Love Cyprus layer: find a place, see what is around it, walk the way there.
 * Loaded after the engine starts (window.lb). Places come from /city/wlc.json, built from the guide's own records with their listing ids.
 * Routes follow mapped paths; where none is mapped the card says "estimate" and draws nothing. Nothing here is live data.
 */
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js'; import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js'; import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import './wlc.css';
import { addPaths } from './wlc_paths.ts';
import { LAYERS } from './live/layers.ts';
type Route = { r: number[]; st: number };
type Near = Record<string, [string, number, number, Route?] | null>;
type Thing = { i: string; n: string; x: number; z: number; t: string; k: string };
type Hotel = Thing & { tw: string; near: Near; fp: number[] | null };
const SITE = 'https://www.welovecy.com', TAG = '?utm_source=3d&utm_medium=map&utm_campaign=paphos-3d';
const COL: Record<string, string> = { hotel: '#0A64A6', beach: '#0C7F86', stop: '#E8850C', pharmacy: '#1E7A46', market: '#6B5BD2', food: '#C2452D' };
const WORD: Record<string, string> = { beach: 'Nearest beach', stop: 'Nearest bus stop', pharmacy: 'Nearest pharmacy', market: 'Nearest supermarket' };
const KIND: Record<string, string> = { beach: 'Beach', stop: 'Bus stop', pharmacy: 'Pharmacy', market: 'Supermarket' };
const el = (t: string, c?: string, s?: string) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; };
const link = (c: string, s: string, href: string) => { const a = el('a', c, s) as HTMLAnchorElement; a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; };
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const metres = (m: number) => (m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.max(10, Math.round(m / 10) * 10)} m`);
const HEART = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#fff"/><path d="M16 21.5s-6.5-3.9-6.5-8.3a3.6 3.6 0 0 1 6.5-2.1 3.6 3.6 0 0 1 6.5 2.1c0 4.4-6.5 8.3-6.5 8.3z" fill="#E8850C"/><path d="M8.5 24.5q2.5-1.6 5 0t5 0 5 0" fill="none" stroke="#6F8A3C" stroke-width="1.6" stroke-linecap="round"/></svg>';

async function start() {
  const lb = (window as any).lb; if (!lb?.e) return;
  const en = lb.e, rig = en.rig, H = (x: number, z: number) => Math.max(0, en.city.height(x, z));
  const d = await (await fetch('/city/wlc.json')).json();
  // the name on the door is Protaras Riviera, so only hotels in its own places are offered (Ayia Napa is another municipality and gets its own release)
  const hotels: Hotel[] = d.hotels.filter((h: any[]) => !!h[5]).map((h: any[]) => ({ i: h[0], n: h[1], x: h[2], z: h[3], k: h[4], tw: h[5], near: h[6], fp: h[7] ?? null, t: 'hotel' }));
  const things = new Map<string, Thing>(); for (const h of hotels) things.set(h.i, h);
  for (const t of ['beach', 'stop', 'pharmacy', 'market']) for (const s of d[t]) things.set(s[0], { i: s[0], n: s[1], x: s[2], z: s[3], t, k: KIND[t] });
  for (const s of d.food ?? []) things.set(s[0], { i: s[0], n: s[1], x: s[2], z: s[3], t: 'food', k: s[4] });
  const all = [...things.values()];
  const page = (o: Thing) => (o.t === 'stop' ? `${SITE}/buses/stop/${o.i}${TAG}` : `${SITE}/listing/${o.i}${TAG}`);
  // Living is the default (Dami, 16 Dec): the real hour's light. The Living button switches to a clear-morning planning view.
  addPaths(en).catch((e) => console.warn('wlc paths', e));

  // names on the map: hotels and beaches first, places to eat only when close; one name per spot
  let base0: any[] | null = null;
  const names = (hide: Set<string> = new Set()) => { base0 = base0 ?? [...(lb.labels.list ?? [])]; const L = base0.filter((p: any) => !p.wl), seen = new Set(hotels.map((h) => fold(h.n)));
    const keep = L.filter((p: any) => !seen.has(fold(String(p.n))) || p.cls === 'city' || p.cls === 'town' || p.cls === 'hood');
    // one name per place: a town can arrive twice, once as a mapped place and once as the built-up area named after it (the mapped place wins)
    { const placed = new Set(keep.filter((p: any) => ['city', 'town', 'sub'].includes(p.cls)).map((p: any) => fold(String(p.n)))), got = new Set<string>(); for (let i = 0; i < keep.length; i++) { const p: any = keep[i]; if (!['city', 'town', 'hood', 'sub'].includes(p.cls)) continue; const k = fold(String(p.n)); if ((p.cls === 'hood' && placed.has(k)) || got.has(k)) keep.splice(i--, 1); else got.add(k); } }
    for (const o of all) { if (hide.has(o.i)) continue; if (o.t === 'hotel') keep.push({ n: o.n, x: o.x, z: o.z, rank: 30, cls: 'mark', lo: 0, hi: 1.4, pad: 24, wl: 1 }); else if (o.t === 'beach') keep.push({ n: o.n, x: o.x, z: o.z, rank: 22, cls: 'water', lo: 0, hi: 5, wl: 1 }); else if (o.t === 'food') keep.push({ n: o.n, x: o.x, z: o.z, rank: 60, cls: 'st', lo: 0, hi: 0.42, pad: 10, wl: 1 }); }
    lb.labels.set(keep); };
  names(); setTimeout(() => { base0 = null; names(); }, 4000);

  const root = el('div', 'wl pre'); document.body.append(root);
  // the controls arrive once the scene is showing, not on top of the loading screen
  { const t0 = performance.now(), iv = setInterval(() => { const b = document.querySelector('.boot'); if (!b || b.classList.contains('out') || performance.now() - t0 > 20000) { clearInterval(iv); setTimeout(() => root.classList.remove('pre'), 500); } }, 120); }
  const top = el('div', 'wl-top'), bar = el('div', 'wl-bar'); bar.innerHTML = HEART;
  // the heart is the way home: back to the page you came from (the browser restores its place), or to the Riviera page
  { const back = el('button', 'wl-back') as HTMLButtonElement; back.type = 'button'; back.setAttribute('aria-label', 'Back to We Love Cyprus'); back.append(bar.firstElementChild!); bar.prepend(back);
    back.addEventListener('click', () => { let same = false; try { same = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch { /* no referrer */ } if (same && history.length > 1) history.back(); else location.href = '/protaras-riviera'; }); }
  const input = el('input') as HTMLInputElement; input.type = 'search'; input.placeholder = 'Find your hotel'; input.autocomplete = 'off'; input.setAttribute('aria-label', 'Find your hotel, a beach or a place to eat');
  const clear = el('button', 'wl-x', '×') as HTMLButtonElement; clear.type = 'button'; clear.setAttribute('aria-label', 'Clear'); clear.hidden = true;
  const sug = el('ul', 'wl-sug'); sug.hidden = true; bar.append(input, clear); top.append(bar, sug);
  const title = el('div', 'wl-title'); title.append(el('h1', '', 'Paphos'), el('p', '', 'Find your hotel. See what is around it.'), el('small', '', 'First release. We are still improving it, and more regions are coming.'));
  // the scene is long: two ways in for a visitor who has not named a hotel
  { const ends = el('div', 'wl-ends'); for (const [label, x, z] of [['Paphos harbour', 640, 5050], ['Coral Bay', -2925, -6100]] as [string, number, number][]) { const bt = el('button', '', label) as HTMLButtonElement; bt.type = 'button'; bt.onclick = () => { stop(); orbit = 0; rig.flyTo({ x, z, dist: 1500, tilt: 40 }); }; ends.append(bt); } title.append(ends); }
  const sheet = el('div', 'wl-sheet'), pins = el('div');
  const cred = el('div', 'wl-cred'); cred.innerHTML = '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · Overture<br>Buildings: Department of Lands and Surveys<br>Built on <a href="https://github.com/RealMithrandir/living-boston" target="_blank" rel="noopener">Living Boston</a>';
  const nav = el('div', 'wl-nav'); nav.hidden = true; const navT = el('b'), navS = el('span'), navBar = el('i'), navX = el('button', '', 'Stop') as HTMLButtonElement; navX.type = 'button'; const navP = el('div', 'wl-prog'); navP.append(navBar); const navL = el('div'); navL.append(navT, navS); nav.append(navL, navX, navP);
  const view = el('div', 'wl-view'); const vBtn = (s: string, f: () => void) => { const b = el('button', '', s) as HTMLButtonElement; b.type = 'button'; b.onclick = f; view.append(b); return b; };
  root.append(pins, title, cred, view, top, nav, sheet);

  // pins that follow the scene
  type Pin = { e: HTMLElement; x: number; z: number; pad: number }; let live: Pin[] = []; const v = new THREE.Vector3();
  const project = (x: number, z: number, pad: number): [number, number] | null => { v.set(x, H(x, z) + pad, z).project(rig.cam); return v.z < 1 && Math.abs(v.x) < 1.2 && Math.abs(v.y) < 1.2 ? [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight] : null; };
  const place = () => { for (const p of live) { const q = project(p.x, p.z, p.pad); p.e.classList.toggle('on', !!q); if (q) p.e.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`; } };
  const pin = (name: string, x: number, z: number, col: string, me = false) => { const e = el('div', 'wl-pin' + (me ? ' me' : '')); e.style.setProperty('--c', col); e.append(el('i'), el('span', '', name)); pins.append(e); live.push({ e, x, z, pad: me ? 30 : 8 }); };

  // the chosen hotel lights up as a building: a soft wall of light around its own mapped outline
  const glow = new THREE.Group(); en.scene.add(glow); let glowM: THREE.MeshBasicMaterial | null = null;
  const light = (fp: number[] | null) => { for (const o of [...glow.children]) { glow.remove(o); (o as any).geometry?.dispose?.(); } if (!fp) return;
    const P: number[] = [], C: number[] = [], I: number[] = [], top = 38, c = new THREE.Color('#2F8FE0'); let cx = 0, cz = 0; const n = fp.length / 2; for (let i = 0; i < fp.length; i += 2) { cx += fp[i] / n; cz += fp[i + 1] / n; }
    // the wall of light stands a little outside the building's own walls, so it is seen and not hidden in them
    for (let i = 0; i + 1 < fp.length; i += 2) { const ox = fp[i] - cx, oz = fp[i + 1] - cz, ol = Math.hypot(ox, oz) || 1, x = fp[i] + (ox / ol) * 2.5, z = fp[i + 1] + (oz / ol) * 2.5, y = H(x, z) + 0.3; P.push(x, y, z, x, y + top, z); C.push(c.r, c.g, c.b, 0.95, c.r, c.g, c.b, 0); if (i) { const b = P.length / 3 - 4; I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I);
    glowM = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }); const m = new THREE.Mesh(g, glowM); m.renderOrder = 40; m.frustumCulled = false; glow.add(m);
    const ring: number[][] = []; for (let i = 0; i + 1 < fp.length; i += 2) { const ox = fp[i] - cx, oz = fp[i + 1] - cz, ol = Math.hypot(ox, oz) || 1; ring.push([fp[i] + (ox / ol) * 2.5, fp[i + 1] + (oz / ol) * 2.5]); }
    const foot = ribbon(dense(ring.flat(), 6), 1.1, '#0A64A6', 0.8), edge = ribbon(dense(ring.flat(), 6), 1.7, '#ffffff', 0.74); edge.renderOrder = 8; foot.renderOrder = 9; glow.add(edge, foot); };

  // routes: a ribbon on the ground when close, a line that stays readable from far away
  const far = new THREE.Group(), near = new THREE.Group(); en.scene.add(far, near); let routes: { t: string; r: number[]; far: THREE.Object3D[]; near: THREE.Object3D[] }[] = [], chosen = '';
  function dense(r: number[], step: number) { const o: number[][] = []; for (let i = 0; i + 3 < r.length; i += 2) { const k = Math.max(1, Math.ceil(Math.hypot(r[i + 2] - r[i], r[i + 3] - r[i + 1]) / step)); for (let j = i ? 1 : 0; j <= k; j++) o.push([r[i] + ((r[i + 2] - r[i]) * j) / k, r[i + 1] + ((r[i + 3] - r[i + 1]) * j) / k]); } return o; }
  function ribbon(pts: number[][], w: number, col: string, lift: number) { const P: number[] = [], I: number[] = []; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)]; let nx = -(c[1] - a[1]), nz = c[0] - a[0]; const nl = Math.hypot(nx, nz) || 1; nx = (nx / nl) * w; nz = (nz / nl) * w; const [x, z] = pts[i], y = H(x, z) + lift, b = P.length / 3; P.push(x + nx, y, z + nz, x - nx, y, z - nz); if (i) I.push(b - 2, b - 1, b, b - 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(col), transparent: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); m.frustumCulled = false; return m; }
  const guideU = { uW: { value: 0.5 }, uT: { value: 0 } };
  function guide(pts: number[][], col: string) { const P: number[] = [], S: number[] = [], A: number[] = [], I: number[] = []; let along = 0;
    for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)]; let nx = -(c[1] - a[1]), nz = c[0] - a[0]; const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl; if (i) along += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const [x, z] = pts[i], y = H(x, z) + 0.62, b = P.length / 3; P.push(x, y, z, x, y, z); S.push(nx, nz, 1, nx, nz, -1); A.push(along, along); if (i) I.push(b - 2, b - 1, b, b - 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('side', new THREE.Float32BufferAttribute(S, 3)); g.setAttribute('along', new THREE.Float32BufferAttribute(A, 1)); g.setIndex(I);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...guideU, uC: { value: new THREE.Color(col) }, uA: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6,
      vertexShader: 'attribute vec3 side; attribute float along; uniform float uW; varying float vX; varying float vL; void main(){ vX=side.z; vL=along; vec3 p=position+vec3(side.x,0.,side.y)*side.z*uW; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
      fragmentShader: 'precision highp float; uniform vec3 uC; uniform float uA,uW,uT; varying float vX; varying float vL; void main(){ float ax=abs(vX); float edge=smoothstep(.62,.72,ax); float gap=3.2; float ch=fract((vL+ax*uW*1.5-uT)/gap); float arrow=smoothstep(.0,.03,ch)*smoothstep(.16,.13,ch)*(1.-edge); vec3 c=mix(uC,vec3(1.),edge); c=mix(c,vec3(1.),arrow*.85); float a=mix(.92,.78,edge)*smoothstep(1.,.9,ax); gl_FragColor=vec4(c,a*uA); }' }));
    m.frustumCulled = false; return m; }
  const clearRoutes = () => { for (const g of [far, near]) for (const o of [...g.children]) { g.remove(o); (o as any).geometry?.dispose?.(); (o as any).material?.dispose?.(); } routes = []; chosen = ''; };
  const addRoute = (t: string, r: number[]) => { const pts = dense(r, 8), P: number[] = []; for (let i = 0; i + 1 < pts.length; i++) for (const q of [pts[i], pts[i + 1]]) P.push(q[0], H(q[0], q[1]) + 2.2, q[1]);
    const geo = new LineSegmentsGeometry().setPositions(P), F: THREE.Object3D[] = [], N: THREE.Object3D[] = [];
    for (const [w, c] of [[9, '#ffffff'], [5, COL[t]]] as [number, string][]) { const m = new LineSegments2(geo, new LineMaterial({ color: new THREE.Color(c), linewidth: w, transparent: true, depthTest: false, depthWrite: false })); m.renderOrder = 45 + (c === COL[t] ? 1 : 0); m.frustumCulled = false; far.add(m); F.push(m); }
    const line = guide(dense(r, 3), COL[t]); line.renderOrder = 7; near.add(line); N.push(line); routes.push({ t, r, far: F, near: N }); };
  const choose = (t: string) => { chosen = t; for (const r of routes) { const on = !t || r.t === t, a = on ? 1 : 0.16; for (const o of [...r.far, ...r.near]) { const m = (o as any).material; if (m.uniforms?.uA) { m.uniforms.uA.value = a; o.visible = on || !walk; continue; } m.opacity = a * (m.color.getHexString() === 'ffffff' ? 0.9 : 1); o.visible = on || !walk; } } sheet.querySelectorAll('.wl-row').forEach((b) => b.classList.toggle('on', (b as HTMLElement).dataset.t === t)); };

  // a slow turn until the visitor touches anything
  let idle = true; const stop = () => { idle = false; };
  for (const t of ['pointerdown', 'wheel', 'keydown', 'touchstart']) addEventListener(t, stop, { passive: true, capture: true });
  document.getElementById('stage')!.addEventListener('pointerdown', () => { orbit = 0; });

  // Walk it: the camera follows the mapped route from the door to the place, low and close, with how far is left
  let walk: { r: number[]; len: number; t: number; T: number; cum: number[]; name: string; eye: boolean } | null = null, waz = 0;
  const stopWalk = (back = true) => { if (!walk) return; walk = null; nav.hidden = true; root.classList.remove('walking'); choose(''); if (back) { root.classList.remove('sheet-min'); rig.flyTo({ dist: 620, tilt: 50 }); } };
  navX.onclick = () => stopWalk();
  const startWalk = (t: string, r: number[], name: string) => { const cum = [0]; for (let i = 2; i + 1 < r.length; i += 2) cum.push(cum[cum.length - 1] + Math.hypot(r[i] - r[i - 2], r[i + 1] - r[i - 1])); const len = cum[cum.length - 1]; if (len < 20) return;
    walk = { r, len, t: 0, T: Math.min(10, Math.max(4, len / 45)) /* quick: four to ten seconds, however long the route (it was 12 to 46) */, cum, name, eye: false }; choose(t); nav.hidden = false; root.classList.add('sheet-min', 'walking'); rig.fly = null; rig.follow = null; };
  en.onFrame.push((dt: number) => {
    if (idle && !rig.fly && !walk) { rig.pose.az += dt * 1.6; rig.goal.az = rig.pose.az; }
    if (orbit > 0 && !rig.fly && !walk) { const st = Math.min(orbit, dt * 14); orbit -= st; rig.pose.az += st; rig.goal.az = rig.pose.az; }
    guideU.uW.value = Math.min(0.62, Math.max(0.11, rig.pose.dist * 0.0042)); guideU.uT.value = (performance.now() / 1000) * 0.9;
    const close = rig.pose.dist < 420; far.visible = !close; near.visible = close; if (glowM) glowM.opacity = (0.78 + 0.22 * Math.sin(performance.now() / 700)) * Math.min(1, Math.max(0.12, (rig.pose.dist - 160) / 520)) * (1 - 0.6 * Math.min(1, (en.night ?? 0) * 1.7));
    if (walk) { walk.t += dt; const u = Math.min(1, walk.t / walk.T), s = u * walk.len; let i = 1; while (i < walk.cum.length - 1 && walk.cum[i] < s) i++;
      const f = (s - walk.cum[i - 1]) / Math.max(0.01, walk.cum[i] - walk.cum[i - 1]), x0 = walk.r[2 * i - 2], z0 = walk.r[2 * i - 1], x1 = walk.r[2 * i], z1 = walk.r[2 * i + 1];
      const want = (Math.atan2(x1 - x0, -(z1 - z0)) * 180) / Math.PI; let da = ((((want - waz) % 360) + 540) % 360) - 180; if (walk.t === dt) { waz = want; da = 0; } waz += da * Math.min(1, dt * 1.8);
      const pose = { x: x0 + (x1 - x0) * f, z: z0 + (z1 - z0) * f, dist: walk.eye ? 24 : 150, az: waz, tilt: walk.eye ? 10 : 34 }; Object.assign(rig.pose, pose); Object.assign(rig.goal, pose);
      const left = walk.len * (1 - u); navT.textContent = u >= 1 ? `You are at ${walk.name}` : walk.name; navS.textContent = u >= 1 ? 'Tap Stop to look around' : `${metres(left)} to go · about ${Math.max(1, Math.round(left / 80))} min on foot`; navBar.style.width = `${(u * 100).toFixed(1)}%`; }
    place(); });
  let orbit = 0;
  vBtn('Look around', () => { stop(); if (walk) return; orbit = 360; rig.flyTo({ dist: Math.min(rig.pose.dist, 520), tilt: 38 }); });
  // Living: the real hour's light (dusk, lit windows, street lamps) and illustrative vehicles. The practical map stays the default.
  let living = true; const note = el('div', 'wl-live', 'Living view: the real time of day. Lights, vehicles, planting and roof details are illustrative, not live or surveyed.'); root.append(note); let noteT = setTimeout(() => { note.hidden = true; }, 9000);
  const setTraffic = (on: boolean) => { const tr = LAYERS.find((l: any) => l.id === 'traffic'); if (tr) { tr.on = on; try { (lb.app as any).layerChange(); } catch { /* layer menu not built */ } } }; setTraffic(true); setTimeout(() => setTraffic(living), 3000);
  const lvBtn = vBtn('Living', () => { living = !living; lvBtn.classList.toggle('on', living); note.hidden = !living; clearTimeout(noteT); if (living) noteT = setTimeout(() => { note.hidden = true; }, 9000); lb.clock.setLight(living ? null : 10.5); setTraffic(living);
    try { (window as any).va?.('event', { name: 'Map3d living', data: { on: living } }); } catch { /* no analytics here */ } }); lvBtn.classList.add('on');
  vBtn('Street', () => { stop(); if (walk) { walk.eye = !walk.eye; return; } rig.flyTo({ dist: 240, tilt: 24 }); }); vBtn('Above', () => { stop(); if (walk) { walk.eye = false; return; } rig.flyTo({ dist: Math.max(900, rig.pose.dist), tilt: 58 }); });

  let y0 = 0, dy = 0, drag = false, dragged = false, sel: Thing | null = null;
  const head = (o: Thing, sub: string) => { const hd = el('button', 'wl-head') as HTMLButtonElement; hd.type = 'button'; hd.setAttribute('aria-label', 'Show or hide details'); hd.append(el('i', 'wl-grab'), el('div', 'wl-kind', sub), el('h2', '', o.n)); hd.onclick = () => { if (!dragged) root.classList.toggle('sheet-min'); }; return hd; };
  const open = (o: Thing) => { stop(); stopWalk(false); sel = o; input.value = o.n; sug.hidden = true; clear.hidden = false; input.blur(); root.classList.add('has-sel'); root.classList.remove('typing', 'sheet-min'); pins.replaceChildren(); live = []; clearRoutes(); light(null);
    try { history.replaceState(null, '', '?h=' + encodeURIComponent(o.i)); } catch { /* a link is a convenience */ } };
  const frame = (x: number, z: number, dist: number) => { const cp = rig.cam.position, dx = cp.x - rig.pose.x, dz = cp.z - rig.pose.z, dl = Math.hypot(dx, dz) || 1, k = innerWidth < 700 ? dist * 0.13 : 0; rig.flyTo({ x: x + (dx / dl) * k, z: z + (dz / dl) * k, dist, tilt: 50 }); };
  const show = (h: Hotel) => { open(h); pin(h.n, h.x, h.z, COL.hotel, true); light(h.fp); sheet.replaceChildren(head(h, h.k + (h.tw ? ' · ' + h.tw : '')));
    const rows = el('div', 'wl-rows'); let reach = 140, mapped = 0;
    for (const t of ['beach', 'stop', 'pharmacy', 'market']) { const nr = h.near[t], s = nr && things.get(nr[0]); if (!nr || !s) continue; const rt = nr[3], walkable = nr[1] <= 20, line = rt && rt.r.length >= 8 ? rt.r.slice(2, -2) : null;
      const b = el('button', 'wl-row') as HTMLButtonElement; b.type = 'button'; b.dataset.t = t; b.style.setProperty('--c', COL[t]);
      const mid = el('div'); mid.append(el('b', '', s.n), el('span', '', WORD[t] + (!walkable ? ' · further than a walk' : rt ? ` · ${metres(nr[2])} along paths${rt.st ? ' · steps' : ''}` : ' · estimate'))); b.append(el('i'), mid, el('em', '', walkable ? `${nr[1]} min` : metres(nr[2])));
      b.onclick = () => { if (line && walkable) startWalk(t, line, s.n); else rig.flyTo({ x: (h.x + s.x) / 2, z: (h.z + s.z) / 2, dist: Math.max(380, Math.hypot(s.x - h.x, s.z - h.z) * 2.4) }); };
      rows.append(b); if (walkable) { pin(s.n, s.x, s.z, COL[t]); reach = Math.max(reach, Math.hypot(s.x - h.x, s.z - h.z)); if (line) { addRoute(t, line); mapped++; } } }
    const btns = el('div', 'wl-btns'); btns.append(link('wl-btn p', 'Open hotel page', page(h)), link('wl-btn', 'Everything around', `${SITE}/listing/${h.i}/around${TAG}`));
    sheet.append(rows, btns, el('p', 'wl-note', (mapped ? 'Tap a place to walk the route. Routes follow paths on OpenStreetMap at an easy pace: check steps and crossings on the day. ' : 'Walking times are estimates from distance. ') + (h.fp ? '' : 'This building is not outlined on the map yet. ') + 'Most building outlines and heights are from the 2014 land survey; newer buildings are estimates.'));
    names(new Set([h.i, ...Object.values(h.near).filter((n) => n && n[1] <= 20).map((n) => n![0])])); choose(''); frame(h.x, h.z, Math.min(1500, Math.max(520, reach * 2.8))); };
  const showThing = (o: Thing) => { if (o.t === 'hotel') return show(o as Hotel); open(o); pin(o.n, o.x, o.z, COL[o.t] ?? COL.food, true); sheet.replaceChildren(head(o, o.k));
    const btns = el('div', 'wl-btns one'); btns.append(link('wl-btn p', o.t === 'stop' ? 'Bus times at this stop' : 'Open its page', page(o))); sheet.append(btns, el('p', 'wl-note', o.t === 'food' ? 'From the official register of licensed venues. We do not hold its opening hours here: check before you go.' : 'From the We Love Cyprus guide.')); frame(o.x, o.z, 420); };
  const reset = () => { stopWalk(false); sel = null; input.value = ''; clear.hidden = true; sug.hidden = true; root.classList.remove('has-sel', 'typing', 'sheet-min'); pins.replaceChildren(); live = []; clearRoutes(); light(null); names(); try { history.replaceState(null, '', location.pathname); } catch { /* same */ } };
  clear.onclick = () => { reset(); input.focus(); };

  // swipe the card down to see the whole map, up (or tap its name) to bring it back
  sheet.addEventListener('pointerdown', (e) => { y0 = e.clientY; dy = 0; drag = true; dragged = false; });
  addEventListener('pointermove', (e) => { if (!drag) return; dy = e.clientY - y0; if (Math.abs(dy) > 8) { dragged = true; const min = root.classList.contains('sheet-min'); sheet.style.transition = 'none'; sheet.style.transform = min ? `translateY(calc(100% - 80px + ${Math.min(0, dy)}px))` : `translateY(${Math.max(0, dy)}px)`; } });
  const drop = () => { if (!drag) return; drag = false; sheet.style.transition = ''; sheet.style.transform = ''; if (dragged) { if (dy > 40) root.classList.add('sheet-min'); else if (dy < -40) root.classList.remove('sheet-min'); setTimeout(() => (dragged = false), 0); } };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  sheet.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); } }, true);

  // a tap on the map: on a place, open it; on empty ground, hide or show the card
  // where a point on the screen meets the ground: follow the line of sight down to the terrain (three passes settle on a slope); null when it points at the sky
  const ground = (sx: number, sy: number): [number, number] | null => { const c = rig.cam.position, p = v.clone().set((sx / innerWidth) * 2 - 1, 1 - (sy / innerHeight) * 2, 0.5).unproject(rig.cam), dx = p.x - c.x, dy = p.y - c.y, dz = p.z - c.z; if (dy > -1e-4) return null; let h = H(rig.pose.x, rig.pose.z), x = 0, z = 0; for (let i = 0; i < 3; i++) { const t = (h - c.y) / dy; if (t <= 0 || !isFinite(t)) return null; x = c.x + dx * t; z = c.z + dz * t; h = H(x, z); } return isFinite(x) && isFinite(z) ? [x, z] : null; };
  let tx = 0, ty = 0; const stage = document.getElementById('stage')!;
  stage.addEventListener('pointerdown', (e) => { tx = e.clientX; ty = e.clientY; });
  stage.addEventListener('pointerup', (e) => { if (walk || Math.hypot(e.clientX - tx, e.clientY - ty) > 6) return; const mpp = en.mpp ?? 1; let best: Thing | null = null, bd = 30;
    for (const o of all) { if (o === sel || (o.t === 'food' && mpp > 0.6) || (o.t !== 'hotel' && o.t !== 'beach' && mpp > 1.6) || mpp > 4) continue; if (Math.hypot(o.x - rig.pose.x, o.z - rig.pose.z) > rig.pose.dist * 2.2) continue; const q = project(o.x, o.z, o.t === 'hotel' ? 14 : 3); if (!q) continue; const dd = Math.hypot(q[0] - e.clientX, q[1] - e.clientY); if (dd < bd) { bd = dd; best = o; } }
    // a tap on ground away from the middle of the screen (the far shore, a town on the horizon) takes you there, at the height you are at; a tap near the middle keeps its old job
    if (!best) { const g = ground(e.clientX, e.clientY); if (g && Math.hypot(e.clientX - innerWidth / 2, e.clientY - innerHeight / 2) > Math.min(innerWidth, innerHeight) * 0.22) { orbit = 0; rig.flyTo({ x: g[0], z: g[1] }); return; } }
    if (best) showThing(best); else if (root.classList.contains('has-sel')) root.classList.toggle('sheet-min'); });

  input.addEventListener('focus', stop);
  input.addEventListener('input', () => { const q = fold(input.value.trim()); clear.hidden = !input.value; root.classList.toggle('typing', q.length > 0); sug.replaceChildren(); if (q.length < 2) { sug.hidden = true; return; }
    const rank = (o: Thing) => (o.t === 'hotel' ? 0 : o.t === 'beach' ? 1 : 2) * 100 + fold(o.n).indexOf(q);
    const m = all.filter((o) => o.t !== 'stop' && fold(o.n).includes(q)).sort((a, b) => rank(a) - rank(b) || a.n.localeCompare(b.n)).slice(0, 7);
    if (!m.length) { const li = el('li'), b = el('button', '', 'Nothing by that name here yet') as HTMLButtonElement; b.disabled = true; li.append(b); sug.append(li); }
    for (const o of m) { const li = el('li'), b = el('button') as HTMLButtonElement; b.type = 'button'; b.append(el('span', '', o.n), el('small', '', o.k)); b.onclick = () => showThing(o); li.append(b); sug.append(li); }
    sug.hidden = false; });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') (sug.querySelector('button:not([disabled])') as HTMLButtonElement | null)?.click(); });
  let want = new URLSearchParams(location.search).get('h');
  // no hotel in the link: open on the hotel this phone already chose on the site, if the scene holds it (read on the phone, sent nowhere)
  if (!want) try { const b = JSON.parse(localStorage.getItem('wlc-base-v2') || 'null'); if (b && b.id && things.get(b.id)) want = b.id; } catch { /* nothing saved */ }
  const first = want && things.get(want); if (first) setTimeout(() => showThing(first), 600);
  (window as any).wlc = { hotels, things, show, showThing, reset, startWalk, ground };
}
const wait = setInterval(() => { const lb = (window as any).lb; if (lb?.fallback) clearInterval(wait); else if (lb?.e?.city?.meta && lb.labels) { clearInterval(wait); start().catch((e) => console.warn('wlc layer', e)); } }, 200);
