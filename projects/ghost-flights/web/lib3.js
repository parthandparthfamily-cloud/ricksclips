// Shared 3D helpers for the Ghost Flights sets: toon materials, inked shape builders, painted textures, signs.
import * as THREE from './lib/three.module.js';
import * as P from './paint.js';

export { THREE, P };
export const rx = (a) => a * Math.PI / 180;

// toon ramp: soft 3-step so sets read as painted, never flat
export const grad = (() => { const d = new Uint8Array([120, 120, 120, 255, 200, 200, 200, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 3, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const matCache = new Map();
export const toon = (opts = {}) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
/** cached flat toon colour */
export const C = (color, extra) => { const k = color + (extra ? JSON.stringify(extra) : ''); if (!matCache.has(k)) matCache.set(k, toon({ color, ...(extra || {}) })); return matCache.get(k); };
export const glow = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, fog: false, ...extra });
export const texM = (canvas, rxp = 1, ryp = 1, extra = {}) => toon({ map: P.tex(canvas, rxp, ryp), ...extra });

export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
/** box with world-scaled UVs (1 tile per t metres) */
export const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};
/** rounded box (chamfered) for cartoon props */
export const rbox = (w, h, d, r = 0.05, s = 2) => {
  const shape = new THREE.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3);
  shape.moveTo(x + r, y); shape.lineTo(x + w - r, y); shape.quadraticCurveTo(x + w, y, x + w, y + r); shape.lineTo(x + w, y + h - r); shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h); shape.quadraticCurveTo(x, y + h, x, y + h - r); shape.lineTo(x, y + r); shape.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(1e-3, d - 2 * r * 0.6), bevelEnabled: true, bevelThickness: r * 0.6, bevelSize: r * 0.5, bevelSegments: s, curveSegments: 4 });
  g.translate(0, 0, -(d - 2 * r * 0.6) / 2); return g;
};
export const cyl = (r0, r1, h, n = 16) => new THREE.CylinderGeometry(r0, r1, h, n);
export const sph = (r, a = 16, b = 12) => new THREE.SphereGeometry(r, a, b);

/** add a mesh to a parent */
export const add = (parent, geo, mat, x = 0, y = 0, z = 0, o = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true;
  if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; if (o.s) (typeof o.s === 'number' ? m.scale.setScalar(o.s) : m.scale.set(...o.s));
  if (o.noink) m.userData.ndSkip = true; parent.add(m); return m;
};
export const group = (parent, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };

/** instanced mesh helper: list of [x,y,z,ry,sx,sy,sz] */
export const inst = (parent, geo, mat, list, o = {}) => {
  const m = new THREE.InstancedMesh(geo, mat, list.length); const d = new THREE.Object3D();
  list.forEach((t, i) => { d.position.set(t[0], t[1], t[2]); d.rotation.set(t[7] || 0, t[3] || 0, t[8] || 0); d.scale.set(t[4] ?? 1, t[5] ?? t[4] ?? 1, t[6] ?? t[4] ?? 1); d.updateMatrix(); m.setMatrixAt(i, d.matrix); });
  m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true; if (o.noink) m.userData.ndSkip = true; parent.add(m); return m;
};

// ---------- canvas painting ----------
export const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
/** fit text into a box */
export const fitText = (g, text, x, y, w, h, font = 'Lilita One', col = '#fff', stroke = null, sw = 0) => {
  let size = h; g.font = `${size}px "${font}", sans-serif`;
  while (g.measureText(text).width > w && size > 8) { size -= 2; g.font = `${size}px "${font}", sans-serif`; }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (stroke) { g.lineJoin = 'round'; g.strokeStyle = stroke; g.lineWidth = sw; g.strokeText(text, x, y); }
  g.fillStyle = col; g.fillText(text, x, y);
};
/** painted sign texture: lines of text, auto-fit */
export const signTex = (lines, { w = 1024, h = 512, bg = '#f5e6c8', fg = '#2b1f1c', border = '#2b1f1c', bw = 22, font = 'Lilita One', stroke = null, sw = 0, round = 40, inner = null } = {}) => {
  const [c, g] = cv(w, h);
  g.fillStyle = border; g.beginPath(); g.roundRect(0, 0, w, h, round); g.fill();
  g.fillStyle = bg; g.beginPath(); g.roundRect(bw, bw, w - 2 * bw, h - 2 * bw, Math.max(2, round - bw / 2)); g.fill();
  if (inner) { g.strokeStyle = inner; g.lineWidth = 8; g.beginPath(); g.roundRect(bw + 18, bw + 18, w - 2 * bw - 36, h - 2 * bw - 36, Math.max(2, round - bw)); g.stroke(); }
  const L = Array.isArray(lines) ? lines : [lines], lh = (h - 2 * bw - 40) / L.length;
  L.forEach((t, i) => { const o = typeof t === 'object' ? t : { t }; fitText(g, o.t, w / 2, bw + 20 + lh * (i + 0.5), w - 2 * bw - 60, lh * (o.k ?? 0.82), font, o.c ?? fg, o.stroke ?? stroke, o.sw ?? sw); });
  const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
};
/** a sign board: inked box with a painted face */
export const signBoard = (parent, lines, w, h, x, y, z, ry = 0, opt = {}) => {
  const g = group(parent, x, y, z, ry);
  const tex = signTex(lines, { w: 1024, h: Math.round(1024 * h / w), ...opt });
  const face = toon({ map: tex, ...(opt.emissive ? { emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: opt.emissive } : {}) });
  const back = C(opt.frame ?? '#3a2a22');
  add(g, box(w, h, opt.d ?? 0.06), [back, back, back, back, face, back], 0, 0, 0);
  if (opt.posts) for (const s of [-1, 1]) add(g, cyl(0.04, 0.04, opt.posts, 8), C(opt.postCol ?? '#5b5f66'), s * w * 0.38, -h / 2 - opt.posts / 2, -0.02);
  g.userData.face = face; g.userData.tex = tex; return g;
};

