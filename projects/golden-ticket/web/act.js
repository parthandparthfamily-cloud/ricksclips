// Acting + camera DSL
import { E, clamp, lerp, lerp3, ramp, hash, rad } from './core.js';
const n1 = (t, s) => Math.sin(t * 1.7 + s) * .5 + Math.sin(t * 3.1 + s * 2.3) * .3 + Math.sin(t * 5.3 + s * 4.1) * .2;
/** camera from keys [t, pos, look, fov, roll, ease]; handheld noise + roll wander; sh.kicks = [[t, amp]] */
export const camAt = (sh, t, T) => {
  const K = typeof sh.cam === 'function' ? sh.cam(t, T) : sh.cam; let c;
  if (!Array.isArray(K)) c = { ...K }; else {
    let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const a = K[i], b = K[Math.min(i + 1, K.length - 1)]; let u = b === a ? 0 : (t - a[0]) / (b[0] - a[0]); const last = i >= K.length - 2; const ez = b[5] || (i === 0 && K.length > 2 ? 'out' : 'lin'); u = ez === 'lin' ? (last ? Math.min(u, 1.35) : clamp(u)) : E[ez](u); u = i === 0 && u < 0 ? (ez === 'lin' ? Math.max(u, -.4) : 0) : u;
    c = { pos: lerp3(a[1], b[1], u), look: lerp3(a[2], b[2], u), fov: lerp(a[3], b[3], u), roll: lerp(a[4] || 0, b[4] || 0, u) }; }
  if (sh.dl) c.pos = c.pos.map((v, i) => c.look[i] + (v - c.look[i]) * sh.dl); if (sh.fv) c.fov *= sh.fv; if (sh.dy) { c.pos[1] += sh.dy; c.look[1] += sh.dy; } if (sh.ly) c.look[1] += sh.ly; if (sh.dx) { c.pos[0] += sh.dx; c.look[0] += sh.dx; }
  const d = Math.hypot(...c.pos.map((v, i) => v - c.look[i])), h = (sh.hand ?? 1) * .0045 * d, s = sh.t0 * 3.3; c.pos = [c.pos[0] + h * n1(T, s), c.pos[1] + h * .8 * n1(T, s + 5), c.pos[2]]; c.look = [c.look[0] + h * .9 * n1(T * 1.1, s + 9), c.look[1] + h * .8 * n1(T * 1.1, s + 13), c.look[2]]; c.roll += (sh.hand ?? 1) * .9 * Math.sin(T * 1.25 + s);
  for (const [k, a] of sh.kicks || []) { const q = t - k; if (q >= 0 && q < .4) { const e = a * Math.exp(-q * 9) * Math.cos(q * 62); c.look = [c.look[0] + e * .3 * d * .1, c.look[1] + e * d * .1, c.look[2]]; c.roll += e * 14; } }
  return c; };
const ARMK = new Set(['L', 'R']), SNAP = new Set(['expr', 'propL', 'propR', 'pose', 'talk', 'blink']);
/** act(T, seed, keys): keys [[t, {expr, L, R, look, headTilt, propL, propR, ...}], ...] in shot time; arms blend, faces snap */
export const act = (t, seed, keys, o = {}) => {
  const T = t + seed * 1.37, r = { L: 'hang', R: 'hang', expr: 'neutral', look: 0, headTilt: 0 }; const st = {};
  for (const [kt, k] of keys) { if (t < kt) break; const u = E.back(ramp(t, kt, kt + (k.in ?? .22)), 1.4); for (const p in k) { if (p === 'in') continue; const v = k[p]; if (ARMK.has(p)) { const from = st[p] ?? v; r[p] = u >= 1 && t > kt + .3 || from === v ? v : { a: from, b: v, t: Math.round(u * 200) / 200 }; st[p] = v; } else if (SNAP.has(p) || typeof v !== 'number') { r[p] = v; } else { const f = st[p] ?? 0; r[p] = lerp(f, v, clamp(u, -.1, 1.15)); st[p] = v; } } }
  // life: blink, eye darts, head sway, talk flap
  const per = 1.5 + hash(seed) * 1.6, ph = (T + hash(seed + 9) * per) % per; if (ph < .12 && !o.noblink) r.blink = 1; const dart = hash(Math.floor(T * 1.35 + seed) * 3.1) - .5; r.look = Math.round(clamp(r.look + dart * (o.dart ?? .35), -1.2, 1.2) * 50) / 50; r.headTilt = Math.round((r.headTilt + 2.6 * Math.sin(T * 2.1 + seed) + 1.2 * Math.sin(T * 3.7)) * 10) / 10;
  if (r.talk) r.talk = hash(Math.floor(T * 9) + seed) > .42 ? .9 : .2; else delete r.talk; const br = .012 * Math.sin(T * 3.0 + seed * 2); r.squash = Math.round(br * 1000) / 1000;
  for (const s of ['L', 'R']) if (typeof r[s] === 'string' && ['hold', 'holdUp', 'wave', 'up', 'thumb', 'chin', 'point'].includes(r[s])) { const alt = { hold: 'holdUp', holdUp: 'hold', wave: 'up', up: 'wave', thumb: 'holdUp', chin: 'mouth', point: 'holdUp' }[r[s]], amp = r[s] === 'wave' ? .55 : r[s] === 'up' ? .3 : .07, sp = r[s] === 'wave' ? 13 : r[s] === 'up' ? 11 : 4; r[s] = { a: r[s], b: alt, t: Math.round((amp * (.5 + .5 * Math.sin(T * sp + seed + (s === 'L' ? 1.6 : 0)))) * 100) / 100 }; }
  return r; };
/** position keys [[t,[x,y,z],ease?],...] ; returns {p, walk} */
export const mv = (t, K, stride = 2.2) => { let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const a = K[i], b = K[Math.min(i + 1, K.length - 1)]; if (a === b) return { p: a[1] }; const u = E[b[2] || 'smooth'](ramp(t, a[0], b[0])), p = lerp3(a[1], b[1], u), mvg = t > a[0] && t < b[0] && Math.hypot(b[1][0] - a[1][0], b[1][2] - a[1][2]) > .15; const dist = Math.hypot(p[0] - K[0][1][0], p[2] - K[0][1][2]); return { p, walk: mvg ? Math.round((dist * stride % 1) * 50) / 50 : null }; };
/** actor: A(t, who, seed, pos|mvresult, keys, extra) */
export const A = (t, who, seed, pos, keys, x = {}) => { const m = Array.isArray(pos) ? { p: pos } : pos, o = act(t, seed, keys, x), T = t + seed; if (m.walk != null) o.walk = m.walk; if (x.pose) o.pose = x.pose; const hop = x.hop ? x.hop(t) : 0, bob = (x.bob ?? 0) * Math.abs(Math.sin(T * (x.bobv ?? 9))); if (m.walk != null) { o.headTilt = Math.round((o.headTilt + 3 * Math.sin(m.walk * 12.56)) * 10) / 10; } const { hop: _h, bob: _b, bobv: _v, pose: _p, noblink: _n, dart: _d, roll, ...ex } = x; const gy = x.gy ?? (x.pose === 'sit' ? undefined : m.p[1]); return { who, o, p: [m.p[0], m.p[1] + hop + bob + (m.walk != null ? .03 * Math.abs(Math.sin(m.walk * 6.28)) : 0), m.p[2]], gy, roll: (typeof roll === 'function' ? roll(t) : roll || 0) + rad(1.1) * Math.sin(T * 1.9) + (m.walk != null ? rad(2.4) * Math.sin(m.walk * 6.28) : 0), ...ex }; };
