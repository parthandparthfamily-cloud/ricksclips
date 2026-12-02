// SKIPLAG — world + renderer. Six inked 3D sets far apart in one scene; the story flies the camera between them.
import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import * as S from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.06, 1600);
const rx = (a) => a * Math.PI / 180;
try { const ff = new FontFace('Lilita', 'url(LilitaOne.ttf)'); await ff.load(); document.fonts.add(ff); } catch (e) { console.log('font fail ' + e); }

// ---------- materials & canvas painting ----------
const grad = (() => { const d = new Uint8Array([118, 118, 118, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const MC = {}; const col = (c) => MC[c] || (MC[c] = toon({ color: c }));
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff', extra = {}) => toon({ map: P.tex(c, rx_, ry_), color, ...extra });
const R = P.rng;
const speck = (g, w, h, r, n, cols, s = 3) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[(r() * cols.length) | 0]; g.beginPath(); g.ellipse(r() * w, r() * h, 1 + r() * s, 1 + r() * s * 0.7, r() * 3, 0, 7); g.fill(); } };
function tilesC(a = '#e9e4da', b = '#d9d2c4', line = '#b9b0a0', stripe = '#3d7fc4') {
  const [c, g] = cv(512, 512), r = R(3); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 128, j * 128, 128, 128); }
  speck(g, 512, 512, r, 900, ['rgba(120,110,95,.25)', 'rgba(255,255,255,.35)', 'rgba(80,90,120,.18)'], 2);
  g.strokeStyle = line; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); }
  g.fillStyle = stripe; g.fillRect(0, 250, 512, 12); g.fillStyle = 'rgba(255,255,255,.25)'; for (let k = 0; k < 6; k++) g.fillRect(r() * 512, r() * 512, 60, 6); return c;
}
function carpetC(base = '#3f4f8f', dot = '#e8b33a') { const [c, g] = cv(256, 256), r = R(5); g.fillStyle = base; g.fillRect(0, 0, 256, 256); speck(g, 256, 256, r, 1400, ['rgba(0,0,0,.15)', 'rgba(255,255,255,.08)'], 1.5);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = dot; g.beginPath(); g.arc(32 + i * 64, 32 + j * 64, 7, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; g.beginPath(); g.arc(32 + i * 64, 32 + j * 64, 14, 0, 7); g.stroke(); } return c; }
function panelC(base = '#e6dcc6', line = '#bfae8e', acc = '#c2603a') { const [c, g] = cv(512, 512), r = R(8); g.fillStyle = base; g.fillRect(0, 0, 512, 512); speck(g, 512, 512, r, 500, ['rgba(120,100,70,.12)', 'rgba(255,255,255,.2)'], 3);
  g.strokeStyle = line; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.stroke(); } g.beginPath(); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke();
  g.fillStyle = acc; g.fillRect(0, 440, 512, 22); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 462, 512, 50); return c; }
function woodC(h = 24, l = 34) { const [c, g] = cv(256, 512), r = R(11); g.fillStyle = `hsl(${h},48%,${l}%)`; g.fillRect(0, 0, 256, 512);
  for (let k = 0; k < 60; k++) { g.strokeStyle = `hsla(${h},45%,${l - 8 - r() * 10}%,.5)`; g.lineWidth = 1 + r() * 3; g.beginPath(); const x = r() * 256; g.moveTo(x, 0); g.bezierCurveTo(x + 10, 170, x - 10, 340, x + r() * 10 - 5, 512); g.stroke(); }
  g.fillStyle = `hsla(${h},40%,${l - 14}%,1)`; g.fillRect(0, 0, 256, 6); g.fillRect(0, 0, 6, 512); return c; }
function asphaltC() { const [c, g] = cv(512, 512), r = R(13); g.fillStyle = '#6f7378'; g.fillRect(0, 0, 512, 512); speck(g, 512, 512, r, 3000, ['#5d6166', '#80848a', '#676b70', '#8a8e93'], 2);
  g.fillStyle = '#f2c440'; g.fillRect(250, 0, 12, 512); g.fillStyle = 'rgba(40,40,40,.25)'; for (let k = 0; k < 8; k++) { g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 40, 10 + r() * 20, r() * 3, 0, 7); g.fill(); } return c; }
function concreteC() { const [c, g] = cv(256, 256), r = R(17); g.fillStyle = '#c9c4ba'; g.fillRect(0, 0, 256, 256); speck(g, 256, 256, r, 900, ['#b8b2a6', '#d8d3ca', '#aaa395'], 2); g.strokeStyle = '#9b9486'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); return c; }
function winGridC(base = '#5a6f8f', lit = '#ffe9a8', seed = 1) { const [c, g] = cv(128, 256), r = R(seed); g.fillStyle = base; g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 10; j++) { g.fillStyle = r() < 0.35 ? lit : `hsl(210,35%,${30 + r() * 25}%)`; g.fillRect(8 + i * 30, 8 + j * 25, 20, 15); } return c; }
function fuselageC(stripe = '#e8742c', stripe2 = '#2f9e8f', name = 'SKYLARK') { const [c, g] = cv(1024, 256);
  g.fillStyle = '#f5f6f8'; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#c9ccd3'; g.fillRect(0, 196, 1024, 60);
  g.fillStyle = stripe; g.fillRect(0, 150, 1024, 22); g.fillStyle = stripe2; g.fillRect(0, 172, 1024, 14);
  g.fillStyle = '#26303f'; for (let i = 0; i < 40; i++) { g.beginPath(); g.roundRect(60 + i * 22, 104, 11, 16, 4); g.fill(); }
  g.fillStyle = stripe2; g.font = '58px Lilita'; g.fillText(name, 340, 90); return c; }

