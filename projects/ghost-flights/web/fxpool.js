// Real 3D FX (inked geometry, never flat stickers): coins, bills, puffs, CO2 clouds, sparkles, rings, confetti, virus balls, sweat drops, "!" marks.
import { THREE, P, toon, C, glow, add, sph, cyl, box, rbox, cv, signTex } from './lib3.js';

const FX = {};
const ex = (fn) => fn;
FX.coin = ex(() => { const g = new THREE.Group(); add(g, cyl(0.07, 0.07, 0.018, 20), toon({ color: '#f2c14e' })); add(g, cyl(0.05, 0.05, 0.022, 16), toon({ color: '#d9a52e' })); return g; });
FX.bill = ex(() => { const g = new THREE.Group(); add(g, box(0.2, 0.004, 0.09), toon({ color: '#8fcf72' })); add(g, cyl(0.022, 0.022, 0.006, 12), toon({ color: '#4f8f3c' })); return g; });
FX.puff = ex(() => { const g = new THREE.Group(); const m = toon({ color: '#ffffff', transparent: true });
  [[0, 0, 0, 0.5], [0.35, 0.08, 0.05, 0.38], [-0.32, 0.05, -0.04, 0.36], [0.05, 0.3, 0, 0.34], [0.12, -0.12, 0.2, 0.3]].forEach(([x, y, z, r]) => add(g, sph(r, 14, 10), m, x, y, z, { cast: false })); g.userData.m = m; return g; });
FX.co2 = ex(() => { const g = new THREE.Group(); const m = toon({ color: '#4a4650', transparent: true });
  [[0, 0, 0, 0.55], [0.42, 0.1, 0.05, 0.42], [-0.4, 0.05, -0.04, 0.4], [0.05, 0.36, 0, 0.38], [0.15, -0.15, 0.22, 0.34]].forEach(([x, y, z, r]) => add(g, sph(r, 14, 10), m, x, y, z, { cast: false })); g.userData.m = m; return g; });
FX.spark = ex(() => { const g = new THREE.Group(); const m = glow('#fff3a0'); const o = new THREE.OctahedronGeometry(0.12, 0); const a = add(g, o, m, 0, 0, 0, { cast: false }); a.scale.set(0.35, 1.3, 0.35); const b = add(g, o, m, 0, 0, 0, { cast: false }); b.scale.set(1.3, 0.35, 0.35); g.userData.m = m; return g; });
FX.ring = ex(() => { const g = new THREE.Group(); const m = toon({ color: '#ffe066', transparent: true }); add(g, new THREE.TorusGeometry(0.5, 0.05, 8, 40), m, 0, 0, 0, { cast: false }); g.userData.m = m; return g; });
FX.confetti = ex(() => { const g = new THREE.Group(); const m = toon({ color: '#ff5a5a' }); add(g, box(0.07, 0.004, 0.04), m, 0, 0, 0, { cast: false }); g.userData.m = m; return g; });
FX.virus = ex(() => { const g = new THREE.Group(); const m = toon({ color: '#6cc46a' }); add(g, sph(0.22, 18, 12), m); const tip = toon({ color: '#e2554d' });
  for (let i = 0; i < 14; i++) { const a = i * 2.39996, y = 1 - (i + 0.5) / 7; const r = Math.sqrt(1 - y * y); const d = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    const s = add(g, cyl(0.02, 0.02, 0.12, 6), m, d.x * 0.26, d.y * 0.26, d.z * 0.26); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); add(g, sph(0.04, 8, 6), tip, d.x * 0.33, d.y * 0.33, d.z * 0.33); }
  g.userData.m = m; return g; });
