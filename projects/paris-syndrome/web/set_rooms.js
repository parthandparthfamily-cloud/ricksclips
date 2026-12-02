// SETS: bedroom (also the hotel room), metro platform, psychiatric ward, 1980s doctor's office
import * as THREE from './lib/three.module.js';
import { toon, glow, rng, cv, tex, texM, Batch, tbox, mesh, plane, tiles, checker, wallpaper, wood, sign, setSignText, signCanvas, stripes } from './lib3d.js';
import { eiffel } from './set_street.js';

// painted backdrops seen through windows
function viewCanvas(kind) {
  const [c, g] = cv(1024, 768), r = rng(kind.length * 7);
  const night = kind !== 'day';
  const gr = g.createLinearGradient(0, 0, 0, 768); if (night) { gr.addColorStop(0, '#1c2f7a'); gr.addColorStop(1, '#5a6fd0'); } else { gr.addColorStop(0, '#5aa0ea'); gr.addColorStop(1, '#cfe6fb'); }
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 768);
  if (night) { for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,250,220,${.5 + r() * .5})`; g.beginPath(); g.arc(r() * 1024, r() * 480, 1 + r() * 2.5, 0, 7); g.fill(); } g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(800, 150, 60, 0, 7); g.fill(); g.fillStyle = '#2a3f8f'; g.beginPath(); g.arc(830, 130, 56, 0, 7); g.fill(); }
  else { g.fillStyle = 'rgba(255,255,255,.9)'; for (let k = 0; k < 4; k++) { const x = r() * 1024, y = 60 + r() * 200; for (let j = 0; j < 5; j++) { g.beginPath(); g.arc(x + j * 40, y + Math.sin(j) * 10, 34 + r() * 14, 0, 7); g.fill(); } } }
  // eiffel silhouette
  g.fillStyle = night ? '#3a2f4a' : '#8a6a4a'; const ex = 560; g.beginPath(); g.moveTo(ex - 110, 768); g.quadraticCurveTo(ex - 30, 520, ex - 8, 150); g.lineTo(ex + 8, 150); g.quadraticCurveTo(ex + 30, 520, ex + 110, 768); g.lineTo(ex + 60, 768); g.quadraticCurveTo(ex, 640, ex - 60, 768); g.closePath(); g.fill(); g.fillRect(ex - 2, 100, 4, 60);
  if (kind === 'hotel' || kind === 'hotelOff') { g.fillStyle = kind === 'hotel' ? '#ff4fa0' : '#7a3a5a'; g.fillRect(120, 300, 330, 130); g.fillStyle = kind === 'hotel' ? '#ffffff' : '#c9a0b8'; g.font = '110px Lilita'; g.textAlign = 'center'; g.fillText('HÔTEL', 285, 405); if (kind === 'hotel') { g.strokeStyle = 'rgba(255,120,200,.6)'; g.lineWidth = 18; g.strokeRect(110, 290, 350, 150); } }
  if (night) for (let i = 0; i < 40; i++) { g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(ex + (r() - 0.5) * (40 + (1 - (150 + r() * 600) / 768) * 0) * 2, 160 + r() * 580, 2.5, 0, 7); g.fill(); }
  // rooftops
  for (let i = 0; i < 14; i++) { const x = i * 80 - 20, h = 120 + r() * 120; g.fillStyle = night ? '#2c2f55' : '#d9cbb0'; g.fillRect(x, 768 - h, 82, h); g.fillStyle = night ? '#3b4373' : '#7d8ea3'; g.fillRect(x, 768 - h - 30, 82, 30);
    for (let w = 0; w < 4; w++) for (let v = 0; v < 3; v++) { g.fillStyle = night ? (r() < .5 ? '#ffc75a' : '#1a1c33') : '#33445e'; g.fillRect(x + 10 + w * 18, 768 - h + 20 + v * 36, 10, 18); }
    g.fillStyle = night ? '#4a3a4a' : '#c56b4a'; g.fillRect(x + 50, 768 - h - 54, 14, 26); }
  return c;
}
function posterCanvas(title, sub, bg, fg, art = 'eiffel') {
  const [c, g] = cv(512, 720); g.fillStyle = bg; g.fillRect(0, 0, 512, 720); g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(14, 14, 484, 692);
  g.fillStyle = fg; g.textAlign = 'center'; g.font = '110px Lilita'; g.fillText(title, 256, 140); g.font = '46px Lilita'; g.fillText(sub, 256, 660);
  if (art === 'eiffel') { g.fillStyle = fg; g.beginPath(); g.moveTo(140, 600); g.quadraticCurveTo(230, 420, 248, 190); g.lineTo(264, 190); g.quadraticCurveTo(282, 420, 372, 600); g.lineTo(320, 600); g.quadraticCurveTo(256, 500, 192, 600); g.closePath(); g.fill(); }
  if (art === 'heart') { g.fillStyle = '#ff5f7e'; g.beginPath(); g.moveTo(256, 560); g.bezierCurveTo(60, 420, 120, 220, 256, 330); g.bezierCurveTo(392, 220, 452, 420, 256, 560); g.fill(); }
  if (art === 'bottle') { g.fillStyle = '#f2d36b'; g.fillRect(186, 300, 140, 240); g.fillStyle = '#ffffff'; g.fillRect(226, 250, 60, 50); g.fillStyle = fg; g.font = '40px Lilita'; g.fillText('N°0', 256, 440); for (let i = 0; i < 5; i++) { g.strokeStyle = '#7fbf3a'; g.lineWidth = 8; g.beginPath(); g.moveTo(180 + i * 40, 240); g.bezierCurveTo(160 + i * 40, 200, 210 + i * 40, 180, 190 + i * 40, 150); g.stroke(); } }
  return c;
}
const poster = (parent, title, sub, bg, fg, art, x, y, z, w, h, ry) => { const m = plane(parent, w, h, texM(posterCanvas(title, sub, bg, fg, art)), x, y, z, ry); const fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.03), toon('#3a2a22')); fr.position.copy(m.position); fr.rotation.copy(m.rotation); fr.translateZ(-0.02); parent.add(fr); return m; };

// generic room shell: floor, 4 walls (no shadow casting so the sun lights the interior), ceiling
function room(G, w, d, h, floorM, wallM, { wain = null, ceil = '#f4f1ea' } = {}) {
  mesh(G, tbox(w, 0.2, d, 1.5), floorM, 0, -0.1, 0, { cast: false });
  const B = new Batch(G, { cast: false });
  B.add(wallM, tbox(w, h, 0.2, 2), 0, h / 2, -d / 2 - 0.1); B.add(wallM, tbox(w, h, 0.2, 2), 0, h / 2, d / 2 + 0.1);
  B.add(wallM, tbox(0.2, h, d, 2), -w / 2 - 0.1, h / 2, 0); B.add(wallM, tbox(0.2, h, d, 2), w / 2 + 0.1, h / 2, 0);
  B.box(toon(ceil), w + 0.4, 0.15, d + 0.4, 0, h + 0.07, 0);
  if (wain) { B.add(wain, tbox(w, 1.1, 0.06, 1), 0, 0.55, -d / 2 + 0.03); B.add(wain, tbox(0.06, 1.1, d, 1), -w / 2 + 0.03, 0.55, 0); B.add(wain, tbox(0.06, 1.1, d, 1), w / 2 - 0.03, 0.55, 0); B.add(wain, tbox(w, 1.1, 0.06, 1), 0, 0.55, d / 2 - 0.03); }
  const sk = toon('#f6f1e4'); B.box(sk, w, 0.14, 0.05, 0, 0.07, -d / 2 + 0.02); B.box(sk, 0.05, 0.14, d, -w / 2 + 0.02, 0.07, 0); B.box(sk, 0.05, 0.14, d, w / 2 - 0.02, 0.07, 0);
  B.done();
}
function windowFrame(G, x, y, z, w, h, ry, viewMat) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; G.add(g); const B = new Batch(g); const fm = toon('#fbf8f0');
  B.box(fm, w + 0.2, 0.12, 0.25, 0, h / 2, 0.05); B.box(fm, w + 0.3, 0.12, 0.35, 0, -h / 2, 0.1); B.box(fm, 0.12, h, 0.25, -w / 2, 0, 0.05); B.box(fm, 0.12, h, 0.25, w / 2, 0, 0.05); B.box(fm, 0.06, h, 0.08, 0, 0, 0.05); B.box(fm, w, 0.06, 0.08, 0, h * 0.15, 0.05); B.done();
  const v = plane(g, w, h, viewMat, 0, 0, -0.03); v.userData.ndSkip = true; v.material.fog = false; return g;
}
const viewMat = (kind) => new THREE.MeshBasicMaterial({ map: tex(viewCanvas(kind)), fog: false });

export function buildBedroom({ scene }) {
  const G = new THREE.Group(); G.position.set(-400, 0, 0); scene.add(G); const R = rng(5);
  room(G, 8, 6, 3.2, texM(wood(7, 30, 50)), texM(wallpaper('#4fa7a3', '#6cc3bd')), { wain: toon('#f1e6cf') });
  const vNight = viewMat('night'), vHotel = viewMat('hotel'), vHotelOff = viewMat('hotelOff');
  const win = windowFrame(G, 1.4, 1.75, -2.95, 1.7, 1.5, 0, vNight);
  const B = new Batch(G), red = toon('#c0392b');
  B.box(red, 0.5, 2.0, 0.1, 0.25, 1.75, -2.8); B.box(red, 0.5, 2.0, 0.1, 2.55, 1.75, -2.8); B.cyl(toon('#e5c158'), 0.03, 0.03, 2.8, 1.4, 2.78, -2.82, 6, 0, 0, Math.PI / 2);
  // bed
  B.box(texM(stripes('#ff8a3d', '#f4d35e', 8, 256, 256, false)), 1.7, 0.32, 2.1, -2.25, 0.62, -1.75); B.box(toon('#8a5a34'), 1.8, 0.4, 2.2, -2.25, 0.25, -1.75); B.box(toon('#8a5a34'), 1.8, 1.2, 0.12, -2.25, 0.85, -2.86);
  B.box(toon('#ffffff'), 1.2, 0.18, 0.45, -2.25, 0.86, -2.5); B.box(toon('#6b4a8a'), 1.72, 0.06, 0.4, -2.25, 0.8, -0.85);
  // nightstand + lamp + toy eiffel
  B.box(toon('#a8743f'), 0.55, 0.55, 0.45, -0.95, 0.28, -2.6); B.cyl(toon('#f4d35e'), 0.08, 0.1, 0.3, -0.95, 0.7, -2.6, 10); B.add(toon('#ff8a3d'), new THREE.ConeGeometry(0.22, 0.25, 12, 1, true), -0.95, 0.95, -2.6);
  // desk (right wall) with piggy bank + coin jar
  B.box(toon('#a8743f'), 0.75, 0.06, 1.5, 3.55, 0.78, -1.5); for (const dz of [-0.68, 0.68]) for (const dx of [-0.32, 0.32]) B.box(toon('#7a5434'), 0.06, 0.76, 0.06, 3.55 + dx, 0.38, -1.5 + dz);
  B.box(toon('#7a5434'), 0.45, 0.06, 0.45, 3.0, 0.46, -1.5); B.box(toon('#7a5434'), 0.06, 0.5, 0.45, 3.22, 0.72, -1.5);
  // TV dresser (right wall, front)
  B.box(toon('#8a5a34'), 0.6, 0.75, 1.6, 3.6, 0.38, 1.5); B.box(toon('#2b2630'), 0.45, 0.85, 1.25, 3.62, 1.2, 1.5);
  // armchair facing the TV
  const chairM = toon('#d6413a'); B.box(chairM, 0.9, 0.4, 0.95, 0.9, 0.3, 1.5); B.box(chairM, 0.25, 0.9, 0.95, 0.5, 0.65, 1.5); B.box(chairM, 0.8, 0.5, 0.22, 0.9, 0.55, 1.07); B.box(chairM, 0.8, 0.5, 0.22, 0.9, 0.55, 1.93);
  // shelf + books + globe on the left wall
  B.box(toon('#a8743f'), 0.35, 0.05, 1.8, -3.8, 1.9, 0.6); B.box(toon('#a8743f'), 0.35, 0.05, 1.8, -3.8, 1.35, 0.6);
  const bc = ['#c0392b', '#2f6db5', '#f2c14e', '#3fa7a0', '#8e6bd6', '#ff8a3d']; for (let i = 0; i < 12; i++) B.box(toon(bc[i % 6]), 0.22, 0.3 + R() * 0.12, 0.08, -3.8, 1.55 + 0.55 * (i > 5) + 0.02, -0.1 + (i % 6) * 0.11 + (i > 5 ? 0.5 : 0));
  B.sph(toon('#3d8fd8'), 0.17, -3.78, 2.12, 1.2); B.cyl(toon('#e5c158'), 0.05, 0.08, 0.06, -3.78, 1.95, 1.2, 8);
  // rug, plant
  B.cyl(toon('#e8a0c0'), 1.3, 1.3, 0.02, 0.3, 0.01, 0.2, 32); B.cyl(toon('#ffd8e6'), 0.9, 0.9, 0.025, 0.3, 0.012, 0.2, 32);
  B.cyl(toon('#c56b4a'), 0.22, 0.17, 0.4, -3.4, 0.2, 2.5, 12); for (let i = 0; i < 6; i++) B.add(toon(i % 2 ? '#5f9a3e' : '#79b04a'), new THREE.ConeGeometry(0.1, 0.8, 6), -3.4 + Math.cos(i) * 0.12, 0.7, 2.5 + Math.sin(i) * 0.12, Math.cos(i) * 0.3, 0, Math.sin(i) * 0.3);
  B.done();
  const eifToy = new THREE.Group(); eifToy.position.set(-3.75, 1.94, 0.05); G.add(eifToy); eiffel(eifToy, toon('#9a6f4a'), [], 0.0026);
  // piggy bank
  const pig = new THREE.Group(); pig.position.set(3.5, 0.81, -1.85); G.add(pig); { const pm = toon('#ff9fbf'), P = new Batch(pig); P.sph(pm, 0.17, 0, 0.17, 0, 1.25, 1, 1); P.cyl(pm, 0.06, 0.06, 0.06, -0.22, 0.18, 0, 12, 0, 0, Math.PI / 2); P.cyl(toon('#e06a8a'), 0.045, 0.045, 0.065, -0.235, 0.18, 0, 12, 0, 0, Math.PI / 2);
    for (const s of [-1, 1]) { P.add(pm, new THREE.ConeGeometry(0.05, 0.08, 6), -0.1, 0.33, s * 0.08); for (const dx of [-0.1, 0.1]) P.cyl(pm, 0.03, 0.03, 0.08, dx, 0.03, s * 0.08, 6); P.sph(toon('#2b2630'), 0.018, -0.17, 0.24, s * 0.06); }
    P.box(toon('#2b2630'), 0.03, 0.01, 0.12, 0.0, 0.345, 0); P.done(); }
  // coin jar (glass) with coins that rise
  const jarG = new THREE.Group(); jarG.position.set(3.5, 0.81, -1.15); G.add(jarG);
  const jar = mesh(jarG, new THREE.CylinderGeometry(0.16, 0.16, 0.42, 20, 1, true), new THREE.MeshToonMaterial({ gradientMap: undefined, color: '#cfeaf5', transparent: true, opacity: 0.35, side: THREE.DoubleSide }), 0, 0.21, 0, { cast: false });
  const coinsIn = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1, 20), toon('#f2c14e')); jarG.add(coinsIn);
  sign(jarG, ['PARIS'], 0, 0.22, 0.165, 0.24, 0.1, { bg: '#fbf8ee', fg: '#c0392b', border: '#c0392b', d: 0.01 });
  // posters, calendar, clock
  poster(G, 'PARIS', 'LA VILLE LUMIÈRE', '#1d3c6e', '#f4d35e', 'eiffel', -2.25, 2.15, -2.98, 0.9, 1.25, 0);
  poster(G, "J'AIME", 'PARIS', '#fbf3dc', '#c0392b', 'heart', -3.98, 2.0, -1.6, 0.8, 1.1, Math.PI / 2);
  poster(G, 'AMOUR', 'À PARIS · LE FILM', '#c0392b', '#fbf3dc', 'eiffel', 3.98, 2.0, -0.2, 0.8, 1.1, -Math.PI / 2);
  const cal = sign(G, ['ÉCONOMIES', 'POUR PARIS'], 3.97, 1.75, -1.6, 0.9, 0.5, { ry: -Math.PI / 2, bg: '#fbf8ee', fg: '#1f2a44', border: '#c0392b', d: 0.03 });
  const clock = new THREE.Group(); clock.position.set(-3.97, 2.45, 2.0); clock.rotation.y = Math.PI / 2; G.add(clock); mesh(clock, new THREE.CylinderGeometry(0.28, 0.28, 0.05, 28), toon('#fbf8f0'), 0, 0, 0, { rx: Math.PI / 2 });
  mesh(clock, new THREE.TorusGeometry(0.28, 0.035, 6, 28), toon('#c0392b'), 0, 0, 0.02); const hh = mesh(clock, new THREE.BoxGeometry(0.03, 0.15, 0.02), toon('#2b2630'), 0, 0, 0.04), mh = mesh(clock, new THREE.BoxGeometry(0.02, 0.22, 0.02), toon('#2b2630'), 0, 0, 0.05);
  hh.geometry.translate(0, 0.07, 0); mh.geometry.translate(0, 0.1, 0);
  // TV screen: animated Paris movie
  const [tc, tg] = cv(512, 384); const tvTex = tex(tc); const tvS = plane(G, 1.12, 0.72, new THREE.MeshBasicMaterial({ map: tvTex }), 3.38, 1.22, 1.5, -Math.PI / 2);
  const drawTV = (f) => { const g = tg, t = f / 30; const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#ff9a6a'); gr.addColorStop(1, '#ffd38a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 384);
    const ex = 256 + Math.sin(t * 0.8) * 30; g.fillStyle = '#5a3a4a'; g.beginPath(); g.moveTo(ex - 90, 384); g.quadraticCurveTo(ex - 20, 200, ex - 5, 40); g.lineTo(ex + 5, 40); g.quadraticCurveTo(ex + 20, 200, ex + 90, 384); g.closePath(); g.fill();
    for (let i = 0; i < 5; i++) { const y = (300 - ((t * 60 + i * 80) % 340)), x = 80 + i * 90; g.fillStyle = '#ff5f7e'; g.beginPath(); g.moveTo(x, y + 18); g.bezierCurveTo(x - 24, y, x - 10, y - 16, x, y - 4); g.bezierCurveTo(x + 10, y - 16, x + 24, y, x, y + 18); g.fill(); }
    g.fillStyle = '#ffffff'; g.font = '40px Lilita'; g.textAlign = 'center'; g.fillText('AMOUR À PARIS', 256, 360); tvTex.needsUpdate = true; };
  // dream cloud (3D) above the bed: hearts + a little tower inside
  const dream = new THREE.Group(); dream.position.set(-1.7, 2.45, -2.55); G.add(dream);
  { const D = new Batch(dream, { cast: false }), wm = new THREE.MeshToonMaterial({ color: '#ffffff', emissive: '#9aa4d8' }); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; D.add(wm, new THREE.IcosahedronGeometry(0.32 + (i % 3) * 0.06, 1), Math.cos(a) * 0.55, Math.sin(a) * 0.3, 0); } D.add(wm, new THREE.IcosahedronGeometry(0.42, 1), 0, 0, 0.05);
    for (let i = 0; i < 3; i++) D.add(wm, new THREE.IcosahedronGeometry(0.08 + i * 0.04, 1), -0.35 + i * 0.12, -0.55 + i * 0.13, 0.3); D.done();
    const mini = new THREE.Group(); mini.position.set(0, -0.18, 0.42); dream.add(mini); eiffel(mini, toon('#9a6f4a'), [], 0.0034); dream.userData.mini = mini; }
  const fish = new THREE.Group(); G.add(fish); { const bowl = mesh(fish, new THREE.SphereGeometry(0.17, 16, 12), new THREE.MeshToonMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.4 }), -3.78, 2.08, 0.75, { cast: false }); bowl.userData.ndSkip = false; }
  const fishM = mesh(G, new THREE.SphereGeometry(0.045, 10, 8), toon('#ff8a3d'), -3.78, 2.06, 0.75, { cast: false }); fishM.scale.set(1.5, 1, 0.7);
  const update = (f, Wd) => {
    const t = f / 30; drawTV(f);
    const hotel = !!Wd.hotel; win.children[win.children.length - 1].material = hotel ? (Math.sin(t * 9) > -0.3 ? vHotel : vHotelOff) : vNight;
    dream.visible = (Wd.dream || 0) > 0.01; const ds = Wd.dream || 0; dream.scale.setScalar(Math.max(0.001, ds * 0.75)); dream.position.y = 2.45 + 0.05 * Math.sin(t * 2); dream.rotation.z = 0.05 * Math.sin(t * 1.3); dream.userData.mini.rotation.y = t * 0.8;
    const lv = Wd.jar ?? 0.3; coinsIn.scale.y = Math.max(0.01, 0.4 * lv); coinsIn.position.y = 0.2 * lv;
    hh.rotation.z = -t * 0.5; mh.rotation.z = -t * 6; fishM.position.set(-3.78 + Math.cos(t * 2) * 0.08, 2.06 + 0.02 * Math.sin(t * 3), 0.75 + Math.sin(t * 2) * 0.08); fishM.rotation.y = -t * 2;
    pig.rotation.z = Wd.pigWobble ? 0.15 * Math.sin(t * 25) * Math.max(0, 1 - Wd.pigWobble) : 0;
  };
  return { group: G, update, O: [-400, 0, 0] };
}

export function buildMetro({ scene }) {
  const G = new THREE.Group(); G.position.set(400, 0, 0); scene.add(G); const R = rng(9);
  const tile = texM(tiles(5)); const B = new Batch(G, { cast: false });
  B.add(texM(checker('#c9c3b6', '#b3ad9f', 4)), tbox(5.6, 0.4, 80, 1.2), -2.8, -0.2, 0); B.box(toon('#f4f1e6'), 0.35, 0.42, 80, -0.15, -0.19, 0); B.box(toon('#f2c14e'), 0.45, 0.02, 80, -0.65, 0.01, 0);
  B.add(toon('#4a4540'), tbox(6, 0.3, 80, 2), 3, -1.35, 0); for (const x of [1.9, 3.3]) B.box(toon('#8e939c'), 0.12, 0.16, 80, x, -1.12, 0); for (let z = -40; z < 40; z += 0.8) B.box(toon('#5a4636'), 2.2, 0.1, 0.25, 2.6, -1.18, z);
  B.add(tile, tbox(0.3, 4.4, 80, 1.2), 5.9, 0.95, 0); B.add(tile, tbox(0.3, 3.2, 80, 1.2), -5.75, 1.6, 0);
  const vault = new THREE.CylinderGeometry(5.9, 5.9, 80, 32, 1, true, -Math.PI / 2, Math.PI); vault.rotateX(Math.PI / 2); vault.rotateZ(-Math.PI / 2);
  { const uv = vault.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 15, uv.getY(i) * 66); }
  const vm = mesh(G, vault, tile, 0.05, 3.15, 0, { cast: false }); vm.material = tile.clone(); vm.material.side = THREE.DoubleSide; vm.material.map = tile.map.clone(); vm.material.map.needsUpdate = true;
  for (let z = -36; z < 40; z += 6) B.box(glow('#fff5d6'), 0.25, 0.12, 3.2, 0.2, 8.95, z);
  // orange seats along the back wall + bins
  for (let z = -30; z < 30; z += 7) { for (let i = 0; i < 4; i++) { const zz = z + i * 0.55; B.box(toon('#ff8a1f'), 0.45, 0.07, 0.48, -5.2, 0.48, zz); B.box(toon('#ff8a1f'), 0.07, 0.5, 0.48, -5.45, 0.78, zz); } B.box(toon('#8e939c'), 0.4, 0.06, 2.2, -5.25, 0.44, z + 0.8); B.box(toon('#8e939c'), 0.08, 0.44, 0.08, -5.2, 0.22, z + 0.8); }
  B.cyl(toon('#2f6d4a'), 0.25, 0.22, 0.75, -4.6, 0.38, -2.5, 12);
  B.done();
  // station plates + ads + exit sign
  for (const z of [-18, 0, 18]) { sign(G, ['CHÂTELET'], 5.72, 2.1, z, 3.2, 0.6, { ry: -Math.PI / 2, bg: '#1d3c8a', fg: '#ffffff', border: '#ffffff', d: 0.04 }); sign(G, ['CHÂTELET'], -5.57, 2.4, z + 6, 2.4, 0.45, { ry: Math.PI / 2, bg: '#1d3c8a', fg: '#ffffff', border: '#ffffff', d: 0.04 }); }
  poster(G, 'EAU DE', 'TOILETTE · PARIS', '#2f6d4a', '#fbf3dc', 'bottle', 5.72, 2.4, -7, 1.6, 2.2, -Math.PI / 2);
  poster(G, 'PARIS', 'TOUT SOURIRE!', '#ffd23f', '#c0392b', 'heart', 5.72, 2.4, 7.5, 1.6, 2.2, -Math.PI / 2);
  poster(G, 'VISITEZ', 'LA TOUR EIFFEL', '#5fb7e6', '#1d3c6e', 'eiffel', -5.57, 1.8, -4.5, 1.1, 1.5, Math.PI / 2);
  const sortie = sign(G, ['SORTIE →'], -1.6, 3.6, 3, 1.6, 0.42, { bg: '#ffd23f', fg: '#1f2a44', border: '#1f2a44', d: 0.06 }); mesh(G, new THREE.CylinderGeometry(0.02, 0.02, 2, 4), toon('#2b2630'), -1.6, 4.8, 3);
  // train
  const train = new THREE.Group(); G.add(train); { const T = new Batch(train); const body = toon('#f4f1ea'), band = toon('#2f6db5'), glass = toon('#2b3a52');
    T.box(body, 2.7, 2.9, 44, 0, 1.45, 0); T.box(band, 2.74, 0.5, 44, 0, 0.95, 0); T.box(toon('#3a3f4b'), 2.4, 0.5, 44, 0, -0.05, 0);
    for (let z = -20; z < 22; z += 2.2) for (const s of [-1, 1]) T.box(glass, 0.06, 0.9, 1.4, s * 1.37, 1.95, z);
    for (let z = -16; z < 20; z += 8) T.box(toon('#9fb3c8'), 0.08, 2.2, 1.5, -1.38, 1.25, z);
    T.box(glass, 2.2, 1.0, 0.06, 0, 2.0, -22.03); T.sph(glow('#fff6c8'), 0.16, -0.8, 0.8, -22.05); T.sph(glow('#fff6c8'), 0.16, 0.8, 0.8, -22.05); T.box(toon('#c0392b'), 2.6, 0.3, 0.1, 0, 2.75, -22.03);
    for (let z = -20; z < 22; z += 4) for (const s of [-1, 1]) T.cyl(toon('#2b2630'), 0.38, 0.38, 0.25, s * 1.0, -0.2, z, 12, 0, 0, Math.PI / 2); T.done(); }
  train.position.set(2.6, -0.6, -80);
  // puddle that stinks + rat
  const pud = mesh(G, new THREE.CylinderGeometry(0.7, 0.7, 0.02, 24), toon('#9cbf5a'), -2.2, 0.01, -1.5, { cast: false }); pud.scale.z = 0.6;
  const rat = new THREE.Group(); G.add(rat); { const r_ = new Batch(rat), rm = toon('#7d7a86'); r_.sph(rm, 0.12, 0, 0.1, 0, 1.6, 0.8, 0.9); r_.sph(rm, 0.07, 0.2, 0.12, 0); r_.sph(toon('#ffb3c6'), 0.035, 0.22, 0.2, 0.04); r_.sph(toon('#ffb3c6'), 0.035, 0.22, 0.2, -0.04); r_.cyl(toon('#e8a0c0'), 0.012, 0.006, 0.35, -0.3, 0.06, 0, 4, 0, 0, Math.PI / 2 - 0.2); r_.done(); }
  const update = (f, Wd) => { const t = f / 30;
    const tz = Wd.train == null ? -80 : Wd.train; train.position.z = tz; train.visible = tz > -70 && tz < 70;
    rat.position.set(3.2, -1.18, ((t * 2.4) % 30) - 15); rat.rotation.y = -Math.PI / 2;
    sortie.rotation.z = 0.04 * Math.sin(t * 1.3);
  };
  return { group: G, update, O: [400, 0, 0] };
}

export function buildWard({ scene }) {
  const G = new THREE.Group(); G.position.set(800, 0, 0); scene.add(G); const R = rng(13);
  room(G, 14, 10, 3.6, texM(checker('#eef3f0', '#a9d3c4', 8)), texM(wallpaper('#f3efe2', '#ebe5d4')), { wain: texM(tiles(6, '#bfe3d6', '#94bfb0', 64, 64)), ceil: '#f6f4ee' });
  const vDay = viewMat('day');
  for (const x of [-4, 0, 4]) windowFrame(G, x + 2, 2.1, -4.95, 1.3, 1.4, 0, vDay);
  const B = new Batch(G), iron = toon('#7fb3d5'), white = toon('#ffffff'), blanket = [toon('#5fb7e6'), toon('#ffd23f'), toon('#ff8a8a')];
  const beds = [-4.6, -0.6, 3.4];
  beds.forEach((x, i) => { const z = -3.6; B.box(white, 1.1, 0.22, 2.0, x, 0.62, z); B.box(blanket[i], 1.14, 0.1, 1.3, x, 0.76, z + 0.35); B.box(white, 0.8, 0.14, 0.4, x, 0.79, z - 0.75);
    for (const s of [-1, 1]) for (const dz of [-0.95, 0.95]) B.cyl(iron, 0.035, 0.035, 0.6, x + s * 0.52, 0.3, z + dz, 6);
    B.box(iron, 1.1, 0.05, 0.05, x, 0.5, z - 0.95); B.box(iron, 1.1, 0.05, 0.05, x, 0.5, z + 0.95); B.add(iron, new THREE.TorusGeometry(0.52, 0.035, 6, 16, Math.PI), x, 0.9, z - 1.0); B.cyl(iron, 0.035, 0.035, 0.9, x - 0.52, 0.45, z - 1.0, 6); B.cyl(iron, 0.035, 0.035, 0.9, x + 0.52, 0.45, z - 1.0, 6);
    for (const dz of [-0.95, 0.95]) for (const s of [-1, 1]) B.sph(toon('#2b2630'), 0.05, x + s * 0.52, 0.04, z + dz);
    // bedside table with flowers
    const bx = x + 1.0; B.box(toon('#e9e2d0'), 0.5, 0.6, 0.45, bx, 0.3, z - 0.6); B.cyl(toon('#7fb3d5'), 0.06, 0.05, 0.2, bx, 0.7, z - 0.6, 10); for (let k = 0; k < 4; k++) B.sph(k % 2 ? toon('#ff5f7e') : toon('#ffd23f'), 0.05, bx + Math.cos(k * 1.6) * 0.06, 0.86, z - 0.6 + Math.sin(k * 1.6) * 0.06);
    B.cyl(toon('#ffffff'), 0.04, 0.04, 0.1, bx + 0.15, 0.65, z - 0.5, 8);
  });
  // curtains between beds, IV stand, wheelchair, nurse cart
  for (const x of [-2.6, 1.4]) { B.cyl(toon('#c9c6bd'), 0.02, 0.02, 2.2, x, 3.0, -3.6, 4, Math.PI / 2); for (let k = 0; k < 6; k++) B.box(toon('#f4a0c0'), 0.06, 2.0, 0.35, x + (k % 2) * 0.05, 1.95, -4.4 + k * 0.32); }
  B.cyl(toon('#c9c6bd'), 0.02, 0.02, 1.9, -5.3, 0.95, -2.2, 6); B.box(toon('#c9c6bd'), 0.5, 0.03, 0.03, -5.3, 1.85, -2.2); B.add(new THREE.MeshToonMaterial({ color: '#cfeaf5' }), new THREE.SphereGeometry(0.1, 10, 8), -5.1, 1.7, -2.2, 0, 0, 0, 0.8, 1.3, 0.5);
  B.cyl(toon('#4a4f5c'), 0.32, 0.32, 0.05, 5.6, 0.32, 1.6, 18, Math.PI / 2, 0.3); B.cyl(toon('#4a4f5c'), 0.32, 0.32, 0.05, 5.6, 0.32, 2.2, 18, Math.PI / 2, 0.3); B.box(toon('#2f6db5'), 0.5, 0.06, 0.5, 5.6, 0.5, 1.9); B.box(toon('#2f6db5'), 0.06, 0.5, 0.5, 5.85, 0.75, 1.9);
  B.box(white, 0.9, 0.05, 0.5, -5.8, 0.9, 1.2); B.box(white, 0.9, 0.05, 0.5, -5.8, 0.5, 1.2); for (const dx of [-0.4, 0.4]) for (const dz of [-0.2, 0.2]) B.box(toon('#c9c6bd'), 0.04, 0.9, 0.04, -5.8 + dx, 0.45, 1.2 + dz);
  B.cyl(toon('#d6413a'), 0.05, 0.05, 0.15, -5.9, 1.0, 1.2, 8); B.cyl(toon('#5fb7e6'), 0.05, 0.05, 0.15, -5.7, 1.0, 1.1, 8);
  B.cyl(toon('#c56b4a'), 0.28, 0.22, 0.5, 6.4, 0.25, -4.3, 12); B.add(toon('#5f9a3e'), new THREE.IcosahedronGeometry(0.5, 1), 6.4, 0.95, -4.3);
  for (let x = -5; x <= 5; x += 5) B.box(glow('#fdfaf0'), 1.6, 0.06, 0.4, x, 3.5, -1);
  // door on the left wall + PSYCHIATRIE sign
  B.box(toon('#7fb3d5'), 0.1, 2.3, 1.3, -6.95, 1.15, 2.4); B.box(toon('#fbf8f0'), 0.14, 2.5, 0.12, -6.95, 1.25, 1.72); B.box(toon('#fbf8f0'), 0.14, 2.5, 0.12, -6.95, 1.25, 3.08); B.box(toon('#fbf8f0'), 0.14, 0.12, 1.5, -6.95, 2.45, 2.4);
  B.cyl(toon('#2b3a52'), 0.2, 0.2, 0.12, -6.94, 1.65, 2.4, 16, 0, 0, Math.PI / 2); B.add(toon('#c9c6bd'), new THREE.TorusGeometry(0.2, 0.04, 6, 16), -6.88, 1.65, 2.4, 0, Math.PI / 2, 0);
  B.done();
  const psy = sign(G, ['PSYCHIATRIE'], -6.85, 3.0, 2.4, 2.6, 0.5, { ry: Math.PI / 2, bg: '#1d6b4a', fg: '#ffffff', border: '#ffffff', d: 0.06 });
  const psy2 = sign(G, ['SERVICE DE', 'PSYCHIATRIE'], 0.0, 3.05, -4.94, 3.0, 0.7, { bg: '#1d6b4a', fg: '#ffffff', border: '#ffffff', d: 0.06 });
  sign(G, ['CHAMBRE 12'], 6.9, 2.4, -1, 1.2, 0.3, { ry: -Math.PI / 2, bg: '#ffffff', fg: '#1d6b4a', border: '#1d6b4a', d: 0.03 });
  poster(G, 'CALME', 'RESPIREZ', '#a9d6ea', '#1d3c6e', 'heart', 6.93, 1.7, 0.6, 0.8, 1.1, -Math.PI / 2);
  const clock = new THREE.Group(); clock.position.set(6.93, 2.6, -2.8); clock.rotation.y = -Math.PI / 2; G.add(clock); mesh(clock, new THREE.CylinderGeometry(0.3, 0.3, 0.05, 28), toon('#fbf8f0'), 0, 0, 0, { rx: Math.PI / 2 }); mesh(clock, new THREE.TorusGeometry(0.3, 0.04, 6, 28), toon('#2b2630'), 0, 0, 0.02);
  const hand = mesh(clock, new THREE.BoxGeometry(0.02, 0.24, 0.02), toon('#d6413a'), 0, 0, 0.05); hand.geometry.translate(0, 0.11, 0);
  const update = (f) => { hand.rotation.z = -f / 30 * Math.PI / 2; };
  return { group: G, update, O: [800, 0, 0], beds };
}

export function buildOffice({ scene }) {
  const G = new THREE.Group(); G.position.set(1100, 0, 0); scene.add(G);
  room(G, 8, 7, 3.3, texM(wood(17, 24, 40)), texM(wallpaper('#d9c9a6', '#cdbb94', 3)), { wain: toon('#8a5a34') });
  windowFrame(G, 1.2, 1.9, -3.45, 1.8, 1.4, 0, viewMat('day'));
  const B = new Batch(G), desk = toon('#7a4a2a');
  B.box(desk, 2.4, 0.08, 1.1, 0, 0.8, -1.0); B.box(desk, 0.5, 0.76, 1.0, -0.9, 0.38, -1.0); B.box(desk, 0.5, 0.76, 1.0, 0.9, 0.38, -1.0); B.box(toon('#b0784a'), 0.4, 0.12, 0.02, -0.9, 0.55, -0.49); B.box(toon('#b0784a'), 0.4, 0.12, 0.02, 0.9, 0.55, -0.49);
  // CRT computer
  B.box(toon('#e7dcc0'), 0.55, 0.45, 0.5, 0.7, 1.07, -1.2); B.box(toon('#1f3a2a'), 0.4, 0.3, 0.02, 0.7, 1.1, -0.94); B.box(toon('#e7dcc0'), 0.6, 0.08, 0.5, 0.7, 0.88, -1.2); B.box(toon('#e7dcc0'), 0.5, 0.03, 0.18, 0.7, 0.85, -0.75);
  // rotary phone, files, lamp, nameplate, mug
  B.box(toon('#c0392b'), 0.26, 0.1, 0.2, -0.75, 0.89, -1.15); B.cyl(toon('#c0392b'), 0.05, 0.05, 0.32, -0.75, 0.98, -1.15, 8, 0, 0, Math.PI / 2); B.cyl(toon('#f4f1e6'), 0.07, 0.07, 0.02, -0.75, 0.95, -1.08, 14, Math.PI / 2 - 0.4);
  for (let i = 0; i < 5; i++) B.box(toon(['#f2c14e', '#5fb7e6', '#ff8a8a', '#9bd16a', '#f4f1e6'][i]), 0.32, 0.03, 0.24, -0.25 + (i % 2) * 0.02, 0.86 + i * 0.03, -1.05);
  B.cyl(toon('#2f6d4a'), 0.12, 0.14, 0.03, 1.05, 0.85, -0.7, 12); B.beam(toon('#2f6d4a'), [1.05, 0.85, -0.7], [1.0, 1.2, -0.85], 0.03); B.add(toon('#2f6d4a'), new THREE.ConeGeometry(0.13, 0.15, 12, 1, true), 1.0, 1.22, -0.85, 0.4);
  B.cyl(toon('#ffffff'), 0.05, 0.045, 0.1, -0.4, 0.89, -0.65, 10);
  // chair, bookshelf, filing cabinet, coat rack, plant
  B.box(toon('#3a2a22'), 0.55, 0.08, 0.55, 0, 0.5, -1.9); B.box(toon('#3a2a22'), 0.55, 0.7, 0.08, 0, 0.9, -2.2);
  B.box(toon('#8a5a34'), 0.4, 2.4, 1.8, 3.75, 1.2, 1.2); for (let k = 0; k < 4; k++) { B.box(toon('#6a4428'), 0.42, 0.04, 1.8, 3.73, 0.4 + k * 0.55, 1.2); for (let i = 0; i < 9; i++) B.box(toon(['#c0392b', '#2f6db5', '#f2c14e', '#3fa7a0', '#8e6bd6', '#1d3c6e'][(i + k) % 6]), 0.3, 0.36 + (i * 7 % 5) * 0.03, 0.12, 3.68, 0.6 + k * 0.55, 0.45 + i * 0.17); }
  B.box(toon('#8e939c'), 0.6, 1.3, 0.6, -3.5, 0.65, -2.8); for (let k = 0; k < 3; k++) B.box(toon('#c9c6bd'), 0.25, 0.04, 0.02, -3.5, 0.3 + k * 0.42, -2.49);
  B.cyl(toon('#3a2a22'), 0.03, 0.03, 1.8, 3.4, 0.9, -2.9, 6); B.sph(toon('#c79a5b'), 0.25, 3.4, 1.55, -2.85, 1, 1.4, 0.6);
  B.cyl(toon('#c56b4a'), 0.25, 0.2, 0.45, -3.4, 0.23, 2.8, 12); B.add(toon('#5f9a3e'), new THREE.IcosahedronGeometry(0.45, 1), -3.4, 0.85, 2.8);
  B.box(glow('#fdfaf0'), 1.6, 0.06, 0.4, 0, 3.25, 0);
  B.done();
  const cal = sign(G, ['1986', 'MAI'], -1.4, 2.0, -3.44, 0.9, 1.0, { bg: '#fbf8ee', fg: '#c0392b', border: '#1d3c6e', d: 0.03 });
  poster(G, 'CERVEAU', 'ANATOMIE', '#f6e7d0', '#7a2230', 'heart', -2.7, 2.0, -3.44, 0.8, 1.1, 0);
  const plate = sign(G, ['PSYCHIATRE'], 0, 0.95, -0.42, 0.5, 0.12, { bg: '#e5c158', fg: '#3a2a22', border: '#3a2a22', d: 0.04 });
  // chalkboard on the left wall: text revealed on cue
  const board = new THREE.Group(); board.position.set(-3.92, 1.85, 0.5); board.rotation.y = Math.PI / 2; G.add(board);
  mesh(board, new THREE.BoxGeometry(2.05, 1.5, 0.06), toon('#8a5a34'), 0, 0, -0.02);
  const [bc_, bg_] = cv(1024, 720); const btex = tex(bc_); const bface = plane(board, 1.9, 1.35, toon('#ffffff', { map: btex }), 0, 0, 0.02);
  const drawBoard = (k) => { const g = bg_; g.fillStyle = '#2c4a3a'; g.fillRect(0, 0, 1024, 720); g.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 30; i++) g.fillRect((i * 97) % 1024, (i * 61) % 720, 120, 18);
    const n = Math.floor(k * 13 + 0.001); g.fillStyle = '#f4f1e6'; g.font = '200px Lilita'; g.textAlign = 'left';
    const l1 = 'PARIS', l2 = 'SYNDROME', w1 = g.measureText(l1).width, w2 = g.measureText(l2).width;
    g.fillText(l1.slice(0, Math.min(5, n)), 512 - w1 / 2, 270); if (n > 5) g.fillText(l2.slice(0, n - 5), 512 - w2 / 2, 500);
    if (k >= 1) { g.strokeStyle = '#ffd23f'; g.lineWidth = 12; g.beginPath(); g.moveTo(512 - w2 / 2, 540); g.quadraticCurveTo(512, 570, 512 + w2 / 2, 535); g.stroke(); g.font = '64px Lilita'; g.fillStyle = '#ffd23f'; g.textAlign = 'center'; g.fillText('dizzy · panic · visions', 512, 650); }
    btex.needsUpdate = true; };
  drawBoard(0); let lastK = -1;
  const update = (f, Wd) => { const k = Wd.board ?? 0; const kq = Math.round(k * 40) / 40; if (kq !== lastK) { drawBoard(kq); lastK = kq; } };
  return { group: G, update, O: [1100, 0, 0] };
}
