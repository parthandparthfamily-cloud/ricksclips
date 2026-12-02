import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import * as S from './story.js';
{ const ff = new FontFace('Lilita One', 'url(LilitaOne.ttf)'); await ff.load(); document.fonts.add(ff); }

// quality: '#lo' renders a 360x640 proxy (QA gate), default is the full 1080x1920 frame
const LO = location.hash.includes('lo');
const Q = LO ? 1 / 3 : 1;
const W = Math.round(1080 * Q), H = Math.round(1920 * Q);
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.06, 2500);
const rx = (a) => a * Math.PI / 180;
const rnd = P.rng;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([120, 120, 120, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const cnv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
const texOf = (c, rx_ = 1, ry_ = 1) => { const t = P.tex(c, rx_, ry_); t.colorSpace = THREE.SRGBColorSpace; return t; };
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: texOf(c, rx_, ry_), color });
// painted textures
const snowC = cnv(512, 512, (g, w, h) => { g.fillStyle = '#f3f6fb'; g.fillRect(0, 0, w, h); const r = rnd(5);
  for (let i = 0; i < 900; i++) { const x = r() * w, y = r() * h, s = 6 + r() * 30; g.fillStyle = `rgba(${170 + r() * 40},${190 + r() * 30},235,${0.05 + r() * 0.09})`; g.beginPath(); g.ellipse(x, y, s * 1.6, s * 0.6, r(), 0, 7); g.fill(); }
  for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(r() * w, r() * h, 2, 2); } });
const grassC = cnv(512, 512, (g, w, h) => { g.fillStyle = '#7fb24a'; g.fillRect(0, 0, w, h); const r = rnd(6);
  for (let i = 0; i < 1400; i++) { const x = r() * w, y = r() * h; g.strokeStyle = `rgba(${50 + r() * 60},${110 + r() * 60},${30 + r() * 30},0.55)`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 4 - 2, y - 6 - r() * 8); g.stroke(); }
  for (let i = 0; i < 90; i++) { g.fillStyle = ['#f4e04a', '#ffffff', '#e86a8a'][i % 3]; g.beginPath(); g.arc(r() * w, r() * h, 2.5, 0, 7); g.fill(); } });
const pathC = cnv(256, 256, (g, w, h) => { g.fillStyle = '#dfe4ee'; g.fillRect(0, 0, w, h); const r = rnd(8); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(150,160,185,${0.08 + r() * 0.12})`; g.beginPath(); g.ellipse(r() * w, r() * h, 9, 5, r(), 0, 7); g.fill(); } });
const ballastC = cnv(256, 256, (g, w, h) => { g.fillStyle = '#7d7a78'; g.fillRect(0, 0, w, h); const r = rnd(9); for (let i = 0; i < 700; i++) { const v = 90 + r() * 90; g.fillStyle = `rgb(${v},${v - 6},${v - 12})`; g.beginPath(); g.ellipse(r() * w, r() * h, 4 + r() * 4, 3 + r() * 3, r(), 0, 7); g.fill(); g.strokeStyle = 'rgba(40,30,30,0.5)'; g.lineWidth = 1; g.stroke(); } });
const woodC = (base = [150, 104, 62], seed = 11) => cnv(256, 256, (g, w, h) => { g.fillStyle = `rgb(${base})`; g.fillRect(0, 0, w, h); const r = rnd(seed);
  for (let y = 0; y < h; y += 32) { g.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.08})`; g.fillRect(0, y, w, 32); g.fillStyle = 'rgba(40,24,14,0.85)'; g.fillRect(0, y, w, 3); for (let k = 0; k < 6; k++) { g.strokeStyle = 'rgba(60,36,20,0.25)'; g.lineWidth = 1.5; g.beginPath(); const yy = y + 6 + r() * 22; g.moveTo(0, yy); g.bezierCurveTo(w * 0.3, yy + r() * 6 - 3, w * 0.6, yy + r() * 6 - 3, w, yy); g.stroke(); } g.fillStyle = 'rgba(40,24,14,0.7)'; g.fillRect(r() * w, y, 3, 32); } });
const brickC = cnv(256, 256, (g, w, h) => { g.fillStyle = '#d8d0c4'; g.fillRect(0, 0, w, h); const r = rnd(12); for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < w; x += 64) { const v = r() * 30; g.fillStyle = `rgb(${178 + v},${82 + v * 0.5},${62 + v * 0.4})`; g.fillRect(x + 3, y + 3, 58, 26); } });
const panelC = cnv(256, 256, (g, w, h) => { g.fillStyle = '#e9e1cf'; g.fillRect(0, 0, w, h); g.fillStyle = '#b9895a'; g.fillRect(0, h * 0.62, w, h * 0.38); g.fillStyle = '#7a5434'; g.fillRect(0, h * 0.6, w, 8); for (let x = 0; x < w; x += 64) { g.fillStyle = 'rgba(70,40,20,0.6)'; g.fillRect(x, h * 0.62, 3, h * 0.38); } const r = rnd(3); for (let i = 0; i < 120; i++) { g.fillStyle = 'rgba(160,140,110,0.12)'; g.fillRect(r() * w, r() * h * 0.6, 3, 3); } });
const carpetC = cnv(256, 256, (g, w, h) => { g.fillStyle = '#3f5f8a'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) for (let y = 0; y < h; y += 32) { g.fillStyle = (x + y) % 64 ? '#46689a' : '#38557d'; g.fillRect(x, y, 32, 32); g.fillStyle = '#e5c158'; g.fillRect(x + 14, y + 14, 4, 4); } });
const seatC = cnv(128, 128, (g, w, h) => { g.fillStyle = '#3a63a8'; g.fillRect(0, 0, w, h); const r = rnd(4); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '20,40,90' : '120,150,220'},0.35)`; g.fillRect(r() * w, r() * h, 2, 2); } g.fillStyle = 'rgba(230,190,80,0.5)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 3, h); });
const tileC = cnv(256, 256, (g, w, h) => { g.fillStyle = '#c9c4b6'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) for (let y = 0; y < h; y += 64) { g.fillStyle = (x + y) % 128 ? '#d6d0c0' : '#bdb7a8'; g.fillRect(x + 2, y + 2, 60, 60); } });
const M = {
  snow: texM(snowC, 300, 300), grass: texM(grassC, 300, 300), path: texM(pathC, 4, 60), ballast: texM(ballastC, 1, 400),
  plank: texM(woodC([168, 118, 70], 21), 1, 1), plankDark: texM(woodC([112, 74, 44], 22), 1, 1), siding: texM(woodC([190, 150, 96], 23), 1, 1),
  sidingBlue: texM(woodC([92, 128, 170], 24), 1, 1), sidingRed: texM(woodC([176, 84, 62], 25), 1, 1), sidingCream: texM(woodC([232, 214, 176], 26), 1, 1),
  brick: texM(brickC, 1, 1), panel: texM(panelC, 1, 1), carpet: texM(carpetC, 6, 4), seat: texM(seatC, 1, 1), tile: texM(tileC, 6, 6),
  white: toon({ color: '#f6f7fa' }), snowCap: toon({ color: '#f7f9fc' }), ice: toon({ color: '#cfe8f7' }),
  rail: toon({ color: '#8d8f96' }), sleeper: toon({ color: '#6a4c34' }), pole: toon({ color: '#7a5a3a' }), wire: toon({ color: '#2e2a2a' }),
  pine: toon({ color: '#3f7a4c' }), pine2: toon({ color: '#2f6845' }), trunk: toon({ color: '#6a4a32' }), bare: toon({ color: '#5a4636' }),
  mount: toon({ color: '#8fa7c4' }), mountSnow: toon({ color: '#f4f6fb' }), hillW: toon({ color: '#e6edf6' }),
  roofR: toon({ color: '#c8413a' }), roofB: toon({ color: '#3d6fb0' }), roofG: toon({ color: '#3f8a5a' }), roofY: toon({ color: '#d9a43a' }),
  window: toon({ color: '#2b3550' }), glow: new THREE.MeshBasicMaterial({ color: '#ffd98a' }), glowOff: toon({ color: '#5a6070' }),
  red: toon({ color: '#c8323a' }), navy: toon({ color: '#26305a' }), cream: toon({ color: '#f1ece0' }), teal: toon({ color: '#2f9a8a' }),
  yellow: toon({ color: '#f2c230' }), gold: toon({ color: '#f0c040', emissive: '#4a3000' }), green: toon({ color: '#5aa04a' }), bill: toon({ color: '#8fc06a' }),
  metal: toon({ color: '#b8c0c8' }), dark: toon({ color: '#3a3a44' }), black: toon({ color: '#22222a' }), orange: toon({ color: '#e8762c' }),
  wood: toon({ color: '#8a5c34' }), woodL: toon({ color: '#c49a64' }), paper: toon({ color: '#fbf7ec' }), pink: toon({ color: '#f4a8c4' }), pinkD: toon({ color: '#e985ad' }),
  concrete: toon({ color: '#b8b4ac' }), cliff: toon({ color: '#9a8f86' }), river: toon({ color: '#9fd0ea' }), steel: toon({ color: '#b8423a' }),
  smoke: toon({ color: '#e9ecf2' }), smokeD: toon({ color: '#8a8e98' }), sunflower: toon({ color: '#f5c22a' }), leaf: toon({ color: '#4f9a3c' }),
  frost: new THREE.MeshBasicMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.0, depthWrite: false }),
};
M.glowRed = new THREE.MeshBasicMaterial({ color: '#ff5a4a' }); M.glowGreen = new THREE.MeshBasicMaterial({ color: '#6cff8a' }); M.flame = new THREE.MeshBasicMaterial({ color: '#ffb02e' });
M.headlight = new THREE.MeshBasicMaterial({ color: '#fff6c8' });

// ---------- ink / normal-depth ----------
const NDV = `varying vec3 vN; varying float vD; void main(){ vec4 p = vec4(position,1.); vec3 nn = normal;
  #ifdef USE_INSTANCING
  p = instanceMatrix*p; nn = mat3(instanceMatrix)*nn;
  #endif
  vN = normalize(normalMatrix*nn); vec4 mv = modelViewMatrix*p; vD = -mv.z; gl_Position = projectionMatrix*mv; }`;
const ndMat = new THREE.ShaderMaterial({ vertexShader: NDV, fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`, side: THREE.DoubleSide });
const cardNd = (map) => new THREE.ShaderMaterial({ uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`, side: THREE.DoubleSide });

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, o = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = o.cast ?? true; m.receiveShadow = true;
  if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const tbox = (w, h, d, t = 2) => { const g = box(w, h, d), uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); } return g; };
const cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
const sph = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b);
const grp = (x = 0, y = 0, z = 0, parent = scene, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const SEASONAL = { winter: [], summer: [], spring: [] }; // objects shown only in a season
const seasonal = (obj, ...ss) => { for (const s of ss) SEASONAL[s].push(obj); return obj; };

// text texture for signs (auto-fit)
const signCanvas = (lines, o = {}) => cnv(o.w ?? 512, o.h ?? 256, (g, w, h) => {
  g.fillStyle = o.bg ?? '#f7f3e8'; g.fillRect(0, 0, w, h);
  if (o.band) { g.fillStyle = o.band; g.fillRect(0, h * 0.72, w, h * 0.16); }
  g.strokeStyle = o.border ?? '#2e211d'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
  const n = lines.length; lines.forEach((L, i) => { const t = typeof L === 'string' ? { t: L } : L; let fs = t.size ?? (h * 0.7 / n);
    g.font = `${t.bold === false ? '' : 'bold '}${fs}px "Lilita One", sans-serif`; while (g.measureText(t.t).width > w * 0.88 && fs > 8) { fs -= 2; g.font = `bold ${fs}px "Lilita One", sans-serif`; }
    g.fillStyle = t.col ?? o.fg ?? '#2e211d'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t.t, w / 2, t.y != null ? t.y * h : h * (i + 0.5) / n + (o.dy ?? 0)); });
});
const signMat = (lines, o) => { const t = texOf(signCanvas(lines, o)); return new THREE.MeshToonMaterial({ gradientMap: grad, map: t }); };
const signMatB = (lines, o) => new THREE.MeshBasicMaterial({ map: texOf(signCanvas(lines, o)) }); // self-lit (screens)
const board = (w, h, d, frontMat, sideMat = M.wood, parent, x, y, z, ry = 0) => { const m = add(box(w, h, d), [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat], x, y, z, parent); m.rotation.y = ry; return m; };
// dynamic text board (re-painted when its text changes)
const dynBoard = (w, h, parent, x, y, z, ry, o) => { const c = document.createElement('canvas'); c.width = o.w ?? 512; c.height = o.h ?? 256; const t = texOf(c); const mat = o.basic ? new THREE.MeshBasicMaterial({ map: t }) : toon({ map: t });
  const m = board(w, h, 0.08, mat, o.side ?? M.dark, parent, x, y, z, ry); m.userData.set = (lines) => { const k = JSON.stringify(lines); if (k === m.userData.k) return; m.userData.k = k; const src = signCanvas(lines, o); c.getContext('2d').drawImage(src, 0, 0); t.needsUpdate = true; }; return m; };

// ---------- sky, lights, fog ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(2000, 32, 16), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }` }));
sky.userData.sky = true; scene.add(sky);
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true; sun.shadow.mapSize.set(LO ? 1024 : 2048, LO ? 1024 : 2048);
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2; scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 60, 900);
const roomLight = new THREE.PointLight('#fff1d8', 0, 30, 1.2); scene.add(roomLight);
const trainLight = new THREE.PointLight('#fff4dc', 0, 14, 1.0); scene.add(trainLight);

