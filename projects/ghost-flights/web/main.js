// Ghost Flights — render engine. Colour pass + normal/depth pass -> ink + grade (characters never graded) -> lens DOF -> optional moving dissolve.
import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
await document.fonts.load('64px "Lilita One"');
const { buildWorld } = await import('./world.js');
const Q = new URLSearchParams(location.search);
const ST = await import('./' + (Q.get('story') || 'story') + '.js');

const SC = +(Q.get('s') || 1);                       // 0.5 = proxy render
const W = Math.round(1080 * SC), H = Math.round(1920 * SC);
const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 2500);
const rx = (a) => a * Math.PI / 180;

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(2000, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .5)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .3*pow(max(s,0.), 18.)*step(.0001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; sky.renderOrder = -10; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.025; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- world ----------
const WORLD = buildWorld(scene, { THREE, T, P, SC });

// ---------- normal/depth contract (instancing aware) ----------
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

// ---------- character cards ----------
const CRES = SC < 1 ? 0.6 : 1;
const CW = Math.round(1200 * CRES), CH = Math.round(2000 * CRES), CM = 2.25; // design 600x1000 -> 1.35 x 2.25 m
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0); // soles (design y=975) at origin
const blobTex = P.tex(P.radial('20,14,30', 0.55));
class Card {
  constructor() {
    const c = document.createElement('canvas'); c.width = CW; c.height = CH; this.c = c; this.g = c.getContext('2d');
    this.t = new THREE.CanvasTexture(c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true; this.mesh.receiveShadow = false;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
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
const RS = 1.2; // rick() drawing scale inside the card (adult ~1.73 m)
const drawRick = (g, a) => {
  g.save(); g.translate(300, 975 - (a.o.pose === 'sit' ? 168 * RS : 0)); g.scale(RS * (a.mirror ? -1 : 1), RS);
  T.rick(g, a.who, a.o); g.restore();
  if (a.extra) a.extra(g);
};
function drawActors(list, cam) {
  for (const c of cards.values()) c.mesh.visible = c.blob.visible = false;
  for (const a of list) {
    const c = getCard(a.id);
    c.draw(a.id + '|' + (a.drawKey ?? JSON.stringify(a.o)) + (a.mirror ? 'm' : ''), a.draw || ((g) => drawRick(g, a)));
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s, s, s);
    const yaw = a.fixedYaw ?? (Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0));
    c.mesh.rotation.set(0, 0, 0); c.mesh.rotateY(yaw); if (a.pitch) c.mesh.rotateX(a.pitch); if (a.roll) c.mesh.rotateZ(a.roll);
    c.mat.opacity = a.alpha ?? 1; c.mat.transparent = true;
    c.mesh.castShadow = a.shadow !== false; c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false) { c.blob.visible = true; c.blob.position.set(a.x, (a.gy ?? a.y) + 0.012, a.z); c.blob.scale.set(0.9 * s, 0.55 * s, 1); c.blob.material.opacity = a.alpha ?? 1; }
  }
}

// ---------- render targets & post ----------
const MS = +(Q.get('ms') ?? (SC < 1 ? 0 : 4));
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: MS, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const rtOut = [0, 1].map(() => new THREE.WebGLRenderTarget(W, H, { type: THREE.UnsignedByteType }));
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const VS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 2.5 * SC },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.2 }, flash: { value: 0 }, inkFar: { value: 520 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: VS,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash, inkFar; uniform vec3 lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .6, 1.3);
    for (int i=0;i<12;i++){ float a = float(i)*1.0472 + (i>5 ? .5236 : 0.); float k = i>5 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;
      if (card) ds = 1e4;
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.86, .7, dot(n, ns)) * .9);
    }
    return e * (1. - smoothstep(inkFar*.27, inkFar, d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    vec4 me = texture2D(nd, vUv); bool isCard = dot(me.rgb,me.rgb) < .01 && me.a > 0.;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.03,.022,.03), e);
    if (!isCard) { float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat); c = c*gain + lift; }
    vec2 q = vUv-.5; c *= 1. - vig*(isCard ? .5 : 1.)*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: VS,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  vec3 toS(vec3 c){ c = max(c, 0.); return mix(c*12.92, 1.055*pow(c, vec3(1./2.4)) - .055, step(.0031308, c)); }
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = vec4(toS(texture2D(src, vUv).rgb), 1.); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<36;i++){ float fi = float(i); float r = sqrt((fi+.5)/36.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = vec4(toS(acc/max(wsum,1e-3)), 1.); }` }));
const mixU = { a: { value: rtOut[0].texture }, b: { value: rtOut[1].texture }, w: { value: 0 }, whip: { value: new THREE.Vector2() } };
const mixScene = fs(new THREE.ShaderMaterial({ uniforms: mixU, vertexShader: VS,
  fragmentShader: `uniform sampler2D a, b; uniform float w; uniform vec2 whip; varying vec2 vUv;
  vec3 tap(sampler2D t, vec2 uv){ if (dot(whip,whip) < 1e-8) return texture2D(t, uv).rgb; vec3 s = vec3(0.); for (int i=0;i<9;i++){ s += texture2D(t, uv + whip*(float(i)/8.-.5)).rgb; } return s/9.; }
  void main(){ gl_FragColor = vec4(mix(tap(a, vUv), tap(b, vUv), w), 1.); }` }));

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat ?? 1.08; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000'); inkU.vig.value = L.vig ?? 0.2; inkU.inkFar.value = L.inkFar ?? 520;
  sky.visible = L.skyOn !== false;
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 90); sun.target.position.copy(focus);
  const ext = L.shadowExt || 25, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 260; sc.updateProjectionMatrix();
}
const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

function renderShot(f, S, target) {
  const L = ST.lightFor(S, f), Cm = ST.camAt(f, S);
  applyLight(L);
  camera.position.set(...Cm.pos); camera.up.set(0, 1, 0); camera.lookAt(...Cm.look); camera.rotateZ(rx(Cm.roll || 0));
  camera.fov = Cm.fov; camera.near = Cm.near ?? 0.05; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  WORLD.update(f, S, ST.worldAt(f, S), camera);
  placeSun(L, new THREE.Vector3(...(Cm.shadowAt || Cm.look)));
  drawActors(ST.actorsAt(f, S), camera);
  WORLD.fx(ST.fxAt(f, S), camera);
  sky.position.copy(camera.position);
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { renderer.setRenderTarget(target); renderer.render(fs(new THREE.MeshBasicMaterial({ map: rtNd.texture })), fsCam); return; }
  const D = ST.dofAt(f, S, Cm);
  inkU.flash.value = Cm.flash || 0;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf * SC; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(target); renderer.render(dofScene, fsCam);
}

window.renderFrame = (f) => {
  const layers = ST.layersAt(f); // [{S, w}] ; one or two
  if (layers.length === 1) { renderShot(f, layers[0].S, rtOut[0]); mixU.w.value = 0; }
  else { renderShot(f, layers[0].S, rtOut[0]); renderShot(f, layers[1].S, rtOut[1]); mixU.w.value = layers[1].w; }
  const wh = layers.whip || [0, 0]; mixU.whip.value.set(wh[0], wh[1]);
  renderer.setRenderTarget(null); renderer.render(mixScene, fsCam);
  return true;
};
window.TOTAL = ST.TOTAL; window.SHOTS = ST.SHOTS;
window.ready = true;
