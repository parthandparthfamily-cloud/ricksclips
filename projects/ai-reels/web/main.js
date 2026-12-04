// "Reel Factory" — engine page for the ai-reels video. Template: engine/web/main_template.js (ink, DOF, cards, post unchanged).
// Only the characters are 2D cards; every prop, sign carrier and FX piece below is real 3D geometry with the ink outline.
import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { TOTAL, shotAt, camAt, dofAt, lightFor, actorsAt, worldAt, CS } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 1500);
const rx = (a) => a * Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// ---------- fonts + the meta screen still ----------
try { const ff = new FontFace('Lilita', 'url(fonts/LilitaOne.ttf)'); await ff.load(); document.fonts.add(ff); } catch (e) { console.log('font fail'); }
const loadImg = (src) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
const metaImg = await loadImg('assets/screen.jpg');

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([96, 96, 96, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const basic = (opts) => new THREE.MeshBasicMaterial({ ...opts });
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const ctex = (w, h, fn, rx_ = 1, ry_ = 1) => { const [c, g] = cv(w, h); fn(g, w, h); return P.tex(c, rx_, ry_); };
const FONT = (px) => `${px}px Lilita, sans-serif`;
const text = (g, s, x, y, px, col, o = {}) => {
  g.font = FONT(px); g.textAlign = o.align || 'center'; g.textBaseline = 'middle';
  if (o.maxW) { const m = g.measureText(s).width; if (m > o.maxW) { px *= o.maxW / m; g.font = FONT(px); } }
  if (o.stroke) { g.lineJoin = 'round'; g.lineWidth = o.sw || px * 0.16; g.strokeStyle = o.stroke; g.strokeText(s, x, y); }
  if (o.glow) { g.shadowColor = o.glow; g.shadowBlur = o.blur || 24; }
  g.fillStyle = col; g.fillText(s, x, y); g.shadowBlur = 0;
};
const rng = P.rng;

// painted textures (our own)
const wallpaper = () => { const [c, g] = cv(512, 512), r = rng(3);
  g.fillStyle = '#4aa7a3'; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(x, 0, 30, 512); }
  for (let y = 16; y < 512; y += 64) for (let x = 16; x < 512; x += 64) { g.fillStyle = 'rgba(255,240,200,0.22)'; g.beginPath(); g.ellipse(x + ((y / 64) % 2) * 32, y, 6, 9, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(20,60,60,${0.04 + r() * 0.05})`; g.fillRect(r() * 512, r() * 512, 2, 2); }
  return c; };
const wainscot = () => { const [c, g] = cv(512, 256), r = rng(9);
  g.fillStyle = '#9a5e3a'; g.fillRect(0, 0, 512, 256);
  for (let x = 0; x < 512; x += 128) { g.fillStyle = '#8a5232'; g.fillRect(x + 14, 24, 100, 200); g.strokeStyle = '#5e3420'; g.lineWidth = 5; g.strokeRect(x + 14, 24, 100, 200); g.strokeStyle = 'rgba(255,220,170,0.35)'; g.lineWidth = 3; g.strokeRect(x + 20, 30, 88, 188); }
  for (let k = 0; k < 60; k++) { g.strokeStyle = `rgba(60,30,15,${0.15 + r() * 0.2})`; g.lineWidth = 1 + r() * 2; g.beginPath(); const y = r() * 256; g.moveTo(0, y); g.lineTo(512, y + r() * 8 - 4); g.stroke(); }
  return c; };
const ceilingTex = () => { const [c, g] = cv(256, 256); g.fillStyle = '#f2ead8'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(150,120,90,0.35)'; g.lineWidth = 3; for (let x = 0; x < 256; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } return c; };
const rugTex = (a, b, c3) => { const [c, g] = cv(512, 512); g.fillStyle = a; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 6; k++) { g.strokeStyle = k % 2 ? b : c3; g.lineWidth = 18; g.beginPath(); g.arc(256, 256, 60 + k * 34, 0, 7); g.stroke(); }
  for (let i = 0; i < 16; i++) { const a2 = i / 16 * 6.283; g.fillStyle = c3; g.beginPath(); g.ellipse(256 + Math.cos(a2) * 240, 256 + Math.sin(a2) * 240, 10, 10, 0, 0, 7); g.fill(); }
  return c; };
const buildingTex = (base, seed) => { const [c, g] = cv(256, 512), r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, 256, 512);
  for (let y = 18; y < 512; y += 52) for (let x = 16; x < 256; x += 48) { const lit = r() < 0.25; g.fillStyle = lit ? '#fff3c4' : '#3d5a78'; g.fillRect(x, y, 28, 34); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x + 3, y + 3, 8, 28); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3; g.strokeRect(x, y, 28, 34); }
  return c; };

const M = {
  floor: toon({ map: P.tex(P.planks(11), 3, 2.2) }),
  wall: toon({ map: P.tex(wallpaper(), 1, 1) }),
  wain: toon({ map: P.tex(wainscot(), 1, 1) }),
  ceil: toon({ map: P.tex(ceilingTex(), 6, 4) }),
  trim: toon({ color: '#f4ede0' }), beam: toon({ color: '#7a4b2c' }), wood: toon({ color: '#a8703f' }), woodD: toon({ color: '#6b4426' }),
  dark: toon({ color: '#2b2a33' }), metal: toon({ color: '#9aa3ad' }), metalD: toon({ color: '#5d646e' }), black: toon({ color: '#24232b' }),
  white: toon({ color: '#f3f1ec' }), red: toon({ color: '#d8423a' }), orange: toon({ color: '#f08a24' }), yellow: toon({ color: '#f6c63c' }),
  green: toon({ color: '#4f9a3e' }), leaf: toon({ color: '#3f8f3a' }), leaf2: toon({ color: '#5fae45' }), pot: toon({ color: '#c96a3e' }),
  purple: toon({ color: '#7b4fa3' }), teal: toon({ color: '#2a9d8f' }), blue: toon({ color: '#3a76c4' }), pink: toon({ color: '#e86a9a' }),
  card: toon({ color: '#c79a62' }), tape: toon({ color: '#e8d6a8' }), cork: toon({ color: '#b98a55' }), silver: toon({ color: '#c9ced6' }),
  robot: toon({ color: '#eef2f4' }), robotT: toon({ color: '#2aa3a0' }), grey: toon({ color: '#7d8590' }),
  fish: toon({ color: '#ff8a2a' }), glass: toon({ color: '#cfeefa', transparent: true, opacity: 0.32 }), water: toon({ color: '#7fd0ee', transparent: true, opacity: 0.45 }),
  steam: toon({ color: '#ffffff', transparent: true, opacity: 0.75 }), outside: toon({ color: '#8fb66a' }),
};

// ---------- ink / normal-depth contract (unchanged) ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = opts.recv ?? true; parent.add(m); return m;
};
const grp = (x = 0, y = 0, z = 0, parent = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt, rb, h, n = 18) => new THREE.CylinderGeometry(rt, rb, h, n);
const sph = (r, a = 18, b = 12) => new THREE.SphereGeometry(r, a, b);
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};
const rrShape = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
const extrude = (shape, d, bev = 0.012) => { const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.001, d - 2 * bev), bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -(d - 2 * bev) / 2); return g; };
const rbox = (w, h, d, r = 0.05, bev = 0.015) => extrude(rrShape(w - 2 * bev, h - 2 * bev, r), d, bev);
const plane = (w, h, mat, x, y, z, parent = scene, ry = 0) => { const m = add(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const starShape = (r0, r1, n = 5) => { const s = new THREE.Shape(); for (let k = 0; k < n * 2; k++) { const r = k % 2 ? r1 : r0, a = k * Math.PI / n + Math.PI / 2; k ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; };
const heartShape = (k) => { const s = new THREE.Shape(); s.moveTo(0, -0.9 * k); s.bezierCurveTo(-0.2 * k, -0.6 * k, -1.0 * k, -0.25 * k, -1.0 * k, 0.25 * k); s.bezierCurveTo(-1.0 * k, 0.75 * k, -0.35 * k, 0.95 * k, 0, 0.5 * k); s.bezierCurveTo(0.35 * k, 0.95 * k, 1.0 * k, 0.75 * k, 1.0 * k, 0.25 * k); s.bezierCurveTo(1.0 * k, -0.25 * k, 0.2 * k, -0.6 * k, 0, -0.9 * k); return s; };
const checkShape = (k) => { const s = new THREE.Shape(); s.moveTo(-0.9 * k, 0.05 * k); s.lineTo(-0.55 * k, 0.4 * k); s.lineTo(-0.2 * k, 0.05 * k); s.lineTo(0.65 * k, 0.9 * k); s.lineTo(1.0 * k, 0.55 * k); s.lineTo(-0.2 * k, -0.65 * k); s.closePath(); return s; };
const arrowShape = (k) => { const s = new THREE.Shape(); s.moveTo(-0.3 * k, 1 * k); s.lineTo(0.3 * k, 1 * k); s.lineTo(0.3 * k, 0.1 * k); s.lineTo(0.7 * k, 0.1 * k); s.lineTo(0, -0.9 * k); s.lineTo(-0.7 * k, 0.1 * k); s.lineTo(-0.3 * k, 0.1 * k); s.closePath(); return s; };
const tube = (pts, r, mat, parent = scene) => { const cu = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))); return add(new THREE.TubeGeometry(cu, 40, r, 8, false), mat, 0, 0, 0, parent); };
const legBetween = (a, b, r, mat, parent) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B); const m = add(cyl(r, r, L, 8), mat, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, parent); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return m; };
const spring = (t, freq = 2.2, damp = 6) => t <= 0 ? 0 : 1 - Math.exp(-damp * t) * Math.cos(freq * 2 * Math.PI * t); // t in seconds

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor; gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// =====================================================================================
// ---------- world: THE REEL FACTORY (a loft animation studio, 2nd floor, city outside) ----------
// =====================================================================================
const RX0 = -6.5, RX1 = 6.5, WZ = -3.4, FZ = 5.8, RH = 4.6;
const room = grp();
const anim = []; // per-frame updaters (f, S)
// floor + rugs
{ const fl = add(new THREE.PlaneGeometry(RX1 - RX0, FZ - WZ), M.floor, 0, 0, (FZ + WZ) / 2, room, { cast: false }); fl.rotation.x = -Math.PI / 2;
  const rug1 = add(cyl(1.55, 1.55, 0.025, 48), toon({ map: P.tex(rugTex('#7b4fa3', '#f6c63c', '#ef7d32')) }), -3.3, 0.012, -1.0, room, { cast: false }); rug1.scale.z = 0.8;
  const rug2 = add(cyl(1.4, 1.4, 0.025, 48), toon({ map: P.tex(rugTex('#d8423a', '#f3e6c8', '#2a9d8f')) }), 1.0, 0.012, -1.1, room, { cast: false }); rug2.scale.z = 0.75; }
// back wall with two big loft windows
const WALL_T = 0.3, OPEN = [[-1.95, -0.05], [2.45, 4.35]], OY0 = 1.0, OY1 = 3.35;
const wallPiece = (x0, x1, y0, y1, z = WZ - WALL_T / 2) => add(tbox(x1 - x0, y1 - y0, WALL_T, 1.4), M.wall, (x0 + x1) / 2, (y0 + y1) / 2, z, room);
{ let x = RX0; for (const [a, b] of OPEN) { wallPiece(x, a, 0, RH); wallPiece(a, b, 0, OY0); wallPiece(a, b, OY1, RH); x = b; } wallPiece(x, RX1, 0, RH);
  // wainscot + chair rail + skirting
  add(tbox(RX1 - RX0, 0.95, 0.05, 1.3), M.wain, 0, 0.475, WZ + 0.025, room);
  add(box(RX1 - RX0, 0.07, 0.09), M.woodD, 0, 0.97, WZ + 0.045, room);
  // window frames, mullions, sills
  for (const [a, b] of OPEN) { const cx = (a + b) / 2, w = b - a;
    for (const s of [-1, 1]) add(box(0.12, OY1 - OY0 + 0.12, 0.16), M.trim, cx + s * (w / 2 + 0.0), (OY0 + OY1) / 2, WZ - 0.02, room);
    add(box(w + 0.24, 0.12, 0.16), M.trim, cx, OY1 + 0.0, WZ - 0.02, room);
    add(box(w + 0.36, 0.08, 0.32), M.trim, cx, OY0 - 0.02, WZ + 0.06, room);
    add(box(0.07, OY1 - OY0, 0.08), M.trim, cx, (OY0 + OY1) / 2, WZ - 0.1, room);
    for (const y of [OY0 + 0.78, OY0 + 1.56]) add(box(w, 0.06, 0.08), M.trim, cx, y, WZ - 0.1, room);
    // plant + tiny cactus on each sill
    const pg = grp(cx - w * 0.32, OY0 + 0.02, WZ + 0.1, room); add(cyl(0.09, 0.07, 0.16), M.pot, 0, 0.08, 0, pg); add(sph(0.12, 10, 8), M.leaf2, 0, 0.24, 0, pg).scale.set(1, 1.3, 1);
    const cg = grp(cx + w * 0.3, OY0 + 0.02, WZ + 0.1, room); add(cyl(0.07, 0.06, 0.12), M.blue, 0, 0.06, 0, cg); add(cyl(0.045, 0.05, 0.2, 10), M.green, 0, 0.2, 0, cg);
  }
}
// side + front walls, ceiling with exposed beams
add(tbox(WALL_T, RH, FZ - WZ, 1.4), M.wall, RX0 - WALL_T / 2, RH / 2, (FZ + WZ) / 2, room);
add(tbox(WALL_T, RH, FZ - WZ, 1.4), M.wall, RX1 + WALL_T / 2, RH / 2, (FZ + WZ) / 2, room);
add(tbox(RX1 - RX0, RH, WALL_T, 1.4), M.wall, 0, RH / 2, FZ + WALL_T / 2, room);
for (const s of [-1, 1]) { add(tbox(0.05, 0.95, FZ - WZ, 1.3), M.wain, s * (RX1 - 0.025), 0.475, (FZ + WZ) / 2, room); }
add(tbox(RX1 - RX0, 0.95, 0.05, 1.3), M.wain, 0, 0.475, FZ - 0.025, room);
{ const c = add(new THREE.PlaneGeometry(RX1 - RX0, FZ - WZ), M.ceil, 0, RH, (FZ + WZ) / 2, room, { cast: false }); c.rotation.x = Math.PI / 2;
  for (let z = -2.6; z < FZ; z += 1.6) add(box(RX1 - RX0, 0.24, 0.22), M.beam, 0, RH - 0.12, z, room);
  add(box(0.2, 0.2, FZ - WZ), M.beam, -2.2, RH - 0.34, (FZ + WZ) / 2, room); add(box(0.2, 0.2, FZ - WZ), M.beam, 2.2, RH - 0.34, (FZ + WZ) / 2, room);
  // ventilation duct
  const d = add(cyl(0.18, 0.18, FZ - WZ, 16), M.metal, 4.6, RH - 0.45, (FZ + WZ) / 2, room); d.rotation.x = Math.PI / 2;
}
// pendant lamps (bulbs unlit-bright), slight swing
const lamps = [];
for (const [x, z, col] of [[-3.3, -0.4, '#f6c63c'], [0.9, -0.6, '#2a9d8f'], [3.6, -0.9, '#d8423a'], [-1.2, 1.8, '#7b4fa3'], [1.6, 2.4, '#f08a24']]) {
  const g = grp(x, RH - 0.1, z, room); const L = 1.0;
  add(cyl(0.008, 0.008, L, 6), M.black, 0, -L / 2, 0, g);
  const sh = add(cyl(0.07, 0.3, 0.26, 20, 1, true), toon({ color: col, side: THREE.DoubleSide }), 0, -L - 0.08, 0, g);
  add(sph(0.075), basic({ color: '#fff6d0' }), 0, -L - 0.2, 0, g, { cast: false });
  lamps.push(g);
}
anim.push((f) => lamps.forEach((g, i) => { g.rotation.z = 0.035 * Math.sin(f * 0.06 + i * 1.7); g.rotation.x = 0.025 * Math.sin(f * 0.045 + i); }));

// ---------- outside: city skyline, trees, birds ----------
{ const r = rng(77), cols = ['#e7a77e', '#f0d9a8', '#9cc7c9', '#d98b8b', '#c7b3e0', '#f2c46d', '#a9d18e'];
  const ground = add(new THREE.PlaneGeometry(400, 400), M.outside, 0, -7, -150, scene, { cast: false }); ground.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 46; i++) {
    const x = -34 + i * 1.55 + r() * 1.2, z = -9 - r() * 26, w = 3 + r() * 3.5, d = 3 + r() * 3, h = 9 + r() * 16;
    const c = cols[i % cols.length], mat = toon({ map: P.tex(buildingTex(c, i), w / 3, h / 6) });
    const b = add(box(w, h, d), mat, x, -7 + h / 2, z, scene, { cast: false });
    add(box(w + 0.3, 0.35, d + 0.3), toon({ color: P.rng(i)() > 0.5 ? '#6b5b73' : '#8a5a44' }), x, -7 + h + 0.17, z, scene, { cast: false });
    if (r() < 0.25) { const tw = grp(x + r() - 0.5, -7 + h + 0.35, z, scene); for (const s of [-1, 1]) for (const t of [-1, 1]) legBetween([s * 0.5, 0, t * 0.5], [s * 0.4, 1.2, t * 0.4], 0.04, M.woodD, tw); add(cyl(0.7, 0.7, 1.2, 14), M.wood, 0, 1.8, 0, tw); add(new THREE.ConeGeometry(0.8, 0.6, 14), M.woodD, 0, 2.7, 0, tw); }
  }
  for (let i = 0; i < 18; i++) { const x = -20 + i * 2.4 + r(), z = -6.5 - r() * 1.5; add(cyl(0.12, 0.16, 2.6, 6), M.woodD, x, -5.7, z, scene, { cast: false }); add(sph(1.3, 10, 8), i % 2 ? M.leaf : M.leaf2, x, -3.6, z, scene, { cast: false }); }
}
// clouds (painted far billboards, as in the template)
const clouds = [];
{ const r = rng(90);
  for (let i = 0; i < 12; i++) {
    const [c, g] = cv(600, 400); const pen = new T.Pen(g); pen.ol = 0; g.translate(300, 200); g.scale(1.4, 1.2); g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = -Math.PI / 2 + (r() - 0.5) * 1.6, d = 300 + r() * 200; m.position.set(Math.cos(a) * d, 50 + r() * 110, Math.sin(a) * d); m.scale.setScalar(70 + r() * 60);
    m.userData.ndSkip = true; m.renderOrder = -1; m.userData.x0 = m.position.x; scene.add(m); clouds.push(m);
  } }
anim.push((f) => clouds.forEach((c, i) => { c.position.x = c.userData.x0 + f * (0.08 + (i % 3) * 0.03); }));
// birds (3D, flapping) crossing the windows
const birds = [];
for (let i = 0; i < 6; i++) { const g = grp(0, 0, 0, scene); const wm = toon({ color: '#3a3440', side: THREE.DoubleSide });
  add(sph(0.12, 8, 6), wm, 0, 0, 0, g).scale.set(1.6, 0.8, 0.8);
  for (const s of [-1, 1]) { const w = add(new THREE.PlaneGeometry(0.45, 0.16), wm, s * 0.22, 0, 0, g, { cast: false }); w.userData.s = s; }
  g.userData.i = i; birds.push(g); }
anim.push((f) => birds.forEach((g) => { const i = g.userData.i, t = f / 30;
  g.position.set(-14 + ((t * (2.2 + i * 0.3) + i * 4.5) % 28), 3.2 + (i % 3) * 1.1 + 0.3 * Math.sin(t * 2 + i), -11 - (i % 2) * 4);
  const fl = Math.sin(f * 0.75 + i * 2) * 0.7; g.children.slice(1).forEach((w) => { w.rotation.z = w.userData.s * fl; w.position.y = Math.abs(Math.sin(f * 0.75 + i * 2)) * 0.04; }); }));

// ---------- the whiteboard: HOW TO MAKE REELS 101 ----------
{ const g = grp(-3.4, 0, WZ + 0.06, room);
  const tex = ctex(1024, 640, (c) => { c.fillStyle = '#fbfcfa'; c.fillRect(0, 0, 1024, 640);
    for (let i = 0; i < 30; i++) { c.fillStyle = 'rgba(160,190,200,0.08)'; c.fillRect(Math.random() * 1024, Math.random() * 640, 120, 4); }
    text(c, 'HOW TO MAKE REELS 101', 50, 74, 82, '#2a5fb0', { align: 'left', maxW: 600 });
    c.strokeStyle = '#d8423a'; c.lineWidth = 7; c.beginPath(); c.moveTo(50, 128); c.bezierCurveTo(250, 118, 450, 138, 650, 122); c.stroke();
    const steps = [['1. IDEA', '#2b2a33'], ['2. AI', '#2a9d8f'], ['3. ???', '#d8423a'], ['4. VIRAL!', '#7b4fa3']];
    steps.forEach(([s, col], i) => text(c, s, 90, 200 + i * 106, 70, col, { align: 'left' }));
    // doodles: a bean-head stick figure, a film strip, a star, arrows
    c.lineWidth = 7; c.strokeStyle = '#2b2a33'; c.beginPath(); c.ellipse(760, 300, 64, 58, 0, 0, 7); c.stroke();
    c.fillStyle = '#2b2a33'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(760 + s * 20, 292, 7, 11, 0, 0, 7); c.fill(); }
    c.beginPath(); c.arc(760, 312, 26, 0.2, 2.9); c.stroke();
    c.beginPath(); c.moveTo(760, 358); c.lineTo(760, 470); c.moveTo(760, 470); c.lineTo(722, 560); c.moveTo(760, 470); c.lineTo(800, 560); c.moveTo(760, 392); c.lineTo(700, 350); c.moveTo(760, 392); c.lineTo(840, 340); c.stroke();
    c.strokeStyle = '#f08a24'; c.lineWidth = 8; c.beginPath(); c.moveTo(330, 312); c.bezierCurveTo(430, 290, 520, 320, 640, 300); c.stroke(); c.beginPath(); c.moveTo(615, 280); c.lineTo(645, 300); c.lineTo(612, 322); c.stroke();
    c.strokeStyle = '#2a9d8f'; c.lineWidth = 6; c.strokeRect(380, 430, 220, 110); for (let i = 0; i < 6; i++) { c.fillStyle = '#2a9d8f'; c.fillRect(392 + i * 35, 440, 16, 14); c.fillRect(392 + i * 35, 516, 16, 14); }
    c.fillStyle = '#f6c63c'; c.strokeStyle = '#2b2a33'; c.lineWidth = 4; c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 18 : 42, a = k * 0.628 - 1.57; c.lineTo(930 + Math.cos(a) * r, 430 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke();
  });
  add(box(2.5, 1.55, 0.06), M.metal, 0, 1.78, 0, g);
  plane(2.38, 1.44, toon({ map: tex }), 0, 1.78, 0.032, g);
  add(box(2.2, 0.05, 0.12), M.metal, 0, 0.98, 0.06, g);
  [['#d8423a', -0.6], ['#2a5fb0', -0.45], ['#2a9d8f', -0.3]].forEach(([c, x]) => { const mk = add(cyl(0.018, 0.018, 0.13, 8), toon({ color: c }), x, 1.02, 0.08, g); mk.rotation.z = Math.PI / 2; });
  add(box(0.14, 0.05, 0.06), M.dark, 0.5, 1.03, 0.08, g);
}
// neon sign REEL FACTORY over the whiteboard (flickers)
const neonMat = basic({ map: ctex(1024, 256, (c) => { c.fillStyle = '#1d2240'; c.fillRect(0, 0, 1024, 256); text(c, 'REEL FACTORY', 512, 132, 150, '#ffd1ef', { glow: '#ff4fb0', blur: 40, maxW: 940 }); text(c, 'REEL FACTORY', 512, 132, 150, '#fff2fb', { glow: '#ff4fb0', blur: 14, maxW: 940 }); }) });
{ const g = grp(-3.4, 3.05, WZ + 0.08, room); add(rbox(2.5, 0.66, 0.08, 0.08), M.dark, 0, 0, 0, g); plane(2.36, 0.58, neonMat, 0, 0, 0.045, g);
  for (const s of [-1, 1]) add(cyl(0.01, 0.01, 1.2, 6), M.black, s * 1.0, 0.9, 0, g); }
anim.push((f) => { const fl = (f % 47 === 13 || f % 61 === 30) ? 0.55 : 1; neonMat.color.setScalar(fl); });

// clock (ticking second hand) + posters + corkboard
const clockHands = [];
{ const g = grp(0.95, 3.35, WZ + 0.06, room);
  const face = ctex(256, 256, (c) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#2b2a33'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.fillRect(128 + Math.cos(a) * 100 - 5, 128 + Math.sin(a) * 100 - 5, 10, 10); } });
  const m = add(cyl(0.26, 0.26, 0.06, 32), [M.red, toon({ map: face }), M.red], 0, 0, 0, g); m.rotation.x = Math.PI / 2;
  for (const [L, w, col] of [[0.15, 0.025, '#2b2a33'], [0.2, 0.018, '#2b2a33'], [0.22, 0.01, '#d8423a']]) { const p = grp(0, 0, 0.04 + clockHands.length * 0.008, g); add(box(w, L, 0.008), toon({ color: col }), 0, L / 2 - 0.03, 0, p, { cast: false }); clockHands.push(p); }
}
anim.push((f) => { const t = 10 * 3600 + 8 * 60 + f / 30; clockHands[0].rotation.z = -t / 43200 * 6.283; clockHands[1].rotation.z = -t / 3600 * 6.283; clockHands[2].rotation.z = -Math.floor(t) / 60 * 6.283; });
const poster = (x, y, w, h, fn, parent = room, z = WZ + 0.04, ry = 0) => { const g = grp(x, y, z, parent); g.rotation.y = ry; add(box(w + 0.08, h + 0.08, 0.04), M.woodD, 0, 0, 0, g); plane(w, h, toon({ map: ctex(400, Math.round(400 * h / w), fn) }), 0, 0, 0.022, g); return g; };
poster(0.7, 2.25, 0.62, 0.86, (c, w, h) => { c.fillStyle = '#1f2d5c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.fillStyle = '#fff'; c.fillRect(Math.random() * w, Math.random() * h * 0.6, 3, 3); }
  c.fillStyle = '#f8f6f2'; c.beginPath(); c.ellipse(200, 300, 90, 84, 0, 0, 7); c.fill(); c.lineWidth = 9; c.strokeStyle = '#2e211d'; c.stroke(); c.fillStyle = '#2e211d'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(200 + s * 28, 290, 9, 14, 0, 0, 7); c.fill(); } c.beginPath(); c.arc(200, 318, 30, 0.2, 2.9); c.stroke();
  text(c, 'BEAN WARS', 200, 470, 68, '#f6c63c', { stroke: '#2e211d', maxW: 360 }); text(c, 'NOW SHOWING', 200, 520, 30, '#fff'); });
poster(1.85, 2.95, 0.56, 0.74, (c, w, h) => { c.fillStyle = '#f08a24'; c.fillRect(0, 0, w, h); c.fillStyle = '#2b2a33'; c.fillRect(40, 140, 320, 170); for (let i = 0; i < 8; i++) { c.fillStyle = '#f08a24'; c.fillRect(50 + i * 40, 150, 20, 18); c.fillRect(50 + i * 40, 282, 20, 18); } c.fillStyle = '#fbe7b0'; c.fillRect(60, 180, 130, 90); c.fillRect(210, 180, 130, 90);
  text(c, '24 FPS', 200, 400, 96, '#fff', { stroke: '#2b2a33' }); text(c, 'FRAMES PER SECOND', 200, 470, 30, '#2b2a33'); });
poster(-5.35, 2.35, 0.6, 0.84, (c, w, h) => { c.fillStyle = '#2a9d8f'; c.fillRect(0, 0, w, h); c.fillStyle = '#2b2a33'; c.fillRect(90, 140, 220, 160); c.save(); c.translate(90, 140); c.rotate(-0.25); c.fillRect(0, -40, 230, 40); c.restore(); for (let i = 0; i < 5; i++) { c.fillStyle = '#fff'; c.fillRect(110 + i * 42, 170, 20, 110); }
  text(c, 'THE LAST', 200, 400, 64, '#fff', { stroke: '#1a4f49' }); text(c, 'TAKE', 200, 470, 80, '#f6c63c', { stroke: '#1a4f49' }); });
// corkboard with storyboard sketches
{ const g = grp(5.35, 1.95, WZ + 0.05, room);
  const tex = ctex(512, 384, (c) => { c.fillStyle = '#c49460'; c.fillRect(0, 0, 512, 384); for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(90,50,20,${Math.random() * 0.25})`; c.fillRect(Math.random() * 512, Math.random() * 384, 3, 3); }
    const r = rng(5); for (let i = 0; i < 6; i++) { const x = 30 + (i % 3) * 160 + r() * 10, y = 30 + Math.floor(i / 3) * 180 + r() * 10; c.save(); c.translate(x + 65, y + 70); c.rotate((r() - 0.5) * 0.2); c.fillStyle = '#fffdf4'; c.fillRect(-65, -70, 130, 140); c.strokeStyle = '#2b2a33'; c.lineWidth = 4; c.beginPath(); c.ellipse(-10 + r() * 20, -20, 24, 22, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(0, 2); c.lineTo(0, 46); c.moveTo(-28, 20); c.lineTo(28, 14); c.stroke(); c.fillStyle = ['#d8423a', '#2a9d8f', '#f6c63c'][i % 3]; c.beginPath(); c.arc(0, -64, 9, 0, 7); c.fill(); c.restore(); } });
  add(box(1.3, 1.0, 0.05), M.woodD, 0, 0, 0, g); plane(1.22, 0.92, toon({ map: tex }), 0, 0, 0.027, g); }
// tall shelf (left) with film cans, books, fishbowl, trophy
const fish = grp();
{ const g = grp(-5.6, 0, -2.85, room);
  for (const s of [-1, 1]) add(box(0.06, 2.6, 0.5), M.woodD, s * 0.6, 1.3, 0, g);
  for (const y of [0.05, 0.7, 1.35, 2.0, 2.6]) add(box(1.26, 0.05, 0.5), M.wood, 0, y, 0, g);
  const r = rng(21), cols = [M.red, M.blue, M.yellow, M.purple, M.teal, M.orange];
  for (let i = 0; i < 9; i++) add(box(0.07, 0.3 + r() * 0.12, 0.3), cols[i % 6], -0.5 + i * 0.075, 0.08 + 0.17, 0, g);
  for (let i = 0; i < 4; i++) add(cyl(0.18, 0.18, 0.05, 20), i % 2 ? M.silver : M.metalD, -0.3, 0.75 + i * 0.055, 0, g);
  for (let i = 0; i < 3; i++) add(cyl(0.16, 0.16, 0.05, 20), [M.red, M.teal, M.yellow][i], 0.3, 0.75 + i * 0.055, 0, g);
  // fishbowl with a swimming goldfish
  add(sph(0.2, 20, 14), M.glass, 0.25, 1.58, 0, g, { cast: false }); add(sph(0.17, 18, 12), M.water, 0.25, 1.55, 0, g, { cast: false });
  fish.position.set(0.25, 1.55, 0); g.add(fish); const body = add(sph(0.05, 10, 8), M.fish, 0.08, 0, 0, fish); body.scale.set(1.5, 1, 0.8); const tl = add(new THREE.ConeGeometry(0.035, 0.06, 6), M.fish, 0.0, 0, 0, fish); tl.rotation.z = -Math.PI / 2;
  // trophy
  const tg = grp(-0.3, 1.38, 0, g); add(cyl(0.08, 0.1, 0.06, 12), M.dark, 0, 0.03, 0, tg); add(cyl(0.02, 0.02, 0.12, 8), M.yellow, 0, 0.12, 0, tg); add(cyl(0.11, 0.05, 0.14, 14), M.yellow, 0, 0.25, 0, tg);
  // plant on top
  add(cyl(0.14, 0.11, 0.22, 12), M.pot, 0, 2.74, 0, g); for (let k = 0; k < 6; k++) { const l = add(sph(0.12, 8, 6), k % 2 ? M.leaf : M.leaf2, Math.cos(k) * 0.12, 2.95 + (k % 3) * 0.06, Math.sin(k) * 0.12, g); l.scale.set(0.6, 1.4, 0.6); l.rotation.z = Math.cos(k) * 0.6; }
  // boxes on the floor
  add(box(0.5, 0.36, 0.4), M.card, 0.95, 0.18, 0.2, g); add(box(0.5, 0.04, 0.12), M.tape, 0.95, 0.37, 0.2, g); add(box(0.4, 0.3, 0.36), M.card, 1.05, 0.53, 0.18, g);
}
anim.push((f) => { const a = f * 0.09; fish.children[0].position.set(Math.cos(a) * 0.08, 0.02 * Math.sin(f * 0.2), Math.sin(a) * 0.08); fish.children[1].position.set(Math.cos(a - 0.6) * 0.08, 0.02 * Math.sin(f * 0.2), Math.sin(a - 0.6) * 0.08); fish.children[0].rotation.y = -a - Math.PI / 2; fish.children[1].rotation.y = -a - Math.PI / 2; fish.children[1].rotation.x = 0.4 * Math.sin(f * 0.7); });
// right shelf + plant + speaker
{ const g = grp(5.75, 0, -2.6, room); for (const s of [-1, 1]) add(box(0.06, 1.6, 0.45), M.woodD, s * 0.45, 0.8, 0, g); for (const y of [0.05, 0.55, 1.05, 1.6]) add(box(0.96, 0.05, 0.45), M.wood, 0, y, 0, g);
  for (let i = 0; i < 5; i++) add(cyl(0.15, 0.15, 0.05, 18), [M.red, M.silver, M.teal, M.yellow, M.metalD][i], 0, 0.6 + i * 0.055, 0, g);
  add(box(0.3, 0.42, 0.28), M.dark, 0.2, 1.84, 0, g); add(cyl(0.09, 0.09, 0.02, 16), M.metalD, 0.2, 1.9, 0.15, g).rotation.x = Math.PI / 2; }
// big floor plants (foreground parallax pieces)
const plants = [];
const leafShape = (() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.13, 0.06, 0.15, 0.26, 0, 0.42); s.bezierCurveTo(-0.15, 0.26, -0.13, 0.06, 0, 0); return s; })();
const LEAF = extrude(leafShape, 0.012, 0.003);
const floorPlant = (x, z, h = 1.6, s = 1) => { const g = grp(x, 0, z, room); add(cyl(0.22 * s, 0.17 * s, 0.4 * s, 16), M.pot, 0, 0.2 * s, 0, g); add(cyl(0.24 * s, 0.24 * s, 0.05, 16), toon({ color: '#a9512f' }), 0, 0.4 * s, 0, g);
  const r = rng(Math.round(x * 100 + z * 10)); for (let k = 0; k < 11; k++) { const a = k * 2.4 + r(), hh = h * (0.5 + r() * 0.5); const st = grp(0, 0.4 * s, 0, g); st.rotation.y = a; st.rotation.z = 0.15 + r() * 0.35; legBetween([0, 0, 0], [0, hh - 0.45, 0], 0.01, M.leaf, st); const lf = add(LEAF, k % 2 ? M.leaf : M.leaf2, 0, hh - 0.47, 0, st); lf.scale.setScalar(s * (0.9 + r() * 0.5)); lf.rotation.x = -0.9 - r() * 0.5; st.userData.a = a; }
  plants.push(g); return g; };