// clouds (far sky painting)
const clouds = [];
{ const r = rnd(90); for (let i = 0; i < 16; i++) { const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
  pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: texOf(c), transparent: true, fog: false, depthWrite: false }));
  const a = r() * Math.PI * 2, d = 1200 + r() * 400; m.position.set(Math.cos(a) * d, 200 + r() * 260, Math.sin(a) * d); m.scale.setScalar(260 + r() * 220);
  m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m); } }

// ======================= WORLD =======================
const GAP0 = 300, GAP1 = 430; // gorge under the bridge (x range)
// ground (split around the gorge)
const ground = [];
for (const [x0, x1] of [[-4000, GAP0], [GAP1, 4000]]) { const g = add(new THREE.PlaneGeometry(x1 - x0, 8000), M.snow, (x0 + x1) / 2, 0, 0, scene, { cast: false, rx: -Math.PI / 2 }); ground.push(g); }
const setGround = (season, wet) => { const m = season === 'winter' ? M.snow : M.grass; for (const g of ground) g.material = m; M.snow.color.set(wet ? '#c8d2e0' : '#ffffff'); M.grass.color.set(wet ? '#a8c8a0' : '#ffffff'); };
// gorge: cliffs + frozen river + far gorge walls
{ for (const [x, s] of [[GAP0, 1], [GAP1, -1]]) add(box(30, 60, 8000), M.cliff, x - s * 15, -30, 0, scene, { cast: false });
  add(new THREE.PlaneGeometry(GAP1 - GAP0, 8000), M.river, (GAP0 + GAP1) / 2, -38, 0, scene, { cast: false, rx: -Math.PI / 2 });
  const r = rnd(70); for (let i = 0; i < 40; i++) { const x = GAP0 + 8 + r() * (GAP1 - GAP0 - 16), z = (r() - 0.5) * 400; const b = add(sph(4 + r() * 6, 10, 8), M.white, x, -38, z, scene, { cast: false }); b.scale.y = 0.4; } }

// rail line along x (z = 0)
const TRACK_X0 = -1800, TRACK_X1 = 1800;
{ const bed = add(tbox(TRACK_X1 - TRACK_X0, 0.3, 3.4, 2), M.ballast, 0, 0.15, 0, scene, { cast: false });
  bed.material = M.ballast; // bed is cut visually by the bridge deck over the gorge (ok: deck covers)
  for (const z of [-0.72, 0.72]) { add(box(TRACK_X1 - TRACK_X0, 0.14, 0.09), M.rail, 0, 0.41, z, scene, { cast: false }); }
  const sl = new THREE.InstancedMesh(box(0.24, 0.12, 2.3), M.sleeper, Math.ceil((TRACK_X1 - TRACK_X0) / 0.7)); const m4 = new THREE.Matrix4(); let n = 0;
  for (let x = TRACK_X0; x < TRACK_X1; x += 0.7) { m4.makeTranslation(x, 0.33, 0); sl.setMatrixAt(n++, m4); } sl.count = n; sl.receiveShadow = true; scene.add(sl);
  // snow drifts alongside the bed (winter)
  for (const z of [-2.1, 2.1]) seasonal(add(cyl(0.5, 0.5, TRACK_X1 - TRACK_X0, 8), M.snowCap, 0, 0.05, z, scene, { cast: false, rz: Math.PI / 2 }), 'winter').scale.set(1, 1, 0.35); }
// telegraph poles + wires along the north side
const POLE_Z = -4.2;
{ const r = rnd(3); for (let x = -1500; x <= 1500; x += 32) { if (x > GAP0 - 10 && x < GAP1 + 10) continue; const p = grp(x, 0, POLE_Z);
    add(cyl(0.12, 0.16, 8.4, 8), M.pole, 0, 4.2, 0, p); add(box(0.14, 0.14, 2.2), M.pole, 0, 7.6, 0, p); for (const z of [-0.9, 0, 0.9]) add(cyl(0.05, 0.05, 0.2, 6), M.white, 0, 7.76, z, p); }
  for (const z of [-0.9, 0, 0.9]) { const w = add(cyl(0.018, 0.018, 3000, 4), M.wire, 0, 7.82, POLE_Z + z, scene, { cast: false, rz: Math.PI / 2 }); w.userData.wire = true; } }

// pine forests (instanced, inked) with snow caps
const forest = (count, seed, fn) => { const r = rnd(seed), mats = [];
  const trunkG = cyl(0.18, 0.28, 2, 6), coneG = new THREE.ConeGeometry(1, 1, 8), capG = new THREE.ConeGeometry(1, 1, 8);
  const tr = new THREE.InstancedMesh(trunkG, M.trunk, count), c1 = new THREE.InstancedMesh(coneG, M.pine, count * 3), sc = new THREE.InstancedMesh(capG, M.snowCap, count * 3);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(); let n = 0, k = 0;
  for (let i = 0; i < count; i++) { const p = fn(r); if (!p) continue; const [x, z, h] = p;
    m4.compose(v.set(x, 1, z), q, s.set(1, 1, 1)); tr.setMatrixAt(n++, m4);
    for (let j = 0; j < 3; j++) { const rr = h * (0.36 - j * 0.08), hh = h * 0.42, y = 1.6 + j * h * 0.24 + hh / 2;
      m4.compose(v.set(x, y, z), q, s.set(rr, hh, rr)); c1.setMatrixAt(k, m4);
      m4.compose(v.set(x, y + hh * 0.18, z), q, s.set(rr * 0.72, hh * 0.66, rr * 0.72)); sc.setMatrixAt(k, m4); k++; } }
  tr.count = n; c1.count = k; sc.count = k; for (const m of [tr, c1, sc]) { m.castShadow = true; m.receiveShadow = true; scene.add(m); } seasonal(sc, 'winter'); return [tr, c1, sc]; };
forest(900, 41, (r) => { const x = (r() - 0.5) * 3000, z = -18 - r() * 260; if (x > GAP0 - 20 && x < GAP1 + 20 && z > -200) return null; return [x, z, 5 + r() * 6]; });
forest(700, 42, (r) => { const x = (r() - 0.5) * 3000, z = 24 + r() * 300; if (x > GAP0 - 20 && x < GAP1 + 20 && z < 200) return null; if (x > -70 && x < 40 && z < 110) return null; return [x, z, 5 + r() * 6]; });
forest(60, 43, (r) => { const x = -60 + r() * 120, z = 14 + r() * 8; if (x > -14) return null; return [x, z, 4 + r() * 4]; });
// far hills & mountains
{ const r = rnd(44); for (let i = 0; i < 20; i++) { const a = r() * Math.PI * 2, d = 420 + r() * 260; const h = add(sph(90 + r() * 80, 20, 10), M.hillW, Math.cos(a) * d, -40, Math.sin(a) * d, scene, { cast: false }); h.scale.y = 0.45 + r() * 0.25; }
  for (let i = 0; i < 18; i++) { const a = -Math.PI * 0.95 + r() * Math.PI * 0.9 + (i % 2 ? Math.PI : 0), d = 900 + r() * 300, hh = 220 + r() * 220, rr = 180 + r() * 120; const g = grp(Math.cos(a) * d, -10, Math.sin(a) * d);
    add(new THREE.ConeGeometry(rr, hh, 7), M.mount, 0, hh / 2, 0, g, { cast: false }); add(new THREE.ConeGeometry(rr * 0.42, hh * 0.42, 7), M.mountSnow, 0, hh * 0.79, 0, g, { cast: false }); } }

