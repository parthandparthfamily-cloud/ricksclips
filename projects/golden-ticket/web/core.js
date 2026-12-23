// Engine core: renderer, toon materials, ink + AO + DOF + transition post, 3D text, FX pools, character cards.
import * as THREE from './lib/three.module.js';
import opentype from './lib/opentype.module.js';
import { rick } from './toon.js';
export { THREE };
export const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const LOW = new URLSearchParams(location.search).get('s'); // render scale for previews
export const RS = LOW ? +LOW : 1; const RW = Math.round(W * RS), RH = Math.round(H * RS);
canvas.width = RW; canvas.height = RH;
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(RW, RH, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
export const scene = new THREE.Scene(); scene.matrixWorldAutoUpdate = true;
export const camera = new THREE.PerspectiveCamera(40, W / H, 0.06, 1500);
export const rad = (a) => a * Math.PI / 180;

// ---------- math ----------
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const ramp = (t, a, b) => clamp((t - a) / (b - a));
export const E = {
  lin: (t) => clamp(t), smooth: (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); },
  out: (t) => 1 - Math.pow(1 - clamp(t), 3), out5: (t) => 1 - Math.pow(1 - clamp(t), 5), in: (t) => Math.pow(clamp(t), 3), in2: (t) => clamp(t) ** 2,
  back: (t, s = 1.9) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; },
  bounce: (t) => { t = clamp(t); const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; },
};
export const rng = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- fonts ----------
const FF = { lilita: 'LilitaOne.ttf', slab: 'alfa-slab-one-latin-400.woff', bungee: 'bungee-latin-400.woff', capra: 'caprasimo-latin-400.woff', fig: 'figtree-latin-700.woff', figb: 'figtree-latin-900.woff', marker: 'permanent-marker-latin-400.woff', rye: 'rye-latin-400.woff', type: 'special-elite-latin-400.woff', vt: 'vt323-latin-400.woff' };
await Promise.all(Object.entries(FF).map(async ([n, f]) => { const ff = new FontFace(n, `url(fonts/${f})`); await ff.load(); document.fonts.add(ff); }));
const otf = {}, ccw = {}; for (const n of ['lilita', 'slab', 'capra', 'figb']) otf[n] = opentype.parse(await (await fetch('fonts/' + FF[n])).arrayBuffer());

// ---------- materials ----------
const grad = (() => { const v = [96, 104, 150, 214, 244, 255, 255, 255], d = new Uint8Array(v.length * 4); v.forEach((x, i) => { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = x; d[i * 4 + 3] = 255; }); const t = new THREE.DataTexture(d, v.length, 1); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
const mc = new Map();
export const mat = (color, o = {}) => { const k = color + JSON.stringify(o); if (!mc.has(k)) mc.set(k, new THREE.MeshToonMaterial({ gradientMap: grad, color, ...o })); return mc.get(k); };
export const glow = (color, k = 1, o = {}) => { const key = 'g' + color + k + JSON.stringify(o); if (!mc.has(key)) { const m = new THREE.MeshBasicMaterial({ color, ...o }); m.color.multiplyScalar(k); mc.set(key, m); } return mc.get(key); };
export const glass = (color = '#cfeaff', op = 0.22) => { const k = 'gl' + color + op; if (!mc.has(k)) mc.set(k, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false })); return mc.get(k); };
export const tex = (c, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
export const texm = (c, rx = 1, ry = 1, o = {}) => new THREE.MeshToonMaterial({ gradientMap: grad, map: tex(c, rx, ry), ...o });
export const texb = (c, o = {}) => new THREE.MeshBasicMaterial({ map: tex(c), ...o }); // unlit (screens, neon)

// ---------- normal/depth contract for ink ----------
const ndMat = new THREE.ShaderMaterial({ side: THREE.DoubleSide,
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normal; vec4 p = vec4(position,1.);
    #ifdef USE_INSTANCING
      p = instanceMatrix*p; n = mat3(instanceMatrix)*n;
    #endif
    vN = normalize(normalMatrix*n); vec4 mv = modelViewMatrix*p; vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }` });
const cardNd = (map) => new THREE.ShaderMaterial({ uniforms: { map: { value: map } }, side: THREE.DoubleSide,
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }` });

