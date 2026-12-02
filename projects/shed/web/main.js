import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import * as X from './tex.js';
import { TOTAL, layersAt } from './story.js';

// font for in-world signs
try { const ff = new FontFace('Lilita', 'url(LilitaOne.ttf)'); await ff.load(); document.fonts.add(ff); } catch (e) { console.log('font fail ' + e); }

const LO = location.hash.includes('lo'); const W = LO ? 360 : 1080, H = LO ? 640 : 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 1500);
const rx = (a) => a * Math.PI / 180;
const R = P.rng;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([120, 120, 120, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const col = (c) => toon({ color: c });
const tm = (canvas_, rx_ = 1, ry_ = 1, color = '#ffffff', extra = {}) => toon({ map: X.tx(canvas_, rx_, ry_), color, ...extra });
const glow = (c) => new THREE.MeshBasicMaterial({ color: c, fog: false });
const M = {
  brick: tm(X.bricks(1), 1, 1), brick2: tm(X.bricks(2, 22, 40, 56, '#e2d6c4'), 1, 1), brickY: tm(X.bricks(3, 38, 45, 62, '#efe6d6'), 1, 1), brickDark: tm(X.bricks(4, 8, 35, 38, '#b8ab9a'), 1, 1),
  fence: tm(X.boards(2, '#b07b4a', 64), 1, 1), fence2: tm(X.boards(5, '#8a6a4a', 48), 1, 1),
  clap: tm(X.clapboard(3, '#7fae8a'), 1, 1), felt: tm(X.felt(4), 1, 1), paving: tm(X.paving(5), 1, 1), cobble: tm(X.cobbles(6), 1, 1), tar: tm(X.tarmac(7), 1, 1),
  grass: tm(P.grass(6), 1, 1), wallp: tm(X.wallpaper(8), 1, 1), wallp2: tm(X.wallpaper(9, '#e8d8b8', '#efe2c6', '#c0673a'), 1, 1), floor: tm(X.floor(9), 1, 1),
  rug: tm(X.rug(10), 1, 1), tiles: tm(X.tiles(11), 1, 1), tiles2: tm(X.tiles(12, '#f6efdc', '#e0574a'), 1, 1),
  white: col('#f4f1ea'), cream: col('#efe4cc'), wood: col('#8a5a34'), woodL: col('#c08a52'), dark: col('#2e2a33'), metal: col('#9aa3ad'), black: col('#1f1d24'),
  gold: col('#f2c14e'), red: col('#d2453a'), blue: col('#3d6fb5'), green: col('#5f9a3a'), leaf: col('#4f8a36'), leaf2: col('#6aa84a'), trunk: col('#6a4a32'),
  pot: col('#c0673a'), teal: col('#2e9c8c'), pink: col('#e86a9a'), purple: col('#7b4bb5'), orange: col('#f08a24'), yellow: col('#f2d23a'), mustard: col('#d9a53a'),
  glassDark: col('#24304a'), slate: col('#5c6b7a'), stone: col('#cfc6b6'), rope: col('#a8233a'), velvet: col('#8a1f3c'), plastic: col('#1c1b20'), sponge: col('#f2d23a'), scourer: col('#3f8f3a'),
  foam: col('#fbfbff'), brown: col('#8a5a2a'), mush: col('#b06a3a'), tray: col('#26252c'),
};
M.leafy = [M.leaf, M.leaf2, col('#3e7a30'), col('#7ab24e')];
const NOINK = (m) => { m.userData.ndSkip = true; return m; };

// ---------- ink / nd ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`, side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({ uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`, side: THREE.DoubleSide });

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const tbox = (w, h, d, t = 2) => { const g = box(w, h, d), uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); } return g; };
const cyl = (r0, r1, h, n = 16) => new THREE.CylinderGeometry(r0, r1, h, n);
const sph = (r, a = 16, b = 12) => new THREE.SphereGeometry(r, a, b);
const plane = (w, h) => new THREE.PlaneGeometry(w, h);
const grp = (parent, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (geo, mat, x, y, z, parent, ry = 0) => { const m = add(geo, mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; m.rotation.z = ry; return m; };
const ground = (w, d, mat, rep, x, y, z, parent) => { const m = flat(plane(w, d), mat.clone(), x, y, z, parent); m.material.map = mat.map.clone(); m.material.map.repeat.set(w / rep, d / rep); m.material.map.needsUpdate = true; return m; };
const wallT = (w, h, d, mat, rep, x, y, z, parent) => { const m = add(tbox(w, h, d, rep), mat, x, y, z, parent); return m; };
/** a flat sign board (box with the sign texture on its front face) */
const signBoard = (opts, w, h, x, y, z, parent, ry = 0, depth = 0.06, frame = M.dark) => {
  const c = X.sign({ w: Math.round(512 * Math.min(2, w / h)), h: 256, ...opts }); const t = X.tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const face = toon({ map: t }); const g = grp(parent, x, y, z, ry);
  add(box(w, h, depth), [frame, frame, frame, frame, face, frame], 0, 0, 0, g); g.userData.canvas = c; g.userData.tex = t; return g;
};
const extrudeStar = (r0 = 0.5, r1 = 0.22, depth = 0.16) => { const s = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? r1 : r0; k ? s.lineTo(Math.cos(a) * r, -Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, -Math.sin(a) * r); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: depth * 0.3, bevelSize: r1 * 0.12, bevelSegments: 1 }); g.center(); return g; };
const STAR = extrudeStar();
/** screen texture you can redraw */
class Screen { constructor(w, h) { this.c = document.createElement('canvas'); this.c.width = w; this.c.height = h; this.g = this.c.getContext('2d'); this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.key = ''; this.mat = new THREE.MeshBasicMaterial({ map: this.t, fog: false }); }
  draw(key, fn) { if (key === this.key) return; this.key = key; fn(this.g, this.c.width, this.c.height); this.t.needsUpdate = true; } }
