// Shared builders: the airliner, the cockpit room, falling snow, clouds, lamp masts, little planes.
import { THREE, P, toon, C, glow, add, group, inst, box, tbox, rbox, cyl, sph, cv, hsl, fitText, signBoard } from './lib3.js';

export const PR = 2.0, PCY = 3.6; // fuselage radius, centre height

// livery textures
const fuseTex = (liv) => {
  const [c, g] = cv(1024, 2048);
  g.fillStyle = '#f7f8fa'; g.fillRect(0, 0, 1024, 2048);
  // belly
  g.fillStyle = liv.belly; g.fillRect(0, 0, 120, 2048); g.fillRect(904, 0, 120, 2048);
  // cheatlines under the windows (both sides)
  for (const [u0, u1, col] of [[0.205, 0.235, liv.main], [0.238, 0.248, liv.accent], [0.765, 0.795, liv.main], [0.752, 0.762, liv.accent]]) { g.fillStyle = col; g.fillRect(u0 * 1024, 0, (u1 - u0) * 1024, 2048); }
  // windows
  const winU = [0.283, 0.717];
  for (const u of winU) for (let z = -9.2; z < 9.6; z += 0.53) {
    if (z > 7.9 && z < 9.2) continue; if (z < -8.2) continue;
    const y = (1 - (z + 10) / 20) * 2048, x = u * 1024;
    g.fillStyle = liv.lit ? '#ffe9a8' : '#2a3550'; g.beginPath(); g.ellipse(x, y, 15, 12, 0, 0, 7); g.fill();
    g.strokeStyle = '#9aa3b5'; g.lineWidth = 3; g.stroke();
  }
  // doors (front + rear, both sides)
  for (const u of winU) for (const z of [8.55, -8.7]) { const y = (1 - (z + 10) / 20) * 2048, x = u * 1024; g.strokeStyle = '#6f7889'; g.lineWidth = 5; g.beginPath(); g.roundRect(x - 60, y - 44, 104, 88, 18); g.stroke(); g.fillStyle = '#c9ced8'; g.fillRect(x - 10, y + 20, 18, 8); }
  // name (reads nose->tail on +x side, tail->nose mirrored correctly on -x side)
  for (const [u, rot] of [[0.335, Math.PI / 2], [0.665, -Math.PI / 2]]) {
    g.save(); g.translate(u * 1024, 0.42 * 2048); g.rotate(rot); g.font = '120px "Lilita One"'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = liv.text; g.fillText(liv.name, 0, 0); g.restore();
  }
  const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
};
const noseTex = (liv) => {
  const [c, g] = cv(512, 256); g.fillStyle = '#f7f8fa'; g.fillRect(0, 0, 512, 256);
  g.fillStyle = liv.belly; g.fillRect(0, 0, 60, 256); g.fillRect(452, 0, 60, 256);
  for (const [u0, u1, col] of [[0.205, 0.235, liv.main], [0.765, 0.795, liv.main]]) { g.fillStyle = col; g.fillRect(u0 * 512, 120, (u1 - u0) * 512, 136); }
  // windshield panes around the top-front (u ~ 0.5), v 0.45..0.62 (canvas y flipped)
  g.fillStyle = '#22314f'; g.strokeStyle = '#d8dde6'; g.lineWidth = 6;
  const panes = [[0.415, 0.475], [0.478, 0.522], [0.525, 0.585], [0.36, 0.41], [0.59, 0.64]];
  for (const [a, b] of panes) { g.beginPath(); g.moveTo(a * 512, 256 * (1 - 0.62)); g.lineTo(b * 512, 256 * (1 - 0.62)); g.lineTo(b * 512 + 4, 256 * (1 - 0.47)); g.lineTo(a * 512 - 4, 256 * (1 - 0.47)); g.closePath(); g.fill(); g.stroke(); }
  const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
};
const logoTex = (liv) => { const [c, g] = cv(256, 256); g.fillStyle = liv.accent; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#ffffff'; g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(60, 140); g.lineTo(200, 70); g.lineTo(120, 150); g.lineTo(150, 196); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,0.15)'; g.beginPath(); g.moveTo(120, 150); g.lineTo(200, 70); g.lineTo(108, 172); g.fill(); return P.tex(c); };

export const LIVERY = {
  ours: { name: 'WINTERWINGS', main: '#1b7f86', accent: '#f08a24', belly: '#bfc6d2', text: '#1f3a66', tail: '#1b7f86' },
  rival: { name: 'GREENJET', main: '#1f6b4a', accent: '#ffd23f', belly: '#c5d1c4', text: '#1f6b4a', tail: '#1f6b4a' },
  other: { name: 'SKYBUS', main: '#c8323a', accent: '#2f6fd6', belly: '#c6c9d2', text: '#8a1f28', tail: '#c8323a' },
  purple: { name: 'AIRVIOLET', main: '#6b3fa0', accent: '#ffb3d1', belly: '#cbc6d6', text: '#4a2a72', tail: '#6b3fa0' },
};
const geoCache = {};
const wingGeo = (side, rootX, span, rootC, tipC, sweep, th) => {
  const k = [side, rootX, span, rootC, tipC, sweep, th].join(); if (geoCache[k]) return geoCache[k];
  const s = new THREE.Shape(); const x0 = side * rootX, x1 = side * (rootX + span);
  s.moveTo(x0, rootC * 0.45); s.lineTo(x1, rootC * 0.45 - sweep); s.lineTo(x1, rootC * 0.45 - sweep - tipC); s.lineTo(x0, -rootC * 0.55); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: th * 0.3, bevelSize: th * 0.3, bevelSegments: 1, curveSegments: 2 });
  g.rotateX(Math.PI / 2); g.translate(0, th / 2, 0); return (geoCache[k] = g);
};

