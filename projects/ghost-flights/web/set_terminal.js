// TERMINAL: check-in hall with the departures board (z=-11.8), the two-button pedestal (0,0,2),
// press-conference corner (x=+14) with the counter screen, bad-season chart corner (x=-14).
import { THREE, P, toon, C, glow, add, group, inst, box, tbox, rbox, cyl, sph, cv, signBoard, signTex, tiles, carpet, metal } from './lib3.js';
import { makePlane } from './set_common.js';

export function buildTerminal(root) {
  const g = group(root); g.visible = false;
  const W = 46, D = 30;
  add(g, tbox(W, 0.1, D, 1), toon({ map: P.tex(tiles(7, [40, 18, 86], 64), 14, 9) }), 0, -0.05, 0, { cast: false });
  add(g, box(W, 0.3, D), C('#f4f1ea'), 0, 8, 0, { cast: false });
  const lamps = []; for (let x = -20; x <= 20; x += 5) for (let z = -10; z <= 10; z += 5) lamps.push([x, 7.84, z]); inst(g, cyl(0.5, 0.5, 0.05, 16), glow('#fff6dc'), lamps, { cast: false, noink: true });
  for (const s of [-1, 1]) add(g, box(0.3, 8, D), toon({ color: '#e8e1d2' }), s * W / 2, 4, 0, { cast: false });
  // glass back wall onto the snowy apron (painted) — upper part solid
  const outC = (() => { const [c, x] = cv(2048, 512); const gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#5f86c8'); gr.addColorStop(0.55, '#c6d8f2'); gr.addColorStop(0.56, '#f3f7fc'); gr.addColorStop(1, '#dfe7f2'); x.fillStyle = gr; x.fillRect(0, 0, 2048, 512);
    const r = P.rng(5); for (let i = 0; i < 300; i++) { x.fillStyle = 'rgba(255,255,255,0.8)'; x.fillRect(r() * 2048, r() * 512, 3, 3); } return c; })();
  add(g, new THREE.PlaneGeometry(W, 6), new THREE.MeshBasicMaterial({ map: P.tex(outC), fog: false }), 0, 3, -D / 2 - 6, { cast: false });
  // real parked plane outside the glass
  const pl = makePlane('ours'); pl.position.set(-6, -0.4, -D / 2 - 26); pl.rotation.y = Math.PI / 2 + 0.3; g.add(pl);
  const mull = []; for (let x = -W / 2; x <= W / 2; x += 2.3) mull.push([x, 3.3, -D / 2]); inst(g, box(0.18, 6.6, 0.18), C('#3d4452'), mull);
  add(g, box(W, 0.2, 0.3), C('#3d4452'), 0, 0.1, -D / 2); add(g, box(W, 1.6, 0.3), C('#e8e1d2'), 0, 7.2, -D / 2, { cast: false });
  add(g, new THREE.PlaneGeometry(W, 600), toon({ color: '#eef4fb' }), 0, -0.3, -D / 2 - 300, { rx: -Math.PI / 2, cast: false });
  // departures board
  const [bC, bX] = cv(1536, 768); const bT = P.tex(bC); bT.wrapS = bT.wrapT = THREE.ClampToEdgeWrapping;
  const board = group(g, 0, 5.1, -D / 2 + 0.6); add(board, box(9.4, 4.4, 0.4), C('#1d1f26'), 0, 0, 0); add(board, new THREE.PlaneGeometry(9, 4.0), new THREE.MeshBasicMaterial({ map: bT, fog: false }), 0, 0, 0.21, { cast: false });
  for (const s of [-1, 1]) add(board, cyl(0.04, 0.04, 2.2, 6), C('#5c6470'), s * 4, 3.1, 0);
  const ROWS = [['WW 401', 'BRUSSELS'], ['WW 233', 'VIENNA'], ['WW 118', 'MILAN'], ['WW 512', 'MUNICH'], ['WW 077', 'PARIS'], ['WW 309', 'ROME']];
  const drawBoard = (mode, f) => { const x = bX; x.fillStyle = '#121620'; x.fillRect(0, 0, 1536, 768); x.fillStyle = '#ffd23f'; x.font = '84px "Lilita One"'; x.textAlign = 'left'; x.fillText('DEPARTURES', 40, 92);
    ROWS.forEach(([fl, to], i) => { const y = 200 + i * 98; x.fillStyle = i % 2 ? '#1b2130' : '#161b27'; x.fillRect(20, y - 70, 1496, 92); x.fillStyle = '#f4f4f0'; x.font = '62px "Lilita One"'; x.fillText(fl, 50, y); x.fillText(to, 360, y);
      let s = mode === 'cancel' ? 'CANCELLED' : mode === 'ontime' ? 'ON TIME' : mode === 'flip' ? (((f / 3 + i) | 0) % 2 ? 'CANCELLED' : 'ON TIME') : ['ON TIME', 'BOARDING', 'ON TIME', 'DELAYED', 'ON TIME', 'BOARDING'][i];
      const k = Math.min(1, Math.max(0, ((mode === 'cancel' || mode === 'ontime') ? (f - i * 3) / 6 : 1)));
      if (k < 1) s = '#'.repeat(1 + ((((f + i) % 7) + 7) % 7));
      x.fillStyle = s === 'CANCELLED' ? '#ff4a3d' : s === 'ON TIME' ? '#5affa0' : '#ffd23f'; x.fillText(s, 1020, y); });
    bT.needsUpdate = true; };
  // check-in desks + signs
  for (let i = 0; i < 5; i++) { const x = -12 + i * 6; const dk = group(g, x, 0, -9); add(dk, rbox(3.6, 1.05, 0.9, 0.06), C('#1b7f86'), 0, 0.53, 0); add(dk, box(3.7, 0.06, 1.0), C('#f4efe2'), 0, 1.08, 0); add(dk, box(0.9, 0.6, 0.05), C('#2b2f3d'), 0.6, 1.4, -0.2);
    signBoard(dk, [{ t: 'WINTERWINGS', c: '#ffffff' }], 2.6, 0.5, 0, 2.8, -0.5, 0, { bg: '#1b7f86', border: '#0d3e42', bw: 12, round: 10, emissive: 0.3 }); add(dk, box(1.4, 0.15, 0.7), C('#2b2f3d'), -1.0, 0.4, 0.9); }
  // queue barriers (empty)
  const qp = []; for (let i = 0; i < 9; i++) for (const z of [-5.5, -3.5]) qp.push([-10 + i * 2.6, 0.5, z]); inst(g, cyl(0.05, 0.05, 1.0, 8), C('#c9ced6'), qp); inst(g, cyl(0.18, 0.2, 0.04, 14), C('#5c6470'), qp.map((p) => [p[0], 0.02, p[2]]));
  for (const z of [-5.5, -3.5]) add(g, box(21, 0.06, 0.02), C('#2f6fd6'), 0.4, 0.9, z, { cast: false });
  // two-button pedestal
  const btn = group(g, 0, 0, 2);
  add(btn, rbox(3.4, 1.0, 1.4, 0.1), C('#2b2f3d'), 0, 0.5, 0); add(btn, box(3.5, 0.08, 1.5), C('#e5c158'), 0, 1.02, 0);
  const bR = group(btn, -0.85, 1.06, 0), bG = group(btn, 0.85, 1.06, 0);
  for (const [b, col, lab] of [[bR, '#e0302b', 'CANCEL'], [bG, '#2fbf5a', 'FLY EMPTY']]) { add(b, cyl(0.5, 0.55, 0.12, 28), C('#d9dde4'), 0, 0.06, 0); const cap = add(b, sph(0.42, 24, 12, 0), C(col), 0, 0.12, 0, { s: [1, 0.45, 1] }); b.userData.cap = cap;
    signBoard(btn, [{ t: lab, c: '#ffffff' }], 1.4, 0.36, b.position.x, 0.6, 0.72, 0, { bg: col, border: '#1d1f26', bw: 10, round: 10, d: 0.03 }); }
  // press corner (x=+14)
  const PR = group(g, 14, 0, -3);
  add(PR, rbox(6, 0.3, 3, 0.05), C('#1f3a66'), 0, 0.15, -2.4);
  const podium = group(PR, 0, 0.3, -2.0); add(podium, rbox(1.2, 1.05, 0.7, 0.06), C('#2b2f3d'), 0, 0.53, 0); add(podium, box(1.0, 0.3, 0.02), C('#e5c158'), 0, 0.7, 0.36);
  const micCols = ['#c8323a', '#2f6fd6', '#2f9e44', '#f2b733', '#8a4fb0']; micCols.forEach((c, i) => { const m = group(podium, -0.4 + i * 0.2, 1.06, 0.25); add(m, cyl(0.012, 0.012, 0.2, 6), C('#2b2f3d'), 0, 0.1, 0, { rx: 0.5 }); add(m, sph(0.06, 10, 8), C('#2b2f3d'), 0, 0.2, 0.1); add(m, box(0.09, 0.07, 0.09), C(c), 0, 0.13, 0.06); });
  const [sC, sX] = cv(1536, 768); const sT = P.tex(sC); sT.wrapS = sT.wrapT = THREE.ClampToEdgeWrapping;
  const scr = group(PR, 0, 3.3, -3.8); add(scr, box(4.9, 2.6, 0.3), C('#1d1f26'), 0, 0, 0); add(scr, new THREE.PlaneGeometry(4.6, 2.3), new THREE.MeshBasicMaterial({ map: sT, fog: false }), 0, 0, 0.16, { cast: false });
  const banner = signBoard(PR, [{ t: 'WINTER 2021', c: '#ffffff' }], 5, 1.0, 0, 5.4, -3.7, 0, { bg: '#2f6fd6', border: '#14306a', bw: 20, round: 20, emissive: 0.3 });
  // bad-season chart corner (x=-14)
  const [cC, cX] = cv(1024, 768); const cT = P.tex(cC); cT.wrapS = cT.wrapT = THREE.ClampToEdgeWrapping;
  const ch = group(g, -14, 3.4, -7, 0.35); add(ch, box(6.4, 4.8, 0.3), C('#1d1f26'), 0, 0, 0); add(ch, new THREE.PlaneGeometry(6, 4.5), new THREE.MeshBasicMaterial({ map: cT, fog: false }), 0, 0, 0.16, { cast: false });
  // luggage trolleys (empty) + benches
  for (const [x, z] of [[-6, 6], [8, 7], [-16, 3]]) { const b = group(g, x, 0, z, 0.3); add(b, box(3, 0.1, 0.6), C('#2f6fd6'), 0, 0.45, 0); add(b, box(3, 0.6, 0.08), C('#2f6fd6'), 0, 0.8, -0.28); for (const s of [-1, 1]) add(b, box(0.08, 0.45, 0.5), C('#5c6470'), s * 1.4, 0.22, 0); }
  // placards for the strike (3D) — positioned by st
  const placards = [0, 1].map((i) => { const p = group(g); add(p, cyl(0.03, 0.03, 1.4, 6), C('#8a5a33'), 0, -0.5, 0); signBoard(p, [{ t: i ? 'NO FLY!' : 'STRIKE!', c: '#c8323a' }], 0.9, 0.55, 0, 0.35, 0.02, 0, { bg: '#fbf6e8', border: '#2b1f1c', bw: 12, round: 6, d: 0.03 }); return p; });
  let boardKey = '';
  const update = (f, st) => {
    const t = f / 30;
    const bm = st.board ?? 'normal'; const k = bm + '|' + ((bm === 'normal') ? 0 : Math.min(40, f - (st.boardF ?? 0)));
    if (k !== boardKey || bm === 'flip') { boardKey = k; drawBoard(bm, bm === 'normal' ? 99 : f - (st.boardF ?? 0)); }
    for (const [b, key] of [[bR, 'cancel'], [bG, 'fly']]) { const p = st.press === key ? Math.max(0, 1 - Math.abs((f - (st.pressF ?? 0)) / 4)) : 0; b.userData.cap.scale.set(1, 0.45 * (1 - 0.6 * p), 1); b.userData.cap.material.emissive?.set(p > 0 ? '#555' : '#000'); }
    { const x = sX; x.fillStyle = st.scrBg ?? '#0d1a33'; x.fillRect(0, 0, 1536, 768); const n = st.counter ?? 0; x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.font = '300px "Lilita One"'; x.fillText((st.counterPlus ? '+' : '') + Math.floor(n).toLocaleString('en-US'), 768, 420); x.fillStyle = '#ffd23f'; x.font = '110px "Lilita One"'; x.fillText(st.counterLabel ?? 'EMPTY FLIGHTS', 768, 610); sT.needsUpdate = true; }
    { const x = cX; x.fillStyle = '#fbf6e8'; x.fillRect(0, 0, 1024, 768); x.fillStyle = '#2b1f1c'; x.font = '80px "Lilita One"'; x.textAlign = 'center'; x.fillText('PASSENGERS', 512, 100); x.strokeStyle = '#d5cfc0'; x.lineWidth = 3; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(80, 180 + i * 100); x.lineTo(960, 180 + i * 100); x.stroke(); }
      const p = st.chart ?? 1; x.strokeStyle = '#e0302b'; x.lineWidth = 22; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); const pts = [[100, 220], [260, 260], [400, 230], [520, 380], [640, 420], [760, 560], [900, 690]]; const n = Math.max(2, Math.ceil(p * pts.length)); pts.slice(0, n).forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke();
      const [ea, eb] = pts[n - 1]; x.fillStyle = '#e0302b'; x.beginPath(); x.moveTo(ea + 30, eb + 30); x.lineTo(ea - 40, eb + 10); x.lineTo(ea + 10, eb - 40); x.fill(); cT.needsUpdate = true; }
    btn.visible = !!st.buttons;
    placards.forEach((p, i) => { const s = st.placards && st.placards[i]; p.visible = !!s; if (s) { p.position.set(...s.p); p.rotation.set(0, s.ry ?? 0, s.rz ?? 0); } });
    pl.userData.anim(f, { snow: 1, fan: 0.01 });
  };
  return { group: g, update, PR, btn };
}
