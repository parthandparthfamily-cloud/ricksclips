// SKY: our plane cruising over a sea of clouds above snowy Europe. Plane at origin (nose +z); clouds stream past (-z).
import { THREE, P, toon, C, glow, add, group, inst, box, rbox, cyl, sph, cv, signBoard, snowTex } from './lib3.js';
import { makePlane, makeCockpit, cloud } from './set_common.js';

export function buildSky(root) {
  const g = group(root); g.visible = false;
  // far ground: snowy patchwork with dark forests + rivers + towns
  const gt = (() => { const [c, x] = cv(1024, 1024); const r = P.rng(12); x.fillStyle = '#e8eef7'; x.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 260; i++) { x.fillStyle = ['#c9d5e6', '#dfe7f2', '#f6f9fd', '#8fa0b8'][Math.floor(r() * 4)]; x.save(); x.translate(r() * 1024, r() * 1024); x.rotate(r() * 3); x.fillRect(-30, -20, 30 + r() * 80, 20 + r() * 60); x.restore(); }
    for (let i = 0; i < 70; i++) { x.fillStyle = '#4f6a5a'; x.beginPath(); x.ellipse(r() * 1024, r() * 1024, 10 + r() * 40, 6 + r() * 20, r() * 3, 0, 7); x.fill(); }
    x.strokeStyle = '#6c8fc4'; x.lineWidth = 6; for (let k = 0; k < 3; k++) { x.beginPath(); let px = r() * 1024, py = 0; x.moveTo(px, py); while (py < 1024) { px += r() * 80 - 40; py += 40; x.lineTo(px, py); } x.stroke(); }
    for (let i = 0; i < 40; i++) { x.fillStyle = '#b08a6a'; x.fillRect(r() * 1024, r() * 1024, 8, 8); }
    return c; })();
  const ground = add(g, new THREE.PlaneGeometry(6000, 6000), toon({ map: P.tex(gt, 8, 8) }), 0, -420, 0, { rx: -Math.PI / 2, cast: false });
  // cloud sea: instanced puffs (two layers) — positions scrolled in update
  const cm = toon({ color: '#ffffff' });
  const N = 420, r = P.rng(41); const seeds = Array.from({ length: N }, (_, i) => [r() * 900 - 450, i < 300 ? -26 - r() * 10 : 8 + r() * 30, r() * 900 - 450, 6 + r() * 12, r()]);
  const puffs = new THREE.InstancedMesh(sph(1, 14, 10), cm, N); puffs.castShadow = false; puffs.receiveShadow = true; puffs.frustumCulled = false; g.add(puffs);
  const d = new THREE.Object3D();
  // a few hero clouds close to the plane (inked clusters)
  const heroes = []; for (let i = 0; i < 10; i++) heroes.push(cloud(g, 0, 0, 0, 5 + (i % 3) * 2, 70 + i));
  // our plane
  const plane = makePlane('ours'); g.add(plane);
  // formation of other empty planes
  const flock = [];
  for (const [i, liv] of [[0, 'other'], [1, 'purple'], [2, 'ours'], [3, 'rival'], [4, 'ours'], [5, 'other']].entries()) { const p = makePlane(liv[1]); p.visible = false; g.add(p); flock.push(p); }
  // "BRUSSELS" signpost on a cloud ahead
  const post = group(g, 0, 0, 0);
  cloud(post, 0, 0, 0, 6, 99);
  add(post, cyl(0.35, 0.35, 12, 10), C('#8a5a33'), 0, 6, 0);
  const s1 = signBoard(post, [{ t: 'BRUSSELS', c: '#ffffff' }], 11, 2.8, 4.5, 10.5, 0, 0, { bg: '#2f6fd6', border: '#14306a', bw: 30, round: 40, d: 0.5 });
  add(s1, new THREE.ConeGeometry(1.8, 2.4, 3), C('#14306a'), 6.4, 0, 0, { rz: -Math.PI / 2 });
  const s2 = signBoard(post, [{ t: 'FRANKFURT', c: '#ffffff' }], 11, 2.8, -4.5, 6.8, 0, 0, { bg: '#c8323a', border: '#5a1410', bw: 30, round: 40, d: 0.5 });
  add(s2, new THREE.ConeGeometry(1.8, 2.4, 3), C('#5a1410'), -6.4, 0, 0, { rz: Math.PI / 2 });
  // cockpit (in flight) placed far from the plane, looking +z into the cloud sea
  const cockpit = makeCockpit(g, 300, 0, 0, 0);
  const update = (f, st, cam) => {
    const t = f / 30, sp = st.speed ?? 60, off = t * sp;
    seeds.forEach(([x, y, z, s, k], i) => {
      const zz = ((((z - off) % 900) + 1350) % 900) - 450 + (st.cloudZ ?? 0);
      d.position.set(x + Math.sin(k * 9) * 3, y, zz); d.scale.set(s * 1.6, s * 0.6, s); d.updateMatrix(); puffs.setMatrixAt(i, d.matrix);
    });
    puffs.instanceMatrix.needsUpdate = true;
    heroes.forEach((h, i) => { const z0 = (i * 61) % 420 - 210; h.position.set((i % 2 ? 1 : -1) * (14 + (i * 13) % 30), (i % 3) * 6 - 14, ((((z0 - off) % 420) + 630) % 420) - 210); });
    plane.visible = st.plane !== false;
    const pl = st.pl || {}; plane.position.set(pl.x ?? 0, (pl.y ?? 0) + Math.sin(t * 1.3) * 0.25, pl.z ?? 0); plane.rotation.set(0, pl.ry ?? 0, (pl.bank ?? 0) + Math.sin(t * 0.9) * 0.02);
    plane.userData.body.rotation.x = -(pl.pitch ?? 0);
    plane.userData.anim(f, { fan: 0.9, gear: !!pl.gear, snow: pl.snow ?? 0 });
    flock.forEach((p, i) => { const on = (st.flock ?? 0) > i; p.visible = on; if (on) { const row = Math.floor((i + 1) / 2), side = i % 2 ? 1 : -1; p.position.set(side * row * 42 + (pl.x ?? 0), -row * 4 + Math.sin(t * 1.1 + i) * 0.4, -row * 30 + (pl.z ?? 0)); p.rotation.set(0, 0, Math.sin(t + i) * 0.03); p.userData.anim(f, { fan: 0.9, gear: false }); } });
    post.visible = !!st.post; if (st.post) { post.position.set(...st.post); post.rotation.y = st.postRy ?? 0; }
    cockpit.visible = !!st.cockpit; if (st.cockpit) cockpit.userData.anim(f, st.cockpit);
  };
  return { group: g, update, plane, cockpit, post };
}