/** Airliner, nose toward +z, wheels on y=0, origin under the fuselage centre. Returns group with handles. */
export function makePlane(livKey = 'ours', o = {}) {
  const liv = { ...LIVERY[livKey], lit: o.lit };
  const g = new THREE.Group(); const body = new THREE.Group(); g.add(body);
  const white = toon({ color: '#ffffff' }); const tailM = C(liv.tail), grey = C('#b9c0cc'), dark = C('#2a2f3a');
  const fus = add(body, new THREE.CylinderGeometry(PR, PR, 20, 40, 1, true), toon({ map: fuseTex(liv) }), 0, PCY, 0, { rx: Math.PI / 2 });
  fus.rotation.y = 0;
  // nose (lathe)
  const nprof = [[2.0, 0], [1.98, 0.8], [1.86, 1.8], [1.62, 2.6], [1.25, 3.35], [0.78, 3.95], [0.3, 4.35], [0.0, 4.5]].map(([r, h]) => new THREE.Vector2(r, h));
  const ng = new THREE.LatheGeometry(nprof, 40); ng.rotateX(Math.PI / 2); ng.translate(0, 0, 10);
  { const p = ng.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) - 10; p.setY(i, p.getY(i) - 0.12 * z * z / 20); } ng.computeVertexNormals(); }
  add(body, ng, toon({ map: noseTex(liv) }), 0, PCY, 0);
  // tail cone (upswept)
  const tprof = [[2.0, 0], [1.95, 1.5], [1.7, 3.5], [1.25, 5.5], [0.7, 7.3], [0.35, 8.2], [0.0, 8.3]].map(([r, h]) => new THREE.Vector2(r, h));
  const tg = new THREE.LatheGeometry(tprof, 40); tg.rotateX(-Math.PI / 2); tg.translate(0, 0, -10);
  { const p = tg.attributes.position; for (let i = 0; i < p.count; i++) { const d = -10 - p.getZ(i), r = (() => { for (let k = 1; k < tprof.length; k++) if (d <= tprof[k].y) { const a = tprof[k - 1], b = tprof[k]; return a.x + (b.x - a.x) * (d - a.y) / (b.y - a.y); } return 0; })(); p.setY(i, p.getY(i) + (PR - r) * 0.85); } tg.computeVertexNormals(); }
  add(body, tg, white, 0, PCY, 0);
  // wings (low, swept, dihedral) + snow slabs
  const wings = [], snows = [];
  for (const s of [-1, 1]) {
    const wg = group(body, 0, PCY - 1.45, 0.5); wg.rotation.z = s * 0.09;
    add(wg, wingGeo(s, 1.2, 15.5, 6.2, 1.5, 5.6, 0.32), white, 0, 0, 0);
    add(wg, wingGeo(s, 1.2, 15.5, 6.2, 1.5, 5.6, 0.04), C('#d5dbe5'), 0, -0.2, 0, { cast: false });
    // winglet
    const wl = add(wg, rbox(0.12, 1.6, 1.2, 0.05), tailM, s * 16.7, 0.75, -6.1); wl.rotation.z = -s * 0.25;
    // flap track fairings
    for (const k of [0.3, 0.55, 0.78]) add(wg, rbox(0.3, 0.3, 1.8, 0.1, 1), grey, s * (1.2 + k * 15.5), -0.2, -3.6 - k * 4.8);
    const sn = add(wg, wingGeo(s, 1.4, 15.0, 5.9, 1.3, 5.45, 0.14), toon({ color: '#f4f8ff' }), 0, 0.26, -0.05);
    // lumpy snow on top
    for (let i = 0; i < 7; i++) { const t = (i + 0.5) / 7; add(sn, sph(0.5, 10, 6), toon({ color: '#ffffff' }), s * (2 + t * 13.5), 0.06, 0.4 - t * 5.6, { s: [1.6, 0.22, 0.9] }); }
    wings.push(wg); snows.push(sn);
    // engine
    const eng = group(body, s * 5.8, PCY - 2.15 + Math.abs(5.8) * 0.09 * 0, 3.2);
    add(eng, cyl(0.95, 0.85, 3.4, 28), C('#e9ecf1'), 0, 0, 0, { rx: Math.PI / 2 });
    add(eng, new THREE.TorusGeometry(0.92, 0.12, 8, 28), C('#c3c9d3'), 0, 0, 1.7);
    add(eng, cyl(0.86, 0.86, 0.05, 28), dark, 0, 0, 1.45, { rx: Math.PI / 2, cast: false });
    const fan = group(eng, 0, 0, 1.5); for (let k = 0; k < 14; k++) { const b = add(fan, box(0.12, 0.8, 0.03), C('#6b7280'), 0, 0, 0, { cast: false }); b.position.set(Math.sin(k / 14 * Math.PI * 2) * 0.42, Math.cos(k / 14 * Math.PI * 2) * 0.42, 0); b.rotation.z = -k / 14 * Math.PI * 2; b.rotation.y = 0.5; }
    add(fan, new THREE.ConeGeometry(0.26, 0.5, 16), C('#d8dde6'), 0, 0, 0.18, { rx: Math.PI / 2 });
    add(eng, cyl(0.55, 0.35, 0.9, 20), C('#7d8594'), 0, 0, -2.1, { rx: Math.PI / 2 });
    add(eng, rbox(0.4, 1.0, 3.2, 0.1), C('#d5dbe5'), 0, 0.95, -0.3);
    add(eng, cyl(0.952, 0.952, 0.25, 28), C(liv.main), 0, 0, 0.6, { rx: Math.PI / 2 });
    eng.userData.fan = fan; wings[wings.length - 1].userData.eng = eng;
  }
  // tail fin + logo
  { const s = new THREE.Shape(); s.moveTo(-11.2, 0); s.lineTo(-17.4, 0); s.lineTo(-19.6, 6.4); s.lineTo(-17.0, 6.4); s.closePath();
    const fg = new THREE.ExtrudeGeometry(s, { depth: 0.36, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 1 }); fg.rotateY(-Math.PI / 2); fg.translate(0.18, 0, 0);
    const fin = add(body, fg, tailM, 0, PCY + 1.6, 0);
    const lt = logoTex(liv); for (const sx of [-1, 1]) { const l = add(body, new THREE.CircleGeometry(1.5, 32), toon({ map: lt }), sx * 0.31, PCY + 4.2, -16.4, { cast: false }); l.rotation.y = sx * Math.PI / 2; }
  }
  // stabilisers
  for (const s of [-1, 1]) { const st = group(body, 0, PCY + 0.9, -15.6); st.rotation.z = s * 0.1; add(st, wingGeo(s, 0.5, 5.8, 3.4, 1.2, 2.4, 0.16), white, 0, 0, 0); }
  // gear
  const gear = group(body);
  const wheel = (x, z, r = 0.55) => { add(gear, cyl(r, r, 0.4, 20), C('#1f2128'), x, r, z, { rz: Math.PI / 2 }); add(gear, cyl(r * 0.5, r * 0.5, 0.42, 14), C('#9aa3ad'), x, r, z, { rz: Math.PI / 2 }); };
  add(gear, cyl(0.1, 0.1, PCY - 1.5, 8), grey, 0, (PCY - 1.5) / 2 + 0.4, 11.2); wheel(-0.28, 11.2, 0.42); wheel(0.28, 11.2, 0.42);
  for (const s of [-1, 1]) { add(gear, cyl(0.16, 0.16, 2.0, 8), grey, s * 3.6, 1.5, -0.4); wheel(s * 3.35, -0.4); wheel(s * 3.85, -0.4); }
  // beacons
  const beacon = add(body, sph(0.16, 10, 8), glow('#ff3b30'), 0, PCY + PR + 0.05, -2, { cast: false, noink: true });
  const navL = add(body, sph(0.14, 8, 6), glow('#ff4040'), -16.8, PCY - 0.2, -5.8, { cast: false, noink: true });
  const navR = add(body, sph(0.14, 8, 6), glow('#40ff70'), 16.8, PCY - 0.2, -5.8, { cast: false, noink: true });
  g.userData = { body, wings, snows, gear, beacon, liv };
  g.userData.anim = (f, st = {}) => { // fans spin, beacon blinks, snow amount
    for (const w of wings) { const e = w.userData.eng; e.userData.fan.rotation.z = -f * (st.fan ?? 0.35); }
    beacon.visible = Math.floor(f / 12) % 3 === 0;
    for (const s of snows) { s.visible = (st.snow ?? 0) > 0.01; s.scale.y = Math.max(0.01, st.snow ?? 0); }
    gear.visible = st.gear !== false;
  };
  return g;
}

