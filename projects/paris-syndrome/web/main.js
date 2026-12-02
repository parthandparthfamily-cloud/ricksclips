// Paris Syndrome: engine (renderer, ink + DOF + grade passes, sets, character cards, 3D FX pool, moving dissolves)
import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import { CAST } from './cast.js';

const W = 1080, H = 1920;
const LIL = new FontFace('Lilita', 'url(fonts/LilitaOne.ttf)'); await LIL.load(); document.fonts.add(LIL);
const { buildSets } = await import('./sets.js');
const ST = await import('./story.js');

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 2500);
const rx = (a) => a * Math.PI / 180;

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(2000, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- sets ----------
const SETS = buildSets({ THREE, scene, T });

// ---------- ink / normal-depth contract ----------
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

// ---------- character cards (2D, unlit: faces stay pure white) ----------
const CW = 1200, CH = 2000, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(20,14,30,.55)'); gr.addColorStop(0.55, 'rgba(20,14,30,.33)'); gr.addColorStop(1, 'rgba(20,14,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); return t; })();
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
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    fn(g); this.t.needsUpdate = true;
  }
}
const cards = new Map();
const getCard = (id) => { if (!cards.has(id)) cards.set(id, new Card()); return cards.get(id); };
const q2 = (x) => Math.round(x * 50) / 50; // 0.02 quantisation (never coarser)
const drawRick = (who, o) => (g) => {
  g.save(); g.translate(300, o.pose === 'sit' ? 745 : 975); const s = 1.3; g.scale(s * (o.squash ? 1 + o.squash : 1), s * (o.squash ? 1 - o.squash : 1));
  T.rick(g, { ...CAST[who], ...(o.over || {}) }, o); g.restore();
};
function drawActors(list, cam) {
  for (const c of cards.values()) c.mesh.visible = c.blob.visible = false;
  for (const a of list) {
    const id = a.id || a.who, c = getCard(id);
    const o = { pose: a.pose, expr: a.expr || 'neutral', look: q2(a.look || 0), L: a.L, R: a.R, propL: a.propL || null, propR: a.propR || null,
      headTilt: Math.round((a.headTilt || 0) * 2) / 2, blink: a.blink || 0, talk: a.talk || 0, walk: a.walk == null ? null : q2(a.walk), squash: q2(a.squash || 0), weight: a.weight || 1, over: a.over };
    if (o.L && typeof o.L === 'object') o.L = { ...o.L, t: q2(o.L.t) }; if (o.R && typeof o.R === 'object') o.R = { ...o.R, t: q2(o.R.t) };
    c.draw(a.who + JSON.stringify(o), drawRick(a.who, o));
    c.mesh.visible = true; const y = a.y || 0; c.mesh.position.set(a.x, y + (a.bob || 0), a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), rx(a.roll || 0));
    c.mat.opacity = a.alpha ?? 1; c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? y) + 0.015, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  }
}