// ---------- house builder (Hokkaido tin-roof houses) ----------
const smokeSpots = [];
const house = (x, z, ry, o = {}) => { const g = grp(x, 0, z, scene, ry); const w = o.w ?? 6, d = o.d ?? 5, h = o.h ?? 3.2;
  add(tbox(w, h, d, 1.2), o.wall ?? M.siding, 0, h / 2, 0, g);
  add(box(w + 0.2, 0.25, d + 0.2), M.concrete, 0, 0.12, 0, g);
  const roofM = o.roof ?? M.roofR, pitch = 0.62;
  for (const s of [-1, 1]) { const rf = add(box(w + 0.8, 0.14, d / 2 / Math.cos(pitch) + 0.5), roofM, 0, h + Math.tan(pitch) * d / 4 + 0.05, s * d / 4, g); rf.rotation.x = s * pitch;
    const sn = add(box(w + 0.6, 0.22, d / 2 / Math.cos(pitch) + 0.1), M.snowCap, 0, h + Math.tan(pitch) * d / 4 + 0.22, s * d / 4 - s * 0.05, g); sn.rotation.x = s * pitch; seasonal(sn, 'winter'); }
  const gab = new THREE.Shape(); gab.moveTo(-d / 2, 0); gab.lineTo(d / 2, 0); gab.lineTo(0, Math.tan(pitch) * d / 2); gab.closePath();
  for (const s of [-1, 1]) add(new THREE.ExtrudeGeometry(gab, { depth: 0.1, bevelEnabled: false }), o.wall ?? M.siding, s * (w / 2 - 0.05), h, 0, g, { ry: Math.PI / 2 }).position.x += s > 0 ? -0.05 : 0;
  // windows with frames + warm glow, door, porch
  for (const wx of [-w * 0.28, w * 0.28]) { add(box(1.1, 1.0, 0.12), M.white, wx, h * 0.55, d / 2 + 0.02, g); add(box(0.9, 0.8, 0.14), o.lit ? M.glow : M.window, wx, h * 0.55, d / 2 + 0.03, g, { cast: false }); add(box(0.08, 0.8, 0.16), M.white, wx, h * 0.55, d / 2 + 0.04, g); add(box(1.3, 0.12, 0.3), M.white, wx, h * 0.55 - 0.55, d / 2 + 0.1, g); }
  add(box(1.0, 2.0, 0.12), M.wood, 0, 1.0, d / 2 + 0.03, g); add(box(0.12, 0.12, 0.1), M.gold, 0.35, 1.0, d / 2 + 0.1, g);
  add(box(2.0, 0.12, 1.2), M.woodL, 0, 2.3, d / 2 + 0.6, g).rotation.x = -0.2; for (const s of [-1, 1]) add(cyl(0.06, 0.06, 2.3, 6), M.wood, s * 0.9, 1.15, d / 2 + 1.1, g);
  // chimney
  const ch = add(box(0.6, 1.6, 0.6), M.brick, w * 0.3, h + 1.6, -d * 0.15, g); smokeSpots.push(() => ch.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.9, 0)));
  // firewood stack + bucket + mailbox
  for (let i = 0; i < 6; i++) add(cyl(0.12, 0.12, 0.9, 8), M.woodL, -w / 2 - 0.5, 0.15 + (i % 3) * 0.24, -d * 0.2 + Math.floor(i / 3) * 0.26, g, { rz: Math.PI / 2 }).rotation.y = Math.PI / 2;
  add(cyl(0.2, 0.16, 0.4, 10), M.metal, w / 2 + 0.4, 0.2, d / 2 - 0.4, g); const mb = add(box(0.35, 0.3, 0.45), M.red, w / 2 + 0.6, 1.1, d / 2 + 1.4, g); add(cyl(0.04, 0.04, 1, 6), M.wood, w / 2 + 0.6, 0.5, d / 2 + 1.4, g);
  return g; };

// ---------- station platform builder ----------
const STN = {}; // name -> refs
const station = (name, x0, o = {}) => { const g = grp(x0, 0, 0); const L = o.len ?? 14, Z0 = 1.85, Z1 = 4.6, Y = 0.95; const refs = { g, lamps: [], boards: [] };
  // deck planks on posts
  const deck = add(tbox(L, 0.16, Z1 - Z0, 1.6), M.plank, 0, Y - 0.08, (Z0 + Z1) / 2, g); deck.material = M.plank;
  for (let x = -L / 2 + 0.6; x <= L / 2 - 0.5; x += 1.6) for (const z of [Z0 + 0.25, Z1 - 0.25]) add(box(0.18, Y, 0.18), M.plankDark, x, Y / 2 - 0.05, z, g);
  add(box(L, 0.12, 0.2), M.yellow, 0, Y + 0.01, Z0 + 0.12, g, { cast: false });
  seasonal(add(box(L - 0.6, 0.12, 0.6), M.snowCap, 0, Y + 0.05, Z1 - 0.35, g), 'winter'); seasonal(add(sph(0.6, 10, 8), M.snowCap, L / 2 - 0.6, Y, Z1 - 0.4, g), 'winter').scale.y = 0.5;
  // back fence
  for (const ex of [-1]) { for (let k = 0; k < 3; k++) add(box(0.08, 0.9, 0.08), M.woodL, ex * (L / 2 - 0.05), Y + 0.45, Z0 + 0.5 + k * 0.9, g); add(box(0.06, 0.08, 2.0), M.woodL, ex * (L / 2 - 0.05), Y + 0.8, Z0 + 1.4, g); }
  // stairs down at the east end
  for (let i = 0; i < 4; i++) add(box(1.4, 0.12, 0.4), M.plank, L / 2 + 0.3 + i * 0.4, Y - 0.24 - i * 0.24, Z1 - 0.9, g);
  // shelter hut (west end)
  if (o.hut !== false) { const hu = grp(-L / 2 + 1.8, Y, Z1 - 1.1, g); refs.hut = hu;
    add(tbox(3.0, 2.4, 0.12, 1.2), M.siding, 0, 1.2, -1.0, hu); add(tbox(0.12, 2.4, 2.0, 1.2), M.siding, -1.45, 1.2, 0, hu);
    const rf = add(box(3.6, 0.14, 2.8), o.roof ?? M.roofB, 0.1, 2.55, -0.1, hu); rf.rotation.x = -0.12; seasonal(add(box(3.4, 0.2, 2.6), M.snowCap, 0.1, 2.72, -0.1, hu, { rx: -0.12 }), 'winter');
    for (let i = 0; i < 8; i++) seasonal(add(new THREE.ConeGeometry(0.05, 0.3 + (i % 3) * 0.12, 5), M.ice, -1.5 + i * 0.42, 2.25, 1.25, hu, { rx: Math.PI }), 'winter');
    add(box(2.4, 0.1, 0.5), M.woodL, -0.1, 0.48, -0.65, hu); for (const s of [-1, 1]) add(box(0.08, 0.48, 0.4), M.wood, s * 1.0, 0.24, -0.65, hu);
    board(0.9, 0.6, 0.04, signMat(['TIMETABLE', { t: '7:04   17:20', col: '#c0303a' }], { w: 256, h: 170 }), M.wood, hu, 0.6, 1.6, -0.93);
    refs.hutBoards = [0, 1, 2].map((i) => { const b = add(box(3.2, 0.2, 0.06), M.plankDark, 0.1, 0.6 + i * 0.6, 1.08, hu); b.rotation.z = (i % 2 ? 1 : -1) * 0.18; b.visible = false; return b; }); }
  // name board (two posts) facing +z
  const nb = grp(o.signX ?? -0.6, Y, Z1 - 0.35, g); refs.nameBoard = nb;
  for (const s of [-1, 1]) add(cyl(0.06, 0.07, 2.2, 8), M.navy, s * 1.1, 1.1, 0, nb);
  refs.nameMat = signMat(o.sign ?? [{ t: name, size: 92, y: 0.36 }, { t: 'PASSENGERS: 1', size: 40, y: 0.8, col: '#c0303a' }], { band: '#2f6db5', w: 512, h: 220 });
  board(2.5, 1.05, 0.1, refs.nameMat, M.navy, nb, 0, 1.75, 0.02);
  refs.closedSign = board(2.2, 0.55, 0.06, signMat([{ t: 'CLOSED', col: '#ffffff' }], { bg: '#c0303a', border: '#2e211d', w: 512, h: 128 }), M.wood, nb, 0, 1.75, 0.12); refs.closedSign.rotation.z = -0.12; refs.closedSign.visible = false;
  // lamp posts
  for (const lx of o.lamps ?? [-3.3, 6.6]) { const lp = grp(lx, Y, Z1 - 0.3, g); add(cyl(0.06, 0.08, 3.0, 8), M.dark, 0, 1.5, 0, lp); add(box(0.6, 0.06, 0.08), M.dark, 0, 2.95, -0.25, lp, { ry: Math.PI / 2 }).rotation.y = Math.PI / 2;
    const shade = add(new THREE.ConeGeometry(0.3, 0.22, 12, 1, true), M.dark, 0, 2.9, -0.5, lp); const bulb = add(sph(0.14, 10, 8), M.glow, 0, 2.78, -0.5, lp, { cast: false }); refs.lamps.push(bulb); }
  // clock on a post
  if (o.clock) { const cp = grp(-2.5, Y, Z1 - 0.5, g); add(cyl(0.06, 0.06, 2.6, 8), M.dark, 0, 1.3, 0, cp); const face = add(cyl(0.42, 0.42, 0.1, 28), M.white, 0, 2.7, 0, cp, { rx: Math.PI / 2 }); add(new THREE.TorusGeometry(0.42, 0.05, 6, 28), M.red, 0, 2.7, 0.03, cp);
    for (let i = 0; i < 12; i++) add(box(0.04, 0.09, 0.02), M.black, Math.sin(i * Math.PI / 6) * 0.33, 2.7 + Math.cos(i * Math.PI / 6) * 0.33, 0.06, cp).rotation.z = -i * Math.PI / 6;
    const hh = grp(0, 2.7, 0.08, cp), mh = grp(0, 2.7, 0.1, cp); add(box(0.05, 0.22, 0.02), M.black, 0, 0.1, 0, hh); add(box(0.035, 0.34, 0.02), M.black, 0, 0.16, 0, mh); refs.clock = { hh, mh }; }
  // bench + snowman + crates on the platform
  add(box(1.6, 0.08, 0.45), M.woodL, 4.4, Y + 0.45, Z1 - 0.4, g); for (const s of [-1, 1]) add(box(0.08, 0.45, 0.4), M.dark, 4.4 + s * 0.7, Y + 0.22, Z1 - 0.4, g);
  if (o.extras !== false) { const sm = grp(L / 2 + 2.6, 0, Z1 + 1.4, g); seasonal(sm, 'winter'); add(sph(0.55), M.snowCap, 0, 0.5, 0, sm); add(sph(0.4), M.snowCap, 0, 1.25, 0, sm); add(sph(0.28), M.snowCap, 0, 1.8, 0, sm); add(new THREE.ConeGeometry(0.06, 0.3, 6), M.orange, 0, 1.8, 0.35, sm, { rx: Math.PI / 2 }); add(cyl(0.2, 0.24, 0.3, 10), M.red, 0, 2.1, 0, sm);
    for (const s of [-1, 1]) add(sph(0.04, 6, 5), M.black, s * 0.1, 1.88, 0.24, sm);
    add(box(0.6, 0.5, 0.6), M.woodL, L / 2 + 1.6, 0.25, Z1 + 1.2, g); add(box(0.5, 0.4, 0.5), M.wood, L / 2 + 1.6, 0.7, Z1 + 1.15, g, { ry: 0.3 });
    add(cyl(0.22, 0.18, 0.6, 12), M.red, L / 2 + 0.8, 0.3, Z1 + 1.8, g); }
  STN[name] = refs; return refs; };
