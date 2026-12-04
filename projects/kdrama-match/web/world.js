// World for "kdrama-match": three inked 3D sets + named dynamic objects + 3D FX pools.
// Sets: 'seoul' (cherry-blossom park | LANGUAGE BARRIER letter wall | Seoul alley), 'bed' (Haley's bedroom, BX offset), 'app' (dating-app space, AX offset).
import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';

export const BX = 60, AX = -60;
export const scene = new THREE.Scene();
const ff = new FontFace('Lilita One', 'url(fonts/LilitaOne.ttf)'); await ff.load(); document.fonts.add(ff);
await document.fonts.load("40px 'WenQuanYi Zen Hei'").catch(() => {});
const KO = "'WenQuanYi Zen Hei', 'Lilita One', sans-serif", LI = "'Lilita One', sans-serif";

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([96, 96, 96, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const MC = {};
export const toon = (c, x = {}) => { const k = c + JSON.stringify(x); return MC[k] || (MC[k] = new THREE.MeshToonMaterial({ gradientMap: grad, color: c, ...x })); };
const BC = {};
export const glow = (c) => BC[c] || (BC[c] = new THREE.MeshBasicMaterial({ color: c }));
const texM = (canvas, rx = 1, ry = 1, color = '#ffffff') => new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(canvas, rx, ry), color });
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const rng = P.rng;

// ---------- helpers ----------
export const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, o = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true; parent.add(m); return m; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (r0, r1, h, n = 14) => new THREE.CylinderGeometry(r0, r1, h, n);
const sph = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b);
const tbox = (w, h, d, t = 2) => { const g = box(w, h, d), uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); } return g; };
const rbox = (w, h, d, r = 0.06, seg = 3) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: Math.min(r * 0.5, 0.03), bevelThickness: Math.min(r * 0.5, 0.03), bevelSegments: seg, curveSegments: 5 }); g.translate(0, 0, -d / 2); return g; };
const group = (parent, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const tube = (pts, r, mat, parent, segs = 24) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), segs, r, 6, false), mat, 0, 0, 0, parent, { cast: false });
const sag = (a, b, s = 0.4, n = 8) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n; o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - s * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]); } return o; };

/** text on a canvas: returns canvas */
export function textCanvas(lines, o = {}) {
  const w = o.w ?? 1024, h = o.h ?? 512, [c, g] = cv(w, h);
  if (o.bg) { g.fillStyle = o.bg; if (o.radius) { g.beginPath(); g.roundRect(0, 0, w, h, o.radius); g.fill(); } else g.fillRect(0, 0, w, h); }
  if (o.paint) o.paint(g, w, h);
  if (o.border) { g.strokeStyle = o.border; g.lineWidth = o.borderW ?? 18; g.beginPath(); g.roundRect(o.borderW / 2 || 9, o.borderW / 2 || 9, w - (o.borderW || 18), h - (o.borderW || 18), o.radius ?? 20); g.stroke(); }
  const L = Array.isArray(lines) ? lines : [lines]; const size = o.size ?? Math.floor(h * 0.62 / L.length);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  L.forEach((t, i) => {
    let s = size; g.font = `${o.weight ?? ''} ${s}px ${o.font ?? LI}`;
    while (g.measureText(t).width > w * 0.9 && s > 10) { s -= 4; g.font = `${o.weight ?? ''} ${s}px ${o.font ?? LI}`; } // auto-fit
    const y = h / 2 + (i - (L.length - 1) / 2) * size * 1.08 + (o.dy ?? 0);
    if (o.glow) { g.shadowColor = o.glow; g.shadowBlur = o.glowR ?? 28; }
    if (o.stroke) { g.lineJoin = 'round'; g.strokeStyle = o.stroke; g.lineWidth = o.strokeW ?? 14; g.strokeText(t, w / 2, y); }
    g.fillStyle = o.fg ?? '#2e211d'; g.fillText(t, w / 2, y); g.shadowBlur = 0;
  });
  return c;
}
/** a sign board: box with the painted face on +z (and optionally -z) */
export function sign(parent, lines, w, h, o = {}) {
  const c = textCanvas(lines, { w: o.pw ?? 1024, h: o.ph ?? Math.round(1024 * h / w), ...o });
  const t = P.tex(c); t.repeat.set(1, 1); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const face = o.neon ? new THREE.MeshBasicMaterial({ map: t }) : new THREE.MeshToonMaterial({ gradientMap: grad, map: t });
  const side = toon(o.frame ?? '#3a2a30');
  const m = add(o.round ? rbox(w, h, o.d ?? 0.06, o.round) : box(w, h, o.d ?? 0.06), o.round ? [face, side] : [side, side, side, side, face, o.back ? face : side], 0, 0, 0, parent);
  if (o.round) { // extrude: group 0 = caps (front/back), group 1 = sides; map UVs of caps to 0..1
    const g = m.geometry, uv = g.attributes.uv, pos = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  }
  m.userData.canvas = c; m.userData.tex = t; return m;
}

// ---------- sky ----------
export const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
export const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .6)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .3*pow(max(s,0.), 20.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);
export const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
export const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.025; sun.shadow.radius = 2; scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- set roots ----------
export const SETS = { seoul: group(scene), bed: group(scene, BX, 0, 0), app: group(scene, AX, 0, 0) };
export const OBJ = {};           // named dynamic objects (story sets p/r/s/v each frame)
const reg = (name, o, setName) => { OBJ[name] = o; o.userData.base = { p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone(), v: o.visible }; o.userData.set = setName; return o; };
const ANIM = [];                 // ambient animators: (f, state) => void

