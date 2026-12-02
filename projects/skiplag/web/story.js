// SKIPLAG — shot plan timed to voiceover.mp3 (75.0 s, 30 fps) from the supplied word timestamps (no whisper).
// Every clause: a story action + a camera move. Zones: term (terminal+tarmac+curb), map, cabin, sky, hq, court.
import { CAST } from './cast.js';
export const FPS = 30, TOTAL = 2251;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const L3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const sm = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const eo = (t) => 1 - Math.pow(1 - clamp(t), 3);
const ei = (t) => Math.pow(clamp(t), 3);
const back = (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
const spring = (t, fr = 2.2, d = 4) => (t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(fr * 2 * Math.PI * t));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
const q2 = (x) => Math.round(x * 50) / 50; // motion never quantised coarser than 0.02
const seq = (f, list) => { let v = list[0][1]; for (const [f0, x] of list) if (f >= f0) v = x; return v; };
const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const CITY = { NY: [24, 0, -1], CHI: [4, 0, -6], DEN: [-19, 0, 0], MIA: [21, 0, 15], LA: [-29, 0, 9], SEA: [-27, 0, -14], BOS: [28, 0, -6], DAL: [-4, 0, 12] };
const arcPt = (a, b, t, h = 4) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(Math.PI * t) * h + 0.25, a[2] + (b[2] - a[2]) * t];
const arcDir = (a, b, t, h = 4) => { const p0 = arcPt(a, b, clamp(t - 0.01), h), p1 = arcPt(a, b, clamp(t + 0.01), h); const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2]; return [0, Math.atan2(-dz, dx), Math.atan2(dy, Math.hypot(dx, dz))]; };
const add3 = (a, b) => a.map((v, i) => v + b[i]);
const fr = (s) => Math.round(s * 30);

// ---------------- shots (a..b inclusive), dis = moving dissolve frames into this shot ----------------
export const SHOTS = [
  { id: 'h1', zone: 'term', a: 0, b: 47, L: 'term' },
  { id: 'h2', zone: 'term', a: 48, b: 100, L: 'term' },
  { id: 'm1', zone: 'map', a: 101, b: 173, L: 'map', dis: 8 },
  { id: 'm2', zone: 'map', a: 174, b: 232, L: 'map' },
  { id: 'm3', zone: 'map', a: 233, b: 325, L: 'map' },
  { id: 'm4', zone: 'map', a: 326, b: 374, L: 'map' },
  { id: 'c1', zone: 'cabin', a: 375, b: 436, L: 'cabin', dis: 8 },
  { id: 's1', zone: 'sky', a: 437, b: 496, L: 'sky', dis: 8 },
  { id: 't1', zone: 'term', a: 497, b: 539, L: 'term', dis: 8 },
  { id: 't2', zone: 'term', a: 540, b: 577, L: 'term', dis: 8 },
  { id: 'c2', zone: 'cabin', a: 578, b: 611, L: 'cabin', dis: 8 },
  { id: 't3', zone: 'term', a: 612, b: 652, L: 'term', dis: 8 },
  { id: 't4', zone: 'term', a: 653, b: 737, L: 'term', dis: 8 },
  { id: 't5', zone: 'term', a: 738, b: 780, L: 'term' },
  { id: 'm5', zone: 'map', a: 781, b: 832, L: 'map', dis: 8 },
  { id: 't6', zone: 'term', a: 833, b: 890, L: 'term', dis: 8 },
  { id: 't7', zone: 'term', a: 891, b: 997, L: 'term', dis: 8 },
  { id: 't8', zone: 'term', a: 998, b: 1135, L: 'term', dis: 8 },
  { id: 't9', zone: 'term', a: 1136, b: 1204, L: 'term', dis: 8 },
  { id: 't10', zone: 'term', a: 1205, b: 1259, L: 'term' },
  { id: 't11', zone: 'term', a: 1260, b: 1392, L: 'term', dis: 8 },
  { id: 'q1', zone: 'hq', a: 1393, b: 1441, L: 'hq', dis: 8 },
  { id: 'j1', zone: 'court', a: 1442, b: 1492, L: 'court', dis: 8 },
  { id: 'j2', zone: 'court', a: 1493, b: 1539, L: 'court' },
  { id: 'c3', zone: 'cabin', a: 1540, b: 1595, L: 'cabin', dis: 8 },
  { id: 'm6', zone: 'map', a: 1596, b: 1680, L: 'map', dis: 8 },
  { id: 'q2', zone: 'hq', a: 1681, b: 1740, L: 'hq', dis: 8 },
  { id: 't12', zone: 'term', a: 1741, b: 1848, L: 'term', dis: 8 },
  { id: 'm7', zone: 'map', a: 1849, b: 1963, L: 'map', dis: 8 },
  { id: 'm8', zone: 'map', a: 1964, b: 2047, L: 'map' },
  { id: 'q3', zone: 'hq', a: 2048, b: 2092, L: 'hq', dis: 8 },
  { id: 'q4', zone: 'hq', a: 2093, b: 2157, L: 'hq' },
  { id: 't13', zone: 'term', a: 2158, b: 2250, L: 'term', dis: 8 },
];
const BY = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const layersAt = (f) => {
  const i = SHOTS.findIndex((s) => f >= s.a && f <= s.b), cur = SHOTS[Math.max(0, i)];
  const nxt = SHOTS[i + 1];
  if (nxt && nxt.dis && f >= nxt.a - nxt.dis / 2) return [{ sh: cur }, { sh: nxt, w: sm((f - (nxt.a - nxt.dis / 2)) / nxt.dis) }];
  if (cur.dis && i > 0 && f < cur.a + cur.dis / 2) return [{ sh: SHOTS[i - 1] }, { sh: cur, w: sm((f - (cur.a - cur.dis / 2)) / cur.dis) }];
  return [{ sh: cur }];
};

// ---------------- lights ----------------
const LIGHTS = {
  term: { az: -70, el: 48, sky: '#e4eeff', ground: '#c9b898', hemi: 1.75, sun: '#fff2de', sunI: 1.7, fog: '#d6e7f6', fogNear: 70, fogFar: 520, skyTop: '#3f86dc', skyHor: '#cfe4f7', sat: 1.14, vig: 0.16, shadowExt: 16 },
  map: { az: 55, el: 52, sky: '#e8f0ff', ground: '#a8b880', hemi: 1.6, sun: '#fff3e0', sunI: 1.9, fog: '#cfe2f4', fogNear: 120, fogFar: 900, skyTop: '#3a83db', skyHor: '#d2e6f8', sat: 1.12, vig: 0.15, shadowExt: 26 },
  cabin: { az: 95, el: 28, sky: '#f4f2ee', ground: '#b8aa98', hemi: 1.9, sun: '#fff6e6', sunI: 1.1, fog: '#e8eef6', fogNear: 30, fogFar: 300, skyTop: '#3f86dc', skyHor: '#cfe4f7', sat: 1.12, vig: 0.16, shadowExt: 8 },
  sky: { az: 30, el: 40, sky: '#eef4ff', ground: '#c8d6e8', hemi: 1.7, sun: '#fff6e6', sunI: 1.6, fog: '#d8e8f8', fogNear: 150, fogFar: 900, skyTop: '#2f78d6', skyHor: '#d8ecfb', sat: 1.12, vig: 0.14, shadowExt: 40, sunDisc: '#fff8e0', sunSize: 0.004 },
  hq: { az: -100, el: 30, sky: '#fff0dc', ground: '#a8806a', hemi: 1.6, sun: '#ffd9a8', sunI: 1.8, fog: '#f2dcc0', fogNear: 120, fogFar: 700, skyTop: '#5f8fe0', skyHor: '#ffd9a8', sat: 1.12, vig: 0.17, shadowExt: 12 },
  court: { az: -95, el: 40, sky: '#fff4e4', ground: '#b09070', hemi: 1.7, sun: '#ffefd2', sunI: 1.5, fog: '#efe4d4', fogNear: 60, fogFar: 400, skyTop: '#5f8fe0', skyHor: '#ffe6c4', sat: 1.12, vig: 0.17, shadowExt: 12 },
};
export const lightAt = (f, sh) => {
  const L = { ...LIGHTS[sh.L] };
  if (sh.zone === 'term' && f >= 833 && f < 1393) { L.sat = 1.06; L.skyTop = '#4a7fc4'; L.sunI = 1.5; } // the "rules" stretch: a touch cooler
  if (sh.id === 'q4') { const k = ramp(f, 2130, 2140); L.gain = k > 0 ? '#ffeee6' : undefined; }
  return L;
};