// ---------- 3D FX pool (every particle is real geometry with the ink outline) ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (o) => new THREE.MeshToonMaterial({ gradientMap: grad, ...o });
const heartShape = (() => { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.6, -0.05, -0.55, 0.45, -0.25, 0.45); s.bezierCurveTo(-0.08, 0.45, 0, 0.3, 0, 0.22); s.bezierCurveTo(0, 0.3, 0.08, 0.45, 0.25, 0.45); s.bezierCurveTo(0.55, 0.45, 0.6, -0.05, 0, -0.5); return s; })();
const starShape = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.22 : 0.5, a = Math.PI / 2 + i * Math.PI / 5; (i ? s.lineTo : s.moveTo).call(s, Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; })();
const zShape = (() => { const s = new THREE.Shape(); [[-.4, .4], [.4, .4], [.4, .25], [-.15, -.25], [.4, -.25], [.4, -.4], [-.4, -.4], [-.4, -.25], [.15, .25], [-.4, .25]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; })();
const ext = (shape, d = 0.18) => { const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -d / 2); return g; };
const FXG = {
  puff: new THREE.IcosahedronGeometry(0.5, 1), ball: new THREE.SphereGeometry(0.5, 14, 10), drop: (() => { const g = new THREE.SphereGeometry(0.5, 12, 10); g.scale(0.7, 1.15, 0.7); return g; })(),
  spark: new THREE.OctahedronGeometry(0.5, 0), coin: (() => { const g = new THREE.CylinderGeometry(0.5, 0.5, 0.14, 20); g.rotateX(Math.PI / 2); return g; })(),
  heart: ext(heartShape), star: ext(starShape), z: ext(zShape), paper: new THREE.BoxGeometry(1, 0.7, 0.03), bill: new THREE.BoxGeometry(1, 0.5, 0.02),
  streak: new THREE.CylinderGeometry(0.5, 0.5, 1, 5), ring: new THREE.TorusGeometry(0.5, 0.07, 6, 28), box: new THREE.BoxGeometry(1, 1, 1),
  qtop: new THREE.TorusGeometry(0.28, 0.1, 8, 20, Math.PI * 1.4), bar: new THREE.CylinderGeometry(0.1, 0.1, 0.5, 10), dot: new THREE.SphereGeometry(0.11, 10, 8),
  note: (() => { const g = new THREE.SphereGeometry(0.22, 12, 8); g.scale(1.25, 0.9, 0.8); return g; })(), stem: (() => { const g = new THREE.CylinderGeometry(0.05, 0.05, 0.75, 6); g.translate(0.22, 0.37, 0); return g; })(),
  croissant: (() => { const g = new THREE.TorusGeometry(0.42, 0.18, 8, 16, Math.PI * 1.15); g.rotateZ(-0.35); return g; })(),
  cone: new THREE.ConeGeometry(0.5, 1, 4),
};
const FXM = {
  puff: toon({ color: '#f4f1ea' }), stink: toon({ color: '#9bd34a' }), drop: toon({ color: '#8fd0f5' }), spark: new THREE.MeshBasicMaterial({ color: '#fff3a0' }),
  coin: toon({ color: '#f2c14e' }), heart: toon({ color: '#ff5f7e' }), star: toon({ color: '#ffd23f' }), z: toon({ color: '#7fb6ff' }), paper: toon({ color: '#f6f2e6' }),
  bill: toon({ color: '#8fbf6a' }), rain: new THREE.MeshBasicMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.55, depthWrite: false }), ring: toon({ color: '#cfe6ff' }),
  dark: toon({ color: '#2b2630' }), mark: toon({ color: '#ffd23f' }), note: toon({ color: '#2b2630' }), croissant: toon({ color: '#e8a948' }), eiffel: toon({ color: '#9a7a4a' }),
  flash: new THREE.MeshBasicMaterial({ color: '#ffffff' }), trash: toon({ color: '#3a3f4b' }), red: toon({ color: '#d6413a' }), blue: toon({ color: '#3d6fd8' }),
};
const makeFX = (type) => {
  const g = new THREE.Group();
  const m = (geo, mat, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(geo, mat.clone()); k.position.set(x, y, z); k.castShadow = false; k.userData.c0 = k.material.color.clone(); k.userData.t0 = k.material.transparent; k.userData.o0 = k.material.opacity; g.add(k); return k; };
  switch (type) {
    case 'q': m(FXG.qtop, FXM.mark, 0, 0.32).rotation.z = -0.55; m(FXG.bar, FXM.mark, 0.02, -0.08).scale.y = 0.6; m(FXG.dot, FXM.mark, 0.02, -0.42); break;
    case 'ex': m(FXG.bar, FXM.mark, 0, 0.2).scale.set(1.3, 1.5, 1.3); m(FXG.dot, FXM.mark, 0, -0.38).scale.setScalar(1.3); break;
    case 'note': m(FXG.note, FXM.note); m(FXG.stem, FXM.note); break;
    case 'flybug': m(FXG.ball, FXM.dark).scale.set(0.5, 0.42, 0.42); { const w1 = m(FXG.ball, FXM.flash, -0.08, 0.22, 0.12); w1.scale.set(0.35, 0.12, 0.25); const w2 = m(FXG.ball, FXM.flash, -0.08, 0.22, -0.12); w2.scale.set(0.35, 0.12, 0.25); } break;
    case 'minitower': m(FXG.cone, FXM.eiffel, 0, 0.5).scale.set(0.55, 1.5, 0.55); m(FXG.box, FXM.eiffel, 0, 0.35).scale.set(0.6, 0.06, 0.6); break;
    default: m(FXG[type === 'stink' ? 'puff' : type === 'rain' ? 'streak' : type === 'flash' ? 'spark' : type === 'trash' ? 'puff' : type] || FXG.puff, FXM[type] || FXM.puff);
  }
  g.userData.type = type; scene.add(g); return g;
};
const fxPool = {};
function drawFX(list) {
  for (const k in fxPool) for (const g of fxPool[k]) g.visible = false;
  const used = {};
  for (const e of list) {
    const pool = fxPool[e.type] || (fxPool[e.type] = []), i = used[e.type] = (used[e.type] || 0) + 1;
    if (!pool[i - 1]) pool.push(makeFX(e.type)); const g = pool[i - 1];
    g.visible = true; g.position.set(e.x, e.y, e.z); g.rotation.set(e.rx || 0, e.ry || 0, e.rz || 0);
    const s = e.s || 0.2; if (Array.isArray(s)) g.scale.set(...s); else g.scale.setScalar(s);
    g.traverse((k) => { if (k.isMesh) { if (e.col) k.material.color.set(e.col); else k.material.color.copy(k.userData.c0); k.material.transparent = (e.op != null && e.op < 1) || k.userData.t0; k.material.opacity = e.op ?? k.userData.o0; k.userData.ndSkip = !!e.noink; } });
    if (e.face) g.quaternion.copy(camera.quaternion);
  }
}

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const rtA = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }), rtB = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const VS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 2.5 },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.2 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: VS,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 lift, gain; varying vec2 vUv;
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
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb; float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofMat = new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: VS,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = vec4(texture2D(src, vUv).rgb, 1.); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<40;i++){ float fi = float(i); float r = sqrt((fi+.5)/40.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = vec4(acc/max(wsum,1e-3), 1.); }` });
const dofScene = fs(dofMat);
const outU = { a: { value: rtA.texture }, b: { value: rtB.texture }, t: { value: 0 } };
const outScene = fs(new THREE.ShaderMaterial({ uniforms: outU, vertexShader: VS, toneMapped: false,
  fragmentShader: `uniform sampler2D a, b; uniform float t; varying vec2 vUv; void main(){ vec3 c = mix(texture2D(a, vUv).rgb, texture2D(b, vUv).rgb, t); gl_FragColor = linearToOutputTexel(vec4(c,1.)); }` }));

// ---------- per-view state ----------
const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat ?? 1.08; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000'); inkU.vig.value = L.vig ?? 0.2;
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 90); sun.target.position.copy(focus);
  const e = L.shadowExt || 22, sc = sun.shadow.camera; sc.left = -e; sc.right = e; sc.top = e; sc.bottom = -e; sc.near = 1; sc.far = 260; sc.updateProjectionMatrix();
}
const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip || o.userData.sky || o === sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else { o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; } }
  });
};
function renderView(S, f, target) {
  const L = ST.lightFor(S, f), C = ST.camFor(S, f);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  for (const k in SETS) SETS[k].group.visible = (S.set === k) || (S.also || []).includes(k);
  const Wd = ST.worldFor(S, f); for (const k in SETS) if (SETS[k].group.visible && SETS[k].update) SETS[k].update(f, Wd, L, camera);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors(ST.actorsFor(S, f), camera);
  drawFX(ST.fxFor(S, f, camera));
  sky.position.copy(camera.position);
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  inkU.flash.value = C.flash || 0;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  const D = ST.dofFor(S, f, C); dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(target); renderer.render(dofScene, fsCam);
}
window.renderFrame = (f) => {
  const X = ST.mixAt(f); // { A: shot, B: shot|null, t }
  renderView(X.A, f, rtA);
  if (X.B) renderView(X.B, f, rtB);
  outU.t.value = X.B ? X.t : 0;
  renderer.setRenderTarget(null); renderer.render(outScene, fsCam);
  return true;
};
window.TOTAL = ST.TOTAL;
window.ready = true;