// ---------- painted textures ----------
function asphalt(seed = 3) { const [c, g] = cv(512, 512), r = rng(seed); g.fillStyle = '#6d6f86'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 1600; i++) { g.fillStyle = `hsla(${230 + r() * 20},${8 + r() * 10}%,${36 + r() * 26}%,.55)`; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3); } for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(40,40,60,.5)'; g.lineWidth = 2; g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += r() * 40 - 20; y += r() * 40 - 20; g.lineTo(x, y); } g.stroke(); } return c; }
function tiles(seed = 4, a = '#d9c7b4', b = '#c9b19c', n = 8) { const [c, g] = cv(512, 512), r = rng(seed), s = 512 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); g.fillStyle = `rgba(255,255,255,${r() * 0.12})`; g.fillRect(i * s + 6, j * s + 6, s - 12, s * 0.3); } g.strokeStyle = 'rgba(70,50,50,.55)'; g.lineWidth = 4; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(512, i * s); g.stroke(); } return c; }
function wallpaper(seed, base, dot, motif = 'heart') { const [c, g] = cv(512, 512), r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(255,255,255,0.10)`; g.fillRect(i * 64, 0, 30, 512); } for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const x = i * 85 + (j % 2) * 42 + 20, y = j * 85 + 30; g.fillStyle = dot; if (motif === 'heart') { g.beginPath(); g.moveTo(x, y + 8); g.bezierCurveTo(x - 14, y - 2, x - 6, y - 12, x, y - 4); g.bezierCurveTo(x + 6, y - 12, x + 14, y - 2, x, y + 8); g.fill(); } else { g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, rr = k % 2 ? 4 : 10; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); } } return c; }
function facade(seed, base, win = '#2c3550', lit = 0.4, floors = 4, cols = 3, warm = '#ffd27a') { const [c, g] = cv(512, 1024), r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, 512, 1024); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.05})`; g.fillRect(r() * 512, r() * 1024, 20 + r() * 50, 8 + r() * 20); } const fh = 1024 / floors, cw = 512 / cols; for (let f = 0; f < floors; f++) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, f * fh, 512, 10); for (let k = 0; k < cols; k++) { const x = k * cw + cw * 0.18, y = f * fh + fh * 0.22, w = cw * 0.64, h = fh * 0.5; g.fillStyle = '#3a2f3a'; g.fillRect(x - 8, y - 8, w + 16, h + 16); g.fillStyle = r() < lit ? warm : win; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x + 6, y + 6, w * 0.3, h - 12); g.strokeStyle = '#3a2f3a'; g.lineWidth = 8; g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.stroke(); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 12, y + h + 8, w + 24, 12); } } return c; }
function knit(seed, base, dot) { const [c, g] = cv(256, 256), r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 2; g.beginPath(); g.arc(i * 16 + 8, j * 16 + 8, 6, 0.3, 2.8); g.stroke(); } for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const x = i * 51 + 25 + (j % 2) * 12, y = j * 51 + 25; g.fillStyle = dot; g.beginPath(); g.moveTo(x, y + 9); g.bezierCurveTo(x - 15, y - 2, x - 7, y - 13, x, y - 5); g.bezierCurveTo(x + 7, y - 13, x + 15, y - 2, x, y + 9); g.fill(); } return c; }
function bark(seed) { const [c, g] = cv(128, 256), r = rng(seed); g.fillStyle = '#6b4a3a'; g.fillRect(0, 0, 128, 256); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(40,25,20,${0.3 + r() * 0.4})`; g.lineWidth = 2 + r() * 3; g.beginPath(); const x = r() * 128; g.moveTo(x, 0); g.bezierCurveTo(x + 6, 80, x - 6, 170, x + r() * 8, 256); g.stroke(); } return c; }

// ---------- 3D props library ----------
const INKC = '#2e211d';
function cherryTree(parent, x, z, h = 3.2, seed = 1) {
  const r = rng(seed), t = group(parent, x, 0, z, r() * 6);
  const barkM = texM(bark(seed), 1, 1);
  add(cyl(0.12, 0.2, h, 8), barkM, 0, h / 2, 0, t);
  for (let k = 0; k < 3; k++) { const b = add(cyl(0.05, 0.09, 1.3, 6), barkM, 0, h * 0.75, 0, t); b.rotation.z = (k - 1) * 0.8 + 0.1; b.rotation.y = k * 2.1; b.position.x = Math.sin((k - 1) * 0.8) * 0.5; b.position.y = h * 0.8; }
  const pinks = ['#ffb7cf', '#ff9fc0', '#ffd1e0', '#f78fb3'];
  const blobs = [];
  for (let k = 0; k < 9; k++) { const a = k * 2.4, rr = k ? 0.6 + r() * 0.6 : 0; const s = add(sph(0.62 + r() * 0.42, 12, 9), toon(pinks[k % 4]), Math.cos(a) * rr, h + 0.35 + r() * 0.7 - (k ? 0.1 : -0.4), Math.sin(a) * rr, t); s.scale.y = 0.82; blobs.push(s); }
  ANIM.push((f) => { const w = Math.sin(f * 0.04 + seed) * 0.03; blobs.forEach((b, i) => { b.rotation.z = w * (1 + i * 0.1); }); });
  return t;
}
function bench(parent, x, z, ry = 0) { const g = group(parent, x, 0, z, ry), w = toon('#c8743c'), m = toon('#3c3a44'); for (let i = 0; i < 3; i++) add(box(1.6, 0.05, 0.12), w, 0, 0.45, -0.15 + i * 0.15, g); for (let i = 0; i < 2; i++) { const b = add(box(1.6, 0.05, 0.12), w, 0, 0.62 + i * 0.16, -0.27, g); b.rotation.x = -0.2; } for (const s of [-1, 1]) { add(box(0.06, 0.45, 0.5), m, s * 0.7, 0.22, 0, g); add(box(0.06, 0.4, 0.06), m, s * 0.7, 0.65, -0.27, g); } return g; }
function lamp(parent, x, z, h = 3, col = '#fff2b8') { const g = group(parent, x, 0, z), m = toon('#2f3a4a'); add(cyl(0.06, 0.09, h, 8), m, 0, h / 2, 0, g); add(cyl(0.16, 0.2, 0.15, 8), m, 0, 0.07, 0, g); const hd = add(box(0.32, 0.4, 0.32), m, 0, h + 0.1, 0, g); add(box(0.24, 0.3, 0.24), glow(col), 0, h + 0.08, 0, g, { cast: false }); add(new THREE.ConeGeometry(0.28, 0.18, 4), m, 0, h + 0.38, 0, g).rotation.y = Math.PI / 4; return g; }
function bushRow(parent, x0, x1, z, col = '#69a84f') { const r = rng(Math.round(x0 * 13 + z)); for (let x = x0; x <= x1; x += 0.55) add(sph(0.32 + r() * 0.12, 10, 7), toon(r() < 0.5 ? col : '#7fbf5a'), x, 0.25, z + r() * 0.2 - 0.1, parent).scale.y = 0.8; }
function flowers(parent, x, z, n = 8, seed = 2) { const r = rng(seed), cols = ['#ff5c8a', '#ffd23f', '#ffffff', '#b38cff', '#ff8f3f']; for (let i = 0; i < n; i++) { const px = x + (r() - 0.5) * 1.2, pz = z + (r() - 0.5) * 0.4; add(cyl(0.01, 0.01, 0.25, 4), toon('#4f8f3a'), px, 0.12, pz, parent, { cast: false }); add(sph(0.06, 8, 6), toon(cols[i % 5]), px, 0.27, pz, parent, { cast: false }); } }
function powerPole(parent, x, z, h = 7.5) { const g = group(parent, x, 0, z), m = toon('#8a8f9a'); add(cyl(0.11, 0.15, h, 8), m, 0, h / 2, 0, g); add(box(1.4, 0.1, 0.1), toon('#5a5f6a'), 0, h - 0.5, 0, g); add(box(1.0, 0.08, 0.08), toon('#5a5f6a'), 0, h - 1.1, 0, g); add(cyl(0.18, 0.18, 0.5, 8), toon('#6b7280'), 0.22, h - 1.6, 0, g); for (const s of [-0.6, 0, 0.6]) add(cyl(0.03, 0.03, 0.12, 6), toon('#e8e8e8'), s, h - 0.4, 0, g, { cast: false }); return g; }
function acUnit(parent, x, y, z, ry) { const g = group(parent, x, y, z, ry); add(box(0.8, 0.55, 0.3), toon('#e9ecef'), 0, 0, 0, g); const fan = add(cyl(0.2, 0.2, 0.04, 12), toon('#555b66'), -0.12, 0, 0.16, g); fan.rotation.x = Math.PI / 2; add(box(0.04, 0.3, 0.05), toon('#2e3440'), -0.12, 0, 0.19, g); const blade = g.children[g.children.length - 1]; ANIM.push((f) => { blade.rotation.z = f * 0.5; }); return g; }
function plantPot(parent, x, z, s = 1, col = '#d86f4f') { const g = group(parent, x, 0, z); add(cyl(0.18 * s, 0.13 * s, 0.32 * s, 10), toon(col), 0, 0.16 * s, 0, g); for (let k = 0; k < 6; k++) { const l = add(sph(0.16 * s, 8, 6), toon(k % 2 ? '#4f9a46' : '#66b356'), Math.cos(k) * 0.12 * s, (0.42 + (k % 3) * 0.12) * s, Math.sin(k) * 0.12 * s, g); l.scale.set(1, 0.5, 0.7); l.rotation.z = Math.cos(k) * 0.6; } return g; }
function crates(parent, x, z, n = 3, col = '#3f8fd1') { for (let i = 0; i < n; i++) add(box(0.5, 0.32, 0.38), toon(i % 2 ? col : '#f2c14e'), x + (i % 2) * 0.05, 0.16 + i * 0.32, z, parent).rotation.y = i * 0.15; }
function trashBags(parent, x, z) { for (let i = 0; i < 3; i++) add(sph(0.28, 10, 8), toon(i % 2 ? '#2f4f3f' : '#3b3f4f'), x + i * 0.3, 0.24, z + (i % 2) * 0.25, parent).scale.set(1, 0.85, 1); }
function bike(parent, x, z, ry = 0, col = '#e0335a') { const g = group(parent, x, 0, z, ry), m = toon(col), k = toon('#2a2530'); for (const s of [-0.5, 0.5]) { const w = add(new THREE.TorusGeometry(0.3, 0.035, 6, 18), k, s, 0.3, 0, g); } tube([[-0.5, 0.3, 0], [-0.05, 0.62, 0], [0.4, 0.62, 0], [0.5, 0.3, 0]], 0.03, m, g, 10); tube([[-0.05, 0.62, 0], [0.05, 0.3, 0], [0.4, 0.62, 0]], 0.03, m, g, 10); add(box(0.2, 0.05, 0.1), k, -0.08, 0.72, 0, g); add(box(0.04, 0.04, 0.45), k, 0.42, 0.85, 0, g); return g; }
function stool(parent, x, z, col = '#3f8fd1') { add(cyl(0.16, 0.18, 0.42, 10), toon(col), x, 0.21, z, parent); }
function paperLantern(parent, x, y, z, col = '#ff5c5c') { const l = add(sph(0.2, 12, 8), glow(col), x, y, z, parent, { cast: false }); l.scale.y = 1.25; add(cyl(0.1, 0.1, 0.05, 8), toon('#2a2530'), x, y + 0.26, z, parent); add(cyl(0.1, 0.1, 0.05, 8), toon('#2a2530'), x, y - 0.26, z, parent); return l; }

// =====================================================================================
// SET 1: SEOUL — park (z>0) | letter-block wall (z=0) | Seoul alley (z<0)
// =====================================================================================
{
  const S = SETS.seoul;
  // ground
  const grassM = texM(P.grass(6), 14, 14); add(box(60, 0.2, 40), grassM, 0, -0.1, 20.35, S, { cast: false });
  const pathM = texM(tiles(4, '#e6d3bf', '#d4b9a2', 4), 1, 8); add(box(2.6, 0.04, 16), pathM, 0, 0.02, 8.35, S, { cast: false });
  add(box(18, 0.04, 2.2), texM(tiles(5, '#e6d3bf', '#d4b9a2', 4), 8, 1), 0, 0.021, 2.0, S, { cast: false });
  const asphM = texM(asphalt(3), 3, 24); add(box(7.2, 0.2, 80), asphM, 0, -0.1, -40.35, S, { cast: false });
  for (let z = -3; z > -60; z -= 4) add(box(0.14, 0.02, 1.6), toon('#f2efe6'), 0, 0.005, z, S, { cast: false }); // center dashes
  for (const s of [-1, 1]) { add(box(1.2, 0.16, 80), texM(tiles(7, '#b9b4c4', '#a9a3b6', 6), 1, 40), s * 4.2, 0.08, -40.35, S, { cast: false }); }
  // painted "SLOW" & crossing stripes near the wall
  for (let i = -3; i <= 3; i++) add(box(0.5, 0.012, 1.6), toon('#f2efe6'), i * 0.9, 0.004, -2.0, S, { cast: false });
  const man = add(cyl(0.35, 0.35, 0.03, 16), toon('#5b5d70'), 1.4, 0.01, -9, S, { cast: false });

  // ---- the LANGUAGE BARRIER wall: toy letter blocks (ABC on the park side, 한글 on the Seoul side) ----
  const AT = 8, [ac, ag] = cv(1024, 1024), cell = 1024 / AT;
  const fronts = 'ABCDEFGHJKLMNOPRSTUWXYZ?!♥'.split(''), backs = '가나다라마바사아자차카타파하한글ㄱㄴㄷㅎ안녕?♥사랑'.split('');
  const pal = ['#ffd6e4', '#cdeeff', '#fff1b3', '#d7f5d0', '#e6dcff', '#ffe0c7'], ink = ['#e0507a', '#2f7fd1', '#e09b1a', '#3f9f4a', '#7a5cd6', '#e0602f'];
  for (let i = 0; i < AT * AT; i++) { const x = (i % AT) * cell, y = Math.floor(i / AT) * cell, k = i % 6; ag.fillStyle = pal[k]; ag.fillRect(x, y, cell, cell); ag.strokeStyle = 'rgba(0,0,0,.15)'; ag.lineWidth = 10; ag.strokeRect(x + 14, y + 14, cell - 28, cell - 28);
    const ch = i < 32 ? fronts[i % fronts.length] : backs[(i - 32) % backs.length]; ag.font = `${cell * 0.62}px ${i < 32 ? LI : KO}`; ag.textAlign = 'center'; ag.textBaseline = 'middle'; ag.lineWidth = 10; ag.strokeStyle = '#2e211d'; ag.strokeText(ch, x + cell / 2, y + cell / 2 + 4); ag.fillStyle = ink[(k + 2) % 6]; ag.fillText(ch, x + cell / 2, y + cell / 2 + 4); }
  const atlas = P.tex(ac); atlas.repeat.set(1, 1); const blockM = new THREE.MeshToonMaterial({ gradientMap: grad, map: atlas });
  const setCell = (g, face, idx) => { const uv = g.attributes.uv, u0 = (idx % AT) / AT, v0 = 1 - (Math.floor(idx / AT) + 1) / AT; for (let k = 0; k < 4; k++) { const i = face * 4 + k; uv.setXY(i, u0 + uv.getX(i) / AT, v0 + uv.getY(i) / AT); } };
  const wall = group(S); reg('wall', wall, 'seoul'); OBJ.blockMat = blockM;
  const r = rng(77); let n = 0;
  for (let row = 0; row < 5; row++) for (let col = -12; col <= 12; col++) {
    const x = col * 0.7, y = row * 0.6 + 0.3; if (Math.abs(x) < 0.75 && y < 2.4) continue;
    const g = box(0.67, 0.57, 0.7); const fi = (n * 5 + row) % 32, bi = 32 + (n * 7 + col + 20) % 32; n++;
    for (let f = 0; f < 6; f++) setCell(g, f, f === 4 ? fi : f === 5 ? bi : (fi % 6));
    const m = add(g, blockM, x, y, 0, wall); m.rotation.y = (r() - 0.5) * 0.04; (OBJ.wallBlocks || (OBJ.wallBlocks = [])).push(m);
  }
  // door + frame + padlock + chains
  const doorG = group(wall, -0.68, 0, 0.12); reg('door', doorG, 'seoul');
  const doorM = texM(P.planks(21), 1, 1, '#c9874f');
  add(box(1.34, 2.34, 0.1), doorM, 0.68, 1.18, 0, doorG);
  for (const y of [0.5, 1.9]) add(box(1.34, 0.12, 0.04), toon('#5a3a26'), 0.68, y, 0.07, doorG);
  for (const y of [0.5, 1.9]) for (const x of [0.12, 1.24]) add(sph(0.035, 6, 4), toon('#d9b04a'), x, y, 0.1, doorG, { cast: false });
  add(sph(0.06, 8, 6), toon('#d9b04a'), 1.15, 1.15, 0.12, doorG);
  add(box(1.6, 0.16, 0.8), toon('#9b6b8f'), 0, 2.46, 0, wall); for (const s of [-1, 1]) add(box(0.12, 2.4, 0.8), toon('#9b6b8f'), s * 0.76, 1.2, 0, wall);
  const lockG = group(wall, 0, 1.2, 0.42); reg('lock', lockG, 'seoul');
  add(rbox(0.36, 0.34, 0.14, 0.06), toon('#f2c14e'), 0, 0, 0, lockG); add(cyl(0.035, 0.035, 0.05, 8), toon('#2e211d'), 0, -0.04, 0.09, lockG).rotation.x = Math.PI / 2;
  const shackle = add(new THREE.TorusGeometry(0.12, 0.03, 8, 16, Math.PI), toon('#b9c0cc'), 0, 0.17, 0, lockG); reg('shackle', shackle, 'seoul');
  const chains = group(wall, 0, 0, 0.36); reg('chains', chains, 'seoul');
  for (const d of [-1, 1]) for (let i = 0; i < 11; i++) { const t = i / 10, l = add(new THREE.TorusGeometry(0.06, 0.016, 5, 10), toon('#9aa3b5'), -0.75 + t * 1.5, 1.2 + d * (0.55 - t * 1.1) * 0.9, 0, chains); l.rotation.y = i % 2 ? Math.PI / 2 : 0; l.rotation.z = d * -0.55; }
  // the sign over the door (dark until it lights up)
  const lbSign = sign(wall, ['LANGUAGE', 'BARRIER'], 2.3, 1.0, { neon: true, bg: '#2a2140', fg: '#ff6fa8', glow: '#ff3f8a', glowR: 30, radius: 40, border: '#5a4a80', borderW: 16, ph: 188 });
  lbSign.position.set(0, 3.62, 0.2); reg('lbSign', lbSign, 'seoul');
  const lbDark = sign(wall, ['LANGUAGE', 'BARRIER'], 2.3, 1.0, { bg: '#3a3150', fg: '#5c5070', radius: 40, border: '#5a4a80', borderW: 16, ph: 188 });
  lbDark.position.set(0, 3.62, 0.2); reg('lbDark', lbDark, 'seoul');
  for (const s of [-1, 1]) add(box(0.06, 0.5, 0.06), toon('#3a3150'), s * 0.9, 3.1, 0.2, wall);
  const lbBack = sign(wall, '언어의 벽', 2.4, 0.5, { neon: true, bg: '#2a2140', fg: '#7fe0ff', glow: '#3fb8ff', font: KO, radius: 40, border: '#5a4a80', borderW: 16, ph: 213 }); lbBack.position.set(0, 3.38, -0.2); lbBack.rotation.y = Math.PI;
  // keyhole peep: a little heart-shaped peephole sticker on the door
  // flower beds along the wall (both sides)
  for (const s of [-1, 1]) for (const x of [-6, -3.2, 3.2, 6]) { add(box(2.0, 0.22, 0.5), toon('#a7795a'), x, 0.11, s * 0.65, S); flowers(S, x, s * 0.65, 9, Math.abs(x * 7 + s)); }

  // ---- park side ----
  [[-4.6, 3.6, 3.3, 1], [4.6, 4.4, 3.0, 2], [-7.4, 6.6, 3.6, 3], [7.4, 8, 3.4, 4], [-2.6, 10, 3.2, 5], [3.0, 12, 3.5, 6], [-6, 13.5, 3.4, 7], [8.5, 2.2, 3.0, 8], [-9, 2.6, 3.2, 9]].forEach(([x, z, h, s], i) => { const t = cherryTree(S, x, z, h, s); if (i === 1) reg('treeBooth', t, 'seoul'); });
  bench(S, -2.5, 2.6, 0.25); bench(S, 3.4, 6.2, -0.5);
  const lampP = lamp(S, -1.6, 1.25, 3.0); lamp(S, 5.6, 1.4, 3.0);
  bushRow(S, -12, -4, 0.95); bushRow(S, 4.5, 12, 0.95, '#5f9f4a');
  plantPot(S, 1.3, 1.0, 1.4, '#5b8bd6'); plantPot(S, -1.15, 0.95, 1.2, '#e0507a');
  // vending machine (park side, left of the door)
  { const g = group(S, -3.6, 0, 0.75); add(box(1.0, 1.9, 0.7), toon('#e0335a'), 0, 0.95, 0, g); add(box(0.8, 1.0, 0.05), glow('#cfeeff'), -0.02, 1.25, 0.36, g, { cast: false }); for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) add(cyl(0.05, 0.05, 0.16, 8), toon(['#ffcf3f', '#3fb8ff', '#7ac74f', '#ff7a3d'][k]), -0.28 + k * 0.18, 0.95 + i * 0.3, 0.33, g, { cast: false }); add(box(0.6, 0.18, 0.05), toon('#2a2530'), 0, 0.4, 0.36, g); }
  // far park: hills + more trees + a pagoda roof hint
  for (let i = 0; i < 10; i++) add(sph(6 + i % 3 * 2, 14, 8), toon(i % 2 ? '#8ccf6a' : '#7cbf5a'), -30 + i * 7, -3, 30 + (i % 3) * 6, S, { cast: false }).scale.y = 0.6;
  // birds on the wall top
  const birds = [];
  for (let i = 0; i < 4; i++) { const b = group(S, -5 + i * 3.1, 3.05, 0.1); add(sph(0.12, 10, 8), toon(i % 2 ? '#5b8bd6' : '#ffffff'), 0, 0.08, 0, b).scale.set(1.3, 1, 1); add(sph(0.08, 8, 6), toon(i % 2 ? '#5b8bd6' : '#ffffff'), 0.13, 0.18, 0, b); add(new THREE.ConeGeometry(0.03, 0.08, 6), toon('#ffb13f'), 0.22, 0.17, 0, b).rotation.z = -Math.PI / 2; const w = add(box(0.16, 0.02, 0.12), toon('#3f6fb8'), -0.03, 0.12, 0.08, b); birds.push([b, w, i]); }
  ANIM.push((f) => { for (const [b, w, i] of birds) { const hop = Math.max(0, Math.sin(f * 0.13 + i * 2)); b.position.y = 3.05 + (hop > 0.93 ? (hop - 0.93) * 2 : 0); b.rotation.y = Math.sin(f * 0.05 + i) * 0.6; w.rotation.x = Math.sin(f * 0.6 + i) * 0.25; } });

  // ---- Seoul alley ----
  const bcols = ['#f2d0a4', '#cfe3f0', '#f5c6c6', '#d8e8c8', '#e8d6f0', '#f6e3a8', '#c9d6e8', '#f0c9b0'];
  const neon = [['치킨', '#ff4f6f'], ['노래방', '#b46bff'], ['카페', '#3fd0ff'], ['편의점', '#3fe08a'], ['떡볶이', '#ff8f3f'], ['PC방', '#ffe14f'], ['호프', '#ff6fd0'], ['분식', '#5fd0b0'], ['24시', '#ffd23f'], ['미용실', '#ff7ab0']];
  let ni = 0;
  for (const side of [-1, 1]) {
    let z = -0.5;
    for (let b = 0; b < 7; b++) {
      const w = 5 + ((b * 3 + side + 7) % 3) * 1.2, h = 7 + ((b * 5 + (side > 0 ? 2 : 0)) % 4) * 1.8, d = 8, cz = z - w / 2, col = bcols[(b * 3 + (side > 0 ? 1 : 0)) % bcols.length];
      const fl = Math.round(h / 2.6);
      const fac = texM(facade(b * 11 + side * 5, col, '#4a5a80', 0.35, fl, 3), 1, 1);
      const sideM = toon(col);
      const bg = group(S, side * (4.8 + d / 2), 0, cz);
      add(box(d, h, w), [side > 0 ? sideM : fac, side > 0 ? fac : sideM, sideM, sideM, sideM, sideM], 0, h / 2, 0, bg);
      // facade texture on the street-facing (+x for left side? box face 0 = +x, 1 = -x)
      // roof trim + water tank
      add(box(d + 0.3, 0.3, w + 0.3), toon('#7a6a7a'), 0, h + 0.15, 0, bg);
      if (b % 2) { add(cyl(0.6, 0.6, 1.1, 12), toon('#4fa3d9'), 0, h + 0.85, 0.8, bg); add(cyl(0.65, 0.65, 0.1, 12), toon('#3a7fb0'), 0, h + 1.42, 0.8, bg); }
      const fx = -side * (d / 2); // street face x in local
      // ground-floor shop: glass + awning + flat sign
      const shopCol = ['#ffe9b0', '#d6f4ff', '#ffe0ef', '#e0ffe6'][b % 4];
      add(box(0.06, 1.9, w * 0.7), glow(shopCol), fx - side * 0.04, 1.15, 0, bg, { cast: false });
      for (const dz of [-w * 0.35, 0, w * 0.35]) add(box(0.1, 2.1, 0.1), toon('#3a2f3a'), fx - side * 0.07, 1.05, dz, bg);
      const aw = add(box(0.9, 0.08, w * 0.8), toon(['#e0335a', '#2f8f83', '#ffb13f', '#5b8bd6'][b % 4]), fx - side * 0.45, 2.45, 0, bg); aw.rotation.z = side * 0.28;
      const [nt, nc] = neon[ni++ % neon.length];
      const fs = sign(bg, nt, Math.min(3, w * 0.6), 0.6, { neon: true, bg: '#1f1830', fg: nc, glow: nc, glowR: 34, font: KO, radius: 30, border: nc, borderW: 10, ph: 205 });
      fs.position.set(fx - side * 0.06, 2.95, 0); fs.rotation.y = -side * Math.PI / 2;
      // blade sign sticking out over the street
      const [bt, bc] = neon[(ni + 3) % neon.length];
      const bs = sign(bg, bt, 1.6, 0.5, { neon: true, bg: '#20182e', fg: bc, glow: bc, glowR: 26, font: KO, radius: 26, border: bc, borderW: 10, ph: 320, back: true });
      bs.position.set(fx - side * 0.95, 4.2 + (b % 2) * 1.6, w * 0.3); // blade sign sticks out over the street, faces +-z
      add(box(0.9, 0.05, 0.05), toon('#3a2f3a'), fx - side * 0.45, 4.2 + (b % 2) * 1.6 + 0.3, w * 0.3, bg);
      // AC units, balconies
      for (let k = 0; k < fl - 1; k++) { if ((k + b) % 2 === 0) acUnit(bg, fx - side * 0.2, 3.6 + k * 2.6, -w * 0.32, side > 0 ? -Math.PI / 2 : Math.PI / 2); if ((k + b) % 3 === 1) { add(box(0.7, 0.08, w * 0.5), toon('#d9dde4'), fx - side * 0.35, 3.3 + k * 2.6, w * 0.1, bg); add(box(0.04, 0.5, w * 0.5), toon('#8a8f9a'), fx - side * 0.68, 3.55 + k * 2.6, w * 0.1, bg); } }
      z -= w + 0.15;
    }
  }
  // poles + wires + string lights across the alley
  const wireM = toon('#2a2530');
  for (let z = -2.5; z > -48; z -= 7) for (const s of [-1, 1]) powerPole(S, s * 3.55, z);
  for (let z = -2.5; z > -41; z -= 7) { for (const s of [-1, 1]) for (const dy of [0, -0.6]) tube(sag([s * 3.55, 7 + dy, z], [s * 3.55, 7 + dy, z - 7], 0.4), 0.018, wireM, S, 10); tube(sag([-3.55, 6.4, z], [3.55, 6.6, z - 3.5], 0.5), 0.016, wireM, S, 10); }
  const bulbs = [];
  for (let z = -4; z > -30; z -= 5) { const pts = sag([-4.3, 4.6, z], [4.3, 4.6, z - 1], 0.7, 12); tube(pts, 0.012, wireM, S, 12); pts.slice(1, -1).forEach((p, i) => { const b = add(sph(0.07, 8, 6), glow('#ffe08a'), p[0], p[1] - 0.08, p[2], S, { cast: false }); bulbs.push(b); }); }
  ANIM.push((f) => { bulbs.forEach((b, i) => { b.material = glow(((f >> 3) + i) % 7 === 0 ? '#ffffff' : i % 3 === 0 ? '#ff9fc0' : '#ffe08a'); }); });
  // pojangmacha (orange tent bar) + stools
  { const g = group(S, 2.2, 0, -12.5); const tarp = toon('#ff7a2f'); add(box(2.6, 0.05, 2.8), tarp, 0, 2.3, 0, g); for (const s of [-1, 1]) { const w = add(box(0.05, 2.3, 2.8), toon('#ff8f4f', { transparent: true, opacity: 0.85 }), s * 1.3, 1.15, 0, g); } add(box(1.4, 0.05, 0.9), toon('#c9c9c9'), 0, 0.72, 0, g); add(cyl(0.04, 0.04, 0.72, 6), toon('#9a9a9a'), 0, 0.36, 0, g); stool(g, -0.6, 0.7, '#3f8fd1'); stool(g, 0.6, -0.7, '#3f8fd1'); stool(g, 0.4, 0.8, '#e0335a'); for (let i = 0; i < 3; i++) add(cyl(0.04, 0.04, 0.2, 8), toon('#3fbf6a'), -0.3 + i * 0.25, 0.85, 0.1, g); paperLantern(g, -0.8, 2.0, 1.2); paperLantern(g, 0.8, 2.0, 1.2, '#ffcf3f'); }
  // tteokbokki food cart
  { const g = group(S, -2.3, 0, -7.2); reg('cart', g, 'seoul'); add(box(1.8, 0.9, 1.0), toon('#e0335a'), 0, 0.6, 0, g); add(box(1.9, 0.06, 1.1), toon('#c9ced8'), 0, 1.07, 0, g); const pan = add(cyl(0.38, 0.32, 0.12, 16), toon('#4a4a52'), -0.3, 1.15, 0, g); add(cyl(0.34, 0.34, 0.04, 16), toon('#ff3f2f'), -0.3, 1.2, 0, g, { cast: false }); for (let i = 0; i < 9; i++) add(cyl(0.025, 0.025, 0.14, 6), toon('#ffffff'), -0.3 + Math.cos(i * 1.3) * 0.2, 1.23, Math.sin(i * 1.3) * 0.2, g, { cast: false }).rotation.z = Math.PI / 2; for (let i = 0; i < 4; i++) add(cyl(0.03, 0.03, 0.4, 6), toon('#e9c86f'), 0.4 + i * 0.1, 1.28, 0.1, g, { cast: false }).rotation.z = 0.3; for (const s of [-1, 1]) add(new THREE.TorusGeometry(0.2, 0.04, 6, 14), toon('#2a2530'), s * 0.6, 0.2, 0.52, g); add(box(2.0, 0.06, 1.3), toon('#ffcf3f'), 0, 2.2, 0, g); for (const s of [-1, 1]) add(cyl(0.025, 0.025, 1.1, 6), toon('#8a8f9a'), s * 0.9, 1.65, 0.5, g); const sg = sign(g, '떡볶이', 1.2, 0.35, { bg: '#fff3d6', fg: '#e0335a', font: KO, radius: 20, border: '#e0335a', borderW: 10, ph: 300 }); sg.position.set(0, 0.62, 0.52); }
  // convenience store glow + vending + bikes + crates + plants + bags + cones
  bike(S, -3.3, -4.3, 0.2); bike(S, 3.3, -15, -0.2, '#2f8fd1'); crates(S, 3.6, -6, 3); crates(S, -3.7, -16, 2, '#7ac74f'); trashBags(S, -3.8, -11);
  for (const z of [-3.2, -9.5, -19, -24]) plantPot(S, (z % 2 ? 3.7 : -3.7), z, 1.6, ['#5b8bd6', '#e0507a', '#ffb13f', '#7a5cd6'][Math.abs(Math.round(z)) % 4]);
  for (const z of [-13.5, -14.3]) { add(new THREE.ConeGeometry(0.16, 0.5, 10), toon('#ff7a2f'), -2.8, 0.25, z, S); add(box(0.36, 0.04, 0.36), toon('#2a2530'), -2.8, 0.02, z, S); }
  // delivery scooter (rides through)
  { const g = group(S, 0, 0, -20); reg('scooter', g, 'seoul'); add(box(1.2, 0.35, 0.4), toon('#ffcf3f'), 0, 0.55, 0, g); add(box(0.5, 0.45, 0.45), toon('#e0335a'), -0.35, 0.95, 0, g); for (const s of [-0.5, 0.5]) add(new THREE.TorusGeometry(0.22, 0.07, 6, 14), toon('#2a2530'), s, 0.24, 0, g); add(cyl(0.03, 0.03, 0.7, 6), toon('#5a5f6a'), 0.55, 0.85, 0, g).rotation.z = -0.4; add(box(0.05, 0.05, 0.6), toon('#2a2530'), 0.68, 1.15, 0, g); }
  // Namsan-style tower + mountains at the end of the alley
  { const g = group(S, 3, 0, -130); add(sph(26, 20, 10), toon('#7fb36a'), 0, -10, 0, g, { cast: false }).scale.y = 0.75; add(cyl(0.9, 1.3, 22, 12), toon('#f2efe6'), 0, 20, 0, g, { cast: false }); add(cyl(3.2, 2.6, 3.4, 16), toon('#d9dde4'), 0, 31, 0, g, { cast: false }); add(cyl(3.4, 3.4, 0.6, 16), toon('#ff6f9a'), 0, 32.4, 0, g, { cast: false }); add(cyl(0.3, 0.5, 9, 8), toon('#e0335a'), 0, 37, 0, g, { cast: false }); for (let i = 0; i < 9; i++) { const m = add(new THREE.ConeGeometry(40 + (i % 3) * 14, 50 + (i % 4) * 14, 7), toon(i % 2 ? '#8aa6c8' : '#9cb4d0'), -160 + i * 40, 18, -90 - (i % 3) * 30, g, { cast: false }); } }
  // big app billboards (flip on in "Korean apps you've never heard of")
  const apps = [['TALKY', '#ffd23f', '#3a2f2a'], ['ZIBI', '#3fd07a', '#ffffff'], ['PPANG', '#ff5c8a', '#ffffff'], ['MOA', '#3f8fff', '#ffffff'], ['???', '#8a5cff', '#ffffff'], ['NAEM', '#16c4a0', '#ffffff']];
  const boards = [];
  [[-1, -10.5, 6.2], [1, -15.5, 6.6], [-1, -19.5, 8.4]].forEach(([s, z, y], bi) => {
    const g = group(S, s * 4.75, y, z); reg('billboard' + bi, g, 'seoul');
    const c = textCanvas('', { w: 1024, h: 700, bg: '#22263a', paint: (gg, w, h) => {
      for (let k = 0; k < 3; k++) { const [name, bgc, fg] = apps[(k + bi * 2) % apps.length], x = 40 + k * 330, y = 90; gg.fillStyle = bgc; gg.beginPath(); gg.roundRect(x, y, 280, 280, 60); gg.fill(); gg.lineWidth = 14; gg.strokeStyle = '#1a1420'; gg.stroke();
        gg.fillStyle = fg; gg.font = `150px ${LI}`; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText(name[0] === '?' ? '?' : name[0], x + 140, y + 150);
        gg.fillStyle = '#ffffff'; gg.font = `64px ${LI}`; gg.fillText(name, x + 140, y + 440); }
      gg.fillStyle = '#ffd23f'; gg.font = `70px ${LI}`; gg.fillText('DOWNLOAD NOW!', 512, 620); } });
    const t = P.tex(c); t.repeat.set(1, 1);
    const face = new THREE.MeshBasicMaterial({ map: t }), back = toon('#3a3150');
    const pnl = add(box(0.12, 2.0, 2.9), [s > 0 ? back : face, s > 0 ? face : back, back, back, back, back], 0, 0, 0, g);
    // UV fix for side faces (box face 0/1 = +x/-x): flip for the left side
    add(box(0.2, 2.2, 3.1), toon('#ffcf3f'), s * 0.1, 0, 0, g); for (const dz of [-1, 1]) add(box(0.08, 0.08, 0.6), toon('#3a3150'), s * 0.3, 0.6 * dz, 0, g).rotation.x = 0;
    boards.push(pnl);
  });
  const never = sign(S, ["APPS YOU'VE", 'NEVER HEARD OF'], 2.6, 0.9, { neon: true, bg: '#1f1830', fg: '#ffe14f', glow: '#ffb000', glowR: 26, radius: 40, border: '#ffe14f', borderW: 12, ph: 354 }); never.position.set(-4.65, 4.55, -15.3); never.rotation.y = Math.PI / 2; reg('neverSign', never, 'seoul');
  // "different social network": glowing nodes + links over the alley (grows in)
  const net = group(S, 0, 0, 0); reg('network', net, 'seoul');
  const rn = rng(91), nodes = [];
  for (let i = 0; i < 26; i++) nodes.push([(rn() - 0.5) * 7.4, 3.2 + rn() * 3.2, -1.5 - rn() * 16]);
  const netLinks = [];
  nodes.forEach((p, i) => { const m = add(sph(0.13 + (i % 3) * 0.04, 10, 8), glow(['#3fe0ff', '#ff6fd0', '#ffe14f'][i % 3]), ...p, net, { cast: false }); m.userData.i = i; });
  for (let i = 0; i < nodes.length; i++) for (let k = i + 1; k < nodes.length; k++) { const a = nodes[i], b = nodes[k], d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (d < 3.6) { const L = add(cyl(0.022, 0.022, d, 5), glow('#9fefff'), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, net, { cast: false }); L.lookAt(b[0], b[1], b[2]); L.rotateX(Math.PI / 2); netLinks.push(L); } }
  const netSign = sign(net, ['DIFFERENT', 'SOCIAL NETWORK'], 2.6, 0.95, { neon: true, bg: '#14203a', fg: '#7fefff', glow: '#3fb8ff', glowR: 26, radius: 40, border: '#7fefff', borderW: 12, ph: 374, back: true }); netSign.position.set(0, 6.9, -5.5); reg('netSign', netSign, 'seoul');

  // ---- matchmaking booth (assembles in "So we built...") on the park side, right of the door ----
  const booth = group(S, 3.0, 0, 2.1); reg('booth', booth, 'seoul');
  const pieces = [];
  const piece = (geo, mat, x, y, z) => { const m = add(geo, mat, x, y, z, booth); m.userData.home = m.position.clone(); m.userData.k = pieces.length; pieces.push(m); return m; };
  piece(box(2.4, 1.0, 0.7), toon('#ffffff'), 0, 0.5, 0.3);
  piece(box(2.5, 0.08, 0.8), toon('#f2a1b8'), 0, 1.04, 0.3);
  for (let i = 0; i < 6; i++) piece(box(0.4, 0.98, 0.02), toon(i % 2 ? '#ff6f9a' : '#ffd6e4'), -1.0 + i * 0.4, 0.5, 0.66);
  for (const s of [-1, 1]) piece(box(0.1, 2.6, 0.1), toon('#e0507a'), s * 1.15, 1.3, -0.2);
  for (let i = 0; i < 6; i++) { const a = piece(box(0.42, 0.06, 1.2), toon(i % 2 ? '#ff6f9a' : '#ffffff'), -1.05 + i * 0.42, 2.68, 0.15); a.rotation.x = 0.25; }
  const corkB = piece(box(1.9, 1.1, 0.06), texM(P.dirt(9), 1, 1, '#e2b583'), 0, 1.75, -0.2);
  const bSign = sign(booth, ['KOREAN', 'MATCHMAKING ♥'], 2.4, 0.7, { bg: '#ffffff', fg: '#e0335a', radius: 50, border: '#e0335a', borderW: 18, ph: 299 }); bSign.position.set(0, 3.2, 0.3); bSign.userData.home = bSign.position.clone(); bSign.userData.k = pieces.length; pieces.push(bSign);
  // corkboard polaroids + red strings (for "24 hours / compatible")
  const pol = (x, y, col) => { const g = group(booth, x, y, -0.15); add(box(0.24, 0.28, 0.02), toon('#ffffff'), 0, 0, 0, g); add(box(0.19, 0.17, 0.01), toon(col), 0, 0.03, 0.012, g, { cast: false }); add(sph(0.04, 8, 6), toon('#ffffff'), 0, 0.05, 0.02, g, { cast: false }); add(sph(0.022, 6, 4), toon('#e0335a'), 0, 0.13, 0.03, g, { cast: false }); return g; };
  const pols = [[-0.7, 2.0, '#cdeeff'], [-0.25, 1.55, '#d7f5d0'], [0.25, 2.05, '#fff1b3'], [0.7, 1.5, '#e6dcff'], [-0.65, 1.4, '#ffe0c7'], [0.55, 2.0, '#cdeeff']].map(([x, y, c]) => pol(x, y, c));
  const herPol = pol(-0.15, 2.0, '#ffd6e4'); reg('herPol', herPol, 'seoul');
  const strings = group(booth, 0, 0, -0.12); reg('strings', strings, 'seoul');
  [[[-0.7, 2.0], [-0.25, 1.55]], [[-0.25, 1.55], [0.25, 2.05]], [[0.25, 2.05], [0.7, 1.5]], [[-0.65, 1.4], [-0.25, 1.55]]].forEach(([a, b]) => tube([[a[0], a[1] + 0.13, 0], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.05, 0.02], [b[0], b[1] + 0.13, 0]], 0.008, toon('#e0335a'), strings, 6));
  const matchStr = group(booth, 0, 0, -0.1); reg('matchString', matchStr, 'seoul'); tube([[-0.15, 2.13, 0], [0.2, 1.95, 0.03], [0.55, 2.13, 0]], 0.014, toon('#ff1f4f'), matchStr, 8);
  // inbox tray + hourglass on the counter
  const tray = group(booth, -0.8, 1.08, 0.4); add(box(0.5, 0.08, 0.36), toon('#5b8bd6'), 0, 0.04, 0, tray); add(box(0.5, 0.12, 0.02), toon('#5b8bd6'), 0, 0.1, 0.17, tray); const traySign = sign(tray, 'INBOX', 0.4, 0.12, { bg: '#ffffff', fg: '#2f6fd6', ph: 307 }); traySign.position.set(0, 0.11, 0.19);
  const hour = group(booth, 0.75, 1.08, 0.4); reg('hourglass', hour, 'seoul');
  { const hg = group(hour, 0, 0.3, 0); reg('hourglassSpin', hg, 'seoul'); for (const s of [-1, 1]) { add(cyl(0.16, 0.16, 0.04, 12), toon('#c8743c'), 0, s * 0.3, 0, hg); const c = add(new THREE.ConeGeometry(0.13, 0.27, 12, 1, true), toon('#d6f4ff', { transparent: true, opacity: 0.55, side: THREE.DoubleSide }), 0, s * 0.14, 0, hg, { cast: false }); c.rotation.x = s > 0 ? 0 : Math.PI; } for (const a of [0, 2.1, 4.2]) add(cyl(0.015, 0.015, 0.6, 5), toon('#c8743c'), Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15, hg); add(new THREE.ConeGeometry(0.09, 0.1, 10), toon('#ffcf3f'), 0, -0.23, 0, hg); }
  const sign24 = sign(booth, '24 HOURS', 0.9, 0.3, { bg: '#ffcf3f', fg: '#2e211d', radius: 30, border: '#2e211d', borderW: 12, ph: 341 }); sign24.position.set(0.8, 1.75, 0.4); reg('sign24', sign24, 'seoul');
  OBJ.boothPieces = pieces;
  // "1ST MATCH FREE" banner over the wall (drops in)
  const free = group(S, 0, 5.2, 0.55); reg('freeBanner', free, 'seoul');
  const fb = sign(free, ['YOUR 1ST', 'MATCH', 'IS FREE!'], 2.4, 1.6, { bg: '#ffcf3f', fg: '#e0335a', stroke: '#ffffff', strokeW: 16, radius: 60, border: '#e0335a', borderW: 24, ph: 317 });
  for (const s of [-1, 1]) add(cyl(0.02, 0.02, 2.4, 5), toon('#2a2530'), s * 1.1, 2.0, 0, free);
  const comments = group(S, 0, 4.8, 0.6); reg('comments', comments, 'seoul');
  { const b = sign(comments, ['MORE DETAILS', 'IN THE', 'COMMENTS'], 2.3, 1.4, { bg: '#ffffff', fg: '#2f6fd6', radius: 60, border: '#2e211d', borderW: 20, ph: 328, round: 0.25, d: 0.18 }); const tail = add(new THREE.ConeGeometry(0.22, 0.45, 3), toon('#ffffff'), -0.6, -0.86, 0, comments); tail.rotation.z = Math.PI; const ar = group(comments, 1.5, -0.35, 0); reg('commentArrow', ar, 'seoul'); add(box(0.18, 0.5, 0.12), toon('#e0335a'), 0, 0.15, 0, ar); add(new THREE.ConeGeometry(0.28, 0.35, 4), toon('#e0335a'), 0, -0.25, 0, ar).rotation.x = Math.PI; }
  // tape measure for "nothing to do with distance" (over the wall top)
  const tape = group(S, 0, 3.3, 0); reg('tape', tape, 'seoul');
  { add(rbox(0.36, 0.36, 0.16, 0.08), toon('#ffcf3f'), 0, 0, 1.15, tape).rotation.y = Math.PI / 2; const strip = add(box(0.12, 0.012, 1), texM(textCanvas('', { w: 64, h: 512, bg: '#ffe14f', paint: (g) => { g.fillStyle = '#2e211d'; for (let i = 0; i < 32; i++) g.fillRect(0, i * 16, i % 4 ? 18 : 40, 3); } }), 1, 1), 0, 0, 0, tape); reg('tapeStrip', strip, 'seoul'); }
  const distSign = sign(S, ['DISTANCE:', '2 METERS'], 1.7, 0.75, { bg: '#ffffff', fg: '#2f6fd6', radius: 50, border: '#2e211d', borderW: 16, ph: 452 }); distSign.position.set(1.2, 4.1, 0); reg('distSign', distSign, 'seoul');
  const distX = sign(S, 'NOT THE PROBLEM', 1.9, 0.36, { bg: '#e0335a', fg: '#ffffff', radius: 40, ph: 194 }); distX.position.set(1.2, 3.6, 0.06); reg('distX', distX, 'seoul');
}

// =====================================================================================
// SET 2: BEDROOM (origin BX). Back wall z=-2.5, left wall x=-3, right wall x=3. Bed top 0.55.
// =====================================================================================
export const BED = { seat: [-1.75, 0.6, -1.25], tv: [2.75, 1.15, 0.1], win: [1.4, 1.65, -2.5], clock: [-0.35, 2.1, -2.44] };
{
  const S = SETS.bed;
  const wallM = texM(wallpaper(3, '#c7b5f2', '#e9dcff', 'star'), 3, 1.4), wallM2 = texM(wallpaper(5, '#f5bfd3', '#ffe0ec', 'heart'), 3, 1.4);
  add(tbox(6.4, 0.1, 6, 1.2), texM(P.planks(31), 1, 1, '#f0c79a'), 0, -0.05, 0.4, S, { cast: false }); // floor
  const H = 2.9;
  // back wall with a window hole x in [0.6,2.2], y in [0.95,2.35]
  add(box(3.6, H, 0.15), wallM, -1.2, H / 2, -2.55, S);
  add(box(0.8, H, 0.15), wallM, 2.6, H / 2, -2.55, S);
  add(box(1.6, 0.95, 0.15), wallM, 1.4, 0.475, -2.55, S);
  add(box(1.6, H - 2.35, 0.15), wallM, 1.4, 2.35 + (H - 2.35) / 2, -2.55, S);
  add(box(0.15, H, 6), wallM2, -3.05, H / 2, 0.4, S); add(box(0.15, H, 6), wallM2, 3.05, H / 2, 0.4, S);
  for (const [x, z, w, d] of [[0, -2.46, 6, 0.04], [-2.96, 0.4, 0.04, 6], [2.96, 0.4, 0.04, 6]]) { add(box(w, 0.14, d), toon('#ffffff'), x, 0.07, z, S); add(box(w, 0.1, d), toon('#ffffff'), x, H - 0.05, z, S); }
  // window frame, mullions, sill, curtains
  const fr = toon('#ffffff');
  add(box(1.7, 0.1, 0.2), fr, 1.4, 0.95, -2.48, S); add(box(1.8, 0.08, 0.32), fr, 1.4, 0.91, -2.4, S); add(box(1.7, 0.1, 0.2), fr, 1.4, 2.35, -2.48, S);
  for (const x of [0.6, 1.4, 2.2]) add(box(0.08, 1.45, 0.14), fr, x, 1.65, -2.52, S); add(box(1.6, 0.06, 0.12), fr, 1.4, 1.65, -2.52, S);
  { const b = group(S, 1.0, 0.98, -2.33); reg('sillBird', b, 'bed'); add(sph(0.08, 10, 8), toon('#5bb8f0'), 0, 0.06, 0, b).scale.set(1.3, 1, 1); add(sph(0.055, 8, 6), toon('#5bb8f0'), 0.09, 0.13, 0, b); add(new THREE.ConeGeometry(0.02, 0.06, 6), toon('#ffb13f'), 0.16, 0.12, 0, b).rotation.z = -Math.PI / 2; add(box(0.1, 0.015, 0.08), toon('#3f8fd1'), -0.02, 0.09, 0.05, b); }
  const curt = toon('#ff8fb3'); const curtains = [];
  for (const s of [-1, 1]) { const g = group(S, 1.4 + s * 1.05, 0, -2.35); for (let i = 0; i < 4; i++) add(cyl(0.07, 0.09, 1.9, 8), curt, (i - 1.5) * 0.11, 1.45, 0, g); curtains.push(g); }
  add(cyl(0.025, 0.025, 2.6, 6), toon('#c8a05a'), 1.4, 2.45, -2.35, S).rotation.z = Math.PI / 2;
  ANIM.push((f) => curtains.forEach((g, i) => { g.rotation.z = Math.sin(f * 0.05 + i) * 0.015; }));
  // outside: city at night / morning
  const out = group(S, 1.4, 0, -9); reg('outside', out, 'bed');
  const nightWin = [], rr = rng(51);
  for (let i = 0; i < 9; i++) { const h = 3 + rr() * 9, w = 1.6 + rr() * 1.6, x = -8 + i * 2.1, z = -rr() * 6; const b = add(box(w, h, 1.6), toon(['#5a4fa0', '#4a5fa8', '#6a4f98'][i % 3]), x, h / 2 - 1, z, out, { cast: false }); for (let k = 0; k < 10; k++) { const wm = add(box(0.22, 0.3, 0.02), glow('#ffd86a'), x - w / 2 + 0.3 + (k % 3) * (w - 0.6) / 2, 0.4 + Math.floor(k / 3) * 1.1, z + 0.81, out, { cast: false }); nightWin.push(wm); } }
  const moon = add(sph(0.9, 16, 12), glow('#fff6d0'), 3.2, 7.5, -10, out, { cast: false }); reg('moon', moon, 'bed');
  const stars = []; for (let i = 0; i < 22; i++) { const s = add(new THREE.OctahedronGeometry(0.09), glow('#ffffff'), -9 + rr() * 18, 4 + rr() * 6, -12, out, { cast: false }); stars.push(s); }
  OBJ.nightWin = nightWin; OBJ.stars = stars;
  const dayWin = toon('#9fc4ee'), lit = glow('#ffd86a');
  ANIM.push((f, st) => { const m = st.morning || 0; nightWin.forEach((w, i) => { w.material = m > 0.5 + (i % 5) * 0.08 ? dayWin : lit; }); stars.forEach((s, i) => { s.visible = m < 0.4; s.rotation.y = f * 0.05 + i; s.scale.setScalar(0.7 + 0.5 * Math.abs(Math.sin(f * 0.15 + i))); }); });
  // bed
  const bed = group(S, -1.9, 0, -1.35);
  add(box(1.75, 0.3, 2.35), toon('#e8b98a'), 0, 0.2, 0, bed); add(box(1.65, 0.2, 2.2), toon('#ffffff'), 0, 0.45, 0, bed);
  const duvet = add(rbox(1.8, 0.2, 1.6, 0.08), texM(knit(7, '#ffd6e4', '#ff7aa8'), 2, 2), 0, 0.6, 0.38, bed);
  const hb = add(box(1.85, 1.2, 0.12), toon('#f7a8c4'), 0, 0.9, -1.15, bed); add(cyl(0.93, 0.93, 0.12, 24, 1), toon('#f7a8c4'), 0, 1.45, -1.15, bed).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const p = add(sph(0.38, 14, 10), toon(s < 0 ? '#ffffff' : '#cfe8ff'), s * 0.42, 0.72, -0.85, bed); p.scale.set(1, 0.42, 0.6); }
  // plush bear
  { const b = group(bed, 0.62, 0.62, -0.3); const c = toon('#c88a5a'); add(sph(0.16, 12, 9), c, 0, 0.12, 0, b); add(sph(0.12, 12, 9), c, 0, 0.34, 0, b); for (const s of [-1, 1]) { add(sph(0.05, 8, 6), c, s * 0.09, 0.44, 0, b); add(sph(0.06, 8, 6), c, s * 0.15, 0.08, 0.06, b); } add(sph(0.045, 8, 6), toon('#f2d6b8'), 0, 0.32, 0.1, b); reg('bear', b, 'bed'); }
  // the cat (3D): body, head, ears, tail swishing
  { const c = group(S, -1.4, 0.6, -0.45); reg('cat', c, 'bed'); const m = toon('#ffb35c'), w = toon('#ffffff');
    const body = add(sph(0.2, 14, 10), m, 0, 0.12, 0, c); body.scale.set(1.4, 0.8, 1); add(sph(0.13, 14, 10), m, 0.26, 0.2, 0, c); for (const s of [-1, 1]) add(new THREE.ConeGeometry(0.05, 0.09, 6), m, 0.28, 0.33, s * 0.07, c); add(sph(0.06, 8, 6), w, 0.36, 0.17, 0, c);
    const head = c.children[1]; const tail = group(c, -0.26, 0.12, 0); add(cyl(0.03, 0.04, 0.34, 6), m, 0, 0.16, 0, tail); OBJ.catTail = tail; OBJ.catHead = head;
    for (const s of [-1, 1]) add(sph(0.018, 6, 4), toon('#2e211d'), 0.38, 0.22, s * 0.05, c, { cast: false }); for (let i = 0; i < 3; i++) add(box(0.06, 0.02, 0.2), toon('#e08a3c'), -0.1 + i * 0.1, 0.22, 0, c).rotation.y = 0.2; }
  // nightstand + lamp + ramen + tissues + alarm clock
  { const g = group(S, -0.55, 0, -2.15); add(box(0.6, 0.6, 0.5), toon('#f2d7b8'), 0, 0.3, 0, g); add(box(0.5, 0.2, 0.02), toon('#e8c49c'), 0, 0.38, 0.26, g); add(sph(0.025, 6, 4), toon('#c88a5a'), 0, 0.38, 0.28, g);
    add(cyl(0.08, 0.1, 0.3, 10), toon('#7fd1c8'), -0.15, 0.75, 0, g); const shade = add(cyl(0.12, 0.2, 0.22, 12, 1), toon('#fff3c4'), -0.15, 0.98, 0, g); add(sph(0.06, 8, 6), glow('#fff2a8'), -0.15, 0.92, 0, g, { cast: false });
    add(cyl(0.07, 0.06, 0.12, 12), toon('#ffffff'), 0.12, 0.66, 0.05, g); add(cyl(0.072, 0.072, 0.02, 12), toon('#e0335a'), 0.12, 0.73, 0.05, g); for (const s of [-1, 1]) add(cyl(0.006, 0.006, 0.22, 4), toon('#e8c070'), 0.12 + s * 0.02, 0.8, 0.05, g).rotation.z = 0.3;
    add(box(0.16, 0.1, 0.1), toon('#ff8fb3'), 0.15, 0.65, -0.13, g); add(sph(0.05, 6, 4), toon('#ffffff'), 0.15, 0.72, -0.13, g); }
  // wall clock
  { const g = group(S, BED.clock[0], BED.clock[1], BED.clock[2]); reg('clock', g, 'bed');
    const fc = textCanvas('', { w: 512, h: 512, paint: (gg) => { gg.fillStyle = '#ffffff'; gg.beginPath(); gg.arc(256, 256, 250, 0, 7); gg.fill(); gg.fillStyle = '#2e211d'; gg.font = `64px ${LI}`; gg.textAlign = 'center'; gg.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI; gg.fillText(String(i), 256 + Math.cos(a) * 190, 256 + Math.sin(a) * 190); } for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; gg.fillRect(256 + Math.cos(a) * 232 - 3, 256 + Math.sin(a) * 232 - 3, 6, 6); } } });
    const face = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(fc) }); face.map.repeat.set(1, 1);
    const disc = add(cyl(0.34, 0.34, 0.05, 32), [toon('#e0335a'), face, toon('#e0335a')], 0, 0, 0, g); disc.rotation.x = Math.PI / 2;
    // CylinderGeometry cap uv already 0..1 on the +y cap; rotate so +y faces +z
    add(new THREE.TorusGeometry(0.34, 0.035, 8, 32), toon('#e0335a'), 0, 0, 0.02, g);
    const hh = group(g, 0, 0, 0.04), mh = group(g, 0, 0, 0.05), sh = group(g, 0, 0, 0.06);
    add(box(0.035, 0.16, 0.012), toon('#2e211d'), 0, 0.07, 0, hh); add(box(0.025, 0.25, 0.012), toon('#2e211d'), 0, 0.11, 0, mh); add(box(0.01, 0.27, 0.01), toon('#e0335a'), 0, 0.1, 0, sh); add(sph(0.025, 8, 6), toon('#2e211d'), 0, 0, 0.07, g);
    reg('clockH', hh, 'bed'); reg('clockM', mh, 'bed'); reg('clockS', sh, 'bed'); }
  // calendar (pages tear off)
  { const g = group(S, 0.05, 1.55, -2.45); reg('calendar', g, 'bed'); add(box(0.42, 0.5, 0.02), toon('#ffffff'), 0, 0, 0, g); add(box(0.42, 0.12, 0.03), toon('#e0335a'), 0, 0.2, 0.005, g); OBJ.calPages = []; for (let i = 0; i < 6; i++) { const pc = textCanvas(String(22 - i), { w: 256, h: 256, bg: '#ffffff', fg: '#2e211d', size: 150 }); const pg = add(box(0.38, 0.34, 0.004), [toon('#fff'), toon('#fff'), toon('#fff'), toon('#fff'), new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(pc) }), toon('#fff')], 0, -0.05, 0.015 + i * 0.002, g, { cast: false }); pg.material[4].map.repeat.set(1, 1); OBJ.calPages.push(pg); } }
  // desk under the window + laptop + mug + plant + photo
  { const g = group(S, 1.45, 0, -2.15); add(box(1.9, 0.06, 0.62), toon('#ffffff'), 0, 0.75, 0, g); for (const s of [-1, 1]) add(box(0.06, 0.75, 0.56), toon('#f2c6d8'), s * 0.9, 0.375, 0, g); add(box(0.5, 0.5, 0.5), toon('#f2c6d8'), 0.6, 0.47, 0, g);
    const lap = group(g, -0.35, 0.78, 0.02); add(box(0.5, 0.02, 0.34), toon('#c9ced8'), 0, 0.01, 0, lap); const lid = add(box(0.5, 0.32, 0.02), toon('#c9ced8'), 0, 0.17, -0.17, lap); lid.rotation.x = -0.25; add(box(0.44, 0.27, 0.005), glow('#ffd6e4'), 0, 0.17, -0.155, lap, { cast: false }).rotation.x = -0.25;
    const mug = add(cyl(0.06, 0.055, 0.13, 12), toon('#7fd1c8'), 0.15, 0.85, 0.1, g); add(new THREE.TorusGeometry(0.04, 0.012, 6, 10), toon('#7fd1c8'), 0.21, 0.85, 0.1, g).rotation.y = Math.PI / 2;
    plantPot(g, 0.75, 0.0, 0.9, '#ffffff').position.set(0.75, 0.78, -0.05); add(box(0.16, 0.2, 0.03), toon('#ffcf3f'), 0.35, 0.88, -0.2, g).rotation.x = -0.2;
    for (let i = 0; i < 4; i++) add(box(0.06, 0.24, 0.18), toon(['#5b8bd6', '#e0507a', '#7ac74f', '#ffb13f'][i]), -0.85 + i * 0.07, 0.9, -0.15, g); OBJ.mugPos = [BX + 1.6, 0.93, -2.05]; }
  // chair
  { const g = group(S, 1.25, 0, -1.4, 0.3); add(box(0.5, 0.06, 0.5), toon('#7fd1c8'), 0, 0.48, 0, g); add(box(0.5, 0.55, 0.06), toon('#7fd1c8'), 0, 0.78, -0.24, g); add(cyl(0.03, 0.03, 0.45, 6), toon('#8a8f9a'), 0, 0.24, 0, g); add(cyl(0.25, 0.25, 0.04, 10), toon('#8a8f9a'), 0, 0.03, 0, g); add(box(0.4, 0.1, 0.3), toon('#e8e0f0'), 0, 0.56, 0, g).rotation.z = 0.2; }
  // TV on a low cabinet on the right wall (screen faces -x)
  { const g = group(S, 2.7, 0, 0.1); add(box(0.5, 0.5, 1.9), toon('#ffffff'), 0, 0.25, 0, g); for (const z of [-0.47, 0.47]) add(box(0.02, 0.36, 0.86), toon('#f2c6d8'), -0.26, 0.25, z, g);
    add(box(0.1, 0.92, 1.6), toon('#2a2530'), 0.05, 1.12, 0, g); add(box(0.08, 0.12, 0.3), toon('#2a2530'), 0.05, 0.56, 0, g);
    const scr = add(new THREE.PlaneGeometry(1.48, 0.8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), -0.006, 1.12, 0, g, { cast: false }); scr.rotation.y = -Math.PI / 2; reg('tvScreen', scr, 'bed');
    add(box(0.3, 0.14, 0.4), toon('#ffcf3f'), 0, 0.57, 0.65, g); add(sph(0.05, 6, 4), toon('#7ac74f'), 0, 0.68, 0.65, g); }
  // left wall: bookshelf, posters, banner
  { const g = group(S, -2.85, 0, 1.3); add(box(0.32, 1.7, 1.1), toon('#ffffff'), 0, 0.85, 0, g); for (let i = 0; i < 4; i++) { add(box(0.3, 0.04, 1.05), toon('#f2c6d8'), 0.02, 0.2 + i * 0.42, 0, g); for (let k = 0; k < 7; k++) add(box(0.22, 0.26 + (k % 3) * 0.04, 0.08), toon(['#5b8bd6', '#e0507a', '#7ac74f', '#ffb13f', '#7a5cd6'][(k + i) % 5]), 0.04, 0.36 + i * 0.42, -0.42 + k * 0.1, g); }
    const plush = group(g, 0.05, 1.76, 0.2); add(sph(0.12, 10, 8), toon('#ffffff'), 0, 0.1, 0, plush); for (const s of [-1, 1]) add(cyl(0.035, 0.03, 0.16, 6), toon('#ffffff'), 0, 0.26, s * 0.06, plush); }
  const poster = sign(S, '', 1.0, 1.4, { pw: 600, ph: 840, paint: (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff9fc0'); gr.addColorStop(1, '#7a5cd6'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse((i * 97) % w, (i * 151) % (h * 0.6), 8, 5, i, 0, 7); g.fill(); }
    g.save(); g.translate(200, 700); g.scale(0.62, 0.62); T.rick(g, T.KD.oppa, { expr: 'smirk', L: 'hip' }); g.restore(); g.save(); g.translate(400, 700); g.scale(0.58, 0.58); T.rick(g, T.KD.tvGirl, { expr: 'smile', R: 'hold' }); g.restore();
    g.fillStyle = '#ffffff'; g.strokeStyle = '#2e211d'; g.lineWidth = 12; g.font = `78px ${LI}`; g.textAlign = 'center'; g.strokeText('LOVE IN', w / 2, 90); g.fillText('LOVE IN', w / 2, 90); g.strokeText('SEOUL', w / 2, 170); g.fillText('SEOUL', w / 2, 170); g.fillStyle = '#ffcf3f'; g.font = `40px ${LI}`; g.fillText('EPISODE 16 · FINALE', w / 2, 800); }, frame: '#ffffff' });
  poster.position.set(-2.96, 1.75, -0.35); poster.rotation.y = Math.PI / 2;
  const banner = sign(S, '사랑해 ♥', 1.3, 0.42, { bg: '#ffffff', fg: '#e0335a', font: KO, radius: 40, border: '#e0335a', borderW: 14, ph: 323 }); banner.position.set(-2.96, 2.35, 0.95); banner.rotation.y = Math.PI / 2;
  // fairy lights over the bed (twinkle)
  const fl = []; { const pts = sag([-2.95, 2.45, -2.44], [0.3, 2.4, -2.44], 0.35, 14); tube(pts, 0.008, toon('#3a7a3a'), S, 14); pts.forEach((p, i) => { const b = add(sph(0.045, 8, 6), glow('#ffe08a'), p[0], p[1] - 0.05, p[2] + 0.03, S, { cast: false }); fl.push(b); }); }
  ANIM.push((f) => fl.forEach((b, i) => { const k = (Math.sin(f * 0.12 + i * 1.7) + 1) / 2; b.material = glow(k > 0.75 ? '#ffffff' : ['#ffe08a', '#ff9fc0', '#9fdcff', '#c7ff9f'][i % 4]); }));
  // rug, slippers, snacks, laundry, floor lamp, cushion, big plant
  add(cyl(1.1, 1.1, 0.02, 32), toon('#fff1b3'), 0.4, 0.01, 0.6, S, { cast: false }); add(cyl(0.8, 0.8, 0.022, 32), toon('#ffd6e4'), 0.4, 0.012, 0.6, S, { cast: false });
  for (const s of [-1, 1]) { const sl = group(S, -0.65 + s * 0.14, 0, 0.0 + s * 0.05, 0.3); add(sph(0.1, 10, 8), toon('#ffffff'), 0, 0.05, 0, sl).scale.set(0.8, 0.55, 1.4); for (const e of [-1, 1]) add(sph(0.04, 6, 4), toon('#ffffff'), e * 0.04, 0.12, 0.08, sl).scale.set(0.6, 2.2, 0.6); }
  for (let i = 0; i < 3; i++) add(box(0.22, 0.3, 0.06), toon(['#ff7a2f', '#3f8fd1', '#ffd23f'][i]), 0.9 + i * 0.25, 0.05, 1.1 + i * 0.12, S).rotation.set(-Math.PI / 2 + 0.2, 0, i);
  { const g = group(S, -2.5, 0, 2.2); add(cyl(0.3, 0.25, 0.4, 12, 1, true), toon('#c8a05a', { side: THREE.DoubleSide }), 0, 0.2, 0, g); for (let i = 0; i < 4; i++) add(sph(0.16, 8, 6), toon(['#5b8bd6', '#ffffff', '#e0507a', '#7ac74f'][i]), Math.cos(i * 1.6) * 0.12, 0.38, Math.sin(i * 1.6) * 0.12, g).scale.y = 0.5; }
  plantPot(S, 2.55, -1.7, 2.2, '#ffffff'); plantPot(S, -2.6, -0.1, 1.4, '#7fd1c8');
  { const g = group(S, 2.5, 0, 1.6); add(cyl(0.03, 0.03, 1.6, 6), toon('#2a2530'), 0, 0.8, 0, g); add(cyl(0.18, 0.2, 0.03, 12), toon('#2a2530'), 0, 0.02, 0, g); add(cyl(0.15, 0.25, 0.28, 12, 1, true), toon('#ffd6a8', { side: THREE.DoubleSide }), 0, 1.6, 0, g); add(sph(0.07, 8, 6), glow('#fff2b8'), 0, 1.55, 0, g, { cast: false }); }
  add(cyl(0.35, 0.35, 0.14, 16), toon('#7a5cd6'), 0.5, 0.07, 1.4, S);
  // the translate machine (story shows it in SH4)
  { const g = group(S, -0.45, 0, -0.55); reg('translator', g, 'bed');
    add(rbox(0.7, 0.62, 0.55, 0.08), toon('#3fbfb0'), 0, 0.42, 0, g); add(new THREE.CylinderGeometry(0.28, 0.08, 0.3, 12, 1, true), toon('#ffcf3f', { side: THREE.DoubleSide }), 0, 0.88, 0, g); add(box(0.24, 0.08, 0.3), toon('#2e8f84'), 0.38, 0.2, 0.05, g).rotation.z = -0.4;
    const gears = []; for (const [x, y, r_] of [[-0.18, 0.5, 0.12], [0.06, 0.38, 0.09], [0.2, 0.55, 0.07]]) { const ge = group(g, x, y, 0.29); add(cyl(r_, r_, 0.04, 10), toon('#ffcf3f'), 0, 0, 0, ge).rotation.x = Math.PI / 2; for (let k = 0; k < 8; k++) { const t = add(box(0.03, 0.04, 0.04), toon('#ffcf3f'), Math.cos(k * 0.785) * (r_ + 0.015), Math.sin(k * 0.785) * (r_ + 0.015), 0, ge); t.rotation.z = k * 0.785; } gears.push(ge); }
    OBJ.gears = gears; for (const [x, c] of [[-0.2, '#ff4f6f'], [0, '#ffe14f'], [0.2, '#3fe08a']]) add(sph(0.035, 8, 6), glow(c), x, 0.68, 0.28, g, { cast: false });
    const ts = sign(g, 'TRANSLATE', 0.66, 0.16, { bg: '#ffffff', fg: '#2f6fd6', radius: 20, ph: 248 }); ts.position.set(0, 0.2, 0.29);
    const crank = group(g, -0.37, 0.45, 0); add(box(0.04, 0.04, 0.2), toon('#8a8f9a'), 0, 0, 0, crank).rotation.y = Math.PI / 2; add(cyl(0.025, 0.025, 0.12, 6), toon('#e0335a'), -0.1, 0.06, 0, crank); OBJ.crank = crank; }
}

// =====================================================================================
// SET 3: APP SPACE (origin AX): giant globe, location pins, floating hearts, UI cards, match frames
// =====================================================================================
export const APP = { globe: [0, 2.2, -2.2] };
{
  const S = SETS.app;
  // globe texture (stylised continents; Korea marked)
  const [gc, gg] = cv(1024, 512);
  gg.fillStyle = '#4fb6f0'; gg.fillRect(0, 0, 1024, 512); for (let i = 0; i < 40; i++) { gg.fillStyle = 'rgba(255,255,255,.08)'; gg.fillRect(0, i * 13, 1024, 3); }
  const land = (pts, col = '#8fd16a') => { gg.fillStyle = col; gg.beginPath(); pts.forEach(([x, y], i) => (i ? gg.lineTo(x * 1024 / 360, y * 512 / 180) : gg.moveTo(x * 1024 / 360, y * 512 / 180))); gg.closePath(); gg.fill(); gg.lineWidth = 6; gg.strokeStyle = '#2e211d'; gg.stroke(); };
  // lon 0..360 (x = lon+180), lat 0..180 (y = 90-lat)
  land([[15, 20], [60, 15], [110, 25], [125, 40], [110, 60], [100, 75], [90, 70], [65, 55], [55, 40], [35, 40], [20, 30]]); // N. America
  land([[100, 80], [130, 85], [150, 100], [140, 130], [120, 150], [110, 120], [100, 95]], '#a5dc7a'); // S. America
  land([[170, 40], [200, 30], [220, 38], [205, 55], [185, 55], [175, 50]], '#9fd877'); // Europe
  land([[170, 62], [210, 60], [235, 80], [225, 115], [205, 130], [190, 105], [168, 85]], '#f2d27a'); // Africa
  land([[210, 25], [280, 18], [330, 30], [345, 45], [320, 55], [305, 70], [290, 80], [270, 70], [245, 62], [225, 55], [215, 40]], '#8fd16a'); // Asia
  land([[300, 115], [335, 110], [340, 130], [310, 135]], '#f2c06a'); // Australia
  land([[307, 52], [312, 52], [311, 60], [306, 59]], '#ff6f9a'); // Korea highlight
  gg.font = `22px ${LI}`; gg.fillStyle = '#e0335a'; gg.fillText('KOREA', 900, 160);
  const globeM = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(gc) }); globeM.map.repeat.set(1, 1);
  const globe = group(S, ...APP.globe); reg('globe', globe, 'app');
  const gm = add(sph(1.7, 48, 32), globeM, 0, 0, 0, globe); reg('globeMesh', gm, 'app');
  const ring = add(new THREE.TorusGeometry(2.05, 0.05, 8, 64), toon('#ffcf3f'), 0, 0, 0, S); ring.position.set(...APP.globe); ring.rotation.x = 1.2; reg('globeRing', ring, 'app');
  add(cyl(0.9, 1.3, 0.5, 24), toon('#7a5cd6'), APP.globe[0], 0.25, APP.globe[2], S); add(cyl(0.12, 0.12, 0.7, 8), toon('#ffcf3f'), APP.globe[0], 0.6, APP.globe[2], S);
  // pins
  const pin = (col) => { const g = new THREE.Group(); add(sph(0.18, 14, 10), toon(col), 0, 0.32, 0, g); add(new THREE.ConeGeometry(0.12, 0.3, 12), toon(col), 0, 0.12, 0, g).rotation.x = Math.PI; add(sph(0.07, 8, 6), toon('#ffffff'), 0, 0.34, 0.12, g, { cast: false }); return g; };
  const youPin = pin('#ff4f7f'); globe.add(youPin); reg('youPin', youPin, 'app');
  const youFlag = sign(youPin, 'YOU', 0.5, 0.2, { bg: '#ffffff', fg: '#e0335a', radius: 30, ph: 410 }); youFlag.position.set(0, 0.68, 0);
  const locCard = sign(S, ['LOCATION:', 'KOREA ✓'], 1.6, 0.6, { bg: '#ffffff', fg: '#e0335a', radius: 50, border: '#2e211d', borderW: 16, ph: 384, round: 0.12, d: 0.1 }); locCard.position.set(0.7, 4.75, -1.3); reg('locCard', locCard, 'app');
  const locOld = sign(S, ['LOCATION:', 'HOME'], 1.6, 0.6, { bg: '#ffffff', fg: '#5b6070', radius: 50, border: '#2e211d', borderW: 16, ph: 384, round: 0.12, d: 0.1 }); locOld.position.set(0.7, 4.75, -1.3); reg('locOld', locOld, 'app');
  // match frames + "IT'S A MATCH!"
  const frame = (name, who, col) => { const g = new THREE.Group(); S.add(g); const c = textCanvas('', { w: 512, h: 640, bg: '#ffffff', paint: (gg2) => { gg2.fillStyle = col; gg2.fillRect(30, 30, 452, 470); gg2.save(); gg2.translate(256, 1000); gg2.scale(1.1, 1.1); T.rick(gg2, T.KD[who], { expr: 'beam' }); gg2.restore(); gg2.fillStyle = '#ffffff'; gg2.fillRect(0, 500, 512, 140); gg2.fillStyle = '#2e211d'; gg2.font = `76px ${LI}`; gg2.textAlign = 'center'; gg2.fillText(name, 256, 590); } });
    const t = P.tex(c); t.repeat.set(1, 1); const m = add(rbox(1.0, 1.25, 0.08, 0.06), [new THREE.MeshBasicMaterial({ map: t }), toon('#ffffff')], 0, 0, 0, g); const uv = m.geometry.attributes.uv, pos = m.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + 0.5) / 1.0, (pos.getY(i) + 0.625) / 1.25); return g; };
  reg('frameYou', frame('YOU', 'haley', '#ffd6e4'), 'app'); reg('frameHim', frame('JUN-HO, 27', 'junho', '#cdeeff'), 'app');
  const match = sign(S, ["IT'S A", 'MATCH!'], 2.1, 1.15, { bg: '#ff4f7f', fg: '#ffffff', stroke: '#2e211d', strokeW: 14, radius: 60, border: '#ffffff', borderW: 18, ph: 273, round: 0.2, d: 0.16 }); match.position.set(0, 4.3, 0); reg('matchSign', match, 'app');
  const timer = sign(S, '+10 MIN', 1.5, 0.55, { bg: '#ffcf3f', fg: '#2e211d', radius: 60, border: '#2e211d', borderW: 16, ph: 375, round: 0.14, d: 0.12 }); timer.position.set(-1.6, 4.0, -0.6); reg('timerSign', timer, 'app');
  // floating pastel islands + clouds below + stars
  for (let i = 0; i < 14; i++) { const a = i * 2.4, d = 5 + (i % 4) * 2.2; const c = group(S, Math.cos(a) * d, -1.2 - (i % 3) * 0.6, Math.sin(a) * d - 4); for (let k = 0; k < 4; k++) add(sph(0.8 + (k % 2) * 0.4, 12, 8), toon(i % 2 ? '#ffffff' : '#ffe6f2'), k * 0.7 - 1, (k % 2) * 0.3, 0, c, { cast: false }).scale.y = 0.6; }
  const floaters = []; const rr2 = rng(13);
  const heartShape = new THREE.Shape(); heartShape.moveTo(0, -0.5); heartShape.bezierCurveTo(-0.9, 0.1, -0.45, 0.75, 0, 0.32); heartShape.bezierCurveTo(0.45, 0.75, 0.9, 0.1, 0, -0.5);
  const heartGeo = new THREE.ExtrudeGeometry(heartShape, { depth: 0.18, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2, curveSegments: 8 }); heartGeo.translate(0, 0, -0.09);
  for (let i = 0; i < 16; i++) { const h = add(heartGeo, toon(['#ff4f7f', '#ff8fb3', '#ffcf3f', '#b38cff'][i % 4]), (rr2() - 0.5) * 12, 0.5 + rr2() * 6, -1 - rr2() * 9, S); h.scale.setScalar(0.25 + rr2() * 0.35); floaters.push([h, h.position.clone(), i]); }
  ANIM.push((f) => floaters.forEach(([h, p, i]) => { h.position.y = p.y + Math.sin(f * 0.05 + i) * 0.25; h.rotation.y = Math.sin(f * 0.03 + i) * 0.8; }));
  for (let i = 0; i < 40; i++) add(new THREE.OctahedronGeometry(0.06 + (i % 3) * 0.03), glow(i % 2 ? '#ffffff' : '#ffe14f'), (rr2() - 0.5) * 30, 2 + rr2() * 10, -6 - rr2() * 12, S, { cast: false });
  // UI cards floating around the globe (chat / profile shapes)
  for (let i = 0; i < 6; i++) { const card = sign(S, ['♥ ' + ['NEW MATCH', 'SAY HI!', 'ONLINE', 'SEOUL', '1 LIKE', 'NEARBY'][i]], 1.1, 0.4, { bg: '#ffffff', fg: ['#e0335a', '#2f6fd6', '#3f9f4a', '#7a5cd6', '#e09b1a', '#e0602f'][i], radius: 50, ph: 372, round: 0.1, d: 0.06 }); const a = Math.PI + 0.25 + i * (Math.PI - 0.5) / 5; card.position.set(Math.cos(a) * 3.7, 1.2 + (i % 3) * 1.5, -2.6 + Math.sin(a) * 1.4); card.rotation.y = -a * 0.3; const p0 = card.position.clone(); ANIM.push((f) => { card.position.y = p0.y + Math.sin(f * 0.04 + i * 2) * 0.15; }); }
}

// =====================================================================================
// 3D FX pools (all real geometry, inked): hearts, petals, confetti, sparkles, drops, puffs, ?, bubbles, cards, planes, letters
// =====================================================================================
const POOL = {};
const heartShape = new THREE.Shape(); heartShape.moveTo(0, -0.5); heartShape.bezierCurveTo(-0.9, 0.1, -0.45, 0.75, 0, 0.32); heartShape.bezierCurveTo(0.45, 0.75, 0.9, 0.1, 0, -0.5);
const GEO = {
  heart: (() => { const g = new THREE.ExtrudeGeometry(heartShape, { depth: 0.2, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -0.1); return g; })(),
  petal: (() => { const g = new THREE.SphereGeometry(0.5, 8, 6); g.scale(1, 0.22, 0.7); return g; })(),
  confetti: new THREE.BoxGeometry(1, 0.08, 0.6),
  spark: new THREE.OctahedronGeometry(0.5),
  drop: (() => { const g = new THREE.SphereGeometry(0.5, 10, 8); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0) { const k = 1 - y / 0.5 * 0.8; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, y * 1.6); } } g.computeVertexNormals(); return g; })(),
  puff: new THREE.IcosahedronGeometry(0.5, 1),
  ball: new THREE.SphereGeometry(0.5, 12, 8),
  qmark: (() => { const s = new THREE.Shape(); s.absarc(0, 0.25, 0.25, Math.PI * 0.95, -Math.PI * 0.45, true); s.lineTo(0.06, -0.15); s.lineTo(0.06, -0.3); s.lineTo(-0.06, -0.3); s.lineTo(-0.06, -0.1); s.absarc(0, 0.25, 0.13, -Math.PI * 0.45, Math.PI * 0.95, false); const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1, curveSegments: 10 }); g.translate(0, 0, -0.06); return g; })(),
  plane: (() => { const g = new THREE.BufferGeometry(); const v = new Float32Array([0, 0, 0.5, -0.4, 0, -0.4, 0, 0.02, -0.3, 0, 0, 0.5, 0, 0.02, -0.3, 0.4, 0, -0.4, 0, 0, 0.5, 0, -0.15, -0.3, 0, 0.02, -0.3]); g.setAttribute('position', new THREE.BufferAttribute(v, 3)); g.computeVertexNormals(); return g; })(),
  tumble: new THREE.TorusKnotGeometry(0.35, 0.03, 64, 5, 3, 7),
  knot: new THREE.TorusKnotGeometry(0.3, 0.035, 90, 6, 5, 7),
  zero: new THREE.TorusGeometry(0.35, 0.12, 10, 24),
  cube: new THREE.BoxGeometry(1, 1, 1),
  ring: new THREE.TorusGeometry(0.5, 0.04, 6, 32),
};
/** text-faced objects (bubbles/cards/icons) are cached per text */
const TCACHE = {};
function bubbleGeo(w, h) { const k = w + 'x' + h; if (TCACHE[k]) return TCACHE[k]; const s = new THREE.Shape(), r = Math.min(0.12, h * 0.4), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w * 0.22, y); s.lineTo(x + w * 0.1, y - h * 0.35); s.lineTo(x + w * 0.38, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, -0.03); const uv = g.attributes.uv, pos = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h); return (TCACHE[k] = g); }
function textMat(key, make) { if (TCACHE['m' + key]) return TCACHE['m' + key]; const t = P.tex(make()); t.repeat.set(1, 1); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return (TCACHE['m' + key] = new THREE.MeshBasicMaterial({ map: t })); }
function getPool(type, i) { const p = POOL[type] || (POOL[type] = []); if (!p[i]) { const m = new THREE.Mesh(GEO[type] || GEO.cube, toon('#ffffff')); m.castShadow = false; m.receiveShadow = false; scene.add(m); p[i] = m; } return p[i]; }
const used = {};
/** fx item: {type, p:[x,y,z], r:[x,y,z], s (number|[x,y,z]), c:color, text, w, h, bg, fg, glow:true} */
export function placeFX(list) {
  for (const k in used) used[k] = 0;
  for (const it of list) {
    const type = it.text != null ? (it.type === 'card' ? 'tcard' : it.type === 'icon' ? 'ticon' : 'bubble') : it.type;
    const i = used[type] = (used[type] || 0); used[type]++;
    const m = getPool(type, i);
    if (type === 'bubble' || type === 'tcard' || type === 'ticon') {
      const w = it.w ?? 1.2, h = it.h ?? 0.45, key = [type, it.text, w, h, it.bg, it.fg].join('|');
      if (m.userData.key !== key) {
        m.userData.key = key;
        m.geometry = type === 'bubble' ? bubbleGeo(w, h) : rbox(w, h, 0.05, Math.min(0.1, h * 0.25));
        if (type !== 'bubble') { const uv = m.geometry.attributes.uv, pos = m.geometry.attributes.position; for (let j = 0; j < uv.count; j++) uv.setXY(j, (pos.getX(j) + w / 2) / w, (pos.getY(j) + h / 2) / h); }
        const face = textMat(key, () => textCanvas(it.text.split('\n'), { w: 1024, h: Math.round(1024 * h / w), bg: it.bg ?? '#ffffff', fg: it.fg ?? '#2e211d', font: it.font ?? "'Lilita One', 'Noto Color Emoji', sans-serif", paint: it.paint, radius: 0 }));
        m.material = [face, toon(it.side ?? it.bg ?? '#ffffff')];
      }
    } else { m.material = it.glow ? glow(it.c ?? '#ffffff') : toon(it.c ?? '#ffffff'); }
    m.visible = true; m.position.set(...it.p); m.rotation.set(...(it.r || [0, 0, 0])); const s = it.s ?? 1; Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s);
    m.userData.set = it.set;
  }
  for (const k in POOL) POOL[k].forEach((m, i) => { if (i >= (used[k] || 0)) m.visible = false; });
}


// ---------- story-driven animators for unregistered parts ----------
ANIM.push((f, st) => {
  const o = st.objs || {};
  // translate machine gears + crank always turn
  if (OBJ.gears) OBJ.gears.forEach((g, i) => { g.rotation.z = f * (i % 2 ? -0.18 : 0.14) * (o._gears != null ? 2.2 : 1); });
  if (OBJ.crank) OBJ.crank.rotation.x = f * 0.25;
  // calendar pages: torn index k flies off the front page (5-k)
  if (OBJ.calPages) OBJ.calPages.forEach((pg, i) => { if (!pg.userData.home) pg.userData.home = pg.position.clone(); const h = pg.userData.home; pg.position.copy(h); pg.rotation.set(0, 0, 0); pg.visible = true;
    const u = o._cal ? o._cal[5 - i] : undefined; if (u == null) return; if (u > 1.3) { pg.visible = false; return; }
    pg.position.set(h.x + u * 0.9, h.y + u * 0.35 - u * u * 1.6, h.z + u * 0.8); pg.rotation.set(u * 2.2, u * 3.1, u * 1.4); });
  // booth pieces fly in and stack
  if (OBJ.boothPieces) OBJ.boothPieces.forEach((m) => { const h = m.userData.home, k = m.userData.k; if (!m.userData.r0) m.userData.r0 = m.rotation.clone();
    m.position.copy(h); m.rotation.copy(m.userData.r0); m.visible = true;
    if (o.boothPieces == null) return; const t0 = 1240 + k * 2.2, u = (o.boothPieces - t0) / 9;
    if (u <= 0) { m.visible = false; return; } if (u >= 1) return;
    const e = 1 - Math.pow(1 - u, 3), off = [Math.sin(k * 2.3) * 3.2, 4.5 + (k % 3) * 1.2, Math.cos(k * 1.7) * 2.5];
    m.position.set(h.x + off[0] * (1 - e), h.y + off[1] * (1 - e), h.z + off[2] * (1 - e)); m.rotation.set(m.userData.r0.x + (1 - e) * 3, m.userData.r0.y + (1 - e) * 2, m.userData.r0.z + (1 - e) * 1.5); });
});

// x-ray wall (hook diagram): blocks go glassy, drop their ink so the people behind read through
ANIM.push((f, st) => { const xr = st.xray || 0, m = OBJ.blockMat; const tr = xr > 0.01; if (m.transparent !== tr) { m.transparent = tr; m.depthWrite = !tr; m.needsUpdate = true; }
  m.opacity = 1 - 0.7 * xr; m.color.setRGB(1 - 0.35 * xr, 1 - 0.1 * xr, 1); OBJ.wallBlocks.forEach((b) => { b.userData.ndSkip = xr > 0.3; b.castShadow = xr < 0.3; }); });
// ---------- per-frame object state ----------
const tmpE = new THREE.Euler();
export function applyState(f, st) {
  for (const k in SETS) SETS[k].visible = st.sets.includes(k);
  for (const name in OBJ) { const o = OBJ[name]; if (!o || !o.userData || !o.userData.base) continue; const b = o.userData.base, s = st.objs[name];
    o.position.copy(b.p); o.rotation.copy(b.r); o.scale.copy(b.s); o.visible = b.v;
    if (s) { if (s.p) o.position.set(...s.p); if (s.dp) o.position.add(new THREE.Vector3(...s.dp)); if (s.r) o.rotation.set(...s.r); if (s.s != null) (Array.isArray(s.s) ? o.scale.set(...s.s) : o.scale.setScalar(s.s)); if (s.v != null) o.visible = s.v; } }
  ANIM.forEach((fn) => fn(f, st));
}
