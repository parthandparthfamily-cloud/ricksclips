// ---------------- Bhangarh-style ruined fort city on a hill (all real 3D, inked) ----------------
// Layout (metres, y up, north = -z): main gate at z=+6; parking + ASI board outside (z +10..+40); road winds south to z=+480.
// Market street x=±3.5 from z=+2 to z=-58; houses around; temples; stepped hill rises z -60..-98 to a plateau (y=20)
// with the palace (x=0, z=-118) and the hermit's hut/tomb (x=44, z=-112). Mountain behind; ridges east/west; fort walls on top.
import * as THREE from './lib/three.module.js';
import * as P from './paint.js';

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const roadX = (z) => z < 14 ? 0 : 30 * Math.sin((z - 40) / 55) * ss(30, 95, z) + 6 * Math.sin(z / 23) * ss(60, 140, z);
export const H = (x, z) => {
  const ax = Math.abs(x - 8);
  let h = 20 * ss(-60, -98, z) * (1 - ss(56, 92, ax));
  const mount = (62 + 10 * Math.sin(x / 23)) * ss(-142, -235, z);
  const ridge = (44 + 8 * Math.sin(z / 31)) * ss(92, 155, Math.abs(x)) * (1 - ss(60, 120, z) * 0.5);
  const d = Math.abs(x - roadX(z));
  const south = ss(46, 100, z) * (24 + 10 * Math.sin(z / 47 + x / 33)) * ss(20, 75, d);
  h = Math.max(h, mount, ridge, south);
  const inCity = (1 - ss(66, 84, Math.abs(x))) * (1 - ss(30, 46, z)) * ss(-150, -128, z);
  const nearRoad = 1 - ss(8, 20, d) * ss(40, 60, z);
  const flat = Math.max(inCity * (1 - ss(-95, -102, z) * 0) , 1 - nearRoad);
  h += (1 - clamp(flat + (1 - nearRoad))) * 0; // keep
  const n = 0.9 * Math.sin(x * 0.11 + 1.3) * Math.sin(z * 0.09) + 0.5 * Math.sin(x * 0.31) * Math.sin(z * 0.27 + 2);
  const quiet = Math.max(inCity * (z > -60 ? 1 : 0.0), (1 - ss(6, 16, d)) * ss(20, 40, z), (z < -98 && z > -140 && ax < 56) ? 1 : 0);
  return h + n * (1 - quiet) * (0.4 + h * 0.04);
};

// ---------- extra painted textures ----------
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
function thatch(seed = 3) { const [c, g] = cv(256, 256), r = P.rng(seed); g.fillStyle = '#b9944e'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { const x = r() * 256, y = r() * 256; g.strokeStyle = hsl(38 + r() * 10, 45, 40 + r() * 30, .9); g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 6 - 3, y + 14 + r() * 12); g.stroke(); }
  for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(80,50,20,.35)'; g.fillRect(0, k * 44 + 20, 256, 5); } return c; }
function asphalt(seed = 5) { const [c, g] = cv(256, 512), r = P.rng(seed); g.fillStyle = '#6f6c6a'; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 1500; i++) { g.fillStyle = hsl(30, 5, 30 + r() * 40, .5); g.fillRect(r() * 256, r() * 512, 2, 2); }
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(40,36,34,.35)'; g.beginPath(); g.ellipse(r() * 256, r() * 512, 10 + r() * 30, 6 + r() * 14, 0, 0, 7); g.fill(); }
  g.fillStyle = '#f2efe6'; g.fillRect(10, 0, 9, 512); g.fillRect(237, 0, 9, 512);
  g.fillStyle = '#f2c94a'; for (let y = 0; y < 512; y += 128) g.fillRect(124, y + 20, 8, 70);
  g.fillStyle = '#b99a6a'; g.fillRect(0, 0, 6, 512); g.fillRect(250, 0, 6, 512); return c; }
function cloth(cols, seed = 1) { const [c, g] = cv(128, 128); const n = cols.length; for (let i = 0; i < 8; i++) { g.fillStyle = cols[i % n]; g.fillRect(i * 16, 0, 16, 128); }
  g.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 40; i++) g.fillRect((i * 37) % 128, (i * 53) % 128, 3, 3); return c; }
function sandstone(seed, hue = 34, sat = 34, lig = 66) { return P.stone(seed, hue, sat, lig, 96, 48); }
function groundTex(seed = 11) { const [c, g] = cv(512, 512), r = P.rng(seed); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.07})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 40, 6 + r() * 24, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 1600; i++) { const x = r() * 512, y = r() * 512; g.strokeStyle = `rgba(${r() < .5 ? '20,40,0' : '255,255,230'},${0.15 + r() * 0.2})`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 4 - 2, y - 4 - r() * 6); g.stroke(); }
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(80,60,40,${0.25 + r() * 0.3})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 1.5 + r() * 3, 1 + r() * 2, 0, 0, 7); g.fill(); }
  return c; }
