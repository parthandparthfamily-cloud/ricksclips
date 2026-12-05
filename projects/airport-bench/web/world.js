// Terminal 1 world: the hall, the apron/runway outside, the curb, the south landside, and three small vignette sets.
// Static geometry is baked into one merged mesh per material; everything that moves is a real object updated per frame.
import * as L from './layout.js';

export function buildWorld(ctx) {
  const { THREE, scene, toon, texM, basic, add, box, tbox, bake, flushBatches, P, signs, SC } = ctx;
  const rng = P.rng, PI = Math.PI;
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
  const T = (c, rx = 1, ry = 1) => P.tex(c, rx, ry);
  const uvs = (g, su, sv) => { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return g; };
  const plane = (w, d, su = 1, sv = 1) => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-PI / 2); return uvs(g, su, sv); };
  const cyl = (rt, rb, h, n = 16) => new THREE.CylinderGeometry(rt, rb, h, n);
  const sph = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b);
  const mat = (c, o = {}) => toon({ color: c, ...o });
  const emis = (c, k = 1) => basic({ color: new THREE.Color(c).multiplyScalar(k) });

  // ================= textures (all painted here) =================
  const terrazzo = (() => { const [c, g] = cv(512, 512), r = rng(101); g.fillStyle = '#ece6da'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) { g.fillStyle = ['#b9b2a6', '#8f8a82', '#c98f6a', '#6f7a86', '#ffffff', '#d4c9b4'][(r() * 6) | 0]; g.beginPath(); g.ellipse(r() * 512, r() * 512, 0.8 + r() * 2.2, 0.8 + r() * 1.6, r() * 3, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(90,80,70,.16)'; g.lineWidth = 2; for (let k = 0; k <= 512; k += 128) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 512); g.moveTo(0, k); g.lineTo(512, k); g.stroke(); }
    return c; })();
  const asphalt = (base = '#8a8d92', seed = 7) => { const [c, g] = cv(512, 512), r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 3000; i++) { g.fillStyle = hsl(210, 4, 40 + r() * 35, 0.5); g.fillRect(r() * 512, r() * 512, 1.5, 1.5); }
    for (let i = 0; i < 14; i++) { g.fillStyle = hsl(210, 6, 38 + r() * 20, 0.25); g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 60, 10 + r() * 30, r() * 3, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(40,40,45,.35)'; g.lineWidth = 1.5; for (let i = 0; i < 6; i++) { let x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += r() * 30 - 15; y += r() * 30 - 15; g.lineTo(x, y); } g.stroke(); }
    return c; };
  const slabs = (() => { const [c, g] = cv(512, 512), r = rng(9); g.fillStyle = '#c9c6bf'; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 128) { g.fillStyle = hsl(40, 6, 74 + r() * 8); g.fillRect(x + 2, y + 2, 124, 124); }
    for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(80,80,80,.18)'; g.fillRect(r() * 512, r() * 512, 2, 2); } return c; })();
  const plasterT = (hue = 40, sat = 30, lig = 88, seed = 8) => { const [c, g] = cv(256, 256), r = rng(seed); g.fillStyle = hsl(hue, sat, lig); g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 50; i++) { g.fillStyle = hsl(hue, sat, lig - 4 - r() * 6, .4); g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 30, 6 + r() * 16, 0, 0, 7); g.fill(); } return c; };
  const coffer = (() => { const [c, g] = cv(256, 256); g.fillStyle = '#dcd6ca'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#efeadf'; g.fillRect(20, 20, 216, 216);
    g.fillStyle = '#f7f4ec'; g.fillRect(44, 44, 168, 168); g.strokeStyle = 'rgba(60,50,40,.35)'; g.lineWidth = 3; g.strokeRect(20, 20, 216, 216); g.strokeRect(44, 44, 168, 168);
    g.lineWidth = 2; for (const [a, b] of [[20, 44], [236, 212]]) { g.beginPath(); g.moveTo(a, a); g.lineTo(b, b); g.stroke(); } g.beginPath(); g.moveTo(236, 20); g.lineTo(212, 44); g.moveTo(20, 236); g.lineTo(44, 212); g.stroke(); return c; })();
  const tiles = (a = '#f4f6f6', b = '#dfe6e8', grout = '#aab4b8', n = 8) => { const [c, g] = cv(256, 256); const s = 256 / n; g.fillStyle = grout; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s + 1.5, j * s + 1.5, s - 3, s - 3); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(i * s + 4, j * s + 4, s * 0.4, 3); } return c; };
  const fabric = (col, seed = 3) => { const [c, g] = cv(128, 128), r = rng(seed); g.fillStyle = col; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},.07)`; g.fillRect(r() * 128, r() * 128, 2, 2); }
    g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 2; for (let k = 0; k < 128; k += 32) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 128); g.stroke(); } return c; };
  const ribs = (() => { const [c, g] = cv(256, 128); g.fillStyle = '#c9ccd1'; g.fillRect(0, 0, 256, 128); for (let x = 0; x < 256; x += 16) { g.fillStyle = '#a9aeb6'; g.fillRect(x, 0, 6, 128); g.fillStyle = '#e3e6ea'; g.fillRect(x + 7, 0, 3, 128); } return c; })();
  const facade = (seed, base) => { const [c, g] = cv(256, 256), r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    for (let y = 18; y < 240; y += 46) for (let x = 14; x < 250; x += 40) { g.fillStyle = r() < 0.3 ? '#f3d98a' : '#4c5a70'; g.fillRect(x, y, 18, 28); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x - 3, y + 28, 24, 4); }
    return c; };
  const grassT = T(P.grass(6), 1, 1);
  const shelf = (seed) => { const [c, g] = cv(512, 256), r = rng(seed); g.fillStyle = '#f2ede2'; g.fillRect(0, 0, 512, 256);
    for (let row = 0; row < 4; row++) { const y = 10 + row * 62; g.fillStyle = '#b89c78'; g.fillRect(0, y + 50, 512, 8);
      let x = 6; while (x < 500) { const w = 14 + r() * 26, h = 22 + r() * 26; g.fillStyle = hsl((r() * 360) | 0, 60, 52 + r() * 18); g.fillRect(x, y + 50 - h, w, h); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x + 3, y + 54 - h, w - 6, 5); g.strokeStyle = 'rgba(40,30,30,.5)'; g.lineWidth = 1.5; g.strokeRect(x, y + 50 - h, w, h); x += w + 3; } }
    return c; };

  // ================= materials =================
  const M = {
    floor: texM(terrazzo, 1, 1, '#ffffff'), wall: texM(plasterT(38, 28, 90), 1, 1), wall2: texM(plasterT(200, 18, 84, 4), 1, 1), ceil: texM(coffer, 1, 1),
    concrete: texM(slabs, 1, 1), apron: texM(asphalt('#9a9ca0', 7), 1, 1), road: texM(asphalt('#6c6f74', 17), 1, 1), runway: texM(asphalt('#5f6267', 27), 1, 1),
    grass: toon({ map: grassT, color: '#ffffff' }), tile: texM(tiles(), 1, 1), tileW: texM(tiles('#fbfcfc', '#eef2f3', '#b4bec2', 6), 1, 1), ribs: texM(ribs, 1, 1),
    blueSeat: texM(fabric('#2f6fb8'), 1, 1), redSeat: texM(fabric('#d23a33', 5), 1, 1), tealSeat: texM(fabric('#2a9d8f', 6), 1, 1),
    steel: mat('#b8bec6'), steelD: mat('#6b737d'), dark: mat('#2b2f38'), black: mat('#1a1c22'), white: mat('#f4f2ec'), cream: mat('#efe6d2'),
    teal: mat('#2a9d8f'), yellow: mat('#ffc23a'), red: mat('#d23a33'), blue: mat('#2f6fb8'), navy: mat('#24305a'), green: mat('#2f9a5a'), orange: mat('#f08a24'),
    wood: texM(P.beam(2, [30, 42, 46]), 1, 1), woodD: texM(P.beam(3, [24, 40, 30]), 1, 1), pot: mat('#c8693c'), leaf: mat('#3f9a4a'), leaf2: mat('#5cb85a'), trunk: mat('#8a6440'),
    glass: basic({ color: '#bfe4ff', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }),
    glassT: basic({ color: '#9fd0f0', transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }),
    lamp: emis('#fff6dc', 1.0), lampW: emis('#f4fbff', 1.0),
    shelfA: texM(shelf(11), 1, 1), shelfB: texM(shelf(12), 1, 1), shelfC: texM(shelf(13), 1, 1),
    facadeA: texM(facade(21, '#efe2c8'), 1, 1), facadeB: texM(facade(22, '#e6d6bc'), 1, 1), roofGrey: mat('#7b8694'), roofZinc: mat('#9aa6b4'),
    tower: mat('#e8e4dc'), hangar: mat('#d7dde4'), stripeY: mat('#ffd23f'), stripeW: mat('#f6f6f2'),
  };
  for (const k of ['glass', 'glassT']) M[k].userData.ndSkip = true;
  M.glass.userData.noCast = true; M.glassT.userData.noCast = true;
  const signBox = (o, w, h, d, x, y, z, ry = 0, frame = M.dark, parent = null) => {
    const tex = signs.tex(o); const front = toon({ map: tex, color: '#ffffff' }), mats = [frame, frame, frame, frame, front, frame];
    const m = new THREE.Mesh(box(w, h, d), mats); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; (parent || scene).add(m); return m;
  };
  const glowSign = (o, w, h, d, x, y, z, ry = 0, frame = M.dark, parent = null) => {
    const tex = signs.tex(o); const front = basic({ map: tex, color: '#ffffff' }), mats = [frame, frame, frame, frame, front, frame];
    const m = new THREE.Mesh(box(w, h, d), mats); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; (parent || scene).add(m); return m;
  };

  const { x0: HX0, x1: HX1, z0: HZ0, z1: HZ1, h: HH } = L.HALL;
  // ================= ground everywhere =================
  { const g = plane(5200, 5200, 220, 220); const m = add(g, M.grass, 0, -1.0, 0, scene, { cast: false }); m.material = toon({ map: T(P.grass(6), 1, 1), color: '#ffffff' }); }
  // apron (north) and taxiways
  bake(uvs(plane(560, 125), 560 / 8, 125 / 8), M.apron, 0, 0.0, HZ0 - 62.5);
  bake(uvs(plane(2400, 52), 2400 / 10, 52 / 10), M.runway, 0, 0.012, L.RUNWAY_Z);
  bake(uvs(plane(2400, 22), 2400 / 8, 22 / 8), M.apron, 0, 0.01, L.RUNWAY_Z + 40);
  // landside (south): road + parking, south runway far away
  bake(uvs(plane(560, 60), 70, 7.5), M.road, 0, 0.0, 52);
  bake(uvs(plane(2400, 52), 240, 5.2), M.runway, 0, 0.012, L.RUNWAY2_Z);
  // curb (east)
  bake(uvs(plane(7, 90), 7 / 4, 90 / 4), M.concrete, HX1 + 3.5, 0.08, 0);
  bake(uvs(plane(14, 400), 14 / 8, 400 / 8), M.road, HX1 + 13, 0.0, 0);

  // ================= TERMINAL HALL =================
  bake(uvs(plane(HX1 - HX0, HZ1 - HZ0), (HX1 - HX0) / 4, (HZ1 - HZ0) / 4), M.floor, 0, 0.0, 0);
  // colored floor inlays (walkway bands) as thin real slabs
  for (const [x, z, w, d, m] of [[0, 1.6, 64, 0.5, M.teal], [0, -1.6, 64, 0.22, M.yellow], [0, -7.6, 26, 0.18, M.red]]) bake(box(w, 0.012, d), m, x, 0.006, z);
  // ceiling slab with round skylight holes (also the roof seen from outside)
  { const s = new THREE.Shape(); s.moveTo(HX0 - 0.6, HZ0 - 0.6); s.lineTo(HX1 + 0.6, HZ0 - 0.6); s.lineTo(HX1 + 0.6, HZ1 + 0.6 + L.SHOPD); s.lineTo(HX0 - 0.6, HZ1 + 0.6 + L.SHOPD); s.closePath();
    for (const [x, z] of L.SKY) { const h = new THREE.Path(); h.absarc(x, z, 3, 0, PI * 2, true); s.holes.push(h); }
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: false, curveSegments: 24 }); g.rotateX(PI / 2); g.translate(0, HH + 0.7, 0);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3, uv.getY(i) / 3);
    g.groups.forEach((gr) => { gr.materialIndex = gr.materialIndex === 0 ? 1 : 0; });
    const m = add(g, [M.roofZinc, M.ceil], 0, 0, 0, scene, { cast: false }); m.userData.roof = true;
    const g2 = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false, curveSegments: 24 }); g2.rotateX(PI / 2); g2.translate(0, HH + 0.79, 0);
    add(g2, M.roofZinc, 0, 0, 0, scene, { cast: false });
    // skylight domes (glass) + rings
    for (const [x, z] of L.SKY) { const d = add(new THREE.SphereGeometry(3.05, 24, 10, 0, PI * 2, 0, PI / 2), M.glassT, x, HH + 0.7, z, scene, { cast: false }); d.userData.ndSkip = true;
      bake(new THREE.TorusGeometry(3.05, 0.14, 8, 32), M.steelD, x, HH + 0.72, z, 0, PI / 2); bake(new THREE.TorusGeometry(3.0, 0.12, 8, 32), M.white, x, HH - 0.02, z, 0, PI / 2);
      for (let k = 0; k < 6; k++) bake(new THREE.TorusGeometry(3.05, 0.05, 6, 24, PI), M.steelD, x, HH + 0.7, z, k * PI / 6, 0, 0); }
  }
  // beams across the ceiling
  for (let x = HX0 + 6; x < HX1; x += 6) bake(tbox(0.5, 0.7, HZ1 - HZ0, 3), M.white, x, HH - 0.35, 0);
  // hanging lamp bars
  for (let x = HX0 + 3; x < HX1; x += 6) for (const z of [-9, -3, 3, 9]) { bake(box(2.2, 0.16, 0.36), M.steelD, x, 8.2, z); bake(box(2.0, 0.04, 0.26), M.lamp, x, 8.11, z); for (const dx of [-0.9, 0.9]) bake(cyl(0.015, 0.015, HH - 8.2, 4), M.steelD, x + dx, 8.2 + (HH - 8.2) / 2, z); }
  // ---- north glass curtain wall ----
  { const z = HZ0; bake(tbox(HX1 - HX0, 0.5, 0.5, 2), M.concrete, 0, 0.25, z);
    for (let x = HX0; x <= HX1 + 0.01; x += 3) bake(box(0.2, HH, 0.34), M.steelD, x, HH / 2, z);
    for (const y of [0.5, 3.6, 6.8, HH - 0.1]) bake(box(HX1 - HX0, 0.16, 0.3), M.steelD, 0, y, z);
    const gl = add(new THREE.PlaneGeometry(HX1 - HX0, HH - 0.5), M.glass, 0, (HH + 0.5) / 2, z + 0.02, scene, { cast: false, receive: false }); gl.userData.ndSkip = true;
    // gate portals with signs
    L.GATES.forEach((gx, i) => { bake(box(0.36, 3.2, 0.6), M.navy, gx - 1.6, 1.6, z + 0.2); bake(box(0.36, 3.2, 0.6), M.navy, gx + 1.6, 1.6, z + 0.2); bake(box(3.56, 0.5, 0.6), M.navy, gx, 3.35, z + 0.2);
      signBox({ text: `PORTE ${32 + i * 2}  ·  GATE ${32 + i * 2}`, bg: '#24305a', fg: '#ffd23f', w: 1024, h: 160 }, 3.4, 0.5, 0.08, gx, 3.35, z + 0.52);
      bake(box(3.0, 0.02, 1.2), M.yellow, gx, 0.012, z + 1.4); });
  }
  // ---- south wall with shopfronts (+ shop boxes behind) ----
  const shopSpans = [[L.NEWS.x0, L.NEWS.x1], [L.PHARMA.x0, L.PHARMA.x1], [L.CAFE.x0, L.CAFE.x1], [L.RESTROOM.door - 1.2, L.RESTROOM.door + 1.2]];
  { const z = HZ1; let x = HX0; const spans = [...shopSpans].sort((a, b) => a[0] - b[0]);
    for (const [a, b] of spans) { if (a > x) bake(tbox(a - x, HH, 0.6, 3), M.wall, (x + a) / 2, HH / 2, z + 0.3); const top = b - a > 3 ? 4.3 : 2.9; bake(tbox(b - a, HH - top, 0.6, 3), M.wall, (a + b) / 2, top + (HH - top) / 2, z + 0.3); x = b; }
    bake(tbox(HX1 - x, HH, 0.6, 3), M.wall, (x + HX1) / 2, HH / 2, z + 0.3);
    bake(box(HX1 - HX0, 0.3, 0.12), M.teal, 0, 0.15, z - 0.02);   // skirting
  }
  const shop = (x0, x1, back, signO, bandCol, counter = true) => { const z = HZ1, D = L.SHOPD, w = x1 - x0, cx = (x0 + x1) / 2;
    bake(uvs(plane(w, D), w / 4, D / 4), M.floor, cx, 0.004, z + D / 2);
    bake(tbox(w, 4.3, 0.3, 3), M.wall2, cx, 2.15, z + D + 0.15); bake(box(w - 0.4, 2.6, 0.1), back, cx, 1.8, z + D - 0.02);
    for (const sx of [x0, x1]) bake(tbox(0.3, 4.3, D, 3), M.wall2, sx + (sx === x0 ? 0.15 : -0.15), 2.15, z + D / 2);
    bake(box(w, 0.2, D), M.white, cx, 4.3, z + D / 2);
    for (let k = 0; k < Math.floor(w / 2); k++) { bake(box(0.9, 0.06, 0.3), M.lamp, x0 + 1 + k * 2, 4.18, z + D / 2); }
    bake(box(w + 0.4, 1.15, 0.3), bandCol, cx, 4.9, z - 0.16); signBox(signO, w * 0.86, 0.85, 0.06, cx, 4.9, z - 0.34, PI);
    if (counter) { bake(tbox(w - 1.2, 1.05, 0.7, 1), M.wood, cx, 0.525, z + 0.9); bake(box(w - 1.0, 0.08, 0.9), M.cream, cx, 1.09, z + 0.9); }
  };
  shop(L.NEWS.x0, L.NEWS.x1, M.shelfC, { text: 'PRESSE · JOURNAUX', bg: '#2f6fb8', fg: '#ffffff', icon: 'suitcase', iconCol: '#ffd23f' }, M.blue);
  shop(L.PHARMA.x0, L.PHARMA.x1, M.shelfA, { text: 'PHARMACIE', bg: '#f6f6f2', fg: '#1f9a52', icon: 'cross', iconCol: '#1fae5a', border: '#1f9a52' }, M.green);
  shop(L.CAFE.x0, L.CAFE.x1, M.shelfB, { text: 'CAFÉ · CROISSANTS', bg: '#7a3f22', fg: '#ffe2a8', icon: 'cup', iconCol: '#ffe2a8' }, M.orange);
  // café extras: pastry case, coffee machine, menu board "THE USUAL"
  { const z = HZ1, cx = (L.CAFE.x0 + L.CAFE.x1) / 2;
    bake(box(2.6, 0.5, 0.6), M.glassT, cx - 2.4, 1.38, z + 0.75); bake(box(2.6, 0.06, 0.66), M.steel, cx - 2.4, 1.64, z + 0.75);
    for (let i = 0; i < 6; i++) bake(new THREE.TorusGeometry(0.09, 0.05, 6, 10, PI), M.orange, cx - 3.4 + i * 0.4, 1.2, z + 0.75, 0, 0, 0);
    bake(box(0.7, 0.7, 0.5), M.steel, cx + 2.2, 1.45, z + 2.9); bake(box(0.5, 0.2, 0.3), M.black, cx + 2.2, 1.5, z + 2.62);
    signBox({ lines: [{ t: 'MENU', s: 0.8, c: '#ffd23f' }, { t: 'CAFÉ ......... 2F', s: 1 }, { t: 'CROISSANT ... 3F', s: 1 }, { t: 'THE USUAL ... ♥', s: 1.1, c: '#ff8fa3' }], bg: '#26302c', fg: '#f4efe2', align: 'left', w: 640, h: 512, border: '#8a6440' }, 2.4, 1.9, 0.08, cx + 0.2, 3.1, z + D_(-0.1), PI); }
  function D_(o) { return L.SHOPD + o; }
  // pharmacy extras: spinning green cross (dynamic) + counter scale
  const pharmCross = new THREE.Group(); pharmCross.position.set((L.PHARMA.x0 + L.PHARMA.x1) / 2 + 4.6, 5.0, HZ1 - 0.9); scene.add(pharmCross);
  { const g = mat('#22c25e'); add(box(0.9, 0.3, 0.12), g, 0, 0, 0, pharmCross); add(box(0.3, 0.9, 0.12), g, 0, 0, 0, pharmCross); add(box(0.08, 0.08, 0.7), M.steelD, 0, 0, 0.4, pharmCross); }
  // restroom (room behind the south wall)
  const RR = L.RESTROOM;
  { const w = RR.x1 - RR.x0, d = RR.z1 - RR.z0, cx = (RR.x0 + RR.x1) / 2, cz = (RR.z0 + RR.z1) / 2;
    bake(uvs(plane(w, d), w / 2, d / 2), M.tile, cx, 0.004, cz);
    bake(tbox(0.3, 4.2, d, 2), M.tileW, RR.x0 - 0.15, 2.1, cz); bake(tbox(0.3, 4.2, d, 2), M.tileW, RR.x1 + 0.15, 2.1, cz);
    // south wall with a window (opening x in [cx-1.6, cx+1.6], y in [1.4, 3.2])
    const wz = RR.z1 + 0.15; bake(tbox(w, 1.4, 0.3, 2), M.tileW, cx, 0.7, wz); bake(tbox(w, 1.0, 0.3, 2), M.tileW, cx, 3.7, wz);
    bake(tbox(cx - 1.6 - RR.x0, 1.8, 0.3, 2), M.tileW, (RR.x0 + cx - 1.6) / 2, 2.3, wz); bake(tbox(RR.x1 - cx - 1.6, 1.8, 0.3, 2), M.tileW, (RR.x1 + cx + 1.6) / 2, 2.3, wz);
    for (const x of [cx - 1.6, cx, cx + 1.6]) bake(box(0.1, 1.8, 0.2), M.white, x, 2.3, wz - 0.05); bake(box(3.3, 0.1, 0.2), M.white, cx, 3.2, wz - 0.05); bake(box(3.3, 0.1, 0.3), M.white, cx, 1.4, wz - 0.1);
    const g2 = add(new THREE.PlaneGeometry(3.2, 1.8), M.glass, cx, 2.3, wz, scene, { cast: false }); g2.userData.ndSkip = true;
    bake(box(w, 0.2, d), M.white, cx, 4.2, cz);
    for (let k = 0; k < 3; k++) bake(box(1.0, 0.05, 0.3), M.lampW, RR.x0 + 2 + k * 3, 4.08, cz);
    // tile band
    for (const sx of [RR.x0 + 0.01, RR.x1 - 0.01]) bake(box(0.02, 0.18, d), M.blue, sx, 1.5, cz);
    // sinks + mirrors on the east wall (facing -x)
    for (let k = 0; k < 3; k++) { const z = RR.z0 + 1.8 + k * 2.0;
      bake(box(0.7, 0.18, 0.9), M.white, RR.x1 - 0.4, 0.9, z); bake(new THREE.SphereGeometry(0.32, 14, 6, 0, PI * 2, PI / 2, PI / 2), M.white, RR.x1 - 0.42, 0.98, z, 0, 0, 0, 1, 0.5, 1.2);
      bake(cyl(0.03, 0.03, 0.3, 8), M.steel, RR.x1 - 0.12, 1.14, z); bake(cyl(0.025, 0.025, 0.24, 8), M.steel, RR.x1 - 0.22, 1.27, z, 0, 0, PI / 2);
      bake(box(0.04, 1.0, 1.4), M.steelD, RR.x1 - 0.02, 1.85, z); bake(box(0.02, 0.9, 1.3), mat('#bfe3f2'), RR.x1 - 0.045, 1.85, z); }
    // stalls on the west side
    for (let k = 0; k < 3; k++) { const z = RR.z0 + 1.6 + k * 2.0; bake(box(1.6, 2.1, 0.06), M.teal, RR.x0 + 0.8, 1.15, z - 0.95); bake(box(0.06, 2.0, 1.7), M.tealSeat, RR.x0 + 1.6, 1.15, z); bake(sph(0.04, 6, 4), M.steel, RR.x0 + 1.66, 1.1, z + 0.6); }
    bake(box(1.6, 2.1, 0.06), M.teal, RR.x0 + 0.8, 1.15, RR.z0 + 1.6 + 2 * 2.0 + 0.95);
    // hand dryer, bin, soap
    bake(box(0.3, 0.4, 0.22), M.white, RR.x1 - 0.12, 1.4, RR.z1 - 0.6); bake(cyl(0.22, 0.2, 0.6, 12), M.steelD, RR.x1 - 0.5, 0.3, RR.z1 - 1.2);
    signBox({ text: 'TOILETTES', bg: '#2f6fb8', fg: '#ffffff', icon: 'wc', iconCol: '#ffffff', w: 768, h: 192 }, 2.6, 0.62, 0.08, RR.door, 3.4, HZ1 - 0.06, PI);
  }
  // ---- west wall + transfer counters ----
  bake(tbox(0.6, HH, HZ1 - HZ0 + L.SHOPD + 0.6, 3), M.wall, HX0 - 0.3, HH / 2, (L.SHOPD + 0.6) / 2);
  const shutters = [];
  L.COUNTERS.zs.forEach((z, i) => { const x = L.COUNTERS.x, nm = L.COUNTERS.names[i];
    const cols = ['#d23a33', '#2f6fb8', '#f08a24', '#2a9d8f', '#8a4fbf'];
    bake(tbox(1.1, 1.1, 3.6, 1), M.wood, x + 1.2, 0.55, z); bake(box(1.3, 0.08, 3.8), M.cream, x + 1.2, 1.12, z);
    bake(box(0.2, 3.6, 4.4), M.wall2, x - 0.3, 1.8, z);
    for (const s of [-1, 1]) bake(box(1.6, 3.6, 0.2), M.wall2, x + 0.8, 1.8, z + s * 2.2);
    bake(box(1.8, 0.7, 4.6), new THREE.MeshToonMaterial({ gradientMap: ctx.grad, color: cols[i] }), x + 0.9, 3.95, z);
    signBox({ text: nm, bg: '#1d2433', fg: '#ffffff', w: 1024, h: 200, stripe: true, stripeCol: cols[i] }, 3.8, 0.6, 0.06, x + 1.85, 3.95, z, PI / 2);
    // screens behind the counter
    bake(box(0.1, 0.5, 0.8), M.black, x + 0.1, 2.0, z - 0.8); bake(box(0.12, 0.42, 0.7), emis('#9fd8ff', 0.9), x + 0.14, 2.0, z - 0.8);
    // roller shutter (dynamic, slides down in front of the counter)
    const sh = new THREE.Group(); sh.position.set(x + 1.85, 3.6, z); scene.add(sh);
    const tex = signs.tex({ lines: [{ t: 'FERMÉ', s: 1.1, c: '#ffffff' }, { t: 'CLOSED', s: 0.8, c: '#ffd23f' }], bg: '#d23a33', w: 512, h: 512, radius: 0, border: '#ffffff' });
    const sm = new THREE.Mesh(box(0.08, 3.0, 3.6), [toon({ map: tex }), M.steel, M.steel, M.steel, M.steel, M.steel]); sm.position.y = -1.5; sm.castShadow = true; sh.add(sm);
    const ribsM = add(box(0.06, 3.0, 3.6), M.ribs, -0.06, -1.5, 0, sh); ribsM.visible = true;
    sh.userData.base = 3.6; shutters.push(sh);
  });
  // ---- east wall with the SORTIE doors ----
  const DZ = L.DOORS;
  { const x = HX1 + 0.3, a = DZ.z - DZ.w / 2, b = DZ.z + DZ.w / 2;
    bake(tbox(0.6, HH, a - HZ0, 3), M.wall, x, HH / 2, (HZ0 + a) / 2); bake(tbox(0.6, HH, HZ1 + L.SHOPD + 0.6 - b, 3), M.wall, x, HH / 2, (b + HZ1 + L.SHOPD + 0.6) / 2);
    bake(tbox(0.6, HH - DZ.h, DZ.w, 3), M.wall, x, DZ.h + (HH - DZ.h) / 2, DZ.z);
    bake(box(0.7, 0.25, DZ.w + 0.5), M.steelD, x - 0.05, DZ.h + 0.12, DZ.z); for (const s of [-1, 1]) bake(box(0.7, DZ.h, 0.25), M.steelD, x - 0.05, DZ.h / 2, DZ.z + s * (DZ.w / 2 + 0.12));
    bake(box(1.2, 0.02, DZ.w), M.black, x - 1.0, 0.012, DZ.z);
  }
  const doorL = new THREE.Group(), doorR = new THREE.Group(); scene.add(doorL); scene.add(doorR);
  for (const [gD, s] of [[doorL, -1], [doorR, 1]]) { gD.position.set(HX1 + 0.15, 0, DZ.z + s * DZ.w / 4);
    add(box(0.08, DZ.h - 0.1, DZ.w / 2), M.glassT, 0, DZ.h / 2, 0, gD).userData.ndSkip = true;
    add(box(0.12, 0.12, DZ.w / 2), M.steel, 0, DZ.h - 0.1, 0, gD); add(box(0.12, 0.12, DZ.w / 2), M.steel, 0, 0.08, 0, gD);
    add(box(0.12, DZ.h - 0.1, 0.1), M.steel, 0, DZ.h / 2, -s * (DZ.w / 4 - 0.05), gD); add(box(0.12, DZ.h - 0.1, 0.1), M.steel, 0, DZ.h / 2, s * (DZ.w / 4 - 0.05), gD);
    add(box(0.13, 0.12, 1.2), M.red, 0, 1.3, 0, gD); }
  const exitSign = glowSign({ text: 'SORTIE · EXIT', bg: '#1f9a52', fg: '#ffffff', icon: 'exit', iconCol: '#ffffff', w: 1024, h: 220 }, 3.6, 0.78, 0.1, HX1 - 0.1, DZ.h + 0.75, DZ.z, -PI / 2);
  const xLamp = new THREE.Group(); xLamp.position.set(HX1 - 0.25, DZ.h + 0.75, DZ.z + 2.5); scene.add(xLamp);
  const xOn = emis('#ff3b30', 1.0), xOff = mat('#5a2424');
  const xBars = [add(box(0.12, 0.85, 0.2), xOff, 0, 0, 0, xLamp), add(box(0.12, 0.85, 0.2), xOff, 0, 0, 0, xLamp)]; xBars[0].rotation.x = PI / 4; xBars[1].rotation.x = -PI / 4;
  add(box(0.1, 1.0, 1.0), M.dark, 0.06, 0, 0, xLamp);
  // ---- passport booths ----
  const B = L.BOOTHS;
  B.zs.forEach((z, i) => { const x = B.x;
    bake(tbox(2.4, 1.15, 2.0, 1), M.navy, x, 0.575, z); bake(box(2.6, 0.1, 2.2), M.white, x, 1.2, z);
    bake(box(2.4, 0.12, 2.0), M.navy, x, 2.45, z); for (const [dx, dz] of [[-1.15, -0.95], [1.15, -0.95], [-1.15, 0.95], [1.15, 0.95]]) bake(box(0.1, 1.3, 0.1), M.steelD, x + dx, 1.85, z + dz);
    for (const s of [-1, 1]) { const gq = add(new THREE.PlaneGeometry(2.3, 1.2), M.glassT, x, 1.85, z + s * 1.0, scene, { cast: false }); gq.userData.ndSkip = true; }
    const gw = add(new THREE.PlaneGeometry(1.9, 1.2), M.glassT, x - 1.2, 1.85, z, scene, { cast: false }); gw.rotation.y = PI / 2; gw.userData.ndSkip = true;
    signBox({ text: String(i + 1), bg: '#ffd23f', fg: '#1d2433', w: 256, h: 256 }, 0.5, 0.5, 0.5, x, 2.85, z);
    bake(box(0.5, 0.3, 0.4), M.black, x + 0.3, 1.38, z + (i % 2 ? 0.5 : -0.5)); bake(box(0.46, 0.04, 0.36), emis('#9fd8ff', 0.8), x + 0.3, 1.54, z + (i % 2 ? 0.5 : -0.5));
  });
  signBox({ lines: [{ t: 'CONTRÔLE DES PASSEPORTS', s: 1, c: '#ffd23f' }, { t: 'PASSPORT CONTROL', s: 0.8, c: '#ffffff' }], bg: '#1d2433', w: 1400, h: 330, icon: 'passport', iconCol: '#ffd23f' }, 8.4, 2.0, 0.14, B.x - 1.4, 5.8, 0, -PI / 2);
  for (const dz of [-3.6, 3.6]) bake(cyl(0.03, 0.03, HH - 6.8, 4), M.steelD, B.x - 1.4, 6.8 + (HH - 6.8) / 2, dz);
  // queue stanchions with belts (lanes toward the booths)
  for (let x = 17; x <= 24.5; x += 1.5) for (const z of [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5]) { bake(cyl(0.035, 0.035, 0.95, 8), M.steel, x, 0.475, z); bake(cyl(0.16, 0.18, 0.04, 12), M.steel, x, 0.02, z); bake(sph(0.05, 8, 6), M.steel, x, 0.97, z); if (x < 24.5) bake(box(1.5, 0.06, 0.012), M.blue, x + 0.75, 0.9, z); }
  // barrier arm (dynamic, tricolour) in the middle lane
  const barrier = new THREE.Group(); barrier.position.set(L.BARRIER.x, 1.0, L.BARRIER.z - 1.4); scene.add(barrier);
  add(box(0.3, 1.0, 0.3), M.steelD, 0, -0.5, 0, scene).position.set(L.BARRIER.x, 0.5, L.BARRIER.z - 1.4);
  { const bar = new THREE.Group(); barrier.add(bar); const cols = [mat('#2a4fa8'), M.white, mat('#d23a33')];
    for (let k = 0; k < 6; k++) add(box(0.09, 0.09, 0.45), cols[k % 3], 0, 0, 0.25 + k * 0.45, bar); barrier.userData.bar = bar; }
  // ---- pillars with posters, clock, calendar ----
  const posters = [{ t: 'VISITEZ NICE', bg: '#ffb347', fg: '#1d4e89' }, { t: 'ROMA', bg: '#d94f3d', fg: '#ffe6a8' }, { t: 'LES ALPES', bg: '#4f9fd9', fg: '#ffffff' }, { t: 'CROISSANT CO.', bg: '#ffe0a8', fg: '#8a3b12' }, { t: 'BON VOYAGE', bg: '#2a9d8f', fg: '#fff3c4' }, { t: 'LONDRES', bg: '#24305a', fg: '#ffd23f' }];
  L.PILLARS.forEach(([x, z], i) => { bake(cyl(0.55, 0.55, HH, 20), M.white, x, HH / 2, z); bake(cyl(0.58, 0.58, 0.3, 20), M.teal, x, 2.4, z); bake(cyl(0.62, 0.62, 0.25, 20), M.steelD, x, 0.125, z);
    const p = posters[i % posters.length]; if (x === L.CAL.x && z === -6) return;
    signBox({ lines: [{ t: p.t, s: 1 }], bg: p.bg, fg: p.fg, w: 400, h: 600, border: '#ffffff', grad: true }, 0.8, 1.2, 0.04, x, 1.45, z + (z < 0 ? 0.58 : -0.58), z < 0 ? 0 : PI); });
  // calendar (dynamic texture) on pillar (12,-6), facing +z
  const [calC, calG] = cv(256, 320); const calTex = new THREE.CanvasTexture(calC); calTex.colorSpace = THREE.SRGBColorSpace;
  const calendar = new THREE.Mesh(box(0.62, 0.78, 0.05), [M.white, M.white, M.white, M.white, toon({ map: calTex }), M.white]); calendar.position.set(L.CAL.x, L.CAL.y, L.CAL.z + 0.17); scene.add(calendar); calendar.castShadow = true;
  bake(box(0.7, 0.12, 0.1), M.red, L.CAL.x, L.CAL.y + 0.42, L.CAL.z + 0.17);
  let calKey = '';
  const drawCal = (top, big, sub) => { const k = top + big + sub; if (k === calKey) return; calKey = k; const g = calG;
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#d23a33'; g.fillRect(0, 0, 256, 80); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    signs.fitFont(g, top, 220, 60, 'Lilita One'); g.fillText(top, 128, 44); g.fillStyle = '#1d2433'; signs.fitFont(g, big, 220, 140, 'Lilita One'); g.fillText(big, 128, 178);
    g.fillStyle = '#6b737d'; signs.fitFont(g, sub, 220, 44, 'Lilita One'); g.fillText(sub, 128, 278); calTex.needsUpdate = true; };
  drawCal('MAI', '1988', '');
  // wall clock above the café (dynamic hands)
  const makeClock = (x, y, z, s, ry) => { const clock = new THREE.Group(); clock.position.set(x, y, z); clock.scale.setScalar(s); clock.rotation.y = ry; scene.add(clock);
    const face = add(cyl(1.0, 1.0, 0.12, 40), M.white, 0, 0, 0, clock); face.rotation.x = PI / 2; add(new THREE.TorusGeometry(1.0, 0.09, 8, 40), M.navy, 0, 0, -0.05, clock);
    for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2; add(box(0.06, k % 3 ? 0.14 : 0.26, 0.03), M.dark, Math.sin(a) * 0.82, Math.cos(a) * 0.82, -0.08, clock).rotation.z = -a; }
    const hr = new THREE.Group(), mn = new THREE.Group(), sc = new THREE.Group(); for (const h of [hr, mn, sc]) { h.position.z = -0.1; clock.add(h); }
    add(box(0.09, 0.5, 0.03), M.dark, 0, 0.22, 0, hr); add(box(0.06, 0.78, 0.03), M.dark, 0, 0.36, -0.02, mn); add(box(0.025, 0.85, 0.02), M.red, 0, 0.3, -0.04, sc); add(cyl(0.06, 0.06, 0.06, 12), M.red, 0, 0, -0.06, clock).rotation.x = PI / 2;
    clock.userData = { hr, mn, sc }; return clock; };
  const clock = makeClock(L.CLOCK.x, L.CLOCK.y, L.CLOCK.z, 1, 0);
  const clock2 = makeClock(-12, 3.2, -5.4, 0.45, PI);
  // ---- the bench row: blue benches + THE red bench ----
  const benchAt = (x, seatM, legM) => { const z = L.BENCH.z, len = L.BENCH.len;
    bake(tbox(len, 0.12, 0.62, 1), seatM, x, L.BENCH.seat - 0.06, z); bake(tbox(len, 0.62, 0.1, 1), seatM, x, L.BENCH.seat + 0.36, z - 0.33, 0, -0.12);
    for (const s of [-1, 1]) { bake(box(0.08, L.BENCH.seat, 0.5), legM, x + s * (len / 2 - 0.15), L.BENCH.seat / 2, z); bake(box(0.08, 0.06, 0.6), legM, x + s * (len / 2 - 0.15), 0.03, z); bake(box(0.08, 0.3, 0.5), legM, x + s * (len / 2 + 0.02), L.BENCH.seat + 0.15, z); } };
  L.BLUE_BENCHES.forEach((x) => benchAt(x, M.blueSeat, M.steelD));
  const redBench = new THREE.Group(); redBench.position.set(L.BENCH.x, 0, 0); scene.add(redBench);
  { const z = L.BENCH.z, len = L.BENCH.len;
    add(tbox(len, 0.12, 0.62, 1), M.redSeat, 0, L.BENCH.seat - 0.06, z, redBench); const bk = add(tbox(len, 0.62, 0.1, 1), M.redSeat, 0, L.BENCH.seat + 0.36, z - 0.33, redBench); bk.rotation.x = -0.12;
    for (const s of [-1, 1]) { add(box(0.08, L.BENCH.seat, 0.5), M.steelD, s * (len / 2 - 0.15), L.BENCH.seat / 2, z, redBench); add(box(0.08, 0.06, 0.6), M.steelD, s * (len / 2 - 0.15), 0.03, z, redBench); add(box(0.08, 0.3, 0.5), M.steelD, s * (len / 2 + 0.02), L.BENCH.seat + 0.15, z, redBench); } }
  // bench-side clutter: bins, palms, a little suitcase heap, "RESIDENT" doormat (dynamic), "POPULATION: 1" sign (dynamic)
  const soil = mat('#5a3d2a');
  const palm = (x, z, h = 2.6, s = 1, dyn = false) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
    const put = (geo, m, px, py, pz, rxx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { if (dyn) { const o = add(geo, m, px, py, pz, g); o.rotation.set(rxx, ry, rz); o.scale.set(sx, sy, sz); } else bake(geo, m, x + px * s, py * s, z + pz * s, ry, rxx, rz, sx * s, sy * s, sz * s); };
    put(cyl(0.42, 0.32, 0.7, 14), M.pot, 0, 0.35, 0); put(cyl(0.38, 0.38, 0.05, 14), soil, 0, 0.68, 0);
    put(cyl(0.07, 0.1, h, 8), M.trunk, 0, 0.7 + h / 2, 0, 0, 0, 0.05);
    for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2; put(new THREE.ConeGeometry(0.22, 1.5, 4), k % 2 ? M.leaf : M.leaf2, Math.cos(a) * 0.55, 0.7 + h + 0.05, Math.sin(a) * 0.55, Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25, 1, 1, 0.35); }
    if (dyn) scene.add(g); return g; };
  palm(-2.1, -12.7, 2.6); palm(2.3, -12.9, 2.3);
  for (const x of [-5.2, 5.2, 12.2, -12.2]) { bake(cyl(0.24, 0.2, 0.75, 14), M.steelD, x, 0.375, L.BENCH.z + 0.1); bake(cyl(0.25, 0.25, 0.04, 14), M.black, x, 0.77, L.BENCH.z + 0.1); }
  const growPalm = palm(-1.75, -9.6, 1.2, 0.7, true);   // the little palm that grows over the years
  const mat_ = new THREE.Group(); scene.add(mat_); mat_.position.set(0, 0.01, L.BENCH.z + 0.85);
  { const tx = signs.tex({ text: 'RESIDENT', bg: '#8a5a32', fg: '#ffe2a8', w: 512, h: 200, radius: 30 }); add(box(1.6, 0.03, 0.62), [M.woodD, M.woodD, toon({ map: tx }), M.woodD, M.woodD, M.woodD], 0, 0, 0, mat_); }
  const popSign = new THREE.Group(); scene.add(popSign); popSign.position.set(1.9, 0, L.BENCH.z + 0.55);
  { add(cyl(0.04, 0.04, 1.3, 8), M.steelD, 0, 0.65, 0, popSign); add(cyl(0.2, 0.22, 0.05, 12), M.steelD, 0, 0.025, 0, popSign);
    signBox({ lines: [{ t: 'TERMINAL 1', s: 0.6, c: '#ffd23f' }, { t: 'POPULATION: 1', s: 1, c: '#ffffff' }], bg: '#1f6f4a', w: 720, h: 360, border: '#ffffff' }, 1.0, 0.5, 0.05, 0, 1.45, 0, 0, M.dark, popSign); }
  // ---- departures board (dynamic canvas) above the bench ----
  const BD = L.BOARD;
  const [bC, bG] = cv(1024, 420); const bTex = new THREE.CanvasTexture(bC); bTex.colorSpace = THREE.SRGBColorSpace; bTex.anisotropy = 8;
  const board = new THREE.Mesh(box(BD.w, BD.h, 0.3), [M.dark, M.dark, M.dark, M.dark, basic({ map: bTex }), M.dark]); board.position.set(BD.x, BD.y, BD.z); board.castShadow = true; scene.add(board);
  for (const s of [-1, 1]) bake(cyl(0.035, 0.035, HH - BD.y - BD.h / 2, 6), M.steelD, BD.x + s * (BD.w / 2 - 0.4), BD.y + BD.h / 2 + (HH - BD.y - BD.h / 2) / 2, BD.z);
  let boardKey = '';
  const drawBoard = (B) => { const key = JSON.stringify(B); if (key === boardKey) return; boardKey = key; const g = bG;
    g.fillStyle = '#141820'; g.fillRect(0, 0, 1024, 420); g.fillStyle = '#ffd23f'; g.fillRect(0, 0, 1024, 70);
    g.fillStyle = '#141820'; g.textBaseline = 'middle'; g.textAlign = 'left'; signs.fitFont(g, B.title || 'DÉPARTS · DEPARTURES', 700, 50, 'Lilita One'); g.fillText(B.title || 'DÉPARTS · DEPARTURES', 70, 38);
    signs.ICON.plane(g, 36, 36, 52, '#141820');
    g.textAlign = 'right'; signs.fitFont(g, B.clock || '09:41', 160, 46, 'Lilita One'); g.fillText(B.clock || '09:41', 1004, 38);
    const rows = B.rows || [];
    rows.forEach((r, i) => { const y = 78 + i * 57; g.fillStyle = i % 2 ? '#1b2130' : '#212838'; g.fillRect(0, y, 1024, 54);
      const fl = r.flip ?? 0; // 0..1 flip progress: squash the row text
      g.save(); g.translate(0, y + 27); g.scale(1, Math.max(0.05, Math.abs(Math.cos(fl * PI)))); g.textAlign = 'left';
      const cols = [[r.time || '', 18, 110, '#ffd23f'], [r.dest || '', 140, 560, r.col || '#ffffff'], [r.flt || '', 720, 140, '#9fd8ff'], [r.st || '', 870, 140, r.stCol || '#7CFC9a']];
      for (const [t, x, w, c] of cols) { g.fillStyle = c; signs.fitFont(g, t, w, 40, 'Lilita One'); g.fillText(t, x, 2); }
      g.restore(); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, y + 26, 1024, 2); });
    bTex.needsUpdate = true; };
  // ARRIVALS sign (blinks in the gag shot) pointing down at the bench
  const arr = new THREE.Group(); arr.position.set(L.ARR.x, L.ARR.y, L.ARR.z); scene.add(arr);
  const arrOn = basic({ map: signs.tex({ text: 'ARRIVÉES · ARRIVALS', bg: '#ffd23f', fg: '#141820', icon: 'arrowDL', iconCol: '#141820', iconSide: 'left', w: 1024, h: 240 }) });
  const arrOff = toon({ map: signs.tex({ text: 'ARRIVÉES · ARRIVALS', bg: '#d9b23a', fg: '#2a2a2a', icon: 'arrowDL', iconCol: '#2a2a2a', iconSide: 'left', w: 1024, h: 240 }) });
  const arrM = new THREE.Mesh(box(3.0, 0.72, 0.1), [M.dark, M.dark, M.dark, M.dark, arrOff, M.dark]); arrM.castShadow = true; arr.add(arrM);
  for (const s of [-1, 1]) bake(cyl(0.025, 0.025, HH - L.ARR.y, 6), M.steelD, L.ARR.x + s * 1.3, L.ARR.y + (HH - L.ARR.y) / 2, L.ARR.z);
  // other overhead wayfinding signs
  signBox({ text: 'TERMINAL 1', bg: '#ffd23f', fg: '#141820', w: 1024, h: 256 }, 4.2, 1.05, 0.12, -9, 6.4, -4.2, 0);
  bake(cyl(0.03, 0.03, HH - 6.9, 6), M.steelD, -10.6, 6.9 + (HH - 6.9) / 2, -4.2); bake(cyl(0.03, 0.03, HH - 6.9, 6), M.steelD, -7.4, 6.9 + (HH - 6.9) / 2, -4.2);
  signBox({ text: 'BAGAGES · BAGGAGE', bg: '#141820', fg: '#ffd23f', icon: 'suitcase', iconCol: '#ffd23f', w: 1024, h: 200 }, 4.0, 0.8, 0.1, -18, 5.6, 2.9, 0);
  // ---- baggage carousel: steel stadium body, moving rubber slats (instanced), suitcases riding the loop, flap housing at the west end ----
  const CR = L.CAROUSEL;
  const stad = (half, r) => { const s = new THREE.Shape(); s.moveTo(-half, -r); s.lineTo(half, -r); s.absarc(half, 0, r, -PI / 2, PI / 2, false); s.lineTo(-half, r); s.absarc(-half, 0, r, PI / 2, PI * 1.5, false); return s; };
  const extr = (shape, h) => { const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 20 }); g.rotateX(-PI / 2); return g; };
  { const outer = stad(CR.half, CR.r + 0.5); outer.holes.push(stad(CR.half, CR.r - 0.5)); bake(extr(outer, 0.4), M.steel, CR.x, 0, CR.z);
    const lip = stad(CR.half, CR.r + 0.53); lip.holes.push(stad(CR.half, CR.r + 0.43)); bake(extr(lip, 0.12), M.steelD, CR.x, 0.4, CR.z);
    bake(extr(stad(CR.half, CR.r - 0.47), 0.66), M.steelD, CR.x, 0, CR.z);
    bake(extr(stad(CR.half - 0.05, CR.r - 0.6), 0.05), M.steel, CR.x, 0.66, CR.z); bake(extr(stad(CR.half - 0.05, CR.r - 0.45), 0.03), M.yellow, CR.x, 0.645, CR.z);
    // flap housing over the west end
    const hx0 = CR.x - CR.half - CR.r - 0.75, hx1 = CR.x - CR.half + 0.55;
    bake(tbox(hx1 - hx0, 0.55, 4.2), M.steel, (hx0 + hx1) / 2, 1.42, CR.z); bake(tbox(hx1 - hx0, 1.7, 0.2), M.steel, (hx0 + hx1) / 2, 0.85, CR.z - 2.0); bake(tbox(hx1 - hx0, 1.7, 0.2), M.steel, (hx0 + hx1) / 2, 0.85, CR.z + 2.0);
    bake(tbox(0.2, 1.7, 4.2), M.steel, hx0, 0.85, CR.z); bake(box(0.06, 1.0, 3.9), M.dark, hx1 - 0.02, 0.62, CR.z);
    for (let k = 0; k < 14; k++) bake(box(0.03, 0.95, 0.24), k % 2 ? M.black : M.dark, hx1 + 0.03, 0.66, CR.z - 1.75 + k * 0.27);
    signBox({ text: 'TAPIS 1 · LONDRES', bg: '#141820', fg: '#ffd23f', icon: 'suitcase', iconCol: '#ffd23f', w: 1024, h: 220 }, 2.6, 0.56, 0.08, hx1 - 0.4, 2.0, CR.z, PI / 2); }
  const slats = new THREE.InstancedMesh(box(0.29, 0.05, 0.84), mat('#2e3038'), 74); slats.castShadow = true; slats.receiveShadow = true; scene.add(slats);
  const bags = []; { const cols = ['#d23a33', '#2f6fb8', '#ffd23f', '#2a9d8f', '#8a4fbf', '#f08a24', '#3b3f52', '#e05a8a'];
    for (let i = 0; i < 8; i++) { const g = new THREE.Group(); const w = 0.62 + (i % 3) * 0.08, h = 0.26 + (i % 2) * 0.08, d = 0.42;
      add(tbox(w, h, d, 1), mat(cols[i]), 0, h / 2, 0, g); add(box(w + 0.02, 0.04, d + 0.02), mat(i % 2 ? '#2a2a2a' : '#e9e5dd'), 0, h * 0.55, 0, g);
      add(box(0.2, 0.06, 0.04), M.black, 0, h + 0.03, 0, g); bags.push(g); scene.add(g); } }
  signBox({ text: 'SORTIE · EXIT', bg: '#141820', fg: '#ffd23f', icon: 'arrowR', iconCol: '#ffd23f', iconSide: 'right', w: 1024, h: 200 }, 4.0, 0.8, 0.1, 15, 6.0, -4, 0);
  signBox({ text: 'CORRESPONDANCES · TRANSFERS', bg: '#141820', fg: '#ffd23f', icon: 'arrowL', iconCol: '#ffd23f', w: 1200, h: 200 }, 4.8, 0.8, 0.1, -27, 6.0, 0, PI / 2);
  // colourful hanging banners (sway)
  const banners = [];
  { const cols = ['#d23a33', '#ffd23f', '#2f6fb8', '#2a9d8f', '#f08a24', '#8a4fbf'];
    for (let i = 0; i < 12; i++) { const x = -30 + i * 5.4, z = i % 2 ? 4.8 : -4.8; if (Math.abs(x) < 4) continue; const m = add(new THREE.PlaneGeometry(1.1, 2.6, 4, 6), toon({ color: cols[i % cols.length], side: THREE.DoubleSide }), x, 8.0, z);
      m.userData.base = m.geometry.attributes.position.array.slice(); m.userData.ph = i; banners.push(m); } }
  // info desk
  { const x = -5.5, z = 4.2; bake(cyl(1.6, 1.6, 1.05, 28), M.wood, x, 0.525, z); bake(cyl(1.7, 1.7, 0.08, 28), M.cream, x, 1.09, z); bake(cyl(0.05, 0.05, 2.8, 6), M.steelD, x, 2.5, z);
    signBox({ text: 'i  INFORMATION', bg: '#2f6fb8', fg: '#ffffff', w: 900, h: 200 }, 2.4, 0.55, 0.3, x, 3.9, z, 0); }
  // YOU ARE HERE floor map + standing sign
  { const [c, g] = cv(512, 512), r = rng(5); g.fillStyle = '#dfeaf2'; g.fillRect(0, 0, 512, 512);
    g.fillStyle = '#9fc4e0'; g.fillRect(30, 40, 452, 120); g.fillStyle = '#ffe9a8'; g.fillRect(30, 180, 452, 150); g.fillStyle = '#c8e6c0'; g.fillRect(30, 350, 452, 120);
    g.strokeStyle = '#24305a'; g.lineWidth = 8; g.strokeRect(30, 40, 452, 430);
    for (let i = 0; i < 9; i++) { g.fillStyle = ['#2f6fb8', '#d23a33', '#2a9d8f', '#f08a24'][i % 4]; g.fillRect(50 + (i % 3) * 150, 200 + ((i / 3) | 0) * 40, 110, 26); }
    g.fillStyle = '#24305a'; g.font = '34px "Lilita One"'; g.textAlign = 'center'; g.fillText('TERMINAL 1', 256, 110); g.fillText('PISTES · RUNWAYS', 256, 420);
    g.fillStyle = '#d23a33'; g.beginPath(); g.arc(256, 300, 26, 0, 7); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.stroke();
    const mm = add(box(7, 0.012, 7), [M.white, M.white, toon({ map: T(c) }), M.white, M.white, M.white], L.MAP.x, 0.008, L.MAP.z, scene, { cast: false }); }
  const yah = new THREE.Group(); yah.position.set(L.MAP.x + 2.2, 0, L.MAP.z - 2.6); scene.add(yah);
  { add(cyl(0.05, 0.05, 2.2, 8), M.steelD, 0, 1.1, 0, yah); add(cyl(0.3, 0.32, 0.06, 14), M.steelD, 0, 0.03, 0, yah);
    signBox({ lines: [{ t: 'VOUS ÊTES ICI', s: 0.7, c: '#ffd23f' }, { t: 'YOU ARE HERE', s: 1, c: '#ffffff' }], bg: '#d23a33', w: 700, h: 360, icon: 'arrowD', iconCol: '#ffffff', iconSide: 'right' }, 1.5, 0.78, 0.08, 0, 2.3, 0, 0, M.dark, yah); }
  // armrest chairs (night shot): two back-to-back rows
  { const C = L.CHAIRS; for (let x = C.x0; x <= C.x1; x += 0.62) for (const s of [-1, 1]) { const z = C.z + s * 0.42;
      bake(tbox(0.56, 0.1, 0.5, 1), M.tealSeat, x, 0.45, z); bake(tbox(0.56, 0.55, 0.08, 1), M.tealSeat, x, 0.78, z - s * 0.26, 0, s * 0.12);
      bake(box(0.06, 0.26, 0.46), M.steelD, x - 0.31, 0.62, z); bake(box(0.1, 0.05, 0.5), M.dark, x - 0.31, 0.76, z); }
    for (let x = C.x0; x <= C.x1; x += 2.48) bake(box(0.1, 0.45, 1.4), M.steelD, x, 0.22, C.z);
    bake(box(C.x1 - C.x0 + 0.6, 0.08, 0.1), M.steelD, (C.x0 + C.x1) / 2 - 0.3, 0.38, C.z); }
  // luggage carts corral, payphones, vending machines, ATM, bins, plants, flags
  for (let k = 0; k < 6; k++) { const x = 31.5 + k * 0.32, z = 10.5; bake(box(0.7, 0.05, 1.0), M.steel, x, 0.32, z); bake(box(0.7, 0.8, 0.04), M.steel, x, 0.75, z - 0.5); bake(cyl(0.02, 0.02, 1.0, 6), M.steel, x, 1.1, z - 0.55, 0, 0, PI / 2); for (const dz of [-0.4, 0.4]) bake(cyl(0.1, 0.1, 0.06, 10), M.black, x, 0.1, z + dz, 0, 0, PI / 2); }
  for (let k = 0; k < 3; k++) { const x = -2.6 + k * 1.0, z = HZ1 - 0.25; bake(box(0.7, 1.1, 0.35), M.blue, x, 1.4, z); bake(box(0.2, 0.5, 0.1), M.black, x - 0.15, 1.5, z - 0.2); bake(box(0.26, 0.3, 0.05), mat('#9fd8ff'), x + 0.12, 1.55, z - 0.2); }
  for (let k = 0; k < 2; k++) { const x = 13.2 + k * 1.2, z = HZ1 - 0.5; bake(box(1.0, 2.0, 0.8), k ? M.red : M.orange, x, 1.0, z); bake(box(0.7, 1.1, 0.04), emis('#cfefff', 0.9), x - 0.05, 1.25, z - 0.41); }
  for (const [x, z] of [[-30, -12.6], [30, -12.6], [-16, -12.8], [16, -12.8], [-30, 12.4], [30, 12.6], [-1, 12.6]]) palm(x, z, 2.2 + ((x * 7) % 3 + 3) % 3 * 0.3, 0.9);
  // ======== EXTERIOR: building shell ========
  // roof parapet + roof sign + flip display "year"
  const concNC = M.concrete.clone(); concNC.userData.noCast = true; const steelNC = M.steelD.clone(); steelNC.userData.noCast = true;
  bake(tbox(HX1 - HX0 + 1.2, 1.0, 0.5, 3), concNC, 0, HH + 1.2, HZ0 - 0.4); bake(tbox(HX1 - HX0 + 1.2, 1.0, 0.5, 3), concNC, 0, HH + 1.2, HZ1 + L.SHOPD + 0.4);
  bake(tbox(0.5, 1.0, HZ1 - HZ0 + L.SHOPD + 1.2, 3), concNC, HX0 - 0.4, HH + 1.2, (HZ0 + HZ1 + L.SHOPD) / 2); bake(tbox(0.5, 1.0, HZ1 - HZ0 + L.SHOPD + 1.2, 3), concNC, HX1 + 0.4, HH + 1.2, (HZ0 + HZ1 + L.SHOPD) / 2);
  signBox({ text: 'AÉROPORT DE PARIS · TERMINAL 1', bg: '#24305a', fg: '#ffffff', w: 2048, h: 220, stripe: true, stripeCol: '#ffd23f' }, 30, 3.2, 0.4, -8, HH + 3.0, HZ0 - 0.6, PI).castShadow = false;
  for (const x of [-21, 5]) bake(box(0.3, 2.4, 0.3), steelNC, x, HH + 2.0, HZ0 - 0.3);
  const [yC, yG] = cv(512, 200); const yTex = new THREE.CanvasTexture(yC); yTex.colorSpace = THREE.SRGBColorSpace;
  const yearDisp = new THREE.Mesh(box(10, 3.6, 0.5), [M.dark, M.dark, M.dark, M.dark, basic({ map: yTex }), basic({ map: yTex })]); yearDisp.position.set(18, HH + 3.2, HZ0 - 0.7); yearDisp.rotation.y = PI; scene.add(yearDisp); yearDisp.castShadow = false;
  bake(box(0.4, 2.4, 0.4), steelNC, 15, HH + 1.6, HZ0 - 0.5); bake(box(0.4, 2.4, 0.4), steelNC, 21, HH + 1.6, HZ0 - 0.5);
  // rooftop clutter (HVAC units, vents, conduit, the cleaner's toolbox): life and parallax for the rooftop glide in shot 4
  { const RT = HH + 0.79;
    for (const [x, z, w, d] of [[11.8, -8.2, 1.6, 1.2], [14.6, -10.8, 1.8, 1.3]]) {
      bake(box(w, 1.1, d), M.steel, x, RT + 0.55, z); bake(box(w + 0.08, 0.08, d + 0.08), M.steelD, x, RT + 1.12, z);
      bake(cyl(0.42, 0.42, 0.12, 20), M.dark, x - w * 0.22, RT + 1.2, z); bake(cyl(0.06, 0.06, 0.14, 8), M.steelD, x - w * 0.22, RT + 1.27, z);
      for (let k = 0; k < 5; k++) bake(box(0.04, 0.7, 0.02), M.steelD, x + w * 0.12 + k * 0.12, RT + 0.6, z + d / 2 + 0.01); }
    for (const [x, z, r, h] of [[8.4, -11.5, 0.14, 1.1], [11.4, -13.6, 0.12, 0.9], [9.0, -9.0, 0.2, 0.6], [16.4, -12.6, 0.1, 1.3]]) {
      bake(cyl(r, r, h, 12), M.steelD, x, RT + h / 2, z); bake(new THREE.ConeGeometry(r * 2.1, r * 1.6, 12), M.steel, x, RT + h + r * 0.6, z); }
    bake(cyl(0.07, 0.07, 14, 8), M.steelD, 9.5, RT + 0.12, -11.3, 0, 0, PI / 2);
    for (let x = 3.5; x <= 15.5; x += 2) bake(box(0.12, 0.12, 0.3), M.dark, x, RT + 0.06, -11.3);
    bake(box(0.55, 0.3, 0.28), M.red, 10.95, RT + 0.15, -12.05, 0.4); bake(box(0.3, 0.06, 0.06), M.black, 10.95, RT + 0.33, -12.05, 0.4); }
  let yKey = '';
  const drawYear = (txt, flip = 0) => { const k = txt + flip.toFixed(2); if (k === yKey) return; yKey = k; const g = yG; g.fillStyle = '#141820'; g.fillRect(0, 0, 512, 200);
    for (let i = 0; i < 4; i++) { const x = 20 + i * 122; g.fillStyle = '#262c3a'; g.fillRect(x, 20, 108, 160); g.save(); g.translate(x + 54, 100); g.scale(1, Math.max(0.06, Math.abs(Math.cos(Math.min(1, flip * (1 + i * 0.25)) * PI)))); g.fillStyle = '#ffd23f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '150px "Lilita One"'; g.fillText(txt[i] || '', 0, 6); g.restore(); g.fillStyle = '#000'; g.fillRect(x, 98, 108, 4); }
    yTex.needsUpdate = true; };
  drawYear('1988');
  // south facade outside of the shops/restroom + east/west outer faces are the walls themselves; shop roof slab
  bake(tbox(HX1 - HX0, 0.6, L.SHOPD + 0.4, 3), M.concrete, 0, 4.6, HZ1 + L.SHOPD / 2 + 0.2);
  bake(tbox(HX1 - HX0, HH - 4.3, 0.5, 3), M.concrete, 0, 4.3 + (HH - 4.3) / 2, HZ1 + L.SHOPD + 0.25);
  // restroom block outside (south of the shops)
  // (its walls are inside the shell's footprint; close the gap between shop back wall and the restroom)
  // canopy over the curb
  { const x0 = HX1 + 0.6, x1 = HX1 + 7.4; bake(box(x1 - x0, 0.35, 70), M.white, (x0 + x1) / 2, 4.6, 0); bake(box(0.3, 0.6, 70), M.teal, x1, 4.6, 0);
    for (let z = -32; z <= 32; z += 8) bake(cyl(0.16, 0.16, 4.6, 10), M.steelD, x1 - 0.4, 2.3, z);
    for (let z = -33; z <= 33; z += 1.6) bake(box(0.25, 0.2, 0.25), M.stripeW, HX1 + 7.3, 0.1, z); // curb stones
    for (let k = 0; k < 7; k++) bake(box(4, 0.012, 0.5), M.stripeW, HX1 + 13, 0.012, -6 + k * 1.0); // crosswalk
    for (let z = -150; z < 150; z += 6) bake(box(0.2, 0.012, 3), M.stripeW, HX1 + 13, 0.012, z);
    for (const z of [-20, -12, 12, 20]) { bake(cyl(0.12, 0.12, 0.9, 8), M.steelD, HX1 + 6.9, 0.45, z); }
    // planters with trees on the curb
    for (const z of [-26, -16, 16, 26]) { bake(box(1.4, 0.6, 1.4), M.concrete, HX1 + 4.5, 0.3, z); bake(cyl(0.1, 0.14, 2.2, 8), M.trunk, HX1 + 4.5, 1.6, z); bake(sph(1.1, 10, 8), M.leaf, HX1 + 4.5, 3.1, z, 0, 0, 0, 1, 0.9, 1); }
    signBox({ text: 'TAXIS', bg: '#ffd23f', fg: '#141820', w: 512, h: 200 }, 1.6, 0.6, 0.1, HX1 + 6.6, 3.6, -10, -PI / 2);
    // parking garage across the road
    bake(tbox(30, 12, 60, 4), M.concrete, HX1 + 36, 6, 0); for (let y = 2.5; y < 12; y += 3) bake(box(30.2, 0.4, 60.2), M.white, HX1 + 36, y, 0);
    signBox({ text: 'P  PARKING', bg: '#2f6fb8', fg: '#ffffff', w: 600, h: 200 }, 6, 2, 0.2, HX1 + 20.8, 9, 0, -PI / 2);
  }
  // parked + moving cars on the road (dynamic)
  const carCols = ['#e8e4dc', '#d23a33', '#2f6fb8', '#ffd23f', '#2a9d8f', '#3b3f4a'];
  const car = (col, taxi = false) => { const g = new THREE.Group(); const body = mat(col);
    add(box(4.2, 0.8, 1.8), body, 0, 0.65, 0, g); add(box(2.4, 0.7, 1.6), body, -0.2, 1.4, 0, g); add(box(2.2, 0.55, 1.62), mat('#9fd0f0'), -0.2, 1.42, 0, g);
    for (const [dx, dz] of [[1.3, 0.85], [-1.3, 0.85], [1.3, -0.85], [-1.3, -0.85]]) add(cyl(0.36, 0.36, 0.25, 12), M.black, dx, 0.36, dz, g).rotation.x = PI / 2;
    add(box(0.1, 0.2, 1.4), emis('#fff4c8', 1), 2.11, 0.75, 0, g); if (taxi) add(box(0.6, 0.22, 0.4), emis('#ffe46b', 1), -0.2, 1.88, 0, g);
    scene.add(g); return g; };
  const cars = []; for (let i = 0; i < 6; i++) { const c = car(carCols[i], i % 3 === 0); cars.push(c); }
  // ambulance (dynamic)
  const amb = new THREE.Group(); scene.add(amb);
  { add(box(5.2, 2.4, 2.3), M.white, 0, 1.5, 0, amb); add(box(1.6, 1.4, 2.2), M.white, 3.1, 1.0, 0, amb); add(box(1.2, 0.8, 2.1), mat('#9fd0f0'), 3.3, 1.45, 0, amb);
    for (const s of [-1, 1]) { add(box(5.2, 0.32, 0.02), mat('#2f9a5a'), 0, 1.3, s * 1.16, amb); add(box(5.2, 0.16, 0.02), M.yellow, 0, 1.05, s * 1.16, amb);
      const t = signs.tex({ text: 'AMBULANCE', bg: '#ffffff', fg: '#2f9a5a', w: 768, h: 160 }); add(new THREE.PlaneGeometry(3.4, 0.6), basic({ map: t }), -0.3, 2.1, s * 1.161, amb).rotation.y = s > 0 ? 0 : PI;
      add(box(0.6, 0.6, 0.02), M.white, -1.4, 1.9, s * 1.17, amb); }
    for (const [dx, dz] of [[1.9, 1.1], [-1.6, 1.1], [1.9, -1.1], [-1.6, -1.1]]) add(cyl(0.42, 0.42, 0.3, 12), M.black, dx, 0.42, dz, amb).rotation.x = PI / 2;
    amb.userData.lb = add(box(0.4, 0.22, 1.6), mat('#2f6fd8'), 2.6, 2.86, 0, amb); amb.userData.lr = add(box(0.4, 0.22, 0.8), mat('#d23a33'), -2.4, 2.8, 0.4, amb);
    amb.userData.on = [basic({ color: '#5aa8ff' }), basic({ color: '#ff5a4a' })]; amb.userData.off = [mat('#2f6fd8'), mat('#d23a33')]; }

  // ======== APRON / RUNWAY ========
  // runway markings (real thin slabs)
  for (let x = -1100; x < 1100; x += 60) bake(box(30, 0.02, 0.9), M.stripeW, x, 0.03, L.RUNWAY_Z);
  for (const s of [-1, 1]) bake(box(2200, 0.02, 0.6), M.stripeW, 0, 0.03, L.RUNWAY_Z + s * 22);
  for (const xe of [-1080, 1080]) for (let k = -8; k <= 8; k++) if (k) bake(box(26, 0.02, 1.4), M.stripeW, xe, 0.03, L.RUNWAY_Z + k * 2.4);
  for (let x = -1100; x < 1100; x += 30) for (const s of [-1, 1]) { bake(box(0.5, 0.35, 0.5), M.steelD, x, 0.18, L.RUNWAY_Z + s * 24.5); bake(box(0.36, 0.2, 0.36), emis('#fff2b0', 1), x, 0.42, L.RUNWAY_Z + s * 24.5); }
  for (let x = -1100; x < 1100; x += 20) bake(box(0.3, 0.2, 0.3), emis('#5ab4ff', 1), x, 0.12, L.RUNWAY_Z + 40 + 10.5);
  for (let x = -260; x < 260; x += 4) bake(box(2.4, 0.015, 0.25), M.stripeY, x, 0.02, HZ0 - 58);   // taxi line
  for (const gx of L.GATES) { for (let z = HZ0 - 4; z > HZ0 - 50; z -= 3) bake(box(0.25, 0.015, 2.0), M.stripeY, gx, 0.02, z); bake(box(8, 0.015, 0.4), M.red, gx, 0.02, HZ0 - 8); }
  // south runway markings
  for (let x = -1100; x < 1100; x += 60) bake(box(30, 0.02, 0.9), M.stripeW, x, 0.03, L.RUNWAY2_Z);
  for (const s of [-1, 1]) bake(box(2200, 0.02, 0.6), M.stripeW, 0, 0.03, L.RUNWAY2_Z + s * 22);
  for (let x = -1100; x < 1100; x += 30) for (const s of [-1, 1]) bake(box(0.36, 0.3, 0.36), emis('#fff2b0', 1), x, 0.3, L.RUNWAY2_Z + s * 24.5);
  // windsock
  const sock = new THREE.Group(); sock.position.set(60, 0, L.RUNWAY_Z + 34); scene.add(sock);
  { add(cyl(0.12, 0.15, 8, 8), M.steel, 0, 4, 0, sock); const s = new THREE.Group(); s.position.y = 7.8; sock.add(s); for (let k = 0; k < 5; k++) { const c = add(cyl(0.7 - k * 0.1, 0.6 - k * 0.1, 0.9, 12, 1), k % 2 ? M.white : M.orange, 0, 0, 0.5 + k * 0.9, s); c.rotation.x = PI / 2; } sock.userData.s = s; }
  // control tower
  { const tx = -95, tz = -66; bake(cyl(3.2, 4.2, 44, 20), M.tower, tx, 22, tz); bake(cyl(6.5, 5.0, 2, 20), M.white, tx, 45, tz); bake(cyl(6.2, 6.6, 4, 20), mat('#2b4a6a'), tx, 48, tz);
    bake(cyl(6.9, 6.9, 1.0, 20), M.white, tx, 50.5, tz); bake(cyl(0.2, 0.2, 8, 6), M.steelD, tx, 55, tz); bake(sph(0.6, 8, 6), emis('#ff4b3a', 1), tx, 59, tz);
    for (let k = 0; k < 3; k++) bake(new THREE.TorusGeometry(3.4 + k * 0.1, 0.12, 6, 20), M.red, tx, 10 + k * 12, tz, 0, PI / 2); }
  // hangars + cargo buildings
  for (const [x, z, w] of [[150, -60, 60], [230, -64, 50], [-190, -60, 56]]) { const g = new THREE.CylinderGeometry(w / 2, w / 2, 40, 24, 1, false, 0, PI); g.rotateZ(PI / 2); g.rotateY(PI / 2); bake(g, M.hangar, x, 0, z - 20);
    bake(box(w * 0.98, w / 2 * 0.9, 0.6), M.steelD, x, w / 4 * 0.9, z + 0.2); signBox({ text: x > 0 ? 'HANGAR ' + (x > 200 ? 'B' : 'A') : 'FRET · CARGO', bg: '#ffffff', fg: '#24305a', w: 1024, h: 200 }, w * 0.5, w * 0.08, 0.3, x, w * 0.32, z + 0.6, 0); }
  // jet bridges from the gates (fixed tunnels) — the parked jets dock here
  const jb = (gx) => { const z0 = HZ0 - 0.3, z1 = HZ0 - 21.5; bake(tbox(3.2, 3.2, z0 - z1, 3.2), M.ribs, gx, 4.9, (z0 + z1) / 2); bake(box(3.4, 0.3, z0 - z1), M.white, gx, 6.6, (z0 + z1) / 2);
    bake(box(4.2, 3.6, 3.6), M.white, gx, 4.9, z1 - 1.6); bake(box(0.7, 3.4, 0.7), M.steelD, gx, 1.7, z1 + 1.6); bake(box(2.4, 0.6, 1.2), M.steelD, gx, 0.4, z1 + 1.6);
    for (const dx of [-0.8, 0.8]) bake(cyl(0.4, 0.4, 0.4, 12), M.black, gx + dx, 0.4, z1 + 1.6, 0, 0, PI / 2); };
  L.GATES.forEach(jb);

  // ======== JETS (fictional liveries) ========
  const livery = (name, c1, c2) => { const [c, g] = cv(1024, 512);
    // CylinderGeometry UVs: u = around (0 = right side +z, 0.25 = belly, 0.5 = left side, 0.75 = top), v = along (canvas top = nose)
    g.fillStyle = '#f7f7f4'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#c9ced6'; g.fillRect(150, 0, 212, 512);
    for (const [u, dir] of [[0, 1], [1024, 1], [512, -1]]) {
      g.fillStyle = c1; g.fillRect(u + dir * 34 - 13, 0, 26, 512); g.fillStyle = c2; g.fillRect(u + dir * 56 - 5, 0, 10, 512);
      for (let v = 70; v < 470; v += 15) { g.fillStyle = '#2b3a4f'; g.beginPath(); g.ellipse(u - dir * 4, v, 5, 6, 0, 0, 7); g.fill(); }
      g.save(); g.translate(u - dir * 58, 210); g.rotate(-PI / 2 * dir); g.fillStyle = c1; g.font = '70px "Lilita One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, 0, 0); g.restore(); }
    return c; };
  const finTex = (name, c1, c2) => { const [c, g] = cv(512, 512); g.fillStyle = c1; g.fillRect(0, 0, 512, 512); g.fillStyle = c2; g.beginPath(); g.arc(300, 260, 120, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(330, 230, 90, 0, 7); g.fill(); g.fillStyle = c1; g.beginPath(); g.arc(365, 210, 80, 0, 7); g.fill(); return c; };
  const JETS = [{ n: 'AIR LUNE', c1: '#2f4fb0', c2: '#ffd23f' }, { n: 'SKYLARK', c1: '#d23a33', c2: '#24305a' }, { n: 'NORDAIR', c1: '#2a9d8f', c2: '#f08a24' }, { n: 'AIR LUNE', c1: '#2f4fb0', c2: '#ffd23f' }, { n: 'SKYLARK', c1: '#d23a33', c2: '#24305a' }];
  const wingGeo = (pts, depth, side) => { const sh = new THREE.Shape(); sh.moveTo(...pts[0]); for (const p of pts.slice(1)) sh.lineTo(...p); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }); g.rotateX(side * PI / 2); return g; };
  const makeJet = (jd) => { const g = new THREE.Group(); const body = toon({ map: T(livery(jd.n, jd.c1, jd.c2)), color: '#ffffff' }), c1m = mat(jd.c1);
    const fus = add(new THREE.CylinderGeometry(2.0, 2.0, 30, 28, 1, true), body, 0, 0, 0, g); fus.rotation.z = -PI / 2;
    const nose = add(new THREE.SphereGeometry(2.0, 24, 12, 0, PI * 2, 0, PI / 2), M.white, 15, 0, 0, g); nose.rotation.z = -PI / 2; nose.scale.set(1, 1.7, 1);
    add(box(1.3, 0.55, 2.7), mat('#2b3a4f'), 16.2, 0.95, 0, g).rotation.z = -0.55;
    const tail = add(new THREE.ConeGeometry(2.0, 8, 28, 1, true), M.white, -19, 0.55, 0, g); tail.rotation.z = PI / 2;
    for (const side of [1, -1]) {
      const w = add(wingGeo([[3, 0], [-4.5, 17.5], [-7.5, 17.5], [-5, 0]], 0.5, side), M.white, 0, -0.9 - (side < 0 ? 0.5 : 0), 0, g); w.rotation.x = -side * 0.06;
      add(box(0.9, 0.6, 0.12), c1m, -7.3, -0.5 + 1.0, side * 17.6, g).rotation.x = 0;   // winglet
      const eng = add(cyl(1.05, 0.9, 3.8, 18), jd.c1 === '#2f4fb0' ? M.white : c1m, 2.6, -2.2, side * 6.4, g); eng.rotation.z = PI / 2;
      add(cyl(0.85, 0.85, 0.1, 18), M.black, 4.5, -2.2, side * 6.4, g).rotation.z = PI / 2; add(box(1.8, 0.7, 0.3), M.white, 1.4, -1.45, side * 6.4, g);
      add(wingGeo([[0, 0], [-2.6, 6.2], [-4.4, 6.2], [-3.6, 0]], 0.25, side), M.white, -17.2, 0.85, 0, g);
    }
    const fg = wingGeo([[0, 0], [-5, 7.5], [-8, 7.5], [-7, 0]], 0.35, 0); fg.translate(0, 0, -0.175);
    const fu = fg.attributes.uv; for (let i = 0; i < fu.count; i++) fu.setXY(i, (fu.getX(i) + 8) / 8, fu.getY(i) / 7.5);
    add(fg, [toon({ map: T(finTex(jd.n, jd.c1, jd.c2)) }), c1m], -15.2, 1.4, 0, g);
    const gear = new THREE.Group(); g.add(gear); for (const [x, z] of [[11, 0], [0.5, 2.2], [0.5, -2.2]]) { add(cyl(0.12, 0.12, 2.0, 6), M.steelD, x, -2.6, z, gear); for (const dz of [-0.3, 0.3]) add(cyl(0.5, 0.5, 0.35, 14), M.black, x, -3.4, z + dz, gear).rotation.x = PI / 2; }
    g.userData.gear = gear; add(sph(0.35, 8, 6), emis('#fffbe0', 1.2), 14.2, -1.6, 0, g); add(sph(0.25, 8, 6), emis('#ff3b30', 1.2), -7.4, -0.3, -17.6, g); add(sph(0.25, 8, 6), emis('#3bff6a', 1.2), -7.4, -0.3, 17.6, g);
    scene.add(g); return g; };
  // parked jets at the gates (nose toward the terminal: forward +x rotated to -z... local +x is forward)
  L.GATES.forEach((gx, i) => { const j = makeJet(JETS[i + 1]); j.rotation.y = -PI / 2; j.position.set(gx - 3.9, 3.9, HZ0 - 36); });
  const jets = [0, 1, 2].map((i) => { const j = makeJet(JETS[(i * 2) % JETS.length]); j.visible = false; return j; });
  // apron vehicles: tug train (dynamic) + fuel truck + stairs truck (static)
  const tug = new THREE.Group(); scene.add(tug);
  { add(box(2.6, 1.0, 1.6), M.yellow, 0, 0.8, 0, tug); add(box(1.0, 0.9, 1.5), mat('#9fd0f0'), -0.6, 1.7, 0, tug); for (let k = 1; k <= 3; k++) { add(box(2.4, 0.2, 1.5), M.steelD, -k * 3.0, 0.6, 0, tug); const cols = ['#d23a33', '#2f6fb8', '#2a9d8f', '#f08a24', '#8a4fbf'];
      for (let b = 0; b < 3; b++) add(box(0.6, 0.45, 0.9), mat(cols[(k + b) % 5]), -k * 3.0 - 0.7 + b * 0.7, 0.95, 0, tug); }
    tug.userData.wheels = true; }
  { const x = 10, z = HZ0 - 30; bake(box(7, 2.6, 2.4), M.white, x, 1.9, z); bake(box(2.0, 2.0, 2.4), M.blue, x + 4.4, 1.6, z); bake(cyl(1.1, 1.1, 5.6, 14), M.white, x - 0.4, 2.8, z, 0, 0, PI / 2);
    signBox({ text: 'KÉROSÈNE', bg: '#ffffff', fg: '#d23a33', w: 600, h: 160 }, 3.6, 0.6, 0.05, x - 0.4, 2.8, z + 1.15, 0); }
  { const x = -12, z = HZ0 - 34; bake(box(5, 1.2, 2.2), M.orange, x, 0.9, z); for (let k = 0; k < 8; k++) bake(box(0.4, 0.12, 1.6), M.steel, x - 1.5 + k * 0.45, 1.6 + k * 0.38, z); bake(box(4.0, 0.12, 0.1), M.steel, x + 0.2, 3.2, z + 0.8, 0, 0, 0.7); }
  // ======== PARIS skyline far north ========
  { const r = rng(77); for (let i = 0; i < 160; i++) { const x = (r() - 0.5) * 1700, z = -760 - r() * 360, w = 18 + r() * 30, d = 18 + r() * 30, h = 14 + r() * 26;
      bake(box(w, h, d), r() < 0.5 ? M.facadeA : M.facadeB, x, h / 2, z); const rf = new THREE.ConeGeometry(Math.hypot(w, d) / 2, 8, 4); bake(rf, M.roofGrey, x, h + 4, z, PI / 4, 0, 0, w / Math.hypot(w, d) * 1.414, 1, d / Math.hypot(w, d) * 1.414); }
    // the iron tower (lattice look: 4 tapered legs + platforms + spire)
    const tx = 140, tz = -880, H = 230;
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const leg = new THREE.CylinderGeometry(2.6, 5.5, H * 0.45, 4); bake(leg, mat('#7a5a3a'), tx + sx * 22, H * 0.22, tz + sz * 22, PI / 4, -sz * 0.33, sx * 0.33); }
    bake(box(44, 4, 44), mat('#8a6a48'), tx, H * 0.2, tz); bake(cyl(9, 15, H * 0.35, 4), mat('#7a5a3a'), tx, H * 0.2 + H * 0.17, tz, PI / 4); bake(box(20, 3, 20), mat('#8a6a48'), tx, H * 0.4, tz);
    bake(cyl(2.2, 8, H * 0.5, 4), mat('#7a5a3a'), tx, H * 0.4 + H * 0.25, tz, PI / 4); bake(cyl(0.6, 1.4, 20, 6), mat('#7a5a3a'), tx, H * 0.9 + 10, tz);
    for (const a of [0, PI / 2]) bake(new THREE.TorusGeometry(15, 1.6, 6, 16, PI), mat('#7a5a3a'), tx, 0, tz, a, 0, 0, 1, 1.4, 1);
    // dome + white basilica on a hill
    bake(sph(60, 16, 8), M.grass, -380, -20, -980, 0, 0, 0, 2.2, 1, 1.2); bake(box(40, 26, 30), M.white, -380, 48, -980); bake(sph(16, 16, 10), M.white, -380, 66, -980); bake(cyl(1, 3, 14, 8), M.white, -380, 86, -980);
    bake(cyl(14, 14, 20, 16), M.cream, 320, 10, -820); bake(sph(13, 16, 10), mat('#e5c158'), 320, 22, -820);
  }
  // ======== clouds (3D clusters) ========
  const clouds = new THREE.Group(); scene.add(clouds);
  { const r = rng(90), cm = toon({ color: '#ffffff' }), cm2 = toon({ color: '#f1f5fb' });
    for (let i = 0; i < 26; i++) { const g = new THREE.Group(); const a = r() * PI * 2, d = 500 + r() * 700; g.position.set(Math.cos(a) * d, 160 + r() * 220, Math.sin(a) * d);
      for (let k = 0; k < 7; k++) { const m = add(new THREE.SphereGeometry(1, 14, 10), k % 2 ? cm : cm2, (k - 3) * (14 + r() * 8), (k === 3 ? 10 : 0) + r() * 8, (r() - 0.5) * 20, g, { cast: false }); m.scale.setScalar(22 + r() * 18); m.scale.y *= 0.62; }
      g.userData.v = 0.6 + r() * 0.8; clouds.add(g); } }
  // birds outside (dynamic flock)
  const birdM = mat('#2b2f38'); const birds = [];
  for (let i = 0; i < 9; i++) { const b = new THREE.Group(); add(new THREE.SphereGeometry(0.18, 8, 6), birdM, 0, 0, 0, b, { cast: false }).scale.set(1.8, 0.8, 0.8);
    for (const s of [-1, 1]) { const w = new THREE.Group(); b.add(w); add(box(0.08, 0.02, 0.6), birdM, 0, 0, s * 0.3, w, { cast: false }); w.userData.s = s; }
    scene.add(b); birds.push(b); }

  // ======== VIGNETTE SETS (far away) ========
  // STUDIO: a film set re-creating the bench
  const ST = L.STUDIO;
  { const [x0, , z0] = ST; bake(uvs(plane(30, 30), 6, 6), mat('#3a3d46'), x0, 0.01, z0); bake(tbox(30, 12, 0.5, 4), mat('#2a2c33'), x0, 6, z0 - 10); bake(tbox(0.5, 12, 30, 4), mat('#2a2c33'), x0 - 14, 6, z0); bake(tbox(0.5, 12, 30, 4), mat('#2a2c33'), x0 + 14, 6, z0);
    // painted backdrop of a terminal
    const [c, g] = cv(1024, 512); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#7fc4f0'); gr.addColorStop(1, '#d9eefa'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    g.fillStyle = '#8a8d92'; g.fillRect(0, 330, 1024, 182); g.fillStyle = '#ffffff'; for (let x = 0; x < 1024; x += 64) g.fillRect(x, 410, 36, 6);
    g.strokeStyle = '#6b737d'; g.lineWidth = 8; for (let x = 0; x <= 1024; x += 96) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); } g.beginPath(); g.moveTo(0, 200); g.lineTo(1024, 200); g.stroke();
    signs.ICON.plane(g, 700, 250, 220, '#f4f4f4'); g.fillStyle = '#24305a'; g.font = '60px "Lilita One"'; g.fillText('TERMINAL 1', 80, 90);
    const bd = add(box(16, 8, 0.2), [M.dark, M.dark, M.dark, M.dark, toon({ map: T(c) }), M.dark], x0, 4.2, z0 - 7, scene); bd.castShadow = false;
    bake(box(16.4, 0.3, 0.4), M.wood, x0, 8.3, z0 - 7); for (const s of [-1, 1]) { bake(box(0.3, 8.3, 0.4), M.wood, x0 + s * 8.1, 4.15, z0 - 7); bake(box(0.2, 4, 2.4), M.wood, x0 + s * 8.1, 2, z0 - 5.9, 0, 0.6, 0); }
    // fake red bench
    bake(tbox(2.6, 0.12, 0.62, 1), M.redSeat, x0, 0.41, z0 - 4.6); bake(tbox(2.6, 0.62, 0.1, 1), M.redSeat, x0, 0.83, z0 - 4.93, 0, -0.12); for (const s of [-1, 1]) bake(box(0.08, 0.47, 0.5), M.steelD, x0 + s * 1.15, 0.235, z0 - 4.6);
    // studio lights on stands
    for (const [dx, dz, a] of [[-6, -1, 0.7], [6, -1, -0.7], [-3, 3, 0.3]]) { bake(cyl(0.05, 0.05, 3.2, 6), M.black, x0 + dx, 1.6, z0 + dz); for (let k = 0; k < 3; k++) { const aa = k / 3 * PI * 2; bake(cyl(0.03, 0.03, 1.2, 4), M.black, x0 + dx + Math.cos(aa) * 0.4, 0.4, z0 + dz + Math.sin(aa) * 0.4, 0, Math.sin(aa) * 0.6, -Math.cos(aa) * 0.6); }
      bake(cyl(0.45, 0.3, 0.7, 12), M.black, x0 + dx, 3.4, z0 + dz, a, 0.9, 0); bake(cyl(0.42, 0.42, 0.05, 12), emis('#fff6d8', 1.3), x0 + dx + Math.sin(a) * 0.3, 3.2, z0 + dz - 0.3, a, 0.9, 0); }
    // camera on a crane
    bake(box(1.4, 0.4, 1.4), M.black, x0 + 2.6, 0.2, z0 + 2.4); bake(cyl(0.2, 0.2, 2.2, 8), M.steelD, x0 + 2.6, 1.3, z0 + 2.4); bake(box(5.0, 0.22, 0.22), M.steelD, x0 + 1.4, 2.5, z0 + 1.6, -0.6, 0, 0.18);
    bake(box(0.7, 0.55, 0.9), M.black, x0 - 0.6, 3.0, z0 + 0.2, 0.6); bake(cyl(0.18, 0.18, 0.5, 12), M.dark, x0 - 0.75, 3.0, z0 - 0.15, 0.6, PI / 2); for (const dz of [-0.25, 0.25]) bake(cyl(0.3, 0.3, 0.1, 14), M.dark, x0 - 0.55, 3.45, z0 + 0.2 + dz, 0.6, 0, PI / 2);
    // director's chair + "QUIET ON SET" lamp + cables
    bake(box(0.7, 0.06, 0.6), M.wood, x0 + 4.5, 0.75, z0 + 3.2); bake(box(0.7, 0.5, 0.05), mat('#1d2433'), x0 + 4.5, 1.15, z0 + 3.45); for (const s of [-1, 1]) bake(box(0.05, 0.75, 0.05), M.wood, x0 + 4.5 + s * 0.33, 0.37, z0 + 3.2, 0, 0.4 * s, 0);
    glowSign({ text: 'SILENCE · ON TOURNE', bg: '#d23a33', fg: '#ffffff', w: 1024, h: 200 }, 3.2, 0.6, 0.2, x0 + 7, 5.5, z0 - 9.7, 0);
    for (let k = 0; k < 5; k++) bake(new THREE.TorusGeometry(1.2 + k * 0.3, 0.04, 4, 20, PI), M.black, x0 - 3 + k * 1.2, 0.02, z0 + 1, k, PI / 2);
  }
    // HOSPITAL room
  const HO = L.HOSPITAL;
  const [mC, mG] = cv(256, 160); const mTex = new THREE.CanvasTexture(mC); mTex.colorSpace = THREE.SRGBColorSpace;
  { const [x0, , z0] = HO; bake(uvs(plane(8, 8), 4, 4), M.tile, x0, 0.01, z0); bake(tbox(8, 4, 0.3, 2), mat('#bfe3cf'), x0, 2, z0 - 4); bake(tbox(0.3, 4, 8, 2), mat('#bfe3cf'), x0 - 4, 2, z0); bake(tbox(0.3, 4, 8, 2), mat('#bfe3cf'), x0 + 4, 2, z0);
    bake(box(8, 0.2, 8), M.white, x0, 4.1, z0); bake(box(1.4, 0.05, 0.5), M.lampW, x0, 3.98, z0);
    // bed
    bake(box(2.2, 0.5, 1.1), M.white, x0, 0.55, z0 - 2.4); bake(box(2.2, 0.15, 1.12), mat('#6aa0d8'), x0 + 0.25, 0.86, z0 - 2.4); bake(box(0.5, 0.18, 0.8), M.white, x0 - 0.8, 0.9, z0 - 2.4);
    for (const s of [-1, 1]) bake(box(0.08, 1.1, 1.1), M.steel, x0 + s * 1.12, 0.6, z0 - 2.4); for (const [dx, dz] of [[1, 0.45], [-1, 0.45], [1, -0.45], [-1, -0.45]]) bake(cyl(0.08, 0.08, 0.3, 8), M.black, x0 + dx, 0.15, z0 - 2.4 + dz);
    // window with blinds
    bake(box(2.4, 1.6, 0.1), emis('#cfeeff', 1), x0 + 1.6, 2.2, z0 - 3.84); for (let k = 0; k < 8; k++) bake(box(2.4, 0.06, 0.12), M.white, x0 + 1.6, 1.5 + k * 0.2, z0 - 3.78);
    // IV pole + monitor + chair + flowers
    bake(cyl(0.03, 0.03, 2.2, 6), M.steel, x0 - 1.6, 1.1, z0 - 1.7); bake(box(0.25, 0.4, 0.08), mat('#cfefff'), x0 - 1.6, 2.0, z0 - 1.7);
    bake(cyl(0.03, 0.03, 1.6, 6), M.steel, x0 + 1.7, 0.8, z0 - 1.6);
    const mon = new THREE.Mesh(box(0.9, 0.6, 0.3), [M.dark, M.dark, M.dark, M.dark, basic({ map: mTex }), M.dark]); mon.position.set(x0 + 1.7, 1.85, z0 - 1.6); mon.rotation.y = -0.5; scene.add(mon);
    bake(box(0.6, 0.08, 0.6), M.wood, x0 - 2.6, 0.5, z0 - 0.6); bake(box(0.6, 0.6, 0.06), M.wood, x0 - 2.6, 0.8, z0 - 0.88);
    bake(cyl(0.12, 0.1, 0.3, 10), mat('#9fd0f0'), x0 + 2.8, 0.95, z0 - 3.5); for (let k = 0; k < 4; k++) bake(sph(0.1, 8, 6), [M.red, M.yellow, mat('#e0567a'), M.orange][k], x0 + 2.8 + Math.cos(k * 1.6) * 0.12, 1.25, z0 - 3.5 + Math.sin(k * 1.6) * 0.12);
    bake(box(0.8, 0.9, 0.5), M.white, x0 + 3.2, 0.45, z0 - 3.4);
    signBox({ text: 'HÔPITAL · CHAMBRE 12', bg: '#2f6fb8', fg: '#ffffff', icon: 'cross', iconCol: '#ffffff', w: 1024, h: 200 }, 2.6, 0.5, 0.06, x0 - 1.6, 3.3, z0 - 3.82, 0);
  }
  let monPh = -1;
  const drawMon = (ph) => { if (ph === monPh) return; monPh = ph; const g = mG; g.fillStyle = '#0b1a14'; g.fillRect(0, 0, 256, 160); g.strokeStyle = '#3bff8a'; g.lineWidth = 4; g.beginPath();
    for (let x = 0; x < 256; x += 2) { const t = ((x / 256) * 2 + ph) % 1; const y = 90 - (t > 0.4 && t < 0.44 ? 60 : t > 0.44 && t < 0.48 ? -30 : 0) - Math.sin(t * 20) * 3; x === 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
    g.stroke(); g.fillStyle = '#3bff8a'; g.font = '30px "Lilita One"'; g.fillText('♥ 72', 170, 36); mTex.needsUpdate = true; };
  drawMon(0);
  // SHELTER room (right next to the hospital, through the wall)
  const SH = L.SHELTER;
  { const [x0, , z0] = SH; bake(uvs(plane(12, 8), 3, 2), M.wood, x0, 0.01, z0); bake(tbox(12, 4, 0.3, 2), mat('#e8c9a0'), x0, 2, z0 - 4); bake(tbox(0.3, 4, 8, 2), mat('#e8c9a0'), x0 + 6, 2, z0);
    bake(box(12, 0.2, 8), M.cream, x0, 4.1, z0);
    for (let k = 0; k < 3; k++) { const x = x0 - 3.5 + k * 3; for (const y of [0.5, 1.7]) { bake(box(2.0, 0.18, 0.95), M.steelD, x, y, z0 - 3.2); bake(box(1.9, 0.14, 0.9), mat(['#d23a33', '#2f6fb8', '#2a9d8f'][k]), x, y + 0.14, z0 - 3.2); bake(box(0.45, 0.12, 0.7), M.white, x - 0.7, y + 0.26, z0 - 3.2); }
      for (const [dx, dz] of [[-1, -0.45], [1, -0.45], [-1, 0.45], [1, 0.45]]) bake(cyl(0.035, 0.035, 2.2, 6), M.steelD, x + dx, 1.1, z0 - 3.2 + dz); }
    for (let k = 0; k < 4; k++) bake(box(0.6, 1.9, 0.5), mat(['#8fa7b8', '#a8b88f', '#b8a08f', '#8f9fb8'][k]), x0 + 5.4, 0.95, z0 - 2.4 + k * 0.65);
    bake(box(1.8, 1.2, 0.1), emis('#ffe9b8', 1), x0 - 3.5, 2.6, z0 - 3.86); bake(cyl(0.22, 0.32, 0.3, 12), M.yellow, x0 + 1.6, 3.85, z0 - 1); bake(sph(0.12, 8, 6), emis('#fff2c0', 1.2), x0 + 1.6, 3.65, z0 - 1);
    signBox({ text: 'FOYER · SHELTER', bg: '#8a5a32', fg: '#ffe2a8', w: 900, h: 200 }, 2.8, 0.62, 0.06, x0 + 0.8, 3.2, z0 - 3.82, 0);
    bake(box(1.6, 0.8, 0.8), M.wood, x0 + 2.4, 0.4, z0 + 0.6); bake(cyl(0.08, 0.06, 0.16, 10), M.white, x0 + 2.2, 0.88, z0 + 0.6);
  }

  // ================= dynamic update =================
  const tmp = new THREE.Vector3();
  const update = (ws, f, Lt) => {
    const t = f / 30;
    // doors
    const op = ws.doors ?? 0; doorL.position.z = DZ.z - DZ.w / 4 - op * (DZ.w / 2 - 0.1); doorR.position.z = DZ.z + DZ.w / 4 + op * (DZ.w / 2 - 0.1);
    xBars.forEach((b) => { b.material = ws.xOn ? xOn : xOff; });
    // shutters
    shutters.forEach((sh, i) => { const k = (ws.shutters || [])[i] ?? 0; sh.children.forEach((c) => { c.scale.y = Math.max(0.02, k); c.position.y = -1.5 * Math.max(0.02, k); }); sh.visible = k > 0.01; });
    // barrier
    barrier.rotation.set(-(1 - (ws.barrier ?? 0)) * 1.45, 0, 0);
    // departures board
    drawBoard(ws.board || DEFAULT_BOARD(f));
    // arrivals sign blink
    arrM.material[4] = ws.arrOn ? arrOn : arrOff;
    // clocks
    const hrs = ws.clock ?? (9.7 + t / 60);
    for (const c of [clock, clock2]) { const u = c.userData; if (!u.hr) continue; u.hr.rotation.z = -((hrs % 12) / 12) * PI * 2; u.mn.rotation.z = -((hrs % 1)) * PI * 2; u.sc.rotation.z = -(ws.clockSec ?? ((t * 6) % 60) / 60) * PI * 2; }
    // calendar
    const cal = ws.cal || ['MAI', '1988', '']; drawCal(cal[0], cal[1], cal[2] || '');
    calendar.rotation.x = ws.calTear ? -ws.calTear * 1.2 : 0;
    // year display on the roof
    drawYear(ws.year || '1988', ws.yearFlip || 0);
    // carousel: slats + suitcases ride the loop
    { const sp = (ws.belt ?? 1) * CR.speed / L.CAR_LEN, m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), v4 = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
      for (let i = 0; i < 74; i++) { const [x, z, yaw] = L.carPath(i / 74 + t * sp); q4.setFromEuler(e4.set(0, yaw, 0)); m4.compose(v4.set(x, 0.44, z), q4, one); slats.setMatrixAt(i, m4); }
      slats.instanceMatrix.needsUpdate = true;
      bags.forEach((b, i) => { const [x, z, yaw] = L.carPath(i / 8 + 0.03 * (i % 3) + t * sp); b.position.set(x, 0.47, z); b.rotation.set(0, yaw + 0.25 * Math.sin(i * 2.1), 0); b.visible = ws.bags !== false; }); }
    // carousel handled by fx (suitcases); palm growth
    growPalm.scale.setScalar(0.55 + (ws.palm ?? 0) * 0.75);
    mat_.visible = !!ws.mat; popSign.visible = !!ws.pop; popSign.scale.setScalar(Math.max(0.01, ws.popS ?? 1)); mat_.scale.setScalar(Math.max(0.01, ws.matS ?? 1));
    // bench pop
    redBench.scale.set(1 + (ws.benchPop || 0) * 0.08, 1 - (ws.benchPop || 0) * 0.1, 1);
    pharmCross.rotation.y = t * 1.6;
    // banners sway
    for (const m of banners) { const pa = m.geometry.attributes.position, b = m.userData.base; for (let i = 0; i < pa.count; i++) { const y = b[i * 3 + 1]; pa.setZ(i, Math.sin(t * 1.4 + m.userData.ph + y * 1.5) * 0.12 * (1.3 - y) / 2.6); } pa.needsUpdate = true; }
    // windsock
    sock.userData.s.rotation.set(0, 0.6 + Math.sin(t * 0.7) * 0.25, 0); sock.userData.s.children.forEach((c, k) => { c.position.x = Math.sin(t * 3 + k) * 0.05 * k; });
    // clouds drift
    clouds.position.x = t * 2.5;
    // jets
    jets.forEach((j, i) => { const d = (ws.jets || [])[i]; j.visible = !!d; if (!d) return; j.position.set(d.x, d.y, d.z); j.rotation.set(d.roll || 0, d.yaw || 0, d.pitch || 0, 'YZX'); j.userData.gear.visible = d.gear !== false; j.scale.setScalar(d.s || 1); });
    // tug train loop on the apron
    { const u = (t * 0.035 + (ws.tugOff || 0)) % 1, a = u * PI * 2; tug.position.set(Math.cos(a) * 26, 0, HZ0 - 22 + Math.sin(a) * 6); tug.rotation.y = -a - PI / 2; tug.visible = ws.tug !== false; }
    // traffic on the curb road
    cars.forEach((c, i) => { const lane = i % 2 ? 1 : -1, sp = 6 + i; const zz = ((t * sp * lane + i * 37) % 160 + 160) % 160 - 80; c.position.set(HX1 + 10.5 + (lane > 0 ? 4.5 : 0), 0, zz); c.rotation.y = lane > 0 ? -PI / 2 : PI / 2;
      c.visible = !(ws.noCars && (lane < 0 || Math.abs(zz) < 30));   // keep the near lane clear while the ambulance is at the curb
      if (ws.parkCars && i < 2) { c.position.set(HX1 + 9.8, 0, -14 - i * 6); c.rotation.y = PI / 2; } });
    // ambulance
    if (ws.amb) { amb.visible = true; amb.position.set(ws.amb.x, 0, ws.amb.z); amb.rotation.y = ws.amb.yaw ?? PI / 2; const on = ws.amb.flash ? (Math.floor(t * 6) % 2) : -1; amb.userData.lb.material = on === 0 ? amb.userData.on[0] : amb.userData.off[0]; amb.userData.lr.material = on === 1 ? amb.userData.on[1] : amb.userData.off[1]; }
    else amb.visible = false;
    // birds: a loose flock circling over the apron
    birds.forEach((b, i) => { const a = t * 0.25 + i * 0.7, R = 30 + (i % 3) * 6; b.position.set(Math.cos(a) * R + (ws.birdsX ?? 0), 18 + Math.sin(t * 1.3 + i) * 2 + (i % 4), HZ0 - 40 + Math.sin(a) * R * 0.5 + (ws.birdsZ ?? 0)); b.rotation.y = -a; b.children.forEach((w) => { if (w.userData.s) w.rotation.x = w.userData.s * Math.sin(t * 12 + i) * 0.7; }); b.visible = ws.birds !== false; });
    // hospital monitor
    drawMon(Math.round((t * 0.9) % 1 * 60) / 60);
    // interior lamps (night flicker)
    const lk = ws.lamps ?? 1; M.lamp.color.setRGB(lk, lk * 0.96, lk * 0.86);
  };
  const DEFAULT_BOARD = (f) => ({ title: 'DÉPARTS · DEPARTURES', clock: '09:41', rows: [
    { time: '09:50', dest: 'LONDRES', flt: 'AL 204', st: 'EMBARQ.' }, { time: '10:05', dest: 'ROMA', flt: 'SK 118', st: 'À L\'HEURE' }, { time: '10:20', dest: 'NEW YORK', flt: 'AL 007', st: 'À L\'HEURE' },
    { time: '10:35', dest: 'AMSTERDAM', flt: 'ND 551', st: 'RETARD', stCol: '#ff8a5a' }, { time: '10:50', dest: 'BRUXELLES', flt: 'SK 330', st: 'À L\'HEURE' }, { time: '11:05', dest: 'NICE', flt: 'AL 612', st: 'À L\'HEURE' } ] });
  return { update, M, DEFAULT_BOARD, jets };
}