const lamp = (parent, x, y, z, color, intensity, dist = 8) => { const l = new THREE.PointLight(color, intensity, dist, 2); l.position.set(x, y, z); parent.add(l); l.userData.base = intensity; return l; };

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 }, stars: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize, stars; varying vec3 vP;
    float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      if (stars > 0.) { vec2 q = vec2(atan(vP.z, vP.x)*120., vP.y*160.); vec2 id = floor(q); float r = h21(id); vec2 f = fract(q)-.5; c += stars * step(.985, r) * smoothstep(.22, .0, length(f)) * step(.12, vP.y); }
      gl_FragColor = vec4(c,1.); }` }));
sky.userData.sky = true; scene.add(sky);
const clouds = [];
{ const r = R(90); for (let i = 0; i < 16; i++) { const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0; pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: X.tx(c), transparent: true, fog: false, depthWrite: false }));
  const a = r() * Math.PI * 2, d = 600 + r() * 250; m.position.set(Math.cos(a) * d, 110 + r() * 150, Math.sin(a) * d); m.scale.setScalar(150 + r() * 120); m.userData.ndSkip = true; m.renderOrder = -1; m.userData.a = a; m.userData.d = d; scene.add(m); clouds.push(m); } }

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target); scene.fog = new THREE.Fog('#ffffff', 40, 600);

// =====================================================================================================
// SETS
// =====================================================================================================
const SETS = { G: grp(scene), L: grp(scene, 200, 0, 0), P: grp(scene, -300, 0, 0), J: grp(scene, 0, 0, 300) };
const DYN = []; // per-frame updaters (W, f)
const bush = (parent, x, y, z, s = 1, seed = 1) => { const r = R(seed); const g = grp(parent, x, y, z); for (let i = 0; i < 5; i++) { const m = add(sph(0.45 * s * (0.7 + r() * 0.5), 12, 9), M.leafy[i % 4], (r() - 0.5) * 0.8 * s, 0.35 * s + r() * 0.4 * s, (r() - 0.5) * 0.6 * s, g); m.scale.y = 0.85; } return g; };
const tree = (parent, x, z, h = 6, s = 1, seed = 1, y = 0) => { const r = R(seed); const g = grp(parent, x, y, z); add(cyl(0.16 * s, 0.26 * s, h, 8), M.trunk, 0, h / 2, 0, g); for (let i = 0; i < 7; i++) { const m = add(sph(1.3 * s * (0.7 + r() * 0.5), 12, 9), M.leafy[i % 4], (r() - 0.5) * 2.2 * s, h + (r() - 0.3) * 1.6 * s, (r() - 0.5) * 2.2 * s, g); } g.userData.sway = r() * 6; DYN.push((S, f) => { g.rotation.z = 0.012 * Math.sin(f * 0.03 + g.userData.sway); }); return g; };
const potPlant = (parent, x, y, z, s = 1, seed = 2) => { const g = grp(parent, x, y, z); add(cyl(0.2 * s, 0.14 * s, 0.32 * s, 12), M.pot, 0, 0.16 * s, 0, g); const r = R(seed); for (let i = 0; i < 6; i++) { const l = add(new THREE.ConeGeometry(0.07 * s, 0.55 * s, 5), M.leafy[i % 4], (r() - 0.5) * 0.12 * s, 0.5 * s, (r() - 0.5) * 0.12 * s, g); l.rotation.set((r() - 0.5) * 0.9, 0, (r() - 0.5) * 0.9); } DYN.push((S, f) => { g.rotation.z = 0.03 * Math.sin(f * 0.05 + seed); }); return g; };
const chair = (parent, x, z, ry = 0, mat = M.metal) => { const g = grp(parent, x, 0, z, ry); add(cyl(0.2, 0.2, 0.05, 14), mat, 0, 0.46, 0, g); for (const [a, b] of [[-0.13, -0.13], [0.13, -0.13], [-0.13, 0.13], [0.13, 0.13]]) add(cyl(0.018, 0.018, 0.46, 6), M.dark, a, 0.23, b, g); add(box(0.38, 0.4, 0.03), mat, 0, 0.7, -0.18, g); return g; };
const bistro = (parent, x, z, cloth = '#f6efdc') => { const g = grp(parent, x, 0, z); add(cyl(0.42, 0.42, 0.04, 20), col(cloth), 0, 0.74, 0, g); add(cyl(0.44, 0.44, 0.12, 20, 1), col(cloth), 0, 0.68, 0, g); add(cyl(0.04, 0.04, 0.7, 8), M.dark, 0, 0.36, 0, g); add(cyl(0.22, 0.25, 0.04, 14), M.dark, 0, 0.02, 0, g); return g; };
const candle = (parent, x, y, z) => { const g = grp(parent, x, y, z); add(cyl(0.05, 0.05, 0.1, 10), toon({ color: '#ffd9a0', transparent: true, opacity: 0.7 }), 0, 0.05, 0, g); add(cyl(0.025, 0.025, 0.06, 8), M.cream, 0, 0.05, 0, g); const fl = add(new THREE.ConeGeometry(0.018, 0.06, 8), glow('#ffb43a'), 0, 0.11, 0, g, { cast: false }); DYN.push((S, f) => { fl.scale.set(1 + 0.2 * Math.sin(f * 0.9 + x * 7), 1 + 0.35 * Math.sin(f * 1.3 + z * 5), 1); fl.rotation.z = 0.15 * Math.sin(f * 0.7 + x); }); return g; };
const lampPost = (parent, x, z, h = 4.2, lit = true) => { const g = grp(parent, x, 0, z); add(cyl(0.09, 0.13, h, 10), M.dark, 0, h / 2, 0, g); add(cyl(0.2, 0.22, 0.25, 10), M.dark, 0, 0.12, 0, g); add(box(0.5, 0.06, 0.06), M.dark, 0.2, h - 0.1, 0, g); const head = add(new THREE.ConeGeometry(0.28, 0.4, 6), M.dark, 0.38, h - 0.1, 0, g); head.rotation.y = 0; const bulb = add(sph(0.14, 10, 8), glow('#ffe7a8'), 0.38, h - 0.3, 0, g, { cast: false }); const l = lamp(g, 0.38, h - 0.5, 0, '#ffc977', lit ? 14 : 0, 10); g.userData.light = l; g.userData.bulb = bulb; return g; };
const bin = (parent, x, z, c = '#3d6f4a', ry = 0) => { const g = grp(parent, x, 0, z, ry); add(box(0.6, 1.0, 0.7), col(c), 0, 0.5, 0, g); const lid = add(box(0.64, 0.06, 0.74), col(c), 0, 1.03, 0, g); add(box(0.62, 0.06, 0.06), M.dark, 0, 0.98, -0.37, g); for (const s of [-1, 1]) { const w = add(cyl(0.09, 0.09, 0.05, 10), M.black, s * 0.3, 0.09, -0.32, g); w.rotation.z = Math.PI / 2; } g.userData.lid = lid; return g; };
const sash = (parent, x, y, z, w = 1.1, h = 1.5, ry = 0, glassMat = M.glassDark) => { const g = grp(parent, x, y, z, ry); add(box(w + 0.18, h + 0.18, 0.1), M.white, 0, 0, 0, g); add(box(w, h, 0.04), glassMat, 0, 0, 0.04, g, { cast: false }); add(box(w, 0.06, 0.08), M.white, 0, 0, 0.07, g); add(box(0.05, h, 0.08), M.white, 0, 0, 0.07, g); add(box(w + 0.3, 0.08, 0.2), M.stone, 0, -h / 2 - 0.12, 0.08, g); return g; };

// ---------------- GARDEN + ALLEY + STREET (set G) ----------------
const G = SETS.G;
const gardenWin = toon({ color: '#24304a' }); // swapped to warm when night
const gW = { winMat: gardenWin, lights: [], bulbs: [], fairy: [] };
{
  // lawn + patio + borders
  ground(17, 18, M.grass, 3, 0, 0.0, -0.5, G);
  ground(13, 5, M.paving, 1.6, -0.5, 0.012, 5.6, G);
  const path = ground(1.4, 9, M.paving, 1.4, -3.5, 0.011, -4.5, G);
  // flower borders along fences
  { const r = R(7); for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1; const z = -8 + r() * 13; bush(G, side * (7.6 - r() * 0.4), 0, z, 0.8 + r() * 0.5, 100 + i); }
    for (let i = 0; i < 40; i++) { const x = (r() - 0.5) * 14, z = -8.2 + r() * 0.6; add(sph(0.07, 8, 6), [M.pink, M.yellow, M.red, M.purple, M.white][i % 5], x, 0.5 + r() * 0.3, z, G, { cast: false }); } }
  // house back facade (z=8.6 facing -z)
  const house = grp(G, 0, 0, 8.6);
  wallT(17, 8.2, 0.4, M.brick, 2.2, 0, 4.1, 0.2, house);
  add(box(17.4, 0.25, 0.7), M.white, 0, 8.2, 0, house);
  const roofGeo = new THREE.CylinderGeometry(3.2, 3.2, 17.6, 3, 1); const roof = add(roofGeo, M.felt, 0, 9.3, 1.5, house); roof.rotation.z = Math.PI / 2; roof.rotation.x = Math.PI; roof.scale.set(1, 1, 0.55);
  for (const x of [-5, 0.5, 6]) { add(box(0.9, 1.8, 0.8), M.brickDark, x, 10.6, 2.2, house); for (const d of [-0.2, 0.2]) add(cyl(0.1, 0.1, 0.4, 8), M.pot, x + d, 11.7, 2.2, house); }
  for (const [x, y] of [[-5.2, 2.0], [-1.6, 2.0], [-5.2, 5.6], [-1.6, 5.6], [2.6, 5.6], [6.0, 5.6], [6.0, 2.0]]) { const s = sash(house, x, y, -0.05, 1.2, 1.7, Math.PI, gardenWin); }
  // back door + steps
  const door = add(box(1.1, 2.2, 0.1), col('#2f5f9a'), 2.6, 1.15, -0.06, house); add(box(0.08, 0.08, 0.1), M.gold, 2.2, 1.1, -0.14, house);
  add(box(1.8, 0.18, 0.7), M.stone, 2.6, 0.09, -0.4, house); add(box(1.2, 0.12, 0.08), M.white, 2.6, 2.32, -0.08, house);
  // drainpipe + gutter
  add(cyl(0.07, 0.07, 8.3, 8), M.dark, -7.6, 4.1, -0.12, house); add(box(17, 0.16, 0.2), M.dark, 0, 8.05, -0.12, house);
  // back fence (z=-9) with gate at x=-3.5, side fences x=+-8.2
  const fenceRun = (x0, x1, z, rotY = 0) => { const len = Math.abs(x1 - x0); const g = grp(G, (x0 + x1) / 2, 0, z, rotY); const panels = Math.round(len / 1.8); for (let i = 0; i < panels; i++) { const cx = -len / 2 + (i + 0.5) * len / panels; add(tbox(len / panels - 0.02, 1.85, 0.05, 1.8), M.fence, cx, 0.95, 0, g); add(box(0.1, 2.05, 0.1), M.wood, -len / 2 + i * len / panels, 1.02, 0.05, g); } add(box(len, 0.08, 0.08), M.wood, 0, 1.9, 0.04, g); return g; };
  fenceRun(-8.2, -4.3, -9); fenceRun(-2.7, 8.2, -9);
  for (const x of [8.2, -8.2]) fenceRun(-9, 8.4, 0, Math.PI / 2).position.set(x, 0, -0.3);
  // gate
  const gate = grp(G, -4.3, 0, -9); const leaf = grp(gate, 0, 0, 0); add(tbox(1.6, 1.85, 0.06, 1.6), M.fence2, 0.8, 0.95, 0, leaf); add(box(1.5, 0.1, 0.1), M.wood, 0.8, 0.4, 0.05, leaf); add(box(1.5, 0.1, 0.1), M.wood, 0.8, 1.5, 0.05, leaf);
  add(cyl(0.04, 0.04, 0.12, 8), M.gold, 1.45, 1.0, 0.1, leaf).rotation.x = Math.PI / 2;
  const fb = signBoard({ lines: [{ t: 'FULLY', c: '#c0392b' }, { t: 'BOOKED', c: '#c0392b' }], bg: '#fff6e0' }, 0.9, 0.5, 0.8, 1.15, -0.08, leaf, Math.PI); fb.visible = false;
  const nb = signBoard({ lines: ['NEXT TABLE:', { t: '6 WEEKS', c: '#c0392b' }], bg: '#fff6e0' }, 0.9, 0.5, 0.8, 1.15, 0.08, leaf, 0); nb.visible = false;
  add(box(0.14, 2.1, 0.14), M.wood, 1.65, 1.05, 0, gate);
  DYN.push((S, f) => { leaf.rotation.y = -(S.gate ?? 0) * 1.5; fb.visible = !!S.fullyBooked; nb.visible = !!S.nextTable; });

  // ---- THE SHED (x=4, z=-5.6), front faces +z ----
  const shed = grp(G, 4.2, 0, -5.8); gW.shed = shed;
  const SW = 3.4, SD = 2.6, SH = 2.3;
  add(box(SW + 0.3, 0.2, SD + 0.3), M.wood, 0, 0.1, 0, shed);
  wallT(SW, SH, 0.1, M.clap, 1.4, 0, SH / 2 + 0.2, -SD / 2, shed); // back
  for (const s of [-1, 1]) wallT(0.1, SH, SD, M.clap, 1.4, s * SW / 2, SH / 2 + 0.2, 0, shed);
  // front wall with door (left) and window opening (right)
  wallT(0.5, SH, 0.1, M.clap, 1.4, -SW / 2 + 0.25, SH / 2 + 0.2, SD / 2, shed);
  wallT(0.6, SH, 0.1, M.clap, 1.4, -0.2, SH / 2 + 0.2, SD / 2, shed);
  wallT(1.1, 0.9, 0.1, M.clap, 1.4, 0.65 + 0.55, 0.65, SD / 2, shed);
  wallT(1.1, 0.55, 0.1, M.clap, 1.4, 0.65 + 0.55, SH + 0.2 - 0.27, SD / 2, shed);
  wallT(0.5, SH, 0.1, M.clap, 1.4, SW / 2 - 0.25, SH / 2 + 0.2, SD / 2, shed);
  wallT(0.9, 0.3, 0.1, M.clap, 1.4, -SW / 2 + 0.95, SH + 0.05, SD / 2, shed);
  // window frame (open, 4 panes of thin mullions) at x 0.65..1.75, y 1.1..1.95
  const wf = grp(shed, 1.2, 1.52, SD / 2 + 0.06); for (const [w, h, x, y] of [[1.16, 0.08, 0, 0.44], [1.16, 0.08, 0, -0.44], [0.08, 0.96, -0.56, 0], [0.08, 0.96, 0.56, 0], [1.1, 0.035, 0, 0], [0.035, 0.9, 0, 0]]) add(box(w, h, 0.06), M.white, x, y, 0, wf);
  add(box(1.3, 0.08, 0.25), M.white, 1.2, 1.04, SD / 2 + 0.1, shed);
  // window box with flowers
  add(box(1.1, 0.2, 0.22), M.wood, 1.2, 0.92, SD / 2 + 0.2, shed); { const r = R(55); for (let i = 0; i < 9; i++) add(sph(0.06, 8, 6), [M.red, M.yellow, M.pink][i % 3], 0.7 + i * 0.12, 1.06 + r() * 0.06, SD / 2 + 0.2 + (r() - 0.5) * 0.1, shed, { cast: false }); }
  // door (hinged, slightly open)
  const sdoor = grp(shed, -SW / 2 + 0.5, 0.2, SD / 2 + 0.02); add(tbox(0.95, 1.95, 0.06, 1.4), M.fence2, 0.47, 0.98, 0, sdoor); add(sph(0.04), M.gold, 0.85, 1.0, 0.06, sdoor);
  DYN.push((S, f) => { sdoor.rotation.y = -(S.shedDoor ?? 0.15); });
  // roof (pitched, felt) + fascia
  for (const s of [-1, 1]) { const r = add(tbox(SW + 0.5, 0.08, SD / 2 / Math.cos(0.42) + 0.35, 1.5), M.felt, 0, SH + 0.2 + 0.34, s * SD / 4, shed); r.rotation.x = s * 0.42; }
  const gable = new THREE.Shape(); gable.moveTo(-SW / 2, 0); gable.lineTo(SW / 2, 0); gable.lineTo(0, 0.62); gable.closePath();
  for (const z of [SD / 2, -SD / 2]) add(new THREE.ExtrudeGeometry(gable, { depth: 0.08, bevelEnabled: false }), M.clap, 0, SH + 0.2, z - 0.04, shed);
  // name sign over door + #1 rosette on the gable
  signBoard({ lines: ['THE SHED'], bg: '#f2c14e', fg: '#2e211d', font: 'Lilita' }, 1.5, 0.42, -0.25, SH + 0.45, SD / 2 + 0.12, shed);
  const ros = grp(shed, 0, SH + 0.95, SD / 2 + 0.16); gW.rosette = ros;
  { const rib = new THREE.Shape(); for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, r = k % 2 ? 0.25 : 0.3; k ? rib.lineTo(Math.cos(a) * r, Math.sin(a) * r) : rib.moveTo(Math.cos(a) * r, Math.sin(a) * r); } add(new THREE.ExtrudeGeometry(rib, { depth: 0.04, bevelEnabled: false }), M.gold, 0, 0, -0.04, ros);
    for (const s of [-1, 1]) { const t = add(box(0.12, 0.34, 0.03), M.red, s * 0.09, -0.32, -0.03, ros); t.rotation.z = s * 0.25; }
    const c = X.sign({ w: 256, h: 256, lines: ['#1'], bg: '#f6e3a0', border: '#c08a2a', round: 128, bw: 18 }); const t = X.tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; add(cyl(0.2, 0.2, 0.05, 24), M.gold, 0, 0, 0.0, ros).rotation.x = Math.PI / 2; add(new THREE.CircleGeometry(0.19, 32), toon({ map: t }), 0, 0, 0.03, ros, { cast: false }); }
  const plaque = signBoard({ lines: [{ t: '#1 IN LONDON', c: '#2e211d' }], bg: '#f2c14e', border: '#8a5a1a' }, 1.4, 0.36, 0, SH + 1.38, SD / 2 - 0.3, shed); plaque.rotation.x = -0.1; add(box(0.05, 0.5, 0.05), M.dark, -0.5, SH + 1.0, SD / 2 - 0.3, shed); add(box(0.05, 0.5, 0.05), M.dark, 0.5, SH + 1.0, SD / 2 - 0.3, shed);
  // shed interior: counter, microwave, fridge, shelves, ready meals, warm light
  add(box(SW - 0.3, 0.9, 0.6), M.woodL, 0, 0.65, -SD / 2 + 0.4, shed); add(box(SW - 0.2, 0.05, 0.66), M.white, 0, 1.12, -SD / 2 + 0.4, shed);
  const mw = grp(shed, 0.9, 1.14, -SD / 2 + 0.42); gW.micro = mw;
  add(box(0.62, 0.38, 0.44), M.white, 0, 0.19, 0, mw);
  add(box(0.15, 0.32, 0.02), M.dark, 0.21, 0.19, 0.225, mw);
  const disp = new Screen(128, 48); add(plane(0.12, 0.04), disp.mat, 0.21, 0.31, 0.237, mw, { cast: false }); for (let i = 0; i < 6; i++) add(box(0.025, 0.018, 0.01), M.metal, 0.18 + (i % 2) * 0.05, 0.25 - Math.floor(i / 2) * 0.035, 0.236, mw);
  const mwIn = add(box(0.4, 0.3, 0.38), glow('#e0a24a'), -0.08, 0.19, 0.0, mw, { cast: false }); mwIn.material.side = THREE.BackSide;
  const mdoor = grp(mw, -0.29, 0.19, 0.225); add(box(0.44, 0.34, 0.03), M.white, 0.22, 0, 0, mdoor); const mglass = add(box(0.3, 0.22, 0.035), toon({ color: '#3a3020' }), 0.2, 0, 0.0, mdoor); add(box(0.03, 0.2, 0.05), M.metal, 0.4, 0, 0.03, mdoor);
  const plateR = grp(mw, -0.08, 0.06, 0); add(cyl(0.15, 0.15, 0.015, 20), toon({ color: '#d8f0ff', transparent: true, opacity: 0.8 }), 0, 0, 0, plateR); const rm = add(box(0.18, 0.05, 0.13), M.tray, 0, 0.03, 0, plateR); add(box(0.16, 0.02, 0.11), M.mush, 0, 0.05, 0, plateR);
  const mwLight = lamp(mw, -0.08, 0.2, 0.3, '#ffd27a', 0, 2.5);
  DYN.push((S, f) => { const o = S.microOpen ?? 0; mdoor.rotation.y = -o * 1.15; plateR.rotation.y = f * 0.08; const on = S.microOn ?? 1; mwLight.intensity = on * 2.5; mglass.material.color.set(on > 0.5 ? '#c89a40' : '#3a3020');
    disp.draw(S.microText ?? '0:42', (g, w, h) => { g.fillStyle = '#10140e'; g.fillRect(0, 0, w, h); g.fillStyle = '#7dff6a'; g.font = '38px monospace'; g.textAlign = 'center'; g.fillText(S.microText ?? '0:42', w / 2, 38); }); });
  for (let i = 0; i < 4; i++) { add(box(0.2, 0.05, 0.15), M.tray, -0.5 + (i % 2) * 0.02, 1.17 + i * 0.055, -SD / 2 + 0.35, shed); }
  { const lab = signBoard({ lines: [{ t: '£1', c: '#c0392b' }], bg: '#f2d23a' }, 0.16, 0.08, -0.5, 1.33, -SD / 2 + 0.43, shed); }
  add(box(0.7, 1.9, 0.62), M.white, -1.25, 1.15, -SD / 2 + 0.4, shed); add(box(0.04, 0.5, 0.04), M.metal, -0.95, 1.45, -SD / 2 + 0.73, shed);
  for (const y of [1.6, 1.95]) { add(box(1.6, 0.04, 0.25), M.wood, 0.4, y, -SD / 2 + 0.2, shed); for (let i = 0; i < 6; i++) add(cyl(0.05, 0.05, 0.16, 8), [M.red, M.yellow, M.green, M.blue, M.orange, M.white][i], -0.2 + i * 0.22, y + 0.1, -SD / 2 + 0.2, shed); }
  signBoard({ lines: ['KITCHEN'], bg: '#f6efdc', fg: '#2e211d' }, 0.7, 0.22, 0.4, 2.25, -SD / 2 + 0.08, shed);
  gW.shedLight = lamp(shed, 0.4, 2.1, 0.0, '#ffcf8a', 3, 5);
  // ---- patio tables, chairs, candles, plates ----
  const tables = [[-1.4, 1.2], [-4.6, 2.4], [1.6, 0.2], [-3.6, -1.6], [0.6, 3.6]];
  tables.forEach(([x, z], i) => { bistro(G, x, z, ['#f6efdc', '#e86a9a', '#f6efdc', '#9fd4ff', '#f2d27a'][i]); chair(G, x - 0.6, z, Math.PI / 2); chair(G, x + 0.6, z, -Math.PI / 2); candle(G, x + 0.15, 0.76, z - 0.12); add(cyl(0.12, 0.1, 0.02, 16), M.white, x - 0.18, 0.765, z + 0.1, G); });
  gW.heroTable = tables[0];
  // hero's plate: the fancy dish and the £1 tray (swap)
  const dish = grp(G, tables[0][0] + 0.05, 0.77, tables[0][1] + 0.12); gW.dish = dish;
  add(cyl(0.2, 0.16, 0.03, 24), M.white, 0, 0.015, 0, dish); add(cyl(0.1, 0.1, 0.035, 18), M.mush, 0, 0.04, 0, dish);
  for (let i = 0; i < 5; i++) { const a = i * 1.25; add(sph(0.025, 8, 6), [M.red, M.green, M.yellow, M.pink, M.orange][i], Math.cos(a) * 0.13, 0.04, Math.sin(a) * 0.13, dish, { cast: false }); }
  const swirl = add(new THREE.TorusGeometry(0.12, 0.012, 6, 24, 4.5), M.red, 0, 0.036, 0, dish); swirl.rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) { const l = add(new THREE.ConeGeometry(0.02, 0.09, 4), M.leaf2, (i - 1.5) * 0.02, 0.1, 0, dish); l.rotation.z = (i - 1.5) * 0.4; }
  const trayM = grp(G, tables[0][0] + 0.05, 0.77, tables[0][1] + 0.12); gW.tray = trayM;
  add(box(0.3, 0.06, 0.22), M.tray, 0, 0.03, 0, trayM); add(box(0.27, 0.03, 0.19), M.mush, 0, 0.055, 0, trayM); add(box(0.08, 0.02, 0.06), col('#e8d8a0'), 0.05, 0.07, 0.02, trayM);
  const film = add(box(0.3, 0.005, 0.12), toon({ color: '#e8f4ff', transparent: true, opacity: 0.65 }), -0.02, 0.09, -0.08, trayM); film.rotation.x = -0.5;
  signBoard({ lines: [{ t: '£1', c: '#c0392b' }], bg: '#f2d23a', border: '#2e211d' }, 0.12, 0.07, 0.08, 0.075, 0.07, trayM, 0, 0.01).rotation.x = -Math.PI / 2 + 0.2;
  DYN.push((S, f) => { dish.visible = S.dish === 'fancy'; trayM.visible = S.dish === 'tray'; });
  // carried plate (host brings it)
  const carry = grp(G, 0, 0, 0); add(cyl(0.2, 0.16, 0.03, 24), M.white, 0, 0, 0, carry); add(cyl(0.1, 0.1, 0.035, 18), M.mush, 0, 0.025, 0, carry); for (let i = 0; i < 5; i++) add(sph(0.025, 8, 6), [M.red, M.green, M.yellow, M.pink, M.orange][i], Math.cos(i * 1.25) * 0.13, 0.03, Math.sin(i * 1.25) * 0.13, carry, { cast: false }); add(cyl(0.012, 0.012, 0.14, 6), M.green, 0, 0.09, 0, carry);
  DYN.push((S, f) => { carry.visible = !!S.carry; if (S.carry) carry.position.set(...S.carry); });
  // patio heater
  const ph = grp(G, -2.7, 0, 0.3); gW.heater = ph;
  add(cyl(0.3, 0.34, 0.12, 16), M.metal, 0, 0.06, 0, ph); add(cyl(0.22, 0.26, 0.6, 16), M.metal, 0, 0.42, 0, ph); add(cyl(0.05, 0.05, 1.6, 10), M.metal, 0, 1.5, 0, ph);
  add(cyl(0.14, 0.14, 0.45, 12), M.dark, 0, 2.45, 0, ph); const dome = add(new THREE.ConeGeometry(0.62, 0.28, 18, 1, true), M.metal, 0, 2.92, 0, ph); dome.material = M.metal.clone(); dome.material.side = THREE.DoubleSide;
  const flame = add(cyl(0.12, 0.12, 0.42, 14, 1), glow('#ff7a2a'), 0, 2.45, 0, ph, { cast: false }); flame.material.transparent = true; flame.material.opacity = 0.0;
  const grill = add(new THREE.CylinderGeometry(0.15, 0.15, 0.46, 10, 1, true), M.dark, 0, 2.45, 0, ph); grill.material = new THREE.MeshToonMaterial({ gradientMap: grad, color: '#3a2a22', wireframe: true });
  const phL = lamp(ph, 0, 2.3, 0, '#ff9a4a', 0, 7);
  DYN.push((S, f) => { const on = S.night ? 1 : 0; flame.material.opacity = on; flame.scale.set(1 + 0.06 * Math.sin(f * 0.7), 1, 1 + 0.06 * Math.sin(f * 0.9)); flame.material.color.setHSL(0.06 + 0.015 * Math.sin(f * 0.5), 1, 0.55 + 0.05 * Math.sin(f * 1.3)); phL.intensity = on * (6 + 1.2 * Math.sin(f * 0.8)); });
  // DJ booth by the house corner
  const dj = grp(G, 4.6, 0, 3.2, -0.5); gW.dj = dj;
  add(box(1.8, 0.95, 0.7), M.dark, 0, 0.475, 0, dj); add(box(1.86, 0.12, 0.76), M.purple, 0, 0.98, 0, dj);
  const plats = []; for (const s of [-1, 1]) { add(box(0.52, 0.08, 0.42), M.slate, s * 0.55, 1.08, 0, dj); const p = add(cyl(0.18, 0.18, 0.02, 24), M.black, s * 0.55, 1.13, 0, dj); const lab = add(cyl(0.06, 0.06, 0.025, 12), s < 0 ? M.red : M.yellow, s * 0.55, 1.135, 0, dj); const mark = add(box(0.02, 0.026, 0.1), M.white, s * 0.55, 1.14, 0.1, dj); plats.push([p, lab, mark, s]); }
  add(box(0.36, 0.1, 0.4), M.slate, 0, 1.09, 0, dj); for (let i = 0; i < 6; i++) add(cyl(0.02, 0.02, 0.04, 8), [M.red, M.green, M.yellow][i % 3], -0.1 + (i % 3) * 0.1, 1.16, -0.1 + Math.floor(i / 3) * 0.15, dj);
  // laptop on the booth with the joke label
  const lap = grp(dj, 0, 1.15, -0.05, 0); add(box(0.5, 0.02, 0.34), M.metal, 0, 0, 0, lap); const scr = grp(lap, 0, 0.01, -0.16); scr.rotation.x = -0.25; add(box(0.5, 0.34, 0.02), M.metal, 0, 0.17, 0, scr);
  { const c = X.sign({ w: 512, h: 340, lines: ['BUSY', 'RESTAURANT', 'SOUNDS VOL.1'], bg: '#1e2a4a', fg: '#7df0ff', border: '#0e1222', round: 6, bw: 10 }); const t = X.tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; const m = add(plane(0.46, 0.3), new THREE.MeshBasicMaterial({ map: t, fog: false }), 0, 0.17, 0.012, scr, { cast: false }); m.rotation.y = Math.PI; }
  lap.rotation.y = Math.PI;
  signBoard({ lines: ['BUSY RESTAURANT', 'SOUNDS VOL.1'], bg: '#1e2a4a', fg: '#7df0ff', border: '#7df0ff' }, 1.5, 0.55, 0, 0.55, 0.37, dj, 0, 0.04);
  const speakers = []; for (const s of [-1, 1]) { const sp = grp(dj, s * 1.35, 0, 0.1); add(cyl(0.03, 0.03, 1.0, 8), M.dark, 0, 0.5, 0, sp); add(box(0.6, 0.95, 0.5), M.black, 0, 1.45, 0, sp); const w1 = add(cyl(0.2, 0.2, 0.06, 20), M.slate, 0, 1.3, 0.25, sp); w1.rotation.x = Math.PI / 2; const w2 = add(cyl(0.09, 0.09, 0.06, 16), M.slate, 0, 1.72, 0.25, sp); w2.rotation.x = Math.PI / 2; const d1 = add(cyl(0.07, 0.07, 0.07, 12), M.dark, 0, 1.3, 0.27, sp); d1.rotation.x = Math.PI / 2; speakers.push([w1, w2, d1]); }
  DYN.push((S, f) => { for (const [p, lab, mark, s] of plats) { const a = f * 0.35 * s; mark.position.x = s * 0.55 + Math.sin(a) * 0.1; mark.position.z = Math.cos(a) * 0.1; mark.rotation.y = a; }
    const beat = Math.pow(Math.max(0, Math.sin(f * 0.42)), 6); for (const [w1, w2, d1] of speakers) { w1.scale.set(1 + beat * 0.12, 1 + beat * 0.6, 1 + beat * 0.12); d1.position.z = 0.27 + beat * 0.03; } });
  // fairy lights: strings from house wall to shed / fence posts
  const strings = [[[-7.5, 3.2, 8.3], [-7.8, 2.0, -8.8]], [[-3, 3.2, 8.3], [-4.2, 2.2, -8.8]], [[2, 3.2, 8.3], [3.6, 2.9, -4.3]], [[6.5, 3.2, 8.3], [7.8, 2.0, -8.8]], [[-7.8, 2.1, 3], [7.8, 2.1, 1]]];
  const bulbCols = ['#ffd84a', '#ff6a5a', '#7af0ff', '#9aff6a', '#ff9af0'];
  strings.forEach(([a, b], si) => { const n = 20; const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 0.55, a[2] + (b[2] - a[2]) * t)); }
    const curve = new THREE.CatmullRomCurve3(pts); add(new THREE.TubeGeometry(curve, 40, 0.012, 4), M.dark, 0, 0, 0, G, { cast: false });
    for (let i = 1; i < n; i++) { const p = curve.getPoint(i / n); const m = add(sph(0.045, 8, 6), glow(bulbCols[(i + si) % 5]), p.x, p.y - 0.06, p.z, G, { cast: false }); gW.bulbs.push(m); } });
  DYN.push((S, f) => { gW.bulbs.forEach((b, i) => { const on = S.night ? 1 : 0.55; const k = on * (0.75 + 0.25 * Math.sin(f * 0.25 + i * 1.7)); b.material.color.set(bulbCols[i % 5]).multiplyScalar(k); }); });
  gW.fairyL = [lamp(G, -2, 2.6, 2, '#ffd49a', 0, 9), lamp(G, 2, 2.6, -2, '#ffb8e0', 0, 9), lamp(G, -5, 2.4, -3, '#bfefff', 0, 8), lamp(G, -1, 2.0, 6.5, '#ffd49a', 0, 9)];
  // washing line with clothes
  { const wl = grp(G, -6.4, 0, -2); add(cyl(0.04, 0.04, 2.2, 8), M.metal, 0, 1.1, -2.5, wl); add(cyl(0.04, 0.04, 2.2, 8), M.metal, 0, 1.1, 2.5, wl); add(cyl(0.008, 0.008, 5, 4), M.white, 0, 2.15, 0, wl).rotation.x = Math.PI / 2;
    const cl = [[M.blue, 0.5, 0.6, -1.6], [M.red, 0.35, 0.45, -0.7], [M.yellow, 0.6, 0.4, 0.2], [M.pink, 0.25, 0.35, 0.9], [M.white, 0.45, 0.55, 1.7]];
    cl.forEach(([m, w, h, z], i) => { const c = add(box(0.03, h, w), m, 0, 2.15 - h / 2, z, wl); DYN.push((S, f) => { c.rotation.z = 0.12 * Math.sin(f * 0.07 + i); c.rotation.x = 0.05 * Math.sin(f * 0.05 + i * 2); }); }); }
  // garden props: gnome, bird bath, bike, watering can, pots, bins, hose
  { const gn = grp(G, -6.6, 0, 4.4, 0.6); add(cyl(0.16, 0.2, 0.32, 10), M.blue, 0, 0.16, 0, gn); add(sph(0.12, 10, 8), M.cream, 0, 0.42, 0, gn); add(new THREE.ConeGeometry(0.13, 0.34, 10), M.red, 0, 0.66, 0, gn); add(new THREE.ConeGeometry(0.1, 0.18, 8), M.white, 0, 0.32, 0.08, gn).rotation.x = Math.PI; }
  { const bb = grp(G, -5.8, 0, -5.5); add(cyl(0.08, 0.14, 0.8, 10), M.stone, 0, 0.4, 0, bb); add(cyl(0.42, 0.28, 0.14, 16), M.stone, 0, 0.86, 0, bb); add(cyl(0.36, 0.36, 0.02, 16), col('#7fc8e8'), 0, 0.93, 0, bb, { cast: false }); }
  potPlant(G, -7, 0, 7.6, 1.6, 3); potPlant(G, 7.2, 0, 7.5, 1.8, 4); potPlant(G, 1.2, 0, 7.6, 1.3, 5); potPlant(G, -0.8, 0, 7.6, 1.2, 6); potPlant(G, 6.6, 0, -2.5, 1.4, 7); potPlant(G, 2.3, 0.2, -4.2, 1.0, 8);
  bin(G, 7.4, 6.2, '#3d6f4a', -Math.PI / 2); bin(G, 7.4, 5.4, '#3d5f9a', -Math.PI / 2);
  { const wc = grp(G, 6.2, 0, -3.8); add(cyl(0.14, 0.16, 0.26, 12), M.green, 0, 0.13, 0, wc); const sp = add(cyl(0.02, 0.03, 0.34, 6), M.green, 0.2, 0.22, 0, wc); sp.rotation.z = -0.9; }
  { const bk = grp(G, 7.7, 0, 1.0, -Math.PI / 2); for (const s of [-1, 1]) { const w = add(new THREE.TorusGeometry(0.32, 0.03, 6, 20), M.black, s * 0.5, 0.34, 0, bk); } add(box(1.0, 0.04, 0.04), M.red, 0, 0.6, 0, bk).rotation.z = 0.15; add(box(0.04, 0.5, 0.04), M.red, 0.2, 0.4, 0, bk).rotation.z = -0.3; add(box(0.2, 0.05, 0.1), M.black, -0.2, 0.75, 0, bk); }
  // neighbours: roofs, chimneys, trees over the fences + skyline
  { const r = R(12); for (let i = 0; i < 9; i++) { const x = -40 + i * 10 + r() * 3, z = -24 - r() * 6; const h = 7 + r() * 3; const hb = grp(G, x, 0, z); wallT(8, h, 7, i % 2 ? M.brick2 : M.brickY, 2.2, 0, h / 2, 0, hb); const rf = add(new THREE.CylinderGeometry(2.6, 2.6, 8.4, 3, 1), M.felt, 0, h + 1.1, 0, hb); rf.rotation.z = Math.PI / 2; rf.scale.set(1, 1, 0.6); add(box(0.8, 1.6, 0.8), M.brickDark, 2, h + 2.4, 1, hb); for (let k = 0; k < 3; k++) sash(hb, -2.5 + k * 2.5, h * 0.62, 3.55, 1, 1.4, 0, gardenWin); }
    for (let i = 0; i < 8; i++) tree(G, -16 + i * 5 + r() * 2, -15 - r() * 4, 5 + r() * 3, 1.1, 30 + i);
    for (let i = 0; i < 4; i++) tree(G, 12 + r() * 4, -6 + i * 5, 5 + r() * 2, 1.0, 50 + i);
    // far skyline (generic towers) with lit windows
    const winTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#4c5a8a'; g.fillRect(0, 0, 64, 128); const rr = R(5); for (let y = 4; y < 128; y += 10) for (let x = 4; x < 64; x += 10) { g.fillStyle = rr() < 0.55 ? '#ffe7a0' : '#2a3460'; g.fillRect(x, y, 6, 6); } return c; })();
    const tw = toon({ map: X.tx(winTex, 1, 2) });
    for (let i = 0; i < 18; i++) { const x = -120 + i * 14 + r() * 6, z = -150 - r() * 60, h = 25 + r() * 55, w = 8 + r() * 8; add(box(w, h, w), tw, x, h / 2, z, G, { cast: false }); }
    const spire = add(new THREE.ConeGeometry(12, 110, 4), toon({ color: '#9fb8e0' }), 20, 55, -190, G, { cast: false }); spire.rotation.y = 0.4; }
  // ---- ALLEY behind the back fence (z -9.3 .. -12.5) ----
  ground(40, 3.6, M.cobble, 1.2, -6, 0.008, -11, G);
  wallT(38, 2.4, 0.3, M.brick2, 2.0, -5, 1.2, -12.8, G); add(box(38, 0.12, 0.4), M.stone, -5, 2.45, -12.8, G); fenceRun(-24, -8.2, -9); fenceRun(8.2, 14, -9);
  { const r = R(20); for (let i = 0; i < 5; i++) bin(G, -16 + i * 6 + r() * 2, -12.2, ['#3d6f4a', '#3d5f9a', '#4a4a55'][i % 3]); for (let i = 0; i < 14; i++) { const iv = add(sph(0.35, 8, 6), M.leafy[i % 4], -24 + i * 2.6 + r(), 2.3 + r() * 0.3, -12.65, G); iv.scale.set(1.4, 0.7, 0.5); }
    for (let i = 0; i < 4; i++) { const p = add(cyl(0.6 + r() * 0.3, 0.6, 0.01, 16), col('#3a5a9a'), -20 + i * 7, 0.012, -10.6 + r(), G, { cast: false }); }
    const lp = lampPost(G, -8, -12.3, 3.6); gW.lights.push(lp); const lp2 = lampPost(G, -20, -12.3, 3.6); gW.lights.push(lp2); }
  // hanging laundry across the alley
  { for (let i = 0; i < 6; i++) { const c = add(box(0.4, 0.5, 0.02), [M.yellow, M.blue, M.pink, M.white, M.red, M.teal][i], -18 + i * 0.7, 3.0, -11.0, G); DYN.push((S, f) => { c.rotation.x = 0.15 * Math.sin(f * 0.08 + i); }); } add(cyl(0.006, 0.006, 6, 4), M.white, -16.3, 3.27, -11.0, G).rotation.z = Math.PI / 2; }
  // ---- STREET at x -24..-36 (runs along z) with terraced fronts facing +x ----
  ground(12, 60, M.tar, 3, -30, 0.006, -10, G); ground(2.2, 60, M.paving, 1.2, -25.3, 0.12, -10, G); add(box(0.2, 0.14, 60), M.stone, -24.2, 0.07, -10, G);
  ground(2.2, 60, M.paving, 1.2, -34.7, 0.12, -10, G);
  { const r = R(33); for (let i = 0; i < 6; i++) { const z = -34 + i * 8; const fh = grp(G, -37, 0, z); wallT(4, 8, 7.6, i % 2 ? M.brickY : M.brick2, 2.2, 0, 4, 0, fh); add(box(0.2, 2.3, 1.2), col(['#c0392b', '#2f5f9a', '#2e8c5a', '#f2c14e', '#7b4bb5', '#2e211d'][i]), 2.05, 1.15, -2, fh); sash(fh, 2.02, 1.7, 1.6, 1.6, 1.5, Math.PI / 2, gardenWin); sash(fh, 2.02, 5.2, -2, 1.1, 1.4, Math.PI / 2, gardenWin); sash(fh, 2.02, 5.2, 1.6, 1.1, 1.4, Math.PI / 2, gardenWin); add(box(0.3, 0.2, 8), M.white, 2.1, 8, 0, fh); add(box(0.5, 0.9, 7.6), M.brickDark, 1.0, 0.45, 0, fh).scale.x = 1; }
    for (const z of [-30, -20, -10, 0, 10]) { const lp = lampPost(G, -25.2, z, 4.4); lp.rotation.y = Math.PI; gW.lights.push(lp); }
    // parked car
    const car = grp(G, -27.5, 0, -3); add(box(1.8, 0.7, 4.0), M.teal, 0, 0.6, 0, car); add(box(1.6, 0.6, 2.2), M.teal, 0, 1.2, -0.2, car); add(box(1.62, 0.45, 2.0), M.glassDark, 0, 1.22, -0.2, car); for (const [a, b] of [[-0.85, -1.3], [0.85, -1.3], [-0.85, 1.3], [0.85, 1.3]]) { const w = add(cyl(0.34, 0.34, 0.25, 14), M.black, a, 0.34, b, car); w.rotation.z = Math.PI / 2; } for (const s of [-1, 1]) add(sph(0.1, 8, 6), glow('#fff3c0'), s * 0.6, 0.65, 2.0, car, { cast: false });
    // post box + bollards + bench
    const pb = grp(G, -25, 0.12, -6); add(cyl(0.28, 0.28, 1.4, 16), M.red, 0, 0.7, 0, pb); add(sph(0.28, 16, 8), M.red, 0, 1.4, 0, pb); add(box(0.3, 0.05, 0.1), M.black, 0.26, 1.15, 0, pb);
    for (let i = 0; i < 4; i++) add(cyl(0.08, 0.08, 0.9, 8), M.dark, -24.4, 0.45, -13.5 + i * 1.2, G);
    // street name sign
    signBoard({ lines: ['SHED LANE', { t: 'SE21', c: '#c0392b', s: 0.7 }], bg: '#f4f1ea', fg: '#2e211d', border: '#2e211d' }, 1.6, 0.55, -24.5, 2.4, -12.95, G, Math.PI / 2 * 0); }
  DYN.push((S, f) => { gardenWin.color.set(S.night ? '#ffcf6a' : '#5a77a8'); gW.lights.forEach((l) => { l.userData.light.intensity = S.night ? 16 : 0; l.userData.bulb.material.color.set(S.night ? '#fff2b0' : '#d8d2c0'); }); gW.fairyL.forEach((l, i) => l.intensity = S.night ? 7 + Math.sin(f * 0.2 + i) : 0); gW.shedLight.intensity = S.night ? 4 : 1.5; });
}

// ---------------- LIVING ROOM (set L) ----------------
const L = SETS.L; const lW = {};
{
  const RW = 7.6, RD = 6, RHt = 2.9; // x -3.8..3.8, z -3..3
  ground(RW, RD, M.floor, 2.2, 0, 0.0, 0, L);
  ground(3.6, 2.4, M.rug, 3.6, 0, 0.008, -0.2, L);
  wallT(RW, RHt, 0.12, M.wallp, 1.2, 0, RHt / 2, -RD / 2, L);             // back wall (with window cut via frame below)
  wallT(0.12, RHt, RD, M.wallp, 1.2, -RW / 2, RHt / 2, 0, L); wallT(0.12, RHt, RD, M.wallp, 1.2, RW / 2, RHt / 2, 0, L);
  add(box(RW, 0.12, RD), M.white, 0, RHt + 0.06, 0, L);
  for (const [x, z, w, d] of [[0, -RD / 2 + 0.08, RW, 0.04], [-RW / 2 + 0.08, 0, 0.04, RD], [RW / 2 - 0.08, 0, 0.04, RD]]) { add(box(w, 0.14, d), M.white, x, 0.07, z, L); add(box(w, 0.08, d), M.white, x, RHt - 0.04, z, L); }
  // big window in back wall showing a night city
  const win = grp(L, 1.6, 1.6, -RD / 2 + 0.08); add(box(2.0, 1.5, 0.05), toon({ color: '#3b5bd0' }), 0, 0, 0, win, { cast: false });
  { const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#16246e'); gr.addColorStop(1, '#4a6ae0'); g.fillStyle = gr; g.fillRect(0, 0, 512, 384); const r = R(8); for (let i = 0; i < 60; i++) { g.fillStyle = '#fff'; g.fillRect(r() * 512, r() * 150, 2, 2); } g.fillStyle = '#f6efc8'; g.beginPath(); g.arc(420, 70, 30, 0, 7); g.fill();
    for (let i = 0; i < 14; i++) { const x = i * 40 - 10, h = 120 + r() * 180, w = 36 + r() * 20; g.fillStyle = ['#23306a', '#2c3a80', '#1c2860'][i % 3]; g.fillRect(x, 384 - h, w, h); for (let y = 384 - h + 8; y < 380; y += 16) for (let xx = x + 5; xx < x + w - 6; xx += 10) if (r() < 0.5) { g.fillStyle = '#ffd86a'; g.fillRect(xx, y, 5, 7); } }
    g.fillStyle = '#9fb8e0'; g.beginPath(); g.moveTo(240, 384); g.lineTo(270, 60); g.lineTo(300, 384); g.fill();
    const t = X.tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; add(plane(1.92, 1.42), new THREE.MeshBasicMaterial({ map: t, fog: false }), 0, 0, 0.03, win, { cast: false }); }
  for (const [w, h, x, y] of [[2.16, 0.1, 0, 0.78], [2.16, 0.1, 0, -0.78], [0.1, 1.6, -1.03, 0], [0.1, 1.6, 1.03, 0], [0.06, 1.5, 0, 0], [2.0, 0.05, 0, 0.25]]) add(box(w, h, 0.08), M.white, x, y, 0.06, win);
  add(box(2.4, 0.08, 0.3), M.white, 0, -0.84, 0.15, win);
  // curtains
  for (const s of [-1, 1]) { const c = add(box(0.5, 2.0, 0.08), col('#d9a53a'), s * 1.35, 0.1, 0.18, win); DYN.push((S, f) => { c.rotation.z = 0.02 * Math.sin(f * 0.05 + s); }); }
  // sofa (mustard) facing +z, centre (0, -1.9)
  const sofa = grp(L, -0.4, 0, -2.1); const sc = col('#d9a53a'), sc2 = col('#c4902a');
  add(box(2.6, 0.45, 0.95), sc, 0, 0.3, 0, sofa); add(box(2.6, 0.8, 0.28), sc2, 0, 0.75, -0.36, sofa); for (const s of [-1, 1]) add(box(0.28, 0.65, 0.95), sc2, s * 1.3, 0.45, 0, sofa);
  for (const s of [-1, 1]) { const cu = add(box(1.12, 0.16, 0.8), sc, s * 0.6, 0.6, 0.05, sofa); }
  const pil = add(box(0.4, 0.4, 0.12), M.teal, -1.0, 0.82, -0.18, sofa); pil.rotation.z = 0.3; add(box(0.36, 0.36, 0.12), M.pink, 1.0, 0.82, -0.18, sofa).rotation.z = -0.25;
  for (const [a, b] of [[-1.3, -0.4], [1.3, -0.4], [-1.3, 0.4], [1.3, 0.4]]) add(cyl(0.04, 0.03, 0.1, 6), M.dark, a, 0.05, b, sofa);
  lW.seat = [-0.4, 0.68, -1.95];
  // coffee table + pizza box + mug + remote
  const ct = grp(L, -0.3, 0, -0.6); add(box(1.3, 0.06, 0.65), M.woodL, 0, 0.42, 0, ct); for (const [a, b] of [[-0.6, -0.28], [0.6, -0.28], [-0.6, 0.28], [0.6, 0.28]]) add(box(0.05, 0.4, 0.05), M.wood, a, 0.2, b, ct);
  add(box(0.5, 0.06, 0.5), col('#e8d8b8'), -0.3, 0.48, 0, ct); const lid = add(box(0.5, 0.02, 0.5), col('#e8d8b8'), -0.3, 0.6, -0.2, ct); lid.rotation.x = -1.0;
  add(cyl(0.05, 0.045, 0.1, 12), M.red, 0.35, 0.5, 0.1, ct); add(box(0.06, 0.02, 0.2), M.dark, 0.2, 0.46, -0.15, ct).rotation.y = 0.4;
  // floor lamp (warm), bookshelf, plant, TV, clock, calendar, posters
  const fl = grp(L, -2.6, 0, -2.3); add(cyl(0.2, 0.22, 0.04, 14), M.dark, 0, 0.02, 0, fl); add(cyl(0.025, 0.025, 1.7, 8), M.dark, 0, 0.85, 0, fl); const shade = add(cyl(0.2, 0.32, 0.35, 16, 1), col('#f6e3a0'), 0, 1.78, 0, fl); add(sph(0.08), glow('#fff3c0'), 0, 1.7, 0, fl, { cast: false });
  lW.lamp = lamp(L, -2.6, 1.6, -2.0, '#ffd49a', 5, 8);
  const bs = grp(L, -3.55, 0, 0.6, Math.PI / 2); add(box(1.6, 2.2, 0.4), M.wood, 0, 1.1, 0, bs); { const r = R(4); for (let sh = 0; sh < 4; sh++) { add(box(1.5, 0.04, 0.36), M.woodL, 0, 0.3 + sh * 0.5, 0.02, bs); let x = -0.7; while (x < 0.66) { const w = 0.05 + r() * 0.07, h = 0.28 + r() * 0.14; add(box(w, h, 0.26), [M.red, M.blue, M.yellow, M.green, M.purple, M.orange, M.teal][Math.floor(r() * 7)], x + w / 2, 0.32 + sh * 0.5 + h / 2, 0.05, bs); x += w + 0.01; } } }
  potPlant(L, 2.9, 0, -2.5, 2.4, 11); potPlant(L, -3.2, 0, -2.6, 1.6, 12);
  const tv = grp(L, -0.4, 0, 2.6, Math.PI); add(box(1.6, 0.5, 0.45), M.wood, 0, 0.25, 0, tv); add(box(1.5, 0.85, 0.06), M.black, 0, 1.0, 0, tv); const tvs = new Screen(256, 144); add(plane(1.4, 0.78), tvs.mat, 0, 1.0, 0.035, tv, { cast: false });
  DYN.push((S, f) => { tvs.draw('tv' + Math.floor(f / 6) % 4, (g, w, h) => { const cs = ['#3a7ad0', '#d05a3a', '#3ad08a', '#d0b83a']; g.fillStyle = cs[Math.floor(f / 6) % 4]; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(80 + (f % 30) * 3, 70, 30, 0, 7); g.fill(); }); });
  // wall clock (ticking)
  const clk = grp(L, 3.72, 2.15, -1.2, -Math.PI / 2); add(cyl(0.3, 0.3, 0.06, 24), M.white, 0, 0, 0, clk).rotation.x = Math.PI / 2; add(new THREE.TorusGeometry(0.3, 0.035, 6, 24), M.red, 0, 0, 0.02, clk);
  const hand = grp(clk, 0, 0, 0.05); add(box(0.02, 0.24, 0.01), M.dark, 0, 0.1, 0, hand); const hand2 = grp(clk, 0, 0, 0.045); add(box(0.035, 0.16, 0.01), M.dark, 0, 0.07, 0, hand2);
  DYN.push((S, f) => { hand.rotation.z = -Math.floor(f / 30) * Math.PI / 30; hand2.rotation.z = -1.2 - f * 0.0006; });
  // wall calendar with flipping pages (FULL stamps) on the right wall
  const cal = grp(L, 3.72, 1.35, 0.3, -Math.PI / 2); lW.cal = cal;
  add(box(0.9, 1.1, 0.03), M.white, 0, 0, 0, cal); add(box(0.92, 0.18, 0.05), M.red, 0, 0.5, 0.01, cal);
  const calPage = (n) => { const c = document.createElement('canvas'); c.width = 360; c.height = 400; const g = c.getContext('2d'); g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, 360, 400); g.fillStyle = '#c0392b'; g.fillRect(0, 0, 360, 56); g.fillStyle = '#fff'; g.font = '40px Lilita'; g.textAlign = 'center'; g.fillText(['WEEK 1', 'WEEK 2', 'WEEK 3', 'WEEK 4', 'WEEK 5', 'WEEK 6', 'WEEK 7'][n % 7], 180, 44);
    g.strokeStyle = '#8a8a9a'; g.lineWidth = 2; for (let i = 0; i <= 7; i++) { g.beginPath(); g.moveTo(10 + i * 48.5, 70); g.lineTo(10 + i * 48.5, 390); g.stroke(); } for (let j = 0; j <= 5; j++) { g.beginPath(); g.moveTo(10, 70 + j * 64); g.lineTo(350, 70 + j * 64); g.stroke(); }
    g.save(); g.translate(180, 230); g.rotate(-0.3); g.strokeStyle = '#d2302a'; g.lineWidth = 12; g.strokeRect(-140, -55, 280, 110); g.fillStyle = '#d2302a'; g.font = '100px Lilita'; g.fillText('FULL', 0, 36); g.restore(); const t = X.tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return toon({ map: t, side: THREE.DoubleSide }); };
  lW.pages = []; for (let i = 0; i < 7; i++) { const pg = grp(cal, 0, 0.42, 0.03 + (7 - i) * 0.004); const m = add(plane(0.84, 0.9), calPage(i), 0, -0.47, 0, pg, { cast: false }); lW.pages.push(pg); }
  DYN.push((S, f) => { const k = S.calFlip ?? 0; lW.pages.forEach((pg, i) => { const t = Math.max(0, Math.min(1, k - i)); pg.rotation.x = -t * 2.9; pg.visible = t < 0.999; }); });
  // posters
  signBoard({ lines: ['EAT', 'LOCAL'], bg: '#f2c14e', fg: '#c0392b' }, 0.7, 0.9, -3.72, 1.7, -1.6, L, Math.PI / 2);
  { const c = X.sign({ w: 512, h: 640, lines: ['★★★★★', 'LONDON', 'EATS'], bg: '#2f4f7a', fg: '#f2c14e' }); const t = X.tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; add(box(0.8, 1.0, 0.03), [M.dark, M.dark, M.dark, M.dark, toon({ map: t }), M.dark], -1.6, 1.85, -RD / 2 + 0.08, L); }
  // WANT-IT meter: thermometer on a stand next to the sofa
  const meter = grp(L, 2.95, 0, -0.9); lW.meter = meter;
  add(box(0.5, 0.06, 0.4), M.dark, 0, 0.03, 0, meter); add(cyl(0.16, 0.16, 1.9, 16, 1, true), toon({ color: '#e8f4ff', transparent: true, opacity: 0.55, side: THREE.DoubleSide }), 0, 1.15, 0, meter); add(sph(0.26, 16, 12), M.red, 0, 0.3, 0, meter);
  const fluid = add(cyl(0.11, 0.11, 1, 14), M.red, 0, 0.3, 0, meter); for (let i = 0; i < 8; i++) add(box(0.12, 0.02, 0.02), M.dark, -0.18, 0.55 + i * 0.22, 0.12, meter);
  const ms = signBoard({ lines: ['WANT IT!'], bg: '#f6efdc', fg: '#c0392b' }, 0.9, 0.3, 0, 2.3, 0, meter); add(new THREE.TorusGeometry(0.16, 0.025, 6, 16), M.metal, 0, 2.1, 0, meter).rotation.x = Math.PI / 2;
  DYN.push((S, f) => { const k = Math.max(0.02, S.meter ?? 0.1); fluid.scale.y = k * 1.8; fluid.position.y = 0.3 + k * 0.9; meter.visible = (S.meterOn ?? 0) > 0; meter.scale.setScalar(Math.min(1, S.meterOn ?? 0)); ms.rotation.z = 0.04 * Math.sin(f * 0.3); });
  lW.light = lamp(L, 0, 2.5, 0.5, '#fff1dc', 6, 12);
  L.children.forEach((o) => { if (o.isMesh && o.geometry.type === 'BoxGeometry' && (o.geometry.parameters.width > 5 || o.geometry.parameters.depth > 5)) o.castShadow = false; });
}

// ---------------- RANKING PLAZA (set P) ----------------
const PZ = SETS.P; const pW = {};
{
  ground(160, 160, M.grass, 3, 0, -0.01, 0, PZ);
  ground(40, 50, M.tiles2, 2.5, 0, 0.0, 6, PZ);
  // the ranking pyramid: tiers of mini restaurants
  const pyr = grp(PZ, 0, 0, -14); pW.pyr = pyr; const tiers = 8, TH = 2.2;
  const merged = { pos: [], nor: [], colr: [] }; const pushGeo = (geo, m4, c) => { const g2 = geo.clone().applyMatrix4(m4).toNonIndexed(); const p = g2.attributes.position.array, n = g2.attributes.normal.array; const cc = new THREE.Color(c); for (let i = 0; i < p.length; i++) { merged.pos.push(p[i]); merged.nor.push(n[i]); } for (let i = 0; i < p.length / 3; i++) merged.colr.push(cc.r, cc.g, cc.b); };
  const r = R(77); const cols = ['#e86a5a', '#f2c14e', '#5aa8e8', '#7ac05a', '#e88ac0', '#f08a24', '#9a7ae0', '#f6efdc', '#5ad0c0'];
  const bgeo = new THREE.BoxGeometry(1, 1, 1), rgeo = new THREE.ConeGeometry(0.75, 0.5, 4), agw = new THREE.BoxGeometry(1, 0.08, 0.4);
  for (let t = 0; t < tiers; t++) { const half = 15 - t * 1.75; add(tbox(half * 2, TH, half * 2, 2), [M.stone, M.stone, M.tiles, M.tiles, M.stone, M.stone][0], 0, t * TH + TH / 2, 0, pyr);
    for (let side = 0; side < 4; side++) { const n = Math.max(2, Math.floor(half * 2 / 1.25)); for (let i = 0; i < n; i++) { const along = -half + 0.6 + i * (half * 2 - 1.2) / (n - 1); const inset = half - 0.75; const yb = (t + 1) * TH; const ang = side * Math.PI / 2; const x = Math.cos(ang) * inset - Math.sin(ang) * along, z = Math.sin(ang) * inset + Math.cos(ang) * along; if (t === tiers - 1) continue;
        const h = 0.7 + r() * 0.6; const m4 = new THREE.Matrix4().compose(new THREE.Vector3(x, yb + h / 2, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -ang + Math.PI / 2, 0)), new THREE.Vector3(0.9, h, 0.9)); pushGeo(bgeo, m4, cols[Math.floor(r() * cols.length)]);
        const m5 = new THREE.Matrix4().compose(new THREE.Vector3(x, yb + h + 0.25, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 4 - ang, 0)), new THREE.Vector3(0.9, 1, 0.9)); pushGeo(rgeo, m5, ['#c0392b', '#3d6fb5', '#2e211d', '#5f9a3a'][Math.floor(r() * 4)]);
        const off = new THREE.Vector3(Math.cos(ang), 0, Math.sin(ang)).multiplyScalar(0.5); const m6 = new THREE.Matrix4().compose(new THREE.Vector3(x + off.x, yb + h * 0.55, z + off.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.4 * 0, -ang + Math.PI / 2, 0)), new THREE.Vector3(0.9, 1, 1)); pushGeo(agw, m6, ['#ffffff', '#f2c14e', '#e86a5a'][Math.floor(r() * 3)]);
      } } }
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(merged.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(merged.nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(merged.colr, 3)); add(g, toon({ vertexColors: true }), 0, 0, 0, pyr); }
  // tier number banners (rank ranges)
  const ranks = ['#18,000', '#9,000', '#4,000', '#1,000', '#200', '#50', '#10'];
  for (let t = 0; t < 7; t++) { const half = 15 - t * 1.75; signBoard({ lines: [ranks[t]], bg: '#f6efdc', fg: '#2e211d' }, 1.6, 0.6, 0, t * TH + TH / 2, half + 0.04, pyr); }
  // stairs up the front
  for (let i = 0; i < 40; i++) add(box(2.2, 0.44, 0.7), M.white, 0, i * 0.44 + 0.22, 15.2 - i * 0.35, pyr);
  // top: gold pedestal + the shed replica (#1)
  const topY = tiers * TH; pW.topY = topY - 14 * 0; const ped = grp(pyr, 0, topY, 0); add(cyl(2.4, 2.8, 0.6, 24), M.gold, 0, 0.3, 0, ped); add(cyl(2.0, 2.4, 0.4, 24), col('#e8b23a'), 0, 0.8, 0, ped);
  const mini = grp(ped, 0, 1.0, 0); { const S = 1; add(box(2.4, 1.7, 1.8), M.clap, 0, 0.85, 0, mini); for (const s of [-1, 1]) { const rf = add(tbox(2.8, 0.08, 1.2, 1.5), M.felt, 0, 1.95, s * 0.48, mini); rf.rotation.x = s * 0.5; } const gb = new THREE.Shape(); gb.moveTo(-1.2, 0); gb.lineTo(1.2, 0); gb.lineTo(0, 0.55); gb.closePath(); add(new THREE.ExtrudeGeometry(gb, { depth: 1.8, bevelEnabled: false }), M.clap, 0, 1.7, -0.9, mini); add(box(0.6, 1.2, 0.05), M.fence2, -0.6, 0.6, 0.92, mini); add(box(0.7, 0.5, 0.05), toon({ color: '#ffcf6a' }), 0.5, 1.0, 0.92, mini); signBoard({ lines: ['THE SHED'], bg: '#f2c14e' }, 1.2, 0.32, 0, 1.92, 0.96, mini); }
  pW.mini = mini;
  const flagP = grp(ped, 1.6, 1.0, -0.6); add(cyl(0.04, 0.04, 3.2, 8), M.dark, 0, 1.6, 0, flagP); const flag = grp(flagP, 0, 2.9, 0); const fm = add(new THREE.PlaneGeometry(1.2, 0.7, 8, 2), toon({ map: (() => { const t = X.tx(X.sign({ w: 384, h: 224, lines: ['#1'], bg: '#c0392b', fg: '#ffffff', border: '#8a1f2a', round: 4 })); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; })(), side: THREE.DoubleSide }), 0.62, 0, 0, flag);
  fm.userData.base = fm.geometry.attributes.position.array.slice(); DYN.push((S, f) => { const pa = fm.geometry.attributes.position, b = fm.userData.base; for (let i = 0; i < pa.count; i++) { const x = b[i * 3]; pa.setZ(i, Math.sin(f * 0.25 + x * 4) * 0.1 * (x + 0.6)); } pa.needsUpdate = true; });
  // five giant stars above the shed (pop in)
  pW.stars = []; for (let i = 0; i < 5; i++) { const s = add(STAR, M.gold, (i - 2) * 1.6, topY + 5.2 + (i === 2 ? 0.6 : i % 2 ? 0.3 : 0), 0.5, pyr); s.scale.setScalar(1.4); pW.stars.push(s); }
  DYN.push((S, f) => { const k = S.stars5 ?? 5; pW.stars.forEach((s, i) => { const t = Math.max(0, Math.min(1, (k - i) * 1)); const e = t <= 0 ? 0 : 1 + 0.35 * Math.sin(t * Math.PI) ; s.scale.setScalar(1.4 * e * Math.min(1, t * 1.6)); s.visible = t > 0; s.rotation.y = Math.sin(f * 0.05 + i) * 0.4 + (1 - t) * 3; }); });
  // spotlight beams (no ink)
  pW.beams = []; for (const [x, z, a] of [[-6, 6, 0.35], [6, 6, -0.35], [-10, -4, 0.5], [10, -4, -0.5]]) { const b = new THREE.Mesh(new THREE.ConeGeometry(2.2, 26, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, fog: false })); b.position.set(x, 13, z); b.rotation.z = a; b.userData.ndSkip = true; pyr.add(b); pW.beams.push(b); add(cyl(0.5, 0.6, 0.6, 12), M.dark, x - Math.sin(a) * 13 * 0, 0.3, z, pyr); }
  DYN.push((S, f) => { pW.beams.forEach((b, i) => { b.rotation.x = 0.25 * Math.sin(f * 0.03 + i * 1.7); }); });
  // big base sign
  signBoard({ lines: ['18,000', 'RESTAURANTS'], bg: '#ffffff', fg: '#2e211d', stroke: null }, 5.0, 2.2, -8.5, 3.2, 8, PZ, 0.25, 0.15); add(box(0.15, 2.2, 0.15), M.dark, -10.2, 1.1, 8, PZ); add(box(0.15, 2.2, 0.15), M.dark, -6.8, 1.1, 8.8, PZ);
  // ---- gallery: easels with framed dish "art" ----
  pW.frames = []; [[-8, 13, 0.5], [-5, 15.5, 0.25], [-2, 17, 0.1]].forEach(([x, z, ry], i) => { const e = grp(PZ, x, 0, z, ry); for (const s of [-1, 1]) { const l = add(box(0.06, 2.2, 0.06), M.wood, s * 0.45, 1.05, 0, e); l.rotation.z = -s * 0.15; } const bl = add(box(0.06, 2.2, 0.06), M.wood, 0, 1.05, -0.35, e); bl.rotation.x = 0.3; add(box(1.2, 0.06, 0.12), M.wood, 0, 0.95, 0.05, e);
    const fr = grp(e, 0, 1.7, 0.05); fr.rotation.x = -0.12; add(box(1.5, 1.5, 0.1), M.gold, 0, 0, 0, fr); const t = X.tx(X.dishPainting(i + 1, ['#2d2a3a', '#3a2a2a', '#1e3a3a'][i])); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; add(plane(1.2, 1.2), toon({ map: t }), 0, 0, 0.06, fr, { cast: false }); for (const [a, b] of [[-0.75, 0], [0.75, 0], [0, 0.75], [0, -0.75]]) add(box(a ? 0.1 : 1.6, a ? 1.6 : 0.1, 0.16), col('#d9a53a'), a, b, 0, fr); pW.frames.push(fr); });
  signBoard({ lines: ['FOOD', 'AS ART'], bg: '#2e211d', fg: '#f2c14e', border: '#f2c14e' }, 1.4, 0.8, -12.6, 2.2, 18.2, PZ, 0.7); add(box(0.08, 1.8, 0.08), M.dark, -12.6, 0.9, 18.2, PZ);
  // ---- map board with "?" pin ----
  const map = grp(PZ, 7.5, 0, 13, -0.4); pW.map = map; add(box(0.12, 2.0, 0.12), M.dark, -1.0, 1.0, 0, map); add(box(0.12, 2.0, 0.12), M.dark, 1.0, 1.0, 0, map);
  { const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d'); g.fillStyle = '#e8e0c8'; g.fillRect(0, 0, 512, 384); g.strokeStyle = '#7fc8e8'; g.lineWidth = 26; g.beginPath(); g.moveTo(0, 220); g.bezierCurveTo(150, 120, 300, 320, 512, 200); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 10; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 60 + 20, 384); g.stroke(); g.beginPath(); g.moveTo(0, i * 50); g.lineTo(512, i * 46 + 10); g.stroke(); } g.fillStyle = '#9ad07a'; g.fillRect(40, 40, 90, 60); g.fillRect(330, 260, 120, 80); g.fillStyle = '#2e211d'; g.font = '44px Lilita'; g.fillText('ADDRESS: ???', 120, 360); g.lineWidth = 12; g.strokeStyle = '#2e211d'; g.strokeRect(6, 6, 500, 372);
    const t = X.tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; add(box(2.4, 1.8, 0.08), [M.dark, M.dark, M.dark, M.dark, toon({ map: t }), M.dark], 0, 2.4, 0, map); }
  const qpin = grp(map, 0.2, 3.4, 0.4); pW.qpin = qpin; { const qt = add(new THREE.TorusGeometry(0.32, 0.12, 8, 18, Math.PI * 1.4), M.red, 0, 0.35, 0, qpin); qt.rotation.z = -0.5; add(cyl(0.12, 0.12, 0.4, 10), M.red, 0, -0.15, 0, qpin); add(sph(0.14, 10, 8), M.red, 0, -0.62, 0, qpin); add(new THREE.ConeGeometry(0.08, 0.5, 8), M.dark, 0, -1.0, 0, qpin).rotation.x = Math.PI; }
  DYN.push((S, f) => { qpin.position.y = 3.4 + Math.abs(Math.sin(f * 0.18)) * 0.35; qpin.rotation.y = Math.sin(f * 0.07) * 0.5; });
  // ---- velvet rope + APPOINTMENT ONLY ----
  const vr = grp(PZ, 3, 0, 17.5, -0.15); pW.rope = vr; for (let i = 0; i < 4; i++) { const x = -2.4 + i * 1.6; add(cyl(0.18, 0.22, 0.08, 12), M.gold, x, 0.04, 0, vr); add(cyl(0.05, 0.05, 1.0, 10), M.gold, x, 0.5, 0, vr); add(sph(0.09, 10, 8), M.gold, x, 1.04, 0, vr);
    if (i < 3) { const pts = []; for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push(new THREE.Vector3(x + t * 1.6, 0.95 - Math.sin(t * Math.PI) * 0.3, 0)); } add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.045, 6), M.velvet, 0, 0, 0, vr); } }
  signBoard({ lines: ['APPOINTMENT', 'ONLY'], bg: '#2e211d', fg: '#f2c14e', border: '#f2c14e' }, 1.5, 0.7, -2.4, 1.75, 0.05, vr); add(box(0.06, 0.7, 0.06), M.gold, -2.4, 1.2, 0, vr);
  { const fs_ = grp(PZ, 1.3, 0, 9.3); pW.foodStand = fs_; add(cyl(0.35, 0.45, 1.0, 16), M.white, 0, 0.5, 0, fs_); add(cyl(0.42, 0.42, 0.06, 16), M.gold, 0, 1.02, 0, fs_); add(box(0.3, 0.06, 0.22), M.tray, 0, 1.08, 0, fs_); add(box(0.27, 0.03, 0.19), M.mush, 0, 1.11, 0, fs_); signBoard({ lines: [{ t: '£1', c: '#c0392b' }], bg: '#f2d23a' }, 0.14, 0.08, 0.06, 1.14, 0.06, fs_, 0, 0.01).rotation.x = -1.2; signBoard({ lines: ['THE FOOD'], bg: '#f6efdc', fg: '#2e211d' }, 0.7, 0.24, 0, 0.6, 0.4, fs_); }
  signBoard({ lines: ['QUEUE', 'STARTS HERE'], bg: '#c0392b', fg: '#ffffff', border: '#2e211d' }, 1.4, 0.7, 2.6, 1.9, 3.2, PZ, -0.2); add(box(0.08, 1.6, 0.08), M.dark, 2.6, 0.8, 3.2, PZ);
  // bunting, trees, food stalls, balloons, birds, far skyline
  { for (let k = 0; k < 2; k++) { const a = new THREE.Vector3(-18, 6, 10 - k * 10), b = new THREE.Vector3(18, 6, 12 - k * 10); for (let i = 0; i < 24; i++) { const t = (i + 0.5) / 24; const p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * 1.4; const fl = add(new THREE.ConeGeometry(0.22, 0.45, 3), [M.red, M.yellow, M.blue, M.green, M.pink][i % 5], p.x, p.y - 0.2, p.z, PZ, { cast: false }); fl.rotation.x = Math.PI; DYN.push((S, f) => { fl.rotation.z = 0.15 * Math.sin(f * 0.12 + i); }); } add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, -1.4, 0)), b]), 30, 0.02, 4), M.dark, 0, 0, 0, PZ, { cast: false }); } }
  const rr = R(91); for (let i = 0; i < 16; i++) { const a = rr() * Math.PI * 2, d = 26 + rr() * 30; tree(PZ, Math.cos(a) * d, Math.sin(a) * d - 10, 5 + rr() * 4, 1.3, 70 + i); }
  for (let i = 0; i < 6; i++) { const st = grp(PZ, -18 + (i % 3) * 3.4 + (i > 2 ? 30 : 0), 0, 18 - (i % 3) * 4, i > 2 ? -0.6 : 0.6); add(box(2.4, 1.0, 1.2), M.woodL, 0, 0.5, 0, st); for (const s of [-1, 1]) add(box(0.08, 2.3, 0.08), M.wood, s * 1.15, 1.15, 0.55, st); const aw = add(box(2.6, 0.08, 1.5), [M.red, M.blue, M.yellow, M.green, M.pink, M.orange][i], 0, 2.3, 0.2, st); aw.rotation.x = 0.25; for (let k = 0; k < 5; k++) add(sph(0.12, 8, 6), [M.red, M.yellow, M.orange, M.green][k % 4], -0.8 + k * 0.4, 1.1, 0.1, st, { cast: false }); }
  pW.balloons = []; for (let i = 0; i < 3; i++) { const bg = grp(PZ, -40 + i * 38, 30 + i * 6, -60 - i * 15); add(sph(4, 16, 12), [M.red, M.yellow, M.teal][i], 0, 0, 0, bg); add(box(1.4, 1.0, 1.4), M.wood, 0, -6, 0, bg); for (const s of [-1, 1]) add(cyl(0.03, 0.03, 2.4, 4), M.dark, s * 0.6, -4.6, 0, bg); pW.balloons.push(bg); }
  DYN.push((S, f) => { pW.balloons.forEach((b, i) => { b.position.y = 30 + i * 6 + Math.sin(f * 0.02 + i) * 1.2; b.position.x = -40 + i * 38 + f * 0.01; }); });
  { const tw = toon({ color: '#8fa7c8' }); const r2 = R(9); for (let i = 0; i < 26; i++) { const a = -2.6 + i * 0.2, d = 140 + r2() * 40, h = 20 + r2() * 50; add(box(10 + r2() * 8, h, 10), tw, Math.cos(a) * d, h / 2, Math.sin(a) * d, PZ, { cast: false }); } }
}

// ---------------- JOURNALIST FLAT (set J) ----------------
const JF = SETS.J; const jW = {};
{
  const RW = 7, RD = 6, RHt = 2.8;
  ground(RW, RD, M.floor, 2.0, 0, 0, 0, JF); ground(2.6, 1.8, M.rug, 2.6, 1.6, 0.008, -1.2, JF);
  wallT(RW, RHt, 0.12, M.wallp2, 1.2, 0, RHt / 2, -RD / 2, JF); wallT(0.12, RHt, RD, M.wallp2, 1.2, -RW / 2, RHt / 2, 0, JF); wallT(0.12, RHt, RD, M.wallp2, 1.2, RW / 2, RHt / 2, 0, JF); add(box(RW, 0.1, RD), M.white, 0, RHt + 0.05, 0, JF);
  // window with daylight (left part of back wall)
  const win = grp(JF, -1.9, 1.6, -RD / 2 + 0.08); { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5aa0f0'); gr.addColorStop(1, '#c8e4ff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(80, 70, 40, 18, 0, 0, 7); g.ellipse(110, 62, 30, 20, 0, 0, 7); g.fill(); const r = R(3); for (let i = 0; i < 8; i++) { const h = 60 + r() * 90; g.fillStyle = ['#c86a4a', '#b85a3a', '#d8a080'][i % 3]; g.fillRect(i * 34, 256 - h, 30, h); g.fillStyle = '#2e211d'; g.fillRect(i * 34 + 8, 256 - h - 14, 8, 14); } const t = X.tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; add(plane(1.4, 1.3), new THREE.MeshBasicMaterial({ map: t, fog: false }), 0, 0, 0.02, win, { cast: false }); }
  for (const [w, h, x, y] of [[1.56, 0.08, 0, 0.68], [1.56, 0.08, 0, -0.68], [0.08, 1.44, -0.74, 0], [0.08, 1.44, 0.74, 0], [0.05, 1.3, 0, 0], [1.4, 0.05, 0, 0]]) add(box(w, h, 0.08), M.white, x, y, 0.05, win);
  // desk with laptop (review / website screen), lamp, mug, papers, £10 jar, burner phone
  const desk = grp(JF, -1.4, 0, -1.7); jW.desk = desk; add(box(2.2, 0.07, 0.9), M.woodL, 0, 0.76, 0, desk); for (const [a, b] of [[-1.0, -0.38], [1.0, -0.38], [-1.0, 0.38], [1.0, 0.38]]) add(box(0.06, 0.74, 0.06), M.wood, a, 0.37, b, desk); add(box(0.6, 0.6, 0.8), M.wood, 0.75, 0.42, 0, desk);
  const lap = grp(desk, -0.35, 0.8, 0.0, 0.45); add(box(0.62, 0.025, 0.42), M.metal, 0, 0, 0.0, lap); const scrG = grp(lap, 0, 0.012, -0.2); scrG.rotation.x = -0.22; add(box(0.62, 0.42, 0.02), M.metal, 0, 0.21, 0, scrG); jW.screen = new Screen(512, 340); add(plane(0.57, 0.37), jW.screen.mat, 0, 0.21, 0.012, scrG, { cast: false }); jW.lap = lap;
  const dl = grp(desk, -0.85, 0.8, -0.2); add(cyl(0.1, 0.12, 0.04, 12), M.teal, 0, 0.02, 0, dl); const arm = add(cyl(0.015, 0.015, 0.55, 6), M.teal, 0.06, 0.28, 0, dl); arm.rotation.z = -0.25; add(new THREE.ConeGeometry(0.12, 0.16, 12, 1, true), M.teal, 0.16, 0.55, 0, dl).rotation.z = 0.6; add(sph(0.04), glow('#fff3c0'), 0.18, 0.5, 0, dl, { cast: false });
  add(cyl(0.05, 0.045, 0.1, 12), M.yellow, 0.4, 0.85, 0.2, desk); for (let i = 0; i < 5; i++) { const p = add(box(0.3, 0.005, 0.4), M.white, 0.55 + i * 0.03, 0.8 + i * 0.006, -0.15, desk); p.rotation.y = 0.2 * i; }
  const jar = grp(desk, 0.75, 0.8, 0.15); jW.jar = jar; add(cyl(0.13, 0.12, 0.3, 16, 1, true), toon({ color: '#dff2ff', transparent: true, opacity: 0.5, side: THREE.DoubleSide }), 0, 0.15, 0, jar); add(cyl(0.12, 0.12, 0.02, 16), toon({ color: '#cfe8ff', transparent: true, opacity: 0.6 }), 0, 0.01, 0, jar);
  signBoard({ lines: ['£10', 'EACH'], bg: '#f6efdc', fg: '#c0392b', border: '#2e211d' }, 0.18, 0.14, 0, 0.16, 0.135, jar, 0, 0.01);
  jW.jarNotes = []; for (let i = 0; i < 10; i++) { const n = add(box(0.16, 0.06, 0.012), col('#c88a5a'), (i % 3 - 1) * 0.03, 0.03 + i * 0.025, (i % 2) * 0.02, jar); n.rotation.set(0.3 * i, i, 0.2); jW.jarNotes.push(n); }
  DYN.push((S, f) => { const k = S.jarFill ?? 0; jW.jarNotes.forEach((n, i) => n.visible = i < k); });
  // burner phone (3D flip phone) + tiny flame (the "burner" joke)
  const bp = grp(desk, 0.25, 0.8, 0.25); jW.burner = bp; add(box(0.09, 0.03, 0.18), col('#3a3f4a'), 0, 0.015, 0, bp); const bpl = grp(bp, 0, 0.03, -0.09); bpl.rotation.x = -1.9; add(box(0.09, 0.02, 0.17), col('#3a3f4a'), 0, 0, 0.085, bpl); add(plane(0.07, 0.09), glow('#a8f0a0'), 0, 0.012, 0.09, bpl, { cast: false }).rotation.x = -Math.PI / 2;
  const bf = grp(bp, 0, 0.04, 0.02); const bfl = add(new THREE.ConeGeometry(0.035, 0.12, 8), glow('#ff8a2a'), 0, 0.06, 0, bf, { cast: false }); add(new THREE.ConeGeometry(0.02, 0.07, 8), glow('#ffe04a'), 0, 0.045, 0.004, bf, { cast: false });
  DYN.push((S, f) => { bp.visible = (S.burner ?? 0) > 0; const k = S.burner ?? 0; bp.position.y = 0.8 + Math.max(0, 1 - k) * 1.2; bp.rotation.y = (1 - Math.min(1, k)) * 3; bf.visible = (S.burnerFlame ?? 0) > 0; bfl.scale.set(1 + 0.2 * Math.sin(f * 1.1), 1 + 0.3 * Math.sin(f * 0.8), 1); });
  // photo set: table with cloth, plate with sponge "dish" + shaving foam, tripod camera, softbox
  const ps = grp(JF, 1.7, 0, -0.9); jW.photo = ps; add(cyl(0.5, 0.5, 0.05, 20), col('#f6efdc'), 0, 0.78, 0, ps); add(cyl(0.52, 0.52, 0.25, 20, 1, true), col('#f6efdc'), 0, 0.68, 0, ps); add(cyl(0.05, 0.05, 0.7, 8), M.dark, 0, 0.38, 0, ps);
  const sp = grp(ps, 0, 0.81, 0); jW.dish = sp; add(cyl(0.24, 0.19, 0.03, 24), M.white, 0, 0.015, 0, sp); add(box(0.22, 0.09, 0.14), M.sponge, 0, 0.075, 0, sp); add(box(0.22, 0.025, 0.14), M.scourer, 0, 0.13, 0, sp);
  jW.foam = []; for (let i = 0; i < 7; i++) { const fm = add(new THREE.TorusGeometry(0.075 - i * 0.008, 0.035 - i * 0.003, 8, 16), M.foam, 0, 0.17 + i * 0.035, 0, sp); fm.rotation.x = Math.PI / 2; jW.foam.push(fm); } const tip = add(new THREE.ConeGeometry(0.025, 0.07, 8), M.foam, 0, 0.43, 0, sp); jW.foam.push(tip);
  for (let i = 0; i < 4; i++) add(sph(0.018, 6, 5), M.red, Math.cos(i * 1.6) * 0.16, 0.04, Math.sin(i * 1.6) * 0.16, sp, { cast: false });
  DYN.push((S, f) => { const k = S.foam ?? 0; jW.foam.forEach((m, i) => { const t = Math.max(0, Math.min(1, k * jW.foam.length - i)); m.visible = t > 0; m.scale.setScalar(Math.max(0.01, t)); }); });
  const tri = grp(JF, 1.1, 0, 0.3, 0.6); jW.cam = tri; for (let i = 0; i < 3; i++) { const l = add(cyl(0.015, 0.015, 1.4, 6), M.dark, Math.cos(i * 2.1) * 0.18, 0.68, Math.sin(i * 2.1) * 0.18, tri); l.rotation.set(Math.sin(i * 2.1) * 0.25, 0, -Math.cos(i * 2.1) * 0.25); } add(box(0.22, 0.15, 0.12), M.black, 0, 1.45, 0, tri); const lens = add(cyl(0.05, 0.06, 0.12, 12), M.dark, 0, 1.45, -0.1, tri); lens.rotation.x = Math.PI / 2; const fls = add(box(0.08, 0.04, 0.04), glow('#ffffff'), 0.05, 1.56, 0, tri, { cast: false }); jW.flashBulb = fls;
  const sb = grp(JF, 2.9, 0, -0.2, -0.9); add(cyl(0.02, 0.02, 1.8, 6), M.dark, 0, 0.9, 0, sb); const sbox = add(box(0.7, 0.7, 0.1), glow('#fff8e8'), 0, 1.8, 0, sb, { cast: false }); add(box(0.78, 0.78, 0.08), M.dark, 0, 1.8, -0.06, sb);
  // shaving foam can on the table + big label
  const can = grp(ps, 0.32, 0.81, 0.12); jW.can = can; DYN.push((S, f) => { const k = S.canLift ?? 0; can.position.set(0.32 - 0.3 * k, 0.81 + 0.55 * k, 0.12 - 0.1 * k); can.rotation.z = k * 2.4; can.rotation.x = k * 0.3 * Math.sin(f * 0.6); }); add(cyl(0.06, 0.06, 0.26, 14), M.blue, 0, 0.13, 0, can); add(cyl(0.03, 0.04, 0.05, 10), M.white, 0, 0.29, 0, can); signBoard({ lines: ['SHAVING', 'FOAM'], bg: '#ffffff', fg: '#2f7fd0', border: '#2f7fd0' }, 0.2, 0.12, 0, 0.14, 0.065, can, 0, 0.01);
  // sponge pack on the floor/table with label
  signBoard({ lines: ['SPONGES', { t: 'x10', c: '#c0392b' }], bg: '#f2d23a', fg: '#2e211d' }, 0.35, 0.25, -0.35, 0.95, 0.1, ps, 0.4, 0.12);
  // friends' sofa (back right) + their laptops
  const sofa = grp(JF, 1.4, 0, -2.45); const sc = col('#3d6fb5'), sc2 = col('#2f5a9a'); add(box(2.4, 0.42, 0.85), sc, 0, 0.27, 0, sofa); add(box(2.4, 0.75, 0.26), sc2, 0, 0.7, -0.32, sofa); for (const s of [-1, 1]) add(box(0.26, 0.6, 0.85), sc2, s * 1.2, 0.4, 0, sofa); for (const s of [-1, 1]) add(box(1.02, 0.14, 0.72), sc, s * 0.55, 0.55, 0.04, sofa);
  jW.seat = [1.4, 0.62, -2.3];
  // corkboard with photos + string, poster, plants, clock
  const cork = grp(JF, -3.42, 1.6, -0.6, Math.PI / 2); add(box(1.6, 1.0, 0.04), col('#c08a52'), 0, 0, 0, cork); { const r = R(6); for (let i = 0; i < 7; i++) { const ph = add(box(0.26, 0.2, 0.01), [M.white, M.yellow, M.pink][i % 3], -0.6 + (i % 4) * 0.4 + r() * 0.05, 0.25 - Math.floor(i / 4) * 0.45 + r() * 0.05, 0.03, cork); ph.rotation.z = (r() - 0.5) * 0.3; add(sph(0.02, 6, 5), M.red, ph.position.x, ph.position.y + 0.08, 0.05, cork); } }
  signBoard({ lines: ['5 STARS', { t: 'OR BUST', c: '#c0392b' }], bg: '#f2c14e' }, 0.8, 0.55, 0.6, 2.0, -RD / 2 + 0.1, JF);
  potPlant(JF, -3.0, 0, -2.6, 2.0, 21); potPlant(JF, 3.1, 0, 2.2, 2.2, 22);
  JF.children.forEach((o) => { if (o.isMesh && o.geometry.type === 'BoxGeometry' && (o.geometry.parameters.width > 5 || o.geometry.parameters.depth > 5)) o.castShadow = false; });
  jW.light = lamp(JF, 0, 2.5, 0, '#fff1dc', 6, 12); jW.flashL = lamp(JF, 1.1, 1.5, 0.3, '#ffffff', 0, 8);
  DYN.push((S, f) => { const fk = S.camFlash ?? 0; jW.flashL.intensity = fk * 40; jW.flashBulb.material.color.set(fk > 0.1 ? '#ffffff' : '#9aa3ad');
    jW.screen.draw(S.jScreen ?? 'review', (g, w, h) => { g.fillStyle = '#f4f6fa'; g.fillRect(0, 0, w, h); g.fillStyle = '#2e211d'; g.textAlign = 'left';
      if ((S.jScreen ?? 'review') === 'site') { g.fillStyle = '#2e5a3a'; g.fillRect(0, 0, w, 90); g.fillStyle = '#f2c14e'; g.font = '60px Lilita'; g.textAlign = 'center'; g.fillText('THE SHED', w / 2, 66); g.fillStyle = '#2e211d'; g.font = '34px Lilita'; g.fillText('by appointment only', w / 2, 150); g.fillStyle = '#c0392b'; g.fillText('no address. no menu.', w / 2, 200); X.stars(g, 150, 270, 46, 5); }
      else { g.font = '40px Lilita'; X.stars(g, 40, 50, 46, 5); g.fillText('"Best meal of', 30, 140); g.fillText(' my life!!"', 30, 190); g.fillStyle = '#8a8a9a'; g.font = '28px Lilita'; g.fillText('- totally real person', 30, 250); g.fillStyle = '#2e7d32'; g.font = '34px Lilita'; g.fillText('PAID: £10', 300, 320); } }); });
}

// =====================================================================================================
// 3D FX pools (everything that isn't a character is real geometry with ink)
// =====================================================================================================
const fxMats = {};
const fxMat = (c) => fxMats[c] || (fxMats[c] = toon({ color: c }));
const noteTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#c88a5a'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#7a4a2a'; g.lineWidth = 8; g.strokeRect(6, 6, 244, 116); g.fillStyle = '#7a4a2a'; g.font = '64px Lilita'; g.fillText('£10', 20, 90); g.beginPath(); g.arc(190, 64, 34, 0, 7); g.fill(); return X.tx(c); })();
const reviewTex = (txt) => { const c = X.sign({ w: 384, h: 288, lines: ['★★★★★', txt], bg: '#ffffff', fg: '#2e211d', border: '#2e211d', round: 10, bw: 10 }); const t = X.tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const REVIEWS = ['LIFE-CHANGING!', 'A MASTERPIECE', '10/10 WOW', 'BEST IN LONDON', 'I CRIED', 'PERFECTION'].map((t) => toon({ map: reviewTex(t) }));
const qGeo = (() => { const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.1, 8, 18, Math.PI * 1.4)); t.rotation.z = -0.5; t.position.y = 0.3; const c = new THREE.Mesh(cyl(0.1, 0.1, 0.35, 10)); c.position.y = -0.15; const d = new THREE.Mesh(sph(0.12, 10, 8)); d.position.y = -0.62; return [t, c, d]; })();
const FXT = {
  star: () => new THREE.Mesh(STAR, M.gold),
  confetti: () => new THREE.Mesh(box(0.12, 0.08, 0.01), M.red),
  note: () => new THREE.Mesh(box(0.34, 0.17, 0.008), [fxMat('#c88a5a'), fxMat('#c88a5a'), fxMat('#c88a5a'), fxMat('#c88a5a'), toon({ map: noteTex }), toon({ map: noteTex })]),
  coin: () => { const m = new THREE.Mesh(cyl(0.1, 0.1, 0.025, 18), M.gold); return m; },
  sparkle: () => new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), glow('#fff8c0')),
  puff: () => new THREE.Mesh(sph(0.2, 12, 9), fxMat('#ffffff')),
  ring: () => new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 28), fxMat('#7df0ff')),
  review: () => new THREE.Mesh(box(0.6, 0.45, 0.01), [M.white, M.white, M.white, M.white, REVIEWS[0], M.white]),
  q: () => { const g = new THREE.Group(); for (const m of qGeo) { const c = m.clone(); c.material = M.yellow; c.castShadow = true; g.add(c); } return g; },
  moth: () => { const g = new THREE.Group(); const b = new THREE.Mesh(sph(0.02, 6, 5), M.dark); g.add(b); for (const s of [-1, 1]) { const w = new THREE.Mesh(box(0.06, 0.004, 0.04), fxMat('#f4ecd8')); w.position.x = s * 0.035; w.userData.wing = s; g.add(w); } return g; },
  bird: () => { const g = new THREE.Group(); const b = new THREE.Mesh(sph(0.12, 8, 6), fxMat('#2e2a33')); b.scale.set(1.4, 0.8, 0.8); g.add(b); for (const s of [-1, 1]) { const w = new THREE.Mesh(box(0.1, 0.02, 0.35), fxMat('#2e2a33')); w.position.z = s * 0.2; w.userData.wing = s; g.add(w); } return g; },
  steam: () => new THREE.Mesh(sph(0.07, 10, 8), fxMat('#f4f6fa')),
  heart: () => new THREE.Mesh(STAR, M.pink),
  bulbFlash: () => new THREE.Mesh(sph(0.3, 12, 9), glow('#ffffff')),
  thumb: () => { const g = new THREE.Group(); const f = new THREE.Mesh(box(0.3, 0.26, 0.2), M.yellow); g.add(f); const t = new THREE.Mesh(box(0.11, 0.24, 0.16), M.yellow); t.position.set(-0.08, 0.22, 0); g.add(t); return g; },
};
const pools = {};
const fxRoot = new THREE.Group(); scene.add(fxRoot);
function drawFx(list, f) {
  const used = {};
  for (const p of list) {
    const k = p.type; const pool = pools[k] || (pools[k] = []); const i = used[k] = (used[k] ?? -1) + 1;
    let m = pool[i]; if (!m) { m = FXT[k](); m.traverse((o) => { if (o.isMesh) { o.castShadow = k !== 'sparkle' && k !== 'bulbFlash'; o.receiveShadow = false; } }); pool[i] = m; fxRoot.add(m); }
    m.visible = true; m.position.set(p.x, p.y, p.z); m.rotation.set(p.rx ?? 0, p.ry ?? 0, p.rz ?? 0); const s = p.s ?? 1; m.scale.set(s * (p.sx ?? 1), s * (p.sy ?? 1), s * (p.sz ?? 1));
    if (p.c && m.isMesh && !Array.isArray(m.material)) m.material = fxMat(p.c);
    if (k === 'review') m.material[4] = REVIEWS[(p.v ?? 0) % REVIEWS.length];
    if (k === 'moth' || k === 'bird') m.children.forEach((w) => { if (w.userData.wing) w.rotation[k === 'bird' ? 'x' : 'z'] = w.userData.wing * Math.sin(f * 1.4 + (p.ph ?? 0)) * 0.8; });
  }
  for (const k in pools) pools[k].forEach((m, i) => { if (i > (used[k] ?? -1)) m.visible = false; });
}

// =====================================================================================================
// phone (3D, used for macros of the screen) in the living room
// =====================================================================================================
const phone = grp(scene); { add(box(0.36, 0.7, 0.05), M.black, 0, 0, 0, phone); add(box(0.3, 0.6, 0.01), M.dark, 0, 0, 0.026, phone); }
const phoneScr = new Screen(360, 720); { const m = add(plane(0.32, 0.64), phoneScr.mat, 0, 0, 0.032, phone, { cast: false }); }
const RESTOS = ['The Shed at Dulwich', 'Golden Fork', 'Pasta Palace', 'Le Petit Bistro', 'Curry Corner', 'Big Burger Co.', 'Sushi Sun', 'Taco Town', 'Noodle Nook', 'Pie & Mash', 'Fish Friday'];
function drawPhone(S, f) {
  const P_ = S.phone; phone.visible = !!P_; if (!P_) return;
  phone.position.set(...P_.pos); phone.rotation.set(...(P_.rot || [0, 0, 0])); phone.scale.setScalar(P_.s ?? 1);
  const mode = P_.screen || 'list', sc = P_.scroll ?? 0;
  phoneScr.draw(mode + Math.round(sc * 40) + (P_.hi ?? ''), (g, w, h) => {
    if (mode === 'booked') { g.fillStyle = '#2e9c5a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, 280, 110, 0, 7); g.fill(); g.strokeStyle = '#2e9c5a'; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo(w / 2 - 55, 285); g.lineTo(w / 2 - 10, 330); g.lineTo(w / 2 + 60, 230); g.stroke(); g.fillStyle = '#fff'; g.font = '74px Lilita'; g.textAlign = 'center'; g.fillText('BOOKED!', w / 2, 500); g.font = '36px Lilita'; g.fillText('meet at the lamp post', w / 2, 570); return; }
    if (mode === 'call') { g.fillStyle = '#1e2a4a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '44px Lilita'; g.textAlign = 'center'; g.fillText('Calling...', w / 2, 140); g.font = '56px Lilita'; g.fillText('THE SHED', w / 2, 230); g.fillStyle = '#e8436a'; g.beginPath(); g.arc(w / 2, 600, 50, 0, 7); g.fill(); return; }
    g.fillStyle = '#f4f6fa'; g.fillRect(0, 0, w, h); g.fillStyle = '#2e9c5a'; g.fillRect(0, 0, w, 90); g.fillStyle = '#fff'; g.font = '40px Lilita'; g.textAlign = 'center'; g.fillText('BEST IN LONDON', w / 2, 62);
    g.textAlign = 'left'; const off = sc * 1100; const rows = RESTOS.slice().reverse();
    rows.forEach((nm, i) => { const y = 110 + i * 110 - off; if (y < 80 || y > h) return; const top = nm.startsWith('The Shed'); g.fillStyle = top ? '#fff3c8' : '#ffffff'; g.fillRect(12, y, w - 24, 98); g.strokeStyle = top ? '#f2c14e' : '#d0d4dc'; g.lineWidth = top ? 6 : 3; g.strokeRect(12, y, w - 24, 98);
      g.fillStyle = '#2e211d'; g.font = '30px Lilita'; g.fillText('#' + (top ? 1 : (18000 - i * 1637).toLocaleString('en-GB')), 24, y + 38); g.font = '28px Lilita'; g.fillText(nm, 24, y + 76); X.stars(g, 240, y + 30, 18, top ? 5 : 3 + (i % 2)); });
  });
}

// =====================================================================================================
// cards (2D characters) + render pipeline
// =====================================================================================================
const CW = 1200, CH = 2000, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor() { this.c = document.createElement('canvas'); this.c.width = CW; this.c.height = CH; this.g = this.c.getContext('2d');
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: false });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false })); this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false; }
  draw(key, fn) { if (key === this.key) return; this.key = key; const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0); fn(new T.Pen(g)); this.t.needsUpdate = true; }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());
function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => { const c = getCard(i); c.draw(a.key, a.draw); c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1) * (1 + (a.sq || 0)), s * (1 - (a.sq || 0)), s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.opacity = a.alpha ?? 1; c.mesh.castShadow = a.shadow !== false; c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? 0) + 0.015, a.z); c.blob.scale.set(0.9 * s, 0.55 * s, 1); } });
}

const mkRT = (o = {}) => new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, ...o });
const rtColor = mkRT({ samples: 4 }), rtNd = mkRT({ minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), rtInk = mkRT(), rtA = mkRT(), rtB = mkRT();
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const VS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 2.5 * W / 1080 }, sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.2 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: VS,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){ vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.; float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.; vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o); float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue; if (card) ds = 1e4; vec3 ns = s.rgb*2.-1.; e = max(e, smoothstep(.006, .02, (ds - d)/d)); if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); }
    return e * (1. - smoothstep(140., 520., d)*.8); }
  void main(){ vec4 cc = texture2D(col, vUv); vec3 c = cc.rgb; vec4 n0 = texture2D(nd, vUv); bool isCard = dot(n0.rgb,n0.rgb) < .01 && n0.a > 0.;
    float e = edgeAt(vUv, px); c = mix(c, vec3(.012,.01,.014), e);
    if (!isCard) { float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat); c = c*gain + lift; }
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2; c = mix(c, vec3(1.), flash); gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofMat = new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: VS,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){ float c0 = coc(vUv); if (cinf < .5 || c0 < .6) { gl_FragColor = vec4(texture2D(src, vUv).rgb, 1.); return; }
    vec3 acc = vec3(0.); float wsum = 0.; for (int i=0;i<40;i++){ float fi = float(i); float r = sqrt((fi+.5)/40.); float a = fi*2.39996; vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o); float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5); acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = vec4(acc/max(wsum,1e-3), 1.); }` });
