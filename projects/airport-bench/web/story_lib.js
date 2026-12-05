// Shared helpers for the "Stuck at the Airport" story: easing, lights, camera keys + finishing (whips, handheld, roll, kicks),
// cast objects, character life (blinks, expressions, gestures, walks), crowds, 3D props held in hands.
import * as LY from './layout.js';
import { HERO } from './toon.js';
export { LY };

export const PI = Math.PI, D2R = PI / 180;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const L3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const ramp = (f, a, b) => clamp((f - a) / (b - a));
export const sm = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const ss = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const eo = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const eo5 = (t) => 1 - Math.pow(1 - clamp(t), 5);
export const ei = (t) => Math.pow(clamp(t), 3);
export const lin = (t) => clamp(t);
export const back = (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
export const pulse = (f, f0, len) => { const t = (f - f0) / len; return t < 0 || t > 1 ? 0 : Math.sin(t * PI); };
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const nz = (x, seed = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i + seed * 57.3), hash(i + 1 + seed * 57.3), u) * 2 - 1; };
export const q2 = (x) => Math.round(x * 50) / 50;          // 0.02 steps (never coarser for motion)
export const EASE = { ss, sm, eo, eo5, ei, lin, back };

// ---------- lights ----------
const DEF = { sunDisc: '#000000', sunSize: 0, stars: 0, fillCol: '#ffffff', fillI: 0, gain: '#ffffff', lift: '#000000', haze: '#ffffff', hazeK: 0, sat: 1.1, vig: 0.22, shadowExt: 30 };
const P_ = (o) => ({ ...DEF, skyLow: o.skyHor, ...o });
export const LT = {
  day: P_({ az: -115, el: 40, sky: '#cfe2f7', ground: '#b8a888', hemi: 1.25, sun: '#fff3dc', sunI: 2.3, fog: '#d6e6f5', fogNear: 120, fogFar: 2200, skyTop: '#3f86d8', skyHor: '#cfe6f8', sat: 1.12, vig: 0.2, fillI: 0.35 }),
  dawn: P_({ az: -150, el: 13, sky: '#f0c8c0', ground: '#a08878', hemi: 1.2, sun: '#ffc48a', sunI: 2.4, fog: '#f4cfb8', fogNear: 100, fogFar: 1800, skyTop: '#5c7cd0', skyHor: '#ffc9a0', sunDisc: '#fff0c8', sunSize: 0.004, sat: 1.15, vig: 0.22, shadowExt: 34, fillI: 0.3 }),
  sunset: P_({ az: -100, el: 6, sky: '#e6b0c4', ground: '#846474', hemi: 1.12, sun: '#ffab6a', sunI: 2.6, fog: '#f2b48c', fogNear: 90, fogFar: 1600, skyTop: '#4a4fa8', skyHor: '#ffb070', sunDisc: '#fff0b0', sunSize: 0.006, sat: 1.18, vig: 0.24, shadowExt: 36, fillI: 0.25 }),
  night: P_({ az: -60, el: 38, sky: '#7590e0', ground: '#34407a', hemi: 1.35, sun: '#aac4ff', sunI: 0.95, fog: '#1d2c66', fogNear: 80, fogFar: 1400, skyTop: '#081440', skyHor: '#2848a0', stars: 0.9, sat: 1.22, vig: 0.28, fillI: 0.45, fillCol: '#ffd9a0' }),
  rain: P_({ az: -120, el: 52, sky: '#b6c6da', ground: '#7a8494', hemi: 1.35, sun: '#e2eaf6', sunI: 1.05, fog: '#9aaabf', fogNear: 40, fogFar: 700, skyTop: '#6f7f99', skyHor: '#aab8cc', sat: 1.02, vig: 0.26, fillI: 0.45 }),
  studio: P_({ az: -60, el: 55, sky: '#eadccc', ground: '#5a5048', hemi: 1.25, sun: '#fff0d8', sunI: 2.2, fog: '#2a2c33', fogNear: 60, fogFar: 400, skyTop: '#1a1c22', skyHor: '#2a2c33', sat: 1.12, vig: 0.3, shadowExt: 16, fillI: 0.45 }),
  hosp: P_({ az: -120, el: 48, sky: '#dff2ee', ground: '#9ab8b0', hemi: 1.4, sun: '#f4fbff', sunI: 1.9, fog: '#cfe8e8', fogNear: 60, fogFar: 600, skyTop: '#6fb0e0', skyHor: '#e0f2f8', sat: 1.1, vig: 0.22, shadowExt: 12, fillI: 0.4 }),
  shelter: P_({ az: -140, el: 42, sky: '#f0d8b8', ground: '#8a6a4a', hemi: 1.25, sun: '#ffd9a8', sunI: 1.9, fog: '#e8c9a0', fogNear: 60, fogFar: 600, skyTop: '#7f9fd0', skyHor: '#f0d8b8', sat: 1.12, vig: 0.24, shadowExt: 14, fillI: 0.35 }),
};
const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const toHex = (a) => '#' + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
export const mixC = (a, b, t) => { const A = hx(a), B = hx(b); return toHex(A.map((v, i) => lerp(v, B[i], t))); };
export const mixL = (A, B, t) => { const o = {}; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) { const a = A[k], b = B[k];
  if (typeof a === 'number' && typeof b === 'number') o[k] = lerp(a, b, t);
  else if (typeof a === 'string' && typeof b === 'string' && a[0] === '#' && b[0] === '#') o[k] = mixC(a, b, t);
  else o[k] = t < 0.5 ? (a ?? b) : (b ?? a); } return o; };
