// Shared 3D helpers for the Paris Syndrome sets: toon materials, merge-batching, painted textures, signs.
import * as THREE from './lib/three.module.js';

export const grad = (() => { const d = new Uint8Array([96, 96, 96, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const matCache = new Map();
export const toon = (color, o = {}) => { const k = color + JSON.stringify(Object.keys(o)); if (!o.map && matCache.has(k)) return matCache.get(k); const m = new THREE.MeshToonMaterial({ gradientMap: grad, color, ...o }); if (!o.map) matCache.set(k, m); return m; };
export const glow = (color) => new THREE.MeshBasicMaterial({ color });
export const rng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
export const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const tex = (c, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const texM = (c, color = '#ffffff') => toon(color, { map: tex(c) });
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;

// ---------- merge batching: one mesh per material ----------
const up = new THREE.Vector3(0, 1, 0);
export class Batch {
  constructor(parent, { cast = true, recv = true } = {}) { this.parent = parent; this.list = new Map(); this.cast = cast; this.recv = recv; }
  add(mat, geo, x = 0, y = 0, z = 0, rx_ = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx_, ry, rz)), new THREE.Vector3(sx, sy, sz));
    if (!this.list.has(mat)) this.list.set(mat, []); this.list.get(mat).push([geo, m]); return this;
  }
  addM(mat, geo, m) { if (!this.list.has(mat)) this.list.set(mat, []); this.list.get(mat).push([geo, m]); return this; }
  box(mat, w, h, d, x, y, z, ry = 0, t = 0) { return this.add(mat, t ? tbox(w, h, d, t) : new THREE.BoxGeometry(w, h, d), x, y, z, 0, ry); }
  cyl(mat, r0, r1, h, x, y, z, seg = 10, rx_ = 0, ry = 0, rz = 0) { return this.add(mat, new THREE.CylinderGeometry(r0, r1, h, seg), x, y, z, rx_, ry, rz); }
  sph(mat, r, x, y, z, sx = 1, sy = 1, sz = 1, seg = 12) { return this.add(mat, new THREE.SphereGeometry(r, seg, Math.max(6, seg * 0.7 | 0)), x, y, z, 0, 0, 0, sx, sy, sz); }
  beam(mat, a, b, w, d = w) { // box from point a to point b
    const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), dir = Bv.clone().sub(A), L = dir.length();
    const m = new THREE.Matrix4().compose(A.clone().add(Bv).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(up, dir.normalize()), new THREE.Vector3(1, 1, 1));
    return this.addM(mat, new THREE.BoxGeometry(w, L, d), m);
  }
  done() {
    const out = [];
    for (const [mat, items] of this.list) {
      const geo = merge(items); const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = this.cast; mesh.receiveShadow = this.recv; this.parent.add(mesh); out.push(mesh);
    }
    this.list.clear(); return out;
  }
}
export const merge = (items) => {
  let n = 0; const parts = items.map(([g, m]) => { let x = g.index ? g.toNonIndexed() : g.clone(); x.applyMatrix4(m); n += x.attributes.position.count; return x; });
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); let o = 0;
  for (const x of parts) { const c = x.attributes.position.count; P.set(x.attributes.position.array, o * 3); if (x.attributes.normal) N.set(x.attributes.normal.array, o * 3); if (x.attributes.uv) U.set(x.attributes.uv.array, o * 2); o += c; x.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  g.computeBoundingSphere(); return g;
};
export const tbox = (w, h, d, t = 2) => { // box with world-scaled UVs (1 tile per t metres)
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); } return g;
};
export const mesh = (parent, geo, mat, x = 0, y = 0, z = 0, o = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = o.cast ?? true; m.receiveShadow = true; if (o.ry) m.rotation.y = o.ry; if (o.rx) m.rotation.x = o.rx; parent.add(m); return m; };
export const plane = (parent, w, h, mat, x, y, z, ry = 0, rx_ = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx_, ry, 0, 'YXZ'); m.receiveShadow = true; m.castShadow = false; parent.add(m); return m; };