/** Cockpit room. Seats face +z; windshield at z = +1.15. Floor y=0. Captain (left) x=-0.55, FO (right) x=+0.55. */
export function makeCockpit(parent, x, y, z, ry = 0) {
  const g = group(parent, x, y, z, ry);
  const wall = C('#c9ccd2'), panelM = C('#3a3f4a'), dark = C('#23262e');
  add(g, tbox(2.6, 0.1, 2.8, 1), C('#4a4f5c'), 0, -0.05, 0, { cast: false });
  for (const s of [-1, 1]) { add(g, box(0.1, 1.0, 2.6), wall, s * 1.3, 0.5, 0, { cast: false }); add(g, box(0.1, 0.35, 2.6), wall, s * 1.3, 2.05, 0, { cast: false }); const sw = add(g, box(0.06, 0.65, 0.1), dark, s * 1.28, 1.35, 0.8); add(g, box(0.06, 0.65, 0.1), dark, s * 1.28, 1.35, -0.4); }
  add(g, box(2.7, 0.12, 2.8), wall, 0, 2.22, -0.1, { cast: false });
  add(g, box(2.6, 2.3, 0.1), C('#b8bcc4'), 0, 1.1, -1.4, { cast: false });
  add(g, rbox(0.8, 1.9, 0.08, 0.04), C('#9aa0ab'), 0, 0.95, -1.34);
  // overhead panel with switches + lights
  const ov = group(g, 0, 2.08, 0.4); add(ov, box(1.3, 0.1, 1.1), panelM, 0, 0, 0, { cast: false });
  const sw = []; for (let i = 0; i < 40; i++) sw.push([-0.55 + (i % 10) * 0.12, -0.06, -0.4 + Math.floor(i / 10) * 0.25]);
  inst(ov, box(0.03, 0.04, 0.06), C('#e8e2d4'), sw, { cast: false });
  const ovl = []; for (let i = 0; i < 12; i++) ovl.push([-0.5 + (i % 6) * 0.2, -0.06, -0.3 + Math.floor(i / 6) * 0.5]);
  const ovLamps = inst(ov, box(0.07, 0.02, 0.04), glow('#5affa0'), ovl, { cast: false, noink: true });
  // glare shield + instrument panel with screens
  add(g, rbox(2.4, 0.18, 0.5, 0.06), dark, 0, 1.25, 0.85);
  add(g, box(2.4, 0.55, 0.12), panelM, 0, 0.95, 0.98);
  const scrCanvas = []; const screens = [];
  for (let i = 0; i < 4; i++) {
    const [c, x2] = cv(256, 256); scrCanvas.push([c, x2]); const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    const m = new THREE.MeshBasicMaterial({ map: t, fog: false }); const s = add(g, new THREE.PlaneGeometry(0.42, 0.42), m, -0.84 + i * 0.56, 0.98, 0.915, { cast: false, ry: Math.PI });
    s.userData.tex = t; screens.push(s);
  }
  // pedestal + thrust levers
  add(g, rbox(0.5, 0.75, 0.9, 0.05), panelM, 0, 0.38, 0.45);
  const levers = group(g, 0, 0.78, 0.55); for (const s of [-1, 1]) { add(levers, box(0.06, 0.3, 0.06), C('#c9ced6'), s * 0.08, 0.12, 0); add(levers, rbox(0.12, 0.08, 0.1, 0.03, 1), C('#1d1f26'), s * 0.08, 0.28, 0); }
  // seats
  for (const s of [-1, 1]) {
    const st = group(g, s * 0.62, 0, -0.35);
    add(st, rbox(0.62, 0.16, 0.6, 0.07), C('#3b3f4a'), 0, 0.44, 0);
    add(st, rbox(0.62, 0.95, 0.16, 0.08), C('#4a4f5c'), 0, 0.95, -0.32, { rx: -0.15 });
    add(st, rbox(0.4, 0.22, 0.12, 0.05, 1), C('#efe8d8'), 0, 1.45, -0.38, { rx: -0.15 });
    add(st, cyl(0.06, 0.08, 0.36, 10), C('#7d8594'), 0, 0.18, 0);
    add(st, box(0.08, 0.08, 0.5), C('#5c6470'), s * 0.36, 0.66, 0);
    // side stick
    add(st, cyl(0.025, 0.03, 0.2, 8), C('#1d1f26'), s * 0.62, 0.95, 0.25); add(st, sph(0.045, 8, 6), C('#1d1f26'), s * 0.62, 1.07, 0.25);
  }
  // windshield frame (posts) — open panes look out to the set
  const fr = C('#e3e6eb');
  add(g, box(2.6, 0.12, 0.12), fr, 0, 2.05, 1.15); add(g, box(2.6, 0.14, 0.16), fr, 0, 1.38, 1.12);
  for (const xx of [-1.25, 1.25]) add(g, box(0.1, 0.7, 0.12), fr, xx, 1.72, 1.15); // inner posts removed so portrait cameras see both pilots
  // wipers
  // checklist clipboard on the glare shield + coffee cup + calendar
  const props = {};
  props.clip = group(g, 0.5, 1.36, 0.75); props.clip.rotation.order = 'YXZ'; props.clip.rotation.set(-1.15, Math.PI, 0); // faces the pilot
  const [cc, cx2] = cv(512, 704); const clipTex = P.tex(cc); clipTex.wrapS = clipTex.wrapT = THREE.ClampToEdgeWrapping;
  add(props.clip, rbox(0.3, 0.4, 0.02, 0.03, 1), C('#a8743f'), 0, 0, 0); add(props.clip, new THREE.PlaneGeometry(0.26, 0.355), toon({ map: clipTex }), 0, -0.01, 0.045, { cast: false }); add(props.clip, rbox(0.12, 0.04, 0.03, 0.01, 1), C('#c9ced6'), 0, 0.19, 0.015);
  props.clipDraw = (ticks) => { const x = cx2; x.fillStyle = '#fbf6e8'; x.fillRect(0, 0, 512, 704); x.fillStyle = '#2b1f1c'; x.font = '64px "Lilita One"'; x.textAlign = 'left'; x.fillText('PRE-FLIGHT', 40, 90);
    const rows = [['FUEL', 'FULL'], ['CREW', 'FULL'], ['TO', 'BRUSSELS'], ['PASSENGERS', '0']];
    rows.forEach(([a, b], i) => { const y = 200 + i * 130; x.fillStyle = '#2b1f1c'; x.font = '50px "Lilita One"'; x.fillText(a + ':', 40, y); x.fillStyle = i === 3 ? '#d2302c' : '#1f3a66'; x.fillText(b, 270, y); if (ticks > i) { x.strokeStyle = '#2f9e44'; x.lineWidth = 14; x.lineCap = 'round'; x.beginPath(); x.moveTo(440, y - 20); x.lineTo(462, y + 6); x.lineTo(500, y - 46); x.stroke(); } });
    clipTex.needsUpdate = true; };
  props.clipDraw(0); props.clipTicks = 0;
  props.cup = group(g, -0.72, 1.36, 0.8); add(props.cup, cyl(0.06, 0.05, 0.12, 12), C('#ffffff'), 0, 0.06, 0); add(props.cup, cyl(0.055, 0.055, 0.01, 12), C('#6b3f22'), 0, 0.115, 0, { cast: false }); add(props.cup, new THREE.TorusGeometry(0.035, 0.01, 6, 10), C('#ffffff'), 0.07, 0.06, 0, { ry: Math.PI / 2 });
  g.userData = { screens, scrCanvas, props, ovLamps, levers };
  g.userData.anim = (f, st = {}) => {
    const t = f / 30;
    scrCanvas.forEach(([c, x2], i) => {
      if (i === 0 || i === 2) { // attitude (PFD)
        const roll = Math.sin(t * 0.7 + i) * 0.08 + (st.bank || 0), pitch = (st.pitch || 0) * 60 + Math.sin(t * 0.5) * 4;
        x2.save(); x2.fillStyle = '#111'; x2.fillRect(0, 0, 256, 256); x2.translate(128, 128); x2.rotate(roll); x2.fillStyle = '#3a8ee0'; x2.fillRect(-200, -260 + pitch, 400, 260); x2.fillStyle = '#9a5a2a'; x2.fillRect(-200, pitch, 400, 260);
        x2.strokeStyle = '#fff'; x2.lineWidth = 3; for (let k = -3; k <= 3; k++) { x2.beginPath(); x2.moveTo(-30, pitch + k * 22); x2.lineTo(30, pitch + k * 22); x2.stroke(); } x2.restore();
        x2.strokeStyle = '#ffd23f'; x2.lineWidth = 6; x2.beginPath(); x2.moveTo(70, 128); x2.lineTo(110, 128); x2.moveTo(146, 128); x2.lineTo(186, 128); x2.stroke();
        x2.fillStyle = '#222'; x2.fillRect(0, 0, 36, 256); x2.fillRect(220, 0, 36, 256); x2.fillStyle = '#5affa0'; x2.font = '18px monospace'; x2.fillText(String(Math.round(250 + Math.sin(t) * 3)), 2, 134); x2.fillText(String(st.alt ?? 0).slice(0, 5), 222, 134);
      } else if (i === 1) { // nav map
        x2.fillStyle = '#0b1220'; x2.fillRect(0, 0, 256, 256); x2.strokeStyle = '#5affa0'; x2.lineWidth = 2; for (let r = 40; r < 200; r += 40) { x2.beginPath(); x2.arc(128, 220, r, Math.PI, 0); x2.stroke(); }
        x2.strokeStyle = '#ff4fd8'; x2.lineWidth = 4; x2.beginPath(); x2.moveTo(128, 220); x2.lineTo(128 + Math.sin(t * 0.3) * 30, 20); x2.stroke(); x2.fillStyle = '#fff'; x2.beginPath(); x2.moveTo(128, 205); x2.lineTo(118, 230); x2.lineTo(138, 230); x2.fill();
        x2.fillStyle = '#5ad6ff'; x2.font = '22px monospace'; x2.fillText(st.dest ?? 'EDDF', 10, 30);
      } else { // engine display
        x2.fillStyle = '#0b1220'; x2.fillRect(0, 0, 256, 256); for (const k of [0, 1]) { const cx = 70 + k * 116, v = (st.thrust ?? 0.3) + Math.sin(t * 2 + k) * 0.02; x2.strokeStyle = '#fff'; x2.lineWidth = 4; x2.beginPath(); x2.arc(cx, 90, 44, Math.PI * 0.8, Math.PI * 2.2); x2.stroke(); x2.strokeStyle = '#5affa0'; x2.beginPath(); x2.moveTo(cx, 90); x2.lineTo(cx + Math.cos(Math.PI * (0.8 + 1.4 * v)) * 40, 90 + Math.sin(Math.PI * (0.8 + 1.4 * v)) * 40); x2.stroke(); }
        const fuel = st.fuel ?? 1; x2.fillStyle = '#fff'; x2.font = '24px monospace'; x2.fillText('FUEL', 20, 190); x2.fillStyle = fuel > 0.95 ? '#5affa0' : '#ffd23f'; x2.fillRect(90, 172, 140 * fuel, 22); x2.strokeStyle = '#fff'; x2.lineWidth = 2; x2.strokeRect(90, 172, 140, 22);
      }
      screens[i].userData.tex.needsUpdate = true;
    });
    ovLamps.material.color.set(Math.floor(f / 20) % 2 ? '#5affa0' : '#3acc80');
    levers.rotation.x = -(st.thrust ?? 0.3) * 0.7;
    props.clip.visible = st.clip !== false;
    if (st.ticks !== undefined && st.ticks !== props.clipTicks) { props.clipTicks = st.ticks; props.clipDraw(st.ticks); }
  };
  return g;
}