// sign/label texture (Lilita, auto-fit)
const TEXCACHE = new Map();
function signCanvas(lines, o = {}) {
  const w = o.w || 512, h = o.h || 256, [c, g] = cv(w, h);
  g.fillStyle = o.bg || '#1f2a44'; if (o.round) { g.beginPath(); g.roundRect(0, 0, w, h, o.round); g.fill(); } else g.fillRect(0, 0, w, h);
  if (o.grain !== false) { const r = R(w + h); speck(g, w, h, r, 200, ['rgba(255,255,255,.06)', 'rgba(0,0,0,.08)'], 3); }
  if (o.border) { g.strokeStyle = o.border; g.lineWidth = o.bw || 14; g.strokeRect(o.bw / 2 || 7, o.bw / 2 || 7, w - (o.bw || 14), h - (o.bw || 14)); }
  const L = Array.isArray(lines) ? lines : [lines], n = L.length;
  L.forEach((t, i) => { const txt = typeof t === 'string' ? t : t.t, fg = (typeof t === 'object' && t.c) || o.fg || '#f6d34a';
    let fs = (typeof t === 'object' && t.s) || o.fs || Math.min(h / n * 0.78, 200); g.font = `${fs}px Lilita`;
    while (g.measureText(txt).width > w * 0.9 && fs > 8) { fs -= 2; g.font = `${fs}px Lilita`; }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const y = h * (i + 0.5) / n + (o.dy || 0);
    if (o.stroke) { g.lineWidth = fs * 0.12; g.strokeStyle = o.stroke; g.strokeText(txt, w / 2, y); } g.fillText(txt, w / 2, y); });
  return c;
}
const signMat = (lines, o = {}) => { const k = JSON.stringify([lines, o]); if (TEXCACHE.has(k)) return TEXCACHE.get(k); const t = P.tex(signCanvas(lines, o)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; const m = toon({ map: t }); TEXCACHE.set(k, m); return m; };
const lit = (c) => new THREE.MeshBasicMaterial({ color: c });            // self-lit (screens, lamps)
const litTex = (lines, o) => { const t = P.tex(signCanvas(lines, o)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return new THREE.MeshBasicMaterial({ map: t }); };

// ---------- ink / normal-depth ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`, side: THREE.DoubleSide });
const cardNd = (map) => new THREE.ShaderMaterial({ uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`, side: THREE.DoubleSide });
const flatNd = new THREE.ShaderMaterial({ vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }` });

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const tbox = (w, h, d, t = 2) => { const g = box(w, h, d), uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); } return g; };
const cyl = (r1, r2, h, n = 16) => new THREE.CylinderGeometry(r1, r2, h, n);
const sph = (r, a = 16, b = 12) => new THREE.SphereGeometry(r, a, b);
const grp = (x = 0, y = 0, z = 0, parent = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
const plane = (w, h, mat, x, y, z, parent, ry = 0, rx_ = 0) => { const m = add(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.set(rx_, ry, 0); return m; };
const sign = (lines, o, w, h, d, x, y, z, parent, ry = 0) => { const g = grp(x, y, z, parent); g.rotation.y = ry; add(box(w, h, d), col(o.frame || '#2a2630'), 0, 0, 0, g); plane(w * 0.94, h * 0.9, (o.lit ? litTex : signMat)(lines, o), 0, 0, d / 2 + 0.006, g); return g; };
const ANIM = [];   // per-frame environment animations: fn(f, W)
const ZONES = {};
const zone = (name, x, y, z) => (ZONES[name] = grp(x, y, z));

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1400, 32, 16), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .5)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .3*pow(max(s,0.), 20.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }` }));
sky.userData.sky = true; sky.renderOrder = -2; scene.add(sky);
// painted clouds far away (billboards follow the camera)
const clouds = [];
{ const r = R(90); for (let i = 0; i < 16; i++) { const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
  pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
  const a = r() * Math.PI * 2; m.userData.a = a; m.userData.d = 900 + r() * 250; m.userData.h = 90 + r() * 200; m.scale.setScalar(200 + r() * 160); m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m); } }

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);
const lamps = []; // a few warm point lights per interior (no shadows)
const lamp = (x, y, z, c, i, d, parent) => { const l = new THREE.PointLight(c, i, d, 1.6); l.position.set(x, y, z); (parent || scene).add(l); lamps.push(l); return l; };

// ---------- shared models ----------
const PLANES = [];
function airliner(stripe = '#e8742c', stripe2 = '#2f9e8f', tail = '#2f9e8f', name = 'SKYLARK') {
  const g = new THREE.Group(); const fm = toon({ map: P.tex(fuselageC(stripe, stripe2, name)) }); fm.map.wrapS = fm.map.wrapT = THREE.ClampToEdgeWrapping;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 28, 24, 1, true), fm); body.rotation.z = Math.PI / 2; body.rotation.x = -Math.PI / 2; g.add(body);
  const white = col('#f5f6f8'), grey = col('#b9bec8'), dark = col('#2b3240'), tl = col(tail);
  const nose = add(sph(2, 24, 16), white, 14, 0, 0, g); nose.scale.set(2.2, 1, 1);
  const tcone = add(new THREE.ConeGeometry(2, 7, 24), white, -17.5, 0.5, 0, g); tcone.rotation.z = Math.PI / 2; tcone.scale.set(1, 1, 1);
  for (const s of [-1, 1]) { const cw = add(box(1.1, 0.5, 0.06), dark, 17.2, 0.55, s * 0.7, g, { cast: false }); cw.rotation.y = s * 0.5; }
  const wingShape = new THREE.Shape(); wingShape.moveTo(0, 0); wingShape.lineTo(5.5, 0); wingShape.lineTo(-1.5, 15); wingShape.lineTo(-3.5, 15); wingShape.closePath();
  for (const s of [-1, 1]) { const w = add(new THREE.ExtrudeGeometry(wingShape, { depth: 0.35, bevelEnabled: false }), grey, 2, -1.1, 0, g); w.rotation.x = s * Math.PI / 2; w.position.z = s * 1.6; if (s < 0) w.position.y = -0.75;
    const e = add(cyl(0.9, 0.8, 3.4, 16), grey, 3.2, -2.0, s * 6, g); e.rotation.z = Math.PI / 2; add(cyl(0.7, 0.7, 0.1, 16), dark, 4.95, -2.0, s * 6, g).rotation.z = Math.PI / 2;
    add(box(1.2, 0.7, 0.2), grey, 3.2, -1.4, s * 6, g);
    const hs = new THREE.Shape(); hs.moveTo(0, 0); hs.lineTo(2.6, 0); hs.lineTo(-0.6, 5.5); hs.lineTo(-1.8, 5.5); hs.closePath();
    const st = add(new THREE.ExtrudeGeometry(hs, { depth: 0.2, bevelEnabled: false }), grey, -17.5, 0.8, 0, g); st.rotation.x = s * Math.PI / 2; }
  const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.lineTo(5, 0); fs.lineTo(1.2, 6.5); fs.lineTo(-1.2, 6.5); fs.closePath();
  add(new THREE.ExtrudeGeometry(fs, { depth: 0.35, bevelEnabled: false }), tl, -20.5, 1.2, -0.17, g);
  add(box(0.6, 0.6, 0.42), col(stripe), -17.6, 6.6, 0, g);
  // landing gear
  for (const [x, z] of [[11, 0], [1, 1.8], [1, -1.8]]) { add(cyl(0.12, 0.12, 1.6, 8), grey, x, -2.6, z, g); const wh = add(cyl(0.55, 0.55, 0.45, 16), dark, x, -3.3, z, g); wh.rotation.x = Math.PI / 2; }
  g.userData.gear = g.children.slice(-6);
  return g;
}
function bird(parent) { const g = new THREE.Group(); const m = col('#3a3340'); for (const s of [-1, 1]) { const w = add(box(0.5, 0.04, 0.16), m, 0, 0, s * 0.22, g, { cast: false }); w.rotation.x = s * 0.5; w.userData.s = s; } add(sph(0.09, 8, 6), m, 0, 0, 0, g); parent.add(g); return g; }
function potPlant(x, z, parent, s = 1) { const g = grp(x, 0, z, parent); add(cyl(0.32 * s, 0.25 * s, 0.6 * s, 14), col('#c2603a'), 0, 0.3 * s, 0, g); add(cyl(0.34 * s, 0.34 * s, 0.06 * s, 14), col('#a8502f'), 0, 0.6 * s, 0, g);
  const r = R(x * 13 + z * 7 | 0); for (let i = 0; i < 6; i++) { const a = i * 1.05, l = add(sph(0.28 * s, 10, 8), col(i % 2 ? '#4f8f3a' : '#6caf44'), Math.cos(a) * 0.22 * s, 0.85 * s + r() * 0.5 * s, Math.sin(a) * 0.22 * s, g); l.scale.set(0.7, 1.5, 0.7); l.rotation.z = Math.cos(a) * 0.5; } return g; }
function suitcase(c = '#c8463a', parent = scene) { const g = new THREE.Group(); add(tbox(0.42, 0.62, 0.24, 0.5), col(c), 0, 0.36, 0, g); for (const dx of [-0.12, 0, 0.12]) add(box(0.03, 0.6, 0.25), col('#00000022' === c ? c : shadeHex(c, 0.8)), dx, 0.36, 0, g);
  add(box(0.18, 0.04, 0.05), col('#2b2630'), 0, 0.7, 0, g); for (const s of [-1, 1]) add(cyl(0.035, 0.035, 0.05, 8), col('#2b2630'), s * 0.15, 0.03, 0, g).rotation.x = Math.PI / 2;
  const tg = add(box(0.12, 0.08, 0.01), col('#f6e7b0'), 0.15, 0.6, 0.13, g); parent.add(g); return g; }
function shadeHex(hex, k) { const n = parseInt(hex.slice(1, 7), 16); const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * k)); return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''); }
function clock(x, y, z, parent, ry = 0, rad = 0.5) { const g = grp(x, y, z, parent); g.rotation.y = ry; const face = add(cyl(rad, rad, 0.08, 32), col('#fbf8f0'), 0, 0, 0, g); face.rotation.x = Math.PI / 2;
  const rim = add(new THREE.TorusGeometry(rad, 0.06, 8, 32), col('#c0392b'), 0, 0, 0.03, g);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(box(0.03, i % 3 ? 0.06 : 0.12, 0.02), col('#2b2630'), Math.sin(a) * rad * 0.82, Math.cos(a) * rad * 0.82, 0.05, g, { cast: false }).rotation.z = -a; }
  const mk = (len, w, c) => { const h = grp(0, 0, 0.07, g); add(box(w, len, 0.02), col(c), 0, len / 2 - 0.04, 0, h, { cast: false }); return h; };
  const hh = mk(rad * 0.5, 0.05, '#2b2630'), mh = mk(rad * 0.75, 0.035, '#2b2630'), sh = mk(rad * 0.8, 0.015, '#d23a3a');
  ANIM.push((f) => { const t = 9 * 3600 + 5 * 60 + f / 30 * 6; sh.rotation.z = -(t % 60) / 60 * Math.PI * 2; mh.rotation.z = -(t % 3600) / 3600 * Math.PI * 2; hh.rotation.z = -(t % 43200) / 43200 * Math.PI * 2; }); return g; }

// =====================================================================================
// ZONE 1: TERMINAL (origin 0,0,0). Interior x -24..24, z -14..10, y 0..9. Window wall at z=-14 to the tarmac, exit doors at x=24 to the curb.
// =====================================================================================
const TM = zone('term', 0, 0, 0);
const boardC = cv(1024, 640); const boardT = new THREE.CanvasTexture(boardC[0]); boardT.colorSpace = THREE.SRGBColorSpace;
const gateC = cv(512, 256); const gateT = new THREE.CanvasTexture(gateC[0]); gateT.colorSpace = THREE.SRGBColorSpace;
const kioskC = cv(256, 320); const kioskT = new THREE.CanvasTexture(kioskC[0]); kioskT.colorSpace = THREE.SRGBColorSpace;
const term = {};
{
  const g = TM, floorM = texM(tilesC(), 12, 6);
  add(box(48, 0.2, 24), floorM, 0, -0.1, -2, g, { cast: false });
  const wallM = texM(panelC(), 6, 1), ceilM = texM(panelC('#f1efe9', '#d4cfc4', '#f1efe9'), 12, 6);
  add(box(0.4, 9, 24), wallM, -24.2, 4.5, -2, g); // left wall
  add(box(48, 9, 0.4), wallM, 0, 4.5, 10.2, g); // front wall (behind camera mostly)
  add(box(48, 0.3, 24), ceilM, 0, 9.15, -2, g, { cast: false });
  // right wall with the exit doors (opening z -2.5..2.5)
  add(box(0.4, 9, 11.5), wallM, 24.2, 4.5, -8.25, g); add(box(0.4, 9, 7.5), wallM, 24.2, 4.5, 6.25, g); add(box(0.4, 3.6, 5), wallM, 24.2, 7.2, 0, g);
  term.doors = []; for (const s of [-1, 1]) { const d = grp(24.2, 0, s * 1.25, g); add(box(0.12, 5.4, 2.4), toon({ color: '#9fd3e6', transparent: true, opacity: 0.35 }), 0, 2.7, 0, d, { cast: false }); add(box(0.16, 5.4, 0.12), col('#5f6a78'), 0, 2.7, -s * 1.18, d); add(box(0.16, 0.12, 2.4), col('#5f6a78'), 0, 5.4, 0, d); add(box(0.16, 0.12, 2.4), col('#5f6a78'), 0, 0.06, 0, d); term.doors.push(d); }
  sign(['EXIT', { t: '→', s: 90 }], { bg: '#1f8a4c', fg: '#ffffff' }, 2.4, 0.9, 0.12, 23.9, 6.2, 0, g, -Math.PI / 2);
  // back window wall: mullions + transoms, open to the tarmac
  const frameM = col('#4d5868');
  for (let x = -24; x <= 24; x += 3) add(box(0.22, 9, 0.3), frameM, x, 4.5, -14, g);
  for (const y of [0.2, 3.2, 6.2, 8.9]) add(box(48, 0.2, 0.32), frameM, 0, y, -14, g);
  add(box(48, 0.6, 0.6), col('#d4cfc4'), 0, 0.3, -13.7, g); // sill
  // columns
  for (const x of [-16, -8, 8, 16]) { add(cyl(0.45, 0.45, 9, 20), col('#dcd6ca'), x, 4.5, -3, g); add(cyl(0.62, 0.62, 0.5, 20), col('#b9b0a0'), x, 0.25, -3, g); add(cyl(0.62, 0.55, 0.4, 20), col('#b9b0a0'), x, 8.8, -3, g); add(box(0.92, 1.2, 0.08), signMat(['GATE', 'B' + (10 + (x + 16) / 8)], { bg: '#1f2a44' }), x, 3.4, -2.52, g); }
  // ceiling lights + trusses
  for (let x = -20; x <= 20; x += 5) for (const z of [-10, -4, 3]) { add(box(2.4, 0.1, 0.6), lit('#fff8e0'), x, 9.0, z, g, { cast: false }); add(box(2.6, 0.06, 0.8), col('#9aa3b5'), x, 9.06, z, g, { cast: false }); }
  for (let x = -22; x <= 22; x += 4) add(box(0.18, 0.5, 24), col('#c9ccd3'), x, 8.7, -2, g, { cast: false });
  // hanging wayfinding signs (classic black/yellow)
  const hang = (lines, x, z, w = 4.6, ry = 0, o = {}) => { const s = sign(lines, { bg: '#20232b', fg: '#f6d34a', ...o }, w, 0.85, 0.16, x, 7.1, z, g, ry); add(cyl(0.02, 0.02, 1.6), col('#3a3f4a'), -w * 0.4, 1.2, 0, s); add(cyl(0.02, 0.02, 1.6), col('#3a3f4a'), w * 0.4, 1.2, 0, s); return s; };
  hang(['GATES B10-B20  →'], 10, 2); hang(['←  CHECK-IN · BAGS'], -10, 2); hang(['CONNECTING FLIGHTS  ✈  →'], 4, -8.5, 6);
  hang(['EXIT  →'], 19, -1, 2.6, 0, { bg: '#1f8a4c', fg: '#ffffff' });
  // DEPARTURES board (live canvas texture)
  const bd = grp(0, 5.4, -6.5, g); add(box(6.6, 3.9, 0.4), col('#2a2630'), 0, 0, 0, bd); term.board = add(new THREE.PlaneGeometry(6.3, 3.6), new THREE.MeshBasicMaterial({ map: boardT }), 0, 0, 0.21, bd, { cast: false });
  add(cyl(0.05, 0.05, 1.6), col('#3a3f4a'), -2.6, 2.7, 0, bd); add(cyl(0.05, 0.05, 1.6), col('#3a3f4a'), 2.6, 2.7, 0, bd);
  term.boardG = bd;
  // CHECK-IN: counters + backboard + conveyor into the wall
  const ci = grp(-11, 0, -9.5, g); term.checkin = ci;
  add(box(12, 3.2, 0.3), texM(panelC('#2f9e8f', '#26877a', '#e8742c'), 3, 1), 0, 3.6, -2.4, ci); add(box(5, 1, 0.12), signMat(['SKYLARK AIR'], { bg: '#f6f1e6', fg: '#2f9e8f', border: '#e8742c', bw: 10 }), 0, 4.4, -2.2, ci);
  for (const x of [-4, 0, 4]) { add(tbox(2.6, 1.1, 0.9, 1), texM(woodC(30, 60), 1, 1), x, 0.55, 0, ci); add(box(2.8, 0.08, 1.0), col('#f6f1e6'), x, 1.14, 0, ci); add(box(0.5, 0.35, 0.05), lit('#7cc4ff'), x + 0.7, 1.4, -0.2, ci); add(box(0.06, 0.4, 0.06), col('#2b2630'), x + 0.7, 1.2, -0.25, ci);
    add(box(1.0, 0.25, 0.8), col('#9aa3b5'), x - 1.75, 0.15, 0.2, ci); add(box(0.7, 0.4, 0.06), signMat(['DESK ' + (x / 4 + 2)], { bg: '#e8742c', fg: '#fff' }), x, 2.2, -0.35, ci); }
  // conveyor behind the desks, running left into a flap opening
  add(box(12, 0.5, 0.9), col('#5f6a78'), 0, 0.5, -1.3, ci); term.beltBags = [];
  for (let i = 0; i < 6; i++) { const s = suitcase(['#3d7fc4', '#e8b33a', '#6a8f3a', '#b8608a', '#c8463a', '#4d4a55'][i], ci); s.scale.setScalar(0.9); s.rotation.y = Math.PI / 2; term.beltBags.push(s); }
  add(box(1.6, 1.6, 0.4), col('#2b2630'), -6.1, 1.3, -1.6, ci); for (let i = 0; i < 6; i++) add(box(0.22, 1.2, 0.06), col('#1a1a20'), -6.05, 1.3, -1.6 + (i - 2.5) * 0.24, ci).rotation.y = Math.PI / 2;
  // queue stanchions with belts (foreground parallax)
  for (let i = 0; i < 6; i++) for (const z of [2.2, 3.6]) { add(cyl(0.05, 0.05, 1.0, 10), col('#b6bec7'), -14 + i * 1.6, 0.5, z - 9.5 + 0.6, g); add(cyl(0.18, 0.2, 0.05, 16), col('#5f6a78'), -14 + i * 1.6, 0.03, z - 8.9, g); if (i < 5) add(box(1.6, 0.08, 0.02), col('#d23a3a'), -13.2 + i * 1.6, 0.92, z - 8.9, g, { cast: false }); }
  // KIOSKS
  for (const [k, x] of [[0, -2.2], [1, -0.6]]) { const kg = grp(x, 0, -8.6, g); add(box(0.8, 1.6, 0.5), col('#e8742c'), 0, 0.8, 0, kg); const scr = add(new THREE.PlaneGeometry(0.62, 0.78), k ? lit('#8fd0f5') : new THREE.MeshBasicMaterial({ map: kioskT }), 0, 1.25, 0.26, kg, { cast: false }); scr.rotation.x = -0.25; add(box(0.3, 0.06, 0.1), col('#2b2630'), 0, 0.9, 0.27, kg); add(box(0.8, 0.3, 0.52), col('#f6f1e6'), 0, 1.75, 0, kg); }
  // GATE B12 area
  const gt = grp(13, 0, -8.5, g); term.gate = gt;
  add(tbox(3.2, 1.15, 1.0, 1), col('#1f3a6b'), 0, 0.58, 0, gt); add(box(3.4, 0.08, 1.1), col('#f6f1e6'), 0, 1.18, 0, gt);
  add(box(3.0, 1.2, 0.2), col('#2a2630'), 0, 3.4, -1.6, gt); add(new THREE.PlaneGeometry(2.8, 1.05), new THREE.MeshBasicMaterial({ map: gateT }), 0, 3.4, -1.49, gt);
  add(cyl(0.06, 0.06, 2.2), col('#3a3f4a'), -1.2, 1.7, -1.6, gt); add(cyl(0.06, 0.06, 2.2), col('#3a3f4a'), 1.2, 1.7, -1.6, gt);
  add(box(0.5, 0.35, 0.05), lit('#7cc4ff'), 0.8, 1.42, -0.2, gt); add(box(1.4, 0.5, 0.5), col('#9aa3b5'), -2.6, 0.25, 0.4, gt);
  add(box(0.8, 1.0, 0.06), signMat(['SIZE', 'CHECK'], { bg: '#f6d34a', fg: '#20232b' }), -2.6, 0.95, 0.66, gt);
  // jet bridge door
  add(box(2.2, 3.2, 0.3), col('#9aa3b5'), 3.4, 1.6, -4.9, gt); add(box(1.6, 2.6, 0.32), col('#5f6a78'), 3.4, 1.3, -4.88, gt); add(box(1.2, 0.4, 0.1), litTex(['B12'], { bg: '#20232b', fg: '#f6d34a' }), 3.4, 3.0, -4.72, gt);
  // seating rows
  const seat = (x, z, parent, ry, c = '#3d7fc4') => { const s = grp(x, 0, z, parent); s.rotation.y = ry; add(box(0.56, 0.1, 0.52), col(c), 0, 0.46, 0, s); add(box(0.56, 0.6, 0.1), col(c), 0, 0.8, -0.24, s); add(box(0.06, 0.2, 0.5), col('#5f6a78'), 0.3, 0.6, 0, s); add(box(0.06, 0.46, 0.06), col('#5f6a78'), 0, 0.23, 0, s); return s; };
  for (const z of [-3.6, -1.4, 0.8]) for (let i = 0; i < 7; i++) seat(8 + i * 0.62, z - 2, g, 0, i % 3 === 1 ? '#e8742c' : '#3d7fc4');
  for (let i = 0; i < 7; i++) seat(8 + i * 0.62, 4.0, g, Math.PI);
  potPlant(7, -6, g, 1.2); potPlant(21, -6, g, 1.4); potPlant(-23, 6, g, 1.3); potPlant(-3, -12.6, g, 1.1); potPlant(5, -12.6, g, 1.1);
  // trash bins, charging pillar, luggage carts, coffee kiosk, news stand
  for (const [x, z] of [[6.5, -1], [-6.5, 4], [20, 3]]) { add(cyl(0.3, 0.26, 0.9, 14), col('#5f6a78'), x, 0.45, z, g); add(cyl(0.32, 0.32, 0.08, 14), col('#2b2630'), x, 0.92, z, g); }
  add(box(0.5, 1.6, 0.5), col('#e8742c'), 6.5, 0.8, 1.6, g); add(box(0.4, 0.3, 0.06), signMat(['⚡'], { bg: '#20232b', fg: '#f6d34a' }), 6.5, 1.3, 1.86, g);
  const kio = grp(-18, 0, 6, g); add(tbox(3.6, 1.1, 1.2, 1), texM(woodC(20, 40), 1, 1), 0, 0.55, 0, kio); add(box(3.8, 0.1, 1.3), col('#f6f1e6'), 0, 1.15, 0, kio);
  add(box(3.8, 0.9, 0.2), signMat(['SKY BEANS ☕'], { bg: '#6b3a22', fg: '#f6e7b0' }), 0, 3.3, -0.3, kio); for (const x of [-1.6, 1.6]) add(cyl(0.05, 0.05, 2.2), col('#3a3f4a'), x, 2.2, -0.3, kio);
  for (let i = 0; i < 5; i++) { add(cyl(0.08, 0.07, 0.2, 10), col('#fbf8f0'), -1.2 + i * 0.3, 1.3, 0.2, kio); } add(box(0.6, 0.7, 0.5), col('#b6bec7'), 1.2, 1.55, -0.1, kio);
  term.steam = []; for (let i = 0; i < 4; i++) { const p = add(sph(0.08, 8, 6), col('#ffffff'), 1.2, 2.0, 0, kio, { cast: false }); term.steam.push(p); }
  const ns = grp(-21, 0, -2, g); add(box(1.4, 2.2, 1.0), col('#c0392b'), 0, 1.1, 0, ns); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) add(box(0.28, 0.36, 0.04), col(['#f6d34a', '#3d7fc4', '#f6f1e6', '#6a8f3a'][(i + j) % 4]), -0.45 + i * 0.3, 0.6 + j * 0.5, 0.52, ns);
  add(box(1.5, 0.5, 0.2), signMat(['NEWS'], { bg: '#f6f1e6', fg: '#c0392b' }), 0, 2.5, 0.4, ns);
  const cart = (x, z, ry) => { const c = grp(x, 0, z, g); c.rotation.y = ry; add(box(0.9, 0.06, 0.6), col('#9aa3b5'), 0, 0.3, 0, c); add(box(0.06, 1.0, 0.6), col('#9aa3b5'), -0.45, 0.8, 0, c); for (const s of [-1, 1]) add(cyl(0.08, 0.08, 0.06, 10), col('#2b2630'), 0.35 * s, 0.08, 0.25, c).rotation.x = Math.PI / 2; const s1 = suitcase('#e8b33a', c); s1.position.set(0.05, 0.33, 0); s1.rotation.z = Math.PI / 2; s1.position.y = 0.55; };
  cart(-6, 5, 0.4); cart(19, -11, -0.3);
  term.clock = clock(-8, 6.6, 9.95, g, Math.PI, 0.7); clock(0, 7.6, -6.25, g, 0, 0.32);
  // floor-cleaning robot
  term.robot = grp(0, 0, 0, g); add(cyl(0.3, 0.32, 0.16, 20), col('#f6f1e6'), 0, 0.1, 0, term.robot); add(cyl(0.08, 0.08, 0.04, 10), lit('#4ac46a'), 0, 0.2, 0.1, term.robot);
  // --- outside: tarmac, planes, tower, hills
  const tarM = texM(asphaltC(), 40, 40);
  add(box(400, 0.2, 400), tarM, 0, -0.2, -214, g, { cast: false });
  add(box(400, 0.21, 6), col('#8fc261'), 0, -0.19, -60, g, { cast: false });
  for (let x = -150; x <= 150; x += 10) add(box(6, 0.02, 0.4), col('#f6f1e6'), x, -0.08, -80, g, { cast: false });
  term.parked = []; [[-14, -34, 0.0, '#e8742c', '#2f9e8f'], [16, -34, 0.0, '#3d7fc4', '#f6d34a']].forEach(([x, z, ry, a, b], i) => { const p = airliner(a, b, b, i ? 'BLUEJAY' : 'SKYLARK'); p.position.set(x, 3.75, z); p.rotation.y = -Math.PI / 2 + ry; g.add(p); term.parked.push(p); });
  term.taxi = airliner('#d23a3a', '#20232b', '#d23a3a', 'REDWING'); g.add(term.taxi); PLANES.push(term.taxi);
  // jet bridge outside to the gate
  add(box(2.4, 2.8, 14), col('#b6bec7'), 16.4, 4.2, -21, g); for (let k = 0; k < 4; k++) add(box(0.2, 4, 0.2), col('#5f6a78'), 16.4, 1.5, -16 - k * 3.5, g);
  const tower = grp(-40, 0, -90, g); add(cyl(2.2, 3.2, 26, 16), col('#e6dcc6'), 0, 13, 0, tower); add(cyl(5, 4, 4, 16), toon({ color: '#5fa8bf' }), 0, 28, 0, tower); add(cyl(5.4, 5.4, 0.6, 16), col('#d23a3a'), 0, 30.3, 0, tower); add(cyl(0.2, 0.2, 5, 8), col('#5f6a78'), 0, 33, 0, tower);
  for (let i = 0; i < 6; i++) { const hg = grp(-120 + i * 45, 0, -140, g); add(tbox(36, 14, 20, 4), col(i % 2 ? '#c9ccd3' : '#b6bec7'), 0, 7, 0, hg); add(box(30, 10, 0.2), col('#5f6a78'), 0, 5, 10.05, hg); add(box(8, 1.6, 0.2), signMat(['HANGAR ' + (i + 1)], { bg: '#20232b' }), 0, 12, 10.1, hg); }
  const rh = R(66); for (let i = 0; i < 12; i++) { const h = add(sph(40 + rh() * 30, 18, 10), col(i % 2 ? '#8fb66a' : '#7aa64c'), -300 + i * 55, -14, -330 - rh() * 60, g, { cast: false }); h.scale.y = 0.5; }
  for (let i = 0; i < 18; i++) { const tr = grp(-140 + i * 16 + rh() * 6, 0, -62 - rh() * 4, g); add(cyl(0.2, 0.3, 2, 8), col('#6a4a32'), 0, 1, 0, tr); add(sph(1.6, 12, 10), col('#4f8f3a'), 0, 3, 0, tr); }
  term.tugs = []; for (let i = 0; i < 2; i++) { const t = grp(0, 0, 0, g); add(box(2.2, 1.0, 1.4), col('#f6d34a'), 0, 0.7, 0, t); add(box(0.8, 0.8, 1.2), col('#2b3240'), -0.5, 1.5, 0, t); for (const [a, b] of [[0.7, 0.6], [-0.7, 0.6], [0.7, -0.6], [-0.7, -0.6]]) add(cyl(0.3, 0.3, 0.25, 12), col('#20232b'), a, 0.3, b, t).rotation.x = Math.PI / 2; for (let k = 1; k <= 2; k++) { const cc = add(box(1.8, 0.8, 1.3), col('#9aa3b5'), -k * 2.3, 0.6, 0, t); } term.tugs.push(t); }
  term.birds = []; for (let i = 0; i < 5; i++) term.birds.push(bird(g));
  // --- outside right: the curb (x 24..60)
  add(box(40, 0.3, 40), texM(concreteC(), 20, 20), 44, -0.15, -2, g, { cast: false });
  add(box(10, 0.32, 60), texM(asphaltC(), 4, 20), 37, -0.14, -2, g, { cast: false });
  add(box(0.3, 0.2, 60), col('#f2c440'), 31.8, 0.05, -2, g);
  const canopy = grp(28, 0, -2, g); add(box(7, 0.4, 30), col('#e6dcc6'), 0, 6.2, 0, canopy); for (const z of [-12, -4, 4, 12]) add(cyl(0.2, 0.2, 6.2, 12), col('#5f6a78'), 3.2, 3.1, z, canopy);
  add(box(0.2, 1.3, 9), signMat(['WELCOME TO CHICAGO'], { bg: '#2f9e8f', fg: '#fff' }), 3.55, 5.4, 0, canopy).rotation.y = 0;
  term.curbSign = canopy;
  for (const z of [-8, 7]) { const lp = grp(31, 0, z, g); add(cyl(0.08, 0.1, 4.5, 10), col('#3a3f4a'), 0, 2.25, 0, lp); add(sph(0.3, 12, 10), lit('#fff3c4'), 0, 4.6, 0, lp); }
  for (const [z, c] of [[-11, '#3d7fc4'], [10, '#e8742c']]) { const b = grp(29, 0, z, g); add(box(1.6, 0.08, 0.5), col(c), 0, 0.45, 0, b); add(box(1.6, 0.5, 0.08), col(c), 0, 0.75, -0.25, b); for (const s of [-1, 1]) add(box(0.06, 0.45, 0.5), col('#3a3f4a'), s * 0.75, 0.22, 0, b); }
  term.cabs = []; for (let i = 0; i < 3; i++) { const t = grp(0, 0, 0, g); add(box(4.2, 0.9, 1.8), col(i === 1 ? '#3d7fc4' : '#f6d34a'), 0, 0.75, 0, t); add(box(2.2, 0.8, 1.6), col('#2b3240'), -0.2, 1.55, 0, t); add(box(0.9, 0.3, 0.3), signMat(['TAXI'], { bg: '#20232b', fg: '#f6d34a' }), -0.2, 2.1, 0, t); for (const [a, b] of [[1.3, 0.9], [-1.3, 0.9], [1.3, -0.9], [-1.3, -0.9]]) add(cyl(0.38, 0.38, 0.3, 14), col('#20232b'), a, 0.38, b, t).rotation.x = Math.PI / 2; t.rotation.y = Math.PI / 2; term.cabs.push(t); }
  for (let i = 0; i < 10; i++) { const tr = grp(52 + (i % 2) * 6, 0, -24 + i * 5, g); add(cyl(0.2, 0.3, 2.5, 8), col('#6a4a32'), 0, 1.25, 0, tr); add(sph(1.8, 12, 10), col(i % 2 ? '#5f9a3a' : '#4f8f3a'), 0, 3.6, 0, tr); }
  for (let i = 0; i < 5; i++) { const bg = grp(80 + i * 30, 0, -40 + (i % 2) * 50, g); const hh = 20 + (i * 37) % 40; add(tbox(16, hh, 16, 4), texM(winGridC(['#5a6f8f', '#8f6a5a', '#6a8f7a'][i % 3], '#ffe9a8', i + 3), 2, 4), 0, hh / 2, 0, bg); }
  term.signpost = grp(30.5, 0, 3.5, g); add(cyl(0.08, 0.08, 3.4, 10), col('#6a4a32'), 0, 1.7, 0, term.signpost);
  { const a = add(box(1.8, 0.5, 0.08), signMat(['SMART →'], { bg: '#4ac46a', fg: '#fff' }), 0.6, 2.9, 0, term.signpost); const b = add(box(1.8, 0.5, 0.08), signMat(['← SHADY'], { bg: '#6b3c8f', fg: '#fff' }), -0.6, 2.3, 0, term.signpost); a.rotation.y = 0.25; b.rotation.y = -0.25; }
  term.signpost.visible = false;
  lamp(0, 7, -4, '#fff3dc', 6, 26); lamp(14, 6, -6, '#fff3dc', 4, 18); lamp(-12, 6, -6, '#fff3dc', 4, 18);
}
function drawBoard(st) {
  const [c, g] = boardC; g.fillStyle = '#14161e'; g.fillRect(0, 0, 1024, 640); g.fillStyle = '#2f9e8f'; g.fillRect(0, 0, 1024, 92); g.font = '64px Lilita'; g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText('DEPARTURES ✈', 24, 48);
  g.font = '30px Lilita'; g.fillStyle = '#9aa3b5'; g.fillText('TIME     DESTINATION              FARE       STATUS', 24, 122);
  st.rows.forEach((r, i) => { const y = 170 + i * 76; g.fillStyle = i % 2 ? '#1b1e28' : '#20232e'; g.fillRect(12, y - 34, 1000, 68);
    if (r.hl) { g.strokeStyle = r.hl; g.lineWidth = 6; g.strokeRect(14, y - 32, 996, 64); }
    g.font = '42px Lilita'; for (let k = 0; k < 4; k++) { const txt = [r.t, r.d, r.p, r.s][k], x = [24, 190, 600, 780][k]; const cc = k === 3 ? (r.sc || '#4ac46a') : k === 2 ? '#f6d34a' : '#f6f1e6';
      g.fillStyle = '#0e0f15'; for (let q = 0; q < txt.length; q++) g.fillRect(x + q * 24 - 2, y - 24, 22, 48); g.fillStyle = cc; g.fillText(txt, x, y + 2);
      if (r.flip === k) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x - 2, y - 24, txt.length * 24, 22); } } });
  boardT.needsUpdate = true;
}
function drawGate(st) { const [c, g] = gateC; g.fillStyle = st.bg || '#1f3a6b'; g.fillRect(0, 0, 512, 256); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f6d34a'; g.font = '56px Lilita'; g.fillText(st.l1 || 'B12  DENVER', 256, 70); g.fillStyle = st.c2 || '#ffffff'; g.font = '64px Lilita'; g.fillText(st.l2 || 'via CHICAGO', 256, 170); gateT.needsUpdate = true; }
function drawKiosk(st) { const [c, g] = kioskC; g.fillStyle = '#eef6fb'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#2f9e8f'; g.fillRect(0, 0, 256, 50); g.fillStyle = '#fff'; g.font = '30px Lilita'; g.textAlign = 'center'; g.fillText('SKYLARK', 128, 36);
  g.fillStyle = '#20232b'; g.font = '30px Lilita'; g.fillText('NYC → DEN', 128, 100); g.font = '22px Lilita'; g.fillStyle = '#5f6a78'; g.fillText('stop: CHICAGO', 128, 134); g.fillStyle = '#e8742c'; g.font = '64px Lilita'; g.fillText('$180', 128, 210);
  g.fillStyle = st.press ? '#2f7a3a' : '#4ac46a'; g.beginPath(); g.roundRect(40, 248, 176, 52, 14); g.fill(); g.fillStyle = '#fff'; g.font = '30px Lilita'; g.fillText(st.press ? 'PAID ✓' : 'BUY', 128, 285); kioskT.needsUpdate = true; }

// =====================================================================================
// ZONE 2: GIANT MAP (origin 3000,0,0). Map 64x36 on an ocean. NY east (+x), Chicago mid, Denver west with the Rockies.
// =====================================================================================
const MP = zone('map', 3000, 0, 0);
const CITY = { NY: [24, 0, -1], CHI: [4, 0, -6], DEN: [-19, 0, 0], MIA: [21, 0, 15], LA: [-29, 0, 9], SEA: [-27, 0, -14], BOS: [28, 0, -6], DAL: [-4, 0, 12] };
const map = {};
{
  const g = MP;
  const [c, x] = cv(2048, 1152), r = R(21); const sx = 2048 / 64, sz = 1152 / 36, px = (p) => [(p[0] + 32) * sx, (p[2] + 18) * sz];
  x.fillStyle = '#4fa3d1'; x.fillRect(0, 0, 2048, 1152);
  const land = [[-31, -16], [-12, -16], [-6, -13], [8, -12], [16, -14], [22, -12], [30, -9], [29, -3], [26, 2], [22, 6], [21, 10], [23, 16], [20, 17.5], [16, 11], [10, 11], [4, 13], [-2, 16], [-8, 15], [-14, 11], [-22, 12], [-29, 10], [-31, 4]];
  x.beginPath(); land.forEach(([a, b], i) => { const [X, Y] = px([a, 0, b]); i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.closePath(); x.fillStyle = '#9cc96a'; x.fill(); x.lineWidth = 14; x.strokeStyle = '#f2e6b8'; x.stroke(); x.lineWidth = 5; x.strokeStyle = '#2e211d'; x.stroke();
  x.save(); x.clip(); speck(x, 2048, 1152, r, 3000, ['rgba(70,120,40,.25)', 'rgba(200,220,120,.25)', 'rgba(255,255,255,.12)'], 5);
  // dry west / plains bands
  x.fillStyle = 'rgba(214,180,110,.55)'; x.fillRect(0, 0, px([-12, 0, 0])[0], 1152); x.fillStyle = 'rgba(190,200,110,.35)'; x.fillRect(px([-12, 0, 0])[0], 0, px([0, 0, 0])[0] - px([-12, 0, 0])[0], 1152);
  // state lines
  x.strokeStyle = 'rgba(46,33,29,.35)'; x.lineWidth = 3; x.setLineDash([16, 10]); for (let k = -28; k < 30; k += 6 + r() * 3) { x.beginPath(); x.moveTo(px([k, 0, -18])[0], 0); x.lineTo(px([k + r() * 3 - 1.5, 0, 18])[0], 1152); x.stroke(); } for (let k = -12; k < 16; k += 6) { x.beginPath(); x.moveTo(0, px([0, 0, k])[1]); x.lineTo(2048, px([0, 0, k + r() * 2])[1]); x.stroke(); } x.setLineDash([]);
  // roads
  x.strokeStyle = '#d9c08a'; x.lineWidth = 7; for (const [a, b] of [['NY', 'CHI'], ['CHI', 'DEN'], ['DEN', 'LA'], ['NY', 'MIA'], ['CHI', 'DAL'], ['DEN', 'SEA']]) { const [X0, Y0] = px(CITY[a]), [X1, Y1] = px(CITY[b]); x.beginPath(); x.moveTo(X0, Y0); x.quadraticCurveTo((X0 + X1) / 2 + 30, (Y0 + Y1) / 2 + 40, X1, Y1); x.stroke(); }
  x.restore();
  // great lakes
  x.fillStyle = '#4fa3d1'; x.strokeStyle = '#2e211d'; x.lineWidth = 4; for (const [a, b, ra, rb, rot] of [[4.5, -9.5, 1.2, 3.2, 0.2], [7.5, -11.5, 3.5, 1.4, 0.3], [10.5, -9, 1.8, 1.1, -0.4], [1.5, -13, 4, 1.2, 0.1]]) { const [X, Y] = px([a, 0, b]); x.beginPath(); x.ellipse(X, Y, ra * sx, rb * sz, rot, 0, 7); x.fill(); x.stroke(); }
  x.font = '60px Lilita'; x.fillStyle = 'rgba(46,33,29,.55)'; x.textAlign = 'center'; x.fillText('ATLANTIC', px([31, 0, 8])[0], px([31, 0, 8])[1]); x.fillText('PACIFIC', px([-31, 0, -2])[0] + 10, px([-31, 0, -2])[1]);
  const mt = new THREE.CanvasTexture(c); mt.colorSpace = THREE.SRGBColorSpace; mt.anisotropy = 4;
  add(box(64, 0.4, 36), [col('#2a6f94'), col('#2a6f94'), toon({ map: mt }), col('#2a6f94'), col('#2a6f94'), col('#2a6f94')], 0, -0.2, 0, g, { cast: false });
  // ocean around (animated stripes)
  const oU = { t: { value: 0 } };
  const oM = new THREE.ShaderMaterial({ uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...oU }, fog: true, vertexShader: `#include <fog_pars_vertex>
    varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `#include <fog_pars_fragment>
    uniform float t; varying vec3 vW; float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
    void main(){ vec2 p = vW.xz*.18 + vec2(t*.15, t*.05); float n = noise(p)*.6 + noise(p*2.7+3.)*.4; vec3 c = mix(vec3(.2,.52,.72), vec3(.36,.68,.86), n);
      float st = smoothstep(.70,.76, noise(vW.xz*vec2(.5,.9) + vec2(t*.4, 0.))); c = mix(c, vec3(.92,.97,1.), st*.7); gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }` });
  const ocean = add(new THREE.PlaneGeometry(1600, 1600), oM, 0, -0.35, 0, g, { cast: false }); ocean.rotation.x = -Math.PI / 2; ocean.userData.nd = flatNd;
  ANIM.push((f) => { oU.t.value = f / 30; });
  // city clusters
  const cityAt = (key, n, hMax, cols, seed, big) => { const cg = grp(CITY[key][0], 0, CITY[key][2], g); const rr = R(seed);
    for (let i = 0; i < n; i++) { const a = rr() * 6.28, d = rr() * 1.6, h = 0.4 + rr() * hMax, w = 0.3 + rr() * 0.35; add(tbox(w, h, w, 0.5), texM(winGridC(cols[i % cols.length], '#ffe9a8', seed + i), 1, 2), Math.cos(a) * d, h / 2, Math.sin(a) * d, cg); if (rr() < 0.3) add(cyl(0.02, 0.02, 0.5, 6), col('#3a3f4a'), Math.cos(a) * d, h + 0.25, Math.sin(a) * d, cg); }
    if (big) big(cg); return cg; };
  map.ny = cityAt('NY', 22, 2.4, ['#5a6f8f', '#8f7a6a', '#6a7a8f', '#9aa3b5'], 3, (cg) => { add(tbox(0.5, 3.6, 0.5, 0.5), texM(winGridC('#c9ccd3', '#ffe9a8', 9), 1, 3), 0.3, 1.8, 0.2, cg); add(new THREE.ConeGeometry(0.22, 0.8, 8), col('#c9ccd3'), 0.3, 4.0, 0.2, cg); });
  map.chi = cityAt('CHI', 18, 2.0, ['#5f6a78', '#8f6a5a', '#7a6a8f'], 5, (cg) => { add(tbox(0.55, 4.0, 0.55, 0.5), texM(winGridC('#2b2630', '#ffe9a8', 11), 1, 3), -0.2, 2.0, 0.1, cg); for (const s of [-1, 1]) add(cyl(0.03, 0.03, 0.9, 6), col('#c9ccd3'), -0.2 + s * 0.15, 4.45, 0.1, cg); });
  map.den = cityAt('DEN', 10, 1.4, ['#c2a37a', '#8f7a6a', '#6a8f7a'], 7);
  for (const k of ['MIA', 'LA', 'SEA', 'BOS', 'DAL']) cityAt(k, 6, 0.9, ['#9aa3b5', '#c2a37a'], k.charCodeAt(0));
  // Rockies
  const rm = R(31); for (let i = 0; i < 26; i++) { const xx = -25 + rm() * 10, zz = -14 + rm() * 26; if (Math.hypot(xx - CITY.DEN[0], zz - CITY.DEN[2]) < 2.6) continue; const h = 1.4 + rm() * 2.6; const mg = grp(xx, 0, zz, g); add(new THREE.ConeGeometry(1.1 + rm() * 0.8, h, 7), col(i % 2 ? '#8a7a6a' : '#9a8670'), 0, h / 2, 0, mg); add(new THREE.ConeGeometry(0.42, h * 0.3, 7), col('#f6f6f8'), 0, h * 0.86, 0, mg); }
  // trees, barns, cows, wind farms
  const rt = R(41); for (let i = 0; i < 90; i++) { const xx = -12 + rt() * 40, zz = -12 + rt() * 24; if (Object.values(CITY).some((cc) => Math.hypot(cc[0] - xx, cc[2] - zz) < 2.2)) continue; const t = grp(xx, 0, zz, g); add(cyl(0.03, 0.04, 0.25, 6), col('#6a4a32'), 0, 0.12, 0, t, { cast: false }); add(sph(0.18 + rt() * 0.1, 8, 6), col(i % 3 ? '#4f8f3a' : '#6caf44'), 0, 0.35, 0, t); }
  for (let i = 0; i < 7; i++) { const b = grp(-10 + i * 4.5, 0, 6 + (i % 3) * 2.5, g); add(box(0.5, 0.35, 0.4), col('#c0392b'), 0, 0.18, 0, b); const rf = add(new THREE.ConeGeometry(0.4, 0.25, 4), col('#5f6a78'), 0, 0.48, 0, b); rf.rotation.y = Math.PI / 4; add(cyl(0.1, 0.1, 0.6, 10), col('#d9d2c4'), 0.35, 0.3, 0, b); }
  map.mills = []; for (let i = 0; i < 6; i++) { const m = grp(-8 + i * 1.6, 0, -2 + (i % 2) * 1.2, g); add(cyl(0.03, 0.05, 1.2, 6), col('#f6f6f8'), 0, 0.6, 0, m); const hub = grp(0, 1.2, 0.05, m); for (let k = 0; k < 3; k++) { const bl = add(box(0.04, 0.6, 0.02), col('#f6f6f8'), 0, 0.3, 0, grp(0, 0, 0, hub)); bl.parent.rotation.z = k * 2.094; } map.mills.push(hub); }
  // 3D clouds floating over the map
  map.clouds = []; const rc = R(51); for (let i = 0; i < 12; i++) { const cg = grp(-30 + rc() * 60, 4.5 + rc() * 2.5, -16 + rc() * 32, g); for (let k = 0; k < 5; k++) add(sph(0.5 + rc() * 0.6, 12, 10), col('#ffffff'), (k - 2) * 0.55, rc() * 0.3, rc() * 0.5, cg, { cast: true }); map.clouds.push(cg); }
  // boats on the ocean
  map.boats = []; for (let i = 0; i < 4; i++) { const b = grp(0, -0.3, 0, g); add(box(1.2, 0.3, 0.4), col(['#c0392b', '#f6f1e6', '#3d7fc4', '#f6d34a'][i]), 0, 0.15, 0, b); add(box(0.4, 0.3, 0.3), col('#f6f1e6'), -0.2, 0.45, 0, b); map.boats.push(b); }
  // city name pins
  for (const [k, name, c] of [['NY', 'NEW YORK', '#e8742c'], ['CHI', 'CHICAGO', '#3d7fc4'], ['DEN', 'DENVER', '#6a8f3a']]) { const p = CITY[k]; const pg = grp(p[0] + 1.8, 0, p[2] + 1.6, g); add(cyl(0.05, 0.05, 2.2, 8), col('#5f6a78'), 0, 1.1, 0, pg); add(box(2.0, 0.55, 0.08), signMat([name], { bg: c, fg: '#fff' }), 0, 2.2, 0, pg); }
  map.beads = new THREE.InstancedMesh(sph(0.1, 8, 6), col('#ffffff'), 600); map.beads.count = 0; map.beads.castShadow = true; g.add(map.beads);
  map.toy = airliner(); map.toy.scale.setScalar(0.07); g.add(map.toy); map.toy.visible = false;
  map.rivals = [airliner('#d23a3a', '#20232b', '#d23a3a', 'REDWING'), airliner('#3d7fc4', '#f6d34a', '#3d7fc4', 'BLUEJAY'), airliner('#e8742c', '#2f9e8f', '#2f9e8f')]; for (const p of map.rivals) { p.scale.setScalar(0.07); g.add(p); p.visible = false; }
  map.extraToys = [0, 1, 2, 3].map((i) => { const p = airliner(['#e8742c', '#d23a3a', '#3d7fc4', '#6a8f3a'][i], '#2f9e8f', '#2f9e8f'); p.scale.setScalar(0.06); g.add(p); p.visible = false; return p; });
}
const arcPt = (a, b, t, h = 4) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(Math.PI * t) * h + 0.25, a[2] + (b[2] - a[2]) * t];