floorPlant(-2.2, 2.7, 1.75); floorPlant(4.6, -2.75, 1.5, 0.9); floorPlant(-0.15, -2.9, 1.3, 0.8); floorPlant(5.2, 0.6, 1.7);
anim.push((f) => plants.forEach((g, i) => g.children.slice(2).forEach((st, k) => { st.rotation.y = 0.05 * Math.sin(f * 0.07 + k + i); })));
// film-strip bunting across the room (parallax at the top of frame)
const bunt = [];
for (const [z, y0, x0, x1] of [[0.9, 3.5, -6.4, 6.4], [-0.6, 3.6, -6.4, 6.4], [2.8, 3.0, -6.4, 6.4]]) {
  const g = grp(0, 0, z, room); const n = 26, cols = [M.red, M.yellow, M.teal, M.purple, M.orange, M.blue], pts = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40, x = x0 + (x1 - x0) * t; pts.push([x, y0 - 0.35 * Math.sin(Math.PI * t * 3) ** 2, 0]); }
  tube(pts, 0.006, M.black, g);
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, y = y0 - 0.35 * Math.sin(Math.PI * t * 3) ** 2; const fg = grp(x, y, 0, g); const s = new THREE.Shape(); s.moveTo(-0.11, 0); s.lineTo(0.11, 0); s.lineTo(0, -0.26); s.closePath(); add(extrude(s, 0.008, 0), cols[i % 6], 0, 0, 0, fg, { cast: false }); fg.userData.i = i; bunt.push(fg); }
}
anim.push((f) => bunt.forEach((fg) => { fg.rotation.x = 0.25 * Math.sin(f * 0.08 + fg.userData.i * 0.9); }));
// ceiling fan
const fan = grp(0.4, RH - 0.25, 1.0, room);
{ add(cyl(0.02, 0.02, 0.3, 8), M.black, 0, 0.1, 0, fan); add(cyl(0.12, 0.1, 0.12, 16), M.woodD, 0, -0.08, 0, fan); for (let k = 0; k < 4; k++) { const b = add(box(0.7, 0.015, 0.16), M.wood, Math.cos(k * 1.571) * 0.42, -0.1, Math.sin(k * 1.571) * 0.42, fan); b.rotation.y = -k * 1.571; } }
anim.push((f) => { fan.rotation.y = f * 0.16; });
// cables on the floor
tube([[-0.4, 0.02, -2.0], [-0.2, 0.02, -1.4], [0.5, 0.02, -1.3], [1.4, 0.02, -1.9], [1.6, 0.02, -2.3]], 0.018, M.black, room);
tube([[3.0, 0.02, -2.4], [2.4, 0.02, -2.0], [1.9, 0.02, -2.6], [1.0, 0.02, -3.3]], 0.016, M.dark, room);

