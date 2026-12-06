// Story helpers: cameras, characters (cards), 3D FX builders. Shared by the shot files.
import { H, roadX } from './world.js';
import { M, clamp, lerp, lerp3, ramp, idle, blinkAt, q, spline, camFromKeys } from './motion.js';
export { H, roadX, M, clamp, lerp, lerp3, ramp, q, spline };
export const WD = () => window.WD;
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const seedOf = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 997; return h; };
export const sm = M.smooth, eo = M.easeOut, ei = M.easeIn, bk = M.back;
export const R = (f, a, b) => ramp(f, a, b);
export const deg = Math.PI / 180;
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const addv = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const len = (v) => Math.hypot(v[0], v[1], v[2]);
export const norm = (v) => { const l = len(v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const gp = (x, z, dy = 0) => [x, H(x, z) + dy, z];

// camera from keys: [df, pos, look, fov, roll, ease, path] with df relative to the shot start
export const ck = (a, keys, o = {}) => { const K = keys.map(([df, pos, look, fov = 40, roll = 0, ease, path]) => ({ f: a + df, pos, look, fov, roll, ease, path })); return (f) => camFromKeys(K, f, o); };
// orbit camera around a centre: angle (rad, 0 = +z side), radius, height above centre
export const orbitCam = (c, ang, r, h, fov = 40, roll = 0, lookDy = 0) => ({ pos: [c[0] + Math.sin(ang) * r, c[1] + h, c[2] + Math.cos(ang) * r], look: [c[0], c[1] + lookDy, c[2]], fov, roll });

// camera basis (right vector) for screen-space helpers
export const camRight = (c) => { const d = norm(sub(c.look, c.pos)); return norm(cross(d, [0, 1, 0])); };
export const toCam = (c, p) => norm([c.pos[0] - p[0], 0, c.pos[2] - p[2]]);
// point on a card (ux: metres to camera-right, uy: metres up) projected into the world
export const cardPt = (c, a, ux, uy, toward = 0.06) => { const r = camRight(c), t = toCam(c, [a.x, a.y, a.z]); const s = a.flip ? -1 : 1; return [a.x + r[0] * ux * s * (a.s || 1) + t[0] * toward, a.y + uy * (a.s || 1), a.z + r[2] * ux * s * (a.s || 1) + t[2] * toward]; };
// eye direction for a card looking at a world point (-1..1)
export const lk = (c, from, to) => clamp(dot(sub(to, from), camRight(c)) * 0.9, -1, 1);

// ---------- characters ----------
const qa = (a) => (a && typeof a === 'object' ? { a: a.a, b: a.b, t: Math.round(clamp(a.t) * 8) / 8 } : a || 'hang');
export const arm = (a, b, t) => ({ a, b, t: clamp(t) });
export const osc = (f, a, b, sp = 0.45, ph = 0) => arm(a, b, 0.5 + 0.5 * Math.sin(f * sp + ph));
export const talkAt = (f, sd) => { const k = Math.floor((f + sd * 3) / 3) % 5; return [1, 0.3, 1, 0, 0.3][k]; };
const NOBLINK = new Set(['laugh', 'beam', 'sleepy', 'smugsmile', 'bored', 'wink', 'angry', 'stern']);
// human (rick look). o: pose, expr, look, L, R, propL, propR, walk(phase), talk, y, dy, s, scale, flip, alpha, lean (rad), jump, squash, headTilt, still
export const person = (T, f, who, x, z, o = {}) => {
  const sd = o.seed ?? seedOf(who), id = idle(f, sd);
  const ground = o.y ?? H(x, z);
  const wk = o.walk != null ? ((o.walk % 1) + 1) % 1 : null;
  const hop = wk != null ? Math.abs(Math.sin(wk * Math.PI * 2)) * 0.035 : 0;
  const blink = o.blink ?? (NOBLINK.has(o.expr) ? 0 : blinkAt(f, sd));
  const talk = o.talk ? talkAt(f, sd) : 0;
  const ht = Math.round(((o.headTilt ?? 0) + id.headTilt * 2.2) / 1.5) * 1.5;
  const opts = { pose: o.pose || 'stand', expr: o.expr || 'neutral', look: q(o.look ?? 0, 1), L: qa(o.L), R: qa(o.R), propL: o.propL || null, propR: o.propR || null, headTilt: ht,
    walk: wk == null ? null : Math.round(wk * 16) / 16, blink: blink > 0.5 ? 1 : 0, talk, squash: q(o.squash || 0, 2) };
  const sc = o.scale ?? 1.25, base = o.base ?? (o.pose === 'sit' ? 790 : 975), yoff = (975 - base) * 0.00225 * (o.s ?? 1);
  return { key: who + JSON.stringify(opts) + sc + base, draw: (p) => { const g = p.g; g.translate(300, base); g.scale(sc, sc); T.rick(g, T.PEOPLE[who], opts); },
    x, y: ground - yoff + (o.dy || 0) + (o.still ? 0 : id.bob) + hop + (o.jump || 0), z, s: o.s ?? 1, ground: o.ground ?? ground,
    roll: (o.lean || 0) + id.tilt * deg * (o.still ? 0.3 : 1) + (wk != null ? Math.sin(wk * Math.PI * 2) * 0.03 : 0), flip: o.flip, alpha: o.alpha, blob: o.blob, yaw: o.yaw, order: o.order, shadow: o.shadow };
};
export const mk = (T, f) => (who, x, z, o) => person(T, f, who, x, z, o);
// seated cross-legged hermit; y = seat height
export const hermitCard = (T, f, x, y, z, o = {}) => {
  const id = idle(f, 41); const blink = o.blink ?? (['sleepy', 'stern', 'angry', 'smugsmile'].includes(o.expr) ? 0 : blinkAt(f, 41));
  const opts = { expr: o.expr || 'sleepy', look: q(o.look ?? 0, 1), L: qa(o.L), R: qa(o.R), propL: o.propL || null, propR: o.propR || null, headTilt: Math.round(((o.headTilt ?? 0) + id.headTilt * 1.5) / 1.5) * 1.5, blink: blink > 0.5 ? 1 : 0, talk: o.talk ? talkAt(f, 41) : 0, squash: q(o.squash || 0, 2) };
  return { key: 'hermit' + JSON.stringify(opts), draw: (p) => { const g = p.g; g.translate(300, 975 - 57); g.scale(1.25, 1.25); T.lotusSit(g, T.PEOPLE.hermit, opts); },
    x, y: y + (o.dy || 0) + id.bob * 0.5, z, s: o.s ?? 1, ground: o.ground ?? y, roll: id.tilt * deg * 0.4, alpha: o.alpha, blob: o.blob ?? false };
};
export const monkeyCard = (T, f, x, y, z, o = {}) => {
  const sd = o.seed ?? 5, id = idle(f, sd);
  const opts = { pose: o.pose || 'sit', expr: o.expr || 'neutral', look: q(o.look ?? 0, 1), arm: o.arm || 'hang', armL: o.armL, tail: Math.round((f * 0.12 + sd) * 4) / 4 % 6.28, blink: blinkAt(f, sd) > 0.5 ? 1 : 0, headTilt: Math.round((id.headTilt * 3 + (o.headTilt || 0)) / 2) * 2 };
  return { key: 'monkey' + JSON.stringify(opts) + (o.fur || ''), draw: (p) => { const g = p.g; g.translate(270, 975); g.scale(o.scale ?? 1.0, o.scale ?? 1.0); T.monkeyDraw(g, o.fur ? { fur: o.fur, mask: o.mask } : {}, opts); },
    x, y: y + id.bob * 0.5 + (o.jump || 0), z, s: o.s ?? 1, ground: y, roll: id.tilt * deg, flip: o.flip, blob: o.blob };
};
export const sunCard = (T, f, x, y, z, o = {}) => {
  const opts = { expr: o.expr || 'smirk', look: q(o.look ?? 0, 1), blink: blinkAt(f, 9) > 0.5 && o.expr !== 'wink' ? 1 : 0, arm: o.arm || 'key', spin: Math.round(f * 0.02 * 10) / 10 };
  return { key: 'sun' + JSON.stringify(opts), draw: (p) => { const g = p.g; g.translate(300, 975); T.sunDraw(g, {}, opts); }, x, y: y + Math.sin(f * 0.09) * 0.05 * (o.s || 1), z, s: o.s ?? 2, ground: y, roll: Math.sin(f * 0.05) * 0.03, blob: false, shadow: o.shadow, alpha: o.alpha };
};
export const cowCard = (T, f, x, z, o = {}) => {
  const opts = { walk: o.walk != null ? Math.round((o.walk % 1) * 16) / 16 : 0, headBob: Math.round(Math.sin(f * 0.15) * 4), tail: Math.round(Math.sin(f * 0.2) * 4) / 4 };
  return { key: 'cow' + JSON.stringify(opts), draw: (p) => { const g = p.g; g.translate(320, 975); g.scale(1.1, 1.1); T.cowDraw(g, {}, opts); }, x, y: H(x, z), z, s: o.s ?? 1.3, ground: H(x, z), flip: o.flip };
};

// ---------- FX ----------
export const burst = (out, f, f0, o) => { // o: at, n, type, c (string|array), dur, sp, s, up, seed, a, grav, face, flat
  const t = (f - f0) / (o.dur ?? 20); if (t < 0 || t > 1) return;
  for (let i = 0; i < o.n; i++) { const h1 = hash(i * 1.3 + (o.seed || 0)), h2 = hash(i * 3.7 + 7 + (o.seed || 0)), h3 = hash(i * 5.1 + 1 + (o.seed || 0));
    const a = h1 * 6.283, e = o.flat ? (h2 - 0.5) * 0.4 : (h2 - 0.2) * 1.3, d = (o.sp ?? 2) * (0.45 + h3) * eo(t);
    const c = Array.isArray(o.c) ? o.c[i % o.c.length] : (o.c || '#e8e0d0');
    out.push({ type: o.type || 'puff', x: o.at[0] + Math.cos(a) * Math.cos(e) * d, y: o.at[1] + Math.sin(e) * d * 0.7 + (o.up ?? 0.6) * t - (o.grav || 0) * t * t, z: o.at[2] + Math.sin(a) * Math.cos(e) * d,
      s: (o.s ?? 0.35) * (0.6 + h2 * 0.8) * (o.shrink ? 1 - t * 0.8 : 0.7 + t * 0.6), c, a: (o.a ?? 0.92) * (1 - t * t), rx: t * 4 * h1 + h2, ry: t * 3 * h3, rz: t * 5 * h2, face: o.face }); }
};
export const column = (out, f, o) => { // rising smoke / steam / souls: at, n, c, h, s, sp, seed, type, a, wob, drift
  for (let i = 0; i < o.n; i++) { const ph = ((f * (o.sp ?? 0.015)) + i / o.n + hash(i + (o.seed || 0)) * 0.3) % 1; const w = (o.wob ?? 0.18) * (1 + ph * 2);
    out.push({ type: o.type || 'smoke', x: o.at[0] + Math.sin(ph * 6 + i) * w + (o.drift?.[0] || 0) * ph, y: o.at[1] + ph * (o.h ?? 2), z: o.at[2] + Math.cos(ph * 5 + i * 2) * w + (o.drift?.[1] || 0) * ph,
      s: (o.s ?? 0.15) * (0.4 + ph * 1.4), c: Array.isArray(o.c) ? o.c[i % o.c.length] : (o.c || '#ece8e0'), a: (o.a ?? 0.7) * Math.sin(ph * Math.PI), rx: ph * 3 + i, ry: ph * 2, face: o.face }); }
};
export const orbit = (out, f, o) => { // at, n, r, type, c, s, sp, dy, a, tilt
  for (let i = 0; i < o.n; i++) { const a = f * (o.sp ?? 0.08) + i / o.n * 6.283; const c = Array.isArray(o.c) ? o.c[i % o.c.length] : (o.c || '#ffd84a');
    out.push({ type: o.type || 'star', x: o.at[0] + Math.cos(a) * o.r, y: o.at[1] + Math.sin(a * 2 + i) * o.r * (o.tilt ?? 0.25) + (o.dy || 0), z: o.at[2] + Math.sin(a) * o.r,
      s: (o.s ?? 0.12) * (0.85 + 0.25 * Math.sin(f * 0.3 + i)), rz: f * 0.08 + i, c, face: o.face ?? true, a: o.a ?? 1 }); }
};
export const ringFx = (out, f, f0, o) => { const t = (f - f0) / (o.dur ?? 18); if (t < 0 || t > 1) return;
  out.push({ type: o.r1 > 3 ? 'thinring' : 'ring', x: o.at[0], y: o.at[1], z: o.at[2], s: o.r0 + (o.r1 - o.r0) * eo(t), c: o.c || '#ffffff', a: (o.a ?? 1) * (1 - t), rx: o.rx ?? Math.PI / 2, face: o.face }); };
export const popS = (f, f0, d = 8) => (f < f0 ? 0 : bk(clamp((f - f0) / d)));
export const shake = (f, f0, amp = 1, d = 12) => { const t = f - f0; if (t < 0 || t > d) return 0; return Math.sin(t * 2.6) * amp * (1 - t / d); };
// leaves / dust drifting through a box around a point (always-on local life)
export const drift = (out, f, o) => { // at, n, r, c, s, type, wind
  for (let i = 0; i < o.n; i++) { const h1 = hash(i + 11 + (o.seed || 0)), h2 = hash(i + 37 + (o.seed || 0)), h3 = hash(i + 71 + (o.seed || 0)); const sp = (o.wind ?? 0.03) * (0.6 + h1);
    const u = ((f * sp + h2) % 1 + 1) % 1; const r = o.r ?? 4;
    out.push({ type: o.type || 'leaf', x: o.at[0] + (u - 0.5) * r * 2, y: o.at[1] + (h3 - 0.3) * r * 0.6 + Math.sin(f * 0.07 + i) * 0.3, z: o.at[2] + (h1 - 0.5) * r * 2 + Math.sin(f * 0.05 + i * 2) * 0.4,
      s: (o.s ?? 0.12) * (0.7 + h3 * 0.6), c: Array.isArray(o.c) ? o.c[i % o.c.length] : (o.c || '#9a7a3a'), rx: f * 0.13 + i, ry: f * 0.09 + i * 2, rz: f * 0.07, a: o.a ?? 1 }); }
};
export const bird = (x, y, z, ry, s = 1, type = 'bird') => ({ type, x, y, z, ry, s });
// a line of glowing orbs travelling from A to B (magic missile)
export const beam = (out, f, f0, A, B, o = {}) => { const t = (f - f0) / (o.dur ?? 14); if (t < 0 || t > 1.4) return;
  for (let i = 0; i < (o.n ?? 9); i++) { const u = clamp(t * 1.3 - i * 0.05); if (u <= 0 || u >= 1) continue; const p = lerp3(A, B, u); const arc = Math.sin(u * Math.PI) * (o.arc ?? 0.6);
    out.push({ type: 'orb', x: p[0] + Math.sin(f * 0.6 + i) * 0.05, y: p[1] + arc, z: p[2], s: (o.s ?? 0.09) * (1 - i * 0.06), c: o.c || '#7ee08a', a: 0.9 }); }
};
