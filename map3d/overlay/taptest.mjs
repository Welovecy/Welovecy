// Checks the two ways into a place: a link that names a hotel opens on it, and a tap on far ground takes the view there.
// node tools/dev/taptest.mjs <url>
import { launch } from './browser.mjs';
import fs from 'fs';
const url = process.argv[2];
const b = await launch(390, 844);
const ready = (p) => p.waitForFunction(() => window.lb?.e?.city?.meta && window.lb.e.city.frame > 3 && window.wlc, null, { timeout: 60000 });
const pose = (p) => p.evaluate(() => { const r = window.lb.e.rig; return { x: Math.round(r.pose.x), z: Math.round(r.pose.z), dist: Math.round(r.pose.dist), gx: Math.round(r.goal.x), gz: Math.round(r.goal.z) }; });
// 1. a hotel far from the opening view (the northernmost one we hold: the Coral Bay end)
let p = await b.newPage({ viewport: { width: 390, height: 844 } }); await p.goto(url, { waitUntil: 'commit' }); await ready(p);
const start = await pose(p);
const far = await p.evaluate(() => { const hs = window.wlc.hotels; let m = hs[0]; for (const h of hs) if (h.z < m.z) m = h; return { i: m.i, n: m.n, x: Math.round(m.x), z: Math.round(m.z) }; });
console.log('opens on', JSON.stringify(start), '| northernmost hotel', JSON.stringify(far));
await p.close();
p = await b.newPage({ viewport: { width: 390, height: 844 } }); await p.goto(url + '?h=' + far.i, { waitUntil: 'commit' }); await ready(p); await p.waitForTimeout(5000);
const at = await pose(p); console.log('with ?h=', far.i, 'view goal', JSON.stringify(at), 'metres from the hotel', Math.round(Math.hypot(at.gx - far.x, at.gz - far.z)));
await p.screenshot({ path: '../map3d/phone_hotel_link.png' });
await p.close();
// 2. a tap on the far ground
p = await b.newPage({ viewport: { width: 390, height: 844 } }); await p.goto(url, { waitUntil: 'commit' }); await ready(p);
await p.waitForTimeout(9000); await p.mouse.click(195, 700); await p.waitForTimeout(500); // let the opening move finish, and one touch to stop the slow turn
await p.evaluate(() => (window.lb.e.rig.follow = null, window.lb.e.rig.snap({ x: 640, z: 5050, dist: 1800, az: 200, tilt: 35 }))); await p.waitForTimeout(3000);
console.log('at the tap point:', await p.evaluate(() => { const e = document.elementFromPoint(195, 250); return { el: e ? e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 60) : null, inStage: !!e && !!e.closest('#stage'), ground: window.wlc.ground ? window.wlc.ground(195, 250) : 'none', near: window.wlc.ground ? window.wlc.ground(195, 425) : 'none', walk: document.documentElement.className + ' | ' + document.body.className }; }));
const a = await pose(p); await p.mouse.click(195, 250); await p.waitForTimeout(3500); const c = await pose(p);
console.log('tap far ground: before', JSON.stringify(a), 'after', JSON.stringify(c), 'goal moved', Math.round(Math.hypot(c.gx - a.gx, c.gz - a.gz)), 'm');
await p.mouse.click(195, 425); await p.waitForTimeout(2500); const d = await pose(p);
console.log('tap near ground: goal moved', Math.round(Math.hypot(d.gx - c.gx, d.gz - c.gz)), 'm (should be 0)');
// 3. the two ends
p = await b.newPage({ viewport: { width: 390, height: 844 } }); await p.goto(url, { waitUntil: 'commit' }); await ready(p); await p.waitForTimeout(9000);
const ends = await p.$$('.wl-ends button'); console.log('end buttons', ends.length);
if (ends.length > 1) { await ends[1].click(); await p.waitForTimeout(6000); console.log('after the second button', JSON.stringify(await pose(p))); await p.screenshot({ path: '../map3d/phone_ends.png' }); await ends[0].click(); await p.waitForTimeout(6000); console.log('after the first button', JSON.stringify(await pose(p))); }
await b.close();