const A = station('YUKIHARA', 0, { clock: true });
// line stations being closed (one by one)
const lineStations = [station('KITAMINE', -220, { lamps: [0], extras: false, sign: [{ t: 'KITAMINE', size: 92, y: 0.4 }, { t: 'PASSENGERS: 0', size: 40, y: 0.8, col: '#c0303a' }] }),
  station('ASAHIDAI', -440, { lamps: [0], extras: false, roof: M.roofG, sign: [{ t: 'ASAHIDAI', size: 92, y: 0.4 }, { t: 'PASSENGERS: 0', size: 40, y: 0.8, col: '#c0303a' }] }),
  station('SHIROKAWA', -660, { lamps: [0], extras: false, roof: M.roofR, sign: [{ t: 'SHIROKAWA', size: 92, y: 0.4 }, { t: 'PASSENGERS: 0', size: 40, y: 0.8, col: '#c0303a' }] })];
// joke road sign near station + village sign
{ const s1 = grp(-9, 0, 9.5, scene, 0.35); for (const s of [-1, 1]) add(cyl(0.05, 0.05, 2.2, 6), M.metal, s * 0.6, 1.1, 0, s1); board(1.7, 0.7, 0.06, signMat([{ t: 'NEAREST SHOP', size: 54 }, { t: '40 KM  →', size: 64, col: '#c0303a' }], { bg: '#2f8a5a', fg: '#ffffff', border: '#f4f1ea', w: 400, h: 170 }), M.metal, s1, 0, 1.9, 0.04); }
// path from the platform to the village
add(new THREE.PlaneGeometry(2.4, 120), M.path, 8.8, 0.02, 64, scene, { cast: false, rx: -Math.PI / 2 }).rotation.z = 0.12;
// village (south)
const VIL = { x: -6, z: 78 };
{ const cfg = [[-14, 70, 0.2, M.roofR, M.siding], [4, 66, -0.1, M.roofB, M.sidingCream], [-30, 82, 0.4, M.roofG, M.sidingBlue], [18, 82, -0.3, M.roofY, M.sidingRed], [-4, 92, 0.05, M.roofB, M.siding], [-22, 104, 0.3, M.roofR, M.sidingCream], [12, 104, -0.2, M.roofG, M.siding]];
  cfg.forEach(([x, z, ry, roof, wall], i) => house(x, z, ry + Math.PI, { roof, wall, lit: i % 2 === 0, w: 5.5 + (i % 3), d: 4.6 + (i % 2) }));
  const vs = grp(5, 0, 50, scene, 0.15); for (const s of [-1, 1]) add(cyl(0.06, 0.06, 2.6, 6), M.wood, s * 0.9, 1.3, 0, vs);
  board(2.2, 1.0, 0.08, signMat([{ t: 'YUKIHARA VILLAGE', size: 52 }, { t: 'POP. 37', size: 70, col: '#c0303a' }], { bg: '#f7f3e8', w: 480, h: 220 }), M.wood, vs, 0, 2.2, 0.05, Math.PI); }
// the girl's house porch table with the birthday cake
const HOME = new THREE.Vector3(4, 0, 66); // house index 1 (faces -z after ry+PI)
const cake = grp(5.6, 0, 62.4); { add(box(1.2, 0.08, 0.8), M.woodL, 0, 0.8, 0, cake); for (const s of [-1, 1]) for (const t of [-1, 1]) add(box(0.06, 0.8, 0.06), M.wood, s * 0.5, 0.4, t * 0.32, cake);
  add(cyl(0.34, 0.34, 0.22, 20), M.cream, 0, 0.95, 0, cake); add(cyl(0.26, 0.26, 0.18, 20), M.pink, 0, 1.15, 0, cake); for (let i = 0; i < 8; i++) add(sph(0.045, 6, 5), M.red, Math.cos(i * 0.785) * 0.3, 1.07, Math.sin(i * 0.785) * 0.3, cake);
  cake.userData.flames = []; for (let i = 0; i < 5; i++) { const a = i * 1.256; add(cyl(0.015, 0.015, 0.16, 6), [M.yellow, M.teal, M.red][i % 3], Math.cos(a) * 0.15, 1.32, Math.sin(a) * 0.15, cake); cake.userData.flames.push(add(new THREE.ConeGeometry(0.03, 0.08, 6), M.flame, Math.cos(a) * 0.15, 1.44, Math.sin(a) * 0.15, cake, { cast: false })); }
  board(0.36, 0.2, 0.03, signMat([{ t: '15', col: '#c0303a', size: 110 }], { w: 200, h: 120, bg: '#fff6d8' }), M.gold, cake, 0, 1.52, 0.02); }
// fox + crows (3D animals)
const fox = grp(0, 0, 0); { add(sph(0.3, 12, 8), M.orange, 0, 0.42, 0, fox).scale.set(1.5, 0.8, 0.8); add(sph(0.2, 12, 8), M.orange, 0.45, 0.6, 0, fox); add(new THREE.ConeGeometry(0.08, 0.22, 6), M.orange, 0.6, 0.6, 0, fox, { rz: -Math.PI / 2 }); add(sph(0.035, 6, 5), M.black, 0.71, 0.6, 0, fox);
  for (const s of [-1, 1]) add(new THREE.ConeGeometry(0.06, 0.16, 5), M.orange, 0.42, 0.8, s * 0.1, fox); const tail = add(sph(0.16, 10, 8), M.orange, -0.55, 0.55, 0, fox); tail.scale.set(2, 0.9, 0.9); add(sph(0.08, 8, 6), M.white, -0.82, 0.6, 0, fox);
  fox.userData.legs = [[0.25, 0.12], [0.25, -0.12], [-0.25, 0.12], [-0.25, -0.12]].map(([x, z]) => add(cyl(0.035, 0.03, 0.32, 6), M.black, x, 0.16, z, fox)); }
const crows = []; for (let i = 0; i < 6; i++) { const c = grp(0, 0, 0); add(sph(0.14, 10, 8), M.black, 0, 0, 0, c).scale.set(1.5, 0.9, 0.9); add(sph(0.09, 10, 8), M.black, 0.2, 0.08, 0, c); add(new THREE.ConeGeometry(0.03, 0.1, 5), M.yellow, 0.32, 0.07, 0, c, { rz: -Math.PI / 2 });
  c.userData.w = [-1, 1].map((s) => { const w = add(box(0.26, 0.02, 0.16), M.black, -0.02, 0.03, s * 0.12, c); return w; }); crows.push(c); }