// =====================================================================================
// ZONE 3: CABIN (origin -3000,0,0). Aisle along x (-12..12), seats rows every 0.86 m, windows with moving clouds.
// =====================================================================================
const CB = zone('cabin', -3000, 0, 0);
const cabin = {};
{
  const g = CB; const shellU = { t: { value: 0 } };
  add(box(26, 0.2, 4.6), texM(carpetC('#3f4f8f', '#e8b33a'), 12, 2), 0, -0.1, 0, g, { cast: false });
  add(box(26, 0.12, 0.7), col('#f2b733'), 0, 0.0, 0, g, { cast: false }); // aisle runner
  // fuselage walls: curved panels per side
  const wallM = toon({ color: '#eceae4', side: THREE.DoubleSide });
  const shell = add(new THREE.CylinderGeometry(2.45, 2.45, 26, 36, 1, true, Math.PI * 0.1, Math.PI * 0.8), wallM, 0, 1.0, 0, g, { cast: false }); shell.rotation.z = Math.PI / 2; shell.rotation.y = 0;
  const shell2 = add(new THREE.CylinderGeometry(2.45, 2.45, 26, 36, 1, true, Math.PI * 1.1, Math.PI * 0.8), wallM, 0, 1.0, 0, g, { cast: false }); shell2.rotation.z = Math.PI / 2;
  add(box(26, 0.1, 1.6), col('#f6f5f1'), 0, 2.42, 0, g, { cast: false });
  for (let x = -12; x <= 12; x += 0.86) add(box(0.06, 0.04, 1.5), col('#d4cfc4'), x, 2.36, 0, g, { cast: false });
  add(box(26, 0.05, 0.25), lit('#fff3d6'), 0, 2.34, 0, g, { cast: false });
  // windows (animated sky/cloud texture) both sides
  const winM = new THREE.ShaderMaterial({ uniforms: shellU, vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vec4 w = modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float t; varying vec2 vUv; varying vec3 vW; float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
    void main(){ vec2 q = vUv-.5; float r = length(q*vec2(1.,.75)); vec3 sky = mix(vec3(.55,.78,.98), vec3(.25,.55,.92), vUv.y);
      float cl = smoothstep(.45,.7, noise(vec2(vW.x*1.3 + t*3.5, vUv.y*3.))*.7 + noise(vec2(vW.x*3.1 + t*3.5, vUv.y*6.))*.3 + (.5-vUv.y)*.6);
      vec3 c = mix(sky, vec3(1.), cl); if (r > .42) c = vec3(.82,.82,.84); if (r > .47) c = vec3(.17,.13,.12); gl_FragColor = vec4(c,1.); }` });
  winM.userData = {}; cabin.winM = winM;
  for (let x = -11.6; x <= 11.6; x += 0.86) for (const s of [-1, 1]) { const w = add(new THREE.PlaneGeometry(0.34, 0.46), winM, x, 1.3, s * 2.12, g, { cast: false }); w.rotation.y = s > 0 ? Math.PI : 0; w.rotation.x = 0; w.userData.nd = flatNd;
    const shade = add(box(0.36, 0.14, 0.02), col('#d4cfc4'), x, 1.58, s * 2.1, g, { cast: false }); }
  // overhead bins (lids hinge open)
  cabin.bins = [];
  for (let i = 0; i < 14; i++) for (const s of [-1, 1]) { const x = -11.2 + i * 1.72; const bg = grp(x, 1.98, s * 1.55, g); add(box(1.66, 0.42, 0.62), col('#f3f1ec'), 0, 0, 0, bg);
    const lid = grp(0, 0.21, -s * 0.31, bg); add(box(1.64, 0.4, 0.04), col('#e6e3dc'), 0, -0.2, -s * 0.0, lid); add(box(0.3, 0.05, 0.05), col('#9aa3b5'), 0, -0.36, -s * 0.03, lid);
    add(box(0.3, 0.1, 0.01), signMat([String(8 + i)], { bg: '#20232b', fg: '#fff' }), 0.6, -0.12, -s * 0.33, bg).rotation.y = s > 0 ? Math.PI : 0;
    const bags = []; for (let k = 0; k < 2; k++) { const b = add(box(0.5, 0.3, 0.4), col(['#c8463a', '#3d7fc4', '#e8b33a', '#4d4a55'][(i + k) % 4]), -0.4 + k * 0.8, -0.02, 0, bg); bags.push(b); }
    cabin.bins.push({ lid, s, i, bags, g: bg }); }
  // seats: rows along x, 3+3
  const seatM = texM(carpetC('#2f5f9f', '#3f6faf'), 1, 1), headM = col('#f6f1e6'), armM = col('#9aa3b5');
  cabin.rows = [];
  for (let i = 0; i < 26; i++) { const x = -11 + i * 0.86; const row = 8 + i;
    for (const z of [-1.75, -1.25, -0.75, 0.75, 1.25, 1.75]) { const sg = grp(x, 0, z, g); add(box(0.5, 0.12, 0.46), seatM, 0, 0.45, 0, sg); const back = add(box(0.1, 0.78, 0.46), seatM, -0.22, 0.86, 0, sg); back.rotation.z = -0.12;
      add(box(0.12, 0.2, 0.36), headM, -0.26, 1.2, 0, sg).rotation.z = -0.12; add(box(0.12, 0.24, 0.3), col('#c9ccd3'), -0.3, 0.75, 0, sg); add(box(0.45, 0.05, 0.05), armM, 0.02, 0.62, 0.24, sg); add(box(0.06, 0.4, 0.06), armM, 0, 0.2, 0, sg); }
  }
  // row 14 seat C label (aisle seat on the near side), "same seat" tag lives in props
  add(box(26, 0.02, 0.1), col('#4ac46a'), 0, 0.005, -0.42, g, { cast: false }); add(box(26, 0.02, 0.1), col('#4ac46a'), 0, 0.005, 0.42, g, { cast: false });
  // front galley curtain + lit signs
  add(box(0.06, 2.3, 4.4), col('#3d4f8f'), 11.6, 1.15, 0, g); for (let k = 0; k < 6; k++) add(box(0.08, 2.3, 0.04), col('#2f3f7f'), 11.56, 1.15, -2 + k * 0.8, g);
  for (let x = -10; x <= 10; x += 3.44) add(box(0.4, 0.14, 0.02), litTex(['FASTEN BELT'], { bg: '#20232b', fg: '#f6d34a' }), x, 2.18, 0.79, g, { cast: false }).rotation.x = 0.3;
  ANIM.push((f) => { shellU.t.value = f / 30; });
  lamp(0, 2.2, 0, '#fff3dc', 3, 10); lamp(-6, 2.2, 0, '#fff3dc', 2, 8); lamp(6, 2.2, 0, '#fff3dc', 2, 8);
}

// =====================================================================================
// ZONE 4: SKY (origin 0,0,3000). Cloud sea at y=0, the airliner flies above it.
// =====================================================================================
const SK = zone('sky', 0, 0, 3000);
const skyz = {};
{
  const g = SK, rc = R(77); skyz.puffs = [];
  for (let i = 0; i < 140; i++) { const cg = grp(-260 + rc() * 520, -6 - rc() * 8, -260 + rc() * 520, g); for (let k = 0; k < 4; k++) { const s = add(sph(5 + rc() * 7, 12, 10), col(rc() < 0.2 ? '#eef2fa' : '#ffffff'), (k - 1.5) * 6, rc() * 3, rc() * 6, cg, { cast: false }); s.scale.y = 0.55; } skyz.puffs.push(cg); }
  skyz.plane = airliner(); g.add(skyz.plane);
  skyz.far = []; for (let i = 0; i < 6; i++) { const cg = grp(-200 + i * 80, 30 + rc() * 40, -260 - rc() * 100, g); for (let k = 0; k < 5; k++) { const s = add(sph(12 + rc() * 10, 12, 10), col('#ffffff'), (k - 2) * 14, rc() * 6, 0, cg, { cast: false }); s.scale.y = 0.6; } skyz.far.push(cg); }
  skyz.birds = []; for (let i = 0; i < 4; i++) skyz.birds.push(bird(g));
}

// =====================================================================================
// ZONE 5: AIRLINE HQ — PRICING DEPT. (origin 0,0,-3000). Room x -9..9, z -7..6, y 0..5. Window wall at z=-7.
// =====================================================================================
const HQ = zone('hq', 0, 0, -3000);
const hq = {};
{
  const g = HQ;
  add(box(18, 0.2, 13), texM(carpetC('#6b2f3a', '#e5c158'), 8, 6), 0, -0.1, -0.5, g, { cast: false });
  const wM = texM(woodC(22, 30), 8, 1);
  add(box(0.3, 5, 13), wM, -9.15, 2.5, -0.5, g); add(box(0.3, 5, 13), wM, 9.15, 2.5, -0.5, g); add(box(18, 5, 0.3), wM, 0, 2.5, 6.15, g);
  add(box(18, 0.2, 13), col('#efe8da'), 0, 5.1, -0.5, g, { cast: false });
  for (let x = -8; x <= 8; x += 4) add(box(0.2, 0.25, 13), col('#d9cdb2'), x, 4.9, -0.5, g, { cast: false });
  add(box(18, 0.25, 0.3), col('#c9a44a'), 0, 1.1, 6.0, g); add(box(0.3, 0.25, 13), col('#c9a44a'), -9.0, 1.1, -0.5, g); add(box(0.3, 0.25, 13), col('#c9a44a'), 9.0, 1.1, -0.5, g);
  // window wall
  const fr = col('#3a2a22'); for (let x = -9; x <= 9; x += 2.25) add(box(0.18, 5, 0.25), fr, x, 2.5, -7, g); for (const y of [0.1, 2.5, 4.95]) add(box(18, 0.18, 0.26), fr, 0, y, -7, g);
  // city outside
  const rb = R(91); for (let i = 0; i < 40; i++) { const h = 10 + rb() * 50, w = 6 + rb() * 8, bx = -120 + rb() * 240, bz = -30 - rb() * 140; const bg = grp(bx, -30, bz, g); add(tbox(w, h, w, 4), texM(winGridC(['#5a6f8f', '#8f6a5a', '#6a8f7a', '#7a6a8f'][i % 4], '#ffe9a8', 40 + i), 2, 4), 0, h / 2, 0, bg); }
  add(box(600, 0.4, 400), col('#8fb66a'), 0, -30, -200, g, { cast: false });
  hq.planes = [airliner('#e8742c', '#2f9e8f', '#2f9e8f'), airliner('#d23a3a', '#20232b', '#d23a3a', 'REDWING')]; for (const p of hq.planes) g.add(p);
  // exec desk
  const dk = grp(0, 0, -3.2, g); hq.desk = dk; add(tbox(4.4, 0.9, 1.6, 1), texM(woodC(18, 26), 2, 1), 0, 0.45, 0, dk); add(box(4.6, 0.1, 1.8), col('#3a2a22'), 0, 0.95, 0, dk); add(box(4.2, 0.12, 0.04), col('#c9a44a'), 0, 0.7, 0.81, dk);
  add(cyl(0.1, 0.18, 0.5, 12), col('#c9a44a'), -1.7, 1.25, -0.4, dk); const sh = add(new THREE.ConeGeometry(0.35, 0.35, 16, 1, true), col('#2f7a3a'), -1.7, 1.6, -0.4, dk);
  hq.cash = []; for (let i = 0; i < 4; i++) { const st = add(box(0.36, 0.08 + i * 0.03, 0.18), col('#8fbf6a'), 0.6 + i * 0.42, 1.04 + i * 0.015, -0.3, dk); hq.cash.push(st); }
  add(box(0.6, 0.06, 0.4), col('#f6f1e6'), -0.6, 1.03, 0.1, dk); add(box(0.4, 0.25, 0.06), signMat(['MR. PRYCE'], { bg: '#c9a44a', fg: '#3a2a22' }), 0, 1.12, 0.72, dk);
  // big leather chair
  const ch = grp(0, 0, -4.6, g); add(box(1.0, 0.2, 0.9), col('#6b2f3a'), 0, 0.6, 0, ch); add(box(1.0, 1.4, 0.25), col('#6b2f3a'), 0, 1.3, -0.4, ch); add(cyl(0.06, 0.06, 0.5, 8), col('#3a3f4a'), 0, 0.3, 0, ch);
  // PRICE board (split flap) on the left wall, with curtain
  const pb = grp(-8.9, 2.7, -0.5, g); pb.rotation.y = Math.PI / 2; hq.board = pb;
  add(box(6.6, 3.2, 0.2), col('#3a2a22'), 0, 0, 0, pb); add(box(6.2, 2.8, 0.05), col('#14161e'), 0, 0, 0.12, pb);
  hq.boardText = add(new THREE.PlaneGeometry(6.0, 2.6), signMat([{ t: 'REAL PRICE', c: '#9aa3b5', s: 70 }, { t: 'CHICAGO = $180', c: '#4ac46a' }, { t: 'NOT $400', c: '#d23a3a' }], { bg: '#14161e', w: 1024, h: 512 }), 0, 0, 0.16, pb, { cast: false });
  add(box(6.6, 0.4, 0.2), signMat(['PRICING DEPT. — TOP SECRET'], { bg: '#c9a44a', fg: '#3a2a22' }), 0, 1.8, 0.05, pb);
  hq.curtain = grp(0, 1.45, 0.4, pb); const cpanels = []; for (let k = 0; k < 10; k++) { const pnl = add(box(0.7, 3.0, 0.08), col(k % 2 ? '#8a1f2a' : '#a4283a'), -3 + k * 0.67, -1.5, Math.sin(k * 1.7) * 0.05, hq.curtain); cpanels.push(pnl); } hq.cpanels = cpanels;
  add(cyl(0.05, 0.05, 7, 8), col('#c9a44a'), 0, 1.5, 0.4, pb).rotation.z = Math.PI / 2;
  // WILLINGNESS-TO-PAY-O-METER on the right
  const mt = grp(6.2, 0, -2.6, g); hq.meter = mt; mt.rotation.y = -0.6;
  add(box(1.4, 1.2, 0.9), col('#5f6a78'), 0, 0.6, 0, mt); add(cyl(0.9, 0.9, 0.25, 32), col('#c9a44a'), 0, 2.0, 0, mt).rotation.x = Math.PI / 2;
  const dial = add(new THREE.CircleGeometry(0.8, 32), signMat([{ t: '$  $$  $$$  $$$$', s: 40 }, ' ', ' '], { bg: '#f6f1e6', fg: '#20232b', w: 512, h: 512, round: 256 }), 0, 2.0, 0.13, mt, { cast: false });
  hq.needle = grp(0, 2.0, 0.17, mt); add(box(0.05, 0.7, 0.03), col('#d23a3a'), 0, 0.33, 0, hq.needle); add(cyl(0.08, 0.08, 0.06, 12), col('#20232b'), 0, 2.0, 0.17, mt).rotation.x = Math.PI / 2;
  add(box(2.0, 0.4, 0.1), signMat(['WILLING-TO-PAY-O-METER'], { bg: '#20232b', fg: '#f6d34a' }), 0, 3.1, 0, mt);
  add(cyl(0.6, 0.6, 0.06, 24), col('#2b2630'), 0, 1.26, 0.2, mt); hq.bulb = add(sph(0.12, 10, 8), lit('#ff5a4a'), 0.5, 1.35, 0.4, mt);
  // decor: globe, plants, portrait, trophy, rug, bookshelf, clock
  const gl = grp(7.4, 0, 4.2, g); add(cyl(0.05, 0.2, 0.9, 10), col('#3a2a22'), 0, 0.45, 0, gl); hq.globe = add(sph(0.45, 20, 14), texM(carpetC('#4fa3d1', '#9cc96a'), 2, 1), 0, 1.3, 0, gl);
  potPlant(-8, -6, g, 1.2); potPlant(8, -6, g, 1.2); potPlant(8.2, 5, g, 1.0);
  add(box(2.0, 2.4, 0.1), col('#c9a44a'), 0, 3.0, 6.0, g); add(new THREE.PlaneGeometry(1.7, 2.1), signMat([{ t: '★', s: 160 }, 'OUR FOUNDER'], { bg: '#6b3c8f', fg: '#f6d34a' }), 0, 3.0, 5.94, g, { cast: false }).rotation.y = Math.PI;
  const bs = grp(8.9, 0, 2.0, g); bs.rotation.y = -Math.PI / 2; add(box(3.0, 3.6, 0.5), texM(woodC(20, 30), 1, 1), 0, 1.8, 0, bs); for (let sh_ = 0; sh_ < 4; sh_++) { add(box(2.8, 0.06, 0.5), col('#3a2a22'), 0, 0.4 + sh_ * 0.85, 0.05, bs); for (let k = 0; k < 9; k++) add(box(0.22, 0.6, 0.35), col(['#c0392b', '#3d7fc4', '#e8b33a', '#2f9e8f', '#6b3c8f'][(k + sh_) % 5]), -1.2 + k * 0.29, 0.75 + sh_ * 0.85, 0.1, bs); }
  hq.clock = clock(6.5, 3.8, 6.0, g, Math.PI, 0.45);
  hq.papers = [];
  lamp(0, 4.2, -2, '#ffe2b0', 5, 16); lamp(-6, 4, 1, '#ffe2b0', 3, 12);
}

// =====================================================================================
// ZONE 6: COURTROOM (origin 3000,0,3000). x -8..8, z -7..6.
// =====================================================================================
const CT = zone('court', 3000, 0, 3000);
const court = {};
{
  const g = CT;
  add(box(16, 0.2, 13), texM(P.planks(5), 6, 4), 0, -0.1, -0.5, g, { cast: false });
  const wM = texM(panelC('#e9e0cc', '#c9b896', '#6b3a22'), 4, 1);
  add(box(0.3, 6, 13), wM, -8.15, 3, -0.5, g); add(box(0.3, 6, 13), wM, 8.15, 3, -0.5, g); add(box(16, 6, 0.3), wM, 0, 3, -7.15, g); add(box(16, 0.2, 13), col('#f1ece0'), 0, 6.1, -0.5, g, { cast: false });
  // tall windows with light
  for (const x of [-6, 6]) { add(box(1.8, 3.4, 0.1), toon({ color: '#bfe3f2' }), x, 3.4, -7.0, g, { cast: false }); add(box(0.1, 3.4, 0.14), col('#6b3a22'), x, 3.4, -6.98, g); add(box(1.8, 0.1, 0.14), col('#6b3a22'), x, 3.4, -6.98, g); }
  // judge bench
  const jb = grp(0, 0, -5, g); court.bench = jb; add(tbox(5.0, 1.8, 1.4, 1), texM(woodC(20, 28), 2, 1), 0, 0.9, 0, jb); add(box(5.2, 0.12, 1.6), col('#3a2a22'), 0, 1.86, 0, jb);
  add(cyl(0.6, 0.6, 0.08, 32), col('#c9a44a'), 0, 1.0, 0.72, jb).rotation.x = Math.PI / 2; add(new THREE.CircleGeometry(0.5, 32), signMat([{ t: '⚖', s: 150 }], { bg: '#c9a44a', fg: '#3a2a22', w: 256, h: 256, round: 128 }), 0, 1.0, 0.77, jb, { cast: false });
  add(box(3.6, 0.6, 0.1), signMat(['SKYLARK  vs.  THEO'], { bg: '#3a2a22', fg: '#f6d34a' }), 0, 4.6, -1.9, jb);
  court.block = add(cyl(0.18, 0.18, 0.08, 16), col('#6a4a32'), 1.2, 1.96, 0.3, jb);
  for (const x of [-3.6, 3.6]) { const fl = grp(x, 0, -6.4, g); add(cyl(0.04, 0.04, 3.2, 8), col('#c9a44a'), 0, 1.6, 0, fl); const flag = add(box(1.0, 0.65, 0.02), col(x < 0 ? '#3d7fc4' : '#d23a3a'), 0.52, 2.8, 0, fl); flag.userData.base = flag.position.clone(); court.flag = court.flag || []; court.flag.push(flag); }
  // tables, railing, gallery benches
  for (const [x, lbl] of [[-2.8, 'DEFENDANT'], [2.8, 'AIRLINE']]) { const tg = grp(x, 0, -1.4, g); add(tbox(2.4, 0.8, 1.0, 1), texM(woodC(24, 36), 1, 1), 0, 0.4, 0, tg); add(box(2.5, 0.08, 1.1), col('#3a2a22'), 0, 0.82, 0, tg); add(box(0.9, 0.22, 0.2), signMat([lbl], { bg: '#f6f1e6', fg: '#3a2a22' }), 0, 0.98, 0.2, tg); add(box(0.4, 0.04, 0.3), col('#f6f1e6'), 0.6, 0.88, 0, tg); }
  for (let x = -7; x <= 7; x += 0.7) add(cyl(0.05, 0.05, 0.9, 8), col('#6b3a22'), x, 0.45, 1.2, g); add(box(14.2, 0.12, 0.16), col('#6b3a22'), 0, 0.95, 1.2, g);
  for (const z of [2.6, 4.0]) for (const s of [-1, 1]) { const bg = grp(s * 3.8, 0, z, g); add(box(5.6, 0.12, 0.6), col('#7a4a2a'), 0, 0.5, 0, bg); add(box(5.6, 0.7, 0.1), col('#7a4a2a'), 0, 0.9, 0.3, bg); }
  potPlant(-7.3, -6.3, g, 1.0); potPlant(7.3, -6.3, g, 1.0);
  court.clock = clock(-4.6, 4.8, -6.98, g, 0, 0.45);
  court.motes = []; const rm = R(9); for (let i = 0; i < 30; i++) court.motes.push(add(sph(0.025, 6, 4), lit('#fff6d8'), -6 + rm() * 2, 1 + rm() * 4, -6 + rm() * 4, g, { cast: false }));
  lamp(0, 5, -2, '#fff1d6', 4, 16);
}

// =====================================================================================
// dynamic 3D props (FX are real geometry): story.propsAt returns [{id, type, p, r, s, text, c, ...}]
// =====================================================================================
const PROP = new Map();
function makeProp(o) {
  const g = new THREE.Group(), t = o.type, c = o.c || '#f6d34a';
  switch (t) {
    case 'coin': { const m = add(cyl(0.12, 0.12, 0.03, 20), col('#f2c14e'), 0, 0, 0, g); m.rotation.x = Math.PI / 2; add(cyl(0.08, 0.08, 0.035, 16), col('#d9a62e'), 0, 0, 0, g).rotation.x = Math.PI / 2; break; }
    case 'bill': { add(box(0.36, 0.17, 0.01), col('#8fbf6a'), 0, 0, 0, g); add(cyl(0.04, 0.04, 0.012, 12), col('#5f8a3c'), 0, 0, 0, g).rotation.x = Math.PI / 2; break; }
    case 'ticket': { add(box(0.6, 0.26, 0.012), signMat([o.text || 'NYC → DEN'], { bg: '#fbf6e8', fg: '#20232b', border: '#2f9e8f', bw: 18, w: 512, h: 220 }), 0, 0, 0, g); add(box(0.12, 0.26, 0.014), col('#2f9e8f'), -0.25, 0, 0, g); break; }
    case 'ticketHalf': { add(box(0.3, 0.26, 0.012), signMat([o.text || 'CHI → DEN'], { bg: '#fbf6e8', fg: '#d23a3a', w: 256, h: 220 }), 0, 0, 0, g); break; }
    case 'tag': { const w = o.w || 1.6, h = o.h || 0.8; const tg = grp(0, 0, 0, g); add(box(w, h, 0.06), signMat([o.text], { bg: c, fg: o.fg || '#20232b', round: 40, w: 512, h: 256 }), 0, -h / 2 - 0.3, 0, tg); add(cyl(0.012, 0.012, 0.6, 6), col('#3a3f4a'), 0, 0, 0, tg); add(new THREE.TorusGeometry(0.08, 0.025, 8, 16), col('#3a3f4a'), 0, -0.3, 0.04, tg); break; }
    case 'board': { const w = o.w || 2, h = o.h || 1; add(box(w, h, 0.08), signMat(Array.isArray(o.text) ? o.text : [o.text], { bg: c, fg: o.fg || '#20232b', border: o.border, bw: 16, w: 512 * Math.max(1, Math.round(w / h)), h: 512 }), 0, 0, 0, g); break; }
    case 'stamp': { add(cyl(0.12, 0.14, 0.45, 16), col('#7a4a2a'), 0, 0.32, 0, g); add(sph(0.16, 12, 10), col('#7a4a2a'), 0, 0.6, 0, g); add(box(0.6, 0.14, 0.4), col('#d23a3a'), 0, 0.05, 0, g); break; }
    case 'stampMark': { const m = add(new THREE.PlaneGeometry(o.w || 0.7, (o.w || 0.7) * 0.4), signMat([o.text || 'PENALTY'], { bg: 'rgba(0,0,0,0)', fg: '#d23a3a', border: '#d23a3a', bw: 18, w: 512, h: 200, grain: false }), 0, 0, 0, g, { cast: false }); m.material.transparent = true; m.material.alphaTest = 0.3; m.userData.nd = flatNd; break; }
    case 'alarm': { add(cyl(0.2, 0.22, 0.12, 16), col('#3a3f4a'), 0, 0, 0, g); const dome = add(sph(0.18, 16, 10, 0, 6.3, 0, 1.6), lit('#ff3b30'), 0, 0.06, 0, g); const beam = add(box(0.06, 0.06, 0.5), lit('#ffd0c8'), 0, 0.14, 0.2, g); g.userData.spin = beam; break; }
    case 'suitcase': { const s = suitcase(c, g); break; }
    case 'roller': { add(tbox(0.4, 0.55, 0.25, 0.5), col(c), 0, 0.37, 0, g); add(cyl(0.015, 0.015, 0.5, 6), col('#9aa3b5'), -0.12, 0.85, -0.1, g); add(cyl(0.015, 0.015, 0.5, 6), col('#9aa3b5'), 0.12, 0.85, -0.1, g); add(box(0.3, 0.04, 0.05), col('#2b2630'), 0, 1.1, -0.1, g); for (const s of [-1, 1]) add(cyl(0.04, 0.04, 0.04, 10), col('#2b2630'), s * 0.15, 0.05, -0.1, g).rotation.z = Math.PI / 2; break; }
    case 'bagtag': { add(box(0.16, 0.26, 0.01), signMat(['DEN'], { bg: '#f6d34a', fg: '#d23a3a', w: 128, h: 220 }), 0, 0, 0, g); break; }
    case 'envelope': { add(box(0.7, 0.45, 0.02), col('#f6f1e6'), 0, 0, 0, g); const fl = new THREE.Shape(); fl.moveTo(-0.35, 0.225); fl.lineTo(0.35, 0.225); fl.lineTo(0, -0.05); fl.closePath(); add(new THREE.ExtrudeGeometry(fl, { depth: 0.01, bevelEnabled: false }), col('#e6dcc6'), 0, 0, 0.011, g); add(cyl(0.05, 0.05, 0.02, 12), col('#d23a3a'), 0, -0.02, 0.03, g).rotation.x = Math.PI / 2; add(box(0.16, 0.1, 0.01), col('#2f9e8f'), 0.24, 0.14, 0.025, g); break; }
    case 'scroll': { const L = o.len || 6; const pg = add(box(L, 0.01, 0.9), signMat(Array(Math.max(4, Math.round(L * 2))).fill('').map((_, i) => i === 0 ? { t: 'CONTRACT OF CARRIAGE', c: '#20232b', s: 60 } : { t: 'clause ' + (i * 7) + '.' + (i % 4) + '  ' + 'blah '.repeat(14), c: '#7a7a86', s: 22 }), { bg: '#fbf6e8', w: 2048, h: 256 }), L / 2, 0, 0, g); pg.material.map.rotation = 0;
      add(cyl(0.12, 0.12, 1.0, 16), col('#e6dcc6'), 0, 0.12, 0, g).rotation.x = Math.PI / 2; g.userData.roll = add(cyl(0.18, 0.18, 1.0, 16), col('#e6dcc6'), L, 0.18, 0, g); g.userData.roll.rotation.x = Math.PI / 2; break; }
    case 'magnifier': { add(new THREE.TorusGeometry(0.25, 0.04, 8, 24), col('#3a2a22'), 0, 0, 0, g); add(new THREE.CircleGeometry(0.24, 24), toon({ color: '#cfefff', transparent: true, opacity: 0.4 }), 0, 0, 0, g, { cast: false }); add(cyl(0.035, 0.035, 0.4, 8), col('#6b3a22'), 0, -0.45, 0, g); break; }
    case 'qmark': { add(box(0.7, 0.9, 0.18), signMat([{ t: o.text || '?', s: 230 }], { bg: 'rgba(0,0,0,0)', fg: c, w: 256, h: 320, grain: false, stroke: '#2e211d' }), 0, 0, 0, g).material.transparent = true; g.children[0].material.alphaTest = 0.4; break; }
    case 'arrow': { const sh = new THREE.Shape(); sh.moveTo(-0.3, -0.1); sh.lineTo(0.05, -0.1); sh.lineTo(0.05, -0.25); sh.lineTo(0.35, 0); sh.lineTo(0.05, 0.25); sh.lineTo(0.05, 0.1); sh.lineTo(-0.3, 0.1); sh.closePath(); add(new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false }), col(c), 0, 0, -0.04, g); break; }
    case 'star': { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = i % 2 ? 0.1 : 0.25; i ? sh.lineTo(Math.sin(a) * r, Math.cos(a) * r) : sh.moveTo(Math.sin(a) * r, Math.cos(a) * r); } sh.closePath(); add(new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false }), col(c), 0, 0, -0.03, g, { cast: false }); break; }
    case 'puff': { for (let k = 0; k < 5; k++) add(sph(0.18 + (k % 2) * 0.08, 10, 8), col(c || '#ffffff'), Math.cos(k * 1.3) * 0.2, Math.sin(k * 2.1) * 0.1, Math.sin(k * 1.3) * 0.2, g, { cast: false }); break; }
    case 'paper': { add(box(0.3, 0.4, 0.01), signMat([{ t: '$', s: 80 }, '— — —'], { bg: '#fbf6e8', fg: '#7a7a86', w: 128, h: 170 }), 0, 0, 0, g); break; }
    case 'card': { add(box(0.9, 0.56, 0.03), signMat([{ t: 'FREQUENT FLYER', s: 40 }, { t: o.text || '84,000 MI', c: '#20232b', s: 80 }], { bg: '#c9a44a', fg: '#3a2a22', round: 30, w: 512, h: 320 }), 0, 0, 0, g); break; }
    case 'gavel': { add(cyl(0.025, 0.025, 0.5, 8), col('#8a5a32'), 0, -0.25, 0, g); const hd = add(cyl(0.08, 0.08, 0.3, 14), col('#6a4a32'), 0, 0, 0, g); hd.rotation.z = Math.PI / 2; break; }
    case 'controllerArrow': { const sh = new THREE.Shape(); sh.moveTo(0, 0.25); sh.lineTo(0.22, 0); sh.lineTo(0.08, 0); sh.lineTo(0.08, -0.22); sh.lineTo(-0.08, -0.22); sh.lineTo(-0.08, 0); sh.lineTo(-0.22, 0); sh.closePath(); add(new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false }), col(c), 0, 0, -0.04, g, { cast: false }); break; }
    case 'x': { for (const s of [-1, 1]) add(box(0.14, 1.2, 0.08), col('#d23a3a'), 0, 0, 0, g).rotation.z = s * 0.785; break; }
    case 'check': { const a = add(box(0.14, 0.4, 0.08), col('#4ac46a'), -0.15, -0.05, 0, g); a.rotation.z = 0.785; const b = add(box(0.14, 0.8, 0.08), col('#4ac46a'), 0.12, 0.1, 0, g); b.rotation.z = -0.6; break; }
    case 'ruler': { add(box(o.len || 8, 0.06, 0.5), signMat([Array.from({ length: 16 }, (_, i) => i * 100 + 'mi').join('  ')], { bg: '#f6d34a', fg: '#20232b', w: 2048, h: 128 }), 0, 0, 0, g); break; }
    case 'plane': { const p = airliner(o.c || '#e8742c', o.c2 || '#2f9e8f', o.c2 || '#2f9e8f', o.text || 'SKYLARK'); g.add(p); break; }
    case 'seatTag': { add(box(0.5, 0.3, 0.02), signMat([o.text || '14C'], { bg: c, fg: o.fg || '#fff', round: 30, w: 256, h: 160 }), 0, 0, 0, g); break; }
    case 'banned': { add(box(2.4, 0.9, 0.1), signMat(['BANNED'], { bg: '#d23a3a', fg: '#fff', border: '#fff', bw: 24, w: 1024, h: 384 }), 0, 0, 0, g); break; }
  }
  g.traverse((m) => { if (m.isMesh) m.castShadow = o.shadow ?? true; });
  scene.add(g); return g;
}
function propsUpdate(list, zoneOrigin) {
  const seen = new Set();
  for (const o of list) {
    const key = o.id + '|' + o.type + '|' + (o.text || '') + '|' + (o.c || '') + '|' + (o.len || '');
    let m = PROP.get(key); if (!m) { m = makeProp(o); PROP.set(key, m); }
    seen.add(key); m.visible = o.vis ?? true; const z = ZONES[o.zone || 'term'].position;
    m.position.set(z.x + o.p[0], z.y + o.p[1], z.z + o.p[2]); m.rotation.set(...(o.r || [0, 0, 0])); m.scale.setScalar(o.s ?? 1); if (o.sv) m.scale.set(...o.sv);
    if (m.userData.spin) m.userData.spin.parent.rotation.y = (o.t || 0) * 12;
    if (o.billboard) m.quaternion.copy(camera.quaternion);
  }
  for (const [k, m] of PROP) if (!seen.has(k)) m.visible = false;
}

// ---------- cards (characters, unlit = faces stay pure white) ----------
const CW = 1200, CH = 2000, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.55));
class Card {
  constructor() { const c = document.createElement('canvas'); c.width = CW; c.height = CH; this.c = c; this.g = c.getContext('2d');
    this.t = new THREE.CanvasTexture(c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false; }
  draw(key, fn) { if (key === this.key) return; this.key = key; const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0); fn(g); this.t.needsUpdate = true; }
}
const cards = []; const cardFor = new Map(); let cardN = 0;
function drawActors(list) {
  for (const c of cards) { c.mesh.visible = c.blob.visible = false; c.used = false; }
  list.forEach((a) => {
    // stable card per actor id so redraws happen only when the pose changes
    let c = cardFor.get(a.id); if (!c || c.used) { c = cards.find((k) => !k.used && !k.owner) || cards[cards.push(new Card()) - 1]; c.owner = a.id; cardFor.set(a.id, c); }
    c.used = true; c.draw(a.key, a.draw); const z = ZONES[a.zone || 'term'].position;
    c.mesh.visible = true; c.mesh.position.set(z.x + a.x, z.y + a.y, z.z + a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s * (1 + (a.sq || 0)), s);
    c.mesh.rotation.set(0, Math.atan2(camera.position.x - c.mesh.position.x, camera.position.z - c.mesh.position.z), a.roll || 0);
    c.mat.opacity = a.alpha ?? 1; c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false) { c.blob.visible = true; c.blob.position.set(z.x + a.x, z.y + (a.ground ?? a.y) + 0.015, z.z + a.z); c.blob.scale.set(0.9 * s, 0.55 * s, 1); }
  });
  // release cards whose actors are gone (keeps the pool small)
  for (const [id, c] of cardFor) if (!c.used) { c.owner = null; cardFor.delete(id); c.key = ''; }
}

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const rtOut = [0, 1].map(() => new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }));
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const VS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 2.5 }, sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.2 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: VS,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){ vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.; vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01; if (card && ds > 0.) continue; if (card) ds = 1e4; vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d)); if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); }
    return e * (1. - smoothstep(60., 420., d)*.8); }
  void main(){ vec3 c = texture2D(col, vUv).rgb; float e = edgeAt(vUv, px); c = mix(c, vec3(.03,.022,.02), e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat); c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2; c = mix(c, vec3(1.), flash); gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: VS,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){ float c0 = coc(vUv); if (cinf < .5 || c0 < .6) { gl_FragColor = vec4(texture2D(src, vUv).rgb, 1.); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<40;i++){ float fi = float(i); float r = sqrt((fi+.5)/40.); float a = fi*2.39996; vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5); acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = vec4(acc/max(wsum,1e-3), 1.); }` }));