// ---------- geometry helpers ----------
export const grp = (p, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; if (p) p.add(g); return g; };
export const put = (p, geo, m, x = 0, y = 0, z = 0, o = {}) => {
  const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); if (o.s) Array.isArray(o.s) ? me.scale.set(...o.s) : me.scale.setScalar(o.s);
  me.castShadow = o.cast ?? true; me.receiveShadow = o.recv ?? true; if (o.noink || m.transparent) me.userData.ndSkip = true; if (o.order) me.renderOrder = o.order; p.add(me); return me;
};
const gc = new Map(); const G = (k, f) => { if (!gc.has(k)) gc.set(k, f()); return gc.get(k); };
/** box; o.t = metres per texture tile (world-scaled uv) */
export const boxG = (w, h, d, t) => G(`b${w},${h},${d},${t}`, () => { const g = new THREE.BoxGeometry(w, h, d); if (t) { const uv = g.attributes.uv, D = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * D[f][0] / t, uv.getY(i) * D[f][1] / t); } } return g; });
export const bx = (p, w, h, d, m, x, y, z, o = {}) => put(p, boxG(w, h, d, o.t), m, x, y, z, o);
export const cyl = (p, r1, r2, h, m, x, y, z, o = {}) => put(p, G(`c${r1},${r2},${h},${o.n || 20},${o.open || 0}`, () => new THREE.CylinderGeometry(r1, r2, h, o.n || 20, 1, !!o.open)), m, x, y, z, o);
export const sph = (p, r, m, x, y, z, o = {}) => put(p, G(`s${r},${o.n || 20}`, () => new THREE.SphereGeometry(r, o.n || 20, Math.round((o.n || 20) * .7))), m, x, y, z, o);
export const dome = (p, r, m, x, y, z, o = {}) => put(p, G(`d${r}`, () => new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2)), m, x, y, z, o);
export const tor = (p, r, t, m, x, y, z, o = {}) => put(p, G(`t${r},${t},${o.arc || 0}`, () => new THREE.TorusGeometry(r, t, 10, 36, o.arc || Math.PI * 2)), m, x, y, z, o);
export const pln = (p, w, h, m, x, y, z, o = {}) => put(p, G(`p${w},${h},${o.t}`, () => { const g = new THREE.PlaneGeometry(w, h); if (o.t) { const uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) * w / o.t, uv.getY(i) * h / o.t); } return g; }), m, x, y, z, { cast: false, ...o });
export const flr = (p, w, d, m, x = 0, y = 0, z = 0, o = {}) => pln(p, w, d, m, x, y, z, { rx: -Math.PI / 2, ...o });
/** rounded box */
export const rbG = (w, h, d, r = .06, b = .02) => G(`r${w},${h},${d},${r},${b}`, () => { const x = -w / 2 + b, y = -h / 2 + b, W_ = w - 2 * b, H_ = h - 2 * b; r = Math.min(r, W_ / 2, H_ / 2); const s = new THREE.Shape(); s.moveTo(x + r, y); s.lineTo(x + W_ - r, y); s.quadraticCurveTo(x + W_, y, x + W_, y + r); s.lineTo(x + W_, y + H_ - r); s.quadraticCurveTo(x + W_, y + H_, x + W_ - r, y + H_); s.lineTo(x + r, y + H_); s.quadraticCurveTo(x, y + H_, x, y + H_ - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 5 }); g.translate(0, 0, -d / 2 + b); return g; });
export const rb = (p, w, h, d, m, x, y, z, o = {}) => put(p, rbG(w, h, d, o.r ?? .06, o.b ?? .02), m, x, y, z, o);
export const ext = (p, pts, depth, m, x, y, z, o = {}) => { const s = new THREE.Shape(); pts.forEach(([a, b], i) => i ? s.lineTo(a, b) : s.moveTo(a, b)); s.closePath(); return put(p, new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: !!o.bev, bevelSize: o.bev || 0, bevelThickness: o.bev || 0, bevelSegments: 1 }), m, x, y, z, o); };
export const tube = (p, pts, r, m, o = {}) => put(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), !!o.closed), o.seg || 40, r, 8, !!o.closed), m, 0, 0, 0, o);
/** many copies of one geometry: list of {p:[x,y,z], r:[rx,ry,rz], s, c} */
export const inst = (p, geo, m, list, o = {}) => { const im = new THREE.InstancedMesh(geo, m, list.length), q = new THREE.Object3D(), c = new THREE.Color(); list.forEach((e, i) => { q.position.set(...e.p); q.rotation.set(...(e.r || [0, 0, 0])); Array.isArray(e.s) ? q.scale.set(...e.s) : q.scale.setScalar(e.s ?? 1); q.updateMatrix(); im.setMatrixAt(i, q.matrix); if (e.c) im.setColorAt(i, c.set(e.c)); }); im.castShadow = o.cast ?? true; im.receiveShadow = true; im.frustumCulled = false; if (o.noink) im.userData.ndSkip = true; p.add(im); return im; };