const dofScene = fs(dofMat);
const mixU = { a: { value: rtA.texture }, b: { value: rtB.texture }, k: { value: 0 }, single: { value: 1 } };
const mixScene = fs(new THREE.ShaderMaterial({ uniforms: mixU, vertexShader: VS, fragmentShader: `uniform sampler2D a, b; uniform float k, single; varying vec2 vUv; void main(){ vec3 c = texture2D(a, vUv).rgb; if (single < .5) c = mix(c, texture2D(b, vUv).rgb, k); gl_FragColor = linearToOutputTexel(vec4(c,1.)); }` }));

function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi; sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0; skyU.stars.value = L.stars || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000'); inkU.vig.value = L.vig ?? 0.2;
  clouds.forEach((c) => { c.visible = !L.noClouds; c.material.color.set(L.cloudTint || '#ffffff'); });
}
const tmpV = new THREE.Vector3();
function placeSun(L, focus) { const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)); skyU.sunDir.value.copy(tmpV); sun.position.copy(focus).addScaledVector(tmpV, 60); sun.target.position.copy(focus); const ext = L.shadowExt || 14, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 160; sc.updateProjectionMatrix(); }
const swapForNd = (on) => { scene.traverse((o) => { if (!o.isMesh) return; if (on) { o.userData.mat0 = o.material; if (o.userData.ndSkip || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; } o.material = o.userData.nd || ndMat; } else { o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; } } }); };