const compU = { a: { value: rtOut[0].texture }, b: { value: rtOut[1].texture }, w: { value: 0 }, blur: { value: new THREE.Vector2(0, 0) }, res: { value: new THREE.Vector2(W, H) } };
const compScene = fs(new THREE.ShaderMaterial({ uniforms: compU, vertexShader: VS,
  fragmentShader: `uniform sampler2D a, b; uniform float w; uniform vec2 blur, res; varying vec2 vUv;
  vec3 smp(vec2 uv){ return mix(texture2D(a, uv).rgb, texture2D(b, uv).rgb, w); }
  void main(){ vec3 c; if (length(blur) < .5) c = smp(vUv); else { c = vec3(0.); for (int i=0;i<16;i++){ float t = float(i)/15. - .5; c += smp(clamp(vUv + blur*t/res, 0., 1.)); } c /= 16.; }
    gl_FragColor = linearToOutputTexel(vec4(c,1.)); }` }));
compScene.children[0].material.toneMapped = false;

// ---------- per-frame ----------
const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi; sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat ?? 1.1; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000'); inkU.vig.value = L.vig ?? 0.2;
  for (const l of lamps) l.intensity = l.userData.i0 ?? (l.userData.i0 = l.intensity);
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)); skyU.sunDir.value.copy(tmpV);
}
function placeSun(focus, ext) { sun.position.copy(focus).addScaledVector(skyU.sunDir.value, 80); sun.target.position.copy(focus); const sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix(); }