// sign painter: text auto-fits its box
export function fitText(g, text, x, y, w, maxPx, font = 'Lilita One', color = '#fff', align = 'center') {
  let px = maxPx; g.font = `${px}px "${font}"`; while (g.measureText(text).width > w && px > 8) { px -= 2; g.font = `${px}px "${font}"`; }
  g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y); return px;
}
const weather = (g, w, h, seed, a = 0.25) => { const r = P.rng(seed); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(60,40,20,${r() * a})`; g.beginPath(); g.ellipse(r() * w, r() * h, 4 + r() * 30, 3 + r() * 12, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 30; i++) { g.strokeStyle = `rgba(40,30,20,${r() * a})`; g.lineWidth = 1 + r() * 2; g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.lineTo(x + r() * 40 - 20, y + r() * 40 - 20); g.stroke(); } };

export function buildWorld(scene, ctx) {
  const { grad } = ctx;
  const toon = (o) => new THREE.MeshToonMaterial({ gradientMap: grad, ...o });
  const texM = (c, color = '#ffffff', o = {}) => toon({ map: P.tex(c), color, ...o });
  const M = {
    sand: texM(sandstone(4)), sand2: texM(sandstone(14, 30, 26, 62)), sandDark: texM(P.mossy(sandstone(24, 32, 24, 54), 5, 0.6)),
    grey: texM(P.stone(34, 30, 8, 60, 96, 48)), red: texM(sandstone(44, 10, 40, 52)), plaster: texM(P.plaster(8, 38)), plasterW: texM(P.plaster(18, 45)),
    marble: texM(P.marble(10)), white: toon({ color: '#f2ede2' }), roofSlab: texM(P.plaster(28, 30), '#e2d6c0'),
    wood: texM(P.beam(2, [28, 45, 34])), door: toon({ color: '#6a3f24' }), dark: toon({ color: '#2a1d1c' }), iron: toon({ color: '#3d4046' }),
    gold: toon({ color: '#e5b94a' }), thatch: texM(thatch(3)), mud: texM(P.plaster(38, 28), '#c99a68'),
    trunk: toon({ color: '#6e4b33' }), leaf1: toon({ color: '#5f8f3a' }), leaf2: toon({ color: '#7aa64a' }), leaf3: toon({ color: '#4c7a34' }), leafDry: toon({ color: '#9aa24a' }),
    rock: toon({ color: '#a8977e' }), rock2: toon({ color: '#8c7d6a' }), grassTuft: toon({ color: '#8aa84a' }), bush: toon({ color: '#6f9a42' }),
    asphalt: texM(asphalt(5)), saffron: toon({ color: '#f08a24' }), redCloth: toon({ color: '#d23b3b' }), marigold: toon({ color: '#f5a623' }),
    awnR: texM(cloth(['#d23b3b', '#f4f1e8'])), awnY: texM(cloth(['#f2b733', '#e86f2a'])), awnB: texM(cloth(['#2f6fb5', '#f4f1e8'])), awnG: texM(cloth(['#3a8f4a', '#f2d65a'])),
    spiceR: toon({ color: '#d2382a' }), spiceY: toon({ color: '#f2c12e' }), spiceO: toon({ color: '#e8791f' }), spiceG: toon({ color: '#7aa63a' }), silver: toon({ color: '#d9dde2' }),
    sack: toon({ color: '#c9a974' }), pot: toon({ color: '#b5653a' }), yellowM: toon({ color: '#f2c12e' }), greenM: toon({ color: '#2f8a5a' }), black: toon({ color: '#222226' }),
    blueBoard: toon({ color: '#2a5fa8' }), skin: toon({ color: '#d9c09a' }), purple: toon({ color: '#5a2d7a' }), cauldron: toon({ color: '#2e2a30' }), goo: toon({ color: '#6ee07a' }),
  };
  for (const k of ['sand', 'sand2', 'sandDark', 'grey', 'red', 'plaster', 'plasterW', 'roofSlab', 'wood', 'thatch', 'mud', 'marble']) { M[k].map.repeat.set(1, 1); }
  const W = { M, groups: {}, live: {} };

  // ---------- static merge buckets ----------
  const buckets = new Map();
  const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler(), tmpS = new THREE.Vector3(), tmpP = new THREE.Vector3();
  const frame = (x, y, z, ry = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1));
  const S = (geo, mat, x, y, z, o = {}) => {
    tmpE.set(o.rx || 0, o.ry || 0, o.rz || 0); tmpQ.setFromEuler(tmpE); tmpS.set(o.sx || 1, o.sy || 1, o.sz || 1); tmpP.set(x, y, z);
    tmpM.compose(tmpP, tmpQ, tmpS); if (o.F) tmpM.premultiply(o.F);
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(tmpM);
    const tag = o.tag || 'static', key = tag + '|' + mat.uuid;
    let b = buckets.get(key); if (!b) { b = { tag, mat, geos: [], pivot: new THREE.Vector3().setFromMatrixPosition(tmpM), cast: o.cast ?? true }; buckets.set(key, b); }
    b.geos.push(g);
  };
  const box = (w, h, d, t = 2) => { // world-scaled UVs
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
    return g;
  };
  const B = (w, h, d, mat, x, y, z, o = {}) => S(box(w, h, d, o.t || 2), mat, x, y, z, o); // y = bottom
  const Bb = (w, h, d, mat, x, y, z, o = {}) => S(box(w, h, d, o.t || 2), mat, x, y + h / 2, z, o);
  const mergeAll = () => {
    for (const b of buckets.values()) {
      let n = 0; for (const g of b.geos) n += g.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
      for (const g of b.geos) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      geo.translate(-b.pivot.x, -b.pivot.y, -b.pivot.z); geo.computeBoundingSphere();
      const mesh = new THREE.Mesh(geo, b.mat); mesh.position.copy(b.pivot); mesh.castShadow = b.cast; mesh.receiveShadow = true;
      let grp = W.groups[b.tag]; if (!grp) { grp = new THREE.Group(); grp.userData.pivot = b.pivot.clone(); scene.add(grp); W.groups[b.tag] = grp; }
      grp.add(mesh);
    }
    buckets.clear();
  };
  const addLive = (obj, name) => { scene.add(obj); if (name) W.live[name] = obj; return obj; };
  const mesh = (geo, mat, x = 0, y = 0, z = 0, parent = null, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; if (parent) parent.add(m); return m; };
  const cell = (x, z) => `${Math.floor((x + 100) / 32)}_${Math.floor((z + 200) / 32)}`;

  // ---------- terrain ----------
  {
    const NX = 150, NZ = 230, geo = new THREE.PlaneGeometry(2, 2, NX, NZ); geo.rotateX(-Math.PI / 2);
    const warp = (u, span, core, coreHalf) => { const a = Math.abs(u), s = Math.sign(u); return a < 0.55 ? s * coreHalf * a / 0.55 : s * (coreHalf + (span - coreHalf) * Math.pow((a - 0.55) / 0.45, 1.6)); };
    const pos = geo.attributes.position, uv = geo.attributes.uv, col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i), v = pos.getZ(i);
      const x = warp(u, 420, 0, 95), zz = v < 0 ? -warp(-v, 340, 0, 175) : warp(v, 620, 0, 130);
      const z = zz - 40;
      const y = H(x, z); pos.setXYZ(i, x, y, z); uv.setXY(i, x / 9, z / 9);
      // colour: dusty city ground, olive grass, rocky slopes
      const e = 0.6, sl = Math.hypot(H(x + e, z) - H(x - e, z), H(x, z + e) - H(x, z - e)) / (2 * e);
      const city = (1 - ss(60, 76, Math.abs(x))) * (1 - ss(20, 36, z)) * ss(-62, -56, z);
      const path = (1 - ss(2.2, 4.5, Math.abs(x))) * (z < 6 && z > -60 ? 1 : 0);
      let c = new THREE.Color('#9db35a').lerp(new THREE.Color('#b9b26a'), 0.5 + 0.5 * Math.sin(x * 0.05 + z * 0.07));
      c.lerp(new THREE.Color('#d6c08e'), city * 0.85); c.lerp(new THREE.Color('#c9ad7c'), path * 0.9);
      c.lerp(new THREE.Color('#a39274'), ss(0.45, 0.9, sl) * 0.8);
      const park = (1 - ss(16, 30, Math.abs(x))) * ss(6, 10, z) * (1 - ss(40, 50, z)); c.lerp(new THREE.Color('#cdb385'), park * 0.85);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
    const gt = P.tex(groundTex(11)); const m = toon({ map: gt, vertexColors: true });
    const t = mesh(geo, m, 0, 0, 0, null, false); scene.add(t); W.terrain = t;
  }
  // road ribbon
  {
    const pts = []; for (let z = 10; z <= 560; z += 3) pts.push([roadX(z), z]);
    const n = pts.length, pos = new Float32Array(n * 2 * 3), uv = new Float32Array(n * 2 * 2), idx = []; let L = 0;
    for (let i = 0; i < n; i++) {
      const [x, z] = pts[i], [x2, z2] = pts[Math.min(n - 1, i + 1)], [x0, z0] = pts[Math.max(0, i - 1)];
      let dx = x2 - x0, dz = z2 - z0; const l = Math.hypot(dx, dz); dx /= l; dz /= l; const nx = dz, nz = -dx, hw = 3.2;
      if (i) L += Math.hypot(x - pts[i - 1][0], z - pts[i - 1][1]);
      for (const s of [-1, 1]) { const px = x + nx * hw * s, pz = z + nz * hw * s, k = (i * 2 + (s > 0 ? 1 : 0)); pos.set([px, H(px, pz) + 0.07, pz], k * 3); uv.set([s > 0 ? 1 : 0, L / 8], k * 2); }
      if (i < n - 1) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, c, b, b, c, d); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = M.asphalt.clone(); m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2;
    const r = mesh(geo, m, 0, 0, 0, null, false); scene.add(r);
    // milestones, kerb stones and roadside rocks along the road
    const rr = P.rng(71);
    for (let z = 30; z < 540; z += 9 + rr() * 6) for (const s of [-1, 1]) { if (rr() < 0.55) continue; const x = roadX(z) + s * (4.2 + rr() * 2); S(new THREE.DodecahedronGeometry(0.3 + rr() * 0.5, 0), rr() < .5 ? M.rock : M.rock2, x, H(x, z) + 0.1, z, { ry: rr() * 3, sy: 0.6, tag: 'road' }); }
    for (let z = 20; z < 540; z += 14) for (const s of [-1, 1]) { const x = roadX(z) + s * 3.6; Bb(0.25, 0.45, 0.25, (z / 14) % 2 ? M.white : M.redCloth, x, H(x, z) - 0.05, z, { tag: 'road' }); }
  }

  // ---------- trees ----------
  const tree = (x, z, s = 1, tag = 'trees', kind = 0, y = null) => {
    const gy = y ?? H(x, z) - 0.2, r = P.rng(Math.floor(x * 13 + z * 7) >>> 0);
    const th = (2.4 + r() * 1.4) * s;
    S(new THREE.CylinderGeometry(0.22 * s, 0.36 * s, th, 7), M.trunk, x, gy + th / 2, z, { tag, rz: (r() - 0.5) * 0.12 });
    const leaves = [M.leaf1, M.leaf2, M.leaf3, M.leafDry];
    const n = kind === 1 ? 6 : 4;
    for (let i = 0; i < n; i++) { const a = r() * 6.28, d = (kind === 1 ? 1.6 : 0.9) * s * r(), rs = (kind === 1 ? 1.5 : 1.25 + r() * 0.5) * s;
      S(new THREE.IcosahedronGeometry(rs, 1), leaves[(i + (r() * 3 | 0)) % 4], x + Math.cos(a) * d, gy + th + rs * 0.5 + r() * 0.8 * s, z + Math.sin(a) * d, { tag, sy: kind === 1 ? 0.62 : 0.8 }); }
    if (kind === 1) for (let i = 0; i < 5; i++) { const a = r() * 6.28, d = 1.2 * s + r() * 1.4 * s; S(new THREE.CylinderGeometry(0.05, 0.07, th + 0.6, 5), M.trunk, x + Math.cos(a) * d, gy + th / 2 + 0.3, z + Math.sin(a) * d, { tag }); }
  };
  W.tree = tree;
  // ---------- rocks, tufts ----------
  const scatter = (n, fx, tag = 'clutter', seed = 5) => { const r = P.rng(seed); for (let i = 0; i < n; i++) { const p = fx(r); if (!p) continue; const [x, z, k] = p; const y = H(x, z);
    if (k === 'tuft') { for (let j = 0; j < 3; j++) S(new THREE.ConeGeometry(0.09, 0.45 + r() * 0.3, 4), M.grassTuft, x + (r() - .5) * .3, y + 0.2, z + (r() - .5) * .3, { tag, rz: (r() - .5) * .5, rx: (r() - .5) * .5, cast: false }); }
    else if (k === 'bush') S(new THREE.IcosahedronGeometry(0.6 + r() * 0.6, 0), r() < .5 ? M.bush : M.leaf3, x, y + 0.3, z, { tag, sy: 0.7 });
    else S(new THREE.DodecahedronGeometry(0.15 + r() * 0.45, 0), r() < .5 ? M.rock : M.rock2, x, y + 0.05, z, { tag, ry: r() * 3, sy: 0.55 + r() * 0.3 }); } };

  // ---------- city reservation map ----------
  const RES = [];
  const reserve = (x0, z0, x1, z1) => RES.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
  const free = (x, z, r) => !RES.some(([a, b, c, d]) => x + r > a && x - r < c && z + r > b && z - r < d);
  reserve(-9, -62, 9, 40);          // market street + shops + gate zone
  reserve(-30, -52, -10, -26);      // Gopinath temple
  reserve(-48, -70, -26, -56);      // kund
  reserve(-6, -100, 6, -58);        // grand stairs
  reserve(-48, -104, -28, -62);     // boulder lane + magician hut
  reserve(-26, -140, 26, -96);      // palace
  reserve(30, -125, 60, -100);      // hermit
  reserve(16, -78, 34, -60);        // Someshwar temple
  reserve(-70, 4, 70, 12);          // south wall

  // ---------- houses ----------
  const houses = [];
  const house = (x, z, w, d, h, ry, o = {}) => {
    const r = P.rng(Math.floor(Math.abs(x * 31 + z * 17)) + 3);
    let lo = 1e9, hi = -1e9; for (const [a, b] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2], [0, 0]]) { const c = Math.cos(ry), s = Math.sin(ry); const hh = H(x + a * c + b * s, z - a * s + b * c); lo = Math.min(lo, hh); hi = Math.max(hi, hh); }
    const y0 = lo - 0.5, base = hi + 0.05, F = frame(x, y0, z, ry), tag = o.tag || 'houses', cl = cell(x, z), mat = o.mat || [M.sand, M.sand2, M.sandDark, M.grey][(r() * 4) | 0], t = 0.42;
    const top = base - y0 + h;
    // plinth
    Bb(w + 0.6, base - y0 + 0.3, d + 0.6, M.grey, 0, 0, 0, { F, tag });
    const yb = base - y0 + 0.3, hw = h - 0.3;
    // front wall with door, back + sides with window recesses
    const dx = (r() - 0.5) * (w - 2.4), dw = 1.1, dh = 2.1;
    Bb((dx - dw / 2) + w / 2, hw, t, mat, (-w / 2 + dx - dw / 2) / 2, yb, d / 2 - t / 2, { F, tag });
    Bb(w / 2 - (dx + dw / 2), hw, t, mat, (w / 2 + dx + dw / 2) / 2, yb, d / 2 - t / 2, { F, tag });
    Bb(dw, hw - dh, t, mat, dx, yb + dh, d / 2 - t / 2, { F, tag });
    Bb(dw + 0.5, 0.22, t + 0.12, M.red, dx, yb + dh, d / 2 - t / 2, { F, tag }); // lintel
    Bb(w, hw, t, mat, 0, yb, -d / 2 + t / 2, { F, tag });
    for (const s of [-1, 1]) Bb(t, hw, d - 2 * t, mat, s * (w / 2 - t / 2), yb, 0, { F, tag });
    // window recesses (dark) with stone frames
    for (const [wx, wz, rot] of [[-w * 0.28, -d / 2 - 0.01, 0], [w * 0.28, -d / 2 - 0.01, 0], [w / 2 + 0.01, 0, Math.PI / 2], [-w / 2 - 0.01, 0, Math.PI / 2]]) {
      if (r() < 0.25) continue; const yy = yb + 1.2;
      Bb(rot ? 0.06 : 0.7, 0.9, rot ? 0.7 : 0.06, M.dark, wx, yy, wz, { F, tag }); Bb(rot ? 0.12 : 0.95, 0.14, rot ? 0.95 : 0.12, M.red, wx, yy + 0.9, wz, { F, tag });
      if (wz < 0 && !rot) Bb(0.7, 0.9, 0.06, M.dark, wx, yy, d / 2 + 0.01, { F, tag });
    }
    // inner partition + rubble
    if (w > 5.5) Bb(t * 0.8, hw * 0.7, d * 0.5, mat, w * 0.1, yb, -d * 0.2, { F, tag });
    for (let i = 0; i < 3; i++) S(new THREE.DodecahedronGeometry(0.2 + r() * 0.3, 0), M.rock, (r() - 0.5) * (w - 1.5), yb + 0.1, (r() - 0.5) * (d - 1.5), { F, tag });
    // second storey on some
    let roofY = yb + hw;
    if (o.storey2 ?? r() < 0.35) { const w2 = w * 0.62, d2 = d * 0.7, h2 = 2.6; Bb(w2, h2, t, mat, -w * 0.12, roofY, -d / 2 + t / 2 + 0.3, { F, tag }); Bb(w2, h2, t, mat, -w * 0.12, roofY, -d / 2 + d2, { F, tag });
      for (const s of [-1, 1]) Bb(t, h2, d2 - t, mat, -w * 0.12 + s * (w2 / 2 - t / 2), roofY, -d / 2 + d2 / 2 + 0.3, { F, tag });
      Bb(0.6, 0.8, 0.06, M.dark, -w * 0.12, roofY + 1.1, -d / 2 + d2 + 0.22, { F, tag });
      Bb(w2 + 0.3, 0.25, d2 + 0.3, M.roofSlab, -w * 0.12, roofY + h2, -d / 2 + d2 / 2 + 0.3, { F, tag: 'roof:' + cl });
      Bb(w + 0.4, 0.3, d + 0.4, M.roofSlab, 0, roofY, 0, { F, tag: 'roof:' + cl });
    } else {
      Bb(w + 0.4, 0.3, d + 0.4, M.roofSlab, 0, roofY, 0, { F, tag: 'roof:' + cl });
      for (const s of [-1, 1]) Bb(w + 0.4, 0.45, 0.18, M.roofSlab, 0, roofY + 0.3, s * (d / 2 + 0.11), { F, tag: 'roof:' + cl });
    }
    // past-only colour: whitewash band and doorway curtain
    Bb(w + 0.02, 0.35, d + 0.02, [M.awnR, M.awnY, M.awnB, M.awnG][(r() * 4) | 0], 0, roofY - 0.5, 0, { F, tag: 'pastdeco' });
    houses.push({ x, z, w, d, ry, y: y0, floor: base + 0.3, top: y0 + top, door: [x + Math.cos(ry) * dx + Math.sin(ry) * d / 2, z - Math.sin(ry) * dx + Math.cos(ry) * d / 2] });
  };
  // flat city houses
  { const r = P.rng(901); let n = 0;
    for (let i = 0; i < 400 && n < 70; i++) {
      const x = (r() - 0.5) * 132, z = -96 + r() * 96 - (r() < 0.3 ? 0 : 0);
      if (z > 0 || (z < -60 && Math.abs(x - 8) > 58)) continue;
      const w = 4.2 + r() * 3.2, d = 4 + r() * 2.6; if (!free(x, z, Math.max(w, d) / 2 + 1.2)) continue;
      const ry = (Math.round(r() * 3) * Math.PI / 2) + (r() - 0.5) * 0.12;
      house(x, z, w, d, 3.2 + r() * 1.6, ry); reserve(x - w / 2 - 0.8, z - d / 2 - 0.8, x + w / 2 + 0.8, z + d / 2 + 0.8); n++;
    } }
  W.houses = houses;

  // ---------- market street (Johri bazaar) ----------
  const shops = [];
  for (const s of [-1, 1]) for (let i = 0; i < 13; i++) {
    const z = -6 - i * 3.8, x0 = s * 3.5, tag = 'market', cl = cell(s * 6, z);
    const F = frame(0, 0, 0, 0);
    Bb(4.2, 0.7, 3.7, M.grey, s * 5.6, 0, z, { tag });                                   // plinth
    Bb(0.4, 3.0, 3.7, M.sand, s * 7.5, 0.7, z, { tag });                                  // back wall
    Bb(4.0, 3.0, 0.35, i % 3 ? M.sand : M.sand2, s * 5.6, 0.7, z - 1.85, { tag });         // side wall
    for (const dz of [-1.7, 1.7]) { Bb(0.36, 2.6, 0.36, M.red, s * 3.85, 0.7, z + dz, { tag }); Bb(0.55, 0.2, 0.55, M.red, s * 3.85, 3.3, z + dz, { tag }); }
    if (i % 4 !== 2) Bb(0.5, 0.35, 3.8, M.red, s * 3.85, 3.4, z, { tag });               // lintel (some fell)
    Bb(1.2, 0.18, 1.0, M.grey, s * 3.0, 0, z, { tag });                                  // step
    Bb(4.4, 0.25, 3.9, M.roofSlab, s * 5.6, 3.75, z, { tag: 'roof:' + cl });             // roof slab (past)
    shops.push({ s, z, x: s * 5.6 });
    // past goods: spice cones, sacks, silver, awning
    const gTag = 'goods', r = P.rng(i * 7 + (s > 0 ? 100 : 0));
    const awn = [M.awnR, M.awnY, M.awnB, M.awnG][(i + (s > 0 ? 1 : 0)) % 4];
    S(new THREE.PlaneGeometry(3.6, 1.8), awn, s * 2.9, 3.3, z, { ry: s * Math.PI / 2, rx: 0, rz: 0, tag: gTag, sx: 1 });
    const kind = (i + (s > 0 ? 2 : 0)) % 4;
    for (let k = 0; k < 4; k++) { const px = s * (4.6 + (k % 2) * 1.0), pz = z - 1.0 + Math.floor(k / 2) * 1.6;
      if (kind === 0) S(new THREE.ConeGeometry(0.42, 0.55, 12), [M.spiceR, M.spiceY, M.spiceO, M.spiceG][k], px, 0.97, pz, { tag: gTag });
      else if (kind === 1) { S(new THREE.CylinderGeometry(0.32, 0.28, 0.45, 10), M.silver, px, 0.92, pz, { tag: gTag }); S(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 14), M.silver, px, 1.2, pz, { tag: gTag }); }
      else if (kind === 2) S(new THREE.CylinderGeometry(0.34, 0.4, 0.7, 8), M.sack, px, 1.05, pz, { tag: gTag });
      else S(new THREE.SphereGeometry(0.36, 10, 8), M.pot, px, 1.0, pz, { tag: gTag, sy: 0.85 }); }
  }
  W.shops = shops;
  // central drain + paving edge on the street
  for (let z = 0; z > -58; z -= 2) Bb(0.5, 0.06, 1.9, M.grey, 0, 0.0, z, { tag: 'market' });

  // ---------- temples ----------
  const shikhara = (x, y, z, s, tag) => {
    const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2((3.0 - 1.9 * Math.pow(t, 1.4)) * s, t * 9 * s)); }
    const g = new THREE.LatheGeometry(pts, 24); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.07 * Math.cos(a * 8) + 0.04 * Math.cos(a * 24); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
    g.computeVertexNormals(); S(g, M.sand2, x, y, z, { tag });
    for (let i = 1; i < 6; i++) S(new THREE.TorusGeometry((3.0 - 1.9 * Math.pow(i / 6, 1.4)) * s * 1.02, 0.12 * s, 6, 24), M.red, x, y + i * 1.5 * s, z, { tag, rx: Math.PI / 2 });
    const am = new THREE.SphereGeometry(1.3 * s, 20, 8); const ap = am.attributes.position; for (let i = 0; i < ap.count; i++) { const a = Math.atan2(ap.getZ(i), ap.getX(i)), k = 1 + 0.12 * Math.cos(a * 16); ap.setX(i, ap.getX(i) * k); ap.setZ(i, ap.getZ(i) * k); } am.computeVertexNormals();
    S(am, M.sand, x, y + 9.3 * s, z, { tag, sy: 0.42 });
    S(new THREE.SphereGeometry(0.45 * s, 12, 8), M.gold, x, y + 10.1 * s, z, { tag }); S(new THREE.ConeGeometry(0.18 * s, 1.0 * s, 8), M.gold, x, y + 10.8 * s, z, { tag });
  };
  const chhatri = (x, y, z, s, tag, mat = M.sand) => {
    Bb(2.4 * s, 0.3 * s, 2.4 * s, mat, x, y, z, { tag });
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) Bb(0.24 * s, 1.6 * s, 0.24 * s, mat, x + a * 0.95 * s, y + 0.3 * s, z + b * 0.95 * s, { tag });
    Bb(2.6 * s, 0.25 * s, 2.6 * s, mat, x, y + 1.9 * s, z, { tag });
    S(new THREE.SphereGeometry(1.15 * s, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.plasterW, x, y + 2.15 * s, z, { tag });
    S(new THREE.ConeGeometry(0.12 * s, 0.6 * s, 6), M.gold, x, y + 3.5 * s, z, { tag });
  };
  W.chhatri = chhatri;
  // inner gate (Tripolia) at the end of the market
  { const z = -56.5, tag = 'gate2';
    for (const s of [-1, 1]) { Bb(3.2, 7.2, 3.2, M.sand2, s * 5.2, -0.2, z, { tag }); for (let k = 0; k < 3; k++) Bb(0.8, 0.8, 0.5, M.sand, s * 5.2 - 1.0 + k * 1.0, 7.0, z + 1.4, { tag }); }
    Bb(13.6, 2.2, 3.2, M.sand, 0, 5.4, z, { tag }); S(new THREE.TorusGeometry(3.4, 0.32, 6, 20, Math.PI), M.red, 0, 5.3, z + 1.65, { tag }); chhatri(0, 7.6, z, 1.0, tag);
    for (let k = 0; k < 11; k++) Bb(0.8, 0.8, 0.5, M.sand, -5.0 + k * 1.0, 7.6, z + 1.4, { tag }); }
  const temple = (x, z, ry, s, tag) => {
    const y = H(x, z), F = frame(x, y, z, ry);
    Bb(11 * s, 2.2 * s, 13 * s, M.grey, 0, -0.4, 0, { F, tag });
    for (let i = 0; i < 6; i++) Bb(4 * s, 0.32 * s, 0.6 * s, M.grey, 0, -0.4 + i * 0.32 * s, 6.5 * s + 2.8 * s - i * 0.5 * s, { F, tag });
    // mandapa (pillared porch)
    for (const [a, b] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) Bb(0.45 * s, 3 * s, 0.45 * s, M.sand2, a * 2.4 * s, 1.8 * s, 2.0 * s + b * 3 * s, { F, tag });
    Bb(6 * s, 0.4 * s, 4.4 * s, M.sand, 0, 4.8 * s, 3.5 * s, { F, tag });
    for (const a of [-1, 0, 1]) { const g = new THREE.SphereGeometry(0.6 * s, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2); S(g, M.sand2, a * 1.9 * s, 5.2 * s, 3.5 * s, { F, tag }); }
    // sanctum
    Bb(6 * s, 4.5 * s, 6 * s, M.sand, 0, 1.8 * s, -2.5 * s, { F, tag });
    Bb(1.4 * s, 2.4 * s, 0.1, M.dark, 0, 1.8 * s, 0.52 * s, { F, tag });
    for (const a of [-1, 1]) Bb(0.5 * s, 3.4 * s, 0.4 * s, M.red, a * 3.1 * s, 2.2 * s, 0.6 * s, { F, tag });
    const c = new THREE.Vector3(0, 6.3 * s, -2.5 * s).applyMatrix4(F); shikhara(c.x, c.y, c.z, s * 0.95, tag);
    return { top: c.clone().add(new THREE.Vector3(0, 11 * s, 0)), front: new THREE.Vector3(0, 1.8 * s, 6 * s).applyMatrix4(F) };
  };
  W.temple1 = temple(-20, -40, 0.06, 1.0, 'temple');
  W.temple2 = temple(25, -69, -0.25, 0.8, 'temple');
  // Hanuman shrine by the gate
  chhatri(-13, H(-13, -4), -4, 1.0, 'temple', M.plasterW); Bb(1.0, 0.8, 0.6, M.saffron, -13, H(-13, -4) + 0.3, -4, { tag: 'temple' });

  // ---------- kund (stepped tank) with water ----------
  { const x = -37, z = -63, y = H(x, z);
    for (let i = 0; i < 5; i++) { const w = 10 - i * 1.4; for (const s of [-1, 1]) { Bb(w, 0.35, 0.7, M.grey, x, y - 0.1 + i * 0.0 + (4 - i) * 0.0, z + s * (w / 2 - 0.35), { tag: 'temple' }); Bb(0.7, 0.35, w, M.grey, x + s * (w / 2 - 0.35), y - 0.1, z, { tag: 'temple' }); } }
    for (const s of [-1, 1]) { Bb(11, 1.2, 0.6, M.sand, x, y - 0.2, z + s * 5.5, { tag: 'temple' }); Bb(0.6, 1.2, 11, M.sand, x + s * 5.5, y - 0.2, z, { tag: 'temple' }); }
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) chhatri(x + a * 5.5, y + 1.0, z + b * 5.5, 0.55, 'temple');
    W.kund = { x, y: y + 0.55, z };
  }

  // ---------- grand stairs to the palace ----------
  for (let i = 0; i < 40; i++) { const z = -60 - i * 0.95, y = H(0, z); Bb(9, Math.max(0.4, y + 0.4 - (i ? H(0, z + 0.95) : 0)) + 0.2, 1.0, M.grey, 0, Math.min(y, i ? H(0, z + 0.95) : 0) - 0.2, z, { tag: 'stairs' }); }
  for (const s of [-1, 1]) for (let i = 0; i < 13; i++) { const z = -62 - i * 3, y = H(s * 4.9, z); Bb(0.6, 1.0, 3.0, M.sand, s * 4.9, y - 0.1, z, { tag: 'stairs' }); }
  

  // ---------- palace ----------
  const PAL = { x: 0, y: 20, z: -118 };
  W.PAL = PAL;
  const floorBlock = (i, tag) => {
    const w = 30 - i * 2.6, d = 20 - i * 1.6, h = 4.4, y = PAL.y + i * h, z = PAL.z;
    Bb(w, h, d, i % 2 ? M.sand2 : M.sand, PAL.x, y, z, { tag });
    Bb(w + 0.6, 0.35, d + 0.6, M.red, PAL.x, y + h - 0.35, z, { tag });
    // arched window rows (dark recesses + red frames)
    const n = Math.floor(w / 2.4);
    for (let k = 0; k < n; k++) { const x = PAL.x - w / 2 + 1.2 + k * (w - 2.4) / (n - 1);
      Bb(1.0, 1.8, 0.08, M.dark, x, y + 1.0, z + d / 2 + 0.02, { tag }); S(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 10, 1, false, 0, Math.PI), M.dark, x, y + 2.8, z + d / 2 + 0.02, { tag, rx: Math.PI / 2, rz: Math.PI / 2, ry: 0 });
      Bb(1.3, 0.16, 0.2, M.red, x, y + 0.92, z + d / 2 + 0.05, { tag });
      if (k % 2 === 0 && k > 0 && k < n - 1) Bb(0.08, 1.8, 1.0, M.dark, PAL.x + (k < n / 2 ? -1 : 1) * (w / 2 + 0.02), y + 1.0, z - d / 2 + 2 + k * 0.6, { tag });
    }
    // jharokha balconies on the front
    for (const bx of [-w / 4, w / 4]) { Bb(2.4, 0.3, 1.2, M.red, PAL.x + bx, y + 0.8, z + d / 2 + 0.6, { tag }); for (const s of [-1, 1]) Bb(0.18, 1.6, 0.18, M.sand2, PAL.x + bx + s * 1.05, y + 1.1, z + d / 2 + 1.1, { tag });
      Bb(2.6, 0.2, 1.4, M.red, PAL.x + bx, y + 2.7, z + d / 2 + 0.6, { tag }); S(new THREE.SphereGeometry(0.9, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), M.plasterW, PAL.x + bx, y + 2.9, z + d / 2 + 0.6, { tag, sx: 1.2, sz: 0.7 }); }
    // crenellated parapet
    for (let k = 0; k < Math.floor(w / 1.2); k++) Bb(0.5, 0.6, 0.4, M.sand, PAL.x - w / 2 + 0.6 + k * 1.2, y + h, z + d / 2 - 0.2, { tag });
    return { w, d, h, y, top: y + h };
  };
  W.palaceFloors = [];
  for (let i = 0; i < 3; i++) W.palaceFloors.push(floorBlock(i, 'palace'));
  for (let i = 3; i < 7; i++) W.palaceFloors.push(floorBlock(i, 'palx' + i));
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const f = W.palaceFloors[2]; chhatri(PAL.x + a * (f.w / 2 - 1.4), f.top, PAL.z + b * (f.d / 2 - 1.4), 1.0, 'palace'); }
  // palace terrace + main door + balcony for the princess (on floor 1, front centre)
  Bb(40, 1.0, 8, M.grey, PAL.x, PAL.y - 0.6, PAL.z + 13, { tag: 'palace' });
  Bb(3.2, 4.0, 0.1, M.door, PAL.x, PAL.y, PAL.z + 10.06, { tag: 'palace' }); S(new THREE.CylinderGeometry(1.6, 1.6, 0.1, 14, 1, false, 0, Math.PI), M.door, PAL.x, PAL.y + 4.0, PAL.z + 10.06, { tag: 'palace', rx: Math.PI / 2, rz: Math.PI / 2 });
  W.balcony = { x: PAL.x, y: PAL.y + 4.4 + 0.3, z: PAL.z + 20 / 2 - 0.8 + 2.0 };
  Bb(5.0, 0.35, 2.6, M.red, W.balcony.x, W.balcony.y - 0.35, W.balcony.z - 0.4, { tag: 'palace' });
  for (let k = 0; k < 9; k++) Bb(0.14, 0.9, 0.14, M.sand2, W.balcony.x - 2.3 + k * 0.575, W.balcony.y, W.balcony.z + 0.8, { tag: 'palace' });
  Bb(5.0, 0.16, 0.24, M.red, W.balcony.x, W.balcony.y + 0.9, W.balcony.z + 0.8, { tag: 'palace' });
  // plateau clutter + boulder perch
  W.boulderStart = { x: -36, z: -99.5 };

  // ---------- fort walls & gate ----------
  const wall = (pts, tag = 'walls', hgt = 5.5) => {
    for (let i = 0; i < pts.length - 1; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1]; const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 4);
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, ry = Math.atan2(x1 - x0, z1 - z0) + Math.PI / 2, y = H(x, z);
        Bb(L / n + 0.15, hgt + 1.5, 1.8, M.sandDark, x, y - 1.5, z, { ry, tag });
        for (let m = 0; m < 2; m++) { const tt = (k + 0.25 + m * 0.5) / n, mx = x0 + (x1 - x0) * tt, mz = z0 + (z1 - z0) * tt; Bb(1.0, 0.9, 0.5, M.sand, mx, y + hgt, mz, { ry, tag }); } }
      const [bx, bz] = pts[i + 1]; if (i < pts.length - 2) { const by = H(bx, bz); S(new THREE.CylinderGeometry(2.6, 3.0, hgt + 3.5, 12), M.sandDark, bx, by + (hgt + 3.5) / 2 - 1.5, bz, { tag }); S(new THREE.CylinderGeometry(2.9, 2.9, 0.6, 12), M.sand, bx, by + hgt + 2.2, bz, { tag }); } }
  };
  wall([[-11.5, 6], [-40, 6], [-72, 4], [-76, -40], [-72, -90], [-64, -150], [-90, -190], [-130, -150], [-150, -60], [-140, 40]]);
  wall([[11.5, 6], [40, 6], [74, 4], [78, -40], [80, -90], [72, -150], [100, -190], [140, -150], [156, -60], [150, 40]]);
  wall([[-64, -150], [-20, -168], [30, -170], [72, -150]]);
  // gate
  { const z = 6, tag = 'gate';
    for (const s of [-1, 1]) { Bb(6, 11, 7, M.sandDark, s * 7.4, -1, z, { tag }); for (let k = 0; k < 5; k++) Bb(1.0, 1.0, 0.6, M.sand, s * 7.4 - 2.4 + k * 1.2, 10, z + 3.3, { tag });
      for (const yy of [4, 7.4]) Bb(0.3, 1.2, 0.1, M.dark, s * 7.4, yy, z + 3.52, { tag });
      chhatri(s * 7.4, 10, z, 1.3, tag); }
    for (const s of [-1, 1]) Bb(2.0, 8.4, 7, M.sandDark, s * 3.45, -1, z, { tag });
    Bb(9, 3.2, 7, M.sand, 0, 7.4, z, { tag }); for (let k = 0; k < 7; k++) Bb(0.9, 0.9, 0.6, M.sand, -3.6 + k * 1.2, 10.6, z + 3.3, { tag });
    S(new THREE.TorusGeometry(2.4, 0.38, 6, 20, Math.PI), M.red, 0, 7.4 - 0.1, z + 3.55, { tag }); Bb(5.4, 0.4, 0.2, M.red, 0, 7.1, z + 3.6, { tag });
    // plaque over the arch
    W.gateTop = new THREE.Vector3(0, 8.8, z + 3.6);
    // iron doors (live, hinged)
    const doorLeaf = (s) => { const g = new THREE.Group(); g.position.set(s * 2.4, 0, z + 1.2); scene.add(g);
      const L = new THREE.Group(); L.position.x = -s * 1.2; g.add(L);
      mesh(box(2.4, 0.18, 0.16), M.iron, 0, 0.3, 0, L); mesh(box(2.4, 0.18, 0.16), M.iron, 0, 6.8, 0, L); mesh(box(2.4, 0.18, 0.16), M.iron, 0, 3.6, 0, L);
      for (let k = 0; k < 7; k++) mesh(box(0.11, 6.6, 0.11), M.iron, -1.1 + k * 0.366, 3.55, 0, L);
      for (const yy of [1.9, 5.2]) mesh(box(2.4, 0.08, 0.08), M.iron, 0, yy, 0, L);
      for (let k = 0; k < 6; k++) mesh(new THREE.ConeGeometry(0.09, 0.35, 6), M.iron, -1.0 + k * 0.4, 7.05, 0, L);
      mesh(new THREE.TorusGeometry(0.18, 0.04, 6, 12), M.gold, -s * 1.0, 3.6, 0.12, L);
      return g; };
    W.doorL = doorLeaf(-1); W.doorR = doorLeaf(1);
    // padlock (live)
    const lock = new THREE.Group(); scene.add(lock); lock.position.set(0, 3.6, z + 1.35);
    mesh(box(0.42, 0.36, 0.16), M.gold, 0, 0, 0, lock); const sh = mesh(new THREE.TorusGeometry(0.14, 0.04, 6, 14, Math.PI), M.silver, 0, 0.18, 0, lock); W.lockShackle = sh; mesh(box(0.05, 0.12, 0.02), M.dark, 0, -0.04, 0.09, lock);
    W.lock = lock;
  }

  // ---------- parking area outside the gate ----------
  const sign = (w, h, draw, x, y, z, ry, o = {}) => {
    const [c, g] = cv(Math.round(w * 200), Math.round(h * 200)); draw(g, c.width, c.height);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const face = new THREE.MeshToonMaterial({ gradientMap: grad, map: t });
    const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = ry; scene.add(grp);
    const side = o.frame || M.iron;
    const bm = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), [side, side, side, side, face, side]); bm.position.y = (o.post ?? 1.2) + h / 2; bm.castShadow = true; bm.receiveShadow = true; grp.add(bm);
    if (o.post !== 0) for (const s of [-1, 1]) mesh(box(0.1, (o.post ?? 1.2) + h, 0.1), side, s * (w / 2 - 0.25), ((o.post ?? 1.2) + h) / 2, -0.06, grp);
    grp.userData.board = bm; grp.userData.tex = t; grp.userData.canvas = c; return grp;
  };
  W.sign = sign;
  W.asi = sign(4.2, 2.7, (g, w, h) => {
    g.fillStyle = '#2a5fa8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f4f1e8'; g.lineWidth = 14; g.strokeRect(18, 18, w - 36, h - 36);
    g.fillStyle = '#f4f1e8'; g.beginPath(); g.arc(110, 110, 52, 0, 7); g.fill(); g.fillStyle = '#2a5fa8'; g.beginPath(); g.arc(110, 110, 34, 0, 7); g.fill(); g.fillStyle = '#e5b94a'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; g.fillRect(110 + Math.cos(a) * 22 - 3, 110 + Math.sin(a) * 22 - 3, 6, 6); }
    fitText(g, 'ARCHAEOLOGICAL SURVEY OF INDIA', w / 2 + 50, 110, w - 260, 64);
    g.fillStyle = '#e5b94a'; g.fillRect(60, 178, w - 120, 6);
    fitText(g, 'BHANGARH FORT', w / 2, 240, w - 160, 58, 'Lilita One', '#ffe27a');
    fitText(g, 'ENTRY BEFORE SUNRISE', w / 2, 330, w - 120, 68);
    fitText(g, 'AND AFTER SUNSET IS', w / 2, 400, w - 120, 68);
    g.fillStyle = '#d23b3b'; g.fillRect(70, 440, w - 140, 76); fitText(g, 'STRICTLY PROHIBITED', w / 2, 480, w - 180, 68);
    fitText(g, 'Action will be taken against violators', w / 2, 528 - 0, w - 160, 30, 'DejaVu Sans', '#cfe0ff');
    weather(g, w, h, 3, 0.18);
  }, 7.2, 0, 15, -0.35, { post: 1.0 });
  W.asi.position.y = H(7.2, 15);
  W.popSign = sign(1.5, 0.75, (g, w, h) => { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7a2f3a'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16);
    fitText(g, 'BHANGARH', w / 2, 46, w - 40, 40, 'Lilita One', '#7a2f3a'); fitText(g, 'POPULATION: 0', w / 2, 104, w - 40, 46, 'Lilita One', '#2e211d'); weather(g, w, h, 9, 0.3); }, -5.2, 0, -1.2, 0.5, { post: 0.9, frame: M.wood });
  W.ticket = new THREE.Group(); scene.add(W.ticket); W.ticket.position.set(-8.5, H(-8.5, 16), 16); W.ticket.rotation.y = 0.4;
  { const g = W.ticket; mesh(box(2.6, 2.6, 2.2), M.plaster, 0, 1.3, 0, g); mesh(box(3.0, 0.2, 2.6), M.redCloth, 0, 2.7, 0, g); mesh(box(1.2, 0.9, 0.06), M.dark, 0, 1.45, 1.11, g); mesh(box(1.4, 0.1, 0.4), M.wood, 0, 0.95, 1.25, g);
    const s = sign(1.6, 0.42, (gg, w, h) => { gg.fillStyle = '#f2c12e'; gg.fillRect(0, 0, w, h); fitText(gg, 'TICKETS  Rs 50', w / 2, h / 2, w - 30, 54, 'Lilita One', '#2e211d'); }, 0, 2.15, 1.16, 0, { post: 0 }); scene.remove(s); g.add(s); s.position.set(0, 2.05, 1.16); }
  // chai stall
  W.chai = new THREE.Group(); scene.add(W.chai); W.chai.position.set(-15, H(-15, 26), 26); W.chai.rotation.y = 0.7;
  { const g = W.chai; mesh(box(2.4, 1.0, 1.2), M.wood, 0, 0.5, 0, g); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mesh(box(0.08, 2.4, 0.08), M.wood, a * 1.15, 1.2, b * 0.6, g); mesh(box(2.8, 0.06, 1.8), M.awnB, 0, 2.4, 0, g);
    mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.32, 10), M.silver, -0.6, 1.16, 0, g); mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 6), M.silver, -0.38, 1.24, 0, g).rotation.z = -0.9;
    for (let i = 0; i < 5; i++) mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.09, 8), M.pot, 0.2 + i * 0.16, 1.05, 0.2, g); }
  W.chaiSteam = new THREE.Vector3().copy(W.chai.position).add(new THREE.Vector3(-0.45, 1.4, -0.4));
  // banyan by the parking, more trees around
  tree(16, 30, 1.6, 'trees', 1); tree(-24, 34, 1.2); tree(26, 18, 1.0); tree(-30, 18, 1.1);
  W.banyanGate = new THREE.Vector3(16, H(16, 30), 30);

  { const z = 300, x = roadX(z) + 4.6; W.milestone = sign(0.62, 0.62, (g, w, h) => { g.fillStyle = '#f6f3ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2c12e'; g.fillRect(0, 0, w, 34);
      fitText(g, 'BHANGARH', w / 2, 62, w - 14, 26, 'Lilita One', '#2e211d'); fitText(g, '3 km', w / 2, 100, w - 20, 34, 'Lilita One', '#c0392b'); }, x, H(x, z), z, -0.3, { post: 0.25, frame: M.white });
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.1, 16, 1, false, 0, Math.PI), M.yellowM); cap.rotation.x = Math.PI / 2; cap.rotation.z = Math.PI / 2; cap.position.set(0, 0.25 + 0.62, 0); W.milestone.add(cap); }
  // ---------- hermit: hut (past) and tomb (present) ----------
  const HX = 44, HZ = -112, HY = H(HX, HZ); W.HERMIT = { x: HX, y: HY, z: HZ };
  W.hut = new THREE.Group(); scene.add(W.hut); W.hut.position.set(HX, HY, HZ);
  { const g = W.hut; const wl = mesh(new THREE.CylinderGeometry(1.8, 1.9, 2.0, 16, 1, true), M.mud, 0, 1.0, 0, g); wl.material = M.mud.clone(); wl.material.side = THREE.DoubleSide;
    mesh(new THREE.ConeGeometry(2.4, 1.9, 16), M.thatch, 0, 2.9, 0, g); mesh(box(0.9, 1.5, 0.12), M.dark, 0, 0.75, 1.82, g);
    mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.3, 6), M.saffron, 0, 3.95, 0, g); }
  W.tomb = new THREE.Group(); scene.add(W.tomb); W.tomb.position.set(HX, HY, HZ);
  { const g = W.tomb; mesh(box(3.4, 0.6, 3.4), M.grey, 0, 0.3, 0, g); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mesh(box(0.22, 1.6, 0.22), M.plasterW, a * 1.2, 1.4, b * 1.2, g);
    mesh(box(3.0, 0.22, 3.0), M.plasterW, 0, 2.3, 0, g); mesh(new THREE.SphereGeometry(1.3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.plasterW, 0, 2.4, 0, g); mesh(new THREE.ConeGeometry(0.12, 0.6, 6), M.gold, 0, 3.9, 0, g);
    mesh(box(1.0, 0.5, 1.6), M.saffron, 0, 0.85, 0, g);
    for (let i = 0; i < 14; i++) { const a = Math.PI * (0.1 + 0.8 * i / 13); mesh(new THREE.SphereGeometry(0.07, 6, 5), M.marigold, Math.cos(a) * 0.55, 1.12 - Math.sin(a) * 0.08, 0.81 + Math.sin(a) * 0.05, g, false); }
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.4, 5), M.wood, 1.5, 2.2, 1.5, g); W.flagTomb = mesh(new THREE.PlaneGeometry(0.9, 0.55, 6, 3), M.saffron.clone(), 1.95, 4.1, 1.5, g); W.flagTomb.material.side = THREE.DoubleSide; W.flagTomb.userData.base = W.flagTomb.geometry.attributes.position.array.slice();
    mesh(new THREE.CylinderGeometry(0.1, 0.07, 0.07, 10), M.pot, 0.3, 1.14, 0.75, g); }
  W.lampFlame = new THREE.Vector3(HX + 0.3, HY + 1.28, HZ + 0.75);
  // hermit's seat rock + banyan
  { const st = new THREE.Group(); scene.add(st); st.position.set(HX - 2.4, HY + 0.05, HZ + 3.0); mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.08, 10), M.gold, 0, 0.04, 0, st); mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.45, 4), M.trunk, 0, 0.3, 0, st); W.incense = st; W.incenseTip = new THREE.Vector3(HX - 2.4, HY + 0.58, HZ + 3.0); }
  W.seatRock = mesh(new THREE.DodecahedronGeometry(0.9, 1), M.rock, HX - 3.2, HY + 0.1, HZ + 2.2, null); W.seatRock.scale.set(1.3, 0.5, 1.1); scene.add(W.seatRock);
  tree(HX + 5, HZ - 4, 1.5, 'trees', 1); tree(HX - 7, HZ - 7, 1.1);
  W.hermitSign = sign(1.7, 0.8, (g, w, h) => { g.fillStyle = '#c99a68'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5a3a24'; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
    fitText(g, 'GURU BALU NATH', w / 2, 46, w - 40, 44, 'Lilita One', '#5a2a14'); fitText(g, 'MEDITATING - DO NOT DISTURB', w / 2, 110, w - 40, 30, 'Lilita One', '#2e211d'); }, HX - 5.6, HY, HZ + 3.4, 0.5, { post: 0.7, frame: M.wood });

  // ---------- magician's hut (past) at the foot of the hill, west ----------
  const MX = -38, MZ = -73, MY = H(MX, MZ); W.MAG = { x: MX, y: MY, z: MZ };
  const lowH = (x, z, r) => { let m = H(x, z); for (let i = 0; i < 8; i++) m = Math.min(m, H(x + Math.cos(i * 0.785) * r, z + Math.sin(i * 0.785) * r)); return m; };
  W.magHut = new THREE.Group(); scene.add(W.magHut); W.magHut.position.set(MX - 3, lowH(MX - 3, MZ - 2.5, 2.4) - 0.05, MZ - 2.5);
  { const g = W.magHut; mesh(new THREE.ConeGeometry(2.6, 3.8, 7), M.purple, 0, 1.9, 0, g); mesh(box(1.0, 1.6, 0.1), M.dark, 0, 0.8, 2.0, g).rotation.x = -0.35;
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 5), M.wood, 0, 4.4, 0, g); const fl = mesh(new THREE.PlaneGeometry(0.6, 0.35), M.goo, 0.32, 5.0, 0, g); fl.material = M.goo.clone(); fl.material.side = THREE.DoubleSide;
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; mesh(new THREE.DodecahedronGeometry(0.28, 0), M.rock2, Math.cos(a) * 3, 0.1, Math.sin(a) * 3, g); } }
  W.cauldron = new THREE.Group(); scene.add(W.cauldron); W.cauldron.position.set(MX + 1.6, lowH(MX + 1.6, MZ - 0.6, 0.6), MZ - 0.6);
  { const g = W.cauldron; mesh(new THREE.SphereGeometry(0.62, 14, 10, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65), M.cauldron, 0, 0.6, 0, g).material = M.cauldron.clone(); g.children[0].material.side = THREE.DoubleSide;
    mesh(new THREE.CircleGeometry(0.5, 16), M.goo, 0, 0.88, 0, g).rotation.x = -Math.PI / 2; for (let i = 0; i < 3; i++) mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 5), M.iron, Math.cos(i * 2.1) * 0.5, 0.2, Math.sin(i * 2.1) * 0.5, g); }
  W.magSign = sign(1.8, 0.8, (g, w, h) => { g.fillStyle = '#2e1d40'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7ee08a'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
    fitText(g, "SINGHIA'S MAGIC", w / 2, 44, w - 40, 46, 'Lilita One', '#7ee08a'); fitText(g, 'LOVE SPELLS - NO REFUNDS', w / 2, 108, w - 40, 34, 'Lilita One', '#f4f1e8'); }, MX + 3.2, H(MX + 3.2, MZ + 1.6) - 0.1, MZ + 1.6, -0.5, { post: 0.8, frame: M.wood });

  // ---------- boulder (live) ----------
  W.boulder = mesh(new THREE.DodecahedronGeometry(1.5, 1), M.rock2, 0, 0, 0, null); { const p = W.boulder.geometry.attributes.position; const r = P.rng(5); for (let i = 0; i < p.count; i++) { const k = 0.9 + r() * 0.2; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } W.boulder.geometry.computeVertexNormals(); }
  scene.add(W.boulder);

  // ---------- trees & clutter around the city ----------
  { const r = P.rng(55); let n = 0;
    for (let i = 0; i < 600 && n < 95; i++) { const x = (r() - 0.5) * 300, z = -180 + r() * 260; if (!free(x, z, 3)) continue; if (Math.abs(x - roadX(z)) < 9 && z > 10) continue; if (z > -140 && z < 12 && Math.abs(x) < 70 && r() < 0.5) continue;
      tree(x, z, 0.8 + r() * 0.7, 'trees', r() < 0.2 ? 1 : 0); reserve(x - 2, z - 2, x + 2, z + 2); n++; }
    // trees along the road
    for (let z = 50; z < 520; z += 11) for (const s of [-1, 1]) { if (r() < 0.45) continue; const x = roadX(z) + s * (8 + r() * 14); tree(x, z, 0.8 + r() * 0.6, 'roadtrees', r() < 0.15 ? 1 : 0); }
    scatter(900, (rr) => { const x = (rr() - 0.5) * 160, z = -150 + rr() * 200; if (!free(x, z, 0.5) && rr() < 0.85) return null; return [x, z, rr() < 0.55 ? 'tuft' : rr() < 0.5 ? 'rock' : 'bush']; }, 'clutter', 7);
    scatter(500, (rr) => { const z = 40 + rr() * 480, x = roadX(z) + (rr() < 0.5 ? -1 : 1) * (5 + rr() * 30); return [x, z, rr() < 0.5 ? 'tuft' : rr() < 0.6 ? 'rock' : 'bush']; }, 'roadclutter', 8);
    // rubble along the market (present)
    scatter(120, (rr) => { const z = -2 - rr() * 56, x = (rr() < 0.5 ? -1 : 1) * (4.6 + rr() * 2.6); return [x, z, 'rock']; }, 'rubble', 9);
  }
  // distant hills/mountains ring
  { const r = P.rng(44); const mm = [toon({ color: '#8fa36a' }), toon({ color: '#9aab78' }), toon({ color: '#a7a88a' })];
    for (let i = 0; i < 22; i++) { const a = r() * Math.PI * 2; let d = 520 + r() * 260; const hh = 70 + r() * 90, rr = 120 + r() * 90; if (Math.sin(a) > 0 && Math.abs(Math.cos(a) * d) < 320) d += 330; // keep the approach road clear
      S(new THREE.ConeGeometry(rr, hh, 8), mm[i % 3], Math.cos(a) * d, hh / 2 - 12, Math.sin(a) * d - 60, { tag: 'far', ry: r() * 3, cast: false }); } }

  mergeAll();
  // the flat-roof slabs fall per cell: give each roof group its own pivot already (group.userData.pivot)
  W.roofGroups = Object.keys(W.groups).filter((k) => k.startsWith('roof:')).map((k) => W.groups[k]);
  W.roofGroups.forEach((g, i) => { g.userData.ord = ((i * 7) % W.roofGroups.length) / W.roofGroups.length; g.userData.base = g.position.clone(); });
  return W;
}