// ---------- the train (one-car diesel railcar, with interior) ----------
const TR = { L: 20, Wd: 2.9, floor: 1.2, roof: 3.75 };
const train = grp(0, 0, 0); const trainBody = grp(0, 0, 0, train);
{ const L = TR.L, hw = TR.Wd / 2, fl = TR.floor, rf = TR.roof, b = trainBody;
  // underframe, bogies, wheels
  add(box(L - 1, 0.4, TR.Wd - 0.3), M.dark, 0, fl - 0.25, 0, b); train.userData.wheels = [];
  for (const bx of [-6.5, 6.5]) { add(box(2.6, 0.35, 2.0), M.black, bx, 0.75, 0, b); for (const wx of [-0.8, 0.8]) for (const s of [-1, 1]) train.userData.wheels.push(add(cyl(0.42, 0.42, 0.12, 14), M.metal, bx + wx, 0.62, s * 0.72, b, { rx: Math.PI / 2 })); }
  // floor + walls with window openings (pieces so the interior shows through)
  add(box(L, 0.1, TR.Wd), M.tile, 0, fl, 0, b); add(box(L, 0.16, TR.Wd + 0.1), M.cream, 0, rf, 0, b);
  const roofTop = add(new THREE.CylinderGeometry(hw + 0.05, hw + 0.05, L, 18, 1, false, 0, Math.PI), M.cream, 0, rf, 0, b, { rz: Math.PI / 2 }); roofTop.scale.set(0.22, 1, 1);
  const winY0 = 1.95, winY1 = 2.95;
  const DOORS = [-6.4, 6.0];
  for (const s of [-1, 1]) { const z = s * (hw - 0.04);
    const segs = s < 0 ? [[-L / 2, L / 2]] : [[-L / 2, DOORS[0] - 0.5], [DOORS[0] + 0.5, DOORS[1] - 0.5], [DOORS[1] + 0.5, L / 2]];
    for (const [x0, x1] of segs) { const w = x1 - x0, cx = (x0 + x1) / 2;
      add(box(w, winY0 - fl, 0.08), M.cream, cx, (fl + winY0) / 2, z, b); add(box(w, 0.22, 0.1), M.red, cx, 1.65, z + s * 0.01, b); add(box(w, 0.08, 0.1), M.navy, cx, 1.45, z + s * 0.01, b); }
    add(box(L, rf - winY1, 0.08), M.cream, 0, (winY1 + rf) / 2, z, b); add(box(L, 0.1, 0.1), M.red, 0, 3.2, z + s * 0.01, b);
    for (let x = -L / 2; x <= L / 2 + 0.01; x += 1.6) { if (s > 0 && DOORS.some((d) => Math.abs(x - d) < 0.75)) continue; add(box(0.36, winY1 - winY0, 0.1), M.cream, x, (winY0 + winY1) / 2, z, b); }
    if (s > 0) for (const d of DOORS) for (const e of [-1, 1]) add(box(0.12, winY1 - fl, 0.12), M.cream, d + e * 0.56, (fl + winY1) / 2, z, b); }
  // ends: rear wall, front cab with windscreen
  add(box(0.1, rf - fl, TR.Wd), M.cream, -L / 2, (fl + rf) / 2, 0, b);
  const fr = grp(L / 2, 0, 0, b); add(box(0.1, winY0 - fl + 0.1, TR.Wd), M.red, 0, (fl + winY0) / 2, 0, fr); add(box(0.1, rf - winY1, TR.Wd), M.cream, 0, (winY1 + rf) / 2, 0, fr);
  for (const z of [-hw + 0.15, 0, hw - 0.15]) add(box(0.12, winY1 - winY0, 0.24), M.cream, 0.02, (winY0 + winY1) / 2, z, fr);
  add(box(0.3, 0.5, TR.Wd + 0.1), M.navy, 0.1, fl - 0.15, 0, fr); // bumper
  add(box(0.06, 0.16, TR.Wd + 0.02), M.black, 0.07, winY0 - 0.02, 0, fr); add(box(0.06, 0.12, TR.Wd + 0.02), M.black, 0.07, winY1 + 0.04, 0, fr);
  add(box(0.08, 1.1, 0.7), M.cream, 0.08, fl + 0.55 + 0.1, 0, fr); add(box(0.09, 0.06, 0.5), M.metal, 0.12, fl + 0.6, 0, fr); add(box(0.04, 0.14, 2.6), M.navy, 0.1, 1.3, 0, fr);
  add(box(0.5, 0.18, 0.18), M.dark, 0.25, 0.75, 0, fr); add(cyl(0.12, 0.12, 0.1, 10), M.metal, 0.45, 0.75, 0, fr, { rz: Math.PI / 2 }); // coupler
  for (const s of [-1, 1]) { train.userData.head = train.userData.head || []; train.userData.head.push(add(cyl(0.16, 0.16, 0.1, 14), M.headlight, 0.12, 1.55, s * 0.95, fr, { rz: Math.PI / 2, cast: false })); add(new THREE.TorusGeometry(0.17, 0.04, 6, 14), M.dark, 0.13, 1.55, s * 0.95, fr, { ry: Math.PI / 2 }); }
  add(cyl(0.12, 0.12, 0.1, 12), M.headlight, 0.12, 3.35, 0, fr, { rz: Math.PI / 2, cast: false });
  board(0.9, 0.3, 0.05, signMatB([{ t: 'YUKIHARA', col: '#ffe680' }], { bg: '#20242e', border: '#111', w: 300, h: 100 }), M.dark, fr, 0.08, 3.05, 0.9, Math.PI / 2);
  // exhaust stack on the roof
  add(cyl(0.1, 0.12, 0.5, 10), M.dark, 7.5, rf + 0.35, 0.6, b);
  // doors (platform side +z) — sliding panels
  train.userData.doors = [-6.4, 6.0].map((dx) => { const d = grp(dx, 0, hw + 0.06, b); add(box(1.0, 2.95 - fl, 0.06), M.cream, 0, (fl + 2.95) / 2, 0, d); add(box(0.6, 0.8, 0.07), M.window, 0, 2.4, 0, d, { cast: false }); add(box(1.0, 0.18, 0.08), M.red, 0, 1.65, 0, d); return d; });
  for (const dx of [-6.4, 6.0]) add(box(1.1, 0.12, 0.5), M.metal, dx, fl - 0.35, hw + 0.2, b); // step
  // interior: seats in bays, poles, straps, ceiling lights, cab
  const seatBase = (x, z, face) => { add(box(0.95, 0.42, 0.55), M.seat, x, fl + 0.21, z, b); add(box(0.98, 0.14, 0.55), M.seat, x, fl + 0.48, z, b); add(box(0.14, 0.5, 0.55), M.seat, x + face * 0.48, fl + 0.77, z, b); add(box(0.12, 0.08, 0.6), M.wood, x + face * 0.54, fl + 1.05, z, b); };
  for (let x = -8.6; x <= 4.4; x += 1.9) for (const z of [-0.95, 0.95]) { if (x > -7.0 && x < -5.6 && z > 0) continue; if (x > 5 && z > 0) continue; seatBase(x, z, -1); seatBase(x + 0.95, z, 1); }
  for (let x = -9; x <= 7; x += 2.4) for (const z of [-0.45, 0.45]) { add(cyl(0.025, 0.025, 1.0, 6), M.metal, x, rf - 0.6, z, b); add(new THREE.TorusGeometry(0.08, 0.02, 6, 12), M.yellow, x, rf - 1.15, z, b); }
  for (const z of [-0.6, 0.6]) add(cyl(0.03, 0.03, L - 1, 6), M.metal, 0, rf - 0.12, z, b, { rz: Math.PI / 2 });
  for (let x = -8; x <= 7; x += 3) add(box(1.4, 0.05, 0.22), M.glow, x, rf - 0.1, 0, b, { cast: false });
  for (const x of [-5, 1.2]) for (const z of [-hw + 0.25, hw - 0.25]) { add(box(0.6, 0.06, 0.4), M.metal, x, 3.1, z, b); }
  add(box(0.08, rf - fl, 1.0), M.cream, 8.2, (fl + rf) / 2, -0.95, b); add(box(0.08, 1.0, 1.0), M.cream, 8.2, fl + 0.5, 0.95, b); // cab partition
  add(box(0.8, 0.9, 1.0), M.dark, 9.3, fl + 0.45, -0.4, b); add(box(0.5, 0.06, 0.6), M.metal, 9.3, fl + 0.95, -0.4, b, { rz: -0.4 }); add(cyl(0.05, 0.05, 0.4, 6), M.red, 9.25, fl + 1.1, -0.2, b);
  board(0.9, 0.24, 0.04, signMatB([{ t: '→ YUKIHARA', col: '#ff9a3a' }], { bg: '#14161c', border: '#111', w: 320, h: 90 }), M.dark, b, 8.15, rf - 0.35, 0.3, -Math.PI / 2);
  // "RESERVED: YOU" seat label (joke) — toggled
  train.userData.reserved = board(0.5, 0.26, 0.03, signMat([{ t: 'RESERVED:', size: 34, y: 0.3 }, { t: 'YOU', size: 64, y: 0.7, col: '#c0303a' }], { w: 256, h: 140 }), M.wood, b, -3.3, fl + 1.24, 0.95, Math.PI / 2);
  train.userData.frost = [-1, 1].map((s) => add(new THREE.PlaneGeometry(L, winY1 - winY0), M.frost, 0, (winY0 + winY1) / 2, s * (hw - 0.02), b, { cast: false, ry: s > 0 ? 0 : Math.PI }));
  for (const f of train.userData.frost) f.userData.ndSkip = true;
  // books stack on the seat (exam montage)
  train.userData.books = [];
  for (let i = 0; i < 9; i++) { const bk = add(box(0.42, 0.08, 0.3), [M.red, M.teal, M.yellow, M.navy, M.green][i % 5], -1.95 + (i % 2) * 0.02, fl + 0.6 + i * 0.085, 0.85 + ((i * 7) % 3) * 0.02, b); bk.rotation.y = (i % 3) * 0.12 - 0.12; bk.visible = false; train.userData.books.push(bk); }
}
// sunflower field + summer bits along the line (summer only)
{ const r = rnd(77); const g = grp(0, 0, 0); seasonal(g, 'summer'); for (let i = 0; i < 420; i++) { const x = (r() - 0.5) * 1400, z = -(6 + r() * 30); const s = grp(x, 0, z, g); add(cyl(0.04, 0.04, 1.4, 5), M.leaf, 0, 0.7, 0, s, { cast: false }); add(cyl(0.22, 0.22, 0.06, 10), M.sunflower, 0, 1.45, 0.05, s, { rx: Math.PI / 2, cast: false }); add(cyl(0.1, 0.1, 0.07, 8), M.trunk, 0, 1.45, 0.08, s, { rx: Math.PI / 2, cast: false }); } }

// ---------- bridge over the gorge (spectacle) ----------
{ const g = grp(0, 0, 0); add(box(GAP1 - GAP0 + 20, 0.6, 4.2), M.concrete, (GAP0 + GAP1) / 2, 0.0, 0, g);
  for (let x = GAP0 + 10; x < GAP1; x += 22) { add(box(3, 40, 3), M.concrete, x, -20, 0, g); add(box(3.6, 0.6, 4.6), M.concrete, x, -0.6, 0, g); }
  for (const z of [-2.2, 2.2]) { add(box(GAP1 - GAP0 + 20, 0.3, 0.3), M.steel, (GAP0 + GAP1) / 2, 4.2, z, g); add(box(GAP1 - GAP0 + 20, 0.3, 0.3), M.steel, (GAP0 + GAP1) / 2, 0.5, z, g);
    for (let x = GAP0 - 8; x < GAP1 + 8; x += 5.5) { add(box(0.24, 3.8, 0.24), M.steel, x, 2.35, z, g); const d = add(box(0.18, 5.4, 0.18), M.steel, x + 2.75, 2.35, z, g); d.rotation.z = (Math.floor((x - GAP0) / 5.5) % 2 ? 1 : -1) * 0.62; } }
  for (let x = GAP0 - 8; x < GAP1 + 8; x += 5.5) add(box(0.24, 0.24, 4.6), M.steel, x, 4.2, 0, g); }

// ---------- school (graduation) at x = 2600 ----------
const SCH = new THREE.Vector3(2600, 0, 0);
{ const g = grp(SCH.x, 0, SCH.z - 24); add(tbox(40, 13, 10, 2), M.sidingCream, 0, 6.5, 0, g); add(box(41, 0.6, 11), M.roofG, 0, 13.2, 0, g);
  for (let f = 0; f < 3; f++) for (let i = -8; i <= 8; i++) { if (i === 0 && f === 0) continue; add(box(1.6, 1.8, 0.1), M.white, i * 2.3, 2.4 + f * 4, 5.02, g); add(box(1.3, 1.5, 0.12), M.window, i * 2.3, 2.4 + f * 4, 5.04, g, { cast: false }); add(box(0.06, 1.5, 0.14), M.white, i * 2.3, 2.4 + f * 4, 5.05, g); }
  add(box(4, 3, 0.2), M.wood, 0, 1.5, 5.05, g); add(box(6, 0.3, 3), M.concrete, 0, 3.3, 6.2, g);
  const ck = grp(0, 11.2, 5.1, g); add(cyl(1.2, 1.2, 0.2, 28), M.white, 0, 0, 0, ck, { rx: Math.PI / 2 }); add(new THREE.TorusGeometry(1.2, 0.12, 6, 28), M.navy, 0, 0, 0.05, ck); add(box(0.08, 0.8, 0.05), M.black, 0.2, 0.3, 0.14, ck, { rz: -0.5 }); add(box(0.1, 0.6, 0.05), M.black, -0.1, 0.2, 0.15, ck, { rz: 0.9 });
  board(14, 1.6, 0.15, signMat([{ t: 'GRADUATION DAY!', col: '#ffffff', size: 120 }], { bg: '#c0303a', border: '#f4d35e', w: 1024, h: 128 }), M.red, g, 0, 8.6, 5.15);
  // gate pillars + plaque, fence, cherry trees
  const gt = grp(0, 0, 14, g); for (const s of [-1, 1]) { add(box(1.2, 2.6, 1.2), M.concrete, s * 4, 1.3, 0, gt); add(box(1.4, 0.2, 1.4), M.concrete, s * 4, 2.7, 0, gt); }
  board(1.0, 1.8, 0.06, signMat([{ t: 'YUKIHARA', size: 46, y: 0.3 }, { t: 'HIGH', size: 60, y: 0.6 }, { t: 'SCHOOL', size: 40, y: 0.85 }], { w: 200, h: 360 }), M.wood, gt, -4, 1.4, 0.64);
  for (let x = -20; x <= 20; x += 1.2) if (Math.abs(x) > 5) { add(box(0.1, 1.2, 0.1), M.navy, x, 0.6, 14, g); } add(box(40, 0.08, 0.08), M.navy, 0, 1.15, 14, g);
  const r = rnd(5); for (const [x, z] of [[-12, 10], [12, 10], [-18, 18], [18, 18], [-8, 20], [9, 21], [-24, 8], [24, 8]]) { const t = grp(x, 0, z, g); add(cyl(0.25, 0.4, 3.4, 8), M.trunk, 0, 1.7, 0, t); for (let k = 0; k < 6; k++) add(sph(1.3 + r() * 0.6, 12, 8), k % 2 ? M.pink : M.pinkD, (r() - 0.5) * 2.4, 4 + r() * 1.6, (r() - 0.5) * 2.4, t); }
  add(new THREE.PlaneGeometry(10, 30), M.path, 0, 0.02, 28, g, { cast: false, rx: -Math.PI / 2 }); }