function worldState(f, Wd) {
  for (const a of ANIM) a(f, Wd);
  // terminal
  const st = Wd.board; if (st && st.key !== drawBoard.key) { drawBoard.key = st.key; drawBoard(st); }
  const gs = Wd.gate || {}; const gk = JSON.stringify(gs); if (gk !== drawGate.key) { drawGate.key = gk; drawGate(gs); }
  const ks = Wd.kiosk || {}; const kk = JSON.stringify(ks); if (kk !== drawKiosk.key) { drawKiosk.key = kk; drawKiosk(ks); }
  const d = Wd.doors || 0; term.doors[0].position.z = -1.25 - d * 2.3; term.doors[1].position.z = 1.25 + d * 2.3;
  term.beltBags.forEach((b, i) => { const u = ((f * 0.022 + i * 2.1) % 12.6); b.position.set(6 - u, 0.75, -1.3); b.visible = u < 12.0; });
  term.steam.forEach((p, i) => { const u = (f * 0.02 + i * 0.25) % 1; p.position.set(1.2 + Math.sin(u * 6 + i) * 0.08, 2.0 + u * 0.9, Math.cos(u * 5) * 0.05); p.scale.setScalar(0.5 + u * 1.5); });
  const ru = f * 0.008; term.robot.position.set(-4 + Math.sin(ru) * 5, 0, 1.5 + Math.sin(ru * 2) * 2); term.robot.rotation.y = ru * 3;
  { const u = (f * 0.0016) % 1, x = -150 + u * 300; term.taxi.position.set(x, 3.75, -105); term.taxi.rotation.y = 0; }
  term.tugs.forEach((t, i) => { const u = ((f * 0.0035 + i * 0.5) % 1); t.position.set(-40 + u * 80, 0, -24 - i * 6); t.rotation.y = i ? Math.PI : 0; if (i) t.position.x = 40 - u * 80; });
  term.birds.forEach((b, i) => { const u = (f * 0.002 + i * 0.13) % 1; b.position.set(-60 + u * 140, 14 + i * 1.4 + Math.sin(f * 0.05 + i) * 0.6, -40 - i * 3); b.rotation.y = 0; b.children.forEach((w) => { if (w.userData.s) w.rotation.x = w.userData.s * (0.2 + 0.6 * Math.sin(f * 0.6 + i)); }); });
  term.cabs.forEach((t, i) => { const u = ((f * 0.006 + i * 0.33) % 1); t.position.set(35.5 + (i % 2) * 2.5, 0, 28 - u * 60); t.rotation.y = Math.PI; if (i % 2) { t.position.z = -32 + u * 60; t.rotation.y = 0; } });
  term.signpost.visible = !!Wd.signpost; if (Wd.signpost) term.signpost.rotation.y = Wd.signpost.ry || 0;
  // map
  map.clouds.forEach((c, i) => { c.position.x = -32 + ((i * 7.3 + f * 0.01 * (1 + i % 3)) % 64); });
  map.boats.forEach((b, i) => { const a = f * 0.002 + i * 1.6; b.position.set(Math.cos(a) * (36 + i * 3), -0.3, Math.sin(a) * (22 + i * 2)); b.rotation.y = -a; });
  map.mills.forEach((h, i) => { h.rotation.z = f * 0.12 + i; });
  const bd = Wd.beads || []; let n = 0; const mm = new THREE.Matrix4();
  for (const arc of bd) { const a = CITY[arc.a], b = CITY[arc.b], N = Math.round((arc.n || 40) * arc.t); for (let k = 0; k <= N && n < 600; k++) { const p = arcPt(a, b, k / (arc.n || 40), arc.h ?? 4); mm.makeScale(arc.s || 1, arc.s || 1, arc.s || 1); mm.setPosition(p[0], p[1], p[2]); map.beads.setMatrixAt(n++, mm); } }
  map.beads.count = n; map.beads.instanceMatrix.needsUpdate = true;
  const pt = Wd.toy; map.toy.visible = !!pt; if (pt) { map.toy.position.set(...pt.p); map.toy.rotation.set(...pt.r); }
  map.rivals.forEach((p, i) => { const r = (Wd.rivals || [])[i]; p.visible = !!r; if (r) { p.position.set(...r.p); p.rotation.set(...r.r); } });
  map.extraToys.forEach((p, i) => { const r = (Wd.extraToys || [])[i]; p.visible = !!r; if (r) { p.position.set(...r.p); p.rotation.set(...r.r); } });
  // cabin bins
  const bo = Wd.bins || {}; cabin.bins.forEach((b) => { const k = (b.i * 2 + (b.s > 0 ? 1 : 0)), o = bo[k] || 0; b.lid.rotation.x = b.s * o * 1.6; b.bags.forEach((bg) => (bg.visible = !(Wd.binsEmpty && Wd.binsEmpty.includes(k)))); });
  // sky
  const sp = Wd.skyPlane; skyz.plane.visible = !!sp; if (sp) { skyz.plane.position.set(...sp.p); skyz.plane.rotation.set(...sp.r); }
  skyz.puffs.forEach((c, i) => { c.position.x = -260 + ((i * 37 + f * 0.0) % 520); });
  skyz.birds.forEach((b, i) => { b.position.set(-40 + i * 6 + f * 0.05, 8 + i, -30 - i * 4); b.children.forEach((w) => { if (w.userData.s) w.rotation.x = w.userData.s * (0.2 + 0.6 * Math.sin(f * 0.5 + i)); }); });
  // hq
  hq.planes.forEach((p, i) => { const u = ((f * 0.0025 + i * 0.5) % 1); p.position.set(-180 + u * 360, -10 + u * 40 * (i ? 0.6 : 1), -160 - i * 60); p.rotation.set(0, i ? Math.PI : 0, 0.15); if (i) p.position.x = 180 - u * 360; });
  const cu = Wd.curtain || 0; hq.cpanels.forEach((pnl, k) => { pnl.position.x = (-3 + k * 0.67) * (1 - cu * 0.95) + (k < 5 ? -1 : 1) * cu * 0.4 - (k < 5 ? cu * 3.2 : -cu * 3.2) * 0.25; pnl.position.y = -1.5 + cu * 0.0; pnl.rotation.y = Math.sin(f * 0.05 + k) * 0.08 * (1 - cu); });
  hq.curtain.visible = cu < 0.995; hq.needle.rotation.z = (0.9 - (Wd.meter || 0) * 1.8);
  hq.globe.rotation.y = f * 0.01; hq.bulb.visible = (Wd.meter || 0) > 0.8 ? (f % 8 < 4) : true;
  // court
  (court.flag || []).forEach((fl, i) => { fl.rotation.y = Math.sin(f * 0.08 + i) * 0.15; });
  court.motes.forEach((m, i) => { m.position.y = 1 + ((i * 0.37 + f * 0.003) % 1) * 4; m.position.x = -6 + (i % 5) * 0.5 + Math.sin(f * 0.02 + i) * 0.3; });
}

