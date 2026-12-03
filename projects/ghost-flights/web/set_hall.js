// HALL: the marble "slot exchange". Auction zone (x=-12), vault zone (x=+12), regulator zone (z=-14), rival safe (x=0,z=7).
import { THREE, P, toon, C, glow, add, group, inst, box, tbox, rbox, cyl, sph, cv, signBoard, signTex, tiles, carpet, metal } from './lib3.js';

const goldM = toon({ color: '#f2c14e', emissive: '#6b4a00', emissiveIntensity: 0.25 });
const tokenFace = (label = 'SLOT', time = '07:05') => { const [c, x] = cv(256, 256); x.fillStyle = '#f7cf5a'; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill(); x.strokeStyle = '#b8861f'; x.lineWidth = 12; x.beginPath(); x.arc(128, 128, 108, 0, 7); x.stroke();
  x.strokeStyle = '#8a5a00'; x.lineWidth = 10; x.lineCap = 'round'; x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 70); x.moveTo(128, 128); x.lineTo(168, 140); x.stroke();
  x.fillStyle = '#8a5a00'; x.font = '40px "Lilita One"'; x.textAlign = 'center'; x.fillText(label, 128, 200); x.font = '30px "Lilita One"'; x.fillText(time, 128, 60); return P.tex(x.canvas); };
/** a golden slot token (disc, face toward +z) */
export function makeToken(parent, label, time) {
  const g = new THREE.Group(); parent.add(g);
  add(g, cyl(0.26, 0.26, 0.07, 32), goldM, 0, 0, 0, { rx: Math.PI / 2 });
  const fm = toon({ map: tokenFace(label, time), emissive: '#4a3000', emissiveIntensity: 0.2 });
  for (const s of [-1, 1]) add(g, new THREE.CircleGeometry(0.245, 32), fm, 0, 0, s * 0.037, { ry: s > 0 ? 0 : Math.PI, cast: false });
  return g;
}

