// SETS: hospital exterior (Sainte-Anne), airport (runway, plane, stairs, terminal, departures board)
import * as THREE from './lib/three.module.js';
import { toon, glow, rng, cv, tex, texM, Batch, tbox, mesh, plane, ashlar, cobble, slabs, zinc, asphalt, sign, setSignText, signCanvas } from './lib3d.js';
import { eiffel } from './set_street.js';

export function buildHospExt({ scene }) {
  const G = new THREE.Group(); G.position.set(1400, 0, 0); scene.add(G); const R = rng(21);
  const stone = texM(ashlar(5, [38, 30, 84])), frame = toon('#f6f1e4'), glass = toon('#33445e'), iron = toon('#26292e'), roof = texM(zinc(6));
  mesh(G, tbox(80, 0.2, 60, 3), texM(cobble(4)), 0, -0.1, 10, { cast: false });
  mesh(G, tbox(80, 0.3, 6, 2.5), texM(slabs(7)), 0, 0.0, -5, { cast: false });
  const B = new Batch(G);
  // main block faces +z at z = -8
  B.add(stone, tbox(56, 17, 12, 4), 0, 8.5, -14);
  for (let fl = 0; fl < 4; fl++) for (let i = -9; i <= 9; i++) { if (fl === 0 && Math.abs(i) < 2) continue; const x = i * 2.9, y = 2.4 + fl * 3.6;
    B.box(glass, 1.2, 2.0, 0.1, x, y, -7.96); B.box(frame, 0.14, 2.2, 0.2, x - 0.66, y, -7.92); B.box(frame, 0.14, 2.2, 0.2, x + 0.66, y, -7.92); B.box(frame, 1.6, 0.22, 0.3, x, y + 1.15, -7.88); B.box(frame, 1.5, 0.12, 0.35, x, y - 1.05, -7.86);
    B.box(frame, 0.06, 2.0, 0.08, x, y, -7.92); B.box(toon('#5c8fc9'), 0.55, 2.0, 0.08, x - 0.95, y, -7.9); B.box(toon('#5c8fc9'), 0.55, 2.0, 0.08, x + 0.95, y, -7.9); }
  for (let fl = 0; fl <= 4; fl++) B.box(frame, 56, 0.25, 0.4, 0, 0.6 + fl * 3.6, -7.85);
  B.add(roof, new THREE.BoxGeometry(56, 0.4, 6), 0, 18.4, -10.2, -0.6); for (let i = -8; i <= 8; i += 2) { B.box(frame, 1.0, 1.4, 1.0, i * 3, 18.4, -9.2); B.box(glass, 0.6, 0.8, 0.05, i * 3, 18.4, -8.68); }
  // central pavilion + arched entrance
  B.add(stone, tbox(9, 19, 1.4, 4), 0, 9.5, -7.4); B.add(frame, new THREE.TorusGeometry(1.9, 0.25, 8, 20, Math.PI), 0, 3.3, -6.65); B.box(toon('#2f5d45'), 3.6, 3.3, 0.2, 0, 1.65, -6.75);
  for (const s of [-1, 1]) { B.box(frame, 0.5, 5.6, 0.5, s * 2.2, 2.8, -6.5); B.box(frame, 0.7, 0.4, 0.7, s * 2.2, 5.8, -6.5); }
  for (let k = 0; k < 3; k++) B.box(texM(slabs(9, 84)), 6 - k * 0.6, 0.18, 1.2 - k * 0.3, 0, 0.09 + k * 0.18, -5.6 - k * 0.3);
  B.add(stone, new THREE.ConeGeometry(6.6, 3.2, 3), 0, 20.6, -7.4, Math.PI / 2, 0, 0, 1, 1, 0.25);
  // flags, lamps, trees, benches
  for (const s of [-1, 1]) { B.cyl(iron, 0.06, 0.06, 4, s * 4.0, 9.0, -6.3, 6, 0.6 * -1, 0, 0); }
  for (const x of [-18, -9, 9, 18]) { B.cyl(toon('#2f5d45'), 0.12, 0.16, 4.2, x, 2.1, -3.6, 8); B.box(glow('#fff1b8'), 0.4, 0.6, 0.4, x, 4.5, -3.6); }
  for (const x of [-24, -14, 14, 24]) { B.cyl(toon('#6a4a32'), 0.2, 0.26, 3.6, x, 1.8, -4.4, 7); B.add(toon('#5f9a3e'), new THREE.IcosahedronGeometry(2.0, 1), x, 5.2, -4.4); B.add(toon('#79b04a'), new THREE.IcosahedronGeometry(1.4, 1), x + 0.8, 6.2, -4.0); }
  B.done();
  for (const s of [-1, 1]) { const fl = sign(G, [''], s * 4.4 + s * 0.6, 10.2, -6.3, 1.4, 0.9, { bg: s < 0 ? '#2f6db5' : '#d6413a', fg: '#fff', border: '#ffffff', d: 0.02, frame: false }); fl.userData.flag = s; }
  const hsign = sign(G, ['HÔPITAL SAINTE-ANNE'], 0, 7.2, -6.55, 7.6, 1.0, { bg: '#f6f1e4', fg: '#1d3c6e', border: '#1d3c6e', serif: true, d: 0.12 });
  const cross = sign(G, ['+'], 0, 9.6, -6.6, 1.3, 1.3, { bg: '#ffffff', fg: '#d6413a', border: '#d6413a', d: 0.12 });
  sign(G, ['URGENCES →'], 6.5, 2.3, -5.5, 2.6, 0.5, { bg: '#d6413a', fg: '#ffffff', border: '#ffffff', d: 0.05 });
  // ambulance with a flashing light
  const amb = new THREE.Group(); amb.position.set(-9, 0, 2.5); amb.rotation.y = 0.35; G.add(amb); const bar = [];
  { const A = new Batch(amb), w = toon('#ffffff'); A.box(w, 2.2, 2.3, 5.2, 0, 1.45, 0); A.box(w, 2.1, 1.3, 1.6, 0, 0.95, 3.2); A.box(toon('#33445e'), 1.9, 0.6, 0.05, 0, 1.4, 4.02); A.box(toon('#d6413a'), 2.24, 0.35, 5.2, 0, 1.2, 0); A.box(toon('#ffd23f'), 2.24, 0.2, 5.2, 0, 0.85, 0);
    for (const sx of [-1, 1]) for (const sz of [-1.6, 2.8]) A.cyl(toon('#2b2630'), 0.42, 0.42, 0.3, sx * 1.0, 0.42, sz, 14, 0, 0, Math.PI / 2); A.done();
    for (const s of [-1, 1]) { const b = mesh(amb, new THREE.BoxGeometry(0.5, 0.25, 0.3), glow('#3d7dff'), s * 0.45, 2.72, 2.0); bar.push(b); } }
  const pig = []; // pigeons at the steps
  for (let i = 0; i < 6; i++) { const g = new THREE.Group(); g.position.set(-4 + R() * 9, 0, -2 + R() * 4); G.add(g); const P = new Batch(g); P.sph(toon('#8d93a6'), 0.13, 0, 0.16, 0, 1.3, 0.9, 0.9); P.sph(toon('#5c6275'), 0.075, 0.15, 0.28, 0); P.add(toon('#f2a33a'), new THREE.ConeGeometry(0.025, 0.07, 6), 0.23, 0.27, 0, 0, 0, -Math.PI / 2); P.done(); g.userData.ph = R() * 9; pig.push(g); }
  // street + buildings across (behind camera when looking at the façade) to give depth when panning
  const B2 = new Batch(G); for (let i = -3; i <= 3; i++) { B2.add(stone, tbox(11.5, 16 + (i % 2) * 3, 8, 4), i * 12, 8, 34); for (let fl = 0; fl < 4; fl++) for (let k = -1; k <= 1; k++) B2.box(glass, 1.2, 1.8, 0.1, i * 12 + k * 3.2, 3 + fl * 3.4, 29.95); } B2.done();
  const update = (f) => { const t = f / 30; bar.forEach((b, i) => { b.material.color.set(Math.sin(t * 14 + i * Math.PI) > 0 ? '#3d7dff' : '#e04848'); });
    G.children.forEach((c) => { if (c.userData.flag) c.rotation.y = 0.15 * Math.sin(t * 3 + c.userData.flag); });
    pig.forEach((p) => { p.rotation.z = Math.max(0, Math.sin(t * 3 + p.userData.ph)) * 0.5; p.rotation.y = p.userData.ph + 0.5 * Math.sin(t * 0.6 + p.userData.ph); }); };
  return { group: G, update, O: [1400, 0, 0] };
}

