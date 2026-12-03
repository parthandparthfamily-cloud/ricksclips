// OPS ROOM: the airline's winter control room. Giant Europe map table (centre at origin, top y=0.95), ghost-sheet toy planes,
// wall screens, the flight plan desk with the APPROVED stamp, winter calendar, snowy windows.
import { THREE, P, toon, C, glow, add, group, inst, box, tbox, rbox, cyl, sph, cv, signBoard, signTex, carpet, metal, wallpaper } from './lib3.js';
import { toyPlane } from './set_common.js';

export const CITY = { FRA: [0.6, 0.35], BRU: [-1.3, 0.75], LHR: [-2.6, 1.25], PAR: [-1.9, -0.1], MUC: [1.4, -0.6], ROM: [1.3, -2.1], MAD: [-3.3, -2.2], VIE: [2.6, -0.45], BER: [1.9, 1.3], AMS: [-0.9, 1.45], CPH: [1.3, 2.4], WAW: [3.6, 1.2], OSL: [0.7, 3.2], LIS: [-4.2, -2.4], ATH: [3.9, -2.9] };
export const TABLE_Y = 0.95;

export function buildOps(root) {
  const g = group(root); g.visible = false;
  const RW = 22, RD = 18;
  add(g, tbox(RW, 0.1, RD, 1), toon({ map: P.tex(carpet(8, '#2a3a5e', '#22304f', '#3fb0c0'), 8, 6) }), 0, -0.05, 0, { cast: false });
  const wallM = toon({ map: P.tex(wallpaper(3, '#dfe6ee', '#cfd8e3'), 6, 1) });
  add(g, box(RW, 5, 0.2), wallM, 0, 2.5, -RD / 2, { cast: false }); add(g, box(0.2, 5, RD), wallM, -RW / 2, 2.5, 0, { cast: false }); add(g, box(0.2, 5, RD), wallM, RW / 2, 2.5, 0, { cast: false });
  add(g, box(RW, 0.2, RD), C('#eef1f5'), 0, 5.05, 0, { cast: false });
  const lamps = []; for (let x = -8; x <= 8; x += 4) for (let z = -6; z <= 6; z += 4) lamps.push([x, 4.93, z]); inst(g, box(1.6, 0.05, 0.5), glow('#fff6e0'), lamps, { cast: false, noink: true });
  // map texture (stylised Europe)
  const mapC = (() => { const [c, x] = cv(2048, 1280); x.fillStyle = '#2f6fa8'; x.fillRect(0, 0, 2048, 1280);
    for (let i = 0; i < 2048; i += 64) { x.fillStyle = 'rgba(255,255,255,0.06)'; x.fillRect(i, 0, 2, 1280); } for (let i = 0; i < 1280; i += 64) { x.fillStyle = 'rgba(255,255,255,0.06)'; x.fillRect(0, i, 2048, 2); }
    const land = (pts, col = '#e8e2cc') => { x.fillStyle = col; x.strokeStyle = '#7a6a4a'; x.lineWidth = 6; x.beginPath(); pts.forEach(([a, b], k) => (k ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); x.stroke(); };
    land([[380, 1180], [300, 900], [420, 760], [560, 700], [700, 560], [760, 420], [900, 380], [980, 260], [1160, 200], [1300, 260], [1420, 180], [1600, 240], [1780, 360], [1900, 600], [1820, 820], [1700, 900], [1600, 1120], [1520, 1200], [1400, 1080], [1260, 1000], [1180, 1120], [1100, 1240], [1000, 1060], [900, 940], [760, 980], [660, 1120], [540, 1220]]);
    land([[560, 560], [520, 420], [600, 300], [680, 320], [660, 480], [620, 600]], '#e6dfc6'); // UK
    land([[980, 180], [1060, 40], [1200, 20], [1240, 120], [1160, 180]], '#e9e4cf'); // scandinavia bit
    x.fillStyle = 'rgba(255,255,255,0.75)'; const r = P.rng(4); for (let i = 0; i < 160; i++) { x.beginPath(); x.arc(400 + r() * 1400, 200 + r() * 700, 6 + r() * 16, 0, 7); x.fill(); } // snow patches
    x.fillStyle = 'rgba(122,106,74,0.35)'; x.font = '120px "Lilita One"'; x.textAlign = 'center'; x.fillText('EUROPE', 1300, 760);
    x.font = '44px "Lilita One"'; for (const [k, [mx, mz]] of Object.entries(CITY)) { const px = 1024 + mx * 200, py = 640 - mz * 200; x.fillStyle = '#c8323a'; x.beginPath(); x.arc(px, py, 14, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 5; x.stroke(); x.fillStyle = '#2b1f1c'; x.fillText(k, px, py - 26); }
    return c; })();
  const T = group(g, 0, 0, 0);
  add(T, box(10.6, 0.25, 6.8), C('#2b2f3d'), 0, TABLE_Y - 0.13, 0);
  add(T, new THREE.PlaneGeometry(10.24, 6.4), toon({ map: P.tex(mapC) }), 0, TABLE_Y + 0.002, 0, { rx: -Math.PI / 2, cast: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(T, box(0.3, TABLE_Y - 0.2, 0.3), C('#3a3f4a'), sx * 4.8, (TABLE_Y - 0.2) / 2, sz * 3.0);
  add(T, box(10.8, 0.06, 7.0), C('#c9a646'), 0, TABLE_Y - 0.26, 0);
  // ghost planes: toy plane + sheet with eyes, instanced
  const NG = 240;
  const sheetG = (() => { const pr = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pr.push(new THREE.Vector2(0.001 + Math.sin(t * Math.PI * 0.5) * 0.16 + t * t * 0.05, 0.36 - t * 0.36)); } const geo = new THREE.LatheGeometry(pr, 20); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) < 0.03) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, p.getY(i) + Math.sin(a * 6) * 0.025); } } geo.computeVertexNormals(); return geo; })();
  const ghostM = toon({ color: '#f6f8ff' });
  const ghosts = new THREE.InstancedMesh(sheetG, ghostM, NG); ghosts.castShadow = true; ghosts.frustumCulled = false; g.add(ghosts);
  const eyes = new THREE.InstancedMesh(sph(0.03, 8, 6), C('#1b1b22'), NG * 2); eyes.frustumCulled = false; g.add(eyes);
  const wingsG = new THREE.InstancedMesh(box(0.5, 0.02, 0.1), C('#f6f8ff'), NG); wingsG.frustumCulled = false; g.add(wingsG);
  const routes = []; { const ks = Object.keys(CITY); const r = P.rng(31); for (let i = 0; i < NG; i++) { const a = CITY[ks[Math.floor(r() * ks.length)]], b = CITY[ks[Math.floor(r() * ks.length)]]; routes.push([a, b === a ? CITY.FRA : b, r(), 0.04 + r() * 0.06]); } }
  const d = new THREE.Object3D(), e = new THREE.Object3D();
  // hero toy plane (ours) for FRA->BRU
  const hero = toyPlane(g, '#ffffff', '#1b7f86', 1.1);
  // route string
  const routeLine = add(g, box(1, 0.012, 0.03), glow('#ff4fd8'), 0, TABLE_Y + 0.01, 0, { cast: false, noink: true });
  // big wall screens
  const scr = (x, y, z, ry, w, h) => { const [c, cx] = cv(1024, Math.round(1024 * h / w)); const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; const s = group(g, x, y, z, ry); add(s, box(w + 0.2, h + 0.2, 0.12), C('#1d1f26'), 0, 0, 0); add(s, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, fog: false }), 0, 0, 0.065, { cast: false }); return { c, cx, t, s, w: 1024, h: Math.round(1024 * h / w) }; };
  const S1 = scr(-4.2, 3.0, -RD / 2 + 0.15, 0, 5.4, 2.4), S2 = scr(3.2, 3.0, -RD / 2 + 0.15, 0, 5.4, 2.4);
  // flight plan desk (front right) + paper + stamp
  const desk = group(g, 6.0, 0, 4.5, -0.5);
  add(desk, rbox(2.4, 0.08, 1.2, 0.03), toon({ map: P.tex(P.planks(6), 1, 1) }), 0, 0.92, 0); for (const sx of [-1, 1]) add(desk, box(0.08, 0.9, 1.1), C('#5c4430'), sx * 1.1, 0.45, 0);
  const [pc, px] = cv(600, 820); const paperT = P.tex(pc); paperT.wrapS = paperT.wrapT = THREE.ClampToEdgeWrapping;
  const drawPaper = (stamped) => { px.fillStyle = '#fbf6e8'; px.fillRect(0, 0, 600, 820); px.fillStyle = '#1f3a66'; px.font = '64px "Lilita One"'; px.textAlign = 'center'; px.fillText('FLIGHT PLAN', 300, 90); px.fillStyle = '#2b1f1c'; px.font = '44px "Lilita One"'; px.textAlign = 'left';
    [['FLIGHT', 'WW 401'], ['FROM', 'FRA'], ['TO', 'BRU'], ['SEATS', '180']].forEach(([a, b], i) => { px.fillText(a + ':', 50, 200 + i * 80); px.fillText(b, 300, 200 + i * 80); });
    px.fillStyle = '#d2302c'; px.font = '62px "Lilita One"'; px.fillText('PASSENGERS: 0', 50, 560);
    px.strokeStyle = '#d2302c'; px.lineWidth = 6; px.strokeRect(36, 500, 528, 84);
    if (stamped) { px.save(); px.translate(300, 700); px.rotate(-0.18); px.strokeStyle = '#2f9e44'; px.lineWidth = 12; px.strokeRect(-210, -60, 420, 120); px.fillStyle = '#2f9e44'; px.font = '82px "Lilita One"'; px.textAlign = 'center'; px.fillText('APPROVED', 0, 30); px.restore(); }
    paperT.needsUpdate = true; };
  drawPaper(false); let stampedNow = false;
  const paper = add(desk, new THREE.PlaneGeometry(0.6, 0.82), toon({ map: paperT }), 0, 0.965, 0, { rx: -Math.PI / 2, cast: false });
  const stamp = group(desk, 0.5, 1.2, 0.2); add(stamp, cyl(0.07, 0.09, 0.22, 12), C('#8a4a2a'), 0, 0.2, 0); add(stamp, sph(0.08, 12, 8), C('#8a4a2a'), 0, 0.34, 0); add(stamp, rbox(0.3, 0.08, 0.16, 0.02, 1), C('#2b2f3d'), 0, 0.04, 0); add(stamp, box(0.28, 0.02, 0.14), C('#2f9e44'), 0, -0.005, 0);
  const lamp = group(desk, -0.9, 0.96, -0.3); add(lamp, cyl(0.12, 0.14, 0.04, 14), C('#2f6fd6'), 0, 0.02, 0); add(lamp, cyl(0.02, 0.02, 0.6, 8), C('#2f6fd6'), 0, 0.3, 0, { rz: 0.3 }); add(lamp, new THREE.ConeGeometry(0.14, 0.18, 14, 1, true), C('#2f6fd6'), 0.18, 0.6, 0, { rz: -0.6 });
  add(desk, cyl(0.05, 0.04, 0.11, 12), C('#ffffff'), 0.9, 1.01, 0.3);
  // winter calendar on the left wall
  signBoard(g, [{ t: 'WINTER', c: '#2f6fd6' }, { t: 'SCHEDULE', c: '#2b1f1c', k: 0.6 }, { t: 'DEC - MAR', c: '#c8323a', k: 0.6 }], 2.4, 2.6, -RW / 2 + 0.15, 2.8, 3, Math.PI / 2, { bg: '#fbf6e8', border: '#2f6fd6', bw: 26, round: 20 });
  // snowy windows on the right wall
  const winC = (() => { const [c, x] = cv(512, 256); const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#6f8fc8'); gr.addColorStop(0.7, '#c7d8f0'); gr.addColorStop(0.71, '#f2f6fc'); gr.addColorStop(1, '#dde6f2'); x.fillStyle = gr; x.fillRect(0, 0, 512, 256); x.fillStyle = '#2a3550'; for (let i = 0; i < 6; i++) x.fillRect(30 + i * 80, 120 + (i % 3) * 8, 40, 60); return c; })();
  for (const z of [-5, 0, 5]) { const w = group(g, RW / 2 - 0.12, 2.6, z, -Math.PI / 2); add(w, box(3.2, 2.0, 0.1), C('#e3e6eb'), 0, 0, -0.02); add(w, new THREE.PlaneGeometry(3.0, 1.8), new THREE.MeshBasicMaterial({ map: P.tex(winC), fog: false }), 0, 0, 0.04, { cast: false }); add(w, box(0.08, 1.8, 0.1), C('#e3e6eb'), 0, 0, 0.05); add(w, box(3.4, 0.14, 0.4), C('#ffffff'), 0, -1.05, 0.15); }
  // consoles round the room
  for (const [x, z, ry] of [[-8, 5, 0.6], [-8, -4, 1.2], [8, -4, -1.2]]) { const k = group(g, x, 0, z, ry); add(k, rbox(2.2, 0.8, 0.9, 0.05), C('#3a3f4a'), 0, 0.4, 0); for (let i = 0; i < 3; i++) add(k, box(0.6, 0.4, 0.04), glow(['#5ad6ff', '#5affa0', '#ffd23f'][i]), -0.7 + i * 0.7, 1.05, -0.2, { rx: -0.3, noink: true }); }
  const update = (f, st) => {
    const t = f / 30, on = st.ghosts ?? 0;
    routes.forEach(([a, b, ph, sp], i) => {
      const vis = i < on; const u = ((ph + t * sp) % 1); const x = a[0] + (b[0] - a[0]) * u, z = -(a[1] + (b[1] - a[1]) * u);
      const yaw = Math.atan2(b[0] - a[0], -(b[1] - a[1])); const bob = Math.sin(t * 2 + i) * 0.03, sc = vis ? 0.55 : 0.0001;
      d.position.set(x, TABLE_Y + 0.16 + bob, z); d.rotation.set(0, yaw, Math.sin(t * 1.5 + i) * 0.15); d.scale.setScalar(sc); d.updateMatrix(); ghosts.setMatrixAt(i, d.matrix);
      d.position.y = TABLE_Y + 0.09 + bob; d.updateMatrix(); wingsG.setMatrixAt(i, d.matrix);
      for (const s of [-1, 1]) { e.position.set(s * 0.045, 0.24, 0.13); e.position.applyEuler(d.rotation).multiplyScalar(sc).add(new THREE.Vector3(x, TABLE_Y + 0.16 + bob, z)); e.scale.setScalar(sc); e.updateMatrix(); eyes.setMatrixAt(i * 2 + (s > 0 ? 1 : 0), e.matrix); }
    });
    ghosts.instanceMatrix.needsUpdate = eyes.instanceMatrix.needsUpdate = wingsG.instanceMatrix.needsUpdate = true;
    // hero toy plane along FRA->BRU->FRA (st.hero: 0..1 out, 1..2 turn+back)
    hero.visible = st.hero !== undefined;
    if (hero.visible) { const h = st.hero, A = CITY.FRA, B = CITY.BRU; const u = h <= 1 ? h : 2 - Math.min(2, h); const x = A[0] + (B[0] - A[0]) * u, z = -(A[1] + (B[1] - A[1]) * u);
      const yaw = Math.atan2(B[0] - A[0], -(B[1] - A[1])) + (h > 1 ? Math.PI * Math.min(1, (h - 1) * 4) : 0); hero.position.set(x, TABLE_Y + 0.1 + Math.sin(Math.PI * Math.min(1, u)) * 0.25, z); hero.rotation.set(0, yaw, h > 1 && h < 1.25 ? 0.5 : 0); }
    routeLine.visible = st.hero !== undefined; if (routeLine.visible) { const A = CITY.FRA, B = CITY.BRU; routeLine.position.set((A[0] + B[0]) / 2, TABLE_Y + 0.01, -(A[1] + B[1]) / 2); routeLine.scale.x = Math.hypot(B[0] - A[0], B[1] - A[1]); routeLine.rotation.y = Math.atan2(-(B[1] - A[1]) * -1, B[0] - A[0]); }
    // screens
    { const { cx, t: tx, w, h } = S1; cx.fillStyle = '#0b1220'; cx.fillRect(0, 0, w, h); cx.fillStyle = '#5ad6ff'; cx.font = '84px "Lilita One"'; cx.textAlign = 'center'; cx.fillText('FLIGHTS TODAY', w / 2, 140); cx.fillStyle = '#ffffff'; cx.font = '190px "Lilita One"'; cx.fillText(Math.floor(st.flights ?? 1204).toLocaleString('en-US'), w / 2, 360); tx.needsUpdate = true; }
    { const { cx, t: tx, w, h } = S2; cx.fillStyle = '#1a0b0f'; cx.fillRect(0, 0, w, h); cx.fillStyle = '#ff8a8a'; cx.font = '84px "Lilita One"'; cx.textAlign = 'center'; cx.fillText('PASSENGERS', w / 2, 140); cx.fillStyle = Math.floor(f / 10) % 2 ? '#ff3b30' : '#ffffff'; cx.font = '220px "Lilita One"'; cx.fillText('0', w / 2, 380); tx.needsUpdate = true; }
    if (!!st.stamped !== stampedNow) { stampedNow = !!st.stamped; drawPaper(stampedNow); }
    const sp = st.stamp ?? 0; stamp.position.set(0.5 - Math.min(1, sp) * 0.5, 1.2 - Math.sin(Math.min(1, sp) * Math.PI / 2) * 0.23, 0.2 - Math.min(1, sp) * 0.15); stamp.rotation.z = (1 - Math.min(1, sp)) * 0.4;
  };
  return { group: g, update, desk, T };
}