// ---------- 3D text ----------
const isCCW = (n) => { if (n in ccw) return ccw[n]; let best = 0, cur = [], end = () => { let a = 0; cur.forEach(([x, y], i) => { const [u, v] = cur[(i + 1) % cur.length]; a += x * v - u * y; }); if (Math.abs(a) > Math.abs(best)) best = a; }; for (const c of otf[n].charToGlyph('o').getPath(0, 0, 100).commands) { if (c.type === 'M') { if (cur.length) end(); cur = []; } if (c.x !== undefined) cur.push([c.x, -c.y]); } end(); return (ccw[n] = best > 0); };
export const textG = (str, size = 1, depth = .2, font = 'lilita', bev = .02, sp = 0) => G(`T${str},${size},${depth},${font},${bev},${sp}`, () => {
  const f = otf[font], sp_ = new THREE.ShapePath(); let x = 0;
  for (const ch of str) { const gl = f.charToGlyph(ch); for (const c of gl.getPath(x, 0, size).commands) { if (c.type === 'M') sp_.moveTo(c.x, -c.y); else if (c.type === 'L') sp_.lineTo(c.x, -c.y); else if (c.type === 'Q') sp_.quadraticCurveTo(c.x1, -c.y1, c.x, -c.y); else if (c.type === 'C') sp_.bezierCurveTo(c.x1, -c.y1, c.x2, -c.y2, c.x, -c.y); } x += gl.advanceWidth / f.unitsPerEm * size + sp; }
  for (const s of sp_.subPaths) s.autoClose = false;
  const g = new THREE.ExtrudeGeometry(sp_.toShapes(isCCW(font)), { depth, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 1, curveSegments: 6 });
  g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -depth / 2); g.userData.w = b.max.x - b.min.x; g.userData.h = b.max.y - b.min.y; return g; });
export const txt = (p, str, size, m, x, y, z, o = {}) => put(p, textG(str, size, o.d ?? size * .2, o.font || 'lilita', o.b ?? size * .02, o.sp || 0), m, x, y, z, o);

// ---------- painted canvas + signs ----------
export const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); return c; };
/** auto-fit text lines into a box */
export const fitText = (g, lines, x, y, w, h, o = {}) => {
  const L = lines.map((l) => (typeof l === 'string' ? { t: l } : l)), tot = L.reduce((a, l) => a + (l.k || 1), 0); let yy = y; g.textAlign = o.align || 'center'; g.textBaseline = 'middle';
  for (const l of L) { const lh = h * (l.k || 1) / tot; let sz = lh * .86; g.font = `${sz}px ${l.font || o.font || 'lilita'}`; const mw = g.measureText(l.t).width; if (mw > w) { sz *= w / mw; g.font = `${sz}px ${l.font || o.font || 'lilita'}`; } g.fillStyle = l.c || o.c || '#1c1520'; const xx = o.align === 'left' ? x : x + w / 2; if (l.out) { g.strokeStyle = l.out; g.lineWidth = sz * .14; g.lineJoin = 'round'; g.strokeText(l.t, xx, yy + lh / 2); } g.fillText(l.t, xx, yy + lh / 2); yy += lh; }
};
export const age = (g, w, h, n = 60, seed = 3, a = .1) => { const r = rng(seed); for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${r() < .5 ? '60,35,20' : '255,250,235'},${r() * a})`; g.beginPath(); g.ellipse(r() * w, r() * h, 4 + r() * w * .08, 3 + r() * h * .05, r() * 3, 0, 7); g.fill(); } };
/** physical sign: framed board with painted face. returns group */
export const sign = (p, lines, w, h, x, y, z, o = {}) => {
  const g = grp(p, x, y, z, o.ry || 0); g.rotation.x = o.rx || 0; g.rotation.z = o.rz || 0; const R = 260, d = o.d ?? .06;
  const c = cv(Math.min(1600, w * R * (o.res || 1)), Math.min(1600, w * R * (o.res || 1)) * h / w, (q, W_, H_) => { q.fillStyle = o.bg || '#fff6df'; q.fillRect(0, 0, W_, H_); if (o.paint) o.paint(q, W_, H_); if (o.border) { q.strokeStyle = o.border; q.lineWidth = H_ * .035; const m = H_ * .055; q.strokeRect(m, m, W_ - 2 * m, H_ - 2 * m); } const m = o.pad ?? .13; fitText(q, lines, W_ * m * .7, H_ * m, W_ * (1 - 1.4 * m), H_ * (1 - 2 * m), o); if (o.age !== 0) age(q, W_, H_, 40, 5, o.age ?? .07); });
  if (o.frame !== null) rb(g, w + .1, h + .1, d, mat(o.frame || '#5a3a26'), 0, 0, 0, { r: o.r ?? .05 });
  const f = pln(g, w, h, o.lit ? texb(c) : texm(c), 0, 0, d / 2 + .006); g.userData.face = f; return g;
};

// ---------- lights ----------
export const hemi = new THREE.HemisphereLight('#fff', '#fff', 1); scene.add(hemi);
export const sun = new THREE.DirectionalLight('#fff', 2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 3; scene.add(sun, sun.target);
export const pts = [0, 1, 2].map(() => { const l = new THREE.PointLight('#fff', 0, 10, 1.6); scene.add(l); return l; });
scene.fog = new THREE.Fog('#fff', 40, 600);
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, stars: { value: 0 }, t: { value: 0 } };
export const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor; uniform float stars, t; varying vec3 vP; float h1(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .6)); if(vP.y<0.) c = mix(hor, top, stars*pow(-vP.y,.6));
      if(stars>0.){ vec3 q = vP*70.; vec3 i=floor(q), f=fract(q)-.5; float r=h1(i); if(r>.9){ float tw=.6+.4*sin(t*3.+r*90.); c += stars*tw*smoothstep(.22,.04,length(f))*vec3(1.,.96,.86); } }
      gl_FragColor = vec4(c,1.); }` }));