export const withL = (name, over = {}) => ({ ...LT[name], ...over });

// ---------- camera ----------
/** keys [{f, pos, look, fov, roll, e}] in absolute frames; the destination key's easing e drives each segment. */
export const spline = (pts, u) => {
  const n = pts.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
  return p1.map((_, k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t));
};
export const camK = (K, f) => {
  if (f <= K[0].f) return { pos: [...K[0].pos], look: [...K[0].look], fov: K[0].fov ?? 40, roll: K[0].roll || 0 };
  const n = K.length - 1;
  if (f >= K[n].f) { // keep drifting along the last segment so the camera never parks
    const a = K[n - 1] || K[n], b = K[n], span = Math.max(1, b.f - a.f), k = (f - b.f) / span * 0.3;
    return { pos: b.pos.map((v, i) => v + (b.pos[i] - a.pos[i]) * k), look: b.look.map((v, i) => v + (b.look[i] - a.look[i]) * k), fov: b.fov ?? 40, roll: b.roll || 0 };
  }
  let i = 0; while (f > K[i + 1].f) i++;
  const a = K[i], b = K[i + 1], t = (EASE[b.e || 'ss'] || ss)((f - a.f) / (b.f - a.f));
  const pos = b.path ? spline([a.pos, ...b.path, b.pos], t) : L3(a.pos, b.pos, t);
  const look = b.lpath ? spline([a.look, ...b.lpath, b.look], t) : L3(a.look, b.look, t);
  return { pos, look, fov: lerp(a.fov ?? 40, b.fov ?? 40, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
};
/** rotate the look point around the camera: yaw > 0 pans RIGHT (screen), pitch > 0 tilts UP (degrees) */
export const rotLook = (pos, look, yawDeg, pitchDeg) => {
  const d = look.map((v, i) => v - pos[i]), n = Math.hypot(...d) || 1;
  let az = Math.atan2(d[2], d[0]) + yawDeg * D2R, el = Math.atan2(d[1], Math.hypot(d[0], d[2])) + pitchDeg * D2R; el = clamp(el, -1.5, 1.5);
  return [pos[0] + Math.cos(el) * Math.cos(az) * n, pos[1] + Math.sin(el) * n, pos[2] + Math.cos(el) * Math.sin(az) * n];
};
/** handheld noise + base roll drift + impact kicks + whip in/out. S: shot; nx: next shot (for the out-whip). */
export const finishCam = (c, f, S, nx) => {
  const sd = S.seed || 1, hn = S.hand ?? 1;
  c.roll = (c.roll || 0) + (S.rollAmp ?? 1.6) * Math.sin((f + sd * 37) * 0.045) + 0.5 * Math.sin(f * 0.13 + sd);
  c.pos = c.pos.map((v, i) => v + hn * 0.014 * nz(f * 0.06, sd * 3 + i));
  let yaw = hn * 0.35 * nz(f * 0.045, sd * 5 + 11), pit = hn * 0.28 * nz(f * 0.05, sd * 7 + 23);
  for (const [kf, amp] of S.kicks || []) { const d = Math.round(f) - kf;   // crisp per-frame shake (no sub-frame ghosts)
    if (d >= 0 && d < 10) { const k = amp * (1 - d / 10), s = Math.sin(d * 2.7) * k; pit += s * 1.6; yaw += Math.cos(d * 2.1) * k * 0.9; c.roll += s * 2.5; c.fov *= 1 - 0.012 * k * (d < 3 ? 1 : 0); } }
  // whip into this shot: start rotated against the travel direction and swing onto the composition
  const T = S.T || [0, 0], inN = S.inN ?? 12;
  if ((T[0] || T[1]) && f < S.a + inN) { const k = 1 - eo((f - S.a) / inN); yaw += -T[0] * k; pit += -T[1] * k; c.roll += -T[0] * k * 0.16; }
  // whip out of this shot (continues through the next shot's dissolve)
  if (nx && nx.T && (nx.T[0] || nx.T[1])) { const outN = S.outN ?? 8, f0 = S.b - outN + 1, f1 = S.b + (nx.dis || 0);
    if (f >= f0) { const k = ei((f - f0) / Math.max(1, f1 - f0 + 1)); yaw += nx.T[0] * k; pit += nx.T[1] * k; c.roll += nx.T[0] * k * 0.16; } }
  if (yaw || pit) c.look = rotLook(c.pos, c.look, yaw, pit);
  if (S.box && f >= (S.boxFrom ?? -1e9)) { const B = S.box; c.pos = [clamp(c.pos[0], B[0], B[1]), clamp(c.pos[1], B[2], B[3]), clamp(c.pos[2], B[4], B[5])]; }
  return c;
};
export const HALLBOX = [-35.4, 35.4, 0.35, 9.3, -13.55, 13.55];

// ---------- cast (same objects as the design sheet) ----------
export const C = {
  hero0: HERO(0), hero1: HERO(1), hero2: HERO(2), hero3: HERO(3),
  heroGag: { ...HERO(0), beard: '#f2efe8', longBeard: 1.0, web: true },
  chief: { outfit: 'border', hat: 'peakcap', moustache: '#8a8580', shoes: '#1a1a22' },
  rookie: { outfit: 'border', hat: 'peakcap', glasses: 'round', shoes: '#1a1a22' },
  pharma: { outfit: 'pharmacist', hairStyle: 'bun', hair: '#8a3b24', glasses: 'round', shoes: '#3b3f52' },
  cook: { outfit: 'cook', hat: 'toque', moustache: '#2a1f1a', shoes: '#24222a' },
  reporter: { outfit: 'trench', top: '#b08a5a', hat: 'pressFedora', hatCol: '#4a4552', tie: '#7c2630', shoes: '#3b2a22' },
  photog: { outfit: 'hivisY', top: '#5f7d3a', hat: 'cap', hatCol: '#3b5b9a', shoes: '#3b2a22' },
  producer: { outfit: 'suit', top: '#6b3c8f', shirt: '#f2c14e', glasses: 'aviator', hairStyle: 'bald', hair: '#2a1f1a', shoes: '#1a1a22' },
  director: { outfit: 'turtleneck', scarf: '#d8343c', hat: 'beret', goatee: '#2a1f1a', shoes: '#1a1a22' },
  actor: { outfit: 'heroBlazer', top: '#e5b83a', hair: '#3a2a22', hairStyle: 'hair', moustache: '#3a2a22', shoes: '#5a3524' },
  thief: { outfit: 'stripes', hat: 'beanie', hatCol: '#2a2730', mask: true, shoes: '#1a1a22' },
  medic: { outfit: 'paramedic', hat: 'cap', hatCol: '#2f7d4f', shoes: '#1a1a22' },
  nurse: { outfit: 'scrubs', hat: 'nursecap', hairStyle: 'pigtails', hair: '#c9a050', shoes: '#f4f6f8' },
  postman: { outfit: 'postman', hat: 'cap', hatCol: '#3d63b0', moustache: '#5a3b2a', shoes: '#1a1a22' },
  marshal: { outfit: 'hivisY', top: '#30364a', hat: 'earmuffs', hairStyle: 'spiky', hair: '#c98a3a', shoes: '#1a1a22' },
  agent: { outfit: 'airline', top: '#1f7a7a', scarf: '#f2c14e', hat: 'pillbox', hatCol: '#1f7a7a', hairStyle: 'bun', hair: '#2b211c', shoes: '#1a1a22' },
  agent2: { outfit: 'airline', top: '#b0413e', scarf: '#ffffff', hat: 'pillbox', hatCol: '#b0413e', hairStyle: 'bun', hair: '#6b4226', shoes: '#1a1a22' },
  agent3: { outfit: 'airline', top: '#e08a24', scarf: '#24305a', hat: 'pillbox', hatCol: '#24305a', hairStyle: 'hair', hair: '#2a1f1a', moustache: '#2a1f1a', shoes: '#1a1a22' },
  agent4: { outfit: 'airline', top: '#2a9d8f', scarf: '#ffd23f', hat: 'pillbox', hatCol: '#2a9d8f', hairStyle: 'curly', hair: '#1e1714', shoes: '#1a1a22' },
  agent5: { outfit: 'airline', top: '#6b3c8f', scarf: '#ffffff', hat: 'pillbox', hatCol: '#6b3c8f', hairStyle: 'bun', hair: '#c98a3a', glasses: 'round', shoes: '#1a1a22' },
  cleaner: { outfit: 'overalls', top: '#8a96a8', pants: '#4f5d73', hat: 'cap', hatCol: '#f2c14e', shoes: '#1a1a22' },
  tourist: { outfit: 'hawaii', top: '#f08a24', hat: 'sunhat', hatCol: '#f3d36b', glasses: 'aviator', shoes: '#c0392b' },
  granny: { outfit: 'cardigan', top: '#9b5fa8', hairStyle: 'curly', hair: '#e9e5dd', glasses: 'round', shoes: '#5a3524' },
  kid: { kid: true, outfit: 'school', top: '#f2c14e', pants: '#3b5b9a', hat: 'pomhat', hatCol: '#d8343c', backpack: '#3f8f6f', shoes: '#d8343c' },
  porter: { outfit: 'vest', top: '#c0392b', hat: 'flatcap', hatCol: '#3b3f52', moustache: '#3a2a22', shoes: '#1a1a22' },
};
// background travellers: new for this video, seeded variety
{ const OUT = ['tee', 'hoodie', 'coat', 'dress', 'cardigan', 'suit', 'trench', 'turtleneck', 'vest', 'tee', 'coat', 'hoodie'];
  const COL = ['#d23a33', '#2f6fb8', '#2a9d8f', '#f08a24', '#8a4fbf', '#e05a8a', '#3f8f6f', '#c9a050', '#5a6b8c', '#b0413e', '#4f9fd9', '#7a5a3a', '#e0b03a', '#3b5b9a'];
  const HAIR = ['#2a1f1a', '#6b4226', '#c98a3a', '#1e1714', '#e9e5dd', '#8a3b24', '#3a2a22'];
  const HS = ['hair', 'bun', 'curly', 'spiky', 'long', 'pigtails', 'bald', 'hair'];
  const HATS = [null, null, null, 'cap', 'beanie', 'fedora', 'beret', 'flatcap', 'bowler', null];
  for (let i = 0; i < 22; i++) { const r = (k) => hash(i * 13.7 + k * 3.1);
    const o = { outfit: OUT[Math.floor(r(1) * OUT.length)], top: COL[Math.floor(r(2) * COL.length)], pants: ['#3b3f52', '#5d86b8', '#4a3a2a', '#2a2c33'][Math.floor(r(3) * 4)],
      hair: HAIR[Math.floor(r(4) * HAIR.length)], hairStyle: HS[Math.floor(r(5) * HS.length)], shoes: ['#1a1a22', '#5a3524', '#c0392b', '#3b3f52'][Math.floor(r(6) * 4)] };
    const h = HATS[Math.floor(r(7) * HATS.length)]; if (h) { o.hat = h; o.hatCol = COL[Math.floor(r(8) * COL.length)]; }
    if (r(9) < 0.25) o.glasses = 'round'; if (r(10) < 0.2 && o.hairStyle !== 'long') o.moustache = o.hair; if (r(11) < 0.3) o.backpack = COL[Math.floor(r(12) * COL.length)];
    if (i % 7 === 3) o.kid = true;
    C['x' + i] = o; } }
export const NX = 22;

// ---------- character life ----------
export const blink = (f, seed) => { const per = 52 + Math.floor(hash(seed) * 40), ph = (f + Math.floor(hash(seed + 3) * 97)) % per; return ph < 3; };
/** timeline pick: [[f0, v0], [f1, v1], ...] -> value of the last key at or before f */
export const at = (f, tl) => { let v = tl[0][1]; for (const [k, x] of tl) if (f >= k) v = x; return v; };
/** arm timeline with blends: [[f0,'hang'], [f1,'point'], ...]; blend over n frames after each key */
export const arm = (f, tl, n = 5) => { let i = -1; for (let k = 0; k < tl.length; k++) if (f >= tl[k][0]) i = k; if (i <= 0) return tl[0][1];
  const t = (f - tl[i][0]) / n; if (t >= 1) return tl[i][1]; return { a: tl[i - 1][1], b: tl[i][1], t: q2(sm(t)) }; };
/** flapping mouth while speaking between [a,b] */
export const talk = (f, a, b, seed = 1) => (f >= a && f <= b ? [0, 0.3, 0.8, 0.3, 0.8, 0][Math.floor((f + seed * 3) / 3) % 6] : 0);
/** a character spec. o = cast key; opts = face/arms; extra: s, sit, flip, roll, alpha... Every actor gets idle sway + bob. */
export const A = (key, x, y, z, opts = {}, extra = {}) => {
  const f = extra.f ?? 0, sd = extra.seed ?? key.length * 7 + x * 3;
  const o = { expr: 'neutral', ...opts }; if (o.blink === undefined) o.blink = blink(f, sd);
  if (o.walk !== undefined) o.walk = q2(((o.walk % 1) + 1) % 1);
  const sway = extra.still ? 0 : 0.026 * Math.sin((f + sd * 11) * 0.09);
  const bob = extra.still ? 0 : 0.012 * Math.sin((f + sd * 5) * 0.17);
  return { id: key, o: C[key], opts: o, x, y: y + (extra.sit ? 0 : 0) + (opts.walk !== undefined ? 0 : bob), z, s: extra.s ?? (C[key]?.kid ? 1.05 : 1.15), sit: !!extra.sit, flip: !!extra.flip,
    roll: (extra.roll || 0) + sway, yaw: extra.yaw || 0, pitch: extra.pitch || 0, alpha: extra.alpha, order: extra.order, ground: extra.ground, noTilt: extra.noTilt, shadow: extra.shadow, blob: extra.blob, res: extra.res };
};
/** walk helper: position along a straight path at speed v (m/s), returns [x, z, phase] */
export const walkPath = (f, f0, p0, p1, v = 1.3, stride = 0.62) => { const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), d = clamp(Math.max(0, f - f0) / 30 * v, 0, len), t = len ? d / len : 1;
  return [lerp(p0[0], p1[0], t), lerp(p0[1], p1[1], t), d >= len ? null : d / (2 * stride)]; };

// ---------- 3D props held in hands ----------
const ARMXY = (bt, hcy) => ({ hang: [78, bt + 190], hip: [64, bt + 150], wave: [128, bt - 70], up: [100, bt - 110], point: [186, bt + 34], hold: [36, bt + 118],
  holdUp: [100, bt + 50], staff: [100, bt + 96], chin: [20, hcy + 92], mouth: [44, hcy + 56], cross: [-26, bt + 96], thumb: [136, bt + 34] });
/** world position of a card's hand. side: 'L' | 'R'. cam: camera {pos}. */
export const handW = (a, side, cam, fwd = 0.07) => {
  const kid = !!(a.o && a.o.kid), BH = kid ? 170 : 225, LL = kid ? 175 : 255, bt = a.sit ? -BH : -LL - BH, hcy = bt - 62;
  const sp = a.opts[side] ?? 'hang', P = ARMXY(bt, hcy), sx = side === 'L' ? -1 : 1;
  const get = (n) => { const p = P[n] || P.hang; return [p[0] * sx * (n === 'cross' ? 1 : 1), p[1]]; };
  let h; if (sp && typeof sp === 'object') { const pa = get(sp.a), pb = get(sp.b); h = [lerp(pa[0], pb[0], sp.t), lerp(pa[1], pb[1], sp.t)]; } else h = get(sp);
  const k = 0.00225 * a.s, th = Math.atan2(cam.pos[0] - a.x, cam.pos[2] - a.z) + (a.yaw || 0), fl = a.flip ? -1 : 1;
  const R = [Math.cos(th), 0, -Math.sin(th)], F = [Math.sin(th), 0, Math.cos(th)];
  const lx = h[0] * k * fl, ly = -h[1] * k, rr = a.roll || 0, rx = lx * Math.cos(rr) - ly * Math.sin(rr), ry = lx * Math.sin(rr) + ly * Math.cos(rr);
  const y0 = a.y; // sit: a.y is the seat (card origin); stand: soles
  return [a.x + R[0] * rx + F[0] * fwd, y0 + ry, a.z + R[2] * rx + F[2] * fwd];
};
/** head-top position of a card (for "?" marks etc.) */
export const headW = (a, up = 0.25) => { const kid = !!(a.o && a.o.kid), H = (a.sit ? 225 + 162 : (kid ? 175 + 170 : 255 + 225) + 162) * 0.00225 * a.s; return [a.x, a.y + H + up, a.z]; };
/** yaw (rotation.y) that makes a flat prop face the camera */
export const faceCam = (p, cam) => Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]);

