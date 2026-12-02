// SET: Paris boulevard (Haussmann façades, café terrace, metro entrance, Eiffel Tower vista). Local origin = street centre.
import * as THREE from './lib/three.module.js';
import { toon, glow, rng, tex, texM, Batch, tbox, mesh, plane, ashlar, cobble, slabs, zinc, stripes, sign, setSignText, signCanvas } from './lib3d.js';

export const SW = 0.15; // sidewalk height
export function eiffel(parent, mat, sparkles, s = 1) {
  const G = new THREE.Group(); parent.add(G); const B = new Batch(G);
  const lv = [[0, 36], [30, 21], [62, 11.5], [120, 4.2], [168, 1.6]]; // [height, half-width]
  const corner = (y, hw, i) => { const a = [[1, 1], [-1, 1], [-1, -1], [1, -1]][i]; return [a[0] * hw * s, y * s, a[1] * hw * s]; };
  for (let k = 0; k < lv.length - 1; k++) {
    const [y0, h0] = lv[k], [y1, h1] = lv[k + 1];
    for (let i = 0; i < 4; i++) {
      const w = (k === 0 ? 3.4 : k === 1 ? 2.4 : 1.6) * s;
      B.beam(mat, corner(y0, h0, i), corner(y1, h1, i), w, w);
      // lattice between legs i and i+1 on each face
      const j = (i + 1) % 4, n = k === 0 ? 4 : k === 1 ? 4 : k === 2 ? 7 : 3;
      for (let m = 0; m < n; m++) {
        const ta = m / n, tb = (m + 1) / n, ya = y0 + (y1 - y0) * ta, yb = y0 + (y1 - y0) * tb, ha = h0 + (h1 - h0) * ta, hb = h0 + (h1 - h0) * tb;
        const p1 = corner(ya, ha * 0.98, i), p2 = corner(yb, hb * 0.98, j), p3 = corner(ya, ha * 0.98, j), p4 = corner(yb, hb * 0.98, i);
        B.beam(mat, p1, p2, 0.5 * s); B.beam(mat, p3, p4, 0.5 * s); B.beam(mat, p1, p3, 0.6 * s);
      }
    }
    if (k < 3) { const hw = lv[k + 1][1] * s + 1.5 * s; B.box(mat, hw * 2, 2.2 * s, hw * 2, 0, y1 * s, 0); B.box(mat, hw * 2 + 0.6 * s, 0.5 * s, hw * 2 + 0.6 * s, 0, y1 * s + 1.6 * s, 0); }
  }
  // arches under the first level
  for (let i = 0; i < 4; i++) { const g = new THREE.TorusGeometry(22 * s, 0.9 * s, 6, 26, Math.PI); B.add(mat, g, 0, 4 * s, 0, 0, i * Math.PI / 2, 0, 1, 0.85, 1); }
  B.cyl(mat, 0.6 * s, 0.25 * s, 22 * s, 0, 179 * s, 0, 8); B.box(mat, 4 * s, 5 * s, 4 * s, 0, 166 * s, 0);
  B.done();
  // sparkle bulbs (night) + beacon
  const r = rng(77);
  for (let i = 0; i < 160; i++) { const k = Math.min(3, (r() * 4) | 0), t = r(), [y0, h0] = lv[k], [y1, h1] = lv[k + 1], y = y0 + (y1 - y0) * t, h = h0 + (h1 - h0) * t, side = (r() * 4) | 0, u = r() * 2 - 1;
    const p = side === 0 ? [h, y, u * h] : side === 1 ? [-h, y, u * h] : side === 2 ? [u * h, y, h] : [u * h, y, -h];
    const m = mesh(G, new THREE.OctahedronGeometry(0.9 * s, 0), glow('#fff6c8'), p[0] * s * 1.02, p[1] * s, p[2] * s * 1.02, { cast: false }); m.userData.ndSkip = true; m.visible = false; sparkles.push(m); }
  return G;
}