sky.userData.sky = true; sky.frustumCulled = false; scene.add(sky);

// ---------- FX pools (all real 3D, inked, instanced) ----------
const pools = {}; const ob = new THREE.Object3D(), oc = new THREE.Color();
const pool = (name, geo, m, n, o = {}) => { const im = new THREE.InstancedMesh(geo, m, n); im.count = 0; im.frustumCulled = false; im.castShadow = o.cast ?? true; im.receiveShadow = false; if (o.noink) im.userData.ndSkip = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < n; i++) im.setColorAt(i, oc.set('#fff')); scene.add(im); pools[name] = { im, n: 0, max: n }; };
const heartShape = (() => { const s = new THREE.Shape(); s.moveTo(0, -.5); s.bezierCurveTo(-.15, -.3, -.55, -.1, -.5, .22); s.bezierCurveTo(-.45, .5, -.1, .52, 0, .24); s.bezierCurveTo(.1, .52, .45, .5, .5, .22); s.bezierCurveTo(.55, -.1, .15, -.3, 0, -.5); return s; })();
const billC = cv(256, 112, (g, w, h) => { g.fillStyle = '#9ccf86'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3f7a46'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#5f9f5c'; g.beginPath(); g.ellipse(w / 2, h / 2, 34, 38, 0, 0, 7); g.fill(); g.fillStyle = '#e9f6d8'; g.font = '56px lilita'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', w / 2, h / 2 + 3); g.font = '30px lilita'; g.fillStyle = '#2f6a3c'; g.fillText('100', 40, 30); g.fillText('100', w - 40, h - 28); });
const bend = (g, k) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, p.getZ(i) + k * Math.sin(x * 9)); } g.computeVertexNormals(); return g; };
export const billMat = texm(billC, 1, 1, { side: THREE.DoubleSide });
const stackSide = cv(128, 64, (g) => { g.fillStyle = '#dcebc6'; g.fillRect(0, 0, 128, 64); g.strokeStyle = '#8fb07a'; g.lineWidth = 2; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, i * 5.4 + 2); g.lineTo(128, i * 5.4 + 3); g.stroke(); } g.fillStyle = '#f3e3b0'; g.fillRect(50, 0, 28, 64); });
const stackTop = cv(256, 112, (g) => { g.drawImage(billC, 0, 0); g.fillStyle = '#f3e3b0'; g.fillRect(104, 0, 48, 112); g.fillStyle = '#a5772e'; g.font = '26px lilita'; g.textAlign = 'center'; g.fillText('$10K', 128, 64); });
export const stackMats = [stackSide, stackSide, stackTop, stackTop, stackSide, stackSide].map((c) => texm(c));
export const stackG = new THREE.BoxGeometry(.36, .1, .17);
pool('coin', new THREE.CylinderGeometry(.09, .09, .022, 18), mat('#e8a52c'), 500);
pool('bill', bend(new THREE.BoxGeometry(.3, .13, .004, 8, 1, 1), .018), billMat, 500);
pool('paper', bend(new THREE.BoxGeometry(.21, .29, .004, 6, 1, 1), .02), mat('#ffffff', { side: 2 }), 300);
pool('heart', new THREE.ExtrudeGeometry(heartShape, { depth: .22, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2 }), mat('#ffffff'), 120);
pool('puff', new THREE.SphereGeometry(.5, 16, 12), mat('#ffffff'), 260);
pool('star', (() => { const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 2, r = i % 2 ? .13 : .5; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: .06, bevelEnabled: true, bevelSize: .02, bevelThickness: .03, bevelSegments: 1 }); })(), glow('#ffffff', 1), 160, { cast: false });
pool('conf', new THREE.BoxGeometry(.07, .1, .012), mat('#ffffff'), 400);
pool('ball', new THREE.SphereGeometry(.5, 12, 8), mat('#ffffff'), 300);
pool('snow', new THREE.SphereGeometry(.5, 6, 5), glow('#ffffff', 1), 500, { cast: false, noink: true });
pool('drop', (() => { const g = new THREE.SphereGeometry(.5, 10, 8); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0) { p.setX(i, p.getX(i) * (1 - y * 1.5)); p.setZ(i, p.getZ(i) * (1 - y * 1.5)); p.setY(i, y * 1.7); } } return g; })(), mat('#7cc9f5'), 60);
pool('ray', new THREE.BoxGeometry(1, .06, .06), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8, depthWrite: false, fog: false }), 160, { cast: false, noink: true });
pool('stack', stackG, stackMats, 420);
pool('box', new THREE.BoxGeometry(1, 1, 1), mat('#ffffff'), 200);
const NEAR = { paper: 1.5, bill: 1.3, conf: 1.1, coin: 1.2, puff: .9, snow: 1.4, heart: 1.3, star: .9, drop: .8 };
export const FX = {
  cam: null, begin() { for (const k in pools) pools[k].n = 0; for (const k in props) props[k].visible = false; },
  end() { for (const k in pools) { const p = pools[k]; p.im.count = p.n; p.im.visible = p.n > 0; p.im.instanceMatrix.needsUpdate = true; p.im.instanceColor.needsUpdate = true; } },
  add(k, pos, rot = [0, 0, 0], s = 1, c = '#ffffff') { const p = pools[k]; if (p.n >= p.max || s === 0) return; if (NEAR[k] && FX.cam) { const d = Math.hypot(pos[0] - FX.cam[0], pos[1] - FX.cam[1], pos[2] - FX.cam[2]), q = clamp((d - NEAR[k]) / (NEAR[k] * .6)); if (q <= 0) return; if (q < 1) s = Array.isArray(s) ? s.map((v) => v * q) : s * q; } ob.position.set(...pos); ob.rotation.set(...rot); Array.isArray(s) ? ob.scale.set(...s) : ob.scale.setScalar(s); ob.updateMatrix(); p.im.setMatrixAt(p.n, ob.matrix); p.im.setColorAt(p.n, oc.set(c)); p.n++; },
  /** burst of n items flying out from pos and falling. t = seconds since burst */
  burst(k, pos, t, n, o = {}) { if (t < 0 || t > (o.life || 1.5)) return; const g = o.g ?? 6, v = o.v || 3, cs = o.cols || ['#ffffff']; for (let i = 0; i < n; i++) { const r = (j) => hash(i * 7.13 + j * 3.7 + (o.seed || 0)); const a = r(1) * 6.283, up = lerp(o.up?.[0] ?? .4, o.up?.[1] ?? 1, r(2)), sp = v * (.5 + .5 * r(3)); const p = [pos[0] + Math.cos(a) * sp * (o.sx ?? .6) * t, pos[1] + up * v * t - .5 * g * t * t, pos[2] + Math.sin(a) * sp * (o.sz ?? .6) * t]; if (o.floor !== undefined && p[1] < o.floor) p[1] = o.floor + r(4) * .03; FX.add(k, p, [t * 9 * r(5) + i, t * 8 * r(6), t * 7 * r(7)], (o.s || 1) * (o.shrink ? 1 - t / (o.life || 1.5) : 1), cs[i % cs.length]); } },
  /** items raining in a box volume, looping */
  rain(k, t, n, lo, hi, o = {}) { const cs = o.cols || ['#ffffff'], H_ = hi[1] - lo[1]; for (let i = 0; i < n; i++) { const r = (j) => hash(i * 5.31 + j * 2.9 + (o.seed || 0)); const sp = (o.v || 1) * (.7 + .6 * r(1)), y = hi[1] - ((t * sp + r(2) * H_) % H_); FX.add(k, [lerp(lo[0], hi[0], r(3)) + Math.sin(t * 2 + i) * (o.sway ?? .15), y, lerp(lo[2], hi[2], r(4))], o.spin === 0 ? [0, 0, 0] : [t * 3 * r(5) + i, t * 2.5 * r(6) + i, t * 2 * r(7)], (o.s || 1) * (.7 + .6 * r(8)), cs[i % cs.length]); } },
  /** cartoon dust/smoke puff ring */
  puff(pos, t, o = {}) { const L = o.life || .55; if (t < 0 || t > L) return; const k = t / L, n = o.n || 9; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + (o.seed || 0), r = (o.r || .5) * E.out(k); FX.add('puff', [pos[0] + Math.cos(a) * r, pos[1] + (o.up || .2) * E.out(k) + .06 * Math.sin(i * 3), pos[2] + Math.sin(a) * r * .6], [0, 0, 0], (o.s || .28) * .62 * Math.sin(Math.PI * Math.min(1, k * .85 + .15)) * (.7 + .5 * hash(i)), o.c || '#f4ede2'); } },
  /** twinkle stars around a point */
  twinkle(pos, t, n, r, o = {}) { for (let i = 0; i < n; i++) { const ph = (t * (o.v || 1.4) + hash(i + (o.seed || 0))) % 1, a = hash(i * 3 + Math.floor(t * (o.v || 1.4) + hash(i + (o.seed || 0))) * 7) * 6.283, q = r * (.5 + .5 * hash(i * 9)); FX.add('star', [pos[0] + Math.cos(a) * q, pos[1] + Math.sin(a) * q * (o.ky || 1), pos[2] + (o.dz || 0) + .1 * Math.sin(i)], [0, 0, ph * 1.2], (o.s || .16) * Math.sin(Math.PI * ph), o.c || '#fff3b0'); } },
};
const props = {};
/** one-off prop, visible only in the frame that asks for it */
export const prop = (key, make, pos, rot, s) => { let p = props[key]; if (!p) { p = props[key] = make(); scene.add(p); } p.visible = true; if (pos) p.position.set(...pos); if (rot) p.rotation.set(...rot); if (s !== undefined) Array.isArray(s) ? p.scale.set(...s) : p.scale.setScalar(s); return p; };
export const text3 = (str, size, color, pos, rot = [0, 0, 0], s = 1, o = {}) => prop('t' + str + size + color + (o.key || ''), () => { const g = new THREE.Group(); txt(g, str, size, o.glow ? glow(color, o.glow) : mat(color), 0, 0, 0, o); return g; }, pos, rot, s);

