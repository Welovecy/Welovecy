/**
 * Paths and pavements as they are mapped: boardwalk, paving, concrete, gravel and earth each in their own material and at their own
 * width, crossings as stripes, steps as treads, and the benches, beach showers, toilets and water points beside them.
 * Drawn from /city/paths.json (OpenStreetMap). Nothing here is live and nothing is invented: an untagged surface is drawn plain.
 * Shown as you come close, so the wide view stays light. Paths marked as lit stay brighter after dark.
 */
import * as THREE from 'three';
type Way = [string, string, number | null, number, number[]];
const LOOK: Record<string, { c: string; w: number; tex?: 'plank' | 'pave' | 'stripe' | 'tread' }> = {
  wood: { c: '#B58E5E', w: 3.0, tex: 'plank' }, paving: { c: '#DAD2C2', w: 3.0, tex: 'pave' }, concrete: { c: '#CDC8BD', w: 2.4 }, asphalt: { c: '#8F8F91', w: 2.4 },
  gravel: { c: '#C8B896', w: 2.0 }, earth: { c: '#BCA27A', w: 1.4 }, sand: { c: '#E2D1A6', w: 1.6 }, unknown: { c: '#D3CCBC', w: 1.8 },
  cycle: { c: '#9BA39B', w: 2.4 }, crossing: { c: '#F4F2EC', w: 3.2, tex: 'stripe' }, steps: { c: '#C9C2B4', w: 2.0, tex: 'tread' },
};
function texture(kind: string) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64);
  if (kind === 'plank') { g.fillStyle = 'rgba(60,40,20,.34)'; for (let y = 0; y < 64; y += 8) g.fillRect(0, y, 64, 1.4); g.fillStyle = 'rgba(60,40,20,.10)'; g.fillRect(20, 0, 1, 64); g.fillRect(45, 0, 1, 64); }
  if (kind === 'pave') { g.strokeStyle = 'rgba(70,60,50,.26)'; g.lineWidth = 1.2; for (let i = 0; i <= 64; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 64); g.moveTo(0, i); g.lineTo(64, i); g.stroke(); } }
  if (kind === 'stripe') { g.fillStyle = '#4A4A4D'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#F4F2EC'; g.fillRect(0, 6, 64, 20); g.fillRect(0, 38, 64, 20); }
  if (kind === 'zebra') { g.clearRect(0, 0, 64, 64); g.fillStyle = '#F6F4EE'; g.fillRect(0, 8, 64, 30); }
  if (kind === 'tread') { g.fillStyle = 'rgba(40,36,30,.42)'; for (let y = 0; y < 64; y += 16) g.fillRect(0, y, 64, 3); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const REPEAT: Record<string, number> = { plank: 1.6, pave: 2.4, stripe: 1.0, tread: 1.2 };

export async function addPaths(en: any) {
  const r = await fetch('/city/paths.json'); if (!r.ok) return null; const d = (await r.json()) as { ways: Way[]; points: [string, number, number][] };
  const H = (x: number, z: number) => Math.max(0, en.city.height(x, z));
  const group = new THREE.Group(), near = new THREE.Group(); group.add(near); en.scene.add(group);
  const mats: { m: THREE.MeshBasicMaterial; base: THREE.Color; lit: boolean }[] = [];
  const bins = new Map<string, { P: number[]; U: number[]; I: number[] }>();
  for (const [kind, surf, width, lit, line] of d.ways) {
    const key0 = kind === 'walk' ? surf : kind, look = LOOK[key0] ?? LOOK.unknown, w = Math.min(8, Math.max(1, width ?? look.w)) / 2, key = key0 + (lit ? '|1' : '|0');
    let b = bins.get(key); if (!b) bins.set(key, (b = { P: [], U: [], I: [] }));
    // points along the way, no further apart than 10 m so the ribbon follows the ground
    const pts: number[][] = []; for (let i = 0; i + 3 < line.length; i += 2) { const k = Math.max(1, Math.ceil(Math.hypot(line[i + 2] - line[i], line[i + 3] - line[i + 1]) / 10)); for (let j = i ? 1 : 0; j <= k; j++) pts.push([line[i] + ((line[i + 2] - line[i]) * j) / k, line[i + 1] + ((line[i + 3] - line[i + 1]) * j) / k]); }
    let along = 0; const rep = REPEAT[look.tex ?? ''] ?? 1, lift = kind === 'crossing' ? 0.5 : 0.36;
    for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)]; let nx = -(c[1] - a[1]), nz = c[0] - a[0]; const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
      if (i) along += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const [x, z] = pts[i], y = H(x, z) + lift, base = b.P.length / 3;
      b.P.push(x + nx * w, y, z + nz * w, x - nx * w, y, z - nz * w); b.U.push(0, along / rep, (2 * w) / rep, along / rep);
      if (i) b.I.push(base - 2, base - 1, base, base - 1, base + 1, base); }
  }
  for (const [key, b] of bins) { const [k, lit] = key.split('|'), look = LOOK[k] ?? LOOK.unknown, geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(b.P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(b.U, 2)); geo.setIndex(b.I);
    const base = new THREE.Color(look.c), m = new THREE.MeshBasicMaterial({ color: base.clone(), map: look.tex ? texture(look.tex) : null, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    mats.push({ m, base, lit: lit === '1' }); const mesh = new THREE.Mesh(geo, m); mesh.renderOrder = 3; mesh.frustumCulled = false; group.add(mesh); }
  // pavements where one is mapped on that side of the road, and striped crossings where one is mapped as marked
  try { const rr = await fetch('/city/roads.json'); if (rr.ok) { const rd = (await rr.json()) as { pavements: number[][]; crossings: [number, number, number, number][] };
    const P: number[] = [], U: number[] = [], I: number[] = [];
    for (const line of rd.pavements) { const pts: number[][] = []; for (let i = 0; i + 3 < line.length; i += 2) { const k = Math.max(1, Math.ceil(Math.hypot(line[i + 2] - line[i], line[i + 3] - line[i + 1]) / 10)); for (let j = i ? 1 : 0; j <= k; j++) pts.push([line[i] + ((line[i + 2] - line[i]) * j) / k, line[i + 1] + ((line[i + 3] - line[i + 1]) * j) / k]); }
      let along = 0; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)]; let nx = -(c[1] - a[1]), nz = c[0] - a[0]; const nl = Math.hypot(nx, nz) || 1; nx = (nx / nl) * 0.95; nz = (nz / nl) * 0.95; if (i) along += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        const [x, z] = pts[i], y = H(x, z) + 0.44, b = P.length / 3; P.push(x + nx, y, z + nz, x - nx, y, z - nz); U.push(0, along / 2.4, 0.8, along / 2.4); if (i) I.push(b - 2, b - 1, b, b - 1, b + 1, b); } }
    if (P.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const base = new THREE.Color('#D8D2C6'), m = new THREE.MeshBasicMaterial({ color: base.clone(), map: texture('pave'), side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); mats.push({ m, base, lit: false }); const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 4; mesh.frustumCulled = false; group.add(mesh); }
    const ZP: number[] = [], ZU: number[] = [], ZI: number[] = [];
    for (const [x, z, a, half] of rd.crossings) { const dx = Math.sin(a) * 1.6, dz = Math.cos(a) * 1.6, cx = Math.cos(a) * half, cz = -Math.sin(a) * half, y = H(x, z) + 0.5, b = ZP.length / 3;
      ZP.push(x - dx - cx, y, z - dz - cz, x + dx - cx, y, z + dz - cz, x - dx + cx, y, z - dz + cz, x + dx + cx, y, z + dz + cz); const n = Math.max(2, Math.round(half)); ZU.push(0, 0, 1, 0, 0, n, 1, n); ZI.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    if (ZP.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(ZP, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(ZU, 2)); g.setIndex(ZI); const base = new THREE.Color('#FFFFFF'), m = new THREE.MeshBasicMaterial({ color: base.clone(), map: texture('zebra'), transparent: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }); mats.push({ m, base, lit: true }); const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 5; mesh.frustumCulled = false; group.add(mesh); }
    // walls, fences and hedges where mapped; height as mapped, else a typical one (an estimate). Close range only.
    const bars = (rd as any).barriers as [number, number | null, number[]][] | undefined;
    if (bars?.length) for (const kind of [0, 1, 2]) { const BP: number[] = [], BI: number[] = [];
      for (const [k, hgt, line] of bars) { if (k !== kind) continue; const h = hgt ?? [1.1, 1.3, 1.2][k], t = [0.12, 0.03, 0.4][k];
        for (let i = 0; i + 3 < line.length; i += 2) { const ax = line[i], az = line[i + 1], bx = line[i + 2], bz = line[i + 3]; let nx = -(bz - az), nz = bx - ax; const nl = Math.hypot(nx, nz) || 1; nx = (nx / nl) * t; nz = (nz / nl) * t; const ya = H(ax, az) + 0.3, yb = H(bx, bz) + 0.3, b = BP.length / 3;
          BP.push(ax + nx, ya, az + nz, bx + nx, yb, bz + nz, ax + nx, ya + h, az + nz, bx + nx, yb + h, bz + nz, ax - nx, ya, az - nz, bx - nx, yb, bz - nz, ax - nx, ya + h, az - nz, bx - nx, yb + h, bz - nz);
          BI.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 4, b + 6, b + 5, b + 5, b + 6, b + 7, b + 2, b + 3, b + 6, b + 3, b + 7, b + 6); } }
      if (!BP.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(BP, 3)); g.setIndex(BI); const base = new THREE.Color(['#E4DCCB', '#8E8A80', '#4E6B33'][kind]);
      const m = new THREE.MeshBasicMaterial({ color: base.clone(), side: THREE.DoubleSide, transparent: kind === 1, opacity: kind === 1 ? 0.55 : 1 }); mats.push({ m, base, lit: false }); const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; near.add(mesh); }
  } } catch { /* the roads file is optional */ }
  // what stands beside the paths, as simple true-to-size shapes
  const things: Record<string, { g: THREE.BufferGeometry; c: string; up: number }> = { bench: { g: new THREE.BoxGeometry(1.7, 0.45, 0.5), c: '#8A6A44', up: 0.45 }, shower: { g: new THREE.CylinderGeometry(0.07, 0.07, 2.2, 6), c: '#B9C2C8', up: 1.3 },
    toilets: { g: new THREE.BoxGeometry(3, 2.6, 2.4), c: '#E4DFD4', up: 1.5 }, drinking_water: { g: new THREE.CylinderGeometry(0.16, 0.2, 1, 8), c: '#6F8FA3', up: 0.7 } };
  for (const k of Object.keys(things)) { const list = d.points.filter((p) => p[0] === k); if (!list.length) continue; const t = things[k], base = new THREE.Color(t.c), m = new THREE.MeshBasicMaterial({ color: base.clone() });
    const im = new THREE.InstancedMesh(t.g, m, list.length), M = new THREE.Matrix4(); list.forEach((p, i) => { M.makeRotationY((i * 2.399) % Math.PI); M.setPosition(p[1], H(p[1], p[2]) + t.up, p[2]); im.setMatrixAt(i, M); }); im.frustumCulled = false; near.add(im); mats.push({ m, base, lit: false }); }
  let tick = 0;
  en.onFrame.push(() => { const dist = en.rig.pose.dist; group.visible = dist < 3200; near.visible = dist < 900; if (tick++ % 20) return; const n = en.night ?? 0; for (const x of mats) x.m.color.copy(x.base).multiplyScalar(1 - n * (x.lit ? 0.42 : 0.76)); });
  return { ways: d.ways.length, points: d.points.length };
}