// ---------- rail company HQ office at x = -2600 ----------
const HQ = new THREE.Vector3(-2600, 0, 0);
const hq = {};
{ const g = grp(HQ.x, 0, HQ.z); const Wr = 12, Dr = 9, Hr = 4.2;
  add(box(Wr, 0.1, Dr), M.carpet, 0, 0.05, 0, g); add(box(Wr, 0.1, Dr), M.white, 0, Hr, 0, g);
  add(tbox(Wr, Hr, 0.2, 2), M.panel, 0, Hr / 2, -Dr / 2, g); add(tbox(0.2, Hr, Dr, 2), M.panel, -Wr / 2, Hr / 2, 0, g);
  // right wall with big window (city outside)
  add(box(0.2, 1.0, Dr), M.panel, Wr / 2, 0.5, 0, g); add(box(0.2, 0.8, Dr), M.panel, Wr / 2, Hr - 0.4, 0, g); for (const z of [-Dr / 2 + 0.3, -1.5, 1.5, Dr / 2 - 0.3]) add(box(0.25, Hr, 0.25), M.wood, Wr / 2, Hr / 2, z, g);
  for (let i = 0; i < 26; i++) { const r = rnd(i + 3); const bx = Wr / 2 + 20 + r() * 80, bz = (r() - 0.5) * 120, bh = 10 + r() * 40; add(box(8 + r() * 6, bh, 8 + r() * 6), [M.sidingBlue, M.sidingCream, M.brick, M.concrete][i % 4], bx, bh / 2, bz, g); }
  // ceiling lights
  for (const x of [-3, 2]) for (const z of [-2, 2]) add(box(1.4, 0.05, 0.5), M.glow, x, Hr - 0.06, z, g, { cast: false });
  // company sign on back wall
  board(5.0, 0.8, 0.08, signMat([{ t: 'NORTHLINE RAIL  ·  HEAD OFFICE', col: '#f4f1ea' }], { bg: '#26305a', border: '#e5c158', w: 1024, h: 160 }), M.navy, g, -2.5, 3.55, -Dr / 2 + 0.12);
  // big chart board (left of back wall): bars + 3D red arrow that crashes down
  const ch = grp(1.6, 0, -Dr / 2 + 0.15, g); hq.chart = ch; board(3.6, 2.4, 0.08, signMat([{ t: 'PROFIT', size: 40, y: 0.12 }, { t: '', y: 0.5 }], { bg: '#fbf8ef', w: 512, h: 340 }), M.wood, ch, 0, 2.0, 0);
  for (let i = 0; i < 5; i++) add(box(0.4, 1.3 - i * 0.24, 0.1), [M.green, M.green, M.yellow, M.orange, M.red][i], -1.2 + i * 0.6, 1.05 + (1.3 - i * 0.24) / 2, 0.1, ch);
  hq.arrow = grp(-1.4, 2.6, 0.2, ch); { const seg = add(box(2.6, 0.16, 0.1), M.red, 1.3, 0, 0, hq.arrow); const tip = add(new THREE.ConeGeometry(0.28, 0.5, 4), M.red, 2.7, 0, 0, hq.arrow, { rz: -Math.PI / 2 }); }
  // wall map of the rail line with station lights
  const mp = grp(-4.0, 0, -Dr / 2 + 0.15, g); hq.map = mp; board(3.2, 2.0, 0.08, signMat([{ t: 'THE LINE', size: 40, y: 0.12 }], { bg: '#dcebd2', w: 512, h: 320 }), M.wood, mp, 0, 2.0, 0);
  add(box(2.6, 0.06, 0.04), M.dark, 0, 1.7, 0.1, mp); hq.mapLights = [];
  for (let i = 0; i < 6; i++) { const x = -1.2 + i * 0.48; add(sph(0.09, 10, 8), M.dark, x, 1.7, 0.12, mp); const L = add(sph(0.1, 10, 8), i === 3 ? M.glowGreen : M.glowRed, x, 1.7, 0.14, mp, { cast: false }); hq.mapLights.push(L);
    const xm = grp(x, 1.7, 0.2, mp); add(box(0.28, 0.05, 0.03), M.red, 0, 0, 0, xm, { rz: 0.785 }); add(box(0.28, 0.05, 0.03), M.red, 0, 0, 0, xm, { rz: -0.785 }); xm.visible = i !== 3; }
  hq.photo = board(0.5, 0.6, 0.03, signMat([{ t: '★', size: 120, col: '#e5c158' }], { bg: '#9cc8e8', w: 200, h: 240 }), M.white, mp, 0.24, 2.35, 0.12); hq.photo.rotation.z = 0.08;
  hq.counter = dynBoard(1.6, 0.6, g, -4.0, 0.95 + 0.25, -Dr / 2 + 0.6, 0, { basic: true, bg: '#0f1a12', fg: '#6cff8a', border: '#333', w: 400, h: 150 });
  // desk with props
  const dk = grp(0.5, 0, 0.4, g); hq.desk = dk; add(box(3.2, 0.12, 1.4), M.wood, 0, 0.82, 0, dk); add(box(3.0, 0.76, 0.08), M.wood, 0, 0.38, 0.6, dk); for (const s of [-1, 1]) add(box(0.9, 0.76, 1.3), M.wood, s * 1.1, 0.38, 0, dk);
  add(cyl(0.15, 0.2, 0.06, 12), M.dark, -1.2, 0.91, -0.3, dk); add(cyl(0.03, 0.03, 0.5, 6), M.dark, -1.2, 1.15, -0.3, dk); add(new THREE.ConeGeometry(0.2, 0.25, 12, 1, true), M.green, -1.1, 1.42, -0.3, dk);
  hq.piggy = grp(1.0, 0.88, -0.1, dk); add(sph(0.22, 14, 10), M.pink, 0, 0.2, 0, hq.piggy).scale.set(1.3, 1, 1); add(cyl(0.07, 0.07, 0.1, 10), M.pinkD, 0.3, 0.22, 0, hq.piggy, { rz: Math.PI / 2 }); for (const s of [-1, 1]) add(new THREE.ConeGeometry(0.05, 0.1, 5), M.pink, 0.15, 0.42, s * 0.1, hq.piggy);
  hq.crack = add(box(0.02, 0.2, 0.02), M.black, 0.02, 0.25, 0.22, hq.piggy); hq.crack.visible = false;
  hq.doc = grp(0, 0.89, 0.1, dk); add(box(0.6, 0.01, 0.8), M.paper, 0, 0, 0, hq.doc, { cast: false }); board(0.56, 0.74, 0.012, signMat([{ t: 'PLAN:', size: 40, y: 0.15 }, { t: 'CLOSE', size: 66, y: 0.36 }, { t: 'YUKIHARA', size: 50, y: 0.55 }, { t: 'STATION', size: 40, y: 0.72 }], { w: 300, h: 400, border: '#8a8a9a' }), M.paper, hq.doc, 0, 0.01, 0).rotation.x = -Math.PI / 2;
  hq.stampMark = board(0.42, 0.18, 0.006, signMat([{ t: 'CLOSED', col: '#c0303a' }], { bg: '#fbf7ec', border: '#c0303a', w: 256, h: 110 }), M.paper, hq.doc, 0.02, 0.02, -0.05); hq.stampMark.rotation.set(-Math.PI / 2, 0, 0.2); hq.stampMark.visible = false;
  hq.note = board(0.34, 0.3, 0.006, signMat([{ t: 'UNTIL SHE', size: 42, y: 0.35 }, { t: 'GRADUATES', size: 42, y: 0.68 }], { bg: '#ffe86a', border: '#d9b830', w: 256, h: 220 }), M.yellow, hq.doc, -0.05, 0.03, 0.15); hq.note.rotation.set(-Math.PI / 2, 0, -0.15); hq.note.visible = false;
  hq.cal = grp(-0.9, 0.88, -0.3, dk); add(box(0.5, 0.05, 0.3), M.dark, 0, 0, 0, hq.cal); hq.calPage = dynBoard(0.46, 0.44, hq.cal, 0, 0.26, 0, 0, { w: 256, h: 256, bg: '#fbf7ec', side: M.paper }); hq.calPage.rotation.x = -0.25;
  hq.flip = add(new THREE.PlaneGeometry(0.46, 0.44), M.paper, 0, 0.48, -0.0, hq.cal, { cast: false }); hq.flip.geometry.translate(0, 0.22, 0); hq.flip.position.set(0, 0.48, 0.06);
  // shelves with binders, cabinet, plant, water cooler, clock
  for (let k = 0; k < 3; k++) { add(box(2.4, 0.06, 0.4), M.wood, -Wr / 2 + 0.35, 1.0 + k * 0.7, 2.2, g, { ry: Math.PI / 2 }).rotation.y = Math.PI / 2; for (let i = 0; i < 9; i++) add(box(0.3, 0.5, 0.2), [M.red, M.navy, M.yellow, M.teal][(i + k) % 4], -Wr / 2 + 0.3, 1.28 + k * 0.7, 1.2 + i * 0.24, g); }
  for (let i = 0; i < 3; i++) add(box(0.7, 1.4, 0.6), M.metal, -Wr / 2 + 0.5, 0.7, -3.4 + i * 0.75, g);
  const pl = grp(Wr / 2 - 0.8, 0, -3.4, g); add(cyl(0.3, 0.24, 0.6, 12), M.orange, 0, 0.3, 0, pl); for (let i = 0; i < 7; i++) add(sph(0.3, 10, 8), M.leaf, Math.cos(i) * 0.25, 0.9 + (i % 3) * 0.3, Math.sin(i) * 0.25, pl);
  const wk = grp(-1.6, 3.2, -Dr / 2 + 0.15, g); add(cyl(0.35, 0.35, 0.08, 24), M.white, 0, 0, 0, wk, { rx: Math.PI / 2 }); add(new THREE.TorusGeometry(0.35, 0.04, 6, 24), M.dark, 0, 0, 0.03, wk); hq.wallHands = [add(box(0.03, 0.24, 0.02), M.black, 0, 0.1, 0.06, wk), add(box(0.04, 0.16, 0.02), M.black, 0, 0.07, 0.07, wk)];
}