/** Snow: instanced flakes wrapped in a box around the camera. */
export function makeSnow(parent, n = 900, size = 0.05) {
  const geo = new THREE.IcosahedronGeometry(size, 0);
  const m = new THREE.InstancedMesh(geo, glow('#ffffff', { fog: true }), n); m.userData.ndSkip = true; m.castShadow = false; m.frustumCulled = false; parent.add(m);
  const r = P.rng(77); const seeds = Array.from({ length: n }, () => [r(), r(), r(), 0.6 + r() * 0.8]);
  const d = new THREE.Object3D();
  m.userData.update = (f, cam, o = {}) => {
    const B = o.box ?? 18, t = f / 30, wind = o.wind ?? [0.8, 0, 0.3], fall = o.fall ?? 1.0;
    seeds.forEach(([a, b, c, s], i) => {
      const x = a * B * 2 - B + wind[0] * t, y = b * B - fall * t * (0.7 + s * 0.4), z = c * B * 2 - B + wind[2] * t;
      const w = (v, c0) => ((((v - c0) % (2 * B)) + 3 * B) % (2 * B)) - B + c0;
      d.position.set(w(x + Math.sin(t * 1.3 + i) * 0.3, cam.position.x), ((((y - cam.position.y) % B) + B * 1.5) % B) - B * 0.5 + cam.position.y, w(z, cam.position.z));
      const dd = d.position.distanceTo(cam.position); d.scale.setScalar(dd < 2.2 ? 0.0001 : s * (o.scale ?? 1) * Math.min(1, (dd - 2.2) / 2)); d.updateMatrix(); m.setMatrixAt(i, d.matrix);
    });
    m.instanceMatrix.needsUpdate = true; m.visible = o.on !== false;
  };
  return m;
}