// ---------- painted surface textures ----------
export const tiles = (seed, base = [210, 10, 80], size = 64, grout = 'rgba(60,60,70,.55)') => {
  const [c, g] = cv(512, 512), r = P.rng(seed);
  for (let y = 0; y < 512; y += size) for (let x = 0; x < 512; x += size) { g.fillStyle = hsl(base[0] + r() * 6 - 3, base[1], base[2] - 3 + r() * 6); g.fillRect(x, y, size, size); }
  g.strokeStyle = grout; g.lineWidth = 3; for (let k = 0; k <= 512; k += size) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 512); g.moveTo(0, k); g.lineTo(512, k); g.stroke(); }
  for (let i = 0; i < 60; i++) { g.fillStyle = hsl(base[0], base[1], base[2] - 12, 0.25); g.beginPath(); g.ellipse(r() * 512, r() * 512, 2 + r() * 10, 1 + r() * 5, r() * 3, 0, 7); g.fill(); }
  return c;
};
export const carpet = (seed, a = '#3a4f86', b = '#2c3c6a', dot = '#d8a43c') => {
  const [c, g] = cv(256, 256), r = P.rng(seed); g.fillStyle = a; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) { g.fillStyle = r() < 0.5 ? b : 'rgba(255,255,255,0.06)'; g.fillRect(r() * 256, r() * 256, 2, 2); }
  for (let y = 16; y < 256; y += 64) for (let x = 16; x < 256; x += 64) { const xx = x + ((y / 64) % 2) * 32; g.fillStyle = dot; g.beginPath(); g.moveTo(xx, y - 8); g.lineTo(xx + 8, y); g.lineTo(xx, y + 8); g.lineTo(xx - 8, y); g.fill(); }
  return c;
};
export const asphalt = (seed, base = '#5d6068') => {
  const [c, g] = cv(512, 512), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.08)'; g.fillRect(r() * 512, r() * 512, 2 + r() * 2, 2); }
  for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(30,30,34,0.5)'; g.lineWidth = 2; g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += r() * 40 - 20; y += r() * 40 - 20; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 10; i++) { g.fillStyle = 'rgba(20,20,24,0.18)'; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 50, 10 + r() * 30, r() * 3, 0, 7); g.fill(); }
  return c;
};
export const snowTex = (seed) => {
  const [c, g] = cv(512, 512), r = P.rng(seed); g.fillStyle = '#eef4fb'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 120; i++) { g.fillStyle = hsl(210, 40, 86 + r() * 8, 0.6); g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 40, 4 + r() * 14, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(r() * 512, r() * 512, 2, 2); }
  return c;
};
export const wallpaper = (seed, a = '#e9e1cf', b = '#d6cbb2') => {
  const [c, g] = cv(256, 256), r = P.rng(seed); g.fillStyle = a; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) { g.fillStyle = b; g.fillRect(x, 0, 10, 256); }
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(0,0,0,0.04)'; g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 30, 6 + r() * 12, 0, 0, 7); g.fill(); }
  return c;
};
export const brick = (seed, hue = 12) => {
  const [c, g] = cv(512, 512), r = P.rng(seed); g.fillStyle = '#d8cfc0'; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 16; row++) for (let col = -1; col < 9; col++) { const x = col * 64 + (row % 2) * 32, y = row * 32; g.fillStyle = hsl(hue + r() * 8, 45, 42 + r() * 12); g.fillRect(x + 2, y + 2, 60, 28); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x + 4, y + 4, 56, 4); }
  return c;
};
export const metal = (seed, base = '#c9ced6') => {
  const [c, g] = cv(256, 256), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 64) { g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, y, 256, 3); for (let x = 8; x < 256; x += 24) { g.fillStyle = 'rgba(40,40,50,0.5)'; g.beginPath(); g.arc(x, y + 8, 2.5, 0, 7); g.fill(); } }
  for (let i = 0; i < 200; i++) { g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(r() * 256, r() * 256, 1 + r() * 30, 1); }
  return c;
};
export const wood = (seed, base = [28, 45, 45]) => P.beam(seed, base);