function renderLayer(Ly, f, target) {
  const S = Ly.shot, Wst = S.world(f), L = S.lightFor(f), C = S.cam(f);
  for (const k in SETS) SETS[k].visible = k === S.set;
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0)); camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  Wst.night = !!L.night;
  for (const fn of DYN) fn(Wst, f);
  drawPhone(Wst, f); drawFx(Wst.fx || [], f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors(S.actors(f, T), camera);
  sky.position.copy(camera.position); for (const c of clouds) { c.quaternion.copy(camera.quaternion); c.position.set(camera.position.x + Math.cos(c.userData.a + f * 0.0002) * c.userData.d, c.position.y, camera.position.z + Math.sin(c.userData.a + f * 0.0002) * c.userData.d); }
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  const D = S.dof(f, C); inkU.flash.value = C.flash || 0;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf * W / 1080; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(target); renderer.render(dofScene, fsCam);
}
window.renderFrame = (f) => {
  const Ls = layersAt(f);
  renderLayer(Ls[0], f, rtA);
  if (Ls.length > 1 && Ls[1].w > 0.001) { renderLayer(Ls[1], f, rtB); mixU.single.value = 0; mixU.k.value = Ls[1].w; } else mixU.single.value = 1;
  renderer.setRenderTarget(null); renderer.render(mixScene, fsCam);
  return true;
};
window.TOTAL = TOTAL; window.ready = true;