// ---------- the vintage film camera on a tripod ----------
{ const g = grp(-1.75, 0, 2.15, room); g.rotation.y = 0.5;
  for (let k = 0; k < 3; k++) { const a = k * 2.094; legBetween([Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45], [0, 1.25, 0], 0.025, M.woodD, g); }
  add(box(0.4, 0.3, 0.55), M.black, 0, 1.45, 0, g); const lens = add(cyl(0.09, 0.11, 0.25, 16), M.metalD, 0, 1.45, 0.38, g); lens.rotation.x = Math.PI / 2;
  for (const z of [-0.14, 0.16]) { const r_ = add(cyl(0.2, 0.2, 0.06, 24), M.dark, 0, 1.78, z, g); r_.rotation.z = Math.PI / 2; }
}
// director's chair + spotlight stand + film-can stacks (foreground pieces)
{ const g = grp(0.15, 0, 0.75, room); g.rotation.y = 0.35;
  for (const s of [-1, 1]) { legBetween([s * 0.28, 0, -0.25], [s * 0.28, 0.48, 0.25], 0.02, M.wood, g); legBetween([s * 0.28, 0, 0.25], [s * 0.28, 0.48, -0.25], 0.02, M.wood, g); add(box(0.04, 0.55, 0.04), M.wood, s * 0.28, 0.75, -0.22, g); add(box(0.04, 0.04, 0.5), M.wood, s * 0.28, 0.66, 0, g); }
  add(box(0.56, 0.03, 0.48), toon({ color: '#d8423a' }), 0, 0.48, 0, g);
  const back = ctex(512, 160, (c) => { c.fillStyle = '#d8423a'; c.fillRect(0, 0, 512, 160); text(c, 'DIRECTOR', 256, 84, 96, '#fff'); });
  add(box(0.6, 0.2, 0.02), [M.red, M.red, M.red, M.red, toon({ map: back }), toon({ map: back })], 0, 0.92, -0.22, g); }
{ const g = grp(2.1, 0, 2.7, room); for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.3; legBetween([Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4], [0, 0.6, 0], 0.02, M.black, g); }
  add(cyl(0.022, 0.022, 1.2, 8), M.metalD, 0, 1.15, 0, g); const hd = grp(0, 1.8, 0, g); hd.rotation.x = 0.5; hd.rotation.y = 2.6;
  const can = add(cyl(0.16, 0.19, 0.34, 18), M.dark, 0, 0, 0, hd); can.rotation.x = Math.PI / 2; add(cyl(0.15, 0.15, 0.01, 18), basic({ color: '#fff6d8' }), 0, 0, 0.175, hd).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const d = add(box(0.02, 0.3, 0.16), M.black, s * 0.2, 0, 0.24, hd); d.rotation.y = s * 0.5; } }