FX.drop = ex(() => { const g = new THREE.Group(); const m = toon({ color: '#8fd0f5' }); const s = add(g, sph(0.05, 12, 8), m, 0, 0, 0, { cast: false }); s.scale.set(0.8, 1.2, 0.8); const c = add(g, new THREE.ConeGeometry(0.04, 0.07, 10), m, 0, 0.07, 0, { cast: false }); g.userData.m = m; return g; });
FX.bang = ex(() => { const g = new THREE.Group(); const m = toon({ color: '#ff3b30' }); add(g, cyl(0.07, 0.035, 0.42, 12), m, 0, 0.3, 0); add(g, sph(0.065, 12, 8), m, 0, -0.04, 0); g.userData.m = m; return g; });
FX.qmark = ex(() => { const g = new THREE.Group(); const m = toon({ color: '#ffd23f' }); const t = add(g, new THREE.TorusGeometry(0.14, 0.05, 8, 20, Math.PI * 1.4), m, 0, 0.42, 0); t.rotation.z = -Math.PI * 0.45; add(g, cyl(0.05, 0.05, 0.14, 10), m, 0.0, 0.2, 0); add(g, sph(0.06, 10, 8), m, 0, -0.02, 0); g.userData.m = m; return g; });
FX.card = ex(() => { const g = new THREE.Group(); const m = toon({ color: '#ffffff' }); add(g, rbox(0.09, 0.13, 0.004, 0.012, 1), m, 0, 0, 0, { cast: false }); const pip = toon({ color: '#d2302c' }); add(g, sph(0.018, 8, 6), pip, 0, 0, 0.004, { cast: false, s: [1, 1, 0.3] }); g.userData.m = m; return g; });
FX.cube = ex(() => { const g = new THREE.Group(); const m = toon({ color: '#ffffff' }); add(g, rbox(0.3, 0.3, 0.3, 0.04, 1), m); g.userData.m = m; return g; });
FX.flashbulb = ex(() => { const g = new THREE.Group(); const m = glow('#ffffff', { transparent: true }); const o = new THREE.OctahedronGeometry(0.2, 0);
  for (const [sx, sy] of [[0.25, 1.6], [1.6, 0.25], [0.9, 0.9]]) { const a = add(g, o, m, 0, 0, 0, { cast: false, noink: true }); a.scale.set(sx, sy, 0.25); if (sx === 0.9) a.rotation.z = Math.PI / 4; } g.userData.m = m; return g; });
FX.paper = ex(() => { const g = new THREE.Group(); const m = toon({ color: '#fbf6e8' }); add(g, box(0.2, 0.003, 0.28), m, 0, 0, 0, { cast: false }); const l = toon({ color: '#8a8a9a' }); for (let i = 0; i < 4; i++) add(g, box(0.14, 0.004, 0.012), l, 0, 0.002, -0.09 + i * 0.05, { cast: false }); g.userData.m = m; return g; });