/** Cartoon cumulus: inked sphere cluster. */
export function cloud(parent, x, y, z, s = 1, seed = 1, mat) {
  const g = group(parent, x, y, z); const r = P.rng(seed); const m = mat || toon({ color: '#ffffff' });
  const n = 6 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const rr = (0.55 + r() * 0.5) * s; add(g, sph(rr, 14, 10), m, Math.cos(a) * s * 0.9 * (0.6 + r() * 0.5), (r() - 0.2) * s * 0.4 + (i % 2) * s * 0.2, Math.sin(a) * s * 0.5, { cast: false }); }
  add(g, sph(s * 1.0, 16, 12), m, 0, s * 0.25, 0, { cast: false });
  return g;
}

export function lampMast(parent, x, z, h = 18) {
  const g = group(parent, x, 0, z); add(g, cyl(0.18, 0.28, h, 10), C('#8a909c'), 0, h / 2, 0);
  add(g, box(2.2, 0.5, 0.6), C('#5c6470'), 0, h, 0); add(g, box(2.0, 0.3, 0.05), glow('#fff2c8'), 0, h - 0.1, 0.31, { noink: true });
  return g;
}

/** tiny toy plane for the map table (nose +z) */
export function toyPlane(parent, col = '#ffffff', tail = '#1b7f86', s = 1) {
  const g = new THREE.Group(); parent.add(g); g.scale.setScalar(s);
  add(g, cyl(0.05, 0.05, 0.5, 12), C(col), 0, 0.06, 0, { rx: Math.PI / 2 }); add(g, sph(0.05, 12, 8), C(col), 0, 0.06, 0.25, { s: [1, 1, 1.6] });
  add(g, new THREE.ConeGeometry(0.05, 0.16, 12), C(col), 0, 0.07, -0.33, { rx: -Math.PI / 2 });
  add(g, box(0.62, 0.015, 0.12), C(col), 0, 0.05, 0.02); add(g, box(0.2, 0.012, 0.07), C(col), 0, 0.08, -0.33);
  add(g, box(0.012, 0.13, 0.1), C(tail), 0, 0.14, -0.35);
  return g;
}
