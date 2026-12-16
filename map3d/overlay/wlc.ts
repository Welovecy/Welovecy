/**
 * The We Love Cyprus layer: find your hotel, see what is around it. Loaded after the engine starts (window.lb).
 * Places come from /city/wlc.json, built from the guide's own records; ids are the guide's listing ids.
 * Walks are estimates from distance, never a mapped route, and say so.
 */
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js'; import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js'; import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import './wlc.css';
import { addPaths } from './wlc_paths.ts';
type Near = Record<string, [string, number, number, { r: number[]; st: number }?] | null>;
type Hotel = { i: string; n: string; x: number; z: number; k: string; tw: string; near: Near };
type Spot = { i: string; n: string; x: number; z: number };
const SITE = 'https://www.welovecy.com';
const COL: Record<string, string> = { beach: '#0C7F86', stop: '#E8850C', pharmacy: '#1E7A46', market: '#6B5BD2' };
const WORD: Record<string, string> = { beach: 'Nearest beach', stop: 'Nearest bus stop', pharmacy: 'Nearest pharmacy', market: 'Nearest supermarket' };
const el = (t: string, c?: string, s?: string) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; };
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const HEART = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#fff"/><path d="M16 21.5s-6.5-3.9-6.5-8.3a3.6 3.6 0 0 1 6.5-2.1 3.6 3.6 0 0 1 6.5 2.1c0 4.4-6.5 8.300-6.500 8.300z" fill="#E8850C"/><path d="M8.5 24.500q2.500-1.600 5 0t5 0 5 0" fill="none" stroke="#6F8A3C" stroke-width="1.600" stroke-linecap="round"/></svg>';