// ---------------- camera ----------------
// keys: {f, p, l, fov, roll, e: 'out' (fast eased move into a composition) | 's' (smooth glide) | 'in'}
const EASE = { out: eo, s: sm, in: ei, lin: (t) => clamp(t) };
const evalKeys = (K, f) => {
  if (f <= K[0].f) return { pos: K[0].p, look: K[0].l, fov: K[0].fov, roll: K[0].roll || 0 };
  const last = K[K.length - 1];
  if (f >= last.f) { // keep drifting along the last segment's velocity (never park)
    const prev = K[K.length - 2], c1 = evalKeys(K, last.f - 1), c0 = { pos: last.p, look: last.l };
    const d = f - last.f, v = c0.pos.map((x, i) => x - c1.pos[i]), vl = c0.look.map((x, i) => x - c1.look[i]);
    return { pos: c0.pos.map((x, i) => x + v[i] * d), look: c0.look.map((x, i) => x + vl[i] * d), fov: last.fov, roll: last.roll || 0 };
  }
  for (let i = 0; i < K.length - 1; i++) if (f >= K[i].f && f <= K[i + 1].f) {
    const a = K[i], b = K[i + 1], t = (EASE[b.e || 's'])((f - a.f) / (b.f - a.f));
    const pos = b.via ? bez(a.p, b.via, b.p, t) : L3(a.p, b.p, t);
    return { pos, look: L3(a.l, b.l, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
  }
};
const bez = (a, c, b, t) => a.map((v, i) => (1 - t) * (1 - t) * v + 2 * (1 - t) * t * c[i] + t * t * b[i]);
const CAM = {}; // id -> keys or fn(f)
const KICKS = [];
const kick = (f, a = 0.05) => KICKS.push({ f, a });
export const camAt = (f, sh) => {
  const K = CAM[sh.id]; let c = typeof K === 'function' ? K(f) : evalKeys(K, f);
  c = { ...c, pos: [...c.pos], look: [...c.look] };
  // handheld: subtle, plus a slow roll drift
  const d = Math.hypot(...c.pos.map((v, i) => v - c.look[i])), h = d * 0.0032;
  const n = (k) => Math.sin(f * 0.071 * k + k * 1.3) * 0.6 + Math.sin(f * 0.137 * k + k) * 0.4;
  c.look = [c.look[0] + n(1) * h, c.look[1] + n(2) * h * 0.8, c.look[2] + n(3) * h];
  c.roll = (c.roll || 0) + Math.sin(f * 0.043 + sh.a) * 1.1;
  for (const k of KICKS) { const dd = f - k.f; if (dd >= 0 && dd < 8) { const s = (dd % 2 ? -1 : 1) * k.a * (1 - dd / 8); c.look = [c.look[0] + s * 0.6 * d * 0.08, c.look[1] + s * 1.2 * d * 0.08, c.look[2]]; c.roll += s * 18; } }
  return c;
};
const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const DOF = {}; // id -> {cinf, focusAt?}
export const dofAt = (f, sh, C) => { const o = DOF[sh.id] || {}; const fp = o.at ? (typeof o.at === 'function' ? o.at(f) : o.at) : C.look; return { focus: dist3(C.pos, fp), cinf: o.cinf ?? 6, near: o.near ?? 0.8 }; };
// whip blur at chosen boundaries (screen px)
const WHIPS = [{ f: 738, v: [70, 0] }, { f: 1493, v: [-60, 10] }, { f: 2093, v: [0, 60] }, { f: 2207, v: [60, 0] }, { f: 2221, v: [-60, 0] }];
export const blurAt = (f) => { for (const w of WHIPS) { const d = Math.abs(f - w.f); if (d < 5) { const k = 1 - d / 5; return [w.v[0] * k, w.v[1] * k]; } } return [0, 0]; };

// ---------------- characters ----------------
const LIFT_SIT = 0.484; // card offset so a seated character sits on the seat
const DRAW = (o, op) => (g) => { const sit = op.pose === 'sit'; g.translate(300, sit ? 760 : 975); g.scale(1.2, 1.2); T_.rick(g, o, op); };
let T_ = null;
const blinkAt = (f, seed) => { const per = 46 + (seed * 17) % 37, ph = (f + seed * 13) % per; return ph < 2 ? 1 : ph < 4 ? 1 : 0; };
const qArm = (a) => (a && typeof a === 'object' ? { a: a.a, b: a.b, t: q2(a.t) } : a);
function A(id, who, zone, p, op = {}, ex = {}) {
  const base = CAST[who], o = { ...base.o, ...(ex.o || {}) }, seed = id.length * 7 + id.charCodeAt(0);
  const f = ex.f ?? 0;
  const opts = { expr: 'neutral', ...op };
  if (opts.blink === undefined) opts.blink = blinkAt(f, seed);
  if (opts.headTilt === undefined) opts.headTilt = q(2.2 * Math.sin((f + seed * 5) * 0.045), 1);
  if (opts.look === undefined) opts.look = q(0.25 * Math.sin((f + seed * 9) * 0.03) + (Math.sin(f * 0.21 + seed) > 0.93 ? 0.4 : 0), 2);
  for (const k of ['look', 'headTilt', 'talk', 'walk']) if (typeof opts[k] === 'number') opts[k] = q2(opts[k]);
  opts.L = qArm(opts.L); opts.R = qArm(opts.R);
  const sit = opts.pose === 'sit';
  const bob = ex.bob ?? (sit ? 0 : 0.008 * Math.sin((f + seed * 11) * 0.11));
  return { id, zone, key: who + JSON.stringify(o) + JSON.stringify(opts), draw: DRAW(o, opts), x: p[0], y: p[1] + bob - (sit ? LIFT_SIT : 0), z: p[2], ground: ex.ground ?? (p[1] - (sit ? 0.45 : 0)),
    s: ex.s, flip: ex.flip, roll: ex.roll ?? q(0.012 * Math.sin((f + seed * 3) * 0.06), 3), order: ex.order, alpha: ex.alpha, blob: ex.blob, sq: ex.sq };
}
const talk = (f, a, b) => (f >= a && f <= b ? (Math.floor(f / 3) % 3 === 0 ? 0.3 : 0.8) : 0);
const walkPh = (f, f0, sp = 1) => ((f - f0) * 0.045 * sp) % 1;
// background commuters crossing the terminal (layer D/F)
const walkers = (f, list) => list.map(([who, z, x0, sp, dir, seed]) => { const span = 34, u = ((f * sp * 0.035 + seed * 7) % span); const x = dir > 0 ? x0 + u : x0 - u;
  return A('w' + seed, who, 'term', [x, 0, z], { walk: walkPh(f, seed * 3, sp), L: 'hang', R: who === 'biz' ? 'hold' : 'hang', expr: seq(f + seed * 20, [[0, 'neutral'], [40, 'smile'], [80, 'bored'], [130, 'neutral']]) }, { f, flip: dir < 0 }); });

// ---------------- world state ----------------
const ROWS = () => [
  { t: '08:40', d: 'MIAMI', p: '$260', s: 'BOARDING', sc: '#f6d34a' },
  { t: '09:05', d: 'CHICAGO', p: '$400', s: 'ON TIME' },
  { t: '09:05', d: 'DENVER via CHI', p: '$180', s: 'ON TIME' },
  { t: '09:30', d: 'BOSTON', p: '$210', s: 'ON TIME' },
  { t: '10:15', d: 'NEW YORK', p: '$190', s: 'ON TIME' },
  { t: '10:50', d: 'SEATTLE', p: '$330', s: 'DELAYED', sc: '#e8742c' },
];
const boardAt = (f, sh) => {
  const rows = ROWS(); const fl = Math.floor(f / 45) % 6, ph = f % 45;
  if (ph < 4) rows[fl].flip = (Math.floor(f / 45) % 4);
  if (f >= 1189) { rows[4].s = 'CANCELLED'; rows[4].sc = '#ff4a3d'; rows[4].hl = '#ff4a3d'; rows[4].d = 'NEW YORK (RTN)'; }
  if (f >= 1184 && f < 1194) rows[4].flip = 3;
  if (sh.id === 't12') { rows[1].hl = '#f6d34a'; }
  if (sh.id === 'h1' || sh.id === 'h2' || sh.id === 't1') rows[2].hl = '#4ac46a';
  return { rows, key: JSON.stringify(rows) };
};
export const worldAt = (f, sh) => {
  const W = { board: boardAt(f, sh), gate: { l1: 'B12  DENVER', l2: 'via CHICAGO' }, kiosk: { press: f >= 512 && f < 1000 } };
  if (sh.id === 't8' && f >= 1030) W.gate = { l1: 'B12  DENVER', l2: 'BINS FULL!', c2: '#ff5a4a', bg: f % 10 < 5 ? '#1f3a6b' : '#3a1f2b' };
  if (sh.id === 't12') W.gate = { l1: 'B12  CHICAGO', l2: 'DIRECT $400', c2: '#f6d34a' };
  if (sh.id === 't3') W.doors = sm(ramp(f, 628, 642));
  if (sh.id === 't4') W.doors = 1 - sm(ramp(f, 690, 715));
  if (sh.id === 't13') W.signpost = { ry: 0.0 };
  // map
  if (sh.zone === 'map') {
    const beads = [];
    if (sh.id === 'm1') beads.push({ a: 'NY', b: 'CHI', t: ramp(f, 150, 172) });
    if (sh.id === 'm2') beads.push({ a: 'NY', b: 'CHI', t: 1 });
    if (sh.id === 'm3') { beads.push({ a: 'NY', b: 'CHI', t: 1, s: 0.7 }); beads.push({ a: 'CHI', b: 'DEN', t: ramp(f, 270, 318) }); }
    if (sh.id === 'm4' || sh.id === 'm6') { beads.push({ a: 'NY', b: 'CHI', t: 1 }); beads.push({ a: 'CHI', b: 'DEN', t: 1 }); }
    if (sh.id === 'm5') { beads.push({ a: 'NY', b: 'CHI', t: 1 }); beads.push({ a: 'CHI', b: 'DEN', t: 1 }); beads.push({ a: 'BOS', b: 'CHI', t: ramp(f, 784, 805) }); beads.push({ a: 'CHI', b: 'SEA', t: ramp(f, 790, 815) }); beads.push({ a: 'MIA', b: 'CHI', t: ramp(f, 810, 830) }); beads.push({ a: 'CHI', b: 'LA', t: ramp(f, 814, 832) }); }
    if (sh.id === 'm7') beads.push({ a: 'CHI', b: 'DEN', t: 1 });
    if (sh.id === 'm8') { beads.push({ a: 'NY', b: 'CHI', t: 1 }); beads.push({ a: 'CHI', b: 'DEN', t: ramp(f, 1975, 2040) }); }
    W.beads = beads;
    W.toy = toyAt(f, sh); W.rivals = rivalsAt(f, sh); W.extraToys = extraToysAt(f, sh);
  }
  if (sh.zone === 'cabin') {
    W.bins = {}; if (sh.id === 'c2') { W.bins[6] = sm(ramp(f, 579, 590)); if (f >= 598) W.binsEmpty = [6]; }
    W.bins[13] = 0.15 * (1 + Math.sin(f * 0.05)); // a loose lid wobbling
  }
  if (sh.zone === 'sky') W.skyPlane = skyPlaneAt(f);
  if (sh.zone === 'hq') { W.curtain = sh.id === 'q3' || sh.id === 'q4' ? sm(ramp(f, 2052, 2066)) : 0; W.meter = sh.id === 'q2' ? back(ramp(f, 1698, 1724), 1.2) : sh.id === 'q4' ? 0.5 + 0.5 * Math.sin(f * 0.9) : 0.1; }
  return W;
};
const toyAt = (f, sh) => {
  const NY = CITY.NY, CHI = CITY.CHI, DEN = CITY.DEN;
  const along = (a, b, t, h = 4) => ({ p: arcPt(a, b, t, h), r: arcDir(a, b, t, h) });
  if (sh.id === 'm1') return f >= 150 ? along(NY, CHI, ramp(f, 150, 200) * 0.45) : { p: [NY[0] - 1, 0.4, NY[2] + 2.5], r: [0, Math.PI * 0.85, 0] };
  if (sh.id === 'm2') return along(NY, CHI, lerp(0.45, 1, sm(ramp(f, 174, 220))));
  if (sh.id === 'm3') { if (f < 268) return along(NY, CHI, sm(ramp(f, 233, 268))); if (f < 286) { const b = Math.abs(Math.sin((f - 268) / 18 * Math.PI)) * 0.8; return { p: [CHI[0], 0.4 + b, CHI[2]], r: [0, Math.PI, 0] }; } return along(CHI, DEN, sm(ramp(f, 286, 324))); }
  if (sh.id === 'm4') return { p: [DEN[0] + 1.2, 0.35, DEN[2] + 1], r: [0, Math.PI, 0] };
  if (sh.id === 'm7') { if (f < 1891) return along(CHI, DEN, sm(ramp(f, 1849, 1888)) * 0.9); return null; }
  if (sh.id === 'm8') { if (f < 1985) return along(NY, CHI, lerp(0.7, 1, sm(ramp(f, 1964, 1985)))); if (f < 1998) return { p: [CHI[0], 0.45, CHI[2]], r: [0, Math.PI, 0] }; return along(CHI, DEN, sm(ramp(f, 1998, 2047)) * 0.95); }
  if (sh.id === 'm6') return { p: [CHI[0] + 1, 0.4, CHI[2] + 1.5], r: [0, Math.PI, 0] };
  return null;
};
const rivalsAt = (f, sh) => {
  if (sh.id !== 'm7' && !(sh.id === 'm4')) return [];
  const D = CITY.DEN, out = [];
  for (let i = 0; i < 3; i++) { const a = f * 0.05 * (i % 2 ? -1 : 1) + i * 2.1, r = 3.2 + i * 0.9; const x = D[0] + Math.cos(a) * r, z = D[2] + Math.sin(a) * r, y = 3 + i * 0.7 + Math.sin(f * 0.07 + i) * 0.5;
    const dir = i % 2 ? -1 : 1; out.push({ p: [x, y, z], r: [dir * -0.5, -a - dir * Math.PI / 2, 0] }); }
  if (sh.id === 'm4') return []; return out;
};
const extraToysAt = (f, sh) => {
  if (sh.id !== 'm5') return [];
  const legs = [['BOS', 'CHI', 784, 806], ['CHI', 'SEA', 790, 816], ['MIA', 'CHI', 806, 830], ['CHI', 'LA', 812, 834]];
  return legs.map(([a, b, f0, f1]) => { const t = ramp(f, f0, f1); if (t <= 0 || t >= 1) return null; return { p: arcPt(CITY[a], CITY[b], t), r: arcDir(CITY[a], CITY[b], t) }; });
};
const skyPlaneAt = (f) => { const x = -40 + (f - 437) * 0.55; return { p: [x, 10 + Math.sin(f * 0.04) * 0.6, 0], r: [Math.sin(f * 0.03) * 0.05, 0, 0.04] }; };

// =====================================================================================
// SHOT DESIGN: cameras, actors, props
// =====================================================================================
const ACT = {}, PROPS = {};
// TERMINAL positions
const DESK2 = [-11, 0, -9.5], AG_CI = [-11, 0, -10.12], HE_CI = [-11, 0, -8.5];
const KIO = [-2.2, 0, -8.6], HE_K = [-1.35, 0, -7.85];
const GATE = [13, 0, -8.5], AG_G = [13, 0, -9.25], HE_G = [12.1, 0, -7.35];

// ---- h1 0-47 "Airlines will sell you a ticket"
CAM.h1 = [
  { f: 0, p: [-10.25, 1.42, -8.75], l: [-10.85, 1.28, -9.95], fov: 34, roll: -3 },
  { f: 22, p: [-8.2, 1.95, -5.4], l: [-11.1, 1.35, -9.4], fov: 44, roll: 1, e: 'out' },
  { f: 47, p: [-8.7, 1.9, -5.15], l: [-11.2, 1.38, -9.3], fov: 42, roll: -1 },
];
DOF.h1 = { cinf: 7, at: (f) => (f < 18 ? [-10.85, 1.28, -9.6] : [-11, 1.4, -9]) };
const queue = (f) => [
  A('q1', 'biz2', 'term', [-13.4, 0, -6.7], { expr: seq(f, [[0, 'bored'], [60, 'shock'], [85, 'stern']]), R: 'hold', propR: 'coffee', look: 0.5 }, { f }),
  A('q2', 'tourist', 'term', [-14.9, 0, -6.5], { expr: seq(f, [[0, 'beam'], [55, 'shock'], [80, 'nervous']]), L: { a: 'hang', b: 'wave', t: 0.5 + 0.5 * Math.sin(f * 0.3) }, look: 0.6 }, { f }),
  A('q3', 'mom', 'term', [-16.3, 0, -6.4], { expr: seq(f, [[0, 'smile'], [62, 'shock']]), L: 'hip', look: 0.5 }, { f }),
];
ACT.h1 = (f) => {
  const give = sm(ramp(f, 4, 26));
  return [
    A('agent', 'agent', 'term', AG_CI, { expr: seq(f, [[0, 'grin'], [24, 'smile'], [36, 'smugsmile']]), R: { a: 'point', b: 'hold', t: 1 - give }, L: 'hip', look: 0.3 }, { f }),
    A('hero', 'hero', 'term', HE_CI, { expr: seq(f, [[0, 'grin'], [20, 'beam'], [38, 'grin']]), R: { a: 'hang', b: 'holdUp', t: give }, propR: f > 26 ? 'ticket' : null, look: -0.4 }, { f }),
    ...queue(f),
  ];
};
PROPS.h1 = (f) => { const give = sm(ramp(f, 4, 26)); const out = [];
  if (f < 27) out.push({ id: 'tk', type: 'ticket', text: 'NYC → CHI → DEN', p: L3([-10.75, 1.32, -9.85], [-10.9, 1.35, -8.6], give), r: [0, 0.4 - give * 0.4, Math.sin(f * 0.4) * 0.08], s: 0.8 + 0.2 * give });
  for (let i = 0; i < 4; i++) { const t = ramp(f, 22 + i * 3, 40 + i * 3); if (t > 0 && t < 1) out.push({ id: 'sp' + i, type: 'star', c: '#ffd84a', p: [-11.2 + Math.cos(i * 1.6) * 0.4 * t, 1.6 + t * 0.6, -8.4 + Math.sin(i * 1.6) * 0.2], r: [0, f * 0.2, f * 0.1], s: 0.7 * (1 - t) + 0.2 }); }
  return out; };

// ---- h2 48-100 "then punish you for not using all of it"
CAM.h2 = [
  { f: 47, p: [-8.7, 1.9, -5.15], l: [-11.2, 1.38, -9.3], fov: 42 },
  { f: 58, p: [-9.7, 1.65, -7.0], l: [-11.0, 1.35, -9.6], fov: 40, roll: -3, e: 'out' },
  { f: 66, p: [-9.85, 1.62, -7.15], l: [-11.0, 1.32, -9.6], fov: 39, roll: -4 },
  { f: 80, p: [-12.9, 1.55, -6.6], l: [-11.25, 1.3, -8.7], fov: 42, roll: 3, e: 'out', via: [-11.5, 1.6, -5.8] },
  { f: 100, p: [-13.2, 1.6, -6.3], l: [-11.3, 1.3, -8.7], fov: 40, roll: 4 },
];
kick(58, 0.06); kick(73, 0.05);
DOF.h2 = { cinf: 7 };
ACT.h2 = (f) => [
  A('agent', 'agent', 'term', AG_CI, { expr: seq(f, [[48, 'smugsmile'], [52, 'angry'], [70, 'stern'], [86, 'angry']]), R: { a: 'holdUp', b: 'hold', t: f < 52 ? 0 : sm(ramp(f, 52, 58)) }, propR: 'stamp', L: f > 75 ? 'point' : 'hip', talk: talk(f, 84, 98) }, { f, sq: f >= 58 && f < 62 ? -0.03 : 0 }),
  A('hero', 'hero', 'term', HE_CI, { expr: seq(f, [[48, 'grin'], [57, 'shock'], [72, 'nervous'], [90, 'shock']]), R: 'holdUp', propR: 'ticket', L: f > 72 ? { a: 'hang', b: 'up', t: sm(ramp(f, 72, 80)) } : 'hang', look: f > 72 ? 0.5 : -0.4 }, { f, sq: f >= 58 && f < 63 ? 0.04 : 0 }),
  ...queue(f),
];
PROPS.h2 = (f) => { const out = [];
  if (f >= 58) out.push({ id: 'pen', type: 'stampMark', text: 'PENALTY', p: [-10.95, 1.2, -9.45], r: [-Math.PI / 2, 0, 0.2], s: f < 62 ? 1.4 - (f - 58) * 0.1 : 1, shadow: false });
  if (f >= 52) out.push({ id: 'alarm', type: 'alarm', p: [-12.2, 1.24, -9.4], t: f / 30, s: 1.4 * back(ramp(f, 52, 58)) });
  if (f >= 72) { const t = ramp(f, 72, 100); out.push({ id: 'half', type: 'ticketHalf', text: 'CHI → DEN', p: [-11.0 + t * 0.9, 1.55 + t * 1.2 - t * t * 1.8, -8.4 + t * 0.4], r: [t * 3, t * 5, t * 2], s: 0.9 }); }
  for (let i = 0; i < 6; i++) { const t = ramp(f, 58, 72); if (t > 0 && t < 1) out.push({ id: 'pf' + i, type: 'puff', c: '#ffffff', p: [-10.95 + Math.cos(i) * t * 0.5, 1.25 + t * 0.3, -9.45 + Math.sin(i) * t * 0.4], s: 0.35 * (1 - t) + 0.1 }); }
  return out; };

// ---- MAP common
const HERO_NY = [25.2, 0, 1.8];
const mapHero = (f, p, op = {}, ex = {}) => A('hero', 'hero', 'map', p, { ...op }, { f, s: 1.6, ...ex });
// m1 101-173 "Imagine you need to fly from New York to Chicago"
CAM.m1 = [
  { f: 96, p: [38, 15, 16], l: [24.5, 1.5, 0.5], fov: 44, roll: -4 },
  { f: 128, p: [31.5, 3.6, 8.5], l: [25.2, 2.2, 1.6], fov: 40, roll: 2, e: 'out' },
  { f: 146, p: [30.8, 3.5, 8.0], l: [25, 2.2, 1.4], fov: 39, roll: 3 },
  { f: 160, p: [27.5, 6.5, 8.8], l: [13, 2.2, -3], fov: 46, roll: -2, e: 'out' },
  { f: 178, p: [25.5, 7.2, 7.8], l: [10, 2.0, -4], fov: 47, roll: -3 },
];
DOF.m1 = { cinf: 4 };
ACT.m1 = (f) => [mapHero(f, HERO_NY, {
  expr: seq(f, [[101, 'think'], [118, 'smile'], [130, 'beam'], [150, 'grin']]),
  L: f < 118 ? 'chin' : f < 146 ? { a: 'hang', b: 'up', t: 0.5 + 0.5 * Math.sin((f - 118) * 0.55) } : 'hang',
  R: f < 118 ? 'hang' : f < 146 ? { a: 'hang', b: 'up', t: 0.5 + 0.5 * Math.sin((f - 118) * 0.55) } : { a: 'hang', b: 'point', t: sm(ramp(f, 146, 156)) },
  look: f > 146 ? -0.7 : 0 }, { flip: f > 146, bob: f > 118 && f < 146 ? Math.abs(Math.sin((f - 118) * 0.55)) * 0.08 : 0 })];
PROPS.m1 = (f) => [{ id: 'mcase', zone: 'map', type: 'suitcase', c: '#c8463a', p: [26.4, 0, 2.3], r: [0, -0.4, 0], s: 1.6 },
  ...(f > 150 ? [{ id: 'chipin', zone: 'map', type: 'star', c: '#3d7fc4', p: [CITY.CHI[0], 1.2 + Math.sin(f * 0.2) * 0.2, CITY.CHI[2]], r: [0, f * 0.15, 0], s: 2 * back(ramp(f, 160, 170)) }] : [])];
// m2 174-232 "The direct flight is $400"
const TAG400 = [14, 5.6, -3.5];
CAM.m2 = (f) => {
  if (f < 192) { const T = arcPt(CITY.NY, CITY.CHI, lerp(0.45, 1, sm(ramp(f, 174, 220)))); const k = ramp(f, 172, 192); return { pos: add3(T, [5.5 - k, 2.2 + k * 0.5, 6.5]), look: add3(T, [-1.5, 0, 0]), fov: 42 - k * 2, roll: -3 + k * 2 }; }
  const k = eo(ramp(f, 192, 203)), T0 = arcPt(CITY.NY, CITY.CHI, lerp(0.45, 1, sm(ramp(192, 174, 220)))), p0 = add3(T0, [4.5, 2.7, 6.5]), l0 = add3(T0, [-1.5, 0, 0]);
  const p1 = [22.2 + (f - 212) * 0.02, 3.6, 9.6], l1 = [16.6, 2.8, -1.2];
  return { pos: L3(p0, p1, k), look: L3(l0, l1, k), fov: lerp(40, 47, k), roll: lerp(-1, 2, k) };
};
DOF.m2 = { cinf: 4 };
ACT.m2 = (f) => [mapHero(f, [17.6, 0, 0.6], { expr: seq(f, [[174, 'grin'], [205, 'shock'], [218, 'nervous']]), L: f > 205 ? { a: 'hang', b: 'up', t: sm(ramp(f, 205, 212)) } : 'hip', R: f > 205 ? { a: 'hang', b: 'up', t: sm(ramp(f, 205, 212)) } : 'thumb', look: -0.6 }, { flip: true })];
PROPS.m2 = (f) => { const out = [{ id: 'mcase', zone: 'map', type: 'suitcase', c: '#c8463a', p: [18.6, 0, 1.0], r: [0, -0.4, 0], s: 1.6 }];
  if (f >= 200) { const k = spring((f - 200) / 30); out.push({ id: 't400', zone: 'map', type: 'tag', text: '$400', c: '#ff8a7a', p: [TAG400[0], TAG400[1] + (1 - k) * 4, TAG400[2]], r: [0, 0.3, Math.sin(f * 0.15) * 0.12 * (1 - ramp(f, 200, 232) * 0.5)], s: 1.5 }); }
  return out; };
// m3 233-325 "But a flight from NY to Denver with a stop in Chicago"
CAM.m3 = (f) => { const W = toyAt(f, BY.m3), T = W.p; const k = ramp(f, 233, 325);
  const off = f < 268 ? [4, 2.4, 6.5] : f < 290 ? L3([4, 2.4, 6.5], [2.5, 3.6, 5.5], sm(ramp(f, 268, 280))) : L3([2.5, 3.6, 5.5], [5, 3, 7], sm(ramp(f, 290, 310)));
  const pos = add3(T, off); return { pos, look: add3(T, [-1.2, 0.2, 0]), fov: 44, roll: Math.sin(f * 0.05) * 3 - 2 }; };
DOF.m3 = { cinf: 4 };
ACT.m3 = (f) => [mapHero(f, HERO_NY, { expr: seq(f, [[233, 'grin'], [270, 'think'], [300, 'beam']]), R: 'point', look: -0.7 }, { flip: true }),
  A('pilot', 'pilot', 'map', [CITY.CHI[0] + 1.5, 0, CITY.CHI[2] + 2.0], { expr: seq(f, [[233, 'smile'], [280, 'grin']]), R: { a: 'hang', b: 'wave', t: f > 272 && f < 300 ? 0.5 + 0.5 * Math.sin(f * 0.5) : 0 }, look: 0.4 }, { f, s: 1.3 })];
PROPS.m3 = (f) => { const out = [{ id: 't400', zone: 'map', type: 'tag', text: '$400', c: '#ff8a7a', p: TAG400, r: [0, 0.3, Math.sin(f * 0.1) * 0.06], s: 1.5 }];
  if (f > 286) out.push({ id: 'stop', zone: 'map', type: 'board', text: 'STOP: CHICAGO', c: '#f6d34a', w: 3.2, h: 0.9, p: [CITY.CHI[0] - 1, 3.2 + (1 - back(ramp(f, 286, 296))) * 3, CITY.CHI[2] + 0.5], r: [0, 0.5, 0], s: 1 });
  return out; };
// m4 326-374 "is just $180"
const TAG180 = [-7.5, 5.6, -3];
CAM.m4 = [
  { f: 326, p: [-3.0, 5.5, 3.0], l: [-7.5, 4.6, -3], fov: 40, roll: 3 },
  { f: 342, p: [-3.6, 5.8, 3.6], l: [-7.5, 4.6, -3], fov: 38, roll: 4 },
  { f: 362, p: [10, 22, 26], l: [2, 1, -2], fov: 50, roll: -2, e: 'out' },
  { f: 380, p: [11, 23, 27.5], l: [2, 1, -2], fov: 50, roll: -3 },
];
DOF.m4 = { cinf: 3 };
ACT.m4 = (f) => [mapHero(f, [CITY.NY[0] - 3, 0, 1.4], { expr: seq(f, [[326, 'shock'], [340, 'beam'], [360, 'laugh']]), L: 'up', R: 'up' }, { bob: Math.abs(Math.sin(f * 0.35)) * 0.25 })];
PROPS.m4 = (f) => { const out = [{ id: 't400', zone: 'map', type: 'tag', text: '$400', c: '#ff8a7a', p: TAG400, r: [0, 0.3, 0], s: 1.5 }];
  const k = spring((f - 328) / 30); out.push({ id: 't180', zone: 'map', type: 'tag', text: '$180', c: '#5fd47a', p: [TAG180[0], TAG180[1] + (1 - k) * 4, TAG180[2]], r: [0, 0.2, Math.sin(f * 0.18) * 0.1], s: 1.5 });
  for (let i = 0; i < 12; i++) { const t = ramp(f, 334 + i, 366 + i); if (t > 0 && t < 1) { const a = i * 0.52; out.push({ id: 'cn' + i, zone: 'map', type: 'coin', p: [TAG180[0] + Math.cos(a) * t * 2.2, TAG180[1] - 0.6 + t * 1.6 - t * t * 3.2, TAG180[2] + Math.sin(a) * t * 1.4], r: [f * 0.3, f * 0.2 + i, 0], s: 2.2 }); } }
  return out; };

// ---- c1 375-436 CABIN "It's the same plane and the same seat"
const ROW14 = -5.84, seatP = (row, z) => [-11 + (row - 8) * 0.86, 0.51, z];
CAM.c1 = [
  { f: 371, p: [-4.6, 2.2, -0.9], l: [-6.05, 2.05, -1.6], fov: 40, roll: -3 },
  { f: 395, p: [-3.3, 1.65, 0.25], l: [-5.9, 1.15, -0.8], fov: 50, roll: 2, e: 'out' },
  { f: 405, p: [-3.4, 1.62, 0.2], l: [-5.9, 1.15, -0.8], fov: 49, roll: 3 },
  { f: 418, p: [-4.75, 1.45, -0.1], l: [-5.95, 1.25, -0.85], fov: 44, roll: -2, e: 'out' },
  { f: 440, p: [-4.85, 1.42, -0.12], l: [-5.95, 1.25, -0.85], fov: 42, roll: -3 },
];
DOF.c1 = { cinf: 6 };
const cabinPax = (f, skip = []) => { const L = [
  ['granny', 14, -1.25, ['smile', 'sleepy', 'smile']], ['teen', 14, 0.75, ['bored', 'bored', 'smirk']], ['biz', 15, -1.75, ['bored', 'stern']], ['tourist', 15, 1.25, ['beam', 'laugh', 'grin']],
  ['mom', 13, -0.75, ['smile', 'think']], ['biz3', 13, 1.75, ['smirk', 'neutral']], ['biz2', 16, -0.75, ['sleepy', 'bored']], ['granny', 12, 0.75, ['smile']]];
  return L.filter((x, i) => !skip.includes(i)).map(([who, row, z, ex], i) => A('px' + i + who, who, 'cabin', seatP(row, z), { pose: 'sit', expr: ex[Math.floor((f + i * 37) / 26) % ex.length], R: who === 'teen' ? 'hold' : 'hang', propR: who === 'teen' ? 'phone2' : who === 'granny' ? 'book' : null, look: q(0.4 * Math.sin(f * 0.04 + i)) }, { f, blob: false })); };
ACT.c1 = (f) => [A('hero', 'hero', 'cabin', seatP(14, -0.75), { pose: 'sit', expr: seq(f, [[375, 'grin'], [400, 'smugsmile'], [415, 'beam']]), R: f > 408 ? 'thumb' : 'hang', look: 0.4 }, { f, blob: false }), ...cabinPax(f),
  A('crew', 'agent', 'cabin', [-2.2 - (f - 375) * 0.012, 0, 0.05], { expr: 'smile', walk: walkPh(f, 375, 0.6), R: 'hold', propR: 'coffee' }, { f })];
PROPS.c1 = (f) => { const out = [];
  out.push({ id: 'tagA', zone: 'cabin', type: 'board', text: ['NYC → CHI', '$400'], c: '#ff8a7a', w: 0.6, h: 0.36, p: [ROW14 - 0.05, 1.95 + Math.sin(f * 0.1) * 0.02, -0.55], r: [0, Math.PI / 2 - 0.3, -0.1 + Math.sin(f * 0.08) * 0.05], s: back(ramp(f, 380, 392)) });
  out.push({ id: 'tagB', zone: 'cabin', type: 'board', text: ['NYC → CHI → DEN', '$180'], c: '#5fd47a', w: 0.6, h: 0.36, p: [ROW14 + 0.2, 1.72 + Math.sin(f * 0.1 + 1) * 0.02, -0.25], r: [0, Math.PI / 2 - 0.2, 0.1], s: back(ramp(f, 392, 404)) });
  if (f > 407) out.push({ id: 'same', zone: 'cabin', type: 'seatTag', text: 'SAME SEAT ✓', c: '#3d7fc4', p: [ROW14 - 0.3, 1.32, -0.6], r: [0, Math.PI / 2 - 0.4, 0], s: 1.2 * back(ramp(f, 408, 418)) });
  return out; };

// ---- s1 437-496 SKY "It flies farther and it's cheaper"
CAM.s1 = (f) => { const P = skyPlaneAt(f).p, k = ramp(f, 433, 500);
  const a = lerp(-0.9, 0.9, sm(k)) + (f > 470 ? eo(ramp(f, 470, 482)) * 0.4 : 0); const r = lerp(40, 32, k);
  return { pos: [P[0] + Math.sin(a) * r, P[1] + 4 - k * 3, P[2] + Math.cos(a) * r], look: [P[0] - 2 + k * 6, P[1], P[2]], fov: lerp(46, 40, k), roll: lerp(-5, 4, k) }; };
DOF.s1 = { cinf: 3 };
ACT.s1 = (f) => { const P = skyPlaneAt(f).p; return [A('hero', 'hero', 'sky', [P[0] + 6, P[1] + 1.95, P[2] + 0.2], { expr: seq(f, [[437, 'beam'], [470, 'laugh']]), L: 'up', R: 'up', look: 0.3 }, { f, s: 1.6, blob: false })]; };
PROPS.s1 = (f) => { const P = skyPlaneAt(f).p; const out = [];
  const rope = (k) => [P[0] - 22 - k, P[1] + 1.5, P[2]];
  out.push({ id: 'ban', zone: 'sky', type: 'board', text: f < 470 ? 'FLIES FARTHER  ✈  ' : 'AND IT\'S CHEAPER! $180', c: f < 470 ? '#f6d34a' : '#5fd47a', w: 12, h: 2.2, p: [P[0] - 32, P[1] + 1.2 + Math.sin(f * 0.2) * 0.3, P[2]], r: [Math.sin(f * 0.25) * 0.08, 0, Math.sin(f * 0.15) * 0.05], s: 1 });
  for (let i = 0; i < 6; i++) { const u = ((f * 0.04 + i / 6) % 1); out.push({ id: 'trail' + i, zone: 'sky', type: 'puff', c: '#ffffff', p: [P[0] - 14 - u * 14, P[1] - 1 + Math.sin(i) * 0.3, P[2] + (i % 2 ? 6 : -6)], s: 1.2 + u * 2.5, shadow: false }); }
  return out; };

// ---- t1 497-539 "So you buy the Denver ticket"
CAM.t1 = [
  { f: 493, p: [-2.05, 1.32, -7.45], l: [-2.18, 1.22, -8.4], fov: 40, roll: 3 },
  { f: 512, p: [-0.3, 1.75, -5.4], l: [-1.7, 1.25, -8.1], fov: 46, roll: -1, e: 'out' },
  { f: 524, p: [-0.4, 1.72, -5.5], l: [-1.7, 1.25, -8.1], fov: 45, roll: -2 },
  { f: 532, p: [-1.2, 1.4, -6.5], l: [-1.75, 1.3, -8.1], fov: 40, roll: 2, e: 'out' },
  { f: 545, p: [-1.25, 1.42, -6.6], l: [-1.75, 1.3, -8.1], fov: 39, roll: 3 },
];
DOF.t1 = { cinf: 6, at: (f) => (f < 505 ? [-2.2, 1.25, -8.35] : [-1.4, 1.4, -7.9]) };
ACT.t1 = (f) => [
  A('hero', 'hero', 'term', HE_K, { expr: seq(f, [[497, 'think'], [508, 'grin'], [526, 'beam']]), R: f < 505 ? { a: 'hang', b: 'point', t: sm(ramp(f, 497, 505)) } : f < 526 ? 'point' : 'holdUp', propR: f >= 526 ? 'ticket' : null, look: f < 526 ? -0.6 : 0, flip: false }, { f, flip: true }),
  A('teen', 'teen', 'term', [0.4, 0, -7.6], { expr: seq(f, [[497, 'bored'], [518, 'smirk']]), R: 'hold', propR: 'phone2', look: -0.3 }, { f }),
  ...walkers(f, [['biz', -3.2, -14, 1.2, 1, 1], ['granny', -1.6, 16, 0.7, -1, 2], ['mom', 1.5, -14, 1, 1, 3]]),
];
PROPS.t1 = (f) => { const out = []; if (f >= 512 && f < 527) { const t = sm(ramp(f, 512, 524)); out.push({ id: 'ktk', type: 'ticket', text: 'NYC → CHI → DEN', p: [-2.2, 0.92 - t * 0.05, -8.33 + t * 0.35], r: [-0.3, 0, 0], s: 0.6 }); }
  for (let i = 0; i < 5; i++) { const t = ramp(f, 526 + i * 2, 540 + i * 2); if (t > 0 && t < 1) out.push({ id: 'ks' + i, type: 'star', c: '#5fd47a', p: [-1.0 + Math.cos(i * 1.3) * t * 0.6, 1.5 + t * 0.5, -7.7], r: [0, f * 0.2, 0], s: 0.5 * (1 - t) + 0.15 }); }
  return out; };

// ---- t2 540-577 "You land in Chicago" (tarmac)
const landP = (f) => { const t = ramp(f, 536, 566); const x = lerp(-70, 10, t), y = lerp(14, 3.75, sm(ramp(f, 536, 556))) ; return [x + (f > 566 ? (f - 566) * 0.6 : 0), Math.max(3.75, y), -74]; };
CAM.t2 = [
  { f: 536, p: [4, 1.6, -42], l: [-30, 8, -74], fov: 44, roll: -4 },
  { f: 556, p: [3.2, 1.3, -43], l: [-4, 4, -74], fov: 40, roll: 3, e: 'out' },
  { f: 582, p: [3.0, 1.35, -43.3], l: [4, 4, -74], fov: 40, roll: 4 },
];
kick(556, 0.05);
DOF.t2 = { cinf: 3, at: (f) => landP(f) };
ACT.t2 = (f) => [A('crew', 'crew', 'term', [2.4, 0, -49.5], { expr: seq(f, [[540, 'grin'], [556, 'beam']]), L: { a: 'up', b: 'wave', t: 0.5 + 0.5 * Math.sin(f * 0.45) }, R: { a: 'up', b: 'wave', t: 0.5 - 0.5 * Math.sin(f * 0.45) }, look: -0.6 }, { f })];
PROPS.t2 = (f) => { const P = landP(f), out = [{ id: 'lp', type: 'plane', p: P, r: [0, 0, f < 556 ? 0.08 : 0], s: 1 }];
  out.push({ id: 'chisign', type: 'board', text: ['WELCOME TO', 'CHICAGO'], c: '#2f9e8f', fg: '#ffffff', w: 9, h: 4, p: [-24, 4.5, -90], r: [0, 0.35, 0], s: 1 });
  for (let i = 0; i < 6; i++) { const t = ramp(f, 556 + i, 580 + i); if (t > 0 && t < 1) out.push({ id: 'sm' + i, type: 'puff', c: '#e6e3dc', p: [P[0] - 2 - t * 8 + i * 0.5, 0.6 + t * 1.6, -74 + (i % 2 ? 1.8 : -1.8)], s: 2 + t * 4, shadow: false }); }
  return out; };

// ---- c2 578-611 CABIN "grab your backpack"
CAM.c2 = [
  { f: 574, p: [-5.2, 2.05, -0.35], l: [-6.05, 2.0, -1.55], fov: 44, roll: -3 },
  { f: 594, p: [-3.6, 1.7, 0.6], l: [-5.8, 1.55, -0.4], fov: 50, roll: 3, e: 'out' },
  { f: 615, p: [-3.5, 1.7, 0.7], l: [-5.8, 1.55, -0.4], fov: 49, roll: 4 },
];
DOF.c2 = { cinf: 6 };
ACT.c2 = (f) => { const pulled = f >= 598; return [A('hero', 'hero', 'cabin', [-5.95, 0, -0.1], { expr: seq(f, [[578, 'think'], [592, 'grin'], [602, 'beam']]), R: f < 598 ? { a: 'hang', b: 'up', t: sm(ramp(f, 580, 592)) } : { a: 'up', b: 'holdUp', t: sm(ramp(f, 598, 606)) }, propR: pulled ? 'backpackH' : null, look: -0.5 }, { f, o: { backpack: null } }), ...cabinPax(f, [0, 4])]; };
PROPS.c2 = () => [];

// ---- t3 612-652 "and walk straight out of the airport"
const heroWalkX = (f) => 18.8 + (f - 612) * 0.11;
CAM.t3 = (f) => { const x = heroWalkX(f), k = ramp(f, 608, 652); const a = eo(ramp(f, 608, 622));
  return { pos: [x - 3.2 + k * 1.2 + (1 - a) * -2, 1.6 + (1 - a) * 1.2, 4.2 - k * 0.8], look: [x + 0.2 + k * 1.0, 1.4, -0.3], fov: 46, roll: -2 + k * 3 }; };
DOF.t3 = { cinf: 5, at: (f) => [heroWalkX(f), 1.3, -0.3] };
ACT.t3 = (f) => [A('hero', 'hero', 'term', [heroWalkX(f), 0, -0.3], { expr: seq(f, [[612, 'smugsmile'], [630, 'grin'], [642, 'beam']]), walk: walkPh(f, 612, 1.6), L: { a: 'hang', b: 'hip', t: 0.5 }, R: 'thumb', look: 0.5 }, { f, flip: false }),
  A('agentG', 'agent', 'term', [14.2, 0, -6.2], { expr: seq(f, [[612, 'neutral'], [626, 'shock'], [640, 'angry']]), R: f > 626 ? 'point' : 'hang', look: 0.8 }, { f }),
  A('pilotT', 'pilot', 'term', [11.0, 0, -2.0 + (f - 612) * 0.01], { expr: 'smile', walk: walkPh(f, 600, 0.8) }, { f, flip: true }),
  ...walkers(f, [['biz2', 2.6, 8, 1.1, 1, 4], ['tourist', -4.5, 26, 0.9, -1, 5]])];
PROPS.t3 = (f) => [{ id: 'arrowC', type: 'board', text: '← CONNECTING TO DENVER', c: '#f6d34a', w: 3.6, h: 0.6, p: [20.5, 3.0, -3.4], r: [0, 0, Math.sin(f * 0.1) * 0.03], s: 1 }];

// ---- t4 653-737 curb: "You just saved $220 by flying less"
const HERO_CURB = [27.6, 0, 0.2];
const curbHeroX = (f) => lerp(24.6, HERO_CURB[0], eo(ramp(f, 653, 670)));
CAM.t4 = [
  { f: 649, p: [37, 1.5, 6.5], l: [25.5, 2.2, 0], fov: 40, roll: -3 },
  { f: 676, p: [32.6, 1.75, 3.6], l: [27.6, 1.9, 0.1], fov: 46, roll: 2, e: 'out' },
  { f: 700, p: [32.4, 1.8, 3.4], l: [27.6, 2.0, 0.1], fov: 45, roll: 3 },
  { f: 716, p: [40.5, 1.3, 5.5], l: [26, 15, -10], fov: 50, roll: -3, e: 'out' },
  { f: 726, p: [40.3, 1.4, 5.3], l: [28, 16, -10], fov: 50, roll: -4 },
  { f: 737, p: [32.6, 1.75, 1.1], l: [27.6, 1.7, 0.2], fov: 46, roll: 2, e: 'out' },
];
DOF.t4 = { cinf: 5, at: (f) => (f > 708 && f < 732 ? [27, 16, -10] : [27.6, 1.6, 0.2]) };
ACT.t4 = (f) => [
  A('hero', 'hero', 'term', [curbHeroX(f), 0, 0.2], { expr: seq(f, [[653, 'beam'], [676, 'laugh'], [700, 'beam'], [712, 'smugsmile'], [728, 'wink']]), L: f < 708 ? 'up' : 'hip', R: f < 708 ? 'up' : f < 725 ? 'point' : 'thumb', walk: f < 670 ? walkPh(f, 653, 2) : undefined, look: f > 708 && f < 725 ? -0.3 : 0.2 }, { f, bob: f > 670 && f < 706 ? Math.abs(Math.sin(f * 0.3)) * 0.12 : 0 }),
  A('crowdA', 'mom', 'term', [29.4, 0, -3.2], { expr: seq(f, [[653, 'smile'], [680, 'shock'], [700, 'beam']]), L: 'hip', look: -0.6 }, { f }),
  A('crowdB', 'biz', 'term', [26.2, 0, 3.4], { expr: seq(f, [[653, 'bored'], [682, 'shock'], [710, 'think']]), R: 'hold', propR: 'briefcase', look: 0.6 }, { f }),
];
PROPS.t4 = (f) => { const out = [];
  if (f > 676) out.push({ id: 'saved', type: 'board', text: '+$220 SAVED', c: '#5fd47a', fg: '#ffffff', w: 2.6, h: 0.8, p: [27.6, 3.25 + Math.sin(f * 0.15) * 0.05, 0.0], r: [0, 0.7, Math.sin(f * 0.12) * 0.05], s: back(ramp(f, 676, 688)) });
  for (let i = 0; i < 26; i++) { const t0 = 672 + (i * 7) % 40, t = (f - t0) / 50; if (t > 0 && t < 1) out.push({ id: 'bl' + i, type: i % 3 ? 'bill' : 'coin', p: [27.6 + Math.sin(i * 2.3) * 1.6, 5.2 - t * 5.4, 0.2 + Math.cos(i * 1.7) * 1.4], r: [f * 0.13 + i, f * 0.17, i], s: 1.3 }); }
  if (f > 698) { const t = ramp(f, 698, 737); out.push({ id: 'tko', type: 'plane', p: [lerp(-20, 50, t), lerp(16, 34, t), -14], r: [0, Math.PI * 0.1, 0.22], s: 0.9 }); }
  return out; };

// ---- t5 738-780 "It feels like a cheat code"
CAM.t5 = (f) => { const k = ramp(f, 738, 784), a = lerp(0.9, -0.5, eo(ramp(f, 738, 752)) * 0.6 + sm(k) * 0.4); const r = lerp(3.4, 2.7, k);
  return { pos: [HERO_CURB[0] + Math.sin(a) * r * 1.0 + 0.4, 1.6 + k * 0.2, HERO_CURB[2] + Math.cos(a) * r], look: [HERO_CURB[0], 1.55, HERO_CURB[2]], fov: 44, roll: lerp(-4, 4, k) }; };
DOF.t5 = { cinf: 7 };
ACT.t5 = (f) => [A('hero', 'hero', 'term', HERO_CURB, { expr: seq(f, [[738, 'sly'], [752, 'smirk'], [762, 'laugh'], [774, 'beam']]), L: 'hold', R: 'hold', propR: 'controller', look: q(Math.sin(f * 0.3) * 0.5) }, { f, bob: Math.abs(Math.sin(f * 0.25)) * 0.05 }),
  A('crowdA', 'mom', 'term', [29.6, 0, -2.4], { expr: seq(f, [[738, 'shock'], [760, 'laugh']]), L: 'mouth', look: -0.6 }, { f })];
PROPS.t5 = (f) => { const out = []; const dirs = [0, 0, Math.PI, Math.PI, Math.PI / 2, -Math.PI / 2];
  for (let i = 0; i < 6; i++) { const s = back(ramp(f, 742 + i * 4, 752 + i * 4)); if (s <= 0) continue; const a = f * 0.09 + i * 1.047; out.push({ id: 'ca' + i, type: 'controllerArrow', c: ['#f6d34a', '#f6d34a', '#4ac46a', '#4ac46a', '#e84a4a', '#4a8be8'][i], p: [HERO_CURB[0] + Math.cos(a) * 1.15, 1.9 + Math.sin(f * 0.15 + i) * 0.25, HERO_CURB[2] + Math.sin(a) * 1.15], r: [0, -a, dirs[i]], s: 1.1 * s, shadow: false }); }
  if (f > 760) out.push({ id: 'cc', type: 'board', text: 'CHEAT CODE: ON', c: f % 6 < 3 ? '#20232b' : '#2b2140', fg: '#f6d34a', w: 2.4, h: 0.6, p: [HERO_CURB[0], 3.2, HERO_CURB[2]], r: [0, 0.6, 0], s: back(ramp(f, 760, 770)) });
  return out; };

// ---- m5 781-832 "so you do it again and again"
const HERO_CHI = [CITY.CHI[0] + 2.2, 0, CITY.CHI[2] + 2.6];
CAM.m5 = [
  { f: 777, p: [HERO_CHI[0] + 9, 7, HERO_CHI[2] + 12], l: [HERO_CHI[0], 2.2, HERO_CHI[2]], fov: 46, roll: -3 },
  { f: 806, p: [HERO_CHI[0] + 6.5, 4, HERO_CHI[2] + 8.5], l: [HERO_CHI[0] - 1, 2.6, HERO_CHI[2]], fov: 44, roll: 2, e: 'out' },
  { f: 816, p: [HERO_CHI[0] - 5, 5.5, HERO_CHI[2] + 9.5], l: [HERO_CHI[0], 2.4, HERO_CHI[2]], fov: 46, roll: 4, e: 'out', via: [HERO_CHI[0] + 1, 6, HERO_CHI[2] + 12] },
  { f: 836, p: [HERO_CHI[0] - 6, 5.8, HERO_CHI[2] + 9.8], l: [HERO_CHI[0] - 0.5, 2.4, HERO_CHI[2]], fov: 46, roll: 5 },
];
DOF.m5 = { cinf: 3 };
const hop = (f, a) => { const t = ramp(f, a, a + 14); return t > 0 && t < 1 ? Math.sin(t * Math.PI) * 1.1 : 0; };
ACT.m5 = (f) => [mapHero(f, HERO_CHI, { expr: seq(f, [[781, 'grin'], [792, 'laugh'], [806, 'beam'], [816, 'laugh']]), L: hop(f, 792) + hop(f, 816) > 0 ? 'up' : 'hip', R: hop(f, 792) + hop(f, 816) > 0 ? 'up' : 'thumb' }, { bob: hop(f, 792) + hop(f, 816) })];
PROPS.m5 = (f) => { const out = []; const n = 2 + Math.floor(ramp(f, 785, 830) * 10);
  for (let i = 0; i < n; i++) out.push({ id: 'stk' + i, zone: 'map', type: 'ticket', text: 'NYC → CHI → DEN', p: [HERO_CHI[0] + 1.6, 0.08 + i * 0.06 + (i === n - 1 ? (1 - ramp(f, 785 + i * 4, 790 + i * 4)) * 1.5 : 0), HERO_CHI[2] + 0.4], r: [-Math.PI / 2, 0, i * 0.4], s: 1.6 });
  out.push({ id: 'cnt', zone: 'map', type: 'board', text: 'TRIPS: ' + (n - 1), c: '#f6d34a', w: 1.8, h: 0.6, p: [HERO_CHI[0] + 1.6, 1.4 + n * 0.06, HERO_CHI[2] + 0.4], r: [0, 0.5, 0], s: 1 });
  return out; };

// ---- t6 833-890 "But there are rules nobody tells you"
const HERO_HALL = [0.6, 0, -2.6];
CAM.t6 = [
  { f: 829, p: [3.4, 1.6, 2.6], l: [0.6, 1.45, -2.6], fov: 44, roll: 3 },
  { f: 848, p: [3.0, 1.2, 3.4], l: [0.8, 3.6, -3.4], fov: 52, roll: -3, e: 'out' },
  { f: 858, p: [3.0, 1.25, 3.3], l: [0.8, 3.4, -3.4], fov: 51, roll: -4 },
  { f: 872, p: [2.1, 1.55, 0.4], l: [0.4, 1.45, -2.6], fov: 42, roll: 3, e: 'out' },
  { f: 894, p: [2.0, 1.55, 0.2], l: [0.4, 1.45, -2.6], fov: 41, roll: 4 },
];
kick(846, 0.07);
DOF.t6 = { cinf: 6 };
ACT.t6 = (f) => [
  A('hero', 'hero', 'term', HERO_HALL, { expr: seq(f, [[833, 'grin'], [846, 'shock'], [860, 'nervous']]), L: f < 846 ? 'thumb' : 'mouth', R: f < 846 ? 'hang' : 'hang', look: f > 846 && f < 860 ? 0.3 : -0.3 }, { f, sq: f >= 846 && f < 850 ? 0.05 : 0 }),
  A('agent', 'agent', 'term', [-0.9 + (1 - eo(ramp(f, 836, 850))) * -2, 0, -3.4], { expr: seq(f, [[833, 'stern'], [856, 'smirk'], [872, 'stern']]), R: 'hold', propR: 'clipboard', L: f > 862 ? 'point' : 'hip', talk: talk(f, 858, 880), look: 0.6 }, { f }),
  A('bystA', 'biz', 'term', [2.6, 0, -4.6], { expr: seq(f, [[833, 'bored'], [860, 'sly']]), R: 'hold', propR: 'briefcase', look: -0.8 }, { f }),
  A('bystB', 'granny', 'term', [-2.6, 0, -4.4], { expr: seq(f, [[833, 'smile'], [862, 'nervous']]), L: f > 862 ? 'mouth' : 'hang', look: 0.4 }, { f }),
  ...walkers(f, [['tourist', -7, -14, 1, 1, 6]]),
];
PROPS.t6 = (f) => { const t = ramp(f, 838, 846); return [{ id: 'rules', type: 'board', text: [{ t: 'THE RULES', c: '#d23a3a', s: 120 }, { t: '1. NO CHECKED BAGS', s: 64 }, { t: '2. KEEP YOUR CARRY-ON', s: 64 }, { t: '3. NO RETURN TRIP', s: 64 }, { t: 'small print: we can cancel you', s: 34, c: '#7a7a86' }], c: '#fbf6e8', border: '#2a2630', w: 2.6, h: 3.0, p: [0.8, lerp(8.5, 3.6, ei(t)) + (f > 846 ? Math.sin((f - 846) * 0.6) * 0.06 * Math.exp(-(f - 846) * 0.1) : 0), -3.6], r: [0, -0.2, (f > 846 ? Math.sin((f - 846) * 0.5) * 0.04 : 0)], s: 1 },
  ...(f > 846 ? [0, 1, 2, 3, 4].map((i) => { const u = ramp(f, 846, 866); return { id: 'dust' + i, type: 'puff', c: '#e6e3dc', p: [0.8 + (i - 2) * 0.5 * (1 + u), 2.1 + u * 0.3, -3.5], s: 0.3 + u * 0.4, vis: u < 1 }; }) : [])]; };

// ---- t7 891-997 "You can't check a bag because your suitcase is going to Denver without you"
const DESK3 = [-7, 0, -9.5], AG3 = [-7, 0, -10.12], HE3 = [-6.6, 0, -8.45];
const caseP = (f) => { // on the scale, then onto the belt and away to the flaps
  if (f < 940) return [-8.75, 0.32, -9.25];
  if (f < 950) return L3([-8.75, 0.32, -9.25], [-8.75, 0.75, -10.8], sm(ramp(f, 940, 950)));
  return [-8.75 - (f - 950) * 0.175, 0.75, -10.8]; };
CAM.t7 = (f) => {
  if (f < 930) return evalKeys([{ f: 887, p: [-8.2, 1.4, -7.4], l: [-8.75, 0.75, -9.3], fov: 40, roll: -3 }, { f: 905, p: [-5.0, 1.9, -6.3], l: [-7.6, 1.2, -9.4], fov: 48, roll: 2, e: 'out' }, { f: 930, p: [-5.2, 1.85, -6.2], l: [-7.6, 1.25, -9.4], fov: 47, roll: 3 }], f);
  const C = caseP(f), k = eo(ramp(f, 930, 944)), k2 = eo(ramp(f, 965, 978));
  const p0 = [-5.2, 1.85, -6.2], l0 = [-7.6, 1.25, -9.4];
  const hx = f > 950 ? Math.min(C[0] + 0.9, -6.6) : -6.6, mid = [(C[0] + hx) / 2, 0.95, (C[2] - 8.45) / 2]; const p1 = add3(mid, L3([1.8, 1.0, 4.4], [-1.6, 1.0, 4.4], k2)), l1 = mid;
  return { pos: L3(p0, p1, k), look: L3(l0, l1, k), fov: 46, roll: lerp(3, -3, k2) }; };
DOF.t7 = { cinf: 6, at: (f) => (f < 930 ? [-7.6, 1.2, -9.4] : caseP(f)) };
ACT.t7 = (f) => { const C = caseP(f); const run = f > 950 ? Math.min(C[0] + 0.9, -6.6) : -6.6;
  return [
    A('agent3', 'agent', 'term', AG3, { expr: seq(f, [[891, 'stern'], [903, 'angry'], [925, 'smirk'], [960, 'smugsmile']]), R: f < 925 ? { a: 'hang', b: 'point', t: 0.5 + 0.5 * Math.sin(f * 0.6) } : 'wave', L: 'hip', talk: talk(f, 896, 920), headTilt: f < 925 ? q(Math.sin(f * 0.5) * 6, 1) : undefined }, { f }),
    A('hero', 'hero', 'term', [run, 0, -8.45], { expr: seq(f, [[891, 'grin'], [905, 'shock'], [932, 'nervous'], [960, 'shock'], [982, 'sleepy']]), L: f > 950 ? { a: 'hang', b: 'point', t: sm(ramp(f, 950, 958)) } : 'hang', R: f > 950 ? 'up' : 'hang', walk: f > 952 && f < 982 ? walkPh(f, 950, 1.8) : undefined, look: -0.6 }, { f, flip: f > 950 }),
    A('q1', 'biz2', 'term', [-4.0, 0, -6.8], { expr: seq(f, [[891, 'bored'], [960, 'laugh']]), R: 'hold', propR: 'coffee', look: -0.7 }, { f }),
  ]; };
PROPS.t7 = (f) => { const C = caseP(f), out = [{ id: 'case', type: 'suitcase', c: '#c8463a', p: C, r: [0, Math.PI / 2, 0], s: 1 }];
  if (f > 935) out.push({ id: 'ctag', type: 'bagtag', p: add3(C, [0.05, 0.62, 0.15]), r: [0, Math.sin(f * 0.4) * 0.4, Math.sin(f * 0.3) * 0.3], s: 1.4 * back(ramp(f, 935, 942)) });
  if (f > 903 && f < 935) out.push({ id: 'x', type: 'x', p: [-8.75, 1.35, -9.0], r: [0, 0.3, 0], s: 0.9 * back(ramp(f, 903, 910)) });
  out.push({ id: 'sclDisp', type: 'board', text: f < 900 ? '0.0 KG' : '23.0 KG', c: '#20232b', fg: '#7cc4ff', w: 0.5, h: 0.2, p: [-8.75, 0.95, -9.0], r: [-0.3, 0, 0], s: 1 });
  if (f > 955) out.push({ id: 'denS', type: 'board', text: 'TO: DENVER  →', c: '#f6d34a', w: 1.6, h: 0.4, p: [-16.6, 2.4, -10.6], r: [0, 0.2, 0], s: 1 });
  return out; };

// ---- t8 998-1135 gate: "And if the gate agent says the bins are full and takes your carry-on that's going to Denver too"
const rollerP = (f) => { if (f < 1062) return [HE_G[0] + 0.55, 0, HE_G[2] + 0.1]; if (f < 1078) return L3([HE_G[0] + 0.55, 0, HE_G[2] + 0.1], [13.7, 0, -8.0], sm(ramp(f, 1062, 1078))); if (f < 1096) return [13.7, 0, -8.0]; return L3([13.7, 0, -8.0], [16.3, 0, -13.2], sm(ramp(f, 1096, 1130))); };
CAM.t8 = [
  { f: 994, p: [8.2, 1.2, 0.6], l: [12.5, 1.4, -7.5], fov: 46, roll: -3 },
  { f: 1018, p: [9.6, 1.65, -2.4], l: [12.8, 1.6, -8.4], fov: 46, roll: 2, e: 'out' },
  { f: 1030, p: [11.3, 1.9, -4.8], l: [13.0, 2.4, -9.2], fov: 42, roll: -2, e: 'out' },
  { f: 1052, p: [11.4, 1.85, -5.0], l: [13.0, 2.3, -9.2], fov: 41, roll: -3 },
  { f: 1066, p: [10.0, 1.5, -5.2], l: [13.0, 1.1, -8.2], fov: 44, roll: 3, e: 'out' },
  { f: 1090, p: [10.2, 1.5, -5.4], l: [13.4, 1.0, -8.3], fov: 43, roll: 4 },
  { f: 1106, p: [12.0, 1.3, -6.6], l: [15.4, 0.9, -11.6], fov: 44, roll: -3, e: 'out' },
  { f: 1120, p: [12.2, 1.35, -6.9], l: [16.0, 1.1, -12.6], fov: 42, roll: -4 },
  { f: 1138, p: [10.6, 1.6, -4.3], l: [12.1, 1.45, -7.35], fov: 40, roll: 3, e: 'out' },
];
DOF.t8 = { cinf: 5 };
ACT.t8 = (f) => {
  const agentX = f < 1058 ? AG_G[0] : f < 1100 ? lerp(AG_G[0], 14.3, sm(ramp(f, 1058, 1072))) : 14.3, agentZ = f < 1058 ? AG_G[2] : lerp(AG_G[2], -7.7, sm(ramp(f, 1058, 1072)));
  const seated = [['tourist', [8.6, 0.46, -5.6], ['beam', 'shock', 'laugh']], ['mom', [9.86, 0.46, -5.6], ['smile', 'think']], ['biz', [8.0, 0.46, -3.4], ['bored', 'sleepy']], ['granny', [9.24, 0.46, -3.4], ['smile', 'shock']], ['teen', [10.48, 0.46, -1.2], ['bored', 'smirk']]];
  return [
    A('agentG', 'agent', 'term', [agentX, 0, agentZ], { expr: seq(f, [[998, 'smile'], [1026, 'stern'], [1040, 'smirk'], [1060, 'stern'], [1078, 'smugsmile'], [1100, 'grin']]), talk: talk(f, 1028, 1056), R: f < 1026 ? 'hold' : f < 1058 ? 'point' : f < 1096 ? 'hold' : 'wave', propR: f < 1026 ? 'phone2' : null, L: f < 1058 ? 'hip' : 'hang', look: -0.5 }, { f }),
    A('hero', 'hero', 'term', HE_G, { expr: seq(f, [[998, 'grin'], [1030, 'shock'], [1062, 'nervous'], [1080, 'shock'], [1100, 'sleepy'], [1120, 'nervous']]), R: f < 1062 ? 'hold' : f < 1100 ? 'hang' : { a: 'hang', b: 'point', t: 0.8 }, L: f > 1080 ? 'mouth' : 'hang', look: 0.6 }, { f }),
    ...seated.map(([w, p, ex], i) => A('gs' + i, w, 'term', p, { pose: 'sit', expr: ex[Math.floor((f + i * 31) / 28) % ex.length], look: q(0.5 * Math.sin(f * 0.05 + i)) }, { f })),
  ]; };
PROPS.t8 = (f) => { const R_ = rollerP(f), out = [{ id: 'roller', type: 'roller', c: '#4d4a55', p: R_, r: [0, f > 1096 ? -0.5 : 0.3, f > 1096 ? Math.sin(f * 0.8) * 0.04 : 0], s: 1 }];
  if (f > 1078) out.push({ id: 'rtag', type: 'bagtag', p: add3(R_, [0.15, 0.6, 0.14]), r: [0, Math.sin(f * 0.35) * 0.4, 0.2], s: 1.5 * back(ramp(f, 1078, 1086)) });
  if (f > 1032 && f < 1060) out.push({ id: 'binsX', type: 'board', text: 'BINS FULL', c: '#ff5a4a', fg: '#ffffff', w: 1.4, h: 0.45, p: [12.9, 2.25, -8.9], r: [0, 0, Math.sin(f * 0.4) * 0.06], s: back(ramp(f, 1032, 1040)) });
  if (f > 1100) out.push({ id: 'bye', type: 'board', text: 'NEXT STOP: DENVER', c: '#f6d34a', w: 1.8, h: 0.45, p: add3(R_, [0, 1.6, 0]), r: [0, -0.4, 0], s: back(ramp(f, 1100, 1110)) });
  return out; };

// ---- t9 1136-1204 "Then one day your return flight is cancelled"
const ROWY = (i) => 5.4 + 1.8 - (170 + 76 * i) / 640 * 3.6;
CAM.t9 = [
  { f: 1132, p: [1.6, ROWY(4), -4.3], l: [0.2, ROWY(4), -6.3], fov: 38, roll: -3 },
  { f: 1160, p: [1.2, ROWY(4) - 0.1, -4.0], l: [0.4, ROWY(4), -6.3], fov: 37, roll: -2 },
  { f: 1176, p: [2.4, 1.2, 2.2], l: [0.4, 3.0, -4.0], fov: 50, roll: 3, e: 'out' },
  { f: 1186, p: [2.2, 1.25, 1.8], l: [0.2, 3.4, -5.0], fov: 46, roll: 2 },
  { f: 1194, p: [1.6, 3.4, -2.9], l: [-0.6, ROWY(4), -6.3], fov: 40, roll: -3, e: 'out' },
  { f: 1208, p: [1.5, 3.3, -3.0], l: [-0.6, ROWY(4), -6.3], fov: 39, roll: -4 },
];
kick(1190, 0.05);
DOF.t9 = { cinf: 5 };
const crowdBoard = (f, sad) => [
  A('hero', 'hero', 'term', [0.4, 0, -2.4], { expr: sad(f), L: f > 1190 ? 'mouth' : 'hang', R: 'hold', propR: 'phone2', look: 0.1 }, { f, sq: f >= 1190 && f < 1195 ? 0.05 : 0 }),
  A('cbA', 'biz', 'term', [-1.4, 0, -3.3], { expr: seq(f, [[1136, 'bored'], [1192, 'angry']]), R: f > 1192 ? 'up' : 'hold', propR: f > 1192 ? null : 'briefcase', look: 0.3 }, { f }),
  A('cbB', 'tourist', 'term', [2.2, 0, -3.6], { expr: seq(f, [[1136, 'smile'], [1193, 'shock']]), L: f > 1193 ? 'up' : 'hang', R: f > 1193 ? 'up' : 'hang', look: -0.2 }, { f }),
  A('cbC', 'mom', 'term', [-2.8, 0, -4.4], { expr: seq(f, [[1136, 'neutral'], [1195, 'nervous']]), L: 'mouth', look: 0.5 }, { f }),
];
ACT.t9 = (f) => [...crowdBoard(f, (f) => seq(f, [[1136, 'neutral'], [1160, 'think'], [1190, 'shock'], [1198, 'nervous']])), ...walkers(f, [['biz2', -6, -14, 1.2, 1, 8]])];
PROPS.t9 = (f) => f > 1190 ? [{ id: 'canc', type: 'stampMark', text: 'CANCELLED', w: 2.4, p: [0.6, ROWY(4), -6.05], r: [0, 0, 0.1], s: f < 1196 ? 1.6 - (f - 1190) * 0.1 : 1, shadow: false }] : [];

// ---- t10 1205-1259 "Your frequent flyer miles are gone"
const CARD = [1.2, 2.2, -2.2];
CAM.t10 = [
  { f: 1205, p: [1.5, 3.2, -3.0], l: [-0.4, 2.0, -3.0], fov: 42, roll: -3 },
  { f: 1218, p: [3.0, 2.2, 0.6], l: [1.0, 1.9, -2.3], fov: 40, roll: 2, e: 'out' },
  { f: 1236, p: [2.8, 2.25, 0.4], l: [1.1, 2.0, -2.3], fov: 38, roll: 3 },
  { f: 1248, p: [2.3, 1.7, 1.1], l: [0.5, 1.5, -2.4], fov: 42, roll: -3, e: 'out' },
  { f: 1262, p: [2.2, 1.7, 1.0], l: [0.5, 1.5, -2.4], fov: 41, roll: -4 },
];
DOF.t10 = { cinf: 6 };
ACT.t10 = (f) => crowdBoard(f, (f) => seq(f, [[1205, 'nervous'], [1225, 'shock'], [1244, 'sleepy']])).slice(0, 3);
PROPS.t10 = (f) => { const out = []; const miles = Math.max(0, Math.round(84000 * (1 - ramp(f, 1222, 1244)) / 12000) * 12000);
  if (f < 1250) out.push({ id: 'ff', type: 'card', text: miles.toLocaleString('en-US') + ' MI', p: [CARD[0], CARD[1] + Math.sin(f * 0.1) * 0.05, CARD[2]], r: [0, -0.3, Math.sin(f * 0.2) * 0.05 + (f > 1240 ? (f - 1240) * 0.05 : 0)], s: 1 - ramp(f, 1244, 1250) });
  for (let i = 0; i < 14; i++) { const t = ramp(f, 1222 + i * 1.5, 1252 + i * 1.5); if (t > 0 && t < 1) out.push({ id: 'mc' + i, type: 'coin', p: [CARD[0] + t * (1.5 + (i % 4) * 0.5), CARD[1] + Math.sin(i) * 0.4 + t * 0.6 - t * t * 1.4, CARD[2] + Math.cos(i * 2) * 0.6 * t], r: [f * 0.4, i, f * 0.2], s: 1.2 }); }
  if (f > 1244) for (let i = 0; i < 5; i++) { const u = ramp(f, 1244, 1262); out.push({ id: 'gp' + i, type: 'puff', c: '#d8d4cc', p: [CARD[0] + (i - 2) * 0.2 * (1 + u), CARD[1] + u * 0.3, CARD[2]], s: 0.3 + u * 0.5, vis: u < 1 }); }
  if (f > 1246) out.push({ id: 'gone', type: 'board', text: '0 MILES', c: '#d23a3a', fg: '#fff', w: 1.3, h: 0.4, p: [CARD[0], CARD[1] + 0.1, CARD[2]], r: [0, -0.3, 0.1], s: back(ramp(f, 1246, 1254)) });
  return out; };

// ---- t11 1260-1392 "An email says you broke the contract of carriage, the fine print nobody reads"
const HERO_SC = [-2.2, 0, -3.0];
const envP = (f) => { const t = sm(ramp(f, 1260, 1284)); return [lerp(4, -1.6, t), 1.6 + Math.sin(t * Math.PI) * 1.2 + Math.sin(f * 0.5) * 0.04, lerp(-6, -2.7, t)]; };
const scrollLen = (f) => 0.3 + 9.2 * sm(ramp(f, 1290, 1340));
CAM.t11 = (f) => {
  if (f < 1292) return evalKeys([{ f: 1256, p: [1.2, 2.0, 1.4], l: [2.6, 1.8, -5], fov: 44, roll: -4 }, { f: 1276, p: [0.4, 1.7, 1.2], l: [-1.4, 1.6, -3.0], fov: 44, roll: 2, e: 'out' }, { f: 1292, p: [0.2, 1.65, 1.0], l: [-1.7, 1.5, -2.9], fov: 43, roll: 3 }], f);
  // follow the unrolling scroll along +z, low over the fine print
  const L = scrollLen(f), k = eo(ramp(f, 1292, 1304)), tip = [-2.2, 0.1, -2.5 + Math.min(L, 9.5)];
  const pA = [0.2, 1.65, 1.0], lA = [-1.7, 1.5, -2.9];
  let p = [tip[0] + 1.9, 1.1, tip[2] + 2.2], l = [tip[0] - 0.3, 0.55, tip[2] - 0.6];
  if (f > 1342) { const k2 = eo(ramp(f, 1342, 1356)); p = L3(p, [1.4, 0.9, 7.6], k2); l = L3(l, [-2.0, 0.6, 5.6], k2); }
  if (f > 1366) { const k3 = eo(ramp(f, 1366, 1378)); p = L3(p, [1.4, 1.5, 9.3], k3); l = L3(l, [-3.6, 1.0, 7.8], k3); }
  return { pos: L3(pA, p, k), look: L3(lA, l, k), fov: 46, roll: Math.sin(f * 0.04) * 3 };
};
DOF.t11 = { cinf: 6 };
ACT.t11 = (f) => [
  A('hero', 'hero', 'term', HERO_SC, { expr: seq(f, [[1260, 'think'], [1284, 'shock'], [1300, 'nervous'], [1340, 'shock'], [1360, 'nervous']]), R: f < 1284 ? 'hold' : 'holdUp', propR: f < 1284 ? 'phone2' : null, L: f > 1300 ? 'mouth' : 'hang', look: f > 1300 ? 0.3 : 0.6 }, { f }),
  A('reader', 'granny', 'term', [-3.6, 0.46, 8.3], { pose: 'sit', expr: f < 1372 ? 'sleepy' : 'sleepy', R: 'hold', propR: 'book', headTilt: q(12 + Math.sin(f * 0.1) * 4, 1) }, { f }),
  A('teenR', 'teen', 'term', [-5.0, 0, 7.6], { expr: seq(f, [[1260, 'bored'], [1376, 'smirk']]), R: 'hold', propR: 'phone2', look: 0.2 }, { f }),
  A('agent', 'agent', 'term', f < 1296 ? [-4.2, 0, -3.6] : [-2.85, 0, Math.min(-2.5 + scrollLen(f) - 1.2, 5.6)], { expr: seq(f, [[1260, 'smugsmile'], [1300, 'think'], [1330, 'smirk'], [1350, 'sleepy']]), R: 'hold', propR: 'clipboard', look: 0.5, walk: f > 1296 && f < 1340 ? walkPh(f, 1296, 1.5) : undefined }, { f }),
];
PROPS.t11 = (f) => { const out = [];
  if (f < 1292) out.push({ id: 'env', type: 'envelope', p: envP(f), r: [0.2, Math.sin(f * 0.3) * 0.4, Math.sin(f * 0.25) * 0.3], s: 1 });
  if (f >= 1290) { const L = scrollLen(f); out.push({ id: 'scr', type: 'scroll', len: 10, p: [-2.2, 0.02, -2.5], r: [0, -Math.PI / 2, 0], sv: [L / 10, 1, 1], s: 1 }); }
  if (f > 1290 && f < 1300) out.push({ id: 'envO', type: 'envelope', p: [-1.6, 1.4 - (f - 1290) * 0.12, -2.6], r: [0.2, 0, 0.2], s: 1 });
  if (f > 1340) out.push({ id: 'mag', type: 'magnifier', p: [-2.0 + Math.sin(f * 0.08) * 0.3, 0.55, 4.0 + Math.cos(f * 0.06) * 0.6], r: [-1.2, 0, 0.2], s: 1.4 });
  if (f > 1344) out.push({ id: 'fp', type: 'board', text: 'FINE PRINT', c: '#f6d34a', w: 1.4, h: 0.4, p: [-1.0, 0.9, 4.6], r: [0, 0.4, 0], s: back(ramp(f, 1344, 1352)) });
  for (let i = 0; i < 3; i++) if (f > 1366) { const u = ((f - 1366) * 0.03 + i / 3) % 1; out.push({ id: 'zz' + i, type: 'qmark', text: 'z', c: '#7cc4ff', p: [-3.4 + u * 0.5, 1.6 + u * 0.8, 8.3], r: [0, 0, 0], s: 0.4 + u * 0.3, billboard: true }); }
  return out; };

// ---- HQ
const EXEC = [0, 0, -4.05];
// q1 1393-1441 "Some airlines threaten bans"
CAM.q1 = [
  { f: 1389, p: [4.5, 2.6, 4.8], l: [0, 1.5, -3.6], fov: 50, roll: -3 },
  { f: 1416, p: [1.4, 1.7, -0.6], l: [0, 1.4, -3.8], fov: 44, roll: 2, e: 'out' },
  { f: 1426, p: [1.3, 1.65, -0.8], l: [0, 1.35, -3.8], fov: 43, roll: 3 },
  { f: 1446, p: [-1.4, 1.5, -0.8], l: [0, 1.25, -3.6], fov: 46, roll: -3, e: 'out' },
];
kick(1420, 0.08);
DOF.q1 = { cinf: 5 };
ACT.q1 = (f) => [A('exec', 'exec', 'hq', EXEC, { expr: seq(f, [[1393, 'smirk'], [1408, 'angry'], [1426, 'smugsmile']]), R: f < 1418 ? { a: 'hold', b: 'up', t: sm(ramp(f, 1404, 1414)) } : 'hold', L: 'point', talk: talk(f, 1426, 1440) }, { f, sq: f >= 1418 && f < 1422 ? -0.04 : 0 }),
  A('aide', 'biz3', 'hq', [2.3, 0, -3.2], { expr: seq(f, [[1393, 'smirk'], [1420, 'shock'], [1430, 'laugh']]), R: 'holdUp', propR: 'cash', look: -0.6 }, { f })];
PROPS.q1 = (f) => { const out = []; const t = ramp(f, 1408, 1418); out.push({ id: 'ban', zone: 'hq', type: 'banned', p: [-1.3, f < 1418 ? lerp(3.2, 1.45, ei(t)) : 1.45, -3.0], r: [f < 1418 ? -0.4 : -0.2, 0, f < 1418 ? 0.3 : 0.05], s: 0.7 });
  for (let i = 0; i < 10; i++) { const u = ramp(f, 1418 + (i % 3), 1446); if (u > 0 && u < 1) out.push({ id: 'pp' + i, zone: 'hq', type: 'paper', p: [Math.cos(i * 0.63) * (0.6 + u * 2.2), 1.1 + u * 1.8 - u * u * 2.2, -3.0 + Math.sin(i * 0.63) * u * 1.2], r: [u * 6 + i, u * 4, i], s: 1 }); }
  return out; };

// ---- COURT j1 1442-1492 "One even took a passenger to court"
const JUDGE = [0, 0.85, -5.7], DEF = [-2.8, 0, -0.55], PLA = [2.8, 0, -0.55];
CAM.j1 = [
  { f: 1438, p: [0.4, 1.6, 6.2], l: [0, 2.0, -4], fov: 50, roll: 3 },
  { f: 1462, p: [-0.3, 1.8, 2.4], l: [0, 2.0, -4.5], fov: 50, roll: -2, e: 'out' },
  { f: 1474, p: [-0.2, 2.0, 0.8], l: [0, 2.3, -5.2], fov: 44, roll: -3 },
  { f: 1486, p: [-0.15, 2.4, -2.0], l: [0, 2.35, -5.7], fov: 42, roll: 3, e: 'out' },
  { f: 1496, p: [-0.1, 2.4, -2.2], l: [0, 2.3, -5.7], fov: 41, roll: 4 },
];
kick(1478, 0.06); kick(1486, 0.05);
DOF.j1 = { cinf: 5 };
const gallery = (f) => [['tourist', [-2.4, 0.5, 2.6]], ['granny', [-4.4, 0.5, 2.6]], ['biz2', [3.2, 0.5, 2.6]], ['mom', [5.0, 0.5, 4.0]], ['teen', [-3.4, 0.5, 4.0]]].map(([w, p], i) =>
  A('gal' + i, w, 'court', p, { pose: 'sit', expr: ['shock', 'nervous', 'stern', 'think', 'bored', 'laugh'][(Math.floor((f + i * 23) / 24) + i) % 6], look: q(0.4 * Math.sin(f * 0.06 + i)), R: w === 'teen' ? 'hold' : 'hang', propR: w === 'teen' ? 'phone2' : null }, { f }));
const gavelT = (f) => { const hits = [1478, 1486, 1500]; for (const h of hits) { const d = f - h; if (d > -8 && d < 0) return 1 - (-d) / 8; if (d >= 0 && d < 3) return 0; } return 1; };
ACT.j1 = (f) => [
  A('judge', 'judge', 'court', JUDGE, { expr: seq(f, [[1442, 'stern'], [1476, 'angry']]), R: { a: 'hold', b: 'holdUp', t: gavelT(f) }, propR: 'gavel', talk: talk(f, 1446, 1470) }, { f, blob: false }),
  A('hero', 'hero', 'court', DEF, { expr: seq(f, [[1442, 'nervous'], [1478, 'shock'], [1486, 'nervous']]), L: 'hang', R: 'hang', look: 0.4 }, { f }),
  A('exec', 'exec', 'court', PLA, { expr: seq(f, [[1442, 'smirk'], [1470, 'angry']]), R: 'point', L: 'hip', look: -0.6, talk: talk(f, 1470, 1490) }, { f, flip: true }),
  ...gallery(f),
];
PROPS.j1 = (f) => [{ id: 'lawbook', zone: 'court', type: 'board', text: ['CONTRACT OF', 'CARRIAGE'], c: '#6b2f3a', fg: '#f6d34a', w: 0.8, h: 0.6, p: [3.2, 0.95, -1.4], r: [-1.2, 0.2, 0], s: 1 }];
// j2 1493-1539 "Wait, why are they angry?"
CAM.j2 = (f) => { const k = ramp(f, 1493, 1545), a = lerp(-0.8, 0.6, eo(ramp(f, 1493, 1506)) * 0.5 + sm(k) * 0.5); const r = lerp(2.9, 2.4, k);
  return { pos: [DEF[0] + Math.sin(a) * r, 1.6, DEF[2] + Math.cos(a) * r], look: [DEF[0] + 0.3, 1.45, DEF[2] - 0.5], fov: 46, roll: lerp(4, -3, k) }; };
DOF.j2 = { cinf: 7 };
ACT.j2 = (f) => [
  A('hero', 'hero', 'court', DEF, { expr: seq(f, [[1493, 'think'], [1506, 'shock'], [1516, 'think'], [1528, 'nervous']]), L: f < 1510 ? 'chin' : { a: 'hip', b: 'up', t: 0.4 }, R: f < 1510 ? 'hang' : { a: 'hip', b: 'up', t: 0.4 }, look: q(Math.sin(f * 0.25) * 0.7) }, { f }),
  A('judge', 'judge', 'court', JUDGE, { expr: 'angry', R: { a: 'hold', b: 'holdUp', t: gavelT(f) }, propR: 'gavel', talk: talk(f, 1495, 1539) }, { f, blob: false }),
  A('exec', 'exec', 'court', PLA, { expr: 'angry', R: 'point', L: { a: 'hip', b: 'up', t: 0.5 + 0.5 * Math.sin(f * 0.4) }, talk: talk(f, 1493, 1539) }, { f, flip: true }),
  ...gallery(f),
];
PROPS.j2 = (f) => [0, 1, 2].map((i) => { const s = back(ramp(f, 1499 + i * 8, 1508 + i * 8)); return { id: 'qm' + i, zone: 'court', type: 'qmark', text: '?', c: ['#f6d34a', '#7cc4ff', '#ff8a7a'][i], p: [DEF[0] - 0.7 + i * 0.7, 2.25 + Math.sin(f * 0.2 + i) * 0.08 + (i === 1 ? 0.25 : 0), DEF[2] + 0.1], r: [0, 0, Math.sin(f * 0.15 + i) * 0.2], s: 0.7 * s, billboard: true }; }).filter((x) => x.s > 0);

// ---- c3 1540-1595 CABIN "You paid. You just didn't sit there."
CAM.c3 = [
  { f: 1536, p: [-4.4, 1.5, 0.3], l: [-5.95, 0.9, -0.75], fov: 42, roll: -3 },
  { f: 1556, p: [-4.6, 1.4, 0.15], l: [-5.95, 0.95, -0.8], fov: 40, roll: -2 },
  { f: 1570, p: [-3.0, 1.75, 0.35], l: [-6.2, 1.1, -0.9], fov: 52, roll: 3, e: 'out' },
  { f: 1600, p: [-3.1, 1.72, 0.3], l: [-6.2, 1.1, -0.9], fov: 51, roll: 4 },
];
DOF.c3 = { cinf: 6 };
ACT.c3 = (f) => [...cabinPax(f).map((a, i) => (i === 0 || i === 1 ? { ...a } : a)),
  A('crew', 'agent', 'cabin', [-8.2, 0, 0.05], { expr: seq(f, [[1540, 'smile'], [1566, 'think'], [1580, 'shock']]), R: 'hold', propR: 'coffee', look: -0.8 }, { f })];
PROPS.c3 = (f) => [{ id: 'paid', zone: 'cabin', type: 'seatTag', text: 'PAID ✓', c: '#4ac46a', p: [ROW14 - 0.22, 1.12, -0.75], r: [0, Math.PI / 2, Math.sin(f * 0.1) * 0.05], s: 1.1 * back(ramp(f, 1544, 1554)) },
  ...(f > 1566 ? [{ id: 'empty', zone: 'cabin', type: 'board', text: '14C: EMPTY', c: '#f6d34a', w: 0.9, h: 0.3, p: [ROW14 + 0.1, 1.5, -0.75], r: [0, Math.PI / 2 - 0.3, 0], s: back(ramp(f, 1566, 1574)) }] : [])];

// ---- m6 1596-1680 "You see, airlines don't price tickets by distance"
const EXEC_MAP = [CITY.CHI[0] + 1, 0, CITY.CHI[2] + 4.5];
const RULER = [(CITY.NY[0] + CITY.DEN[0]) / 2, 0.4, 2.6];
CAM.m6 = [
  { f: 1592, p: [RULER[0] + 2, 1.4, RULER[2] + 2.2], l: [RULER[0], 0.4, RULER[2]], fov: 40, roll: -3 },
  { f: 1618, p: [RULER[0] + 9, 9, RULER[2] + 16], l: [RULER[0], 1.5, RULER[2] - 1], fov: 48, roll: 2, e: 'out' },
  { f: 1636, p: [RULER[0] + 8, 8.6, RULER[2] + 15], l: [RULER[0], 1.6, RULER[2] - 1], fov: 47, roll: 3 },
  { f: 1652, p: [EXEC_MAP[0] + 4.5, 3.4, EXEC_MAP[2] + 7], l: [EXEC_MAP[0], 2.4, EXEC_MAP[2]], fov: 46, roll: -3, e: 'out' },
  { f: 1684, p: [EXEC_MAP[0] + 4.2, 3.4, EXEC_MAP[2] + 6.6], l: [EXEC_MAP[0], 2.4, EXEC_MAP[2]], fov: 45, roll: -4 },
];
DOF.m6 = { cinf: 4 };
ACT.m6 = (f) => [A('exec', 'exec', 'map', EXEC_MAP, { expr: seq(f, [[1596, 'think'], [1614, 'smirk'], [1640, 'laugh'], [1660, 'smugsmile']]), L: f < 1640 ? 'point' : { a: 'up', b: 'hang', t: sm(ramp(f, 1640, 1650)) }, R: 'hip', talk: talk(f, 1600, 1612) }, { f, s: 1.6, flip: true })];
PROPS.m6 = (f) => { const out = []; const fly = ramp(f, 1640, 1672);
  out.push({ id: 'ruler', zone: 'map', type: 'ruler', len: 42, p: [RULER[0] - fly * 6, RULER[1] + fly * 14 - fly * fly * 4, RULER[2] + fly * 10], r: [fly * 2.5, fly * 1.5, fly * 0.8], s: 1 });
  if (f > 1612 && f < 1650) out.push({ id: 'rx', zone: 'map', type: 'x', p: [RULER[0], 2.4, RULER[2]], r: [0, 0, 0], s: 3.5 * back(ramp(f, 1612, 1620)) });
  if (f > 1618) out.push({ id: 'nodist', zone: 'map', type: 'board', text: 'PRICE ≠ DISTANCE', c: '#ff8a7a', fg: '#ffffff', w: 5, h: 1.1, p: [RULER[0] + 1, 5.2 + Math.sin(f * 0.1) * 0.1, RULER[2] - 2], r: [0, 0.3, 0], s: back(ramp(f, 1618, 1628)) });
  return out; };

// ---- q2 1681-1740 "They price them by what you're willing to pay"
CAM.q2 = [
  { f: 1677, p: [5.2, 2.2, -1.2], l: [6.2, 2.0, -2.6], fov: 40, roll: 3 },
  { f: 1700, p: [5.4, 2.1, -1.4], l: [6.2, 2.0, -2.6], fov: 38, roll: 4 },
  { f: 1716, p: [2.4, 1.7, 2.6], l: [5.3, 1.6, -2.2], fov: 48, roll: -2, e: 'out' },
  { f: 1745, p: [2.2, 1.7, 2.8], l: [5.3, 1.6, -2.2], fov: 47, roll: -3 },
];
DOF.q2 = { cinf: 5 };
ACT.q2 = (f) => [
  A('hero', 'hero', 'hq', [4.7, 0, -1.4], { expr: seq(f, [[1681, 'think'], [1712, 'shock'], [1728, 'nervous']]), L: 'hang', R: 'hold', propR: 'cash', look: 0.6 }, { f }),
  A('exec', 'exec', 'hq', [3.3, 0, -2.4], { expr: seq(f, [[1681, 'smirk'], [1700, 'sly'], [1722, 'laugh']]), L: 'hold', R: 'hold', talk: talk(f, 1686, 1700) }, { f, roll: q(Math.sin(f * 0.5) * 0.02, 3) }),
];
PROPS.q2 = (f) => { const out = []; for (let i = 0; i < 10; i++) { const t = ramp(f, 1726 + i * 1.5, 1748 + i * 1.5); if (t > 0 && t < 1) out.push({ id: 'qb' + i, zone: 'hq', type: i % 2 ? 'bill' : 'coin', p: [6.2 + Math.cos(i) * t * 1.2, 3.0 + t * 1.8 - t * t * 2.0, -2.6 + Math.sin(i) * t * 0.8], r: [f * 0.3, i, f * 0.2], s: 1.4 }); }
  out.push({ id: 'wtp', zone: 'hq', type: 'board', text: f < 1716 ? 'SCANNING WALLET…' : 'WILL PAY: $$$$', c: f < 1716 ? '#20232b' : '#d23a3a', fg: '#f6d34a', w: 1.6, h: 0.4, p: [6.0, 0.9, -2.0], r: [0, -0.6, 0], s: 1 });
  return out; };

// ---- t12 1741-1848 "The direct flight to Chicago costs more because they know people will pay it"
const Q12 = [[12.2, -7.2], [11.4, -6.4], [10.6, -5.6], [9.8, -4.8]];
CAM.t12 = [
  { f: 1737, p: [13.4, 2.6, -7.8], l: [13.0, 3.3, -9.9], fov: 40, roll: -3 },
  { f: 1762, p: [13.6, 2.5, -7.6], l: [13.0, 3.2, -9.9], fov: 39, roll: -2 },
  { f: 1782, p: [14.8, 1.7, -4.2], l: [12.4, 1.6, -7.4], fov: 48, roll: 3, e: 'out' },
  { f: 1800, p: [15.0, 1.7, -4.0], l: [12.4, 1.6, -7.4], fov: 47, roll: 3 },
  { f: 1816, p: [9.3, 1.7, -0.9], l: [11.4, 1.5, -6.2], fov: 46, roll: -3, e: 'out', via: [12.6, 2.2, -1.4] },
  { f: 1834, p: [9.2, 1.7, -0.8], l: [11.5, 1.5, -6.4], fov: 45, roll: -4 },
  { f: 1852, p: [12.1, 1.8, -4.3], l: [13.0, 1.5, -9.2], fov: 42, roll: 3, e: 'out' },
];
DOF.t12 = { cinf: 5 };
ACT.t12 = (f) => [
  A('agentG', 'agent', 'term', AG_G, { expr: seq(f, [[1741, 'smile'], [1790, 'smugsmile'], [1822, 'laugh'], [1838, 'grin']]), R: f > 1822 ? 'hold' : 'point', propR: f > 1822 ? 'cash' : null, L: 'hip', talk: talk(f, 1745, 1778) }, { f }),
  ...Q12.map(([x, z], i) => A('bq' + i, ['biz', 'biz3', 'biz2', 'biz'][i], 'term', [x, 0, z], { expr: seq(f + i * 9, [[1741, 'bored'], [1800, 'smirk'], [1823, 'grin']]), R: f > 1822 - i * 3 ? { a: 'hold', b: 'up', t: 0.5 + 0.5 * Math.sin(f * 0.4 + i) } : 'hold', propR: i === 1 ? 'cash' : f > 1822 ? 'cash' : 'briefcase', look: -0.5 }, { f, o: i === 3 ? { tie: '#f6d34a', top: '#4a3a2a' } : {} })),
];
PROPS.t12 = (f) => { const out = [{ id: 'p400', type: 'tag', text: '$400', c: '#ff8a7a', w: 1.0, h: 0.5, p: [13.0, 2.6, -9.0], r: [0, 0, Math.sin(f * 0.12) * 0.1], s: back(ramp(f, 1784, 1794)) }];
  for (let i = 0; i < 18; i++) { const t0 = 1822 + (i * 3) % 24, t = ramp(f, t0, t0 + 18); if (t > 0) out.push({ id: 'cb' + i, type: 'bill', p: L3([Q12[i % 4][0], 1.8, Q12[i % 4][1]], [12.6 + (i % 5) * 0.12, 1.22 + Math.floor(i / 5) * 0.02, -8.5 + (i % 3) * 0.1], sm(t)).map((v, k) => v + (k === 1 ? Math.sin(t * Math.PI) * 0.6 : 0)), r: [t < 1 ? f * 0.3 : -Math.PI / 2, i, 0], s: 1.2 }); }
  if (f > 1826) out.push({ id: 'ka', type: 'board', text: 'KA-CHING!', c: '#f6d34a', w: 1.5, h: 0.45, p: [13.0, 2.0, -8.9], r: [0, 0, 0.1], s: back(ramp(f, 1826, 1834)) });
  return out; };

// ---- m7 1849-1963 "The flight through Chicago is cheap because they're fighting other airlines for Denver"
CAM.m7 = (f) => {
  if (f < 1890) { const T = toyAt(f, BY.m7).p; return { pos: add3(T, [3.5, 2.4, 6.5]), look: add3(T, [-1.5, 0, 0]), fov: 44, roll: -2 + Math.sin(f * 0.06) * 2 }; }
  const D = CITY.DEN, k = eo(ramp(f, 1888, 1902)), T0 = toyAt(1888, BY.m7).p, a = 0.4 + (f - 1890) * 0.012;
  const p1 = [D[0] + Math.sin(a) * 11, 5.5 + Math.sin(f * 0.03), D[2] + Math.cos(a) * 11], l1 = [D[0], 3.0, D[2]];
  const p2 = f > 1926 ? L3(p1, [D[0] + Math.sin(a) * 7, 3.6, D[2] + Math.cos(a) * 7], eo(ramp(f, 1926, 1938))) : p1;
  return { pos: L3(add3(T0, [3.5, 2.4, 6.5]), p2, k), look: L3(add3(T0, [-1.5, 0, 0]), l1, k), fov: 46, roll: Math.sin(f * 0.05) * 4 };
};
DOF.m7 = { cinf: 3 };
ACT.m7 = (f) => [
  A('exec', 'exec', 'map', [CITY.DEN[0] + 2.4, 0, CITY.DEN[2] + 2.0], { expr: seq(f, [[1849, 'smirk'], [1900, 'angry'], [1930, 'nervous'], [1946, 'angry']]), L: { a: 'hang', b: 'up', t: 0.5 + 0.5 * Math.sin(f * 0.35) }, R: 'point', talk: talk(f, 1905, 1958), look: -0.5 }, { f, s: 1.6 }),
  A('rival', 'biz3', 'map', [CITY.DEN[0] - 2.8, 0, CITY.DEN[2] + 1.0], { expr: seq(f, [[1849, 'smirk'], [1910, 'angry'], [1940, 'laugh']]), R: 'holdUp', propR: 'cash', L: 'point', look: 0.5 }, { f, s: 1.6, o: { top: '#8a1f2a', tie: '#20232b' } }),
];
PROPS.m7 = (f) => { const D = CITY.DEN, out = []; const price = f < 1904 ? '$250' : f < 1922 ? '$210' : f < 1940 ? '$195' : '$180';
  if (f < 1890) out.push({ id: 'cheap', zone: 'map', type: 'tag', text: '$180', c: '#5fd47a', w: 1.4, h: 0.7, p: add3(toyAt(f, BY.m7).p, [0, 1.4, 0]), r: [0, 0.3, Math.sin(f * 0.2) * 0.15], s: 1 });
  out.push({ id: 'dprice', zone: 'map', type: 'board', text: ['DENVER', price], c: '#20232b', fg: '#f6d34a', w: 2.2, h: 1.4, p: [D[0], 6.2, D[2] - 1.2], r: [0, 0.3, 0], s: 1 + (f % 18 < 3 && f > 1900 ? 0.08 : 0) });
  if (f > 1900) out.push({ id: 'vs', zone: 'map', type: 'board', text: 'PRICE WAR!', c: '#d23a3a', fg: '#ffffff', w: 2.4, h: 0.6, p: [D[0], 7.4, D[2] - 1.2], r: [0, 0.3, Math.sin(f * 0.3) * 0.08], s: back(ramp(f, 1900, 1910)) });
  for (let i = 0; i < 8; i++) { const t = ((f - 1900) * 0.03 + i / 8) % 1; if (f > 1900) out.push({ id: 'ws' + i, zone: 'map', type: 'star', c: ['#f6d34a', '#ff8a7a', '#7cc4ff'][i % 3], p: [D[0] + Math.cos(i * 0.8) * (1 + t * 3), 3.5 + Math.sin(i) * 1.2, D[2] + Math.sin(i * 0.8) * (1 + t * 3)], r: [0, f * 0.2, 0], s: 1.6 * (1 - t), shadow: false }); }
  return out; };

// ---- m8 1964-2047 "So when you skip the last leg you're not stealing a seat"
CAM.m8 = [
  { f: 1960, p: [HERO_CHI[0] + 7, 5.5, HERO_CHI[2] + 9], l: [HERO_CHI[0] - 1, 2.4, HERO_CHI[2] - 1], fov: 46, roll: -3 },
  { f: 1988, p: [HERO_CHI[0] + 5.2, 4.2, HERO_CHI[2] + 7.0], l: [HERO_CHI[0] - 1.5, 2.6, HERO_CHI[2] - 1.5], fov: 44, roll: 2, e: 'out' },
  { f: 2004, p: [HERO_CHI[0] + 2.5, 5.0, HERO_CHI[2] + 9.5], l: [HERO_CHI[0] - 3, 2.8, HERO_CHI[2] - 3], fov: 50, roll: -2, e: 'out' },
  { f: 2018, p: [HERO_CHI[0] + 1.5, 5.2, HERO_CHI[2] + 9.5], l: [HERO_CHI[0] - 5, 2.9, HERO_CHI[2] - 3], fov: 50, roll: -3 },
  { f: 2030, p: [HERO_CHI[0] + 3.8, 3.4, HERO_CHI[2] + 6.2], l: [HERO_CHI[0], 2.5, HERO_CHI[2]], fov: 44, roll: 3, e: 'out' },
  { f: 2052, p: [HERO_CHI[0] + 3.6, 3.4, HERO_CHI[2] + 6.0], l: [HERO_CHI[0], 2.5, HERO_CHI[2]], fov: 43, roll: 4 },
];
DOF.m8 = { cinf: 3 };
ACT.m8 = (f) => [mapHero(f, HERO_CHI, { expr: seq(f, [[1964, 'grin'], [1998, 'smugsmile'], [2012, 'smile'], [2030, 'beam']]), L: f < 2012 ? { a: 'hang', b: 'wave', t: f > 1996 ? 0.5 + 0.5 * Math.sin(f * 0.5) : 0 } : 'up', R: f < 2012 ? 'thumb' : 'up', headTilt: f > 2012 && f < 2030 ? q(Math.sin(f * 0.5) * 8, 1) : undefined, look: -0.4 }, { o: { backpack: '#c8463a' } })];
PROPS.m8 = (f) => { const out = []; const T = toyAt(f, BY.m8);
  if (T && f > 1998) out.push({ id: 'seatOK', zone: 'map', type: 'seatTag', text: 'SEAT PAID ✓', c: '#4ac46a', p: add3(T.p, [0, 1.1, 0]), r: [0, 0.3, 0], s: 2.6 });
  if (f > 2028) out.push({ id: 'chk', zone: 'map', type: 'check', p: [HERO_CHI[0], 4.6, HERO_CHI[2]], r: [0, 0.4, 0], s: 2.2 * back(ramp(f, 2028, 2038)) });
  if (f > 2012) out.push({ id: 'nots', zone: 'map', type: 'board', text: 'NOT STOLEN', c: '#4ac46a', fg: '#ffffff', w: 2.6, h: 0.7, p: [HERO_CHI[0] + 1.6, 3.2, HERO_CHI[2] + 0.8], r: [0, 0.4, 0], s: back(ramp(f, 2012, 2022)) });
  return out; };

// ---- q3 2048-2092 "You're exposing the price"
CAM.q3 = [
  { f: 2044, p: [-3.0, 2.2, 3.0], l: [-8.2, 2.5, -0.6], fov: 52, roll: -4 },
  { f: 2064, p: [-4.2, 2.2, 2.4], l: [-8.6, 2.6, -0.5], fov: 50, roll: 2, e: 'out' },
  { f: 2076, p: [-3.6, 2.1, 4.6], l: [-7.6, 2.0, 0.4], fov: 50, roll: 3, e: 'out' },
  { f: 2096, p: [-3.7, 2.1, 4.7], l: [-7.6, 2.0, 0.4], fov: 49, roll: 4 },
];
DOF.q3 = { cinf: 5 };
ACT.q3 = (f) => [
  A('hero', 'hero', 'hq', [-7.4, 0, 1.9], { expr: seq(f, [[2048, 'sly'], [2058, 'grin'], [2068, 'beam']]), L: f < 2052 ? 'hold' : { a: 'hold', b: 'point', t: sm(ramp(f, 2052, 2062)) }, R: 'thumb', look: -0.8 }, { f, flip: true }),
  A('exec', 'exec', 'hq', [-4.6, 0, -1.6], { expr: seq(f, [[2048, 'smirk'], [2062, 'shock'], [2074, 'nervous']]), L: f > 2062 ? 'up' : 'hip', R: f > 2062 ? 'up' : 'hold', look: -0.6 }, { f, sq: f >= 2062 && f < 2066 ? 0.05 : 0 }),
];
PROPS.q3 = (f) => { const out = []; for (let i = 0; i < 8; i++) { const t = ramp(f, 2066 + i, 2090 + i); if (t > 0 && t < 1) out.push({ id: 'rv' + i, zone: 'hq', type: 'star', c: '#f6d34a', p: [-8.6, 2.7 + Math.sin(i * 0.8) * 1.5 * t, -0.5 + Math.cos(i * 0.8) * 3 * t], r: [0, Math.PI / 2, f * 0.2], s: 1.4 * (1 - t) + 0.2, shadow: false }); } return out; };

// ---- q4 2093-2157 "And that's the one thing they can't forgive" — the spectacle
CAM.q4 = (f) => { const k1 = eo(ramp(f, 2093, 2104));
  const pA = [-3.7, 2.1, 4.7], lA = [-7.6, 2.0, 0.4], pB = [1.9, 1.75, -0.6], lB = [0, 1.55, -3.9];
  let p = L3(pA, pB, k1), l = L3(lA, lB, k1), fov = lerp(43, 46, k1);
  if (f > 2130) { const k2 = eo(ramp(f, 2130, 2140)); p = L3(p, [3.6, 3.0, 3.2], k2); l = L3(l, [0, 1.7, -3.6], k2); fov = lerp(fov, 56, k2); }
  return { pos: p, look: l, fov, roll: Math.sin(f * 0.07) * 3 }; };
kick(2135, 0.12); kick(2141, 0.08); kick(2147, 0.06);
DOF.q4 = { cinf: 4 };
ACT.q4 = (f) => [
  A('exec', 'exec', 'hq', EXEC, { expr: seq(f, [[2093, 'stern'], [2110, 'angry'], [2134, 'angry']]), L: f < 2128 ? 'hip' : { a: 'up', b: 'hold', t: f < 2135 ? 0 : 1 }, R: f < 2128 ? 'point' : { a: 'up', b: 'hold', t: f < 2135 ? 0 : 1 }, talk: talk(f, 2098, 2128) }, { f, sq: f >= 2135 && f < 2140 ? -0.05 : 0, roll: f > 2135 ? q(Math.sin(f * 1.3) * 0.03, 3) : undefined }),
  A('hero', 'hero', 'hq', [2.6, 0, -1.2], { expr: seq(f, [[2093, 'smugsmile'], [2135, 'shock'], [2146, 'nervous']]), L: f > 2135 ? 'mouth' : 'hip', R: 'thumb', look: -0.6 }, { f }),
  A('aide', 'biz3', 'hq', [-2.4, 0, -3.4], { expr: seq(f, [[2093, 'nervous'], [2135, 'shock']]), L: f > 2135 ? 'up' : 'hang', R: f > 2135 ? 'up' : 'hang', look: 0.6 }, { f }),
];
PROPS.q4 = (f) => { const out = [];
  for (let i = 0; i < 3; i++) { const u = ((f - 2100) * 0.04 + i / 3) % 1; if (f > 2100) out.push({ id: 'st' + i, zone: 'hq', type: 'puff', c: '#ffffff', p: [(i - 1) * 0.35, 2.05 + u * 1.1, -4.0], s: 0.25 + u * 0.4, shadow: false }); }
  for (let i = 0; i < 40; i++) { const u = ramp(f, 2135 + (i % 5), 2157 + (i % 5) * 2); if (u <= 0) continue; const a = i * 0.618 * 6.283, el = (i % 7) / 7;
    out.push({ id: 'ex' + i, zone: 'hq', type: ['bill', 'paper', 'coin', 'bill'][i % 4], p: [Math.cos(a) * u * (2.5 + el * 2), 1.05 + u * (3.2 - el * 1.5) - u * u * 2.0, -3.2 + Math.sin(a) * u * (1.8 + el)], r: [u * 9 + i, u * 7, i], s: 1.3 }); }
  if (f > 2142) { const t = ramp(f, 2142, 2156); out.push({ id: 'plq', zone: 'hq', type: 'board', text: ['OUR PROMISE:', 'FAIR PRICES ♥'], c: '#c9a44a', fg: '#3a2a22', w: 1.6, h: 0.9, p: [3.0, lerp(3.6, 0.5, ei(t)), -6.6 + t * 0.4], r: [0, 0, lerp(0, 1.2, t)], s: 1 }); }
  else out.push({ id: 'plq', zone: 'hq', type: 'board', text: ['OUR PROMISE:', 'FAIR PRICES ♥'], c: '#c9a44a', fg: '#3a2a22', w: 1.6, h: 0.9, p: [3.0, 3.6, -6.75], r: [0, 0, 0], s: 1 });
  out.push({ id: 'ban', zone: 'hq', type: 'banned', p: [-1.3, 1.45, -3.0], r: [-0.2, 0, 0.05 + (f > 2135 ? (f - 2135) * 0.05 : 0)], s: 0.7 });
  return out; };

// ---- t13 2158-2250 "Is skiplagging smart or shady? Tell me in the comments"
const SP = [30.5, 0, 3.5];
CAM.t13 = [
  { f: 2154, p: [37, 2.0, 9.5], l: [30.2, 2.2, 3.0], fov: 46, roll: -3 },
  { f: 2180, p: [35.2, 1.8, 7.8], l: [30.2, 2.2, 3.0], fov: 44, roll: 2, e: 'out' },
  { f: 2204, p: [35.0, 1.8, 7.5], l: [30.2, 2.3, 3.2], fov: 43, roll: 3 },
  { f: 2212, p: [34.6, 1.7, 6.4], l: [31.4, 2.3, 1.6], fov: 42, roll: -2, e: 'out' },
  { f: 2219, p: [34.5, 1.7, 6.3], l: [31.4, 2.3, 1.6], fov: 42, roll: -3 },
  { f: 2226, p: [34.6, 1.7, 7.6], l: [29.4, 2.2, 5.4], fov: 42, roll: 3, e: 'out' },
  { f: 2234, p: [34.5, 1.7, 7.5], l: [29.4, 2.2, 5.4], fov: 42, roll: 2 },
  { f: 2244, p: [33.6, 1.6, 5.2], l: [30.4, 1.5, 3.6], fov: 40, roll: -2, e: 'out' },
  { f: 2256, p: [33.5, 1.6, 5.1], l: [30.4, 1.5, 3.6], fov: 39, roll: -3 },
];
DOF.t13 = { cinf: 4 };
ACT.t13 = (f) => [
  A('hero', 'hero', 'term', [SP[0] + 0.2, 0, SP[2] + 0.9], { expr: seq(f, [[2158, 'think'], [2180, 'smirk'], [2207, 'beam'], [2221, 'nervous'], [2232, 'wink']]), L: f < 2180 ? 'chin' : { a: 'hip', b: 'up', t: 0.35 }, R: f < 2180 ? 'hang' : f > 2232 ? 'point' : { a: 'hip', b: 'up', t: 0.35 }, look: f > 2232 ? 0 : q(Math.sin(f * 0.2) * 0.6) }, { f }),
  A('smA', 'tourist', 'term', [SP[0] + 1.7, 0, SP[2] - 1.6], { expr: seq(f, [[2158, 'beam'], [2207, 'laugh']]), L: 'up', R: f > 2207 ? 'up' : 'thumb', look: -0.4 }, { f, bob: f > 2207 && f < 2221 ? Math.abs(Math.sin(f * 0.5)) * 0.15 : 0 }),
  A('smB', 'mom', 'term', [SP[0] + 2.9, 0, SP[2] - 2.2], { expr: seq(f, [[2158, 'smile'], [2207, 'beam']]), R: 'thumb', look: -0.5 }, { f }),
  A('shA', 'biz', 'term', [SP[0] - 1.6, 0, SP[2] + 2.4], { expr: seq(f, [[2158, 'stern'], [2221, 'angry']]), L: 'cross', R: 'cross', look: 0.5 }, { f }),
  A('shB', 'granny', 'term', [SP[0] - 2.6, 0, SP[2] + 3.0], { expr: seq(f, [[2158, 'stern'], [2221, 'smirk']]), R: 'hold', propR: 'book', L: f > 2221 ? 'point' : 'hang', look: 0.6 }, { f }),
  A('agentE', 'agent', 'term', [26.0, 0, -1.4], { expr: seq(f, [[2158, 'stern'], [2232, 'think']]), R: 'hold', propR: 'clipboard', look: 0.5 }, { f }),
];
PROPS.t13 = (f) => { const out = [];
  if (f > 2207 && f < 2234) out.push({ id: 'chk', type: 'check', p: [SP[0] + 1.6, 3.7, SP[2] - 1.6], r: [0, 0.7, 0], s: 1.4 * back(ramp(f, 2207, 2214)) });
  if (f > 2221 && f < 2246) out.push({ id: 'xx', type: 'x', p: [SP[0] - 1.6, 3.4, SP[2] + 2.4], r: [0, 0.7, 0], s: 0.9 * back(ramp(f, 2221, 2228)) });
  if (f > 2232) out.push({ id: 'cm', type: 'board', text: 'COMMENTS ↓', c: '#3d7fc4', fg: '#ffffff', w: 1.8, h: 0.5, p: [SP[0] + 0.2, 2.95, SP[2] + 0.9], r: [0, 0.7, 0], s: back(ramp(f, 2232, 2240)) });
  const t = ramp(f, 2160, 2250); out.push({ id: 'endp', type: 'plane', p: [lerp(-30, 40, t), lerp(20, 42, t), -16], r: [0, 0.2, 0.25], s: 0.9 });
  return out; };

// ---------------- exports ----------------
export const actorsAt = (f, sh, T) => { T_ = T; const fn = ACT[sh.id]; return fn ? fn(f).filter(Boolean) : []; };
export const propsAt = (f, sh) => { const fn = PROPS[sh.id]; const z = sh.zone; return (fn ? fn(f) : []).filter(Boolean).map((o) => ({ zone: z, ...o })); };