export function buildAirport({ scene }) {
  const G = new THREE.Group(); G.position.set(2000, 0, 0); scene.add(G); const R = rng(31);
  mesh(G, new THREE.BoxGeometry(1600, 0.2, 2400), toon('#86b85a'), 0, -0.12, -300, { cast: false });
  const rw = mesh(G, tbox(30, 0.1, 1400, 30), texM(asphalt(8, true)), 10, -0.04, -300, { cast: false });
  mesh(G, tbox(70, 0.1, 160, 8), texM(slabs(12, 74)), -40, -0.03, 0, { cast: false });
  const B = new Batch(G);
  // terminal: glass façade facing +x at x = -62
  const tglass = toon('#7fb7d9'), tframe = toon('#e9eef2'), tdark = toon('#3a3f4b');
  B.add(tframe, tbox(30, 14, 140, 6), -77, 7, 0); for (let z = -68; z <= 68; z += 3.5) B.box(tframe, 0.4, 14, 0.25, -61.9, 7, z); for (let y = 0.5; y < 14; y += 3.4) B.box(tframe, 0.4, 0.25, 140, -61.9, y, 0);
  B.box(tglass, 0.2, 13.5, 139, -62.05, 7, 0); B.add(tdark, new THREE.BoxGeometry(34, 1.2, 146), -76, 14.6, 0, 0, 0, 0.05);
  for (let z = -60; z <= 60; z += 15) { B.cyl(tframe, 0.3, 0.3, 3, -57, 4, z, 8, 0, 0, Math.PI / 2); B.box(tframe, 5, 2.6, 2.6, -54, 4, z); }
  // control tower
  B.cyl(tframe, 2.2, 3.0, 34, -100, 17, -90, 14); B.cyl(tglass, 5.0, 4.2, 4, -100, 36, -90, 14); B.cyl(tdark, 5.6, 5.6, 0.8, -100, 38.4, -90, 14); B.cyl(toon('#d6413a'), 0.2, 0.2, 5, -100, 41, -90, 6);
  // runway lights, windsock, service cars, luggage carts
  for (let z = -900; z < 300; z += 15) for (const x of [-5.5, 25.5]) B.box(toon('#ffd23f'), 0.3, 0.3, 0.3, x, 0.15, z);
  B.cyl(toon('#c9c6bd'), 0.1, 0.1, 6, 40, 3, -40, 6); B.add(toon('#ff8a1f'), new THREE.ConeGeometry(0.6, 3, 10, 1, true), 41.5, 5.8, -40, 0, 0, Math.PI / 2);
  for (const [x, z, c] of [[-30, 22, '#ffd23f'], [-44, -26, '#ff8a1f'], [-36, 34, '#3fa7a0']]) { B.box(toon(c), 2.0, 1.2, 3.2, x, 0.9, z); B.box(tdark, 1.8, 0.7, 1.4, x, 1.8, z - 0.6); for (const sx of [-0.9, 0.9]) for (const sz of [-1.1, 1.1]) B.cyl(tdark, 0.35, 0.35, 0.25, x + sx, 0.35, z + sz, 12, 0, 0, Math.PI / 2); }
  for (let i = 0; i < 4; i++) { const x = -40 + i * 2.6, z = 14; B.box(toon('#c9c6bd'), 2.0, 0.15, 1.2, x, 0.6, z); B.box(toon(['#d6413a', '#2f6db5', '#f2c14e', '#8e6bd6'][i]), 0.7, 0.5, 0.45, x - 0.4, 0.95, z); B.box(toon(['#3fa7a0', '#ff8a8a', '#5fb7e6', '#f08a3c'][i]), 0.6, 0.45, 0.4, x + 0.45, 0.92, z + 0.1); }
  B.done();
  sign(G, ['PARIS · CDG'], -61.6, 12.5, 18, 14, 2.0, { ry: Math.PI / 2, bg: '#1d3c6e', fg: '#ffffff', border: '#ffd23f', d: 0.2 });
  // departures board (flaps) on the façade
  const board = new THREE.Group(); board.position.set(-61.3, 6.2, -6); board.rotation.y = Math.PI / 2; G.add(board);
  mesh(board, new THREE.BoxGeometry(11, 7.2, 0.3), toon('#1f2230'), 0, 0, -0.1);
  sign(board, ['DÉPARTS  ✈'], 0, 3.0, 0.08, 10.4, 0.9, { bg: '#ffd23f', fg: '#1f2230', border: '#1f2230', d: 0.05 });
  const rows = []; for (let i = 0; i < 5; i++) { const r_ = sign(board, ['—'], 0, 1.8 - i * 1.15, 0.08, 10.4, 0.95, { bg: '#2b2f3d', fg: '#ffffff', border: '#4a4f5c', d: 0.06 }); rows.push(r_); }
  // plane
  const plane_ = new THREE.Group(); G.add(plane_); const pl = new THREE.Group(); plane_.add(pl);
  { const P = new Batch(pl), w = toon('#f7f6f2'), blue = toon('#1d3c8a'), red = toon('#d6413a'), gl = toon('#2b3a52'), gr = toon('#c9ccd4');
    const fus = new THREE.CylinderGeometry(2.0, 2.0, 32, 24); fus.rotateX(Math.PI / 2); P.add(w, fus, 0, 3.2, 0);
    P.add(w, new THREE.SphereGeometry(2.0, 24, 16), 0, 3.2, -16, 0, 0, 0, 1, 0.95, 2.0);
    const tail = new THREE.CylinderGeometry(2.0, 0.6, 9, 24); tail.rotateX(-Math.PI / 2); P.add(w, tail, 0, 3.6, 20.5);
    P.add(blue, new THREE.BoxGeometry(4.04, 0.5, 32), 0, 2.4, 0); P.add(red, new THREE.BoxGeometry(4.04, 0.16, 32), 0, 2.85, 0);
    for (let z = -12; z < 15; z += 1.1) for (const s of [-1, 1]) P.box(gl, 0.06, 0.42, 0.34, s * 1.99, 3.7, z);
    for (const s of [-1, 1]) P.box(gl, 0.8, 0.45, 0.6, s * 0.75, 4.4, -18.6);
    for (const s of [-1, 1]) { P.add(w, new THREE.BoxGeometry(17, 0.45, 5), s * 9.5, 2.2, 1.5, 0, s * 0.42, s * -0.06); P.add(gr, new THREE.CylinderGeometry(0.9, 0.8, 4.2, 16), s * 6.5, 1.3, 0, Math.PI / 2); P.add(toon('#2b2630'), new THREE.CylinderGeometry(0.7, 0.7, 0.1, 16), s * 6.5, 1.3, -2.1, Math.PI / 2);
      P.add(w, new THREE.BoxGeometry(6.5, 0.3, 2.2), s * 3.6, 4.0, 22.5, 0, s * 0.45, 0); P.add(red, new THREE.BoxGeometry(0.4, 1.2, 0.8), s * 18, 2.8, 5.4, 0, 0, 0); }
    P.add(blue, new THREE.BoxGeometry(0.4, 6.5, 4.2), 0, 7.6, 22.5, -0.45); P.add(toon('#ffd23f'), new THREE.BoxGeometry(0.44, 1.4, 1.4), 0, 8.2, 23.0, -0.45);
    for (const [x, z] of [[0, -12], [-2.2, 2], [2.2, 2]]) { P.cyl(gr, 0.12, 0.12, 1.6, x, 0.8, z, 6); P.cyl(toon('#2b2630'), 0.55, 0.55, 0.45, x, 0.55, z, 14, 0, 0, Math.PI / 2); }
    P.box(gr, 0.06, 2.0, 1.1, -2.0, 3.6, -11); P.done(); }
  sign(pl, ['AIR PARIS'], -2.02, 4.5, -4, 6, 0.9, { ry: -Math.PI / 2, bg: '#f7f6f2', fg: '#1d3c8a', border: '#f7f6f2', d: 0.02, frame: false });
  // mobile stairs truck (parked at the front door, left side)
  const stairs = new THREE.Group(); stairs.position.set(-27.6, 0, -11); G.add(stairs);
  { const S = new Batch(stairs), y = toon('#f2c14e'), d = toon('#3a3f4b'); S.box(y, 2.2, 0.8, 7, -3.6, 0.9, 0); for (const sx of [-0.9, 0.9]) for (const sz of [-2.6, 2.6]) S.cyl(d, 0.4, 0.4, 0.3, -3.6 + sx, 0.4, sz, 12, 0, 0, Math.PI / 2);
    for (let k = 0; k < 13; k++) S.box(toon('#c9ccd4'), 0.42, 0.08, 1.4, -6.0 + k * 0.42, 0.5 + k * 0.28, 0); S.beam(y, [-6.2, 0.4, -0.75], [-0.5, 4.2, -0.75], 0.15); S.beam(y, [-6.2, 0.4, 0.75], [-0.5, 4.2, 0.75], 0.15);
    S.beam(toon('#c9ccd4'), [-6.0, 1.4, -0.75], [-0.5, 5.2, -0.75], 0.06); S.beam(toon('#c9ccd4'), [-6.0, 1.4, 0.75], [-0.5, 5.2, 0.75], 0.06); S.box(toon('#c9ccd4'), 1.2, 0.1, 1.6, 0.1, 4.12, 0); S.done(); }
  const eif = new THREE.Group(); eif.position.set(-500, 0, -900); G.add(eif); eiffel(eif, toon('#9a6f4a'), [], 1.2);
  const clouds = new THREE.Group(); G.add(clouds); const BC = new Batch(clouds, { cast: false }); for (let i = 0; i < 18; i++) { const cx = (R() - 0.5) * 1400, cy = 90 + R() * 120, cz = -300 - R() * 900; for (let k = 0; k < 6; k++) BC.add(toon('#ffffff'), new THREE.IcosahedronGeometry(16 + R() * 12, 1), cx + (k - 2.5) * 18, cy + R() * 10, cz, 0, 0, 0, 1, 0.65, 1); } BC.done();
  let rowsKey = '';
  const update = (f, Wd) => { const t = f / 30;
    const P = Wd.plane || { x: -25, y: 0, z: 0, pitch: 0 }; plane_.position.set(P.x, P.y, P.z); plane_.rotation.set(P.pitch || 0, 0, P.roll || 0);
    stairs.visible = !Wd.noStairs; clouds.position.x = (t * 2) % 80;
    const rowsT = Wd.rows || [['PARIS', '✗  ANNULÉ'], ['ROME', '?'], ['LONDRES', '?'], ['NEW YORK', '?'], ['TOKYO', '?']];
    const flip = Wd.flip ?? -1; const key = JSON.stringify(rowsT) + (flip >= 0 ? Math.floor(f / 2) : '');
    if (key !== rowsKey) { rowsKey = key; rows.forEach((r_, i) => { const [a, b] = rowsT[i] || ['', '']; const spinning = flip >= 0 && f < flip + 10 + i * 5; const txt = spinning ? String.fromCharCode(65 + ((f + i * 7) % 26)).repeat(5) : `${a}  ${b}`;
      setSignText(r_, [txt], { bg: '#2b2f3d', fg: b && b.includes('✗') ? '#ff6b6b' : '#ffffff', border: '#4a4f5c' }); r_.rotation.x = spinning ? ((f % 4) / 4) * Math.PI : 0; }); }
  };
  return { group: G, update, O: [2000, 0, 0] };
}
