// Stuck at the Airport: render engine. 3D world (toon + ink + DOF) with 2D character cards (unlit, white faces).
// URL params: ?s=0.25 (resolution scale for proxies), ?nd=1 (debug normal/depth), ?e=1 (debug edges).
import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { makeSigns } from './signs.js';
import { buildWorld } from './world.js';
import { makeFX } from './fx.js';
import { TOTAL, SHOTS, shotAt, frameState } from './story.js';

const QS = new URLSearchParams(location.search);
const SC = +(QS.get('s') || 1);
const W = Math.round(1080 * SC / 2) * 2, H = Math.round(1920 * SC / 2) * 2;
const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;

// Lilita One for every in-world sign (loaded from bytes so the server's MIME type doesn't matter)
{ const fb = await (await fetch('fonts/LilitaOne.ttf')).arrayBuffer(); const ff = new FontFace('Lilita One', fb); await ff.load(); document.fonts.add(ff); }

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 2600);
camera.rotation.order = 'YXZ';
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([96, 96, 96, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff', extra = {}) => toon({ map: P.tex(c, rx_, ry_), color, ...extra });
const basic = (opts) => new THREE.MeshBasicMaterial(opts);

// ---------- ink / normal-depth contract ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vec4 p = vec4(position,1.); vec3 nn = normal;
    #ifdef USE_INSTANCING
      p = instanceMatrix * p; nn = mat3(instanceMatrix) * nn;
    #endif
    vN = normalize(normalMatrix*nn); vec4 mv = modelViewMatrix*p; vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});

// ---------- helpers shared with world.js / fx.js ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = opts.receive ?? true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};
/** static batches: one merged mesh per material (few draw calls for a dense set) */
const batches = new Map();
const bake = (geo, mat, x = 0, y = 0, z = 0, ry = 0, rxx = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rxx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
  g.applyMatrix4(m);
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  if (!batches.has(mat)) batches.set(mat, []); batches.get(mat).push(g);
};
const flushBatches = (parent = scene, opts = {}) => {
  for (const [mat, list] of batches) {
    let n = 0; for (const g of list) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
    for (const g of list) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); uv.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; g.dispose(); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.computeBoundingSphere();
    const m = new THREE.Mesh(geo, mat); m.castShadow = mat.userData.noCast ? false : (opts.cast ?? true); m.receiveShadow = true; if (mat.userData.ndSkip) m.userData.ndSkip = true; parent.add(m);
  }
  batches.clear();
};
const signs = makeSigns(THREE, P);
const ctx = { THREE, scene, toon, texM, basic, add, box, tbox, bake, flushBatches, P, T, signs, grad, ndMat, SC };

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 }, stars: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(2000, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, low, sunDir, sunCol; uniform float sunSize, stars; varying vec3 vP;
    float h21(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1)))*45758.5); }
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .5)); if(vP.y<0.) c = mix(hor, low, clamp(-vP.y*4.,0.,1.));
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .4*pow(max(s,0.), 18.)*step(.0001,sunSize));
      if (stars > 0.) { vec2 g = floor(vec2(atan(vP.z, vP.x)*220., vP.y*260.)); float r = h21(g); c += stars * step(.996, r) * smoothstep(.05,.3,vP.y) * vec3(1.); }
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; sky.renderOrder = -10; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
const SM = SC < 0.5 ? 1024 : 2048;
sun.shadow.mapSize.set(SM, SM); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
const fill = new THREE.DirectionalLight('#ffffff', 0); fill.castShadow = false; scene.add(fill); scene.add(fill.target);
scene.fog = new THREE.Fog('#ffffff', 60, 900);

// ---------- world + fx ----------
const world = buildWorld(ctx);
flushBatches();
const fx = makeFX(ctx);

// ---------- cards (characters) with a texture cache ----------
const CM = 2.25, SIT_OFF = 0.275 * CM;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.55));
const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); blank.needsUpdate = true;
const RF = Math.min(1, Math.max(0.34, SC * 1.5));
const RES = { hi: [Math.round(1200 * RF), Math.round(2000 * RF)], mid: [Math.round(600 * RF), Math.round(1000 * RF)], lo: [Math.round(300 * RF), Math.round(500 * RF)] };
const LIMIT = { hi: 36, mid: 110, lo: 260 };
const texCache = new Map(), freeCanvas = { hi: [], mid: [], lo: [] }; let tick = 0;
const cacheCount = { hi: 0, mid: 0, lo: 0 };
function cardTex(key, res, drawFn) {
  let e = texCache.get(key);
  if (!e) {
    if (cacheCount[res] >= LIMIT[res]) {
      let old = null; for (const v of texCache.values()) if (v.res === res && (!old || v.t < old.t)) old = v;
      if (old && old.t < tick - 1) { old.tex.dispose(); texCache.delete(old.key); freeCanvas[res].push(old.c); cacheCount[res]--; }
    }
    const [cw, ch] = RES[res]; const c = freeCanvas[res].pop() || Object.assign(document.createElement('canvas'), { width: cw, height: ch });
    const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch); g.setTransform(cw / 600, 0, 0, ch / 1000, 0, 0);
    drawFn(g);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    e = { key, res, c, tex, t: 0 }; texCache.set(key, e); cacheCount[res]++;
  }
  e.t = tick; return e.tex;
}
class Card {
  constructor() {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.nd = cardNd(blank); this.mesh.userData.nd = this.nd; this.mesh.castShadow = true;
    this.mesh.rotation.order = 'YXZ';
    this.depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5 }); this.mesh.customDepthMaterial = this.depth;
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.mesh.visible = this.blob.visible = false;
  }
  setTex(t) { this.mat.map = t; this.nd.uniforms.map.value = t; this.depth.map = t; }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());