for (const [x, z, n] of [[-1.45, -2.7, 5], [2.75, -0.45, 4], [-4.9, 0.6, 3]]) for (let i = 0; i < n; i++) add(cyl(0.2, 0.2, 0.06, 22), [M.silver, M.red, M.metalD, M.teal, M.yellow][i % 5], x + (i % 2) * 0.03, 0.03 + i * 0.065, z, room);

// ---------- the projector with two big film reels + the film strip feeding the phone ----------
const PROJ = new THREE.Vector3(-0.6, 0, -2.15);
const reels = [];
const stripTex = (() => { const [c, g] = cv(1024, 256); g.fillStyle = '#2a2420'; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 4; i++) { const x = i * 256; const bg = ['#8fd0ee', '#f6c63c', '#e86a9a', '#7fd28a'][i]; g.fillStyle = bg; g.fillRect(x + 18, 46, 220, 164);
    g.fillStyle = '#f8f6f2'; g.strokeStyle = '#2e211d'; g.lineWidth = 8; const hx = x + 128 + (i - 1.5) * 18, hy = 110 - Math.abs(i - 1.5) * 10; g.beginPath(); g.ellipse(hx, hy, 38, 34, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#2e211d'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(hx + s * 12, hy - 4, 5, 8, 0, 0, 7); g.fill(); } g.lineWidth = 5; g.beginPath(); g.arc(hx, hy + 8, 14, 0.2, 2.9); g.stroke();
    g.lineWidth = 7; g.beginPath(); g.moveTo(hx, hy + 34); g.lineTo(hx, hy + 84); g.moveTo(hx, hy + 50); g.lineTo(hx - 30, hy + 30 + i * 8); g.moveTo(hx, hy + 50); g.lineTo(hx + 30, hy + 60 - i * 10); g.stroke();
    for (let k = 0; k < 6; k++) { g.fillStyle = '#f3efe4'; g.fillRect(x + 12 + k * 42, 12, 22, 20); g.fillRect(x + 12 + k * 42, 224, 22, 20); } }
  const t = P.tex(c, 1, 1); return t; })();