// ---------- the giant balance scale (ending) ----------
const SC = new THREE.Vector3(22, 0, 14); const scale = grp(SC.x, 0, SC.z);
{ add(cyl(0.35, 0.6, 7.5, 12), M.gold, 0, 3.75, 0, scale); add(cyl(1.6, 1.9, 0.6, 18), M.wood, 0, 0.3, 0, scale); add(sph(0.5, 14, 10), M.gold, 0, 7.6, 0, scale);
  const beam = grp(0, 7.4, 0, scale); scale.userData.beam = beam; add(box(11, 0.3, 0.3), M.gold, 0, 0, 0, beam); scale.userData.pans = [];
  for (const s of [-1, 1]) { const hang = grp(s * 5.3, 0, 0, beam); const pan = grp(0, -4.6, 0, hang); for (const a of [0, 2.1, 4.2]) { const ch = add(cyl(0.02, 0.02, 4.7, 4), M.metal, Math.cos(a) * 0.9, 2.3, Math.sin(a) * 0.9, pan); ch.rotation.z = -Math.cos(a) * 0.19; ch.rotation.x = Math.sin(a) * 0.19; }
    add(cyl(1.4, 1.1, 0.3, 20), M.gold, 0, 0, 0, pan); scale.userData.pans.push({ hang, pan }); }
  // coins pile on the left pan + money bags
  const lp = scale.userData.pans[0].pan; const r = rnd(8); for (let i = 0; i < 40; i++) { const a = r() * 6.28, rr = r() * 1.0, h = 0.2 + (1.1 - rr) * 0.5 * r(); add(cyl(0.16, 0.16, 0.05, 12), M.gold, Math.cos(a) * rr, 0.2 + h, Math.sin(a) * rr, lp, { rx: r() * 0.5, rz: r() * 0.5 }); }
  for (const [x, z] of [[-0.4, 0.2], [0.4, -0.3]]) { add(sph(0.38, 12, 10), M.woodL, x, 0.55, z, lp); add(cyl(0.1, 0.16, 0.2, 8), M.woodL, x, 0.95, z, lp); }
  board(0.5, 0.3, 0.04, signMat([{ t: '¥', col: '#2f8a5a', size: 120 }], { w: 128, h: 80 }), M.woodL, lp, -0.4, 0.6, 0.6);
  scale.userData.signs = [-1, 1].map((s, i) => { const sg = grp(s * 5.3, 9.6, 0, scale); add(cyl(0.05, 0.05, 2.2, 6), M.dark, 0, -1.1, 0, sg); return board(3.0, 1.1, 0.1, signMat([{ t: i ? 'SMART?' : 'WASTE?', col: '#ffffff' }], { bg: i ? '#2f8a5a' : '#c0303a', border: '#f4f1ea', w: 512, h: 190 }), M.dark, sg, 0, 0, 0.05); });
  scale.visible = false; }

// ---------- microphone podium (no speech) + balloon ----------
const mic = grp(2.4, 0.95, 3.0); { add(cyl(0.2, 0.25, 0.04, 12), M.dark, 0, 0.02, 0, mic); add(cyl(0.025, 0.025, 1.5, 6), M.metal, 0, 0.77, 0, mic); add(sph(0.08, 10, 8), M.dark, 0.05, 1.55, 0.05, mic); mic.visible = false; }
const balloon = grp(2.6, 0.95, 4.2); { add(sph(0.3, 14, 10), M.red, 0, 1.6, 0, balloon).scale.set(1, 0.6, 1); add(cyl(0.006, 0.006, 1.5, 3), M.dark, 0, 0.75, 0, balloon); balloon.visible = false; }
// thermometer (coldest morning)
const thermo = grp(5.4, 0.95, 4.35); { add(box(0.5, 1.6, 0.08), M.white, 0, 1.6, 0, thermo); add(cyl(0.05, 0.05, 1.2, 8), M.metal, 0, 1.65, 0.06, thermo); thermo.userData.red = add(cyl(0.035, 0.035, 0.2, 8), M.red, 0, 1.15, 0.08, thermo); add(sph(0.09, 10, 8), M.red, 0, 1.0, 0.07, thermo);
  board(0.9, 0.42, 0.04, signMat([{ t: '-31°C', col: '#2f6db5', size: 100 }], { w: 300, h: 140 }), M.white, thermo, 0, 2.65, 0.02); for (let i = 0; i < 5; i++) add(new THREE.ConeGeometry(0.03, 0.2 + i % 2 * 0.1, 5), M.ice, -0.2 + i * 0.1, 0.72, 0.02, thermo, { rx: Math.PI }); thermo.visible = false; }
// day counter (kept coming)
for (const s of [-1, 1]) add(cyl(0.05, 0.05, 3.4, 6), M.navy, 3.2 + s * 0.95, 0.95 + 1.7, 4.5, scene).userData.dc = 1;
const dayCounter = dynBoard(2.0, 0.7, scene, 3.2, 0.95 + 3.2, 4.5, 0, { bg: '#26305a', fg: '#ffe680', border: '#e5c158', w: 512, h: 180 }); dayCounter.visible = false;

// ---------- 3D FX pools ----------
const pools = {};
const pool = (k, n, make) => { pools[k] = []; for (let i = 0; i < n; i++) { const m = make(i); m.visible = false; scene.add(m); pools[k].push(m); } };
pool('puff', 60, () => new THREE.Mesh(sph(1, 12, 9), M.smoke)); pool('dpuff', 30, () => new THREE.Mesh(sph(1, 12, 9), M.smokeD));
pool('coin', 90, () => { const m = new THREE.Mesh(cyl(1, 1, 0.22, 16), M.gold); return m; }); pool('bill', 50, () => new THREE.Mesh(box(1, 0.02, 0.5), M.bill));
pool('paper', 30, () => new THREE.Mesh(box(0.42, 0.006, 0.56), M.paper)); pool('petal', 1, () => new THREE.Mesh(box(0.1, 0.01, 0.07), M.pink));
pool('spark', 30, () => new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), M.headlight)); pool('book', 12, (i) => new THREE.Mesh(box(0.42, 0.08, 0.3), [M.red, M.teal, M.yellow, M.navy][i % 4]));
pool('drop', 10, () => { const m = new THREE.Mesh(sph(1, 10, 8), toon({ color: '#8fd0f5' })); return m; });
pool('ring', 6, () => new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 8, 28), M.headlight));
pool('board', 6, () => new THREE.Mesh(box(1, 0.2, 0.06), M.plankDark));
pool('tag', 2, () => { const g = new THREE.Group(); add(box(2.6, 1.4, 0.08), [M.dark, M.dark, M.dark, M.dark, signMat([{ t: 'PRICE:', size: 60, y: 0.28 }, { t: '¥¥¥¥¥¥', size: 110, y: 0.66, col: '#c0303a' }], { bg: '#fff6d8', w: 400, h: 220 }), M.dark], 0, 0, 0, g); add(new THREE.TorusGeometry(0.12, 0.03, 6, 12), M.gold, -1.15, 0.5, 0.06, g); return g; });
const mark = (kind) => { const g = new THREE.Group(); const m = kind === '?' ? M.yellow : M.red;
  if (kind === '?') { const curve = new THREE.CatmullRomCurve3([[-0.25, 0.55, 0], [-0.2, 0.8, 0], [0.1, 0.85, 0], [0.25, 0.65, 0], [0.12, 0.42, 0], [0, 0.3, 0], [0, 0.12, 0]].map((p) => new THREE.Vector3(...p))); add(new THREE.TubeGeometry(curve, 24, 0.08, 8), m, 0, 0, 0, g); }
  else add(box(0.16, 0.6, 0.16), m, 0, 0.5, 0, g); add(sph(0.1, 10, 8), m, 0, -0.08, 0, g); return g; };
pool('q', 2, () => mark('?')); pool('ex', 3, () => mark('!'));
// instanced particles: snow, rain, petals (no ink)
const PN = LO ? 900 : 2200;
const flakes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.5, 0), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), PN); flakes.userData.ndSkip = true; flakes.frustumCulled = false; scene.add(flakes);
const rain = new THREE.InstancedMesh(box(0.012, 0.6, 0.012), new THREE.MeshBasicMaterial({ color: '#cfe0f5', transparent: true, opacity: 0.75, fog: false }), PN); rain.userData.ndSkip = true; rain.frustumCulled = false; scene.add(rain);
const petals = new THREE.InstancedMesh(box(0.09, 0.01, 0.06), new THREE.MeshBasicMaterial({ color: '#f7b4cf' }), 600); petals.userData.ndSkip = true; petals.frustumCulled = false; scene.add(petals);
const PR = (() => { const r = rnd(123), a = []; for (let i = 0; i < PN; i++) a.push([r(), r(), r(), r(), r()]); return a; })();
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3();
const inTrain = (p) => { const lx = p.x - train.position.x; return train.visible && Math.abs(lx) < TR.L / 2 + 0.3 && Math.abs(p.z) < TR.Wd / 2 + 0.3 && p.y < TR.roof + 0.4; };
const weatherState = (Wt, f, cam) => {
  const t = f / 30, kind = Wt.weather || 'none', dens = Wt.dens ?? 1, wind = Wt.wind ?? 0.4;
  flakes.visible = kind === 'snow' || kind === 'heavy'; rain.visible = kind === 'rain'; petals.visible = kind === 'petals';
  const B = 22, Hh = 14, cp = cam.position;
  if (flakes.visible) { const heavy = kind === 'heavy', n = Math.floor(PN * Math.min(1, dens * (heavy ? 1 : 0.55))), spd = heavy ? 2.2 : 0.9;
    for (let i = 0; i < PN; i++) { const r = PR[i]; if (i >= n) { m4.makeScale(0, 0, 0); flakes.setMatrixAt(i, m4); continue; }
      const sx = (heavy ? wind * 3 : wind) * t, x = cp.x - B / 2 + ((r[0] * B + sx + Math.sin(t * 1.3 + r[3] * 9) * 0.4) % B + B) % B, z = cp.z - B / 2 + ((r[1] * B + Math.cos(t + r[4] * 7) * 0.3) % B + B) % B;
      const y = cp.y - Hh / 2 + ((r[2] * Hh - t * spd * (0.7 + r[3] * 0.6)) % Hh + Hh) % Hh; v4.set(x, y, z); const sz = (0.018 + r[4] * 0.03) * (heavy ? 1.3 : 1);
      if (inTrain(v4) || v4.y < 0 || (Wt.roof && v4.y > 0)) m4.makeScale(0, 0, 0); else m4.compose(v4, q4.setFromEuler(e4.set(r[0] * 6, r[1] * 6 + t, 0)), s4.set(sz, sz, sz)); flakes.setMatrixAt(i, m4); }
    flakes.instanceMatrix.needsUpdate = true; }
  if (rain.visible) { for (let i = 0; i < PN; i++) { const r = PR[i]; const x = cp.x - B / 2 + r[0] * B - 0, z = cp.z - B / 2 + r[1] * B, y = cp.y - Hh / 2 + ((r[2] * Hh - t * 14 * (0.8 + r[3] * 0.4)) % Hh + Hh) % Hh; v4.set(x, y, z);
      if (inTrain(v4) || v4.y < 0) m4.makeScale(0, 0, 0); else m4.compose(v4, q4.setFromEuler(e4.set(0, 0, 0.18)), s4.set(1, 1, 1)); rain.setMatrixAt(i, m4); } rain.instanceMatrix.needsUpdate = true; }
  if (petals.visible) { for (let i = 0; i < 600; i++) { const r = PR[i]; const x = cp.x - B / 2 + ((r[0] * B + t * 1.2) % B + B) % B, z = cp.z - B / 2 + r[1] * B, y = cp.y - Hh / 2 + ((r[2] * Hh - t * 0.8) % Hh + Hh) % Hh; v4.set(x, Math.max(0.05, y), z);
      m4.compose(v4, q4.setFromEuler(e4.set(t * 3 + r[3] * 6, t * 2 + r[4] * 6, r[0] * 6)), s4.set(1.4, 1.4, 1.4)); petals.setMatrixAt(i, m4); } petals.instanceMatrix.needsUpdate = true; }
};