async function start() {
  const lb = (window as any).lb; if (!lb?.e) return;
  const en = lb.e, rig = en.rig;
  const d = await (await fetch('/city/wlc.json')).json();
  const hotels: Hotel[] = d.hotels.map((h: any[]) => ({ i: h[0], n: h[1], x: h[2], z: h[3], k: h[4], tw: h[5], near: h[6] }));
  const spots = new Map<string, Spot & { t: string }>();
  for (const t of ['beach', 'stop', 'pharmacy', 'market']) for (const s of d[t]) spots.set(s[0], { i: s[0], n: s[1], x: s[2], z: s[3], t });

  // names on the map: hotels close in, beaches a little further out
  const add = () => { const L = [...(lb.labels.list ?? [])].filter((p: any) => !String(p.cls).startsWith('wl'));
    for (const h of hotels) L.push({ n: h.n, x: h.x, z: h.z, rank: 30, cls: 'mark', lo: 0, hi: 1.5, pad: 22 });
    for (const s of spots.values()) if (s.t === 'beach') L.push({ n: s.n, x: s.x, z: s.z, rank: 24, cls: 'water', lo: 0, hi: 5 });
    lb.labels.set(L); };
  add(); setTimeout(add, 4000);
  addPaths(en).catch((e) => console.warn('wlc paths', e));
  // a planning map opens in clear morning light whatever the hour; the real sun comes back with the sun view
  if (lb.clock) lb.clock.lightOffset = 10.5;

  const root = el('div', 'wl'); document.body.append(root);
  const top = el('div', 'wl-top'), bar = el('div', 'wl-bar'); bar.innerHTML = HEART;
  const input = el('input') as HTMLInputElement; input.type = 'search'; input.placeholder = 'Find your hotel'; input.autocomplete = 'off'; input.setAttribute('aria-label', 'Find your hotel');
  const clear = el('button', 'wl-x', '×') as HTMLButtonElement; clear.type = 'button'; clear.setAttribute('aria-label', 'Clear'); clear.hidden = true;
  const sug = el('ul', 'wl-sug'); sug.hidden = true; bar.append(input, clear); top.append(bar, sug);
  const title = el('div', 'wl-title'); title.append(el('h1', '', 'Protaras in 3D'), el('p', '', 'Find your hotel. See what is around it.'));
  const sheet = el('div', 'wl-sheet');
  const cred = el('div', 'wl-cred'); cred.innerHTML = '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · Overture<br>Built on <a href="https://github.com/RealMithrandir/living-boston" target="_blank" rel="noopener">Living Boston</a>';
  const pins = el('div'); root.append(pins, title, cred, top, sheet);

  // pins that follow the scene
  type Pin = { e: HTMLElement; x: number; z: number; pad: number };
  let live: Pin[] = [];
  const v = new THREE.Vector3();
  const place = () => { const W = innerWidth, H = innerHeight, cam = rig.cam;
    for (const p of live) { v.set(p.x, Math.max(0, en.city.height(p.x, p.z)) + p.pad, p.z).project(cam);
      const ok = v.z < 1 && Math.abs(v.x) < 1.2 && Math.abs(v.y) < 1.2; p.e.classList.toggle('on', ok);
      if (ok) p.e.style.transform = `translate(${((v.x + 1) / 2 * W).toFixed(1)}px,${((1 - v.y) / 2 * H).toFixed(1)}px)`; } };
  const pin = (name: string, x: number, z: number, col: string, me = false) => { const e = el('div', 'wl-pin' + (me ? ' me' : '')); e.style.setProperty('--c', col); e.append(el('i'), el('span', '', name)); pins.append(e); live.push({ e, x, z, pad: me ? 26 : 8 }); };

  // walking routes, drawn over the ground in each place's colour
  const routes = new THREE.Group(); en.scene.add(routes);
  const clearRoutes = () => { for (const o of [...routes.children]) { routes.remove(o); (o as any).material?.dispose?.(); } };
  const drawRoute = (r: number[], col: string) => { const P: number[] = [], at = (x: number, z: number) => P.push(x, Math.max(0, en.city.height(x, z)) + 2.2, z);
    for (let i = 0; i + 3 < r.length; i += 2) { const k = Math.max(1, Math.ceil(Math.hypot(r[i + 2] - r[i], r[i + 3] - r[i + 1]) / 25)); for (let j = 0; j < k; j++) for (const f of [j / k, (j + 1) / k]) at(r[i] + (r[i + 2] - r[i]) * f, r[i + 1] + (r[i + 3] - r[i + 1]) * f); }
    if (!P.length) return; const geo = new LineSegmentsGeometry().setPositions(P);
    for (const [w, a, c] of [[9, 0.9, '#ffffff'], [5, 1, col]] as [number, number, string][]) { const m = new LineSegments2(geo, new LineMaterial({ color: new THREE.Color(c), linewidth: w, transparent: true, opacity: a, depthTest: false, depthWrite: false })); m.renderOrder = 45 + (c === col ? 1 : 0); m.frustumCulled = false; routes.add(m); } };

  // a slow turn until the visitor touches anything
  let idle = true; const stop = () => { idle = false; };
  for (const t of ['pointerdown', 'wheel', 'keydown', 'touchstart']) addEventListener(t, stop, { passive: true, capture: true });
  en.onFrame.push((dt: number) => { if (idle && !rig.fly) { rig.pose.az += dt * 1.6; rig.goal.az = rig.pose.az; } place(); });

  let y0 = 0, dy = 0, drag = false, dragged = false;
  // Walk it: the camera follows the mapped route low and close, from the door to the place
  let walk: { r: number[]; len: number; t: number; T: number; cum: number[] } | null = null; const walkBar = el('button', 'wl-walk') as HTMLButtonElement; walkBar.type = 'button'; walkBar.hidden = true;
  const stopWalk = (back = true) => { if (!walk) return; walk = null; walkBar.hidden = true; root.classList.remove('walking'); if (back) { root.classList.remove('sheet-min'); rig.flyTo({ dist: 620, tilt: 50 }); } };
  walkBar.onclick = () => stopWalk();
  const startWalk = (r: number[], name: string) => { const cum = [0]; for (let i = 2; i + 1 < r.length; i += 2) cum.push(cum[cum.length - 1] + Math.hypot(r[i] - r[i - 2], r[i + 1] - r[i - 1])); const len = cum[cum.length - 1]; if (len < 20) return;
    walk = { r, len, t: 0, T: Math.min(40, Math.max(10, len / 14)), cum }; walkBar.textContent = `Walking to ${name} \u00b7 tap to stop`; walkBar.hidden = false; root.classList.add('sheet-min', 'walking'); rig.fly = null; rig.follow = null; };
  let waz = 0;
  en.onFrame.push((dt: number) => { if (!walk) return; walk.t += dt; const u = Math.min(1, walk.t / walk.T), s = u * walk.len; let i = 1; while (i < walk.cum.length - 1 && walk.cum[i] < s) i++;
    const f = (s - walk.cum[i - 1]) / Math.max(0.01, walk.cum[i] - walk.cum[i - 1]), x0 = walk.r[2 * i - 2], z0 = walk.r[2 * i - 1], x1 = walk.r[2 * i], z1 = walk.r[2 * i + 1];
    const want = (Math.atan2(x1 - x0, -(z1 - z0)) * 180) / Math.PI; let da = ((((want - waz) % 360) + 540) % 360) - 180; if (walk.t === dt) { waz = want; da = 0; } waz += da * Math.min(1, dt * 2.2);
    const pose = { x: x0 + (x1 - x0) * f, z: z0 + (z1 - z0) * f, dist: 150, az: waz, tilt: 34 }; Object.assign(rig.pose, pose); Object.assign(rig.goal, pose); if (u >= 1) setTimeout(() => stopWalk(), 1200); });
  const show = (h: Hotel) => {
    stop(); input.value = h.n; sug.hidden = true; clear.hidden = false; input.blur(); root.classList.add('has-sel'); root.classList.remove('typing');
    stopWalk(false); pins.replaceChildren(); live = []; clearRoutes(); root.classList.remove('sheet-min'); pin(h.n, h.x, h.z, '#0A64A6', true);
    const head = el('button', 'wl-head') as HTMLButtonElement; head.type = 'button'; head.setAttribute('aria-label', 'Show or hide details'); head.append(el('i', 'wl-grab'), el('div', 'wl-kind', h.k + (h.tw ? ' · ' + h.tw : '')), el('h2', '', h.n));
    sheet.replaceChildren(head); let mapped = 0;
    const rows = el('div', 'wl-rows'); let fx = h.x, fz = h.z, far = 140;
    for (const t of ['beach', 'stop', 'pharmacy', 'market']) { const nr = h.near[t], s = nr && spots.get(nr[0]); if (!nr || !s) continue;
      const walk = nr[1] <= 20; const b = el('button', 'wl-row') as HTMLButtonElement; b.type = 'button'; b.style.setProperty('--c', COL[t]);
      const rt = nr[3]; const far1 = nr[2] >= 1000 ? `${(nr[2] / 1000).toFixed(1)} km` : `${Math.round(nr[2] / 10) * 10} m`;
      const mid = el('div'); mid.append(el('b', '', s.n), el('span', '', WORD[t] + (rt ? ` · ${far1} along paths${rt.st ? ' · steps' : ''}` : ' · estimate'))); b.append(el('i'), mid, el('em', '', walk ? `${nr[1]} min walk` : far1));
      if (rt && walk) { drawRoute(rt.r.length >= 8 ? rt.r.slice(2, -2) : rt.r, COL[t]); mapped++; } /* the line starts and ends on the path itself, never across a building to its centre */
      b.onclick = () => { const rr = nr[3]?.r; if (rr && rr.length >= 8 && nr[1] <= 20) startWalk(rr.slice(2, -2), s.n); else rig.flyTo({ x: (h.x + s.x) / 2, z: (h.z + s.z) / 2, dist: Math.max(380, Math.hypot(s.x - h.x, s.z - h.z) * 2.4) }); };
      rows.append(b); if (walk) { pin(s.n, s.x, s.z, COL[t]); far = Math.max(far, Math.hypot(s.x - h.x, s.z - h.z)); } }
    const btns = el('div', 'wl-btns'); const a = el('a', 'wl-btn p', 'Open hotel page') as HTMLAnchorElement; a.href = `${SITE}/listing/${h.i}?utm_source=3d&utm_medium=map&utm_campaign=protaras-3d`; a.target = '_blank'; a.rel = 'noopener';
    const a2 = el('a', 'wl-btn', 'Everything around') as HTMLAnchorElement; a2.href = `${SITE}/listing/${h.i}/around?utm_source=3d&utm_medium=map&utm_campaign=protaras-3d`; a2.target = '_blank'; a2.rel = 'noopener'; btns.append(a, a2);
    sheet.append(rows, btns, el('p', 'wl-note', mapped ? 'Tap a place to walk the route. Routes follow paths on OpenStreetMap at an easy pace. Check steps and crossings on the day. Building heights are estimates.' : 'Walking times are estimates from distance, not a mapped route. Building heights are estimates.'));
    head.onclick = () => { if (!dragged) root.classList.toggle('sheet-min'); };
    // the sheet covers the lower part of a phone, so aim a little toward the camera and the hotel sits in the clear upper half
    const dist = Math.min(1500, Math.max(520, far * 2.8)), cp = rig.cam.position, dx = cp.x - rig.pose.x, dz = cp.z - rig.pose.z, dl = Math.hypot(dx, dz) || 1, k = innerWidth < 700 ? dist * 0.13 : 0;
    rig.flyTo({ x: fx + (dx / dl) * k, z: fz + (dz / dl) * k, dist, tilt: 50 });
    try { history.replaceState(null, '', '?h=' + encodeURIComponent(h.i)); } catch { /* a link is a convenience */ }
  };
  const reset = () => { stopWalk(false); input.value = ''; clear.hidden = true; sug.hidden = true; root.classList.remove('has-sel', 'typing', 'sheet-min'); pins.replaceChildren(); live = []; clearRoutes(); try { history.replaceState(null, '', location.pathname); } catch { /* same */ } };
  root.append(walkBar);
  clear.onclick = () => { reset(); input.focus(); };
  // swipe the card down to see the whole map, up (or tap its name) to bring it back; a tap on the map hides or shows it too
  sheet.addEventListener('pointerdown', (e) => { y0 = e.clientY; dy = 0; drag = true; dragged = false; });
  addEventListener('pointermove', (e) => { if (!drag) return; dy = e.clientY - y0; if (Math.abs(dy) > 8) { dragged = true; const min = root.classList.contains('sheet-min'); sheet.style.transition = 'none'; sheet.style.transform = min ? `translateY(calc(100% - 80px + ${Math.min(0, dy)}px))` : `translateY(${Math.max(0, dy)}px)`; } });
  const drop = () => { if (!drag) return; drag = false; sheet.style.transition = ''; sheet.style.transform = ''; if (dragged) { if (dy > 40) root.classList.add('sheet-min'); else if (dy < -40) root.classList.remove('sheet-min'); setTimeout(() => (dragged = false), 0); } };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  sheet.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); } }, true);
  let tx = 0, ty = 0; const stage = document.getElementById('stage')!;
  stage.addEventListener('pointerdown', (e) => { tx = e.clientX; ty = e.clientY; });
  stage.addEventListener('pointerup', (e) => { if (walk) return; if (root.classList.contains('has-sel') && Math.hypot(e.clientX - tx, e.clientY - ty) < 6) root.classList.toggle('sheet-min'); });
  input.addEventListener('focus', stop);
  input.addEventListener('input', () => { const q = fold(input.value.trim()); clear.hidden = !input.value; root.classList.toggle('typing', q.length > 0); sug.replaceChildren(); if (q.length < 2) { sug.hidden = true; return; }
    const m = hotels.filter((h) => fold(h.n).includes(q)).sort((a, b) => fold(a.n).indexOf(q) - fold(b.n).indexOf(q) || a.n.localeCompare(b.n)).slice(0, 7);
    if (!m.length) { const li = el('li'), b = el('button', '', 'No hotel by that name here yet') as HTMLButtonElement; b.disabled = true; li.append(b); sug.append(li); }
    for (const h of m) { const li = el('li'), b = el('button') as HTMLButtonElement; b.type = 'button'; b.append(el('span', '', h.n), el('small', '', h.tw || h.k)); b.onclick = () => show(h); li.append(b); sug.append(li); }
    sug.hidden = false; });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') (sug.querySelector('button:not([disabled])') as HTMLButtonElement | null)?.click(); });
  const want = new URLSearchParams(location.search).get('h'); const first = want && hotels.find((h) => h.i === want); if (first) setTimeout(() => show(first), 600);
  (window as any).wlc = { hotels, show, reset };
}
const wait = setInterval(() => { const lb = (window as any).lb; if (lb?.fallback) clearInterval(wait); else if (lb?.e?.city?.meta && lb.labels) { clearInterval(wait); start().catch((e) => console.warn('wlc layer', e)); } }, 200);