const stripMat = toon({ map: stripTex, side: THREE.DoubleSide });
const ribbon = (pts, width) => { const cu = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))); const N = 120, L = cu.getLength(); const pos = [], uv = [], idx = []; const zf = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= N; i++) { const t = i / N, p = cu.getPointAt(t), tg = cu.getTangentAt(t), b = new THREE.Vector3().crossVectors(tg, zf); if (b.lengthSq() < 1e-4) b.set(0, 1, 0); b.normalize().multiplyScalar(width / 2);
    pos.push(p.x + b.x, p.y + b.y, p.z + b.z, p.x - b.x, p.y - b.y, p.z - b.z); uv.push(t * L / 0.5, 1, t * L / 0.5, 0); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
{ const g = grp(PROJ.x, 0, PROJ.z, room);
  for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5; legBetween([Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42], [0, 0.9, 0], 0.03, M.metalD, g); }
  add(cyl(0.3, 0.3, 0.05, 20), M.dark, 0, 0.92, 0, g);
  add(rbox(0.74, 0.44, 0.46, 0.06), toon({ color: '#5f8f7f' }), 0, 1.18, 0, g);
  add(rbox(0.5, 0.1, 0.36, 0.03), toon({ color: '#3f6b5e' }), 0, 1.43, 0, g);
  const lens = add(cyl(0.085, 0.1, 0.22, 18), M.black, 0.18, 1.16, 0.33, g); lens.rotation.x = Math.PI / 2; add(cyl(0.07, 0.07, 0.01, 18), basic({ color: '#fff3c0' }), 0.18, 1.16, 0.445, g).rotation.x = Math.PI / 2;
  const lbl = ctex(256, 96, (c) => { c.fillStyle = '#f6c63c'; c.fillRect(0, 0, 256, 96); text(c, 'REELS', 128, 50, 70, '#2b2a33'); });
  plane(0.26, 0.1, toon({ map: lbl }), -0.14, 1.2, 0.232, g);
  for (const s of [-1, 1]) { add(box(0.05, 0.55, 0.05), M.metalD, s * 0.34, 1.62, 0, g);
    const rg = grp(s * 0.36, 1.95, 0.05, g); rg.rotation.x = Math.PI / 2;
    add(cyl(0.34, 0.34, 0.03, 40), M.silver, 0, 0.035, 0, rg); add(cyl(0.34, 0.34, 0.03, 40), M.silver, 0, -0.035, 0, rg);
    add(cyl(0.26, 0.26, 0.05, 36), toon({ color: '#4a3226' }), 0, 0, 0, rg);
    for (let k = 0; k < 5; k++) { const a = k * 1.2566; add(cyl(0.07, 0.07, 0.035, 16), M.dark, Math.cos(a) * 0.19, 0.04, Math.sin(a) * 0.19, rg, { cast: false }); }
    add(cyl(0.05, 0.05, 0.1, 12), M.red, 0, 0, 0, rg);
    reels.push(rg); }
  // film strips: reel -> body loop, and the long run from the lens side out to the giant phone
  add(ribbon([[-0.36, 1.62, 0.09], [-0.2, 1.48, 0.12], [0.0, 1.42, 0.25], [0.2, 1.5, 0.12], [0.36, 1.62, 0.09]], 0.09), stripMat, 0, 0, 0, g, { cast: false });
}
const stripMat2 = toon({ map: stripTex.clone(), side: THREE.DoubleSide }); stripMat2.map.needsUpdate = true;
add(ribbon([[PROJ.x + 0.36, 1.95, PROJ.z + 0.1], [PROJ.x + 0.75, 1.75, PROJ.z + 0.35], [0.55, 1.25, -1.75], [0.95, 0.95, -1.6], [1.15, 1.2, -2.0], [1.12, 1.55, -2.25]], 0.1), stripMat2, 0, 0, 0, room, { cast: false });
anim.push((f, S) => { reels.forEach((r) => { r.rotation.y = S.reelSpin; }); stripMat.map.offset.x = -S.strip; stripMat2.map.offset.x = -S.strip; });

// ---------- the giant phone on an easel (screen = this very video) ----------
const PH = new THREE.Vector3(1.6, 0, -2.35);
const [scrC, scrG] = cv(540, 960);
const scrTex = P.tex(scrC); scrTex.wrapS = scrTex.wrapT = THREE.ClampToEdgeWrapping;
const heartIcon = (g, x, y, s, col) => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 18); g.bezierCurveTo(-4, 12, -22, 2, -22, -8); g.bezierCurveTo(-22, -20, -6, -24, 0, -12); g.bezierCurveTo(6, -24, 22, -20, 22, -8); g.bezierCurveTo(22, 2, 4, 12, 0, 18); g.fillStyle = col; g.fill(); g.lineWidth = 3; g.strokeStyle = '#1b1b22'; g.stroke(); g.restore(); };
const drawScreen = (f, likeT) => { const g = scrG; g.save();
  if (metaImg) { const z = 1.04 + 0.04 * Math.sin(f * 0.02), w = 540 * z, h = 960 * z; g.drawImage(metaImg, (540 - w) / 2 + 6 * Math.sin(f * 0.03), (960 - h) / 2, w, h); }
  else { const gr = g.createLinearGradient(0, 0, 0, 960); gr.addColorStop(0, '#6fb7ff'); gr.addColorStop(1, '#ffd38a'); g.fillStyle = gr; g.fillRect(0, 0, 540, 960); }
  const sh = g.createLinearGradient(0, 640, 0, 960); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.55)'); g.fillStyle = sh; g.fillRect(0, 640, 540, 320);
  // right-side action column
  heartIcon(g, 488, 560, 1.4 + 0.5 * likeT, likeT > 0 ? '#ff3b5c' : '#ffffff'); text(g, likeT > 0 ? '1.2M' : '1.1M', 488, 606, 26, '#fff', { stroke: '#000', sw: 4 });
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(488, 668, 26, 22, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(474, 684); g.lineTo(468, 700); g.lineTo(488, 688); g.fill(); text(g, '4.3K', 488, 712, 26, '#fff', { stroke: '#000', sw: 4 });
  g.save(); g.translate(488, 770); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-20, 10); g.lineTo(4, -14); g.lineTo(4, -4); g.lineTo(22, -4); g.lineTo(22, 6); g.lineTo(4, 6); g.lineTo(4, 16); g.closePath(); g.fill(); g.restore(); text(g, 'SHARE', 488, 800, 22, '#fff', { stroke: '#000', sw: 4 });
  text(g, '@reel.lab', 28, 860, 34, '#fff', { align: 'left', stroke: '#000', sw: 5 }); text(g, 'made with AI', 28, 902, 28, '#fff', { align: 'left', stroke: '#000', sw: 4 });
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, 948, 540, 8); g.fillStyle = '#ff3b5c'; g.fillRect(0, 948, 540 * ((f / 168) % 1), 8);
  g.fillStyle = '#111'; g.beginPath(); g.roundRect(220, 14, 100, 26, 13); g.fill();
  g.restore(); scrTex.needsUpdate = true; };
{ const g = grp(PH.x, 0, PH.z, room);
  for (const s of [-1, 1]) legBetween([s * 0.56, 0, 0.1], [s * 0.16, 2.68, -0.14], 0.03, M.wood, g); legBetween([0, 0, -0.75], [0, 2.5, -0.16], 0.03, M.wood, g);
  add(box(1.22, 0.06, 0.24), M.wood, 0, 0.56, 0.12, g); add(box(0.9, 0.05, 0.04), M.wood, 0, 2.55, -0.08, g);
  const ph = grp(0, 1.55, 0.13, g); ph.rotation.x = -0.04;
  add(rbox(1.08, 1.92, 0.09, 0.14, 0.02), M.black, 0, 0, 0, ph);
  plane(0.96, 1.71, basic({ map: scrTex }), 0, 0, 0.047, ph);
  for (const y of [0.4, 0.2]) add(box(0.02, 0.12, 0.03), M.dark, 0.55, y, 0, ph);
}
anim.push((f, S) => drawScreen(f, S.like));

