import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { buildWorld, H, roadX, fitText } from './world.js';
import * as ST from './story.js';

const QS = new URLSearchParams(location.search);
const SCALE = +(QS.get('s') || 1);
const W = Math.round(1080 * SCALE), Hh = Math.round(1920 * SCALE);
const canvas = document.getElementById('c'); canvas.width = W; canvas.height = Hh;
await document.fonts.load('80px "Lilita One"');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, Hh, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.06, 2200);
const rx = (a) => a * Math.PI / 180;
const grad = (() => { const d = new Uint8Array([96, 96, 96, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (o) => new THREE.MeshToonMaterial({ gradientMap: grad, ...o });

// ---------- ink / normal-depth contract ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`, side: THREE.DoubleSide });
const cardNd = (map) => new THREE.ShaderMaterial({ uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`, side: THREE.DoubleSide });
const glowNd = new THREE.ShaderMaterial({ vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(0.,0.,0.,vD); }`, side: THREE.DoubleSide });
const waterNd = new THREE.ShaderMaterial({ vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }` });
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1800, 32, 16), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .5)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.7, s) + .45*pow(max(s,0.), 18.)*step(.0001,sunSize));
      gl_FragColor = vec4(c,1.); }` }));
sky.userData.sky = true; scene.add(sky);
// stars (night)
const starMat = new THREE.ShaderMaterial({ uniforms: { k: { value: 0 }, t: { value: 0 } }, transparent: true, depthWrite: false,
  vertexShader: `attribute float ph; uniform float t; varying float vA; void main(){ vA = .55+.45*sin(t*2.3+ph*6.28); vec4 mv = modelViewMatrix*vec4(position,1.); gl_PointSize = 2.0 + 2.5*fract(ph*7.13); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform float k; varying float vA; void main(){ vec2 q = gl_PointCoord-.5; if(dot(q,q)>.25) discard; gl_FragColor = vec4(1.,1.,.92, k*vA); }` });
{ const n = 700, p = new Float32Array(n * 3), ph = new Float32Array(n); const r = P.rng(3);
  for (let i = 0; i < n; i++) { const a = r() * 6.283, e = 0.08 + Math.acos(1 - r()) * 0.9; p.set([Math.cos(a) * Math.cos(e) * 1500, Math.sin(e) * 1500, Math.sin(a) * Math.cos(e) * 1500], i * 3); ph[i] = r(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
  const s = new THREE.Points(g, starMat); s.userData.ndSkip = true; s.frustumCulled = false; scene.add(s); var stars = s; }

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 60, 900);

// ---------- world ----------
const WD = buildWorld(scene, { grad }); window.WD = WD;
const M = WD.M;
// water in the kund
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f7f8f') }, shal: { value: new THREE.Color('#6ab8bf') }, glint: { value: new THREE.Color('#effaff') } };
const waterMat = new THREE.ShaderMaterial({ uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...waterU }, fog: true,
  vertexShader: `#include <fog_pars_vertex>
    varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader: `#include <fog_pars_fragment>
    uniform float t; uniform vec3 deep, shal, glint; varying vec3 vW;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
    void main(){ vec2 p = vW.xz*.9 + vec2(t*.3, -t*.2); float n = noise(p)*.6 + noise(p*2.3+7.)*.4;
      vec3 c = mix(deep, shal, .3+.5*n); float s = smoothstep(.74,.8, noise(vW.xz*vec2(1.6,.6) + vec2(t*.5, 0.))); c = mix(c, glint, s*.7);
      gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }` });
{ const w = add(new THREE.PlaneGeometry(6.4, 6.4), waterMat, WD.kund.x, WD.kund.y - 0.6, WD.kund.z, scene, false); w.rotation.x = -Math.PI / 2; w.userData.nd = waterNd; }

// clouds: painted billboards far away
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 16; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 900 + r() * 300; m.userData.a = a; m.userData.d = d; m.userData.h = 160 + r() * 220; m.scale.setScalar(220 + r() * 180);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- live props ----------
// temple flags
const flags = [];
for (const t of [WD.temple1, WD.temple2]) { const g = new THREE.Group(); g.position.copy(t.top); scene.add(g); add(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 5), M.wood, 0, 0.8, 0, g);
  const fm = M.saffron.clone(); fm.side = THREE.DoubleSide; const fl = add(new THREE.PlaneGeometry(1.4, 0.8, 8, 3), fm, 0.72, 1.6, 0, g); fl.userData.base = fl.geometry.attributes.position.array.slice(); flags.push(fl); }
flags.push(WD.flagTomb);
// birds
const birdGeo = { body: new THREE.SphereGeometry(0.16, 8, 6), wing: new THREE.BoxGeometry(0.42, 0.02, 0.18) };
const mkBird = (mat) => { const g = new THREE.Group(); add(birdGeo.body, mat, 0, 0, 0, g, false).scale.set(1, 0.8, 1.8); add(new THREE.ConeGeometry(0.05, 0.14, 5), M.marigold, 0, 0, 0.32, g, false).rotation.x = Math.PI / 2;
  const L = new THREE.Group(), R = new THREE.Group(); g.add(L); g.add(R); add(birdGeo.wing, mat, -0.22, 0, 0, L, false); add(birdGeo.wing, mat, 0.22, 0, 0, R, false); g.userData.L = L; g.userData.R = R; scene.add(g); return g; };
const birdMats = [toon({ color: '#5a6170' }), toon({ color: '#f4f1e8' }), toon({ color: '#3a3a44' })], batMat = toon({ color: '#1e1824' });
const FLOCKS = [{ c: [-20, 22, -40], r: 14, n: 7, h: 4, sp: 0.35 }, { c: [0, 42, -118], r: 22, n: 6, h: 6, sp: 0.28 }, { c: [10, 18, 20], r: 18, n: 5, h: 3, sp: 0.4 }, { c: [30, 24, 160], r: 30, n: 6, h: 5, sp: 0.3 }, { c: [44, 30, -110], r: 12, n: 4, h: 3, sp: 0.45 }];
const birds = []; FLOCKS.forEach((fl, j) => { for (let i = 0; i < fl.n; i++) birds.push({ g: mkBird(birdMats[(i + j) % 3]), fl, ph: i / fl.n * 6.283 + j, off: (i % 3 - 1) * 1.6 }); });
// rickshaw (auto) — live vehicle
const rick = new THREE.Group(); scene.add(rick);
{ const yel = toon({ color: '#f2c12e' }), grn = toon({ color: '#2f8a5a' }), blk = toon({ color: '#262628' });
  add(box(1.3, 0.7, 2.4), grn, 0, 0.75, -0.1, rick); add(box(1.32, 0.18, 2.42), yel, 0, 1.12, -0.1, rick);
  add(box(1.0, 0.75, 0.6), grn, 0, 0.8, 1.35, rick); add(box(0.05, 0.6, 0.5), toon({ color: '#cfe6f2', transparent: true, opacity: 0.6 }), 0, 1.55, 1.42, rick).rotation.y = Math.PI / 2;
  const can = add(new THREE.CylinderGeometry(0.72, 0.72, 2.6, 14, 1, false, 0, Math.PI), blk, 0, 1.8, -0.05, rick); can.rotation.z = Math.PI / 2; can.rotation.y = Math.PI / 2; can.scale.set(1, 1, 0.6);
  for (const s of [-1, 1]) add(box(0.06, 0.85, 0.06), blk, s * 0.62, 1.55, 1.15, rick);
  add(box(0.06, 0.06, 0.7), toon({ color: '#9aa0a8' }), 0, 1.35, 1.35, rick).rotation.z = Math.PI / 2;
  add(new THREE.SphereGeometry(0.12, 10, 8), toon({ color: '#fff6c8' }), 0, 1.05, 1.68, rick);
  const wheels = []; for (const [x, z] of [[0, 1.45], [-0.62, -0.85], [0.62, -0.85]]) { const w = add(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 14), blk, x, 0.3, z, rick); w.rotation.z = Math.PI / 2; wheels.push(w); }
  rick.userData.wheels = wheels;
  add(box(1.1, 0.12, 0.6), toon({ color: '#c0392b' }), 0, 0.85, -0.55, rick); }
// phone (hero prop)
const phoneC = document.createElement('canvas'); phoneC.width = 256; phoneC.height = 512; const phoneT = new THREE.CanvasTexture(phoneC); phoneT.colorSpace = THREE.SRGBColorSpace;
const phone = new THREE.Group(); scene.add(phone); { const pm = toon({ color: '#22232b' });
  add(box(0.078, 0.158, 0.01), pm, 0, 0, 0, phone, false); const scr = add(new THREE.PlaneGeometry(0.07, 0.14), new THREE.MeshBasicMaterial({ map: phoneT }), 0, 0, 0.0052, phone, false); scr.userData.nd = glowNd; }
let phoneKey = '';
const drawPhone = (s) => { const key = JSON.stringify(s); if (key === phoneKey) return; phoneKey = key; const g = phoneC.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, s.dusk ? '#ff9a5a' : '#5ab0ff'); gr.addColorStop(1, s.dusk ? '#5a3a8a' : '#2a5fa8'); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, 256, 40);
  for (let i = 0; i < 4; i++) { g.fillStyle = i < s.bars ? '#ffffff' : 'rgba(255,255,255,.25)'; g.fillRect(14 + i * 14, 30 - (i + 1) * 6, 10, (i + 1) * 6); }
  if (s.bars <= 1) { g.fillStyle = '#ff5a5a'; g.font = '22px "Lilita One"'; g.textAlign = 'left'; g.fillText('No service', 80, 30); }
  g.fillStyle = '#fff'; g.fillRect(204, 12, 36, 18); g.fillStyle = s.dusk ? '#ff5a5a' : '#5ad06a'; g.fillRect(206, 14, s.dusk ? 8 : 28, 14);
  fitText(g, s.time || '3:12', 128, 150, 220, 96, 'Lilita One', '#ffffff'); fitText(g, s.dusk ? 'SUNSET 5:47 PM' : 'Tuesday', 128, 215, 220, 30, 'Lilita One', '#fff4d0');
  if (s.map) { g.fillStyle = '#e9efe0'; g.fillRect(20, 270, 216, 200); g.strokeStyle = '#f2c12e'; g.lineWidth = 10; g.beginPath(); g.moveTo(40, 450); g.bezierCurveTo(120, 420, 60, 330, 200, 290); g.stroke(); g.fillStyle = '#d23b3b'; g.beginPath(); g.arc(200, 290, 12, 0, 7); g.fill(); }
  phoneT.needsUpdate = true; };
// imagined / extra signs
const open95 = WD.sign(2.0, 1.2, (g, w, h) => { g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a8f4a'; g.lineWidth = 16; g.strokeRect(10, 10, w - 20, h - 20);
  fitText(g, 'OPEN', w / 2, 70, w - 60, 90, 'Lilita One', '#3a8f4a'); fitText(g, '9 AM - 5 PM', w / 2, 170, w - 60, 80, 'Lilita One', '#2e211d'); }, 0, 0, 0, 0, { post: 0, frame: M.gold });
const pm6 = WD.sign(1.2, 0.7, (g, w, h) => { g.fillStyle = '#f2c12e'; g.fillRect(0, 0, w, h); fitText(g, '6 PM', w / 2, h / 2, w - 30, 90, 'Lilita One', '#2e211d'); }, 0, 0, 0, 0, { post: 0, frame: M.iron });
const pm7 = WD.sign(1.2, 0.7, (g, w, h) => { g.fillStyle = '#7fd0f2'; g.fillRect(0, 0, w, h); fitText(g, '7 PM', w / 2, h / 2, w - 30, 90, 'Lilita One', '#2e211d'); }, 0, 0, 0, 0, { post: 0, frame: M.iron });
const tolet = WD.sign(1.3, 0.8, (g, w, h) => { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, w, h); fitText(g, 'TO LET', w / 2, 56, w - 30, 64, 'Lilita One', '#c0392b'); fitText(g, 'NO TAKERS SINCE 1783', w / 2, 122, w - 30, 26, 'Lilita One', '#2e211d'); const r = P.rng(4); for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(w - 10, 10); g.lineTo(w - 10 - r() * 80, 10 + r() * 80); g.stroke(); } }, 0, 0, 0, 0, { post: 0.8, frame: M.wood });
const stampC = document.createElement('canvas'); stampC.width = 512; stampC.height = 160; { const g = stampC.getContext('2d'); g.strokeStyle = '#d42a2a'; g.lineWidth = 14; g.strokeRect(10, 10, 492, 140); fitText(g, 'NOT AFTER DARK!', 256, 82, 460, 92, 'Lilita One', '#d42a2a'); }
const stamp = add(new THREE.PlaneGeometry(2.4, 0.75), new THREE.MeshBasicMaterial({ map: P.tex(stampC), transparent: true, depthWrite: false }), 0, 0, 0, scene, false); stamp.userData.ndSkip = true; stamp.renderOrder = 3;
// proposal-scroll pile + oil bottle 3D
const scrollPile = new THREE.Group(); scene.add(scrollPile);
{ const pr = P.rng(8); for (let i = 0; i < 26; i++) { const s = add(new THREE.CylinderGeometry(0.08, 0.08, 0.6, 8), toon({ color: ['#f2e2b8', '#efd9a0', '#f6ead0'][i % 3] }), (pr() - 0.5) * 1.0, 0.1 + Math.floor(i / 6) * 0.15, (pr() - 0.5) * 0.6, scrollPile); s.rotation.z = Math.PI / 2; s.rotation.y = pr() * 3; add(new THREE.TorusGeometry(0.085, 0.02, 4, 10), M.redCloth, 0, 0, 0, s, false).rotation.y = Math.PI / 2; } }
const bottle = new THREE.Group(); scene.add(bottle);
{ const gl = new THREE.MeshToonMaterial({ gradientMap: grad, color: '#e9f6ff', transparent: true, opacity: 0.55 }); add(new THREE.SphereGeometry(0.11, 14, 10), gl, 0, 0.1, 0, bottle).scale.set(1, 1.1, 1); add(new THREE.CylinderGeometry(0.035, 0.05, 0.1, 10), gl, 0, 0.23, 0, bottle);
  add(new THREE.SphereGeometry(0.095, 14, 10), toon({ color: '#f07ab0' }), 0, 0.085, 0, bottle).scale.set(1, 0.8, 1); add(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 8), M.wood, 0, 0.3, 0, bottle); }
// roofer's new roof (comes down)
const newRoof = new THREE.Group(); scene.add(newRoof); { const tin = toon({ color: '#9aa8b4' }); for (let i = 0; i < 6; i++) add(box(0.9, 0.05, 4.6), tin, -2.3 + i * 0.9, 0, 0, newRoof).rotation.z = 0.02 * (i % 2 ? 1 : -1); add(box(5.8, 0.15, 0.2), M.wood, 0, -0.1, 2.0, newRoof); add(box(5.8, 0.15, 0.2), M.wood, 0, -0.1, -2.0, newRoof); }
// scaffold (build era)
const scaffold = new THREE.Group(); scene.add(scaffold); { const bam = toon({ color: '#c9a24e' }); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.06, 0.06, 14, 5), bam, -14 + i * 5.6, 7, s * 11, scaffold); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.05, 0.05, 30, 5), bam, 0, 2 + k * 3.4, s * 11, scaffold).rotation.z = Math.PI / 2; }
scaffold.position.set(WD.PAL.x, WD.PAL.y, WD.PAL.z);
// shadow decal of the palace (long sunset shadow)
const shadowMat = new THREE.MeshBasicMaterial({ color: '#1a1030', transparent: true, opacity: 0.5, depthWrite: false });
const palShadow = new THREE.Mesh((() => { const s = new THREE.Shape(); s.moveTo(0, -10); s.lineTo(1, -8); s.lineTo(1, -3); s.lineTo(1, 3); s.lineTo(1, 8); s.lineTo(0, 10); return new THREE.ShapeGeometry(s); })(), shadowMat);
palShadow.rotation.x = -Math.PI / 2; palShadow.userData.ndSkip = true; palShadow.renderOrder = 1; scene.add(palShadow);
// chalk/rope line (hermit's boundary)
const boundary = add(box(0.16, 0.05, 14), toon({ color: '#d23b3b' }), 0, 0, 0, scene, false);

// ---------- FX pool (all real 3D) ----------
const heartShape = (() => { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.6, -0.1, -0.6, 0.45, -0.25, 0.45); s.bezierCurveTo(-0.08, 0.45, 0, 0.3, 0, 0.22); s.bezierCurveTo(0, 0.3, 0.08, 0.45, 0.25, 0.45); s.bezierCurveTo(0.6, 0.45, 0.6, -0.1, 0, -0.5); return s; })();
const starShape = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.42 : 1; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } return s; })();
const FXG = {
  puff: () => new THREE.IcosahedronGeometry(1, 1), smoke: () => new THREE.IcosahedronGeometry(1, 1), spark: () => new THREE.OctahedronGeometry(1, 0), dust: () => new THREE.DodecahedronGeometry(1, 0),
  star: () => new THREE.ExtrudeGeometry(starShape, { depth: 0.25, bevelEnabled: false }).translate(0, 0, -0.12), heart: () => new THREE.ExtrudeGeometry(heartShape, { depth: 0.3, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }).translate(0, 0, -0.15),
  ring: () => new THREE.TorusGeometry(1, 0.06, 6, 48), thinring: () => new THREE.TorusGeometry(1, 0.012, 4, 96), orb: () => new THREE.SphereGeometry(1, 16, 12), flame: () => new THREE.ConeGeometry(0.5, 1.5, 9).translate(0, 0.75, 0), leaf: () => new THREE.PlaneGeometry(1, 0.6),
  stream: () => new THREE.CylinderGeometry(1, 1, 1, 8).translate(0, -0.5, 0), x: () => { const g1 = new THREE.BoxGeometry(1, 0.16, 0.08); g1.rotateZ(0.785); const g2 = new THREE.BoxGeometry(1, 0.16, 0.08); g2.rotateZ(-0.785); return mergeG([g1, g2]); },
  arrow: () => mergeG([new THREE.CylinderGeometry(0.03, 0.03, 1.4, 5).rotateX(Math.PI / 2), new THREE.ConeGeometry(0.07, 0.22, 5).rotateX(Math.PI / 2).translate(0, 0, 0.8)]), coin: () => new THREE.CylinderGeometry(1, 1, 0.15, 16).rotateX(Math.PI / 2),
  shard: () => new THREE.TetrahedronGeometry(1, 0), bolt: () => new THREE.BoxGeometry(0.25, 1, 0.12), scroll: () => new THREE.CylinderGeometry(0.07, 0.07, 0.55, 8).rotateZ(Math.PI / 2),
};
function mergeG(gs) { const ps = [], ns = []; for (const g0 of gs) { const g = g0.index ? g0.toNonIndexed() : g0; ps.push(...g.attributes.position.array); ns.push(...g.attributes.normal.array); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(ns, 3)); return g; }
const GLOW = new Set(['orb', 'flame', 'ring', 'thinring', 'bolt', 'stream']);
const fxGeoCache = {}, POOL = {};
const fxMesh = (type) => { const geo = fxGeoCache[type] || (fxGeoCache[type] = FXG[type]());
  const mat = GLOW.has(type) ? new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, fog: false, side: THREE.DoubleSide }) : toon({ color: '#ffffff', transparent: true, side: THREE.DoubleSide });
  const m = new THREE.Mesh(geo, mat); m.castShadow = !GLOW.has(type) && type !== 'leaf'; if (GLOW.has(type)) m.userData.nd = glowNd; m.renderOrder = GLOW.has(type) ? 4 : 2; scene.add(m); return m; };
function drawFx(list) {
  const used = {};
  for (const it of list) {
    if (it.type === 'bird' || it.type === 'bat') continue;
    const arr = POOL[it.type] || (POOL[it.type] = []); const n = used[it.type] = (used[it.type] || 0); used[it.type]++;
    const m = arr[n] || (arr[n] = fxMesh(it.type));
    m.visible = true; m.position.set(it.x, it.y, it.z); const s = it.s ?? 1; if (Array.isArray(s)) m.scale.set(...s); else m.scale.setScalar(s);
    m.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0); if (it.face) m.quaternion.copy(camera.quaternion);
    m.material.color.set(it.c || '#ffffff'); m.material.opacity = it.a ?? 1; m.material.transparent = (it.a ?? 1) < 0.999 || GLOW.has(it.type); m.material.depthWrite = (it.a ?? 1) > 0.6;
  }
  for (const k in POOL) for (let i = used[k] || 0; i < POOL[k].length; i++) POOL[k][i].visible = false;
}
// extra birds/bats from the story (bats burst at the end, pigeons with scrolls)
const xBirds = [];
function drawXBirds(list, f) { let n = 0; for (const it of list) { if (it.type !== 'bird' && it.type !== 'bat') continue; const b = xBirds[n] || (xBirds[n] = mkBird(birdMats[0])); n++;
  b.visible = true; b.position.set(it.x, it.y, it.z); b.rotation.set(0, it.ry || 0, 0); b.scale.setScalar(it.s || 1); const fl = Math.sin(f * (it.type === 'bat' ? 1.6 : 1.1) + n) * 0.9; b.userData.L.rotation.z = fl; b.userData.R.rotation.z = -fl;
  b.children[0].material = it.type === 'bat' ? batMat : birdMats[n % 3]; b.userData.L.children[0].material = b.userData.R.children[0].material = b.children[0].material; }
  for (let i = n; i < xBirds.length; i++) xBirds[i].visible = false; }

// ---------- cards ----------
const CW = Math.round(1200 * Math.min(1, SCALE * 1.6)), CH = Math.round(2000 * Math.min(1, SCALE * 1.6)), CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.55));
class Card {
  constructor() {
    this.c = document.createElement('canvas'); this.c.width = CW; this.c.height = CH; this.g = this.c.getContext('2d');
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: false });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) { if (key === this.key) return; this.key = key; const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0); fn(new T.Pen(g)); this.t.needsUpdate = true; }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());
function drawActors(list, cam, base) {
  for (let i = base; i < base + 48; i++) if (cards[i]) cards[i].mesh.visible = cards[i].blob.visible = false;
  list.forEach((a, j) => { const c = getCard(base + j); c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z); const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.opacity = a.alpha ?? 1; c.mesh.castShadow = a.shadow !== false; c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? a.y) + 0.03, a.z); c.blob.scale.set(0.9 * s, 0.55 * s, 1); }
  });
  for (let i = base + list.length; i < base + 48; i++) if (cards[i]) { cards[i].mesh.visible = false; cards[i].blob.visible = false; }
}

// ---------- render targets & post ----------
const mkRT = (o = {}) => new THREE.WebGLRenderTarget(W, Hh, { type: THREE.HalfFloatType, ...o });
const rtColor = mkRT({ samples: 4 }), rtNd = mkRT({ minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), rtInk = mkRT(), rtA = mkRT(), rtB = mkRT();
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, Hh) }, px: { value: 2.5 * SCALE }, sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) },
  gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.2 }, flash: { value: 0 }, dusk: { value: new THREE.Vector2(0, 0) }, night: { value: new THREE.Color('#4a5aa8') }, kInk: { value: 1 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res, dusk; uniform float px, sat, vig, flash, kInk; uniform vec3 lift, gain, night; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue; if (card) ds = 1e4;
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9);
    }
    return e * (1. - smoothstep(160., 620., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb; vec4 cn = texture2D(nd, vUv);
    bool isCard = dot(cn.rgb,cn.rgb) < .01 && cn.a > 0.;
    if (!isCard) {
      float e = edgeAt(vUv, px) * kInk; c = mix(c, vec3(.012,.01,.014), e);
      if (flash < -0.5) c = vec3(e);
      float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat); c = c*gain + lift;
      float dd = cn.a > 0. ? cn.a : 3000.; float dk = dusk.y * (1. - smoothstep(dusk.x - 25., dusk.x + 25., dd)); c = mix(c, c*night, dk);
    }
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c *= 1. + flash * 2.2;
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, Hh) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 3000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = vec4(texture2D(src, vUv).rgb, 1.); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<40;i++){ float fi = float(i); float r = sqrt((fi+.5)/40.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = vec4(acc/max(wsum,1e-3), 1.); }` }));
const finU = { a: { value: rtA.texture }, b: { value: rtB.texture }, k: { value: 0 }, blur: { value: new THREE.Vector2(0, 0) }, res: { value: new THREE.Vector2(W, Hh) } };
const finScene = fs(new THREE.ShaderMaterial({ uniforms: finU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D a, b; uniform float k; uniform vec2 blur, res; varying vec2 vUv;
  vec3 S(vec2 uv){ vec3 c = texture2D(a, uv).rgb; if (k > 0.001) c = mix(c, texture2D(b, uv).rgb, k); return c; }
  void main(){ vec3 c;
    if (dot(blur,blur) < 1.) c = S(vUv); else { c = vec3(0.); for (int i=0;i<12;i++){ float t = float(i)/11. - .5; c += S(vUv + blur*t/res); } c /= 12.; }
    gl_FragColor = linearToOutputTexel(vec4(c,1.)); }` }));
finScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi; sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000'); inkU.vig.value = L.vig ?? 0.2;
  starMat.uniforms.k.value = L.stars || 0;
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV); sun.position.copy(focus).addScaledVector(tmpV, 120); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 300; sc.updateProjectionMatrix();
}
const setVis = (tag, v) => { const g = WD.groups[tag]; if (g) g.visible = v; };
function worldState(S, f) {
  const era = S.era || 'present', built = era !== 'before';
  const cityK = era === 'build' ? (S.cityRise ?? 1) : built ? 1 : 0;
  for (const k of Object.keys(WD.groups)) {
    if (k.startsWith('roof:')) continue;
    if (['houses', 'market', 'temple', 'stairs', 'gate', 'gate2', 'walls', 'rubble', 'pastdeco', 'goods', 'clutter'].includes(k)) {
      const g = WD.groups[k]; let vis = built;
      if (k === 'rubble') vis = era === 'present'; if (k === 'pastdeco' || k === 'goods') vis = S.goods ?? (era === 'past'); if (k === 'gate' || k === 'walls') vis = built && (era !== 'build' || cityK > 0.98);
      g.visible = vis && cityK > 0.001; g.scale.y = 1; g.position.y = 0;
      if (k === 'clutter') vis = true; if (era === 'build' && (k === 'houses' || k === 'market' || k === 'temple' || k === 'stairs' || k === 'gate2')) { g.scale.y = Math.max(0.001, cityK); }
    }
  }
  // palace + extra floors
  const palK = era === 'before' ? (S.palaceRise ?? 0) : era === 'build' ? (S.palaceRise ?? 1) : 1; setVis('palace', palK > 0.001); if (WD.groups.palace) WD.groups.palace.scale.y = Math.max(0.001, palK), WD.groups.palace.position.y = WD.PAL.y * (1 - Math.max(0.001, palK));
  for (let i = 3; i < 7; i++) { const g = WD.groups['palx' + i]; if (!g) continue; const k = clampN((S.palx ?? 0) - (i - 3)); g.visible = k > 0.001; const sc = k < 1 ? backOut(k) : 1; g.scale.set(1, Math.max(0.001, sc), 1); g.position.y = WD.palaceFloors[i].y * (1 - Math.max(0.001, sc)); }
  scaffold.visible = !!S.scaffold;
  // roofs: on in the past/build eras, falling per cell when S.roofFall in (0,1]
  for (const g of WD.roofGroups) { const on = S.roofs ?? (era === 'past' || era === 'build'); g.visible = on && cityK > 0.6; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0);
    g.children.forEach((m) => { m.position.copy(g.userData.pivot ?? m.position); });
    if (S.roofFall > 0) { const t = clampN(S.roofFall * 1.6 - g.userData.ord * 0.6); const e = t * t; g.position.y = -e * 4.5; g.rotation.x = e * 0.25 * (g.userData.ord > 0.5 ? 1 : -1); g.visible = on && t < 1; }
    if (era === 'build') g.scale.y = 1; }
  WD.hut.visible = S.hut === 'hut'; WD.tomb.visible = S.hut !== 'hut';
  WD.magHut.visible = WD.cauldron.visible = WD.magSign.visible = !!S.magician;
  WD.hermitSign.visible = S.hut === 'hut' && !!S.hermitSign; WD.incense.visible = S.hut === 'hut';
  WD.popSign.visible = era === 'present'; WD.asi.visible = era === 'present'; WD.ticket.visible = era === 'present'; WD.chai.visible = era === 'present';
  // gate doors
  const dk = S.doors ?? 0; WD.doorL.rotation.y = -(1 - dk) * 1.75; WD.doorR.rotation.y = (1 - dk) * 1.75; WD.doorL.visible = WD.doorR.visible = built;
  WD.lock.visible = dk > 0.97 && (S.lock ?? 0) > 0; WD.lockShackle.position.y = 0.18 + 0.08 * (1 - (S.lock ?? 0));
  // boulder
  WD.boulder.visible = !!S.boulder; if (S.boulder) { const b = S.boulder; WD.boulder.position.set(b.x, b.y, b.z); WD.boulder.rotation.set(b.rx || 0, 0, b.rz || 0); WD.boulder.scale.setScalar(b.s || 1); }
  // phone
  phone.visible = !!S.phone; if (S.phone) { const p = S.phone; phone.position.set(p.x, p.y, p.z); phone.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0); phone.scale.setScalar(p.s || 1); drawPhone(p.screen || {}); }
  // rickshaw
  rick.visible = !!S.rick; if (S.rick) { const r = S.rick; rick.position.set(r.x, r.y ?? H(r.x, r.z), r.z); rick.rotation.set(r.rx || 0, r.ry || 0, r.rz || 0); rick.userData.wheels.forEach((w) => { w.rotation.x = (r.wheel || 0); }); }
  // signs & props
  const place = (o, s) => { o.visible = !!s; if (s) { o.position.set(s.x, s.y, s.z); o.rotation.set(s.rx || 0, s.ry || 0, s.rz || 0); o.scale.setScalar(Math.max(0.001, s.s ?? 1)); } };
  place(open95, S.open95); place(pm6, S.pm6); place(pm7, S.pm7); place(tolet, S.tolet); place(scrollPile, S.scrolls); place(bottle, S.bottle); place(newRoof, S.newRoof);
  place(stamp, S.stamp); if (S.stamp) stamp.material.opacity = S.stamp.a ?? 1;
  // shadow decal
  palShadow.visible = !!S.shadow; if (S.shadow) { const s = S.shadow; palShadow.position.set(s.x, s.y, s.z); palShadow.scale.set(s.len, s.w || 1, 1); palShadow.rotation.set(-Math.PI / 2, 0, s.rz || 0); shadowMat.opacity = s.a ?? 0.5; }
  boundary.visible = !!S.boundary; if (S.boundary) { boundary.position.set(S.boundary.x, S.boundary.y, S.boundary.z); boundary.rotation.y = S.boundary.ry || 0; boundary.scale.z = S.boundary.s ?? 1; }
  // living environment
  const t = f / 30;
  flags.forEach((fl, j) => { const pa = fl.geometry.attributes.position, b = fl.userData.base; for (let i = 0; i < pa.count; i++) { const x = b[i * 3], y = b[i * 3 + 1]; pa.setZ(i, Math.sin(t * 7 + x * 4 + j + y) * 0.12 * (x + 0.7)); } pa.needsUpdate = true; });
  birds.forEach((b) => { const fl = b.fl, a = b.ph + t * fl.sp, r = fl.r + b.off; b.g.visible = S.birds !== false; b.g.position.set(fl.c[0] + Math.cos(a) * r, fl.c[1] + Math.sin(a * 2 + b.ph) * fl.h * 0.3 + b.off * 0.5, fl.c[2] + Math.sin(a) * r);
    b.g.rotation.set(0, -a, Math.sin(a * 2) * 0.2); const w = Math.sin(t * 14 + b.ph * 3) * 0.8; b.g.userData.L.rotation.z = w; b.g.userData.R.rotation.z = -w; });
  waterU.t.value = t; starMat.uniforms.t.value = t;
}
const clampN = (x) => Math.max(0, Math.min(1, x));
const backOut = (t, s = 1.6) => { t = clampN(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
const swapForNd = (on) => { scene.traverse((o) => { if (!o.isMesh && !o.isPoints) return;
  if (on) { o.userData.mat0 = o.material; if (o.userData.ndSkip || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; } o.material = o.userData.nd || ndMat; }
  else { o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; } } }); };

function renderState(f, out, cardBase) {
  const S = ST.shotAt(f), L = ST.lightFor(S, f), C = ST.camAt(f);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const WS = ST.worldAt(f); worldState(WS, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors(ST.actorsAt(f, T), camera, cardBase);
  const fx = ST.fxAt(f); drawFx(fx); drawXBirds(fx, f);
  sky.position.copy(camera.position);
  for (const c of clouds) { const a = c.userData.a + f * 0.00012; c.position.set(camera.position.x + Math.cos(a) * c.userData.d, c.userData.h, camera.position.z + Math.sin(a) * c.userData.d); c.quaternion.copy(camera.quaternion); }
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  const D = ST.dofAt(f, C); inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.dusk.value.set(L.duskWave ?? 0, L.duskK ?? 0); if (L.night) inkU.night.value.set(L.night);
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf * SCALE; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(out); renderer.render(dofScene, fsCam);
  return C;
}
window.renderFrame = (f) => {
  ST.setForce(null);
  const C = renderState(f, rtA, 0);
  const mix = ST.mixAt(f);
  if (mix && mix.k > 0.001) { ST.setForce(mix.shot); renderState(mix.f ?? f, rtB, 48); ST.setForce(null); }
  finU.k.value = mix ? mix.k : 0; finU.blur.value.set(...(C.blur || [0, 0])).multiplyScalar(SCALE);
  renderer.setRenderTarget(null); renderer.render(finScene, fsCam);
  return true;
};
window.TOTAL = ST.TOTAL; window.SHOTS = ST.SHOTS; window.ST = ST;
window.ready = true;