// ---------- crowds ----------
/** walkers: [{k: cast key, z, x0, dir, v, lo, hi, s, trail}] crossing along x between lo..hi (wrapping) */
export const crowd = (f, list, opt = {}) => { const out = []; const sp = opt.speed ?? 1;
  list.forEach((w, i) => { const span = w.hi - w.lo, t = f / 30, d = ((w.x0 - w.lo + w.dir * w.v * sp * t) % span + span) % span, x = w.lo + d;
    const ph = (w.v * sp * t) / 1.3 + i * 0.37, ex = { f, seed: i * 7 + 3, flip: w.dir < 0, s: w.s, alpha: w.alpha };
    out.push(A(w.k, x, 0, w.z, { expr: w.expr || ['smile', 'neutral', 'bored', 'think', 'grin'][i % 5], walk: ph, L: w.L || 'hang', R: w.R || 'hang', look: w.dir * 0.6 }, ex));
    if (w.trail) for (let k = 1; k <= w.trail; k++) out.push(A(w.k, x - w.dir * k * 0.45 * sp, 0, w.z, { expr: w.expr || 'neutral', walk: ph - k * 0.15, look: w.dir * 0.6 }, { ...ex, alpha: 0.42 / k, blob: false, shadow: false, order: 3 })); });
  return out; };