// ---------- the AI robot at its desk ----------
const ROB = new THREE.Vector3(3.35, 0, -2.8);
const robot = grp(ROB.x, 0, ROB.z, room);
const rHead = grp(0, 1.66, 0, robot), rArms = [];
const [faceC, faceG] = cv(256, 176); const faceTex = P.tex(faceC); faceTex.wrapS = faceTex.wrapT = THREE.ClampToEdgeWrapping; let faceKey = '';
const drawFace = (mode, blink) => { const k = mode + blink; if (k === faceKey) return; faceKey = k; const g = faceG;
  g.fillStyle = '#163a45'; g.fillRect(0, 0, 256, 176); g.strokeStyle = '#7ff3ff'; g.fillStyle = '#7ff3ff'; g.lineWidth = 12; g.lineCap = 'round';
  if (mode === 'star') { for (const s of [-1, 1]) { g.fillStyle = '#ffe066'; g.beginPath(); for (let k2 = 0; k2 < 10; k2++) { const r = k2 % 2 ? 14 : 34, a = k2 * 0.628 - 1.57; g.lineTo(128 + s * 56 + Math.cos(a) * r, 74 + Math.sin(a) * r); } g.closePath(); g.fill(); } g.strokeStyle = '#7ff3ff'; g.beginPath(); g.arc(128, 112, 34, 0.15, 2.99); g.stroke(); }
  else if (mode === 'happy') { for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + s * 56, 86, 22, 3.4, 6.0); g.stroke(); } g.beginPath(); g.arc(128, 110, 30, 0.2, 2.94); g.stroke(); }
  else { for (const s of [-1, 1]) { if (blink) { g.beginPath(); g.moveTo(128 + s * 56 - 18, 80); g.lineTo(128 + s * 56 + 18, 80); g.stroke(); } else { g.beginPath(); g.roundRect(128 + s * 56 - 14 + 8, 56, 28, 44, 12); g.fill(); } } g.beginPath(); g.moveTo(104, 132); g.lineTo(152, 132); g.stroke(); }
  faceTex.needsUpdate = true; };
const antMat = basic({ color: '#ff6b5a' }), chestMat = basic({ map: ctex(256, 128, (c) => { c.fillStyle = '#163a45'; c.fillRect(0, 0, 256, 128); text(c, 'A.I.', 128, 68, 96, '#7ff3ff', { glow: '#2fe0ff', blur: 18 }); }) });
{ add(cyl(0.22, 0.28, 0.5, 20), M.robotT, 0, 0.25, 0, robot); add(cyl(0.3, 0.3, 0.08, 20), M.dark, 0, 0.04, 0, robot);
  add(rbox(0.66, 0.66, 0.44, 0.12), M.robot, 0, 1.05, 0, robot);
  add(rbox(0.4, 0.22, 0.03, 0.04, 0.008), M.dark, 0, 1.12, 0.225, robot); plane(0.36, 0.18, chestMat, 0, 1.12, 0.242, robot);
  for (const s of [-1, 1]) add(cyl(0.05, 0.05, 0.03, 12), [M.red, M.yellow][s > 0 ? 1 : 0], s * 0.18, 0.88, 0.225, robot).rotation.x = Math.PI / 2;
  add(cyl(0.08, 0.1, 0.16, 14), M.grey, 0, 1.44, 0, robot);
  add(rbox(0.62, 0.46, 0.42, 0.12), M.robot, 0, 0, 0, rHead); add(rbox(0.52, 0.36, 0.04, 0.08, 0.01), M.dark, 0, 0, 0.2, rHead); plane(0.46, 0.31, basic({ map: faceTex }), 0, 0, 0.224, rHead);
  for (const s of [-1, 1]) { const e = add(cyl(0.09, 0.09, 0.06, 16), M.orange, s * 0.33, 0, 0, rHead); e.rotation.z = Math.PI / 2; }
  add(cyl(0.012, 0.012, 0.24, 6), M.grey, 0, 0.34, 0, rHead); add(sph(0.06, 12, 10), antMat, 0, 0.48, 0, rHead, { cast: false });
  for (const s of [-1, 1]) { const sh = grp(s * 0.38, 1.25, 0, robot); add(sph(0.09, 12, 10), M.orange, 0, 0, 0, sh);
    const up = grp(0, 0, 0, sh); add(cyl(0.055, 0.055, 0.34, 10), M.robot, 0, -0.17, 0, up); const el = grp(0, -0.34, 0, up); add(sph(0.065, 10, 8), M.robotT, 0, 0, 0, el);
    add(cyl(0.05, 0.045, 0.32, 10), M.robot, 0, -0.16, 0, el); add(sph(0.075, 12, 10), M.dark, 0, -0.34, 0, el);
    rArms.push({ sh, up, el, s }); }
}
// desk with monitor, keyboard, mug, lamp, sticky notes
const DESK = new THREE.Vector3(3.4, 0, -2.2);
const [monC, monG] = cv(512, 320); const monTex = P.tex(monC); monTex.wrapS = monTex.wrapT = THREE.ClampToEdgeWrapping;
const drawMon = (f, done) => { const g = monG; g.fillStyle = '#1f2430'; g.fillRect(0, 0, 512, 320);
  g.fillStyle = done ? '#ffd38a' : '#3a4256'; g.fillRect(16, 16, 300, 170); if (done) { g.fillStyle = '#f8f6f2'; g.strokeStyle = '#2e211d'; g.lineWidth = 6; g.beginPath(); g.ellipse(166, 90, 40, 36, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#2e211d'; g.beginPath(); g.ellipse(152, 84, 5, 8, 0, 0, 7); g.ellipse(180, 84, 5, 8, 0, 0, 7); g.fill(); g.beginPath(); g.arc(166, 98, 16, 0.2, 2.9); g.stroke(); }
  else { for (let i = 0; i < 6; i++) { g.fillStyle = '#7ff3ff'; g.fillRect(30, 30 + i * 24, 40 + ((f * 7 + i * 53) % 220), 10); } }
  g.fillStyle = '#2b3242'; g.fillRect(330, 16, 166, 170); for (let i = 0; i < 5; i++) { g.fillStyle = ['#e86a9a', '#f6c63c', '#7fd28a', '#8fd0ee', '#c7b3e0'][i]; g.fillRect(340, 26 + i * 32, 146, 22); }
  for (let tr = 0; tr < 4; tr++) for (let k = 0; k < 5; k++) { g.fillStyle = ['#2a9d8f', '#e86a9a', '#f6c63c', '#7b4fa3'][tr]; g.fillRect(20 + k * 96 + (tr * 23) % 40, 206 + tr * 26, 70, 18); }
  const ph = 20 + ((f * 6) % 470); g.fillStyle = '#ff3b5c'; g.fillRect(ph, 198, 4, 112); monTex.needsUpdate = true; };
const steam = [];
{ const g = grp(DESK.x, 0, DESK.z, room);
  add(box(1.6, 0.06, 0.8), M.wood, 0, 0.76, 0, g); for (const s of [-1, 1]) for (const t of [-1, 1]) add(box(0.06, 0.73, 0.06), M.woodD, s * 0.74, 0.365, t * 0.34, g);
  add(box(0.42, 0.6, 0.7), M.woodD, -0.55, 0.43, 0, g); for (const y of [0.25, 0.5]) add(box(0.3, 0.04, 0.02), M.yellow, -0.55, y, 0.36, g);
  add(rbox(0.56, 0.035, 0.18, 0.02, 0.006), M.dark, -0.05, 0.81, 0.12, g); for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) add(box(0.035, 0.012, 0.035), M.silver, -0.26 + i * 0.047, 0.832, 0.07 + j * 0.045, g, { cast: false });
  const mon = grp(0.48, 0.79, -0.05, g); mon.rotation.y = -0.45; add(box(0.24, 0.02, 0.16), M.dark, 0, 0.01, 0, mon); add(box(0.05, 0.28, 0.04), M.dark, 0, 0.15, -0.02, mon);
  add(rbox(0.76, 0.5, 0.05, 0.03, 0.008), M.dark, 0, 0.5, 0.02, mon); plane(0.7, 0.44, basic({ map: monTex }), 0, 0.5, 0.047, mon);
  for (const [x, y, c] of [[-0.36, 0.72, '#f6c63c'], [0.37, 0.68, '#e86a9a'], [0.37, 0.32, '#7fd28a']]) { const n = add(box(0.09, 0.09, 0.005), toon({ color: c }), x, y, 0.052, mon, { cast: false }); n.rotation.z = (x > 0 ? 1 : -1) * 0.1; }
  const mugT = ctex(256, 96, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 96); text(c, 'BEST BOT', 128, 50, 40, '#d8423a'); });
  const mug = grp(-0.6, 0.79, 0.22, g); const mm = add(cyl(0.06, 0.055, 0.13, 16), [toon({ map: mugT }), M.white, M.white], 0, 0.065, 0, mug); mm.rotation.y = 1.9;
  const hd = add(new THREE.TorusGeometry(0.035, 0.012, 6, 12), M.white, 0.065, 0.07, 0, mug);
  for (let i = 0; i < 4; i++) { const s = add(sph(0.03, 8, 6), M.steam, 0, 0, 0, mug, { cast: false }); s.userData.i = i; steam.push(s); }
  // desk lamp
  const lg = grp(0.62, 0.79, 0.28, g); add(cyl(0.08, 0.09, 0.03, 14), M.red, 0, 0.015, 0, lg); legBetween([0, 0.02, 0], [-0.05, 0.3, -0.05], 0.012, M.red, lg); legBetween([-0.05, 0.3, -0.05], [0.08, 0.45, 0.05], 0.012, M.red, lg);
  const sh = add(new THREE.ConeGeometry(0.08, 0.12, 14, 1, true), toon({ color: '#d8423a', side: THREE.DoubleSide }), 0.12, 0.42, 0.08, lg); sh.rotation.z = 0.8;
  // a stack of printed storyboards
  for (let i = 0; i < 4; i++) { const p = add(box(0.22, 0.006, 0.3), M.white, -0.3 + i * 0.01, 0.8 + i * 0.007, -0.22, g); p.rotation.y = i * 0.15; }
}
anim.push((f) => steam.forEach((s) => { const t = ((f * 0.022 + s.userData.i / 4) % 1); s.position.set(0.02 * Math.sin(t * 8 + s.userData.i), 0.16 + t * 0.4, 0); s.scale.setScalar(0.6 + t * 1.6); s.material.opacity = 0.75 * (1 - t); }));
anim.push((f, S) => { const R = S.robot; drawFace(R.face, R.blink ? 1 : 0); drawMon(f, R.done);
  rHead.rotation.set(R.tilt, R.yaw, R.roll); robot.position.y = R.lift || 0; robot.rotation.y = R.bodyYaw || 0;
  antMat.color.set(R.glow > 0.5 ? '#fff27a' : '#ff6b5a'); chestMat.color.setScalar(0.7 + 0.6 * R.glow);
  rArms.forEach(({ sh, up, el, s }, i) => { if (R.wave && s > 0) { up.rotation.set(0, 0, 2.3 + 0.25 * Math.sin(f * 0.6)); el.rotation.set(0, 0, 0.5 + 0.4 * Math.sin(f * 0.6 + 1)); return; }
    if (R.cheer) { up.rotation.set(0, 0, s * 2.6); el.rotation.set(0, 0, s * 0.3 * Math.sin(f * 0.5)); return; }
    const tp = R.typing ? Math.max(0, Math.sin(f * 1.3 + i * 1.6)) : 0; up.rotation.set(-0.75 - tp * 0.12, 0, s * 0.12); el.rotation.set(-0.85 + tp * 0.35, 0, 0); }); });