function renderLayer(f, sh, out) {
  const L = S.lightAt(f, sh), C = S.camAt(f, sh), Wd = S.worldAt(f, sh), D = S.dofAt(f, sh, C);
  applyLight(L); const ZO = ZONES[sh.zone].position;
  camera.position.set(C.pos[0] + ZO.x, C.pos[1] + ZO.y, C.pos[2] + ZO.z); camera.up.set(0, 1, 0); camera.lookAt(C.look[0] + ZO.x, C.look[1] + ZO.y, C.look[2] + ZO.z); camera.rotateZ(rx(C.roll || 0)); camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  worldState(f, Wd);
  placeSun(new THREE.Vector3(...(C.shadowAt || C.look)).add(ZO), L.shadowExt || 16);
  propsUpdate(S.propsAt(f, sh), null);
  drawActors(S.actorsAt(f, sh, T));
  sky.position.copy(camera.position);
  for (const c of clouds) { c.position.set(camera.position.x + Math.cos(c.userData.a + f * 0.0002) * c.userData.d, camera.position.y * 0 + c.userData.h, camera.position.z + Math.sin(c.userData.a + f * 0.0002) * c.userData.d); c.quaternion.copy(camera.quaternion); }
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.autoUpdate = true;
  inkU.flash.value = C.flash || 0; renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(out); renderer.render(dofScene, fsCam);
}
const swapForNd = (on) => { scene.traverse((o) => { if (!o.isMesh && !o.isInstancedMesh) return;
  if (on) { o.userData.mat0 = o.material; if (o.userData.ndSkip || o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; } o.material = o.userData.nd || ndMat; }
  else { o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; } } }); };

window.renderFrame = (f) => {
  const layers = S.layersAt(f); // [{sh, w}]
  renderLayer(f, layers[0].sh, rtOut[0]);
  if (layers[1]) renderLayer(f, layers[1].sh, rtOut[1]);
  compU.w.value = layers[1] ? layers[1].w : 0; const bl = S.blurAt ? S.blurAt(f) : [0, 0]; compU.blur.value.set(bl[0], bl[1]);
  renderer.setRenderTarget(null); renderer.render(compScene, fsCam);
  return true;
};
window.TOTAL = S.TOTAL; window.SHOTS = S.SHOTS;
window.ready = true;