/** build lanes of walkers through a region */
export const lanes = (spec) => { const out = []; let n = spec.start ?? 0;
  for (const ln of spec.lanes) for (let j = 0; j < ln.n; j++) { const key = 'x' + (n++ % NX); out.push({ k: key, z: ln.z + (hash(n) - 0.5) * (ln.jit ?? 0.3), x0: ln.lo + (ln.hi - ln.lo) * ((j + hash(n * 3)) / ln.n), dir: ln.dir, v: ln.v * (0.85 + hash(n * 7) * 0.3), lo: ln.lo, hi: ln.hi, trail: ln.trail || 0 }); }
  return out; };

// ---------- small story helpers ----------
/** which of the card's arms points toward b on screen ('L' | 'R') */
export const toward = (cam, a, b) => { const d = [cam.look[0] - cam.pos[0], cam.look[2] - cam.pos[2]], r = [-d[1], d[0]]; return ((b.x - a.x) * r[0] + (b.z - a.z) * r[1]) > 0 ? 'R' : 'L'; };
export const pop = (f, f0, len = 8) => (f < f0 ? 0 : back(clamp((f - f0) / len)));
export const prop = (k, a, side, cam, extra = {}) => { const h = handW(a, side, cam); const d = extra.d || [0, 0, 0]; return { k, p: [h[0] + d[0], h[1] + d[1], h[2] + d[2]], r: extra.r || [0, faceCam(h, cam), 0], ...extra }; };
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** departures board helper: rows flip one after another from old to new content between f0..f0+n*step+6 */
export const flipRows = (f, f0, oldRows, newRows, step = 2.5) => newRows.map((r, i) => { const fl = clamp((f - f0 - i * step) / 6); return { ...(fl < 0.5 ? oldRows[i] : r), flip: fl > 0 && fl < 1 ? fl : 0 }; });
export const ROWS0 = [{ time: '09:50', dest: 'LONDRES', flt: 'AL 204', st: 'EMBARQ.' }, { time: '10:05', dest: 'ROMA', flt: 'SK 118', st: "À L'HEURE" }, { time: '10:20', dest: 'NEW YORK', flt: 'AL 007', st: "À L'HEURE" },
  { time: '10:35', dest: 'AMSTERDAM', flt: 'ND 551', st: 'RETARD', stCol: '#ff8a5a' }, { time: '10:50', dest: 'BRUXELLES', flt: 'SK 330', st: "À L'HEURE" }, { time: '11:05', dest: 'NICE', flt: 'AL 612', st: "À L'HEURE" }];