// ---------- story FX: light bulb, clapperboard, stars, hearts, sparkles, comment bubble, check, confetti, banner, arrow ----------
const bulb = grp(); bulb.visible = false; const bulbRays = [];
{ add(sph(0.12, 18, 14), basic({ color: '#ffe066' }), 0, 0.06, 0, bulb, { cast: false }); add(cyl(0.05, 0.065, 0.07, 14), basic({ color: '#ffe066' }), 0, -0.07, 0, bulb, { cast: false }); add(cyl(0.05, 0.05, 0.08, 14), M.metal, 0, -0.14, 0, bulb, { cast: false });
  for (let k = 0; k < 8; k++) { const a = k * 0.785, r = grp(0, 0.04, 0, bulb); r.rotation.z = a; add(box(0.025, 0.09, 0.025), basic({ color: '#fff3a0' }), 0, 0.22, 0, r, { cast: false }); bulbRays.push(r); } }
const clap = grp(); clap.visible = false; const clapArm = grp(-0.17, 0.12, 0, clap);
{ const slate = ctex(256, 192, (c) => { c.fillStyle = '#26262e'; c.fillRect(0, 0, 256, 192); c.strokeStyle = '#f4f1ea'; c.lineWidth = 3; c.strokeRect(10, 10, 236, 172); c.beginPath(); c.moveTo(10, 96); c.lineTo(246, 96); c.moveTo(128, 96); c.lineTo(128, 182); c.stroke(); text(c, 'REELS 101', 128, 54, 46, '#f4f1ea'); text(c, 'SCENE 1', 69, 140, 26, '#f4f1ea'); text(c, 'TAKE 1', 187, 140, 26, '#f4f1ea'); });
  const stripes = ctex(256, 48, (c) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, 256, 48); c.fillStyle = '#26262e'; for (let x = -40; x < 300; x += 52) { c.beginPath(); c.moveTo(x, 48); c.lineTo(x + 26, 0); c.lineTo(x + 52, 0); c.lineTo(x + 26, 48); c.fill(); } });
  add(box(0.34, 0.24, 0.02), [M.black, M.black, M.black, M.black, toon({ map: slate }), M.black], 0, 0, 0, clap);
  add(box(0.34, 0.045, 0.022), [M.white, M.white, M.white, M.white, toon({ map: stripes }), M.white], 0, 0.143, 0, clap);
  add(box(0.36, 0.045, 0.022), [M.white, M.white, M.white, M.white, toon({ map: stripes }), M.white], 0.18, 0.028, 0, clapArm); }
const STAR = extrude(starShape(0.07, 0.03), 0.025, 0.006), stars = [];
for (let i = 0; i < 8; i++) { const s = add(STAR, i % 2 ? M.yellow : toon({ color: '#ffffff' }), 0, 0, 0, scene, { cast: false }); s.visible = false; stars.push(s); }
const HEART = extrude(heartShape(0.09), 0.04, 0.01), hearts = [];
for (let i = 0; i < 6; i++) { const h = add(HEART, toon({ color: i % 2 ? '#ff3b5c' : '#ff6f8a' }), 0, 0, 0, scene, { cast: false }); h.visible = false; hearts.push(h); }
const SPARK = extrude(starShape(0.09, 0.022, 4), 0.025, 0.006), sparks = [];
for (let i = 0; i < 10; i++) { const s = add(SPARK, i % 3 ? basic({ color: '#7ff3ff' }) : basic({ color: '#ffe066' }), 0, 0, 0, scene, { cast: false }); s.visible = false; sparks.push(s); }
const ringM = basic({ color: '#7ff3ff', transparent: true }); const ring = add(new THREE.TorusGeometry(1, 0.03, 8, 48), ringM, 0, 0, 0, scene, { cast: false }); ring.visible = false;
const ringG = basic({ color: '#3cc46a', transparent: true }); const ring2 = add(new THREE.TorusGeometry(1, 0.03, 8, 48), ringG, 0, 0, 0, scene, { cast: false }); ring2.visible = false;
// comment bubble
const bubble = grp(); bubble.visible = false;
const [bubC, bubG] = cv(640, 400); const bubTex = P.tex(bubC); bubTex.wrapS = bubTex.wrapT = THREE.ClampToEdgeWrapping; let bubKey = -1;
const drawBubble = (rows) => { if (rows === bubKey) return; bubKey = rows; const g = bubG; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 640, 400);
  text(g, 'COMMENTS', 40, 54, 58, '#2b2a33', { align: 'left' }); g.fillStyle = '#ff3b5c'; g.beginPath(); g.roundRect(372, 28, 120, 50, 25); g.fill(); text(g, '4.3K', 432, 54, 34, '#fff');
  const av = ['#f08a24', '#2a9d8f', '#7b4fa3'];
  for (let i = 0; i < 3; i++) { const y = 130 + i * 90, a = i < rows ? 1 : 0.15; g.globalAlpha = a; g.fillStyle = av[i]; g.beginPath(); g.arc(70, y + 14, 30, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = '#2b2a33'; g.stroke();
    g.fillStyle = '#2b2a33'; g.fillRect(120, y - 6, 180 + i * 30, 16); g.fillStyle = '#9aa3ad'; g.fillRect(120, y + 22, 380 - i * 40, 14); g.fillRect(120, y + 44, 260 - i * 20, 14); g.globalAlpha = 1; }
  if (rows > 0) { g.fillStyle = '#f6c63c'; g.beginPath(); g.roundRect(330, 118, 140, 34, 17); g.fill(); text(g, 'PINNED', 400, 136, 24, '#2b2a33'); }
  bubTex.needsUpdate = true; };
{ const sh = rrShape(1.0, 0.66, 0.16); const tl = new THREE.Shape(); tl.moveTo(-0.32, -0.28); tl.lineTo(-0.1, -0.28); tl.lineTo(-0.42, -0.52); tl.closePath();
  add(extrude(sh, 0.1, 0.03), M.white, 0, 0, 0, bubble); add(extrude(tl, 0.1, 0.02), M.white, 0, 0, 0, bubble);
  plane(0.94, 0.6, basic({ map: bubTex }), 0, 0, 0.0505, bubble); }
const dots = []; for (let i = 0; i < 3; i++) { const d = add(sph(0.035, 12, 10), M.grey, -0.08 + i * 0.08, -0.25, 0.06, bubble, { cast: false }); dots.push(d); }
const check = add(extrude(checkShape(0.2), 0.07, 0.015), toon({ color: '#3cc46a' }), 0.43, 0.28, 0.08, bubble, { cast: false });
const checkDisc = add(cyl(0.19, 0.19, 0.04, 28), M.white, 0.43, 0.28, 0.06, bubble, { cast: false }); checkDisc.rotation.x = Math.PI / 2;
// confetti
const CONF = new THREE.BoxGeometry(0.1, 0.06, 0.006), conf = [];
{ const cm = ['#ff3b5c', '#f6c63c', '#2a9d8f', '#7b4fa3', '#3a76c4', '#f08a24', '#3cc46a', '#ffffff'].map((c) => toon({ color: c, side: THREE.DoubleSide })); const r = rng(55);
  for (let i = 0; i < 220; i++) { const m = add(CONF, cm[i % cm.length], 0, 0, 0, scene, { cast: false }); m.visible = false; const src = i % 3;
    m.userData = { src, vx: (r() - 0.5) * 2.4 + (src === 0 ? 1.4 : src === 1 ? -1.4 : 0), vy: 2.8 + r() * 2.6, vz: (r() - 0.45) * 1.1, spin: [r() * 9, r() * 9, r() * 9], ph: r() * 6, d: r() * 4 }; conf.push(m); } }