const tmpV = new THREE.Vector3();
function drawActors(list) {
  tick++;
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  const tanH = Math.tan(rx(camera.fov) / 2);
  list.forEach((a, i) => {
    const c = getCard(i), s = a.s || 1, sit = !!a.sit;
    const d = Math.max(0.3, Math.hypot(camera.position.x - a.x, camera.position.y - (a.y + 1), camera.position.z - a.z));
    const px = 1.7 * s / (2 * d * tanH) * H;
    const res = a.res || (px > 560 * SC ? 'hi' : px > 210 * SC ? 'mid' : 'lo');
    const opts = { ...(a.opts || {}), pose: sit ? 'sit' : 'stand' };
    const key = a.id + '|' + JSON.stringify(opts) + '|' + res;
    c.setTex(cardTex(key, res, (g) => { g.translate(300, sit ? 700 : 975); T.castDraw(g, a.o, opts); }));
    c.mesh.visible = true;
    c.mesh.position.set(a.x, a.y - (sit ? SIT_OFF * s : 0), a.z);
    c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    const hd = Math.hypot(camera.position.x - a.x, camera.position.z - a.z), el = Math.atan2(camera.position.y - (a.y + 0.9 * s), hd);
    const tilt = a.noTilt ? 0 : Math.max(0, Math.min(0.62, el * 0.55));
    c.mesh.rotation.set(-tilt + (a.pitch || 0), Math.atan2(camera.position.x - a.x, camera.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.opacity = a.alpha ?? 1; c.mat.depthWrite = (a.alpha ?? 1) > 0.99;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && !sit && (a.alpha ?? 1) > 0.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? 0) + 0.015, a.z); c.blob.scale.set(0.9 * s, 0.55 * s, 1); }
  });
}

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const rtOut = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }));
const rtAcc = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }));   // motion-blur batches (up to 16 subframes)
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 2.5 * SC }, sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) },
  gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 }, haze: { value: new THREE.Color(1, 1, 1) }, hazeK: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash, hazeK; uniform vec3 lift, gain, haze; varying vec2 vUv;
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
    c = mix(c, haze, hazeK*smoothstep(.15,.95,vUv.y));
    c = mix(c, vec3(1.), max(flash,0.));
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 3000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = vec4(texture2D(src, vUv).rgb, 1.); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = vec4(acc/max(wsum,1e-3), 1.); }` }));
const compU = { a: { value: rtOut[0].texture }, b: { value: rtOut[1].texture }, c: { value: rtOut[2].texture }, d: { value: rtOut[3].texture }, w: { value: new THREE.Vector4(1, 0, 0, 0) }, mv: { value: new THREE.Vector2(0, 0) } };
const compScene = fs(new THREE.ShaderMaterial({ uniforms: compU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D a, b, c, d; uniform vec4 w; uniform vec2 mv; varying vec2 vUv;
  vec3 S(sampler2D t){ if (mv.x == 0. && mv.y == 0.) return texture2D(t, vUv).rgb;   // smear each subframe over its slice of the shutter (no strobing)
    vec3 q = vec3(0.); for (int j = 0; j < 5; j++) q += texture2D(t, vUv + mv * (float(j) / 4. - .5)).rgb; return q * .2; }
  void main(){ vec3 x = S(a)*w.x; if (w.y > 0.) x += S(b)*w.y; if (w.z > 0.) x += S(c)*w.z; if (w.w > 0.) x += S(d)*w.w;
    gl_FragColor = linearToOutputTexel(vec4(x, 1.)); }` }));
compScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  fill.color.set(L.fillCol || '#ffffff'); fill.intensity = L.fillI || 0;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.low.value.set(L.skyLow || L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0; skyU.stars.value = L.stars || 0;
  inkU.sat.value = L.sat ?? 1.1; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000'); inkU.vig.value = L.vig ?? 0.22;
  inkU.haze.value.set(L.haze || '#ffffff'); inkU.hazeK.value = L.hazeK || 0;
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 120); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 300; sc.updateProjectionMatrix();
  fill.position.copy(focus).add(new THREE.Vector3(-tmpV.x, 0.6, -tmpV.z).multiplyScalar(50)); fill.target.position.copy(focus);
}
function setCamera(C) {
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  sky.position.copy(camera.position);
}
const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh && !o.isInstancedMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};
function passes(C, out) {
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (QS.get('nd')) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); renderer.setRenderTarget(out); renderer.render(fs(dm), fsCam); return; }
  inkU.flash.value = QS.get('e') ? -1 : (C.flash || 0);
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = C.focus ?? 10; dofU.cinf.value = (C.cinf ?? 0) * SC; dofU.near.value = C.near ?? 1;
  renderer.setRenderTarget(out); renderer.render(dofScene, fsCam);
}
function stage(st, f) {
  applyLight(st.L);
  world.update(st.world || {}, f, st.L);
  fx.update(st.fx || [], f);
  setCamera(st.cam);
  drawActors(st.actors || []);
  placeSun(st.L, new THREE.Vector3(...(st.cam.shadowAt || st.cam.look)));
}
const dirOf = (c) => { const d = c.look.map((v, i) => v - c.pos[i]); const n = Math.hypot(...d) || 1; return [d.map((v) => v / n), n]; };
function camSpeed(S, f) {
  const a = frameState(f - 0.5, S).cam, b = frameState(f + 0.5, S).cam;
  const [da, la] = dirOf(a), [db] = dirOf(b);
  const ang = Math.acos(Math.min(1, da[0] * db[0] + da[1] * db[1] + da[2] * db[2])) * 57.3;
  const tr = Math.hypot(a.pos[0] - b.pos[0], a.pos[1] - b.pos[1], a.pos[2] - b.pos[2]) / Math.max(1.5, la) * 57.3 * 0.7;
  return ang + tr + Math.abs((a.roll || 0) - (b.roll || 0)) * 0.3 + Math.abs(a.fov - b.fov) * 0.8;
}

window.renderFrame = (f) => {
  const S = shotAt(f), idx = SHOTS.indexOf(S);
  const dis = S.dis && idx > 0 && f < S.a + S.dis;
  if (dis) {
    const t = (f - S.a + 1) / (S.dis + 1), e = t * t * (3 - 2 * t);
    const A = frameState(f, SHOTS[idx - 1]); stage(A, f); passes(A.cam, rtOut[0]);
    const B = frameState(f, S); stage(B, f); passes(B.cam, rtOut[1]);
    compU.w.value.set(1 - e, e, 0, 0); compU.mv.value.set(0, 0);
  } else {
    const st = frameState(f, S); stage(st, f);
    const SH = 0.5, sp = QS.get('nomb') ? 0 : camSpeed(S, f) * SH;   // 180-degree shutter
    const N = sp > 1.2 ? Math.min(16, 1 + Math.round(sp / 0.9)) : 1;
    if (N > 1) {   // screen-space step between neighbouring subframes (the camera's image motion), for the smear
      const c0 = frameState(f + 0.5 * SH / N, S).cam, c1 = frameState(f + SH - 0.5 * SH / N, S).cam;
      setCamera(c0); const p = new THREE.Vector3(...c1.look).project(camera);
      compU.mv.value.set(p.z < 1 ? p.x / 2 / (N - 1) : 0, p.z < 1 ? p.y / 2 / (N - 1) : 0);
      if (compU.mv.value.length() > 0.08) compU.mv.value.setLength(0.08);
    } else compU.mv.value.set(0, 0);
    const sub = (k, out) => { const fk = f + (k + 0.5) / N * SH, sk = frameState(fk, S); stage(sk, fk); passes(sk.cam, out); };   // full re-stage per subframe; the shutter is open inside (f, f + SH) so story switches at whole frames never ghost
    const wN = (n) => compU.w.value.set(1 / n, n > 1 ? 1 / n : 0, n > 2 ? 1 / n : 0, n > 3 ? 1 / n : 0);
    if (N <= 1) { passes(st.cam, rtOut[0]); compU.w.value.set(1, 0, 0, 0); }
    else if (N <= 4) { for (let k = 0; k < N; k++) sub(k, rtOut[k]); wN(N); }
    else {   // batches of up to 4 subframes averaged into rtAcc, then blended by their share
      const nb = Math.ceil(N / 4), sizes = [];
      for (let b = 0, k0 = 0; b < nb; b++) { const n = Math.min(4, N - k0); for (let k = 0; k < n; k++) sub(k0 + k, rtOut[k]); wN(n); renderer.setRenderTarget(rtAcc[b]); renderer.render(compScene, fsCam); sizes.push(n); k0 += n; }
      const tex = ['a', 'b', 'c', 'd'], mv0 = compU.mv.value.clone(); tex.forEach((t, b) => { compU[t].value = rtAcc[Math.min(b, nb - 1)].texture; });
      compU.w.value.set(sizes[0] / N, (sizes[1] || 0) / N, (sizes[2] || 0) / N, (sizes[3] || 0) / N); compU.mv.value.set(0, 0);
      renderer.setRenderTarget(null); renderer.render(compScene, fsCam);
      tex.forEach((t, b) => { compU[t].value = rtOut[b].texture; }); compU.mv.value.copy(mv0);
      return true;
    }
  }
  renderer.setRenderTarget(null); renderer.render(compScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.SHOTS = SHOTS.map((s) => ({ id: s.id, a: s.a, b: s.b }));
window.ready = true;