// ---------- framing ----------
/** subject box for an actor spec (or a plain point): [x, y0, y1, z, r] */
export const pa = (a, extra = 0) => { if (Array.isArray(a)) return a; const kid = a.o && a.o.kid, s = a.s || 1.15;
  return a.sit ? [a.x, a.y - 0.3, a.y + 1.05 * s / 1.15 + extra, a.z, 0.36 * s / 1.15] : [a.x, a.y, a.y + (kid ? 1.32 : 1.72) * s / 1.15 + extra, a.z, 0.36 * s / 1.15]; };
/** camera that frames the subject boxes from azimuth az (deg; direction FROM subjects TO camera, 0 = +x, 90 = +z), elevation el (deg), vertical fov.
 *  k > 1 leaves more room. lookY overrides the vertical aim. Returns {pos, look, fov}. */
export const fit = (pts, az, el, fov, k = 1, lookY = null, dmin = 1.6) => {
  const a = az * D2R, e = el * D2R, d = [-Math.cos(a), -Math.sin(a)], right = [-d[1], d[0]];
  let cx = 0, cz = 0, ylo = 1e9, yhi = -1e9; for (const p of pts) { cx += p[0] / pts.length; cz += p[3] / pts.length; ylo = Math.min(ylo, p[1]); yhi = Math.max(yhi, p[2]); }
  const cy = lookY ?? (ylo + yhi) / 2, th = Math.tan(fov * D2R / 2), tw = th * 9 / 16;
  let D = dmin;
  for (const p of pts) { const rx = p[0] - cx, rz = p[3] - cz, lat = rx * right[0] + rz * right[1], dep = rx * d[0] + rz * d[1];
    D = Math.max(D, (Math.abs(lat) + p[4]) * k / (tw * 0.86) - dep, ((yhi - ylo) / 2 + 0.1) * k / (th * 0.88) - dep); }
  return { pos: [cx - d[0] * D * Math.cos(e), cy + D * Math.sin(e), cz - d[1] * D * Math.cos(e)], look: [cx, cy, cz], fov };
};
/** key from a fit: {f, ...fit(...), roll, e} */
export const K = (f, fr, roll = 0, e = 'ss', extra = {}) => ({ f, pos: fr.pos, look: fr.look, fov: fr.fov, roll, e, ...extra });
/** move a framing along its view axis (dolly) by m metres and sideways by s metres */
export const nudge = (fr, m = 0, s = 0, dy = 0) => { const d = [fr.look[0] - fr.pos[0], fr.look[2] - fr.pos[2]], n = Math.hypot(...d) || 1, u = [d[0] / n, d[1] / n], r = [-u[1], u[0]];
  return { ...fr, pos: [fr.pos[0] + u[0] * m + r[0] * s, fr.pos[1] + dy, fr.pos[2] + u[1] * m + r[1] * s] }; };