export function buildHall(root) {
  const g = group(root); g.visible = false;
  const W = 44, D = 36;
  const marble = toon({ map: P.tex(P.marble(5), 10, 8) });
  add(g, tbox(W, 0.1, D, 1), marble, 0, -0.05, 0, { cast: false });
  add(g, new THREE.PlaneGeometry(6, 22), toon({ map: P.tex(carpet(2, '#8c1f2f', '#6e1724', '#e5c158'), 2, 7) }), 0, 0.004, 4, { rx: -Math.PI / 2, cast: false });
  const wallM = toon({ color: '#efe6d2' });
  add(g, box(W, 9, 0.3), wallM, 0, 4.5, -D / 2, { cast: false }); add(g, box(0.3, 9, D), wallM, -W / 2, 4.5, 0, { cast: false }); add(g, box(0.3, 9, D), wallM, W / 2, 4.5, 0, { cast: false });
  add(g, box(W, 0.3, D), C('#f6efe0'), 0, 9, 0, { cast: false });
  // columns
  const cols = []; for (const x of [-18, -6, 6, 18]) for (const z of [-12, 0, 12]) cols.push([x, 4.5, z]); inst(g, cyl(0.55, 0.65, 9, 20), toon({ color: '#f7f1e3' }), cols);
  inst(g, box(1.6, 0.5, 1.6), C('#e5c158'), cols.map((c) => [c[0], 0.25, c[2]])); inst(g, box(1.6, 0.5, 1.6), C('#e5c158'), cols.map((c) => [c[0], 8.75, c[2]]));
  // chandeliers
  for (const x of [-12, 0, 12]) { const ch = group(g, x, 7.4, -2); add(ch, cyl(0.03, 0.03, 1.4, 6), C('#c9a646'), 0, 0.9, 0); add(ch, new THREE.TorusGeometry(0.9, 0.06, 8, 24), C('#e5c158'), 0, 0, 0, { rx: Math.PI / 2 }); for (let i = 0; i < 8; i++) add(ch, sph(0.12, 8, 6), glow('#fff1c0'), Math.cos(i / 8 * 6.283) * 0.9, 0.15, Math.sin(i / 8 * 6.283) * 0.9, { noink: true }); }

  // ---- AUCTION (x=-12) ----
  const A = group(g, -12, 0, 0);
  add(A, rbox(5, 0.4, 3, 0.1), C('#7a1f2b'), 0, 0.2, -5.5); // stage
  const pod = group(A, 1.6, 0.4, -5.2); add(pod, rbox(1.1, 1.2, 0.7, 0.08), toon({ map: P.tex(P.planks(9), 1, 1) }), 0, 0.6, 0); add(pod, box(1.2, 0.08, 0.8), C('#e5c158'), 0, 1.22, 0);
  // pedestal with the PAIR of slots
  const ped = group(A, -0.6, 0, -4.6); add(ped, cyl(0.45, 0.55, 1.1, 20), C('#f7f1e3'), 0, 0.55 + 0.4, 0); add(ped, cyl(0.6, 0.6, 0.08, 20), C('#7a1f2b'), 0, 1.5, 0);
  const pair = [makeToken(ped, 'TAKEOFF', '07:05'), makeToken(ped, 'LANDING', '09:40')]; pair[0].position.set(-0.28, 1.84, 0); pair[1].position.set(0.28, 1.84, 0);
  const glass = add(ped, cyl(0.62, 0.62, 0.9, 24, 1), new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.18, depthWrite: false }), 0, 1.98, 0, { cast: false, noink: true });
  // price board
  const [pbC, pbX] = cv(1024, 384); const pbT = P.tex(pbC); pbT.wrapS = pbT.wrapT = THREE.ClampToEdgeWrapping;
  const pb = group(A, 0, 5.2, -7.6); add(pb, box(7.4, 2.9, 0.3), C('#2b2f3d'), 0, 0, 0); add(pb, new THREE.PlaneGeometry(7, 2.6), new THREE.MeshBasicMaterial({ map: pbT, fog: false }), 0, 0, 0.16, { cast: false });
  signBoard(A, [{ t: 'SLOT AUCTION', c: '#ffe08a' }], 5, 0.9, 0, 7.3, -7.7, 0, { bg: '#7a1f2b', border: '#3a0c14', bw: 18, round: 16, emissive: 0.3 });
  // bidder chairs
  const chairs = []; for (let i = 0; i < 5; i++) chairs.push([-3 + i * 1.5, 0, 1.6]); for (const [x, y, z] of chairs) { add(A, rbox(0.6, 0.1, 0.6, 0.04), C('#7a1f2b'), x, 0.46, z); add(A, rbox(0.6, 0.7, 0.08, 0.04), C('#7a1f2b'), x, 0.85, z + 0.3); for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(A, cyl(0.025, 0.025, 0.45, 6), C('#e5c158'), x + sx * 0.25, 0.22, z + sz * 0.25); }

  // ---- VAULT (x=+12) ----
  const V = group(g, 12, 0, 0);
  // back vault wall with round open door
  { const sh = new THREE.Shape(); sh.moveTo(-6, 0); sh.lineTo(6, 0); sh.lineTo(6, 8); sh.lineTo(-6, 8); sh.closePath(); const hole = new THREE.Path(); hole.absarc(0, 3.0, 2.3, 0, Math.PI * 2, true); sh.holes.push(hole); const wg = new THREE.ExtrudeGeometry(sh, { depth: 0.6, bevelEnabled: false, curveSegments: 40 }); wg.translate(0, 0, -0.3); add(V, wg, toon({ map: P.tex(metal(3, '#9aa3ad'), 0.3, 0.3) }), 0, 0, -9); }
  add(V, box(8, 8, 0.3), C('#4a505c'), 0, 4, -11.2, { cast: false }); add(V, box(8, 0.3, 3), C('#4a505c'), 0, 8, -10, { cast: false }); for (const s of [-1, 1]) add(V, box(0.3, 8, 3), C('#4a505c'), s * 4, 4, -10, { cast: false });
  const vd = group(V, -3.6, 3.0, -8.4); vd.rotation.y = -1.9; add(vd, cyl(2.4, 2.4, 0.7, 40), toon({ map: P.tex(metal(4, '#b8bfc9')) }), 2.4, 0, 0, { rx: Math.PI / 2 });
  for (let i = 0; i < 6; i++) { const s = add(vd, box(0.2, 1.6, 0.2), C('#e5c158'), 2.4, 0, 0.45); s.rotation.z = i / 6 * Math.PI; } add(vd, cyl(0.35, 0.35, 0.3, 16), C('#e5c158'), 2.4, 0, 0.5, { rx: Math.PI / 2 });
  add(V, new THREE.TorusGeometry(2.45, 0.25, 10, 40), C('#7d8594'), 0, 3.0, -8.65);
  // inside: shelves stacked with tokens
  const tokFace = toon({ map: tokenFace('SLOT', '06:00'), emissive: '#4a3000', emissiveIntensity: 0.2 });
  const shelfTok = []; for (let row = 0; row < 4; row++) for (let i = 0; i < 9; i++) shelfTok.push([-2 + i * 0.5, 1.4 + row * 0.75, -9.9 + 0.0, 0]);
  add(V, box(5.2, 3.4, 1.4), C('#5c6470'), 0, 2.6, -10.2, { cast: false });
  inst(V, cyl(0.22, 0.22, 0.06, 24), goldM, shelfTok.map((p) => [p[0], p[1], p[2] + 0.4, 0, 1, 1, 1, Math.PI / 2]), { cast: false });
  inst(V, new THREE.CircleGeometry(0.21, 24), tokFace, shelfTok.map((p) => [p[0], p[1], p[2] + 0.432, 0]), { cast: false });
  for (let row = 0; row < 4; row++) add(V, box(5, 0.06, 0.8), C('#e5c158'), 0, 1.1 + row * 0.75, -9.6, { cast: false });
  add(V, box(2, 0.05, 0.6), glow('#fff1c0'), 0, 7.8, -10, { noink: true });
  // gold pile on the floor of the vault area
  const pile = []; const r = P.rng(9); for (let i = 0; i < 70; i++) { const a = r() * 6.28, rr = Math.sqrt(r()) * 1.6; pile.push([2.5 + Math.cos(a) * rr, 0.05 + (1.6 - rr) * 0.35 * r(), -6 + Math.sin(a) * rr, r() * 3, 1, 1, 1, r() * 3, r() * 3]); }
  inst(V, cyl(0.22, 0.22, 0.06, 20), goldM, pile);
  // lasers
  const lasers = group(V, 0, 0, -4.2); for (let i = 0; i < 5; i++) { const l = add(lasers, cyl(0.015, 0.015, 9, 6), glow('#ff2a3a'), 0, 0.5 + i * 0.45, 0, { rz: Math.PI / 2 + (i % 2 ? 0.25 : -0.25), cast: false, noink: true }); }
  for (const s of [-1, 1]) add(V, box(0.3, 3, 0.3), C('#2b2f3d'), s * 4.4, 1.5, -4.2);
  signBoard(V, [{ t: 'SLOT VAULT', c: '#ffe08a' }], 4.4, 0.9, 0, 7.2, -8.65, 0, { bg: '#2b2f3d', border: '#111', bw: 16, round: 14, emissive: 0.3 });

  // ---- REGULATOR (z=-14 zone, x=0) ----
  const R = group(g, 0, 0, -13);
  const desk = group(R, 2.5, 0, 0.5); add(desk, rbox(3.2, 0.12, 1.4, 0.04), toon({ map: P.tex(P.planks(12), 1, 1) }), 0, 0.95, 0); add(desk, rbox(3.0, 0.85, 1.2, 0.05), C('#5c4430'), 0, 0.45, -0.05);
  // USE IT OR LOSE IT neon sign
  const neon = signBoard(R, [{ t: 'USE IT', c: '#ffe08a' }, { t: 'OR LOSE IT', c: '#ff5a7a' }], 6.4, 3.0, -3.2, 5.0, -4.6, 0, { bg: '#1a1030', border: '#ff4fd8', bw: 30, round: 40, emissive: 0.9 });
  // 80% gauge
  const gauge = group(R, 3.4, 3.4, -4.5);
  const [gC, gX] = cv(512, 512); { const x = gX; x.fillStyle = '#fbf6e8'; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill(); x.lineWidth = 40; for (let k = 0; k < 10; k++) { x.strokeStyle = k < 8 ? '#c8323a' : '#2f9e44'; x.beginPath(); x.arc(256, 256, 190, Math.PI * (0.75 + 1.5 * k / 10), Math.PI * (0.75 + 1.5 * (k + 1) / 10) - 0.02); x.stroke(); }
    x.fillStyle = '#2b1f1c'; x.font = '56px "Lilita One"'; x.textAlign = 'center'; x.fillText('SLOTS USED', 256, 420); x.font = '44px "Lilita One"'; x.fillText('0%', 120, 380); x.fillText('100%', 395, 380); x.fillStyle = '#2f9e44'; x.fillText('80%', 400, 130); }
  add(gauge, cyl(2.1, 2.1, 0.3, 40), C('#2b2f3d'), 0, 0, 0, { rx: Math.PI / 2 }); add(gauge, new THREE.CircleGeometry(1.95, 40), toon({ map: P.tex(gC) }), 0, 0, 0.16, { cast: false });
  const needle = group(gauge, 0, 0, 0.22); add(needle, box(0.12, 1.6, 0.06), C('#2b1f1c'), 0, 0.75, 0); add(gauge, cyl(0.16, 0.16, 0.12, 14), C('#2b1f1c'), 0, 0, 0.24, { rx: Math.PI / 2 });
  // rulebook on a lectern
  const lect = group(R, -4.0, 0, 1.6, 0.43 + Math.PI); // reading side faces the camera add(lect, cyl(0.15, 0.3, 1.1, 12), C('#5c4430'), 0, 0.55, 0); add(lect, rbox(1.2, 0.08, 0.9, 0.03), C('#5c4430'), 0, 1.15, 0, { rx: -0.35 });
  const book = group(lect, 0, 1.28, 0); book.rotation.x = -0.35;
  const bookTex = signTex([{ t: 'THE RULE', c: '#ffe08a' }, { t: '80%', c: '#ffffff', k: 1 }], { w: 512, h: 400, bg: '#1f3a66', border: '#e5c158', bw: 22, round: 20 });
  add(book, rbox(1.0, 0.2, 0.78, 0.03), C('#1f3a66'), 0, 0, 0); void bookTex;
  // the open rulebook page, standing on the lectern and facing the camera side
  const page = signBoard(R, [{ t: 'THE RULE', c: '#ffe08a' }, { t: '80%', c: '#ffffff', k: 1 }], 1.15, 0.8, -3.9, 1.78, 1.75, 0.43, { bg: '#1f3a66', border: '#e5c158', bw: 22, round: 20, emissive: 0.25, frame: '#1f3a66' });
  const bookGlow = add(page, sph(0.62, 16, 10), new THREE.MeshBasicMaterial({ color: '#fff1a0', transparent: true, opacity: 0.25, depthWrite: false }), 0, 0, -0.1, { cast: false, noink: true });
  // giant ruler (THE RULE) — held/bent in shots
  const ruler = group(g); const rT = (() => { const [c, x] = cv(1024, 128); x.fillStyle = '#f2c14e'; x.fillRect(0, 0, 1024, 128); x.fillStyle = '#2b1f1c'; for (let i = 0; i < 1024; i += 16) x.fillRect(i, 0, 3, i % 80 === 0 ? 44 : 24); x.font = '70px "Lilita One"'; x.textAlign = 'center'; x.fillText('THE RULE', 512, 112); return c; })();
  add(ruler, box(3.2, 0.36, 0.06), [C('#c9a646'), C('#c9a646'), C('#c9a646'), C('#c9a646'), toon({ map: P.tex(rT) }), toon({ map: P.tex(rT) })], 0, 0, 0);
  // rival safe (GREENJET)
  const safe = group(g, 0, 0, 8); add(safe, rbox(2, 2.2, 1.8, 0.1), C('#1f6b4a'), 0, 1.1, 0); const sdoor = group(safe, -0.85, 1.1, 0.92); add(sdoor, rbox(1.7, 1.9, 0.12, 0.05), C('#2a8a5f'), 0.85, 0, 0); add(sdoor, cyl(0.3, 0.3, 0.1, 20), C('#ffd23f'), 0.85, 0.2, 0.08, { rx: Math.PI / 2 }); const dial = add(sdoor, box(0.06, 0.4, 0.04), C('#2b1f1c'), 0.85, 0.2, 0.14);
  signBoard(safe, [{ t: 'GREENJET', c: '#ffd23f' }], 1.8, 0.45, 0, 2.5, 0.2, 0, { bg: '#1f6b4a', border: '#0d3a24', bw: 12, round: 10 });
  const chains = []; for (let i = 0; i < 16; i++) chains.push([-1 + i * 0.13, 1.0 + Math.sin(i * 0.4) * 0.05, 1.02, 0, 1, 1, 1, Math.PI / 2, i % 2 ? Math.PI / 2 : 0]);
  const chainM = inst(safe, new THREE.TorusGeometry(0.07, 0.02, 6, 12), C('#9aa3ad'), chains, { cast: false });
  const lock = group(safe, 0.05, 1.0, 1.08); add(lock, rbox(0.4, 0.36, 0.15, 0.04), C('#c9a646'), 0, 0, 0); add(lock, new THREE.TorusGeometry(0.13, 0.04, 8, 16, Math.PI), C('#9aa3ad'), 0, 0.18, 0);
  // gift box (golden slot gift)
  const gift = group(g); add(gift, rbox(0.8, 0.7, 0.8, 0.04), C('#2f6fd6'), 0, 0.35, 0); add(gift, box(0.82, 0.72, 0.16), C('#ffd23f'), 0, 0.35, 0); add(gift, box(0.16, 0.72, 0.82), C('#ffd23f'), 0, 0.35, 0);
  for (const s of [-1, 1]) { const b = add(gift, new THREE.TorusGeometry(0.16, 0.05, 8, 16), C('#ffd23f'), s * 0.14, 0.8, 0); b.rotation.set(0, Math.PI / 2, s * 0.6); }
  const giftTok = makeToken(gift, 'SLOT', '07:05'); giftTok.position.set(0, 1.0, 0); giftTok.visible = false;
  // free tokens for hero moments (caught, handed over, flying)
  const free = [0, 1, 2, 3].map((i) => makeToken(g, 'SLOT', ['07:05', '09:40', '12:15', '18:30'][i]));
  // net (3D) for the regulator
  const net = group(g); add(net, cyl(0.03, 0.03, 1.6, 8), C('#8a5a33'), 0, -0.8, 0); add(net, new THREE.TorusGeometry(0.35, 0.03, 8, 24), C('#9aa3ad'), 0, 0.35, 0, { rx: Math.PI / 2 });
  add(net, new THREE.ConeGeometry(0.34, 0.6, 16, 3, true), new THREE.MeshToonMaterial({ color: '#e8e2d4', wireframe: true }), 0, 0.05, 0, { rx: Math.PI, cast: false });
  const update = (f, st) => {
    const t = f / 30;
    // price board counting
    { const v = st.price ?? 0; const x = pbX; x.fillStyle = '#0b1220'; x.fillRect(0, 0, 1024, 384); x.fillStyle = '#5affa0'; x.font = '70px "Lilita One"'; x.textAlign = 'center'; x.fillText('CURRENT BID', 512, 90); x.fillStyle = '#ffd23f'; x.font = '140px "Lilita One"'; x.fillText('$' + Math.floor(v).toLocaleString('en-US'), 512, 290); pbT.needsUpdate = true; }
    for (const [i, p] of pair.entries()) { p.rotation.y = t * 1.2 + i; p.position.y = 1.84 + Math.sin(t * 2 + i) * 0.05; p.visible = !(st.pairGone); }
    glass.visible = !st.glassUp;
    lasers.visible = st.lasers !== false; lasers.children.forEach((l, i) => { l.rotation.z = Math.PI / 2 + Math.sin(t * 1.5 + i) * 0.3; });
    needle.rotation.z = Math.PI * 0.75 - Math.PI * 1.5 * (st.gauge ?? 0.3);
    bookGlow.visible = !!st.bookGlow; if (st.bookGlow) bookGlow.material.opacity = 0.18 + 0.12 * Math.sin(t * 8);
    ruler.visible = !!st.ruler; if (st.ruler) { ruler.position.set(...st.ruler.p); ruler.rotation.set(...(st.ruler.r || [0, 0, 0])); const b = st.ruler.bend || 0; ruler.scale.set(1, 1, 1); ruler.children[0].rotation.z = b; }
    sdoor.rotation.y = -(st.safeOpen ?? 0) * 1.8; dial.rotation.z = (st.dial ?? 0) * 6;
    chainM.visible = !!st.chained; lock.visible = !!st.chained;
    gift.visible = !!st.gift; if (st.gift) { gift.position.set(...st.gift.p); gift.rotation.set(0, st.gift.ry ?? 0, 0); gift.scale.setScalar(st.gift.s ?? 1); giftTok.visible = !!st.gift.open; }
    free.forEach((tk, i) => { const s = st.tokens && st.tokens[i]; tk.visible = !!s; if (s) { tk.position.set(...s.p); tk.rotation.set(...(s.r || [0, t * 2, 0])); tk.scale.setScalar(s.s ?? 1); } });
    net.visible = !!st.net; if (st.net) { net.position.set(...st.net.p); net.rotation.set(...(st.net.r || [0, 0, 0])); }
  };
  return { group: g, update, A, V, R, safe };
}