const slotFace = (() => { let t = null; return () => { if (t) return t; const [c, x] = cv(256, 256); x.fillStyle = '#f7cf5a'; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill(); x.strokeStyle = '#b8861f'; x.lineWidth = 12; x.beginPath(); x.arc(128, 128, 108, 0, 7); x.stroke(); x.strokeStyle = '#8a5a00'; x.lineWidth = 10; x.lineCap = 'round'; x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 70); x.moveTo(128, 128); x.lineTo(168, 140); x.stroke(); x.fillStyle = '#8a5a00'; x.font = '40px "Lilita One"'; x.textAlign = 'center'; x.fillText('SLOT', 128, 200); t = P.tex(c); return t; }; })();
FX.slot = ex(() => { const g = new THREE.Group(); const m = toon({ color: '#f2c14e', emissive: '#6b4a00', emissiveIntensity: 0.25 }); add(g, cyl(0.26, 0.26, 0.07, 28), m, 0, 0, 0, { rx: Math.PI / 2 }); const fm = toon({ map: slotFace(), emissive: '#4a3000', emissiveIntensity: 0.2 }); for (const s of [-1, 1]) add(g, new THREE.CircleGeometry(0.245, 28), fm, 0, 0, s * 0.037, { ry: s > 0 ? 0 : Math.PI, cast: false }); return g; });
FX.placard = ex(() => { const g = new THREE.Group(); add(g, cyl(0.03, 0.03, 1.3, 6), C('#8a5a33'), 0, -0.55, 0); const t = signTex([{ t: 'NO EMPTY', c: '#c8323a' }, { t: 'FLIGHTS!', c: '#2b1f1c' }], { w: 512, h: 320, bg: '#fbf6e8', border: '#2b1f1c', bw: 16, round: 10 }); const fm = toon({ map: t }); add(g, box(0.9, 0.56, 0.03), [C('#3a2a22'), C('#3a2a22'), C('#3a2a22'), C('#3a2a22'), fm, fm], 0, 0.3, 0); return g; });
FX.cup = ex(() => { const g = new THREE.Group(); const m = toon({ color: '#ffffff' }); add(g, cyl(0.05, 0.04, 0.1, 12), m, 0, 0, 0); add(g, cyl(0.045, 0.045, 0.01, 12), C('#6b3f22'), 0, 0.05, 0, { cast: false }); return g; });
FX.zz = ex(() => { const g = new THREE.Group(); const m = toon({ color: '#9ad0ff' }); const sh = new THREE.Shape(); sh.moveTo(-0.1, 0.1); sh.lineTo(0.1, 0.1); sh.lineTo(-0.05, -0.07); sh.lineTo(0.1, -0.07); sh.lineTo(0.1, -0.1); sh.lineTo(-0.1, -0.1); sh.lineTo(0.05, 0.07); sh.lineTo(-0.1, 0.07); sh.closePath(); add(g, new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }), m, 0, 0, 0, { cast: false }); g.userData.m = m; return g; });
FX.heart = ex(() => { const g = new THREE.Group(); const m = toon({ color: '#ff4f7a' }); const sh = new THREE.Shape(); sh.moveTo(0, -0.1); sh.bezierCurveTo(-0.16, 0.0, -0.1, 0.14, 0, 0.06); sh.bezierCurveTo(0.1, 0.14, 0.16, 0.0, 0, -0.1); add(g, new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1 }), m, 0, 0, 0, { cast: false }); g.userData.m = m; return g; });
FX.firework = ex(() => { const g = new THREE.Group(); const m = glow('#ffd23f'); add(g, sph(0.12, 8, 6), m, 0, 0, 0, { cast: false, noink: true }); g.userData.m = m; return g; });
FX.star = ex(() => { const g = new THREE.Group(); const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? 0.045 : 0.1; i ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } const m = toon({ color: '#ffcf2f', emissive: '#6b4a00', emissiveIntensity: 0.3 }); add(g, new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false }), m, 0, 0, 0, { cast: false }); g.userData.m = m; return g; });

export function makeFx(scene) {
  const pools = {}; const root = new THREE.Group(); scene.add(root);
  const get = (t, i) => { const p = pools[t] || (pools[t] = []); while (p.length <= i) { const o = FX[t](); o.traverse((c) => { if (c.isMesh && c.userData.ndSkip) c.userData.noinkBase = true; }); o.visible = false; root.add(o); p.push(o); } return p[i]; };
  const used = {};
  return (list, cam) => {
    for (const t in pools) for (const o of pools[t]) o.visible = false;
    for (const k in used) used[k] = 0;
    for (const it of list) {
      const i = used[it.t] = (used[it.t] || 0); used[it.t]++;
      const o = get(it.t, i); o.visible = true; o.position.set(...it.p);
      if (it.face) o.quaternion.copy(cam.quaternion); else o.rotation.set(...(it.r || [0, 0, 0]));
      if (it.face && it.r) o.rotateZ(it.r[2] || 0);
      const s = it.s ?? 1; typeof s === 'number' ? o.scale.setScalar(s) : o.scale.set(...s);
      const m = o.userData.m; if (m) { if (it.c) m.color.set(it.c); if (it.a !== undefined) { m.opacity = it.a; m.transparent = true; } }
      o.traverse((c) => { if (c.isMesh) c.userData.ndSkip = it.noink || (it.a !== undefined && it.a < 0.55) || c.userData.noinkBase; });
    }
  };
}