export function buildStreet({ scene }) {
  const group = new THREE.Group(); scene.add(group);
  const R = rng(11);
  const M = {
    stone: [texM(ashlar(1, [40, 36, 86])), texM(ashlar(2, [34, 32, 82])), texM(ashlar(3, [44, 28, 88]))],
    glass: toon('#33445e'), frame: toon('#f3ecdf'), iron: toon('#26292e'), roof: texM(zinc(4)), chim: toon('#c56b4a'), chimPot: toon('#e08a5a'),
    road: texM(cobble(2)), walk: texM(slabs(3)), curb: toon('#c9c3b6'), green: toon('#2f5d45'), trunk: toon('#6a4a32'), leaf: toon('#5f9a3e'), leaf2: toon('#79b04a'),
    lampGlow: glow('#fff1b8'), gold: toon('#e5c158'), wood: toon('#8a5a34'), tableTop: toon('#e9e4d8'), chairSeat: toon('#c0392b'), chairCane: toon('#c9a46a'),
    grass: toon('#7cb350'), red: toon('#c0392b'), flower: toon('#ff5f7e'), flower2: toon('#ffd23f'), dark: toon('#2b2630'), white: toon('#f6f3ee'),
  };
  M.road.map.repeat.set(1, 1);
  // --- ground ---
  const road = mesh(group, tbox(10, 0.2, 520, 3), M.road, 0, -0.1, -150, { cast: false });
  for (const s of [-1, 1]) { mesh(group, tbox(4, 0.3, 520, 2.5), M.walk, s * 7, SW - 0.15, -150, { cast: false }); mesh(group, new THREE.BoxGeometry(0.3, 0.32, 520), M.curb, s * 5.05, SW - 0.15, -150, { cast: false }); }
  const lawn = mesh(group, new THREE.BoxGeometry(400, 0.2, 500), M.grass, 0, -0.12, -480, { cast: false });
  // --- buildings (left and right kept separate so they can sway in the hallucination) ---
  const sideGroups = {}, shopSigns = [], windowsGlass = [];
  const SHOPS = [['CAFÉ LE RÊVE', '#7a2230'], ['BOULANGERIE', '#2f5d45'], ['PHARMACIE', '#1d6b4a'], ['TABAC', '#9b1c1c'], ['FROMAGERIE', '#7a5a2a'], ['LIBRAIRIE', '#1d3c6e'], ['BRASSERIE', '#2b2f3d'], ['FLEURISTE', '#8a3a6a'], ['PÂTISSERIE', '#c26a8a'], ['CRÊPERIE', '#b36a1f'], ['BISTROT', '#3a2a22'], ['CHAPEAUX', '#2c5a8a']];
  for (const side of [-1, 1]) {
    const SG = new THREE.Group(); group.add(SG); sideGroups[side] = SG;
    const B = new Batch(SG), Bi = new Batch(SG, { cast: false });
    let z = 40, k = side > 0 ? 0 : 5;
    while (z > -205) {
      const len = 13 + R() * 6, zc = z - len / 2, floors = 5, H0 = 4.4, FH = 3.25, Ht = H0 + floors * FH, mat = M.stone[(k + (side > 0 ? 0 : 1)) % 3];
      const fx = side * 9; // facade plane
      B.add(mat, tbox(16, Ht, len - 0.08, 4), side * 17, Ht / 2, zc);
      // ground floor shop
      const [shop, sc] = SHOPS[k % SHOPS.length]; k++;
      B.box(toon(sc), 0.25, 3.3, len - 1.2, fx - side * 0.12, 1.65 + SW, zc);
      const nw = Math.max(2, Math.floor(len / 4));
      for (let i = 0; i < nw; i++) { const wz = zc - len / 2 + 0.8 + (i + 0.5) * (len - 1.6) / nw; Bi.box(M.glass, 0.12, 2.2, (len - 1.6) / nw - 0.7, fx - side * 0.28, 1.5 + SW, wz); B.box(M.frame, 0.16, 0.14, (len - 1.6) / nw - 0.5, fx - side * 0.3, 2.65 + SW, wz); }
      const sg = sign(SG, [shop], fx - side * 0.32, 3.15 + SW, zc, Math.min(len - 2, 7), 0.62, { ry: side > 0 ? -Math.PI / 2 : Math.PI / 2, bg: sc, fg: '#f6e7b8', border: '#e5c158', serif: true });
      shopSigns.push(sg);
      // cornice lines + continuous balconies on floors 2 and 5
      for (let fl = 0; fl <= floors; fl++) { const y = H0 + fl * FH; B.box(M.frame, 0.4, 0.22, len, fx - side * 0.15, y, zc); }
      for (const fl of [1, 4]) { const y = H0 + fl * FH; B.box(M.frame, 0.9, 0.16, len - 0.4, fx - side * 0.45, y + 0.08, zc); B.box(M.iron, 0.05, 0.06, len - 0.4, fx - side * 0.86, y + 1.1, zc);
        for (let p = zc - len / 2 + 0.4; p < zc + len / 2 - 0.3; p += 0.28) B.box(M.iron, 0.04, 0.95, 0.04, fx - side * 0.86, y + 0.62, p); }
      // windows
      const n = Math.max(3, Math.round(len / 3.1));
      for (let fl = 0; fl < floors; fl++) for (let i = 0; i < n; i++) {
        const wz = zc - len / 2 + (i + 0.5) * len / n, wy = H0 + fl * FH + 1.5;
        Bi.box(M.glass, 0.1, 2.0, 1.2, fx - side * 0.04, wy, wz);
        B.box(M.frame, 0.18, 2.2, 0.14, fx - side * 0.08, wy, wz - 0.67); B.box(M.frame, 0.18, 2.2, 0.14, fx - side * 0.08, wy, wz + 0.67); B.box(M.frame, 0.26, 0.2, 1.6, fx - side * 0.12, wy + 1.15, wz);
        B.box(M.frame, 0.08, 2.0, 0.06, fx - side * 0.07, wy, wz); B.box(M.frame, 0.08, 0.06, 1.2, fx - side * 0.07, wy + 0.3, wz);
        if (fl !== 1 && fl !== 4) { B.box(M.iron, 0.04, 0.05, 1.3, fx - side * 0.3, wy - 0.45, wz); for (let p = -0.6; p <= 0.6; p += 0.2) B.box(M.iron, 0.03, 0.55, 0.03, fx - side * 0.3, wy - 0.72, wz + p); }
        if (R() < 0.3 && fl < 3) { B.box(M.green, 0.3, 0.25, 1.1, fx - side * 0.3, wy - 0.95, wz); for (let p = -0.45; p <= 0.45; p += 0.18) B.sph(R() < 0.5 ? M.flower : M.flower2, 0.11, fx - side * 0.32, wy - 0.78, wz + p); }
      }
      // mansard roof + dormers + chimneys
      const rb = new THREE.BoxGeometry(5, 0.3, len - 0.1); B.add(M.roof, rb, fx + side * 1.5, Ht + 1.9, zc, 0, 0, side * -1.12);
      B.add(M.roof, new THREE.BoxGeometry(8, 0.3, len - 0.1), fx + side * 6.5, Ht + 3.9, zc, 0, 0, side * -0.18);
      for (let i = 0; i < n - 1; i++) { const wz = zc - len / 2 + (i + 1) * len / n; B.box(M.frame, 1.0, 1.6, 1.1, fx + side * 1.05, Ht + 1.7, wz); Bi.box(M.glass, 0.1, 1.0, 0.7, fx + side * 0.52, Ht + 1.6, wz); B.add(M.roof, new THREE.ConeGeometry(0.85, 0.7, 4), fx + side * 1.05, Ht + 2.85, wz, 0, Math.PI / 4, 0, 1, 1, 1.1); }
      for (let i = 0; i < 2; i++) { const cz = zc - len / 2 + 1 + i * (len - 2); B.box(M.chim, 0.7, 2.6, 1.6, fx + side * 4, Ht + 4.4, cz); for (let p = -0.5; p <= 0.5; p += 0.33) B.cyl(M.chimPot, 0.11, 0.13, 0.5, fx + side * 4, Ht + 5.9, cz + p, 8); }
      B.box(M.frame, 0.3, Ht + 0.4, 0.3, fx - side * 0.12, Ht / 2, z - 0.02);
      z -= len;
    }
    B.done(); const gm = Bi.done(); windowsGlass.push(...gm);
  }
  // --- café: awning + terrace (right side, z -6..8) ---
  const cafe = new THREE.Group(); group.add(cafe);
  const awn = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 13), [M.red, M.red, toon('#ffffff', { map: tex(stripes('#c0392b', '#f6f1e6', 12, 512, 128, false), 1, 1) }), M.red, M.red, M.red]);
  awn.material[2].map.rotation = Math.PI / 2; awn.position.set(7.95, 3.25 + SW, 1); awn.rotation.z = -0.42; awn.castShadow = true; cafe.add(awn);
  const val = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.4, 13), toon('#ffffff', { map: tex(stripes('#c0392b', '#f6f1e6', 26, 512, 64, true), 1, 1) })); val.position.set(6.97, 2.62 + SW, 1); cafe.add(val);
  const BC = new Batch(cafe);
  const tables = [];
  for (let i = 0; i < 6; i++) { const tz = 6.5 - i * 2.2, tx = 6.4 + (i % 2) * 1.2; tables.push([tx, tz]);
    BC.cyl(M.tableTop, 0.4, 0.4, 0.05, tx, 0.75 + SW, tz, 16); BC.cyl(M.iron, 0.04, 0.04, 0.72, tx, 0.38 + SW, tz, 6); BC.cyl(M.iron, 0.22, 0.25, 0.04, tx, 0.04 + SW, tz, 10);
    for (const dz of [-0.6, 0.6]) { const cz = tz + dz; BC.box(M.chairSeat, 0.42, 0.06, 0.42, tx, 0.46 + SW, cz); BC.box(M.chairCane, 0.42, 0.5, 0.06, tx, 0.72 + SW, cz + Math.sign(dz) * 0.2);
      for (const ox of [-0.18, 0.18]) for (const oz of [-0.18, 0.18]) BC.cyl(M.chairCane, 0.025, 0.025, 0.46, tx + ox, 0.23 + SW, cz + oz, 5); }
    BC.cyl(M.white, 0.06, 0.05, 0.12, tx + 0.1, 0.84 + SW, tz, 8); BC.cyl(toon('#4fa7a3'), 0.05, 0.04, 0.18, tx - 0.12, 0.87 + SW, tz + 0.1, 8);
  }
  // café menu chalkboard easel
  BC.beam(M.wood, [6.2, SW, 8.6], [6.2, 1.3 + SW, 8.9], 0.06); BC.beam(M.wood, [6.2, SW, 9.2], [6.2, 1.3 + SW, 8.9], 0.06);
  const menuB = sign(cafe, ['MENU', 'CAFÉ  9€', 'SOURIRE: 0€'], 6.12, 0.95 + SW, 8.9, 0.75, 0.95, { ry: -Math.PI / 2 + 0.25, bg: '#24302a', fg: '#f4f1e6', border: '#8a5a34', d: 0.05 });
  BC.done();
  // --- street furniture ---
  const BF = new Batch(group), lamps = [], trees = [];
  for (let z = 30; z > -200; z -= 10) for (const s of [-1, 1]) {
    const x = s * 5.45, lz = z + (s > 0 ? 0 : 5);
    BF.cyl(M.green, 0.11, 0.17, 4.2, x, 2.1 + SW, lz, 8); BF.cyl(M.green, 0.24, 0.28, 0.5, x, 0.25 + SW, lz, 8); BF.box(M.green, 0.08, 0.08, 0.7, x, 4.1 + SW, lz);
    BF.box(M.green, 0.5, 0.12, 0.5, x, 4.25 + SW, lz); BF.add(M.green, new THREE.ConeGeometry(0.4, 0.4, 4), x, 4.98 + SW, lz, 0, Math.PI / 4); lamps.push([x, 4.62 + SW, lz]);
    if ((Math.round(z) / 10) % 2 === 0 && !(s > 0 && lz - 5 > -9 && lz - 5 < 11) && !(s < 0 && lz - 5 > -8 && lz - 5 < 6)) { const tx = s * 6.3, tz = lz - 5; BF.cyl(M.trunk, 0.16, 0.22, 3.6, tx, 1.8 + SW, tz, 7); BF.box(M.iron, 1.3, 0.05, 1.3, tx, SW + 0.03, tz); trees.push([tx, tz]); }
    if (R() < 0.35) BF.cyl(M.green, 0.07, 0.08, 0.8, s * 5.25, 0.4 + SW, z - 2.5, 8); // bollards
  }
  const lampMesh = new Batch(group, { cast: false }); for (const [x, y, z] of lamps) lampMesh.add(M.lampGlow, new THREE.BoxGeometry(0.4, 0.6, 0.4), x, y, z); const lampGlass = lampMesh.done()[0];
  const TG = new THREE.Group(); group.add(TG); const BT = new Batch(TG);
  for (const [tx, tz] of trees) { BT.add(M.leaf, new THREE.IcosahedronGeometry(1.7, 1), tx, 5.0, tz, 0, R() * 3, 0, 1, 0.9, 1); BT.add(M.leaf2, new THREE.IcosahedronGeometry(1.2, 1), tx + 0.6, 6.0, tz + 0.4); BT.add(M.leaf, new THREE.IcosahedronGeometry(1.1, 1), tx - 0.7, 5.8, tz - 0.5); }
  BT.done();
  // Morris column, kiosk, benches, bins, flower planters
  { const x = -6.6, z = -22; BF.cyl(M.green, 0.75, 0.8, 3.2, x, 1.6 + SW, z, 18); BF.cyl(M.green, 0.95, 0.85, 0.3, x, 3.3 + SW, z, 18); BF.add(M.green, new THREE.SphereGeometry(0.85, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), x, 3.45 + SW, z);
    const posters = new THREE.Mesh(new THREE.CylinderGeometry(0.77, 0.82, 2.4, 18, 1, true), toon('#ffffff', { map: tex(signCanvas(['OPÉRA', 'JAZZ', 'CINÉMA', 'EXPO'], { w: 1024, h: 512, bg: '#f0e1b8', fg: '#7a2230', border: '#1d3c6e' }), 2, 1) })); posters.position.set(x, 1.55 + SW, z); group.add(posters); }
  for (const [x, z] of [[7.6, -18.5], [-7.6, 14], [7.6, -40]]) { const s = Math.sign(x); BF.box(M.wood, 0.5, 0.07, 1.8, x, 0.48 + SW, z); BF.box(M.wood, 0.07, 0.5, 1.8, x + s * 0.27, 0.8 + SW, z); for (const dz of [-0.75, 0.75]) BF.box(M.iron, 0.5, 0.48, 0.06, x, 0.24 + SW, z + dz); }
  for (const [x, z] of [[-5.6, -4.5], [5.6, -13]]) { BF.cyl(M.green, 0.25, 0.22, 0.75, x, 0.38 + SW, z, 12); }
  // metro entrance (Art Nouveau): left sidewalk
  const metroE = new THREE.Group(); metroE.position.set(-7.0, SW, 9); group.add(metroE);
  { const BM = new Batch(metroE); for (const dz of [-1.3, 1.3]) { BM.cyl(M.green, 0.08, 0.1, 3.2, 0, 1.6, dz, 8); BM.sph(toon('#ff8a3d'), 0.18, 0, 3.3, dz, 0.8, 1.4, 0.8); }
    BM.add(M.green, new THREE.TorusGeometry(1.3, 0.07, 6, 20, Math.PI), 0, 2.6, 0, 0, Math.PI / 2, 0); for (let i = -1.1; i <= 1.1; i += 0.22) BM.box(M.green, 0.05, 0.9, 0.04, -0.9, 0.45, i); BM.box(M.green, 0.05, 0.06, 2.4, -0.9, 0.92, 0); BM.done();
    sign(metroE, ['MÉTROPOLITAIN'], 0, 2.75, 0, 2.2, 0.4, { ry: Math.PI / 2, bg: '#f2d36b', fg: '#2f5d45', border: '#2f5d45', serif: true }); }
  // parked cars (colour accents)
  const cars = [];
  const car = (x, z, col, ry = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; group.add(g); const B = new Batch(g); const body = toon(col);
    B.box(body, 1.7, 0.7, 3.8, 0, 0.65, 0); B.box(body, 1.5, 0.6, 2.0, 0, 1.25, -0.2); B.box(M.glass, 1.52, 0.42, 1.6, 0, 1.28, -0.2); B.box(M.glass, 1.2, 0.42, 2.02, 0, 1.28, -0.2);
    for (const sx of [-0.8, 0.8]) for (const sz of [-1.2, 1.2]) B.cyl(M.dark, 0.34, 0.34, 0.28, sx, 0.34, sz, 14, 0, 0, Math.PI / 2);
    B.box(M.white, 1.5, 0.12, 0.08, 0, 0.6, -1.92); B.sph(toon('#fff3b0'), 0.13, 0.55, 0.75, -1.9); B.sph(toon('#fff3b0'), 0.13, -0.55, 0.75, -1.9); B.done(); cars.push(g); return g; };
  car(-4.0, 30, '#d6413a'); car(4.0, -30, '#f2c14e'); car(-4.0, -48, '#3fa7a0'); car(4.0, -70, '#8e6bd6'); car(-4.0, 22, '#2f6db5');
  const movers = [car(-1.8, 0, '#f08a3c', Math.PI), car(1.8, 0, '#5fb7e6')];
  // --- welcome banner across the street ---
  const banner = sign(group, ['BIENVENUE À PARIS'], 0, 9.5, -34, 9.6, 1.3, { bg: '#1d3c6e', fg: '#ffffff', border: '#d6413a' });
  BF.cyl(M.iron, 0.02, 0.02, 18, 0, 10.2, -34, 4, 0, 0, Math.PI / 2);
  // --- joke sign on the wall by the café ---
  const noSmile = sign(group, ['INTERDIT', 'DE SOURIRE'], 8.86, 2.2 + SW, -9.5, 1.3, 0.8, { ry: -Math.PI / 2, bg: '#f6f3ee', fg: '#c0392b', border: '#c0392b', d: 0.04 });
  // --- giant tear-off calendar on the left wall ---
  const calG = new THREE.Group(); calG.position.set(-8.5, 5.9, -3); calG.rotation.y = Math.PI / 2; group.add(calG);
  const calBack = sign(calG, ['JOUR'], 0, 1.2, 0, 2.2, 0.6, { bg: '#c0392b', fg: '#ffffff', border: '#ffffff', d: 0.18 });
  const calPage = sign(calG, ['1'], 0, -0.15, 0.06, 2.0, 1.9, { bg: '#fbf8ee', fg: '#c0392b', border: '#c9c6bd', d: 0.05, serif: true });
  const calFly = sign(calG, ['1'], 0, -0.15, 0.1, 2.0, 1.9, { bg: '#fbf8ee', fg: '#c0392b', border: '#c9c6bd', d: 0.04, serif: true }); calFly.visible = false; calFly.userData.face.material[5] = toon('#efe9da');
  // --- signpost cluster (can't read the signs) ---
  const post = new THREE.Group(); post.position.set(6.2, SW, -15); group.add(post); mesh(post, new THREE.CylinderGeometry(0.07, 0.08, 4.4, 8), M.green, 0, 2.2, 0);
  const arrows = []; [['SORTIE', '#2f6db5'], ['SENS UNIQUE', '#1d3c6e'], ['DÉFENSE', 'DE STATIONNER'], ['RIVE GAUCHE', '#2f5d45'], ['INTERDIT', '#c0392b'], ['TOUTES DIRECTIONS', '#2f6db5']].forEach(([t, c], i) => {
    const lines = c.startsWith('#') ? [t] : [t, c], bg = c.startsWith('#') ? c : '#c0392b';
    const a = sign(post, lines, 0, 4.1 - i * 0.48, 0, 1.6, 0.4, { bg, fg: '#ffffff', border: '#ffffff', d: 0.05 }); a.userData.base = i * 1.1; arrows.push(a); });
  // --- magazine cover frame (dream) ---
  const mag = new THREE.Group(); mag.position.set(0.5, 0, -24); group.add(mag);
  { const BM = new Batch(mag); const fm = toon('#e5c158'); BM.box(fm, 0.25, 4.6, 0.25, -1.55, 2.3, 0); BM.box(fm, 0.25, 4.6, 0.25, 1.55, 2.3, 0); BM.box(fm, 3.35, 0.25, 0.25, 0, 4.6, 0); BM.box(fm, 3.35, 0.25, 0.25, 0, 0.12, 0); BM.done();
    sign(mag, ['CHIC'], 0, 4.05, 0.05, 2.9, 0.8, { bg: '#ff5f7e', fg: '#ffffff', border: '#ffffff', d: 0.06 }); sign(mag, ['PARIS N°1'], 0, 0.6, 0.05, 2.0, 0.4, { bg: '#1f2a44', fg: '#ffd23f', border: '#ffd23f', d: 0.06 }); }
  mag.visible = false;
  // --- trash piles + puddles (rain day) ---
  const trash = new THREE.Group(); group.add(trash); const BTr = new Batch(trash);
  for (const [x, z] of [[-5.9, -2], [6.0, -11], [-6.2, -30], [5.8, 14]]) { for (let i = 0; i < 6; i++) BTr.sph(i % 3 ? M.dark : toon('#3d5a3a'), 0.38 + R() * 0.2, x + R() * 0.9 - 0.45, 0.35 + SW, z + R() * 1.4 - 0.7, 1, 0.85, 1);
    BTr.box(toon('#c9a46a'), 0.6, 0.5, 0.6, x + 0.5, 0.25 + SW, z + 0.9); BTr.box(M.white, 0.5, 0.02, 0.35, x - 0.6, SW + 0.02, z - 1.1, 0.4); BTr.cyl(toon('#d6413a'), 0.08, 0.08, 0.2, x - 0.3, SW + 0.08, z + 1.2, 8, Math.PI / 2, 0, 0.3); }
  BTr.done();
  const puddles = new THREE.Group(); group.add(puddles);
  const pudM = toon('#6f9cc9'); for (const [x, z, r_] of [[-1.5, -3, 1.4], [2.2, -9, 1.1], [-0.4, -16, 1.8], [6.6, -6, 0.8], [-6.8, -15, 0.9], [1.5, 4, 1.2]]) { const p = mesh(puddles, new THREE.CylinderGeometry(r_, r_, 0.02, 24), pudM, x, x * x > 25 ? SW + 0.01 : 0.01, z, { cast: false }); p.scale.z = 0.6; }
  // --- distant city + clouds ---
  const BD = new Batch(group, { cast: false });
  for (let i = 0; i < 70; i++) { const a = R() * Math.PI * 2, d = 260 + R() * 260, x = Math.cos(a) * d, z = Math.sin(a) * d - 150; if (Math.abs(x) < 70 && z < -300 && z > -560) continue; const h = 16 + R() * 14;
    BD.add(M.stone[i % 3], tbox(20 + R() * 30, h, 20 + R() * 30, 6), x, h / 2, z); BD.add(M.roof, new THREE.BoxGeometry(24, 3, 24), x, h + 1.5, z); }
  for (let i = 0; i < 40; i++) { const x = (R() - 0.5) * 160, z = -230 - R() * 160; if (Math.abs(x) < 30 && z < -380) continue; BD.add(M.leaf, new THREE.IcosahedronGeometry(4 + R() * 3, 1), x, 5, z); BD.cyl(M.trunk, 0.4, 0.5, 4, x, 2, z, 6); }
  BD.done();
  const clouds = new THREE.Group(); group.add(clouds); const BCl = new Batch(clouds, { cast: false }); const cm = toon('#ffffff');
  for (let i = 0; i < 14; i++) { const cx = (R() - 0.5) * 900, cy = 110 + R() * 90, cz = -350 - R() * 700; for (let k = 0; k < 6; k++) BCl.add(cm, new THREE.IcosahedronGeometry(14 + R() * 12, 1), cx + (k - 2.5) * 16 + R() * 6, cy + R() * 8, cz + R() * 10, 0, 0, 0, 1, 0.7, 1); }
  BCl.done();
  // --- Eiffel Tower at the end of the vista ---
  const sparkles = [], eif = new THREE.Group(); eif.position.set(0, 0, -470); group.add(eif);
  const tower = eiffel(eif, toon('#9a6f4a'), sparkles, 1);
  const beacon = mesh(eif, new THREE.SphereGeometry(2.4, 12, 8), glow('#fff6c8'), 0, 186, 0, { cast: false }); beacon.userData.ndSkip = true;
  // --- pigeons ---
  const pigeons = [];
  const pg = (x, z) => { const g = new THREE.Group(); g.position.set(x, x * x > 25 ? SW : 0, z); group.add(g); const B = new Batch(g); const gm = toon('#8d93a6'), dm = toon('#5c6275');
    B.sph(gm, 0.13, 0, 0.16, 0, 1.3, 0.9, 0.9); B.sph(dm, 0.075, 0.15, 0.28, 0, 1, 1, 1); B.add(toon('#f2a33a'), new THREE.ConeGeometry(0.025, 0.07, 6), 0.23, 0.27, 0, 0, 0, -Math.PI / 2); B.sph(toon('#4a9a7a'), 0.06, 0.1, 0.2, 0, 1, 1, 1.4); B.box(dm, 0.14, 0.04, 0.1, -0.17, 0.2, 0);
    for (const s of [-1, 1]) B.cyl(toon('#e06a5a'), 0.012, 0.012, 0.08, 0.02, 0.04, s * 0.05, 4); B.done(); g.userData.base = g.position.clone(); g.userData.ph = R() * 10; g.rotation.y = R() * 6; pigeons.push(g); return g; };
  for (const [x, z] of [[5.6, 3], [6.2, 2], [-0.8, -1.5], [0.6, -3.2], [-6.4, -12], [-5.8, -13.2], [7.0, -17.5], [6.4, -20], [1.2, -8], [-2.2, -10]]) pg(x, z);
  BF.done();
  // speech bubble (3D board + tail) for the fast-talking Parisian
  const bubble = new THREE.Group(); group.add(bubble); const bub = sign(bubble, ['BLA BLA'], 0, 0, 0, 1.5, 0.7, { bg: '#ffffff', fg: '#1f2a44', border: '#1f2a44', d: 0.08 });
  mesh(bubble, new THREE.ConeGeometry(0.14, 0.4, 4), M.white, -0.3, -0.48, 0, { rx: Math.PI }); bubble.visible = false;

  const update = (f, Wd, L) => {
    const t = f / 30, night = !!L.night;
    for (const m of windowsGlass) m.material.color.set(night ? '#ffc75a' : Wd.rain ? '#3d4f6a' : '#33445e');
    lampGlass.material.color.set(night ? '#fff1b8' : Wd.rain ? '#e9e2c6' : '#d8d3c4');
    sparkles.forEach((m, i) => { m.visible = night && ((Math.sin(f * 1.7 + i * 12.9898) * 43758.5) % 1 + 1) % 1 > 0.55; });
    beacon.visible = night; beacon.scale.setScalar(night ? 1 + 0.2 * Math.sin(f * 0.5) : 1);
    // living environment
    movers[0].position.z = 60 - ((t * 9 + 10) % 170); movers[1].position.z = -110 + ((t * 8 + 40) % 170);
    clouds.position.x = (t * 1.6) % 60;
    TG.rotation.z = 0; TG.children.forEach((m, i) => { m.rotation.z = 0.004 * Math.sin(t * 1.3 + i); });
    pigeons.forEach((p, i) => { const ph = p.userData.ph, b = p.userData.base; const fly = Wd.pigeonsFly != null && f > Wd.pigeonsFly ? (f - Wd.pigeonsFly) / 30 : 0;
      p.position.set(b.x + 0.1 * Math.sin(t * 0.7 + ph) + fly * 3 * Math.cos(ph), b.y + Math.abs(Math.sin(t * 5 + ph)) * 0.06 * (Math.sin(t * 0.9 + ph) > 0.4 ? 1 : 0) + fly * fly * 4, b.z + 0.12 * Math.cos(t * 0.6 + ph) + fly * 3 * Math.sin(ph));
      p.rotation.z = Math.max(0, Math.sin(t * 3 + ph * 2)) * 0.5 * (fly ? 0 : 1); p.rotation.y = ph + 0.4 * Math.sin(t * 0.5 + ph); p.visible = fly < 4; });
    // story state
    mag.visible = !!Wd.mag; trash.visible = !!Wd.trash; puddles.visible = !!Wd.rain;
    post.rotation.y = Math.PI / 2 * 0; arrows.forEach((a, i) => { a.rotation.y = Wd.signSpin ? Math.sin(t * 3 + a.userData.base) * 1.2 * Wd.signSpin + (i % 2 ? 0.3 : -0.3) : (i % 2 ? 0.35 : -0.35); });
    const cal = Wd.day || 1, tear = Wd.tear ?? -1;
    if (calPage.userData.d !== cal) { setSignText(calPage, [String(cal)], { bg: '#fbf8ee', fg: '#c0392b', border: '#c9c6bd', serif: true }); calPage.userData.d = cal; }
    if (tear >= 0 && tear < 1) { calFly.visible = true; if (calFly.userData.d !== cal - 1) { setSignText(calFly, [String(cal - 1)], { bg: '#fbf8ee', fg: '#c0392b', border: '#c9c6bd', serif: true }); calFly.userData.d = cal - 1; }
      calFly.position.set(tear * 2.6, -0.15 - tear * tear * 6, 0.1 + tear * 0.7); calFly.rotation.set(-tear * 1.6, tear * 0.6, -tear * 1.8); } else calFly.visible = false;
    // hallucination wobble
    const wb = Wd.wobble || 0;
    sideGroups[-1].rotation.z = -wb * 0.05 * Math.sin(t * 2.1); sideGroups[1].rotation.z = wb * 0.05 * Math.sin(t * 2.4 + 1); sideGroups[1].position.y = 0;
    eif.rotation.z = wb * 0.12 * Math.sin(t * 1.7); eif.scale.set(1 + wb * 0.15 * Math.sin(t * 2.3), 1 - wb * 0.1 * Math.sin(t * 2.3), 1);
    if (Wd.bubble) { bubble.visible = true; bubble.position.set(...Wd.bubble.pos); bubble.rotation.set(0, Wd.bubble.ry || 0, 0.08 * Math.sin(t * 9)); bubble.scale.setScalar(Wd.bubble.s ?? 1);
      if (bub.userData.t !== Wd.bubble.text) { setSignText(bub, [Wd.bubble.text], { bg: '#ffffff', fg: '#1f2a44', border: '#1f2a44' }); bub.userData.t = Wd.bubble.text; } } else bubble.visible = false;
    banner.rotation.x = 0.06 * Math.sin(t * 1.4); banner.position.y = 9.5 + 0.08 * Math.sin(t * 1.1);
  };
  return { group, update, tables, SW };
}
