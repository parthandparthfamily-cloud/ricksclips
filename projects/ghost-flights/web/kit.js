// Authoring kit for shots.js: time ramps, actor builder with idle life, hand anchors, FX generators.
import { CAST } from './cast.js';
import { M, clamp, lerp, lerp3, idle, blinkAt, q, spline } from './motion.js';
export { M, clamp, lerp, lerp3, q, spline };
export const F = (t) => Math.round(t * 30);
export const R = (t, a, b) => clamp((t - a) / (b - a));           // linear ramp over absolute seconds
export const S = (t, a, b) => M.smooth(R(t, a, b));                 // smooth ramp
export const EO = (t, a, b) => M.easeOut(R(t, a, b));
export const BK = (t, a, b) => M.back(R(t, a, b));
export const on = (t, a, b = 1e9) => t >= a && t < b;
export const pulse = (t, a, d = 0.25) => (t >= a && t < a + d ? Math.sin(Math.PI * (t - a) / d) : 0);
export const wob = (t, a, k = 8) => (t < a ? 0 : Math.exp(-4 * (t - a)) * Math.sin((t - a) * k * 6.283));
const hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 97; };
const HAND = { holdUp: [0.27, 1.161], hold: [0.097, 0.977], up: [0.27, 1.593], point: [0.502, 1.204], wave: [0.346, 1.485], hang: [0.21, 0.78], hip: [0.3, 0.95] };
/** actor: id from CAST, rick opts o, extras ex (s, alpha, yaw, roll, pitch, fixedYaw, mirror, gy, blob, order, key, who, still) */
export const A = (id, f, x, y, z, o = {}, ex = {}) => {
  const sd = hash(ex.key || id), I = idle(f, sd), still = !!ex.still;
  const oo = { ...o };
  if (oo.blink === undefined) oo.blink = blinkAt(f, sd) ? 1 : 0;
  if (oo.talk === true) oo.talk = [0, 0.4, 1, 0.4, 0, 1][Math.floor(f / 3) % 6];
  if (oo.walk !== undefined && oo.walk !== null) oo.walk = q(oo.walk, 2);
  oo.headTilt = q((o.headTilt || 0) + (still ? 0 : I.headTilt), 0);
  const a = { ...ex, id: ex.key || id, who: ex.who || CAST[id], o: oo, x, y: y + (still ? 0 : I.bob * (ex.bobK ?? 1)), z };
  if (ex.who) a.drawKey = JSON.stringify(oo) + '|' + JSON.stringify(ex.who);
  a.roll = (ex.roll || 0) + (still ? 0 : I.tilt * Math.PI / 180);
  return a;
};
/** world position of a hand (side -1 = viewer's left arm L, +1 = R) for an actor facing the camera */
export const hand = (a, cam, side, pose = 'holdUp', fwd = 0.12) => {
  const [hx, hy] = HAND[pose] || HAND.holdUp, s = a.s || 1;
  const yaw = a.fixedYaw ?? Math.atan2(cam.pos[0] - a.x, cam.pos[2] - a.z) + (a.yaw || 0);
  const rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw);
  const sx = side * (a.mirror ? -1 : 1) * hx * s;
  return [a.x + rx * sx + fx * fwd, a.y + hy * s, a.z + rz * sx + fz * fwd];
};
const rng = (seed) => { let s = (seed * 9301 + 49297) >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
/** ballistic burst of n items of FX type from o at time t0 */
export const burst = (t, t0, o, n, type, op = {}) => {
  const dt = t - t0, life = op.life ?? 1.3; if (dt < 0 || dt > life) return [];
  const r = rng(op.seed ?? 1), out = [], v = op.v ?? 2, up = op.up ?? 2, g = op.g ?? -6, s0 = op.s ?? 1, dir = op.dir || [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, el = r(), sp = v * (0.5 + r() * 0.7);
    const vx = Math.cos(a) * sp + dir[0], vy = up * (0.6 + el * 0.8) + dir[1], vz = Math.sin(a) * sp * (op.flat ?? 1) + dir[2];
    const fade = op.fade ? 1 - dt / life : undefined, k = op.grow ? 0.4 + 0.6 * Math.min(1, dt * 4) : 1;
    out.push({ t: type, p: [o[0] + vx * dt, o[1] + vy * dt + 0.5 * g * dt * dt, o[2] + vz * dt], r: [dt * (op.spin ?? 6) * (r() - 0.5) * 2, r() * 6, dt * (op.spin ?? 6) * (r() - 0.3)], s: s0 * k * (0.7 + r() * 0.6) * (op.shrink ? Math.max(0.05, 1 - dt / life) : 1), c: op.c, a: fade, face: op.face, noink: op.noink });
  }
  return out;
};
/** continuous rain of items falling through a box (wraps) */
export const rain = (t, type, op = {}) => {
  const r = rng(op.seed ?? 3), out = [], [cx, cy, cz] = op.c || [0, 0, 0], [bw, bh, bd] = op.box || [4, 4, 4], n = op.n ?? 20, fall = op.fall ?? 1.5;
  for (let i = 0; i < n; i++) { const x = cx + (r() - 0.5) * bw, z = cz + (r() - 0.5) * bd, y0 = r() * bh, sp = fall * (0.7 + r() * 0.6), ph = r() * 6;
    const y = cy + bh / 2 - (((y0 + t * sp) % bh + bh) % bh); out.push({ t: type, p: [x + Math.sin(t * 2 + ph) * (op.sway ?? 0.15), y, z], r: [t * 3 + ph, ph, t * 2 + ph], s: (op.s ?? 1) * (0.7 + r() * 0.5), c: op.c2 }); }
  return out;
};
/** items swirling around a point */
export const swirl = (t, type, o, n, rad = 1, op = {}) => { const out = []; for (let i = 0; i < n; i++) { const a = t * (op.w ?? 2) + i / n * 6.283; out.push({ t: type, p: [o[0] + Math.cos(a) * rad, o[1] + Math.sin(t * 3 + i) * (op.h ?? 0.2), o[2] + Math.sin(a) * rad], r: [t * 2 + i, t * 3, i], s: op.s ?? 1, face: op.face, c: op.c }); } return out; };
/** item flying from p0 to p1 along an arc over [t0,t1] */
export const arc = (t, t0, t1, p0, p1, h = 0.5) => { const u = clamp((t - t0) / (t1 - t0)); const p = lerp3(p0, p1, M.smooth(u)); p[1] += Math.sin(Math.PI * u) * h; return p; };
export const sparkle = (t, o, n = 5, rad = 0.4, s = 0.8, seed = 2) => { const r = rng(seed), out = []; for (let i = 0; i < n; i++) { const ph = r() * 6, k = Math.max(0, Math.sin(t * 5 + ph)); out.push({ t: 'spark', p: [o[0] + (r() - 0.5) * rad * 2, o[1] + (r() - 0.5) * rad * 2, o[2] + (r() - 0.5) * rad], face: true, r: [0, 0, t * 2 + ph], s: s * (0.3 + k), noink: true }); } return out; };