// ---------- character cards ----------
const DW = 800, DH = 1160, PXM = 1000 / 2.25, RK = 1.2; // design px, px per metre, rick unit -> design px
const cardG = (oy) => { const g = new THREE.PlaneGeometry(DW / PXM, DH / PXM); g.translate(0, (oy - DH / 2) / PXM, 0); return g; };
const standG = cardG(1120), sitG = cardG(860);
const blobTex = tex(cv(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(20,12,30,.6)'); r.addColorStop(.55, 'rgba(20,12,30,.35)'); r.addColorStop(1, 'rgba(20,12,30,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }));
class Card {
  constructor() { this.c = document.createElement('canvas'); this.g = this.c.getContext('2d'); this.res = 0;
    this.mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: .02, side: THREE.DoubleSide, fog: false }); this.nd = cardNd(null);
    this.mesh = new THREE.Mesh(standG, this.mat); this.mesh.userData.nd = this.nd; this.mesh.castShadow = true; this.dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: .5, side: THREE.DoubleSide }); this.mesh.customDepthMaterial = this.dm;
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false })); this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1; scene.add(this.mesh, this.blob); this.key = ''; }
  size(res) { if (res === this.res) return; this.res = res; this.c.width = Math.round(DW * res); this.c.height = Math.round(DH * res); if (this.t) this.t.dispose(); const t = this.t = new THREE.CanvasTexture(this.c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2; this.mat.map = t; this.nd.uniforms.map.value = t; this.dm.map = t; this.mat.needsUpdate = this.dm.needsUpdate = true; this.key = ''; }
  draw(key, fn, oy) { if (key === this.key) return; this.key = key; const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.c.width, this.c.height); g.setTransform(this.res, 0, 0, this.res, 0, 0); g.translate(DW / 2, oy); g.scale(RK, RK); fn(g); this.t.needsUpdate = true; }
}
const cards = []; const TIER = [.35, .6, 1, 1.6, 2.4];
export const drawActors = (list) => {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; }); const v = new THREE.Vector3(), vd = new THREE.Vector3(); camera.getWorldDirection(vd);
  let n = 0; for (const a of list) {
    if (!a || a.hide) continue; const s = a.s || 1; v.set(a.p[0], a.p[1] + .8 * s, a.p[2]).sub(camera.position); const d = v.dot(vd); if (d < .12) continue;
    // frustum cull (generous)
    const half = d * Math.tan(rad(camera.fov / 2)), rt = v.clone().cross(vd).length(); if (rt > half * 1.2 + 1.6 * s) continue;
    const c = cards[n] || (cards[n] = new Card()); n++; const want = RH / (2 * d * Math.tan(rad(camera.fov / 2))) * s / PXM; c.size(TIER.find((x) => x >= want * .92) || TIER[TIER.length - 1]);
    const sit = a.o.pose === 'sit', oy = sit ? 860 : 1120; c.mesh.geometry = sit ? sitG : standG;
    c.draw(a.who.id + JSON.stringify(a.o) + (a.k || ''), (g) => { if (a.pre) a.pre(g); rick(g, a.who, a.o); if (a.post) a.post(g); }, oy);
    c.mesh.visible = true; c.mesh.position.set(...a.p); const sq = a.sq || 0; c.mesh.scale.set(s * (1 + sq) * (a.flip ? -1 : 1), s * (1 - sq), s);
    c.mesh.rotation.order = 'YXZ'; c.mesh.rotation.set(a.pitch || 0, a.ry ?? Math.atan2(camera.position.x - a.p[0], camera.position.z - a.p[2]) + (a.yaw || 0), a.roll || 0); c.mesh.castShadow = a.shadow !== false; c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && !sit) { c.blob.visible = true; c.blob.position.set(a.p[0], (a.gy ?? a.p[1]) + .015, a.p[2]); const bs = s * (1 - clamp((a.p[1] - (a.gy ?? a.p[1])) * .5, 0, .7)); c.blob.scale.set(.95 * bs, .5 * bs, 1); }
  }
};