// ---------- cards ----------
const CW = LO ? 480 : 1200, CH = LO ? 800 : 2000, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.5));
class Card { constructor() { this.c = document.createElement('canvas'); this.c.width = CW; this.c.height = CH; this.g = this.c.getContext('2d');
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: false });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false })); this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false; }
  draw(key, fn) { if (key === this.key) return; this.key = key; const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0); fn(g); this.t.needsUpdate = true; } }
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());
function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => { const c = getCard(i); c.draw(a.key, a.draw); c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0, 'YXZ');
    c.mat.opacity = a.alpha ?? 1; c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? a.y) + 0.015, a.z); c.blob.scale.set(0.9 * s, 0.5 * s, 1); } });
}

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const rtA = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }), rtB = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const VS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 2.5 * Q }, sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: VS,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){ vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.; vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01; if (card && ds > 0.) continue; if (card) ds = 1e4; vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d)); if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); }
    return e * (1. - smoothstep(140., 520., d)*.8); }
  void main(){ vec3 c = texture2D(col, vUv).rgb; vec4 nn = texture2D(nd, vUv); bool isCard = dot(nn.rgb,nn.rgb) < .01 && nn.a > 0.;
    float e = edgeAt(vUv, px); c = mix(c, vec3(.012,.01,.014), e);
    if (!isCard) { float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat); c = c*gain + lift; }
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2; c = mix(c, vec3(1.), flash); gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: VS,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){ float c0 = coc(vUv); if (cinf < .5 || c0 < .6) { gl_FragColor = vec4(texture2D(src, vUv).rgb, 1.); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996; vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5); acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = vec4(acc/max(wsum,1e-3), 1.); }` }));
const mixU = { a: { value: rtA.texture }, b: { value: rtB.texture }, t: { value: 0 } };
const mixScene = fs(new THREE.ShaderMaterial({ uniforms: mixU, vertexShader: VS, fragmentShader: `uniform sampler2D a, b; uniform float t; varying vec2 vUv; void main(){ gl_FragColor = linearToOutputTexel(vec4(mix(texture2D(a,vUv).rgb, texture2D(b,vUv).rgb, t), 1.)); }` }));

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi; sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000'); inkU.vig.value = L.vig ?? 0.2;
  roomLight.intensity = L.room ?? 0; trainLight.intensity = L.trainLight ?? 0.6;
}
function placeSun(L, focus) { const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)); skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus); const ext = L.shadowExt || 24, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 220; sc.updateProjectionMatrix(); }
const setVis = (o, v) => { if (o) o.visible = !!v; };
function worldState(Wd, f) {
  const season = Wd.season || 'winter'; for (const s in SEASONAL) for (const o of SEASONAL[s]) o.visible = false; for (const o of SEASONAL[season]) o.visible = true;
  setGround(season, Wd.weather === 'rain');
  // train
  const tr = Wd.train; train.visible = !!tr; if (tr) { train.position.set(tr.x, 0, 0); const sp = tr.x * 1.5; for (const w of train.userData.wheels) w.rotation.y = sp; for (const [i, d] of train.userData.doors.entries()) d.position.x = (i ? 6.0 : -6.4) + (i ? 1 : -1) * 0.95 * (tr.door || 0);
    for (const h of train.userData.head) h.material = tr.lights === false ? M.glowOff : M.headlight; train.userData.reserved.visible = !!tr.reserved; train.userData.books.forEach((b, i) => b.visible = i < (tr.books || 0));
    M.frost.opacity = tr.frost || 0; trainLight.position.set(tr.x - 2, 3.1, 0); }
  // stations
  A.lamps.forEach((l) => l.material = Wd.lampsA === false ? M.glowOff : M.glow);
  lineStations.forEach((s, i) => { const on = Wd.lineLamps ? Wd.lineLamps[i] : true; s.lamps.forEach((l) => l.material = on ? M.glow : M.glowOff); s.closedSign.visible = Wd.lineClosed ? !!Wd.lineClosed[i] : false; });
  A.closedSign.visible = !!Wd.closedA; A.hutBoards.forEach((b, i) => b.visible = (Wd.boardsA || 0) > i);
  const nb = A.nameBoard; nb.rotation.set(0, 0, 0); nb.position.y = 0.95; if (Wd.signFall) { const k = Math.min(1, Wd.signFall); nb.rotation.x = -k * k * 1.45; }
  if (A.clock) { const mins = Wd.clock ?? 424; A.clock.mh.rotation.z = -mins / 60 * Math.PI * 2; A.clock.hh.rotation.z = -mins / 720 * Math.PI * 2; }
  cake.visible = !!Wd.cake; if (Wd.cake) cake.userData.flames.forEach((fl, i) => { fl.visible = Wd.cake.lit; fl.scale.set(1, 1 + 0.25 * Math.sin(f * 0.9 + i), 1); });
  // fox
  fox.visible = !!Wd.fox; if (Wd.fox) { fox.position.set(...Wd.fox.p); fox.rotation.y = Wd.fox.ry || 0; fox.userData.legs.forEach((l, i) => l.rotation.z = Math.sin(f * 0.6 + (i % 2) * Math.PI) * 0.5 * (Wd.fox.walk ?? 1)); }
  crows.forEach((c, i) => { const cw = Wd.crows && Wd.crows[i]; c.visible = !!cw; if (cw) { c.position.set(...cw.p); c.rotation.y = cw.ry || 0; c.userData.w.forEach((w, k) => { w.rotation.x = (k ? -1 : 1) * (cw.fly ? Math.sin(f * 1.4 + i) * 0.9 : 0.05); }); } });
  // HQ
  hq.arrow.rotation.z = -(Wd.arrow ?? 0.25); hq.arrow.position.y = 2.6 - Math.max(0, (Wd.arrowDrop ?? 0)) * 1.3;
  hq.crack.visible = !!Wd.crack; hq.counter.userData.set(Wd.counter ?? [{ t: 'RIDERS TODAY', size: 46, y: 0.28 }, { t: '1', size: 90, y: 0.68 }]);
  hq.calPage.userData.set([{ t: Wd.calMonth ?? 'APR', size: 60, y: 0.2, col: '#c0303a' }, { t: String(Wd.calDay ?? 1), size: 140, y: 0.62 }]); hq.flip.rotation.x = -(Wd.calFlip ?? 0) * Math.PI;
  hq.flip.visible = (Wd.calFlip ?? 0) > 0.02 && (Wd.calFlip ?? 0) < 0.98; hq.stampMark.visible = !!Wd.stamped; hq.note.visible = !!Wd.note;
  hq.mapLights.forEach((l, i) => l.scale.setScalar(i === 3 ? 1 + 0.25 * Math.sin(f * 0.4) : 1)); hq.wallHands[0].parent.rotation.z = 0;
  // ending scale, mic, balloon, thermometer, counter
  scale.visible = !!Wd.scale; if (Wd.scale) { const tl = Wd.scale.tilt || 0; scale.userData.beam.rotation.z = tl; scale.userData.pans.forEach(({ hang }) => hang.rotation.z = -tl); }
  mic.visible = !!Wd.mic; balloon.visible = !!Wd.balloon; if (Wd.balloon) { balloon.rotation.z = Math.sin(f * 0.07) * 0.12; balloon.scale.y = Wd.balloon.sag ?? 1; }
  thermo.visible = !!Wd.thermo; if (Wd.thermo) thermo.userData.red.scale.y = Wd.thermo.k ?? 1;
  dayCounter.visible = !!Wd.dayCounter; scene.children.forEach((o) => { if (o.userData.dc) o.visible = !!Wd.dayCounter; }); if (Wd.dayCounter) dayCounter.userData.set(Wd.dayCounter);
  // smoke from village chimneys is fx (story adds), wires sway nothing
}
function fxState(list) {
  for (const k in pools) for (const m of pools[k]) m.visible = false; const used = {};
  for (const e of list) { const arr = pools[e.k]; if (!arr) continue; const i = used[e.k] = (used[e.k] ?? -1) + 1; if (i >= arr.length) continue; const m = arr[i];
    m.visible = true; m.position.set(...e.p); m.rotation.set(...(e.r || [0, 0, 0])); const s = e.s ?? 1; if (Array.isArray(s)) m.scale.set(...s); else m.scale.setScalar(s); }
}
const swapForNd = (on) => { scene.traverse((o) => { if (!o.isMesh) return; if (on) { o.userData.mat0 = o.material; if (o.userData.ndSkip || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; } o.material = o.userData.nd || ndMat; }
  else { o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; } } }); };

function renderShot(f, Sh, target) {
  const L = S.lightFor(f, Sh), C = S.camAt(f, Sh), Wd = S.worldAt(f, Sh);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0)); camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  worldState(Wd, f); placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look))); if (L.room) roomLight.position.set(HQ.x + 0.5, 3.6, 0.5);
  weatherState(Wd, f, camera);
  drawActors(S.actorsAt(f, T, Sh), camera); fxState(S.fxAt(f, Sh, smokeSpots));
  sky.position.copy(camera.position); for (const c of clouds) c.quaternion.copy(camera.quaternion);
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; renderer.shadowMap.autoUpdate = false; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  inkU.flash.value = C.flash || 0; renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  const D = S.dofAt(f, Sh, C); dofU.focus.value = D.focus; dofU.cinf.value = D.cinf * Q; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(target); renderer.render(dofScene, fsCam);
}
window.renderFrame = (f) => {
  const layers = S.layersAt(f); // [{S, w}] one or two (moving dissolve)
  renderShot(f, layers[0].S, rtA);
  if (layers.length > 1) { renderShot(f, layers[1].S, rtB); mixU.t.value = layers[1].w; } else mixU.t.value = 0;
  renderer.setRenderTarget(null); renderer.render(mixScene, fsCam); return true;
};
window.TOTAL = S.TOTAL; window.SHOTS = S.SHOTS.map((s) => [s.id, s.a, s.b]);
document.fonts.load('bold 40px "Lilita One"').finally(() => { window.ready = true; });
