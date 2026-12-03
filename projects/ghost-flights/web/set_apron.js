// APRON: Frankfurt at 6 a.m. in falling snow. Terminal (facade z=-40), our plane parked nose-in at (0,0,-16.5) facing -z,
// jet bridge along x at z=-25 (floor y=2.8) to the plane's left front door (x≈-2.2), runway along x at z 35..65, fence at z=92.
import { THREE, P, toon, C, glow, texM, add, group, inst, box, tbox, rbox, cyl, sph, cv, hsl, signBoard, signTex, asphalt, snowTex, metal, tiles, carpet } from './lib3.js';
import { makePlane, makeCockpit, makeSnow, lampMast, PCY } from './set_common.js';

export const JB = { y: 2.8, z: -25, x0: -18, x1: -2.6 };   // jet bridge tunnel
export const PARK = [0, 0, -16.5];

export function buildApron(root) {
  const g = group(root); g.visible = false;
  // ---- ground ----
  const groundTex = (() => { const c = asphalt(21, '#6a6e78'); const x = c.getContext('2d'); const r = P.rng(5); x.fillStyle = 'rgba(240,244,252,0.55)'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.4})`; x.beginPath(); x.ellipse(r() * 512, r() * 512, 20 + r() * 60, 10 + r() * 30, 0, 0, 7); x.fill(); } for (let k = 0; k < 6; k++) { x.strokeStyle = 'rgba(90,96,110,0.35)'; x.lineWidth = 10; x.beginPath(); x.moveTo(0, 60 + k * 80); x.bezierCurveTo(170, 40 + k * 80, 340, 100 + k * 80, 512, 60 + k * 80); x.stroke(); } return c; })();
  add(g, new THREE.PlaneGeometry(1600, 1600), toon({ map: P.tex(groundTex, 60, 60) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  // snowy fields beyond the runway / left and right
  const snowM = toon({ map: P.tex(snowTex(3), 40, 40) });
  add(g, new THREE.PlaneGeometry(1600, 700), snowM, 0, 0.02, 450, { rx: -Math.PI / 2, cast: false });
  add(g, new THREE.PlaneGeometry(1600, 14), snowM, 0, 0.03, 75, { rx: -Math.PI / 2, cast: false });
  add(g, new THREE.PlaneGeometry(1600, 8), snowM, 0, 0.03, 26, { rx: -Math.PI / 2, cast: false });
  // runway: markings texture
  const rwTex = (() => { const [c, x] = cv(2048, 256); x.fillStyle = '#4f535c'; x.fillRect(0, 0, 2048, 256); const r = P.rng(9); for (let i = 0; i < 3000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.07)'; x.fillRect(r() * 2048, r() * 256, 3, 2); }
    x.fillStyle = '#f4f4f0'; for (let i = 0; i < 2048; i += 128) x.fillRect(i, 124, 70, 8); x.fillRect(0, 8, 2048, 5); x.fillRect(0, 243, 2048, 5);
    for (let i = 0; i < 2048; i += 16) { x.fillStyle = 'rgba(240,246,255,0.5)'; x.fillRect(i + r() * 10, r() * 256, 12, 3); } return c; })();
  add(g, new THREE.PlaneGeometry(800, 30), toon({ map: P.tex(rwTex, 4, 1) }), 0, 0.04, 50, { rx: -Math.PI / 2, cast: false });
  // threshold piano keys + number
  const thr = group(g, -120, 0.05, 50); for (let i = 0; i < 8; i++) add(thr, box(9, 0.02, 1.4), C('#f4f4f0'), 0, 0, -11 + i * 3.1, { cast: false });
  { const [c, x] = cv(256, 256); x.fillStyle = '#f4f4f0'; x.font = '200px "Lilita One"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('07', 128, 128); const t = P.tex(c); add(thr, new THREE.PlaneGeometry(10, 10), new THREE.MeshToonMaterial({ map: t, transparent: true, alphaTest: 0.5 }), 14, 0.01, 0, { rx: -Math.PI / 2, rz: -Math.PI / 2, cast: false }); }
  // taxiway yellow line + lead-in line to the stand
  add(g, box(800, 0.02, 0.3), C('#f2c418'), 0, 0.05, 20, { cast: false });
  add(g, box(0.3, 0.02, 40), C('#f2c418'), 0, 0.05, 0, { cast: false });
  for (const x of [-46, 46]) add(g, box(0.3, 0.02, 40), C('#f2c418'), x, 0.05, 0, { cast: false });
  // runway lights (edge + centre) — blink handled in update
  const edge = []; for (let x = -390; x <= 390; x += 15) for (const z of [35.5, 64.5]) edge.push([x, 0.25, z]);
  const edgeM = glow('#fff3c0'); inst(g, cyl(0.12, 0.12, 0.3, 8), C('#30343c'), edge.map((e) => [e[0], 0.15, e[2]]), { cast: false });
  const edgeL = inst(g, sph(0.16, 8, 6), edgeM, edge, { cast: false, noink: true });
  const cl = []; for (let x = -390; x <= 390; x += 10) cl.push([x, 0.06, 50]); inst(g, cyl(0.15, 0.15, 0.03, 8), glow('#9fd4ff'), cl, { cast: false, noink: true });
  const twl = []; for (let x = -390; x <= 390; x += 12) twl.push([x, 0.15, 21]); inst(g, sph(0.13, 8, 6), glow('#4aa3ff'), twl, { cast: false, noink: true });
  // snowbanks along the runway (lumpy)
  const banks = []; const rb = P.rng(33); for (let x = -390; x <= 390; x += 6) for (const z of [30, 70]) banks.push([x + rb() * 3, 0.1, z + (rb() - 0.5) * 2, rb() * 3, 3 + rb() * 2, 0.6 + rb() * 0.6, 1.4 + rb()]);
  inst(g, sph(1, 12, 8), toon({ color: '#f4f8ff' }), banks, { cast: false });

  // ---- terminal ----
  const T = group(g, 0, 0, -52);
  const termW = 150;
  add(T, tbox(termW, 16, 24, 3), toon({ map: P.tex(tiles(5, [210, 8, 82], 64), 1, 1) }), 0, 8, 0);
  // glass curtain wall (warm lit interior) on the apron side z=+12
  const glassTex = (() => { const [c, x] = cv(1024, 256); const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#ffe1a0'); gr.addColorStop(1, '#ffb866'); x.fillStyle = gr; x.fillRect(0, 0, 1024, 256);
    const r = P.rng(4); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(120,70,40,${0.15 + r() * 0.2})`; const px = r() * 1024; x.fillRect(px, 150 + r() * 60, 8 + r() * 30, 106); } // silhouettes/shops
    for (let i = 0; i < 12; i++) { x.fillStyle = 'rgba(255,255,255,0.5)'; x.fillRect(i * 90 + 20, 20, 50, 16); } return c; })();
  add(T, new THREE.PlaneGeometry(termW - 4, 11), new THREE.MeshBasicMaterial({ map: P.tex(glassTex, 3, 1), fog: true }), 0, 6.5, 12.06, { cast: false });
  const mull = []; for (let x = -termW / 2 + 2; x <= termW / 2 - 2; x += 3) mull.push([x, 6.5, 12.15]);
  inst(T, box(0.25, 11, 0.25), C('#3d4452'), mull);
  for (const y of [1.0, 4.6, 8.2, 12.0]) add(T, box(termW - 4, 0.3, 0.3), C('#3d4452'), 0, y, 12.15);
  // roof overhang + snow on roof
  add(T, box(termW + 4, 0.8, 30), C('#d5d9e0'), 0, 16.4, 1.5);
  add(T, box(termW + 3, 0.5, 29), toon({ color: '#f8fbff' }), 0, 17.0, 1.5, { cast: false });
  for (let i = 0; i < 20; i++) add(T, sph(1.2, 10, 6), toon({ color: '#ffffff' }), -termW / 2 + 4 + i * 7.6, 17.2, 15.6, { s: [3, 0.5, 1], cast: false });
  // icicles
  const ic = []; const ri = P.rng(2); for (let x = -termW / 2; x < termW / 2; x += 0.9) ic.push([x, 15.5 - ri() * 0.3, 16.5, 0, 0.6 + ri() * 0.8, 1 + ri() * 1.5, 0.6 + ri() * 0.8, Math.PI]);
  inst(T, new THREE.ConeGeometry(0.08, 0.6, 5), toon({ color: '#d8ecff' }), ic, { cast: false });
  // FRANKFURT letters on the roof (glowing)
  const name = signBoard(T, [{ t: 'FRANKFURT', c: '#ffe08a' }], 30, 4.2, 0, 19.8, 6, 0, { bg: '#16213b', border: '#0d1322', bw: 10, emissive: 0.85, round: 30 });
  for (const s of [-1, 1]) add(T, box(0.3, 2.5, 0.3), C('#3d4452'), s * 12, 18.2, 6);
  // big clock above the glass
  const clock = group(T, 30, 12.6, 12.4);
  add(clock, cyl(2.3, 2.3, 0.4, 40), C('#2b2f3d'), 0, 0, 0, { rx: Math.PI / 2 });
  const clockFace = (() => { const [c, x] = cv(512, 512); x.fillStyle = '#fffaf0'; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill(); x.fillStyle = '#2b2f3d'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.save(); x.translate(256 + Math.sin(a) * 200, 256 - Math.cos(a) * 200); x.rotate(a); x.fillRect(-8, -26, 16, 52); x.restore(); } x.font = '60px "Lilita One"'; x.textAlign = 'center'; x.fillText('6', 256, 420); x.fillText('12', 256, 130); return c; })();
  add(clock, new THREE.CircleGeometry(2.1, 40), new THREE.MeshBasicMaterial({ map: P.tex(clockFace) }), 0, 0, 0.21, { cast: false });
  const hourH = group(clock, 0, 0, 0.3), minH = group(clock, 0, 0, 0.36);
  add(hourH, box(0.22, 1.2, 0.08), C('#2b2f3d'), 0, 0.5, 0); add(minH, box(0.14, 1.8, 0.08), C('#c8323a'), 0, 0.8, 0); add(clock, cyl(0.15, 0.15, 0.2, 12), C('#2b2f3d'), 0, 0, 0.4, { rx: Math.PI / 2 });
  // gate number signs
  for (const [x, n] of [[-10, 'A12'], [-46, 'A11'], [46, 'A13']]) signBoard(T, [{ t: n, c: '#ffffff' }], 3.2, 1.4, x, 14.2, 12.35, 0, { bg: '#1b7f86', border: '#0d3e42', bw: 16, emissive: 0.4, round: 16 });

  // ---- control tower ----
  const tw = group(g, 70, 0, -95);
  add(tw, cyl(2.2, 3.2, 38, 16), C('#d9dde4'), 0, 19, 0);
  add(tw, cyl(5.5, 4.2, 4.5, 16), C('#2a3550'), 0, 40, 0); add(tw, cyl(5.3, 5.3, 3.0, 16), glow('#9fe0ff'), 0, 40.3, 0, { noink: false });
  add(tw, cyl(6.2, 6.2, 0.8, 16), C('#d9dde4'), 0, 42.8, 0); add(tw, cyl(0.15, 0.15, 6, 6), C('#8a909c'), 0, 46, 0); const twBeacon = add(tw, sph(0.4, 8, 6), glow('#ff3b30'), 0, 49.2, 0, { noink: true });

  // ---- our parked plane + other parked planes ----
  const plane = makePlane('ours'); plane.position.set(...PARK); plane.rotation.y = Math.PI; g.add(plane);
  const others = [];
  for (const [x, liv] of [[-46, 'other'], [46, 'purple']]) { const p = makePlane(liv); p.position.set(x, 0, -16.5); p.rotation.y = Math.PI; g.add(p); others.push(p); }
  // runway plane (takeoff shots)
  const rwPlane = makePlane('ours', { lit: false }); g.add(rwPlane); rwPlane.visible = false;

  // ---- jet bridge (to the left front door) ----
  const JBg = group(g); const jbM = toon({ map: P.tex(metal(7, '#c3c8d0'), 4, 1) }), jbDark = C('#4a505c');
  const L = JB.x1 - JB.x0, cxj = (JB.x0 + JB.x1) / 2, fy = JB.y;
  add(JBg, tbox(L, 0.25, 2.8, 1), C('#5b6270'), cxj, fy - 0.125, JB.z);                       // floor slab
  add(JBg, tbox(L, 0.02, 2.4, 1), toon({ map: P.tex(carpet(12, '#3c4f7a', '#30416a', '#c9a646'), 6, 1) }), cxj, fy + 0.01, JB.z, { cast: false });
  add(JBg, tbox(L, 0.25, 2.8, 1), jbM, cxj, fy + 2.75, JB.z);                                    // roof
  add(JBg, box(L, 0.15, 2.9), toon({ color: '#ffffff' }), cxj, fy + 2.95, JB.z, { cast: false }); // snow on roof
  for (const s of [-1, 1]) {
    add(JBg, tbox(L, 1.0, 0.12, 1), jbM, cxj, fy + 0.5, JB.z + s * 1.34);
    add(JBg, tbox(L, 0.55, 0.12, 1), jbM, cxj, fy + 2.35, JB.z + s * 1.34);
    for (let x = JB.x0; x <= JB.x1 + 0.01; x += 1.4) add(JBg, box(0.14, 1.1, 0.16), jbDark, x, fy + 1.55, JB.z + s * 1.34);
    add(JBg, new THREE.PlaneGeometry(L, 1.1), new THREE.MeshBasicMaterial({ color: '#a9d2ff', transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }), cxj, fy + 1.55, JB.z + s * 1.34, { cast: false, noink: true });
    // handrail
    add(JBg, cyl(0.03, 0.03, L, 8), C('#c9a646'), cxj, fy + 0.95, JB.z + s * 1.22, { rz: Math.PI / 2, cast: false });
  }
  // ceiling lights inside
  const jbl = []; for (let x = JB.x0 + 1; x < JB.x1; x += 2) jbl.push([x, fy + 2.6, JB.z]); inst(JBg, box(0.9, 0.04, 0.4), glow('#fff2d0'), jbl, { cast: false, noink: true });
  // cab at the door end + bellows
  add(JBg, rbox(1.2, 3.0, 3.2, 0.1), jbDark, JB.x1 + 0.2, fy + 1.4, JB.z, { cast: false });
  // the door opening (bright cabin glow) at the end of the tunnel
  add(JBg, box(0.06, 2.0, 1.0), glow('#fff4d8'), JB.x1 - 0.05, fy + 1.0, JB.z, { noink: true }); for (const s of [-1, 1]) add(JBg, box(0.12, 2.3, 0.6), C('#d9dde4'), JB.x1 - 0.1, fy + 1.15, JB.z + s * 0.8); add(JBg, box(0.12, 0.4, 2.2), C('#d9dde4'), JB.x1 - 0.1, fy + 2.2, JB.z);
  // rotunda + fixed link to terminal
  add(JBg, cyl(2.0, 2.0, 3.2, 20), jbM, JB.x0 - 1.5, fy + 1.4, JB.z);
  add(JBg, tbox(3, 3.0, 13, 1), jbM, JB.x0 - 1.5, fy + 1.4, JB.z - 8.5);
  // support leg + wheels
  const leg = group(JBg, -8, 0, JB.z); add(leg, box(0.4, fy, 0.4), C('#7d8594'), -0.8, fy / 2, 0); add(leg, box(0.4, fy, 0.4), C('#7d8594'), 0.8, fy / 2, 0); add(leg, box(2.4, 0.5, 1.2), C('#f2b733'), 0, 0.6, 0);
  for (const s of [-1, 1]) add(leg, cyl(0.45, 0.45, 0.4, 14), C('#1f2128'), s * 0.8, 0.45, 0.8, { rx: Math.PI / 2 });
  signBoard(JBg, [{ t: 'GATE A12', c: '#ffffff' }], 3.2, 0.7, cxj, fy + 2.1, JB.z + 1.42, 0, { bg: '#1b7f86', border: '#0d3e42', bw: 12, round: 12 });
  // calendar inside the jet bridge (flips for "tomorrow")
  const cal = group(JBg, -11.0, fy + 1.75, JB.z - 1.27); add(cal, box(0.7, 0.85, 0.04), C('#2b2f3d'), 0, 0, 0);
  const calPage = add(cal, new THREE.PlaneGeometry(0.62, 0.7), toon({ map: signTex([{ t: 'DEC', c: '#ffffff', k: 0.6 }, { t: '13', c: '#2b1f1c', k: 1 }], { w: 512, h: 580, bg: '#fbf6e8', border: '#c8323a', bw: 26, round: 10 }) }), 0, -0.03, 0.03, { cast: false });
  const calPage2 = add(cal, new THREE.PlaneGeometry(0.62, 0.7), toon({ map: signTex([{ t: 'DEC', c: '#ffffff', k: 0.6 }, { t: '14', c: '#2b1f1c', k: 1 }], { w: 512, h: 580, bg: '#fbf6e8', border: '#c8323a', bw: 26, round: 10 }) }), 0, -0.03, 0.025, { cast: false });
  // posters along the tunnel wall (tiny jokes)
  signBoard(JBg, [{ t: 'FLY WITH US!', c: '#1f3a66' }, { t: '(PLENTY OF ROOM)', c: '#c8323a', k: 0.6 }], 1.3, 0.8, -14.0, fy + 1.95, JB.z - 1.26, 0, { bg: '#fff3d0', border: '#1b7f86', bw: 14, round: 10 });

  // ---- ground equipment ----
  // de-icing truck (right wing side, world +x)
  const di = group(g, 13, 0, -10, -0.5);
  add(di, rbox(2.6, 1.3, 7, 0.2), C('#f08a24'), 0, 1.2, 0); add(di, rbox(2.5, 1.6, 2.2, 0.25), C('#f08a24'), 0, 2.4, 2.6); add(di, box(2.3, 0.7, 0.05), C('#2a3550'), 0, 2.7, 3.72);
  add(di, cyl(1.0, 1.0, 4, 16), C('#e8e2d4'), 0, 2.4, -1.2, { rx: Math.PI / 2 }); add(di, sph(0.25, 8, 6), glow('#ffb000'), 0, 3.35, 2.6, { noink: true });
  for (const sx of [-1, 1]) for (const z of [-2.3, 2.3]) add(di, cyl(0.6, 0.6, 0.5, 16), C('#1f2128'), sx * 1.2, 0.6, z, { rz: Math.PI / 2 });
  const boom = group(di, 0, 2.6, -2.6); add(boom, box(0.4, 0.4, 7), C('#d9dde4'), 0, 0, 3.4); boom.rotation.x = -0.75;
  const basket = group(boom, 0, 0, 7); add(basket, rbox(1.4, 1.0, 1.2, 0.1), C('#f2b733'), 0, 0.3, 0); const nozzle = add(basket, cyl(0.08, 0.05, 0.9, 8), C('#5c6470'), 0, 0.6, 0.6, { rx: 1.2 });
  signBoard(di, [{ t: 'DE-ICE', c: '#ffffff' }], 2.4, 0.6, 0, 1.4, 3.52, 0, { bg: '#c8323a', border: '#5a1410', bw: 10, round: 10, d: 0.04 });
  // fuel truck (left wing, world -x) with hose + meter
  const ft = group(g, -11, 0, -11, 0.2);
  add(ft, rbox(2.6, 2.3, 6.5, 0.6), C('#e9ecf1'), 0, 2.0, -0.6); add(ft, rbox(2.5, 1.8, 2.0, 0.25), C('#c8323a'), 0, 1.7, 3.3); add(ft, box(2.3, 0.7, 0.05), C('#2a3550'), 0, 2.1, 4.32);
  signBoard(ft, [{ t: 'JET FUEL', c: '#c8323a' }], 3.2, 0.9, 1.33, 2.2, -0.6, Math.PI / 2, { bg: '#ffffff', border: '#c8323a', bw: 14, round: 14, d: 0.04 });
  for (const sx of [-1, 1]) for (const z of [-2.8, 0.4, 3.2]) add(ft, cyl(0.6, 0.6, 0.5, 16), C('#1f2128'), sx * 1.2, 0.6, z, { rz: Math.PI / 2 });
  const hose = add(ft, cyl(0.09, 0.09, 4.2, 8), C('#1f2128'), -1.2, 2.3, -2.2, { rx: 0.9, rz: 0.5 });
  // big meter on the truck (spinning digits drawn in update)
  const meterC = cv(512, 256); const meterT = P.tex(meterC[0]); meterT.wrapS = meterT.wrapT = THREE.ClampToEdgeWrapping;
  const meter = group(ft, -1.34, 2.4, 1.0, -Math.PI / 2); add(meter, box(1.6, 0.9, 0.12), C('#2b2f3d'), 0, 0, 0); add(meter, new THREE.PlaneGeometry(1.45, 0.75), new THREE.MeshBasicMaterial({ map: meterT, fog: false }), 0, 0, 0.065, { cast: false });
  // baggage tug + empty carts
  const tug = group(g, 7, 0, 3, 0.5); add(tug, rbox(2, 1.2, 2.6, 0.2), C('#f2b733'), 0, 0.9, 0); add(tug, rbox(1.6, 0.9, 1.2, 0.15), C('#2a3550'), 0, 1.9, -0.4);
  for (const sx of [-1, 1]) for (const z of [-0.8, 0.8]) add(tug, cyl(0.45, 0.45, 0.4, 14), C('#1f2128'), sx * 1.0, 0.45, z, { rz: Math.PI / 2 });
  for (let k = 0; k < 2; k++) { const ca = group(tug, 0, 0, -3.4 - k * 3.2); add(ca, box(1.8, 0.15, 2.6), C('#5c6470'), 0, 0.7, 0); for (const sx of [-1, 1]) { add(ca, box(0.08, 1.4, 2.6), C('#8a909c'), sx * 0.9, 1.4, 0); for (const z of [-1, 1]) add(ca, cyl(0.3, 0.3, 0.3, 12), C('#1f2128'), sx * 0.7, 0.3, z, { rz: Math.PI / 2 }); } add(ca, box(1.8, 0.08, 2.6), C('#3b5aa6'), 0, 2.1, 0); }
  signBoard(tug, [{ t: 'BAGS LOADED: 0', c: '#c8323a' }], 2.4, 0.6, 0, 2.6, -3.4, 0, { bg: '#fff8e0', border: '#2b1f1c', bw: 12, round: 10 });
  // snowplough with beacon on the taxiway
  const plow = group(g, -60, 0, 18); add(plow, rbox(2.6, 2.0, 5, 0.3), C('#f2b733'), 0, 1.6, 0); add(plow, box(3.8, 1.4, 0.3), C('#e8572a'), 0, 0.8, 3.0, { ry: 0.3 }); const plowB = add(plow, sph(0.3, 8, 6), glow('#ff9a00'), 0, 2.8, 0.5, { noink: true });
  for (const sx of [-1, 1]) for (const z of [-1.6, 1.6]) add(plow, cyl(0.7, 0.7, 0.5, 14), C('#1f2128'), sx * 1.3, 0.7, z, { rz: Math.PI / 2 });
  // cones + chocks
  for (const [x, z] of [[-3, -4], [3, -4], [-17, -15], [17, -15], [2.5, -30]]) { add(g, new THREE.ConeGeometry(0.25, 0.7, 12), C('#ff6a1f'), x, 0.35, z); add(g, cyl(0.26, 0.26, 0.08, 12), C('#ffffff'), x, 0.33, z, { cast: false }); }
  // floodlight masts
  for (const [x, z] of [[-28, -4], [28, -4], [-70, -4], [70, -4]]) lampMast(g, x, z, 20);
  // toll booth "LANDING FEES" on the taxiway
  const toll = group(g, 30, 0, 14);
  add(toll, rbox(2.4, 3.0, 2.4, 0.15), C('#1b7f86'), 0, 1.5, 0); add(toll, box(2.2, 1.0, 0.05), C('#bfe0ff'), 0, 2.0, 1.21); add(toll, rbox(3.0, 0.3, 3.0, 0.1), C('#f2b733'), 0, 3.15, 0);
  signBoard(toll, [{ t: 'LANDING FEES', c: '#ffffff' }], 4.2, 1.0, 0, 4.0, 0.2, 0, { bg: '#c8323a', border: '#5a1410', bw: 14, round: 12, emissive: 0.3 });
  const barrier = group(toll, -1.3, 1.1, 1.6); add(barrier, box(0.4, 1.0, 0.4), C('#5c6470'), 0, -0.5, 0); const arm = group(barrier, 0, 0, 0); for (let i = 0; i < 6; i++) add(arm, box(1.0, 0.18, 0.12), C(i % 2 ? '#c8323a' : '#ffffff'), -0.5 - i * 1.0, 0, 0);
  const slot = add(toll, box(0.4, 0.5, 0.2), C('#2b2f3d'), 1.0, 1.4, 1.3);
  // giant cash register "AIRPORT CHARGES"
  const reg = group(g, -30, 0, -34);
  add(reg, rbox(5, 3, 4, 0.3), C('#c8323a'), 0, 2.5, 0); add(reg, rbox(5.2, 0.9, 4.6, 0.2), C('#2b2f3d'), 0, 0.5, 0.2);
  const drawer = add(reg, rbox(4.4, 0.8, 2, 0.1), C('#d9dde4'), 0, 1.4, 1.4);
  const regDispC = cv(512, 192); const regDispT = P.tex(regDispC[0]); regDispT.wrapS = regDispT.wrapT = THREE.ClampToEdgeWrapping;
  const disp = group(reg, 0, 4.6, 0.6); add(disp, box(3.4, 1.3, 0.4), C('#2b2f3d'), 0, 0, 0); add(disp, new THREE.PlaneGeometry(3.1, 1.05), new THREE.MeshBasicMaterial({ map: regDispT, fog: false }), 0, 0, 0.21, { cast: false });
  const keys = []; for (let i = 0; i < 12; i++) keys.push([-1.6 + (i % 6) * 0.64, 3.7, 1.6 - Math.floor(i / 6) * 0.6, 0]); inst(reg, rbox(0.45, 0.25, 0.45, 0.08, 1), C('#f4efe2'), keys);
  signBoard(reg, [{ t: 'AIRPORT CHARGES', c: '#ffffff' }], 5.6, 1.0, 0, 6.0, 0.6, 0, { bg: '#1f3a66', border: '#0d1322', bw: 14, round: 12, emissive: 0.3 });
  // salaries kiosk
  const kiosk = group(g, -16, 0, -2, 0.4);
  add(kiosk, rbox(3, 2.6, 2, 0.15), C('#3f8f4f'), 0, 1.3, 0); add(kiosk, box(1.6, 0.9, 0.05), C('#2b2f3d'), 0, 1.6, 1.01); add(kiosk, rbox(3.4, 0.25, 2.4, 0.1), C('#f2b733'), 0, 2.7, 0);
  signBoard(kiosk, [{ t: 'SALARIES', c: '#ffffff' }], 3.0, 0.8, 0, 3.4, 0.2, 0, { bg: '#2f9e44', border: '#0e3a1c', bw: 12, round: 12 });
  // perimeter fence (protest) at z=92
  const fence = group(g, 0, 0, 92); const posts = []; for (let x = -120; x <= 120; x += 3) posts.push([x, 1.6, 0]); inst(fence, cyl(0.06, 0.06, 3.2, 6), C('#6f7684'), posts);
  for (const y of [0.4, 1.6, 2.9]) add(fence, cyl(0.04, 0.04, 240, 6), C('#6f7684'), 0, y, 0, { rz: Math.PI / 2 });
  const mesh = []; for (let x = -120; x < 120; x += 0.5) mesh.push([x, 1.6, 0, 0, 1, 1, 1, 0, 0.6]); inst(fence, box(0.02, 3.4, 0.02), C('#9aa0ab'), mesh, { cast: false });
  signBoard(fence, [{ t: 'AIRPORT', c: '#ffffff' }, { t: 'NO ENTRY', c: '#ffe08a' }], 2.4, 1.2, -3.2, 2.0, -0.08, Math.PI, { bg: '#c8323a', border: '#5a1410', bw: 14, round: 12 });
  // crate "NOTHING" + forklift (moved in shots)
  const crate = group(g); add(crate, rbox(1.6, 1.4, 1.6, 0.06), toon({ map: P.tex(P.planks(3), 1, 1) }), 0, 0.7, 0);
  for (const s of [-1, 1]) signBoard(crate, [{ t: 'NOTHING', c: '#2b1f1c' }], 1.4, 0.5, 0, 0.75, s * 0.82, s > 0 ? 0 : Math.PI, { bg: '#f5e6c8', border: '#2b1f1c', bw: 10, round: 4, d: 0.02 });
  const fork = group(g); add(fork, rbox(1.5, 1.2, 2.4, 0.15), C('#f2b733'), 0, 0.9, 0); add(fork, box(0.1, 3, 0.1), C('#2b2f3d'), -0.5, 1.8, 1.3); add(fork, box(0.1, 3, 0.1), C('#2b2f3d'), 0.5, 1.8, 1.3); add(fork, box(1.4, 0.1, 0.08), C('#2b2f3d'), 0, 3.2, 1.3);
  const forks = group(fork, 0, 0.3, 1.4); add(forks, box(0.15, 0.08, 1.4), C('#5c6470'), -0.4, 0, 0.7); add(forks, box(0.15, 0.08, 1.4), C('#5c6470'), 0.4, 0, 0.7);
  for (const sx of [-1, 1]) for (const z of [-0.7, 0.7]) add(fork, cyl(0.4, 0.4, 0.3, 12), C('#1f2128'), sx * 0.75, 0.4, z, { rz: Math.PI / 2 });
  // cockpit (ground) — placed apart, windshield looking at the terminal (-z)
  const cockpit = makeCockpit(g, 0, 3.2, 24, 0); cockpit.visible = false;
  // golden SLOT gate over the runway (plane flies through it along x)
  const gate = group(g, 0, 0, 50); const gm = toon({ color: '#f2c14e', emissive: '#7a5200', emissiveIntensity: 0.35 });
  add(gate, new THREE.TorusGeometry(10, 0.8, 14, 48), gm, 0, 9, 0, { ry: Math.PI / 2 });
  for (let i = 0; i < 12; i++) add(gate, sph(0.45, 10, 8), glow('#fff1a0'), 0, 9 + Math.cos(i / 12 * 6.283) * 10, Math.sin(i / 12 * 6.283) * 10, { noink: true });
  signBoard(gate, [{ t: 'SLOT 07:05', c: '#8a5a00' }], 9, 2.2, 0, 21, 0, Math.PI / 2, { bg: '#ffe08a', border: '#b8861f', bw: 26, round: 30, emissive: 0.5 });
  gate.visible = false;
  // planes queued on the taxiway (z=20) facing -x
  const queue = []; ['rival', 'other', 'purple', 'rival', 'other', 'purple'].forEach((lv, i) => { const p = makePlane(lv); p.position.set(36 + i * 44, 0, 20); p.rotation.y = -Math.PI / 2; p.visible = false; g.add(p); queue.push(p); });
  // second runway plane (landing) + rival parade
  const rw2 = makePlane('other'); rw2.visible = false; g.add(rw2);
  const rivals = [0, 1, 2].map(() => { const p = makePlane('rival'); p.visible = false; g.add(p); return p; });
  // airport name swap (FRANKFURT / LONDON HEATHROW)
  const lhrSign = signBoard(T, [{ t: 'LONDON', c: '#ffffff' }, { t: 'HEATHROW', c: '#ffe08a' }], 26, 6.6, 0, 20.4, 6.1, 0, { bg: '#5b2a86', border: '#2a1040', bw: 12, emissive: 0.85, round: 40 }); lhrSign.visible = false;
  // "AIRPORT FULL" sign by the taxiway + thanks banner gantry over the runway
  const full = signBoard(g, [{ t: 'AIRPORT', c: '#ffffff' }, { t: 'FULL', c: '#ffe08a' }], 7, 4, 20, 6.5, 27, 0, { bg: '#d2302c', border: '#5a1410', bw: 30, round: 30, emissive: 0.6, posts: 4.5 });
  full.visible = false;
  const thanks = group(g, 60, 0, 50); for (const s of [-1, 1]) add(thanks, box(0.8, 22, 0.8), C('#5c6470'), 0, 11, s * 18); add(thanks, box(1, 1, 37), C('#5c6470'), 0, 22, 0);
  signBoard(thanks, [{ t: 'THANKS FOR THE SLOTS!', c: '#ffd23f' }], 30, 4.5, 0, 19, 0, -Math.PI / 2, { bg: '#1f6b4a', border: '#0d3a24', bw: 36, round: 40, emissive: 0.5 }); thanks.visible = false;
  // snow
  const snow = makeSnow(g, 1100, 0.05);
  const big = makeSnow(g, 160, 0.09);

  const update = (f, st, cam) => {
    const t = f / 30;
    snow.userData.update(f, cam, { box: 16, on: st.snow !== false, wind: st.wind });
    big.userData.update(f + 400, cam, { box: 7, on: st.snow !== false, wind: st.wind, scale: 1 });
    plane.userData.anim(f, { snow: st.wingSnow ?? 1, fan: st.parkedFan ?? 0.02 });
    plane.visible = st.parked !== false;
    for (const o of others) o.userData.anim(f, { snow: 1, fan: 0.01 });
    rwPlane.visible = !!st.rw;
    if (st.rw) { const r = st.rw; rwPlane.position.set(r.x, r.y ?? 0, r.z ?? 50); rwPlane.rotation.set(0, r.ry ?? Math.PI / 2, 0); rwPlane.userData.body.rotation.x = -(r.pitch ?? 0); rwPlane.userData.anim(f, { snow: r.snow ?? 0, fan: 0.9, gear: r.gear !== false }); }
    edgeM.color.set(Math.floor(f / 15) % 2 ? '#fff3c0' : '#ffd890');
    twBeacon.visible = Math.floor(f / 20) % 2 === 0; plowB.visible = Math.floor(f / 8) % 2 === 0;
    plow.position.x = -60 + ((t * 3) % 120);
    // clock: st.clock in hours (e.g. 5.9 -> 6.0)
    const hr = st.clock ?? 6; hourH.rotation.z = -(hr % 12) / 12 * Math.PI * 2; minH.rotation.z = -(hr % 1) * Math.PI * 2;
    // de-ice spray nozzle wiggle
    basket.rotation.y = Math.sin(t * 1.5) * 0.2;
    // fuel meter
    if (st.meter !== undefined) { const [c, x] = meterC; x.fillStyle = '#0b1220'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#ffd23f'; x.font = '70px "Lilita One"'; x.textAlign = 'center'; x.fillText('€ ' + Math.floor(st.meter).toLocaleString('en-US'), 256, 120); x.fillStyle = '#5affa0'; x.font = '44px "Lilita One"'; x.fillText(Math.floor(st.meter / 0.9).toLocaleString('en-US') + ' LITRES', 256, 210); meterT.needsUpdate = true; }
    if (st.reg !== undefined) { const [c, x] = regDispC; x.fillStyle = '#0b1a10'; x.fillRect(0, 0, 512, 192); x.fillStyle = '#5affa0'; x.font = '90px "Lilita One"'; x.textAlign = 'center'; x.fillText('€' + Math.floor(st.reg).toLocaleString('en-US'), 256, 130); regDispT.needsUpdate = true; }
    drawer.position.z = 1.4 + (st.drawer ?? 0) * 1.6;
    arm.rotation.z = (st.barrier ?? 0) * 1.3;
    calPage.visible = (st.cal ?? 0) < 1; if (st.cal > 0 && st.cal < 1) { calPage.position.set(st.cal * 0.6, -0.03 + st.cal * 0.8, 0.03 + st.cal * 0.3); calPage.rotation.set(-st.cal * 1.2, st.cal * 0.8, st.cal * 1.5); } else { calPage.position.set(0, -0.03, 0.03); calPage.rotation.set(0, 0, 0); }
    crate.visible = !!st.crate; if (st.crate) crate.position.set(...st.crate);
    fork.visible = !!st.fork; if (st.fork) { fork.position.set(st.fork[0], 0, st.fork[2]); fork.rotation.y = st.fork[3] ?? 0; forks.position.y = st.fork[1] ?? 0.3; }
    cockpit.visible = !!st.cockpit; if (st.cockpit) cockpit.userData.anim(f, st.cockpit);
    gate.visible = !!st.gate; if (st.gate) { gate.position.x = st.gate.x ?? 0; gate.scale.setScalar(st.gate.s ?? 1); gate.rotation.x = Math.sin(t * 2) * 0.03; }
    queue.forEach((p, i) => { p.visible = !!st.queue; if (st.queue) { p.position.x = 36 + i * 44 - (st.queue.shift ?? 0) * (i % 2 ? 0.5 : 1); p.userData.anim(f + i * 7, { fan: 0.4, snow: 0.6 }); } });
    rw2.visible = !!st.rw2; if (st.rw2) { const r = st.rw2; rw2.position.set(r.x, r.y ?? 0, r.z ?? 50); rw2.rotation.set(0, r.ry ?? -Math.PI / 2, 0); rw2.userData.body.rotation.x = -(r.pitch ?? 0); rw2.userData.anim(f, { fan: 0.9, gear: true }); }
    rivals.forEach((p, i) => { const r = st.rivals; p.visible = !!r; if (r) { p.position.set(r.x - i * (r.gap ?? 70), (r.y ?? 0) + Math.max(0, (r.x - i * (r.gap ?? 70)) * (r.climb ?? 0)), r.z ?? 50); p.rotation.set(0, Math.PI / 2, 0); p.userData.body.rotation.x = -(r.pitch ?? 0); p.userData.anim(f, { fan: 0.9, gear: true }); } });
    lhrSign.visible = st.airport === 'LHR'; name.visible = st.airport !== 'LHR';
    full.visible = !!st.full; if (st.full) full.userData.face.emissiveIntensity = Math.floor(f / 6) % 2 ? 0.9 : 0.3;
    thanks.visible = !!st.thanks;
    g.userData.hideJB = false;
  };
  return { group: g, update, plane, rwPlane, cockpit, JB, toll, reg, kiosk, crate };
}
