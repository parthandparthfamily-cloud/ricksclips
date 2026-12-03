// CABIN: 180-seat narrow-body interior. Aisle along +z (front bulkhead at z=0, rows going back), floor y=0.
import { THREE, P, toon, C, glow, texM, add, group, inst, box, tbox, rbox, cyl, sph, cv, hsl, signBoard, signTex, carpet, metal, tiles } from './lib3.js';

export const ROWZ = (r) => (r <= 3 ? 1.25 + (r - 1) * 1.25 : 5.0 + (r - 4) * 0.92); // seat (cushion centre) z per row
export const SEATX_E = [-1.66, -1.12, -0.58, 0.58, 1.12, 1.66];               // economy seat x (3+3)
export const SEATX_B = [-1.55, -0.85, 0.85, 1.55];                             // business seat x (2+2)
export const SEAT_Y = 0.46;                                                    // cushion top (card origin for sitting)

export function buildCabin(root) {
  const g = group(root); g.visible = false;
  const R = 2.6, CY = 1.05, LEN = 34, Z0 = -3.4;
  // --- shell (curved fuselage walls, inner side) ---
  const wallTex = (() => { const [c, x] = cv(512, 512); x.fillStyle = '#ece8df'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 512; i += 64) { x.fillStyle = 'rgba(120,110,95,0.18)'; x.fillRect(i, 0, 3, 512); } for (let i = 0; i < 300; i++) { x.fillStyle = 'rgba(0,0,0,0.03)'; x.fillRect(Math.random() * 512, Math.random() * 512, 3, 3); } return c; })();
  const shellM = toon({ map: P.tex(wallTex, 8, 2), side: THREE.BackSide });
  const shell = add(g, new THREE.CylinderGeometry(R, R, LEN, 48, 1, true), shellM, 0, CY, Z0 + LEN / 2, { cast: false, rx: Math.PI / 2 });
  // floor + carpet + aisle strip
  add(g, tbox(4.8, 0.1, LEN, 1), toon({ map: P.tex(carpet(3, '#34508f', '#2a3f73', '#e0a93a'), 3, 18) }), 0, -0.05, Z0 + LEN / 2, { cast: false });
  add(g, box(0.62, 0.012, LEN - 2), C('#283c6c'), 0, 0.006, Z0 + LEN / 2 + 1, { cast: false });
  inst(g, sph(0.025, 8, 6), glow('#ffb347'), Array.from({ length: 60 }, (_, i) => [0.33 * (i % 2 ? 1 : -1), 0.02, 0.5 + Math.floor(i / 2) * 1.0]), { cast: false, noink: true });
  // ceiling panel + light strips
  add(g, box(2.6, 0.08, LEN), C('#f4f1ea'), 0, 2.5, Z0 + LEN / 2, { cast: false });
  for (const s of [-1, 1]) add(g, box(0.14, 0.03, LEN - 2), glow('#fff6dc'), s * 1.18, 2.455, Z0 + LEN / 2 + 1, { cast: false, noink: true });
  // overhead bins (both sides): body + rounded doors per row
  const binM = C('#f7f5f0'), binLip = C('#c9c3b8'), binDoorM = C('#efebe3');
  for (const s of [-1, 1]) {
    add(g, box(0.95, 0.5, LEN - 4.2), binM, s * 1.72, 2.2, Z0 + LEN / 2 + 2.6, { cast: false });
    add(g, box(0.06, 0.06, LEN - 4.2), binLip, s * 1.22, 1.96, Z0 + LEN / 2 + 2.6, { cast: false });
    // service units under bins: reading lights + vents
  }
  const doors = []; for (let z = 0.9; z < 30.5; z += 1.84) for (const s of [-1, 1]) doors.push([s * 1.245, 2.22, z, 0, 1, 1, 1]);
  inst(g, rbox(0.04, 0.42, 1.78, 0.015, 1), binDoorM, doors, { cast: false });
  const latches = doors.map((d) => [d[0] * 1.004, 2.36, d[2], 0]); inst(g, box(0.05, 0.05, 0.22), C('#8a8f99'), latches, { cast: false });
  const psu = []; for (let r = 4; r <= 30; r++) for (const s of [-1, 1]) psu.push([s * 1.62, 1.935, ROWZ(r) + 0.25, 0]);
  inst(g, box(0.7, 0.03, 0.3), C('#dcd7cc'), psu, { cast: false });
  const lamps = []; for (const p of psu) for (const k of [-1, 0, 1]) lamps.push([p[0] + k * 0.2, 1.915, p[2] - 0.05, 0]);
  inst(g, cyl(0.03, 0.03, 0.02, 10), glow('#fff2c0'), lamps, { cast: false, noink: true });
  // seatbelt signs (blink handled in update)
  const beltSigns = []; const beltM = glow('#ffcc33');
  for (let r = 4; r <= 30; r += 3) for (const s of [-1, 1]) beltSigns.push(add(g, box(0.16, 0.05, 0.08), beltM, s * 1.45, 1.925, ROWZ(r) - 0.1, { cast: false }));
  // windows: frame + sky pane (animated texture)
  const skyCanvas = cv(512, 256);
  const skyTex = P.tex(skyCanvas[0], 1, 1); skyTex.wrapS = THREE.RepeatWrapping;
  const paneM = new THREE.MeshBasicMaterial({ map: skyTex, fog: false });
  const frameM = C('#d9d4ca'), shadeM = C('#b8b2a6');
  const wins = [], panes = [], shades = [];
  for (let r = 1; r <= 30; r++) for (const s of [-1, 1]) {
    const z = ROWZ(r) - 0.15, ang = s * 1.32; // position on the curved wall
    const x = s * 2.5, y = 1.32;
    wins.push([x, y, z, -s * Math.PI / 2 + 0, 1, 1, 1]); panes.push([x - s * 0.005, y, z, -s * Math.PI / 2, 1, 1, 1]);
    if ((r * 7 + (s > 0 ? 3 : 0)) % 5 === 0) shades.push([x - s * 0.01, y + 0.12, z, -s * Math.PI / 2, 1, 1, 1]);
  }
  inst(g, rbox(0.36, 0.5, 0.08, 0.12, 2), frameM, wins, { cast: false });
  const paneMesh = inst(g, new THREE.PlaneGeometry(0.26, 0.38), paneM, panes.map((p) => [p[0] + (p[0] > 0 ? -0.045 : 0.045), p[1], p[2], p[0] > 0 ? -Math.PI / 2 : Math.PI / 2]), { cast: false });
  paneMesh.userData.ndSkip = false;
  inst(g, box(0.27, 0.2, 0.02), shadeM, shades.map((p) => [p[0] + (p[0] > 0 ? -0.06 : 0.06), p[1], p[2], p[3]]), { cast: false });
  // side wall lower panels (dado) + sidewall at seat height
  for (const s of [-1, 1]) add(g, box(0.1, 0.9, LEN - 4), C('#d7d1c6'), s * 2.45, 0.45, Z0 + LEN / 2 + 2, { cast: false });

  // --- seats ---
  const eco = { cush: [], back: [], head: [], arm: [], leg: [], tray: [], pocket: [], belt: [] };
  const bus = { cush: [], back: [], head: [], arm: [] };
  const tilt = -0.17;
  for (let r = 1; r <= 30; r++) {
    const z = ROWZ(r);
    if (r <= 3) {
      for (const x of SEATX_B) { bus.cush.push([x, 0.38, z, 0]); bus.back.push([x, 0.88, z + 0.36, 0, 1, 1, 1, tilt]); bus.head.push([x, 1.32, z + 0.29, 0, 1, 1, 1, tilt]); }
      for (const x of [-1.95, -1.2, -0.5, 0.5, 1.2, 1.95]) bus.arm.push([x, 0.62, z + 0.05, 0]);
    } else {
      for (const x of SEATX_E) { eco.cush.push([x, 0.38, z, 0]); eco.back.push([x, 0.84, z + 0.28, 0, 1, 1, 1, tilt]); eco.head.push([x, 1.1, z + 0.22, 0, 1, 1, 1, tilt]);
        eco.tray.push([x, 0.86, z + 0.35, 0, 1, 1, 1, tilt]); eco.pocket.push([x, 0.55, z + 0.33, 0]); }
      for (const x of [-1.94, -1.39, -0.85, -0.31, 0.31, 0.85, 1.39, 1.94]) eco.arm.push([x, 0.6, z + 0.02, 0]);
      for (const x of [-1.4, -0.6, 0.6, 1.4]) eco.leg.push([x, 0.16, z, 0]);
    }
  }
  const ecoM = toon({ color: '#2b8fa0' }), ecoM2 = toon({ color: '#237a8a' }), headM = toon({ color: '#ffffff' }), armM = C('#5c6470');
  inst(g, rbox(0.5, 0.14, 0.5, 0.06), ecoM, eco.cush);
  inst(g, rbox(0.5, 0.72, 0.12, 0.06), ecoM2, eco.back);
  const headTex = (() => { const [c, x] = cv(256, 128); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#e8573a'; x.beginPath(); x.arc(128, 64, 30, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(112, 74); x.lineTo(150, 52); x.lineTo(124, 66); x.lineTo(118, 80); x.fill(); x.fillStyle = '#2b8fa0'; x.fillRect(0, 110, 256, 18); return c; })();
  inst(g, box(0.4, 0.2, 0.025), toon({ map: P.tex(headTex) }), eco.head.map((h) => [h[0], h[1], h[2] - 0.075, 0, 1, 1, 1, tilt]));
  inst(g, rbox(0.34, 0.36, 0.02, 0.04, 1), C('#1d6672'), eco.tray);
  inst(g, box(0.36, 0.2, 0.03), C('#1a5662'), eco.pocket);
  inst(g, rbox(0.06, 0.07, 0.5, 0.025, 1), armM, eco.arm);
  inst(g, box(0.06, 0.32, 0.06), C('#7d848f'), eco.leg, { cast: false });
  const busM = toon({ color: '#9a2f45' }), busM2 = toon({ color: '#82263a' });
  inst(g, rbox(0.62, 0.18, 0.62, 0.08), busM, bus.cush);
  inst(g, rbox(0.62, 0.95, 0.16, 0.08), busM2, bus.back);
  inst(g, rbox(0.46, 0.22, 0.06, 0.04, 1), headM, bus.head.map((h) => [h[0], h[1], h[2] - 0.08, 0, 1, 1, 1, tilt]));
  inst(g, rbox(0.14, 0.16, 0.62, 0.05, 1), C('#d8c9a8'), bus.arm);
  // row numbers on bin edges
  const rowTex = (() => { const [c, x] = cv(1024, 64); x.fillStyle = '#f7f5f0'; x.fillRect(0, 0, 1024, 64); return c; })();
  // seatbelts (shown fastened on empty seats in one shot; toggled)
  const beltGrp = group(g); beltGrp.visible = false;
  const beltList = []; for (let r = 4; r <= 30; r++) for (const x of SEATX_E) beltList.push([x, 0.47, ROWZ(r) - 0.02, 0]);
  inst(beltGrp, box(0.44, 0.03, 0.06), C('#3a3f4a'), beltList, { cast: false });
  inst(beltGrp, box(0.09, 0.045, 0.08), C('#c9ced6'), beltList, { cast: false });

  // --- front: bulkhead with screen + galley + cockpit door ---
  const bh = group(g, 0, 0, 0.15);
  for (const s of [-1, 1]) add(bh, tbox(1.4, 2.5, 0.1, 1), C('#e7e2d8'), s * 1.55, 1.25, 0, { cast: false });
  add(bh, box(4.6, 0.3, 0.1), C('#e7e2d8'), 0, 2.36, 0, { cast: false });
  const screen = signBoard(bh, [{ t: 'WINTERWINGS', c: '#ffcf5a' }, { t: 'WELCOME ABOARD!', c: '#ffffff' }], 0.9, 0.5, -1.45, 1.75, 0.07, 0, { bg: '#1d3b6e', border: '#111', bw: 14, emissive: 0.7, round: 20 });
  signBoard(bh, [{ t: 'BUSINESS', c: '#f5e1b0' }], 0.7, 0.2, 1.45, 2.0, 0.07, 0, { bg: '#82263a', border: '#2b1f1c', bw: 10, round: 12 });
  // curtain (business/economy) — gathered at the sides
  const curtM = toon({ color: '#3b5aa6' });
  for (const s of [-1, 1]) { const cg = group(g, s * 0.5, 0, 4.35); for (let i = 0; i < 5; i++) add(cg, cyl(0.06, 0.08, 1.9, 8), curtM, s * i * 0.07, 1.4, 0, { cast: false }); add(cg, box(0.5, 0.05, 0.05), C('#c9a646'), 0, 2.38, 0, { cast: false }); }
  // galley
  const gal = group(g, 0, 0, -1.7);
  for (const s of [-1, 1]) {
    add(gal, tbox(1.3, 1.05, 0.7, 0.6), toon({ map: P.tex(metal(5)) }), s * 1.5, 0.52, -1.1);
    for (let k = 0; k < 3; k++) add(gal, rbox(0.38, 0.32, 0.05, 0.03, 1), C('#b6bdc7'), s * 1.5 + (k - 1) * 0.42, 1.35, -0.75);
    for (let k = 0; k < 3; k++) add(gal, cyl(0.03, 0.03, 0.04, 10), glow(k === 1 ? '#5aff7a' : '#ff5a4a'), s * 1.5 + (k - 1) * 0.42, 1.55, -0.72, { rx: Math.PI / 2, noink: true });
    add(gal, box(1.3, 0.05, 0.7), C('#9aa3ad'), s * 1.5, 1.06, -1.1);
    // coffee pots + cups
    for (let k = 0; k < 2; k++) { add(gal, cyl(0.08, 0.1, 0.22, 12), C('#2d2d33'), s * 1.5 + (k - 0.5) * 0.4, 1.2, -1.05); add(gal, cyl(0.05, 0.05, 0.02, 10), C('#c58b47'), s * 1.5 + (k - 0.5) * 0.4, 1.32, -1.05); }
  }
  // trolley (movable)
  const trolley = group(g, 0.0, 0, -0.9);
  add(trolley, rbox(0.38, 0.95, 0.75, 0.04), toon({ map: P.tex(metal(11, '#c7ccd4')) }), 0, 0.53, 0);
  add(trolley, box(0.36, 0.05, 0.72), C('#2f3440'), 0, 1.02, 0);
  for (let k = 0; k < 4; k++) add(trolley, cyl(0.035, 0.035, 0.18, 8), C(['#e74c3c', '#2ecc71', '#f1c40f', '#3498db'][k]), -0.1 + (k % 2) * 0.2, 1.13, -0.2 + Math.floor(k / 2) * 0.35);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(trolley, cyl(0.04, 0.04, 0.03, 10), C('#222'), sx * 0.15, 0.04, sz * 0.3, { rz: Math.PI / 2 });
  // cockpit door
  add(gal, rbox(0.95, 2.05, 0.08, 0.04), C('#cfc9bd'), 0, 1.03, -1.55);
  add(gal, box(0.25, 0.25, 0.02), C('#2a2f3a'), 0, 1.55, -1.5);
  add(gal, cyl(0.03, 0.03, 0.14, 8), C('#9aa3ad'), 0.32, 1.05, -1.49, { rz: Math.PI / 2 });
  // galley back wall
  add(gal, box(4.6, 2.6, 0.1), C('#e2ddd2'), 0, 1.3, -1.62, { cast: false });
  // front doors (open L door glows with jet-bridge light)
  for (const s of [-1, 1]) { add(gal, rbox(0.06, 1.9, 0.9, 0.03), s < 0 ? glow('#fff4d8') : C('#d6d0c4'), s * 2.27, 1.0, 0.15, { noink: s < 0 }); signBoard(gal, [{ t: 'EXIT', c: '#ffffff' }], 0.34, 0.14, s * 2.0, 2.15, 0.15, s * -Math.PI / 2, { bg: '#d63a2f', border: '#4a1410', bw: 8, emissive: 0.6, round: 10 }); }
  // overwing exit signs + rear exit
  for (const s of [-1, 1]) signBoard(g, [{ t: 'EXIT', c: '#ffffff' }], 0.34, 0.14, s * 1.25, 1.88, ROWZ(13) - 0.4, s * -Math.PI / 2 + s * Math.PI / 2 + Math.PI, { bg: '#2fae5a', border: '#0e3a1c', bw: 8, emissive: 0.6, round: 10 });
  // rear wall + lavatories
  add(g, box(4.8, 2.6, 0.12), C('#e2ddd2'), 0, 1.3, 30.4, { cast: false });
  for (const s of [-1, 1]) { add(g, rbox(0.9, 2.0, 0.1, 0.04), C('#d6d0c4'), s * 1.3, 1.0, 30.3); add(g, box(0.18, 0.12, 0.02), glow('#7cff8a'), s * 1.3, 1.6, 30.24, { noink: true }); }
  // things that appear in particular shots
  const props = {};
  // tumbleweed (3D ball of sticks)
  { const tw = group(g); const m = C('#b08850'); for (let i = 0; i < 26; i++) { const a = i * 2.39996, y = 1 - (i + 0.5) / 13, r = Math.sqrt(1 - y * y); const s = add(tw, new THREE.TorusGeometry(0.22, 0.012, 4, 14, 4.2), m, 0, 0, 0, { cast: true }); s.rotation.set(a, y * 2, r * 3); } tw.visible = false; props.tumble = tw; }
  // tropical drink
  { const d = group(g); add(d, cyl(0.06, 0.04, 0.16, 12), toon({ color: '#ff8a3d', transparent: true, opacity: 0.9 }), 0, 0.08, 0); add(d, cyl(0.065, 0.065, 0.01, 12), C('#ffd23f'), 0, 0.165, 0); const u = add(d, new THREE.ConeGeometry(0.12, 0.05, 10), C('#ff4fa0'), 0.04, 0.3, 0); u.rotation.z = 0.4; add(d, cyl(0.004, 0.004, 0.22, 4), C('#5a3a22'), 0.02, 0.2, 0, { rz: 0.4 }); add(d, sph(0.025, 8, 6), C('#e8253a'), -0.03, 0.18, 0.02); d.visible = false; props.drink = d; }
  // gold star sticker
  { const st = group(g); const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? 0.045 : 0.1; i ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } add(st, new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false }), C('#ffcf2f'), 0, 0, 0); st.visible = false; props.star = st; }
  // PA handset
  // receipt strip (long paper) for "for no one"
  props.trolley = trolley; props.belts = beltGrp; props.screen = screen;

  const update = (f, st) => {
    // windows: clouds passing (in flight) or snowy apron (on ground)
    const [c, x] = skyCanvas; const t = f / 30;
    if (st.cabinView !== x._mode || st.cabinView === 'air') {
      x._mode = st.cabinView;
      if (st.cabinView === 'ground') { const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5d7fc4'); gr.addColorStop(0.55, '#a9c0e8'); gr.addColorStop(0.56, '#e9f0fa'); gr.addColorStop(1, '#cfd9ea'); x.fillStyle = gr; x.fillRect(0, 0, 512, 256); for (let i = 0; i < 6; i++) { x.fillStyle = '#ffd98a'; x.fillRect(40 + i * 80, 120, 30, 14); } }
      else { const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#3f86e0'); gr.addColorStop(1, '#bfe0ff'); x.fillStyle = gr; x.fillRect(0, 0, 512, 256); x.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) { const cx = ((i * 97 - t * 160) % 640 + 640) % 640 - 64, cy = 60 + (i * 53) % 150; for (const [dx, dy, r] of [[0, 0, 30], [26, -8, 24], [-24, 4, 22], [12, 12, 20]]) { x.beginPath(); x.arc(cx + dx, cy + dy, r, 0, 7); x.fill(); } } }
      skyTex.needsUpdate = true;
    }
    beltM.color.set(Math.floor(f / 18) % 2 ? '#ffcc33' : '#a07a1a');
    for (const k of ['tumble', 'drink', 'star']) { const p = props[k], s = st[k]; p.visible = !!s; if (s) { p.position.set(...s.p); p.rotation.set(...(s.r || [0, 0, 0])); p.scale.setScalar(s.s || 1); } }
    beltGrp.visible = !!st.belts;
    if (st.trolley) props.trolley.position.set(...st.trolley);
  };
  return { group: g, update, props };
}