// ---------- painted textures ----------
export function ashlar(seed = 1, base = [40, 38, 86]) { // Haussmann limestone
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = hsl(base[0], base[1], base[2]); g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) { g.fillStyle = hsl(base[0] + r() * 8 - 4, base[1] - 10, base[2] - 4 - r() * 8, .35); g.beginPath(); g.ellipse(r() * 512, r() * 512, 6 + r() * 26, 3 + r() * 12, r() * 3, 0, 7); g.fill(); }
  for (let y = 0; y < 512; y += 64) { g.fillStyle = hsl(base[0], base[1] - 8, base[2] - 22, .8); g.fillRect(0, y, 512, 4); g.fillStyle = hsl(base[0], base[1], base[2] + 6, .8); g.fillRect(0, y + 4, 512, 3);
    for (let x = ((y / 64) % 2) * 64; x < 512; x += 128) { g.fillStyle = hsl(base[0], base[1] - 8, base[2] - 16, .6); g.fillRect(x, y, 3, 64); } }
  for (let i = 0; i < 40; i++) { g.strokeStyle = hsl(base[0], 15, base[2] - 30, .25); g.lineWidth = 1; g.beginPath(); const x = r() * 512, y = r() * 512; g.moveTo(x, y); g.lineTo(x + r() * 30 - 15, y + r() * 40); g.stroke(); }
  return c;
}
export function cobble(seed = 2) {
  const [c, g] = cv(512, 512), r = rng(seed); g.fillStyle = '#5d5a62'; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 16; row++) for (let col = 0; col < 16; col++) {
    const x = col * 32 + (row % 2) * 16, y = row * 32, L = 52 + r() * 18, H = 220 + r() * 40;
    g.fillStyle = hsl(H, 10, L); g.beginPath(); g.roundRect(x + 2, y + 2, 28, 28, 7); g.fill();
    g.fillStyle = hsl(H, 10, L + 12, .7); g.beginPath(); g.roundRect(x + 5, y + 4, 18, 7, 3); g.fill();
    g.fillStyle = hsl(H, 12, L - 14, .6); g.fillRect(x + 4, y + 24, 24, 4);
  }
  return c;
}
export function slabs(seed = 3, L = 78) {
  const [c, g] = cv(512, 512), r = rng(seed); g.fillStyle = hsl(35, 10, L - 14); g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 128) { g.fillStyle = hsl(35 + r() * 10, 10, L - 4 + r() * 8); g.fillRect(x + 3, y + 3, 122, 122);
    for (let k = 0; k < 10; k++) { g.fillStyle = hsl(35, 8, L - 12, .4); g.beginPath(); g.ellipse(x + r() * 128, y + r() * 128, 2 + r() * 6, 1 + r() * 4, 0, 0, 7); g.fill(); } }
  return c;
}
export function zinc(seed = 4) {
  const [c, g] = cv(256, 256), r = rng(seed); g.fillStyle = '#7d8ea3'; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) { g.fillStyle = '#93a4b8'; g.fillRect(x, 0, 6, 256); g.fillStyle = '#5e6d80'; g.fillRect(x + 6, 0, 3, 256); }
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(40,50,70,${.1 + r() * .15})`; g.fillRect(r() * 256, r() * 256, 20 + r() * 40, 6 + r() * 20); }
  return c;
}
export function stripes(a, b, n = 8, w = 256, h = 256, scallop = true) {
  const [c, g] = cv(w, h); for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * w / n, 0, w / n + 1, h); }
  if (scallop) { g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n; i++) { g.beginPath(); g.arc((i + 0.5) * w / n, h + 2, w / n / 2, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; }
  return c;
}
export function tiles(seed = 5, col = '#f4f2ec', grout = '#c9c6bd', tw = 64, th = 32) { // metro bevelled tiles
  const [c, g] = cv(512, 512), r = rng(seed); g.fillStyle = grout; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += th) for (let x = -tw; x < 512; x += tw) { const xx = x + ((y / th) % 2) * tw / 2; const gr = g.createLinearGradient(0, y, 0, y + th); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, col); gr.addColorStop(1, '#dcd9d0');
    g.fillStyle = gr; g.beginPath(); g.roundRect(xx + 2, y + 2, tw - 4, th - 4, 6); g.fill(); if (r() < 0.05) { g.fillStyle = 'rgba(90,80,60,.25)'; g.fillRect(xx + 4, y + 4, tw - 8, th - 8); } }
  return c;
}
export function checker(a = '#e9eef0', b = '#9fc2c9', n = 8) { const [c, g] = cv(256, 256); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 256 / n, j * 256 / n, 256 / n, 256 / n); } return c; }
export function wallpaper(bg = '#4fa7a3', fg = '#6cc3bd', seed = 6) {
  const [c, g] = cv(256, 256), r = rng(seed); g.fillStyle = bg; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) { const xx = x + ((y / 64) % 2) * 32; g.fillStyle = fg; g.beginPath(); g.moveTo(xx + 32, y + 10); g.lineTo(xx + 44, y + 32); g.lineTo(xx + 32, y + 54); g.lineTo(xx + 20, y + 32); g.closePath(); g.fill(); g.fillStyle = '#f4d35e'; g.beginPath(); g.arc(xx + 32, y + 32, 4, 0, 7); g.fill(); }
  for (let x = 0; x < 256; x += 32) { g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x, 0, 6, 256); }
  return c;
}
export function wood(seed = 7, hue = 28, L = 46) {
  const [c, g] = cv(512, 512), r = rng(seed), n = 8, w = 512 / n;
  for (let i = 0; i < n; i++) { const l = L + r() * 10; g.fillStyle = hsl(hue, 45, l); g.fillRect(i * w, 0, w, 512);
    for (let k = 0; k < 10; k++) { g.strokeStyle = hsl(hue - 4, 40, l - 10 - r() * 8, .5); g.lineWidth = 1 + r() * 2; g.beginPath(); const x = i * w + 4 + r() * (w - 8); g.moveTo(x, 0); g.bezierCurveTo(x + 4, 170, x - 4, 340, x + r() * 4 - 2, 512); g.stroke(); }
    g.fillStyle = 'rgba(40,24,14,.8)'; g.fillRect(i * w, 0, 3, 512); const cut = r() * 512; g.fillRect(i * w, cut, w, 3); }
  return c;
}
export function asphalt(seed = 8, dashes = false) {
  const [c, g] = cv(512, 512), r = rng(seed); g.fillStyle = '#5d6068'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < .5 ? '30,30,36' : '120,122,130'},${.2 + r() * .3})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3); }
  for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(25,25,30,.35)'; g.lineWidth = 2; g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += r() * 40 - 20; y += r() * 40 - 20; g.lineTo(x, y); } g.stroke(); }
  if (dashes) { g.fillStyle = '#f4f1e6'; g.fillRect(244, 0, 24, 300); g.fillStyle = '#f4f1e6'; g.fillRect(20, 0, 10, 512); g.fillRect(482, 0, 10, 512); }
  return c;
}

// ---------- signs (auto-fit text on a painted, aged board) ----------
export function signCanvas(lines, { w = 1024, h = 256, bg = '#1d3c6e', fg = '#ffffff', border = '#e5c158', font = 'Lilita', serif = false, pad = 0.12, aged = true, frame = true } = {}) {
  const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (aged) { const r = rng(lines.join('').length + 3); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(0,0,0,${r() * .06})`; g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 60, 6 + r() * 30, 0, 0, 7); g.fill(); } }
  if (frame) { g.strokeStyle = border; g.lineWidth = Math.max(6, h * 0.05); g.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12); }
  const L = Array.isArray(lines) ? lines : [lines], lh = (h * (1 - 2 * pad)) / L.length;
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  L.forEach((t, i) => { let fsz = lh * 0.86; const fam = serif ? 'Georgia, DejaVu Serif, serif' : font; g.font = `${serif ? 'bold ' : ''}${fsz}px ${fam}`; const mw = w * (1 - 2 * pad); const tw = g.measureText(t).width; if (tw > mw) { fsz *= mw / tw; g.font = `${serif ? 'bold ' : ''}${fsz}px ${fam}`; }
    g.fillText(t, w / 2, h * pad + lh * (i + 0.5) + fsz * 0.04); });
  return c;
}
export const signMat = (lines, o) => new THREE.MeshToonMaterial({ gradientMap: grad, map: tex(signCanvas(lines, o)), color: '#ffffff' });
/** a 3D sign board: framed box with the text face (+z) */
export function sign(parent, lines, x, y, z, w, h, o = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = o.ry || 0; parent.add(g);
  const d = o.d ?? 0.08, mats = Array(6).fill(toon(o.edge || '#3a2a22')); mats[4] = signMat(lines, { w: 1024, h: Math.round(1024 * h / w), ...o });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); m.castShadow = o.cast ?? true; m.receiveShadow = true; g.add(m); g.userData.face = m;
  return g;
}
export const setSignText = (g, lines, o) => { const m = g.userData.face; m.material[4].map.image = signCanvas(lines, o); m.material[4].map.needsUpdate = true; };