const CONF_SRC = [[-0.3, 0.4, -2.45], [2.75, 0.4, -2.45], [1.25, 3.2, -2.5]];  // behind the cast so faces + banner stay readable
// party poppers (3D cones) that fire the confetti
const poppers = CONF_SRC.slice(0, 2).map(([x, y, z], i) => { const g = grp(x, 0, z, room); g.visible = false; const c = add(new THREE.ConeGeometry(0.12, 0.42, 16), toon({ map: ctex(64, 64, (cc) => { for (let k = 0; k < 8; k++) { cc.fillStyle = k % 2 ? '#f6c63c' : '#7b4fa3'; cc.fillRect(0, k * 8, 64, 8); } }) }), 0, 0.21, 0, g); c.rotation.z = Math.PI; c.rotation.x = i ? 0.25 : -0.25; return g; });
// banner + arrow
const banner = grp(1.2, 3.0, -2.2, room); banner.visible = false;
{ const bt = ctex(1024, 220, (c) => { c.fillStyle = '#d8423a'; c.fillRect(0, 0, 1024, 220); c.fillStyle = '#f6c63c'; c.fillRect(0, 0, 1024, 18); c.fillRect(0, 202, 1024, 18); text(c, 'DETAILS IN THE COMMENTS', 512, 112, 108, '#fff', { stroke: '#7a1f1a', maxW: 960 }); });
  add(box(2.5, 0.06, 0.06), M.woodD, 0, 0.3, 0, banner); const cl = add(new THREE.PlaneGeometry(2.4, 0.52, 12, 2), toon({ map: bt, side: THREE.DoubleSide }), 0, 0, 0.0, banner, { cast: false }); banner.userData.cloth = cl;
  for (const s of [-1, 1]) add(cyl(0.008, 0.008, 2.0, 6), M.black, s * 1.15, 1.3, 0, banner); }
const arrow = add(extrude(arrowShape(0.22), 0.08, 0.02), M.yellow, 0, 0, 0, scene, { cast: false }); arrow.visible = false;

// generic FX state writer
const V3 = (a) => new THREE.Vector3(...a);
function fxState(f, S, actors) {
  // bulb over Tobi
  if (S.bulb) { bulb.visible = true; bulb.position.set(...S.bulb.pos); const k = Math.max(0.001, S.bulb.s) * 0.85; bulb.scale.setScalar(k); bulbRays.forEach((r, i) => { r.children[0].position.y = 0.2 + 0.04 * Math.sin(f * 0.5 + i); r.scale.setScalar(0.8 + 0.3 * Math.sin(f * 0.4 + i)); }); bulb.rotation.z = 0.15 * Math.sin(f * 0.2); } else bulb.visible = false;
  // clapperboard in Rosa's hand
  if (S.clap) { const a = actors.find((x) => x.id === S.clap.id); if (a) { clap.visible = true; const p = cardPoint(a, S.clap.ux, S.clap.uy); clap.position.copy(p); clap.lookAt(camera.position.x, p.y, camera.position.z); clap.rotateZ(S.clap.tilt || 0); clapArm.rotation.z = S.clap.open; } else clap.visible = false; } else clap.visible = false;
  // stars from the clapper
  stars.forEach((s, i) => { const t = S.starsT; if (t == null || t < 0 || t > 0.6) { s.visible = false; return; } s.visible = true; const a = i / stars.length * 6.283 + 0.3, sp = 1.6 + (i % 3) * 0.4; const o = clap.position;
    s.position.set(o.x + Math.cos(a) * sp * t, o.y + 0.12 + Math.sin(a) * sp * t * 0.8 - 2 * t * t, o.z + 0.1); s.rotation.set(0, 0, t * 9 + i); s.scale.setScalar((1 - t / 0.6) * 1.1 + 0.1); });
  // hearts out of the phone
  hearts.forEach((h, i) => { const t = S.heartsT - i * 0.07; if (S.heartsT == null || t < 0 || t > 1.1) { h.visible = false; return; } h.visible = true; h.position.set(PH.x + 0.42 + (i % 3 - 1) * 0.18 * t * 2 + 0.1 * Math.sin(t * 7 + i), 1.25 + t * 1.3, PH.z + 0.2 + t * 0.5); h.scale.setScalar(Math.min(1, t * 6) * (1.2 - t * 0.5)); h.rotation.set(0, 0.6 * Math.sin(t * 5 + i), 0.3 * Math.sin(t * 4 + i)); });
  // sparkles + ring at the robot
  sparks.forEach((s, i) => { const t = S.sparkT; if (t == null || t < 0 || t > 0.9) { s.visible = false; return; } s.visible = true; const a = i / sparks.length * 6.283, d = 0.35 + t * 0.9; s.position.set(ROB.x + Math.cos(a) * d, 1.7 + Math.sin(a) * d * 0.8, ROB.z + 0.4); s.rotation.set(0, 0, t * 6 + i); s.scale.setScalar(Math.sin(Math.min(1, t / 0.9) * Math.PI) * 1.3 + 0.05); });
  if (S.sparkT != null && S.sparkT >= 0 && S.sparkT < 0.6) { ring.visible = true; const k = 0.1 + S.sparkT * 1.6; ring.scale.setScalar(k); ring.position.set(ROB.x, 2.14, ROB.z); ring.rotation.x = Math.PI / 2; ringM.opacity = 1 - S.sparkT / 0.6; } else ring.visible = false;
  // comment bubble
  if (S.bubble) { const B = S.bubble; bubble.visible = true; bubble.position.set(...B.pos); bubble.scale.setScalar(Math.max(0.001, B.s)); bubble.rotation.set(0, B.yaw || 0, B.roll || 0); drawBubble(B.rows);
    dots.forEach((d, i) => { d.visible = B.dots; d.position.y = -0.25 + 0.03 * Math.max(0, Math.sin(f * 0.5 - i * 0.9)); });
    check.visible = checkDisc.visible = B.check > 0.001; check.scale.setScalar(Math.max(0.001, B.check)); checkDisc.scale.set(Math.max(0.001, B.check), 1, Math.max(0.001, B.check));
    if (B.ringT != null && B.ringT >= 0 && B.ringT < 0.5) { ring2.visible = true; const p = new THREE.Vector3(0.43, 0.28, 0.1).multiplyScalar(B.s).add(bubble.position); ring2.position.copy(p); ring2.scale.setScalar(0.15 + B.ringT * 1.2); ring2.rotation.set(0, 0, 0); ringG.opacity = 1 - B.ringT / 0.5; } else ring2.visible = false;
  } else { bubble.visible = false; ring2.visible = false; }
  // poppers + confetti
  poppers.forEach((p, i) => { p.visible = S.confT != null && S.confT > -0.4; if (p.visible) { const k = clamp((S.confT + 0.4) / 0.25); p.scale.setScalar(Math.max(0.001, k)); p.children[0].scale.y = 1 + (S.confT > 0 && S.confT < 0.12 ? 0.25 : 0); } });
  conf.forEach((m) => { const t = S.confT, u = m.userData; if (t == null || t < 0) { m.visible = false; return; } const td = Math.max(0, t - u.d * 0.04); if (td <= 0) { m.visible = false; return; } m.visible = true; const o = CONF_SRC[u.src];
    const drag = 1.8, vxy = (v) => v * (1 - Math.exp(-drag * td)) / drag; const fall = -0.9 * td + 0.9 * (1 - Math.exp(-drag * td)) / drag;
    m.position.set(o[0] + vxy(u.vx) + 0.08 * Math.sin(td * 5 + u.ph), o[1] + vxy(u.vy) + fall * 1.6, o[2] + vxy(u.vz)); m.rotation.set(u.spin[0] * td + u.ph, u.spin[1] * td, u.spin[2] * td); });
  // banner + arrow
  if (S.banner != null) { banner.visible = true; banner.position.y = 3.0 + (1 - S.banner) * 1.9; banner.rotation.z = 0.06 * Math.sin(f * 0.25) * Math.exp(-Math.max(0, f - 145) * 0.05);
    const cl = banner.userData.cloth, pa = cl.geometry.attributes.position; if (!cl.userData.base) cl.userData.base = pa.array.slice(); const b = cl.userData.base; for (let i = 0; i < pa.count; i++) pa.setZ(i, 0.05 * Math.sin(f * 0.3 + b[i * 3] * 3) * (0.3 - b[i * 3 + 1])); pa.needsUpdate = true; } else banner.visible = false;
  if (S.arrow) { arrow.visible = true; arrow.position.set(...S.arrow.pos); arrow.scale.setScalar(Math.max(0.001, S.arrow.s)); arrow.rotation.set(0, S.arrow.yaw || 0, 0); } else arrow.visible = false;
}

// ---------- cards (characters: unlit, pure white faces, no fog) ----------
const CW = 1200, CH = 2000, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('30,20,30', 0.5));
class Card {
  constructor() {
    [this.c, this.g] = cv(CW, CH);
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: false });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: false }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    fn(g); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());
// world point of a spot on a character card (ux, uy in card design units from the soles, already scaled)
function cardPoint(a, ux, uy) {
  const th = Math.atan2(camera.position.x - a.x, camera.position.z - a.z) + (a.yaw || 0), k = CM / 1000 * (a.s || 1);
  const sx = a.flip ? -1 : 1, rr = a.roll || 0; const lx = ux * k * sx, ly = uy * k; const x2 = lx * Math.cos(rr) - ly * Math.sin(rr), y2 = lx * Math.sin(rr) + ly * Math.cos(rr);
  return new THREE.Vector3(a.x + Math.cos(th) * x2 + Math.sin(th) * 0.04, a.y + y2, a.z - Math.sin(th) * x2 + Math.cos(th) * 0.04);
}
function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i); c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.opacity = a.alpha ?? 1; c.mesh.castShadow = a.shadow !== false; c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false) { c.blob.visible = true; c.blob.position.set(a.x, 0.03, a.z); const lift = Math.max(0, a.y); c.blob.scale.set(0.8 * s / (1 + lift * 2), 0.5 * s / (1 + lift * 2), 1); }
  });
}

// ---------- render targets & post (unchanged from the template) ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;
      if (card) ds = 1e4;
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9);
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor);
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  sun.position.copy(focus).addScaledVector(tmpV, 30); sun.target.position.copy(focus);
  const ext = L.shadowExt || 8, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 80; sc.updateProjectionMatrix();
}
const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip || o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S0 = shotAt(f), L = lightFor(S0, f), C = camAt(f);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const S = worldAt(f);
  for (const u of anim) u(f, S);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  const actors = actorsAt(f, T);
  drawActors(actors, camera);
  fxState(f, S, actors);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = C.flash || 0; inkU.vig.value = L.vig ?? 0.2;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