/** auto-framing camera that follows its subjects: keys [{f, az, el, fov, k, dy, sx, dolly, roll, e, dmin}] (destination easing),
 *  pts(f) -> subject boxes. dy lifts the aim (+ = subjects lower in frame), sx shifts sideways (+ = subjects move left), dolly moves along the view axis.
 *  After the last key it keeps drifting at 30% of the last segment's rate, so the camera never parks. */
export const fitK = (keys, pts) => (f) => {
  const n = keys.length - 1; let a, b, t;
  if (f <= keys[0].f) { a = b = keys[0]; t = 0; }
  else if (f >= keys[n].f) { a = keys[Math.max(0, n - 1)]; b = keys[n]; t = 1 + (f - b.f) / Math.max(1, b.f - a.f) * 0.3; }
  else { let i = 0; while (f > keys[i + 1].f) i++; a = keys[i]; b = keys[i + 1]; t = (EASE[b.e || 'ss'] || ss)((f - a.f) / (b.f - a.f)); }
  const g = (k, d) => { const A_ = a[k] ?? d, B_ = b[k] ?? d; return A_ + (B_ - A_) * t; };
  const P = pts(f), fitOf = (pp) => fit(pp, g('az', 90), g('el', 6), g('fov', 44), g('k', 1.1), null, g('dmin', 1.6));
  let fr;   // pts may return {a, b, w}: two subject sets blended smoothly (no jump when the subjects change)
  if (P && !Array.isArray(P)) { const fa = fitOf(P.a), fb = fitOf(P.b), w = clamp(P.w); fr = { pos: L3(fa.pos, fb.pos, w), look: L3(fa.look, fb.look, w), fov: fa.fov }; }
  else fr = fitOf(P);
  const dy = g('dy', 0), sx = g('sx', 0), dl = g('dolly', 0);
  fr = nudge(fr, dl, sx, dy); fr.look = [fr.look[0], fr.look[1] + dy, fr.look[2]];
  if (sx) { const d = [fr.look[0] - fr.pos[0], fr.look[2] - fr.pos[2]], m = Math.hypot(...d) || 1; fr.look = [fr.look[0] - d[1] / m * sx, fr.look[1], fr.look[2] + d[0] / m * sx]; }
  return { ...fr, roll: g('roll', 0) };
};

/** element-wise blend of two subject boxes [x, y0, y1, z, r] */
export const lb = (A_, B_, w) => A_.map((v, i) => v + (B_[i] - v) * clamp(w));