// ---------- post ----------
const RT = (o = {}) => new THREE.WebGLRenderTarget(RW, RH, { type: THREE.HalfFloatType, ...o });
const rtColor = RT({ samples: 4 }), rtNd = RT({ minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), rtInk = RT(), rtOut = [RT(), RT()];
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2); const fs = (m) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, m)); return s; };
const VS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(RW, RH) }, px: { value: 2.5 * RS }, sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: .22 }, flash: { value: 0 }, foc: { value: 1 }, ao: { value: .55 }, inkc: { value: new THREE.Color('#1a1016') } };
const inkS = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: VS, fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash, foc, ao; uniform vec3 lift, gain, inkc; varying vec2 vUv;
  void main(){ vec3 c = texture2D(col, vUv).rgb; vec4 q = texture2D(nd, vUv); float card = dot(q.rgb,q.rgb) < .01 ? 1. : 0.; 
    if (card < .5) { float d = q.a; vec3 n = q.rgb*2.-1.; float e = 0., rr = px*clamp(7./d, .6, 1.3);
      for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.; vec4 s = texture2D(nd, vUv+vec2(cos(a), sin(a))*rr*k/res); float ds = s.a; bool cd = dot(s.rgb,s.rgb) < .01; if (cd && ds > 0.) continue; if (cd) ds = 1e4; vec3 ns = s.rgb*2.-1.;
        e = max(e, smoothstep(.008, .024, (ds-d)/d)); if (!cd && abs(ds-d)/d < .06) e = max(e, smoothstep(.86, .7, dot(n,ns))*.85); }
      e *= 1. - smoothstep(60., 320., d)*.85;
      float o = 0.; float R = clamp(.42*foc/d, 3., 120.); 
      for (int i=0;i<10;i++){ float a = float(i)*2.39996+.5, r = R*sqrt((float(i)+.6)/10.); float ds = texture2D(nd, vUv+vec2(cos(a), sin(a))*r/res).a; if (ds<=0.) continue; float dd = d-ds; o += smoothstep(.03,.12,dd)*(1.-smoothstep(.5,1.1,dd)); }
      c *= 1. - ao*pow(o/10., .85)*vec3(.8,.92,.78);
      c = mix(c, inkc*.35, e); float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat)*gain + lift; }
    vec2 v = vUv-.5; c *= 1. - vig*dot(v*vec2(1.,.75), v*vec2(1.,.75))*2.; c = mix(c, vec3(1.), flash); gl_FragColor = vec4(max(c,0.),1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(RW, RH) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofS = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: VS, fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; float s = k > 0. ? max(k-.04,0.) : max(-k-.04,0.); return k > 0. ? cinf*s : min(s*cinf*near, cinf*1.5); }
  void main(){ float c0 = coc(vUv); if (cinf < .4 || c0 < .6) { gl_FragColor = vec4(texture2D(src, vUv).rgb, 1.); return; }
    vec3 acc = vec3(0.); float ws = 0.; for (int i=0;i<36;i++){ float fi = float(i), r = sqrt((fi+.5)/36.), a = fi*2.39996; vec2 o = vec2(cos(a), sin(a))*r*c0/res; float w = smoothstep(r*c0-1.5, r*c0+.5, coc(vUv+o)+.5); acc += texture2D(src, vUv+o).rgb*w; ws += w; }
    gl_FragColor = vec4(acc/max(ws,1e-3), 1.); }` }));
const cmpU = { a: { value: null }, b: { value: null }, k: { value: 0 }, bl: { value: new THREE.Vector2() }, zm: { value: 0 }, iris: { value: new THREE.Vector4(0, 0, 0, 0) }, irisHeart: { value: 0 }, asp: { value: H / W } };
const cmpS = fs(new THREE.ShaderMaterial({ uniforms: cmpU, vertexShader: VS, fragmentShader: `uniform sampler2D a, b; uniform float k, zm, asp, irisHeart; uniform vec2 bl; uniform vec4 iris; varying vec2 vUv;
  vec3 smp(sampler2D s, vec2 uv){ if (dot(bl,bl) < 1e-8 && abs(zm) < 1e-4) return texture2D(s, uv).rgb; vec3 c = vec3(0.); for (int i=0;i<18;i++){ float f = (float(i)+.5)/18.-.5; vec2 u = uv + bl*f + (uv-.5)*zm*f; c += texture2D(s, clamp(u, .001, .999)).rgb; } return c/18.; }
  void main(){ vec3 c;
    if (iris.w > 0.) { vec2 p = (vUv-iris.xy)*vec2(1.,asp); float r = iris.z, d; if (irisHeart > .5) { vec2 q = p/max(r,1e-4)*1.15; q.y = q.y*1.05 + .1; float x = abs(q.x); d = length(q - vec2(0., .55*sqrt(x)*1.0)) - .85; d *= r; } else d = length(p)-r; float rim = .02; vec3 A = smp(a, vUv), B = smp(b, vUv); c = d < 0. ? B : (d < rim ? mix(vec3(.02,.01,.02), vec3(1.,.42,.02), step(rim*.3,d)*step(d,rim*.75)) : A); }
    else if (k <= 0.) c = smp(a, vUv); else if (k >= 1.) c = smp(b, vUv); else c = mix(smp(a, vUv), smp(b, vUv), k);
    gl_FragColor = linearToOutputTexel(vec4(c, 1.)); }` }));
const setLight = (L, look) => {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi; sun.color.set(L.sun); sun.intensity = L.sunI; scene.fog.color.set(L.fog); scene.fog.near = L.fogN ?? 40; scene.fog.far = L.fogF ?? 400;
  skyU.top.value.set(L.top); skyU.hor.value.set(L.hor); skyU.stars.value = L.stars || 0; inkU.sat.value = L.sat ?? 1.08; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000'); inkU.vig.value = L.vig ?? .22; inkU.ao.value = L.ao ?? .55;
  const az = rad(L.az), el = rad(L.el), dir = new THREE.Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)); const f = new THREE.Vector3(...(L.at || look)); sun.position.copy(f).addScaledVector(dir, L.dist || 60); sun.target.position.copy(f); const ex = L.ext || 9, sc = sun.shadow.camera; sc.left = -ex; sc.right = ex; sc.top = ex; sc.bottom = -ex; sc.near = 1; sc.far = (L.dist || 60) * 2.2; sc.updateProjectionMatrix(); sun.castShadow = L.shadow !== false;
  pts.forEach((p, i) => { const q = (L.pts || [])[i]; if (q) { p.position.set(...q.p); p.color.set(q.c); p.intensity = q.i; p.distance = q.d || 8; } else p.intensity = 0; });
};
const ndPass = () => { const ch = []; scene.traverseVisible((o) => { if (o.isMesh) ch.push(o); }); const hid = []; for (const o of ch) { o.userData.m0 = o.material; if (o.userData.ndSkip || o.userData.sky) { hid.push(o); } else o.material = o.userData.nd || ndMat; } for (const o of hid) o.visible = false;
  renderer.setRenderTarget(rtNd); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, camera); for (const o of ch) o.material = o.userData.m0; for (const o of hid) o.visible = true; };
let activeSet = null;
/** render one view into rtOut[slot]. V = {set, cam:{pos,look,fov,roll}, light, actors, fx(), focus, cinf, flash} */
export const renderView = (V, slot) => {
  if (activeSet !== V.set) { if (activeSet) scene.remove(activeSet.group); activeSet = V.set; scene.add(activeSet.group); }
  FX.begin(); FX.cam = V.cam.pos; V.update(); FX.end();
  const C = V.cam; camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rad(C.roll || 0)); camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  setLight(V.light, C.look); skyU.t.value = V.time; drawActors(V.actors()); sky.position.copy(camera.position); inkU.foc.value = RH / (2 * Math.tan(rad(C.fov / 2)));
  scene.traverseVisible((o) => { if (o.userData.bill) o.quaternion.copy(camera.quaternion); });
  renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = true; renderer.setRenderTarget(rtColor); renderer.setClearColor(0, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; renderer.shadowMap.autoUpdate = false; ndPass(); renderer.shadowMap.autoUpdate = true;
  inkU.flash.value = C.flash || 0; renderer.setRenderTarget(rtInk); renderer.render(inkS, fsCam);
  const foc = V.focus ?? Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); dofU.focus.value = foc; dofU.cinf.value = (V.cinf ?? 7) * RS; dofU.near.value = V.near ?? .8; renderer.setRenderTarget(rtOut[slot]); renderer.render(dofS, fsCam);
};
/** final composite to the canvas */
export const composite = ({ k = 0, blur = [0, 0], zoom = 0, iris = null, heart = 0 } = {}) => { cmpU.a.value = rtOut[0].texture; cmpU.b.value = rtOut[1].texture; cmpU.k.value = k; cmpU.bl.value.set(...blur); cmpU.zm.value = zoom; cmpU.iris.value.set(iris ? iris[0] : 0, iris ? iris[1] : 0, iris ? iris[2] : 0, iris ? 1 : 0); cmpU.irisHeart.value = heart; renderer.setRenderTarget(null); renderer.render(cmpS, fsCam); };
