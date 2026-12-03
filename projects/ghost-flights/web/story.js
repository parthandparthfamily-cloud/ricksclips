// Ghost Flights — story engine: shot table (shots.js) -> layers (moving dissolves + whip), cameras with life, actors with idle life, FX.
import { LIGHTS } from './lights.js';
import { M, clamp, lerp, lerp3, spline, camFromKeys, idle, blinkAt, q } from './motion.js';
import { SH } from './shots.js';

const FPS = 30; export const F = (t) => Math.round(t * FPS);
export const TOTAL = F(137.44) + 1;
const XF = 6; // dissolve frames
SH.sort((a, b) => a.t0 - b.t0);
SH.forEach((S, i) => { S.a = F(S.t0); S.i = i; S.seed = i * 7 + 3; });
SH.forEach((S, i) => { S.b = i + 1 < SH.length ? SH[i + 1].a - 1 : TOTAL - 1; });
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 0.4], [-1, -0.4]];
SH.forEach((S, i) => { if (!S.tr) S.tr = DIRS[i % DIRS.length]; });
export const SHOTS = SH.map((S) => ({ id: S.id, a: S.a, b: S.b, set: S.set }));

export const layersAt = (f) => {
  let i = SH.length - 1; while (i > 0 && SH[i].a > f) i--;
  const S = SH[i], u = (f - S.a) / XF;
  if (i > 0 && u < 1 && !S.cut) { const L = [{ S: SH[i - 1], w: 1 }, { S, w: M.smooth(u + 0.5 / XF) }]; const d = S.tr; const amp = (S.whipAmp ?? 0.03) * Math.sin(Math.PI * Math.min(1, u + 0.5 / XF)); L.whip = [d[0] * amp, d[1] * amp * 0.56]; return L; }
  return [{ S, w: 1 }];
};
export const lightFor = (S, f) => { const L = LIGHTS[S.light] || LIGHTS[S.set]; return S.lightMod ? { ...L, ...S.lightMod(f / 30, f) } : L; };

// ---- camera with life: keys + whip arrival/departure + handheld + roll sway + kicks ----
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], addv = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const norm = (a) => { const l = Math.hypot(...a) || 1; return mul(a, 1 / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const cache = new Map();
export const camAt = (f, S) => {
  const key = S.i + '|' + f; if (cache.has(key)) return cache.get(key);
  const t = f / 30;
  let c;
  if (typeof S.cam === 'function') c = S.cam(t, f);
  else { if (!S._K) S._K = S.cam.map(([tt, pos, look, fov = 50, roll = 0, ease, path]) => ({ f: F(tt), pos, look, fov, roll, ease, path })); c = camFromKeys(S._K, f, { creep: S.creep ?? 0.0012 }); }
  c = { ...c, pos: [...c.pos], look: [...c.look] };
  const fw = sub(c.look, c.pos), dist = Math.hypot(...fw), fwd = norm(fw), right = norm(cross(fwd, [0, 1, 0])), up = cross(right, fwd);
  const sd = S.seed, hh = S.hand ?? 1;
  // handheld (layered sines) + slow drift
  const n1 = Math.sin(t * 1.7 + sd) * 0.6 + Math.sin(t * 3.1 + sd * 2) * 0.3 + Math.sin(t * 5.3 + sd * 3) * 0.1;
  const n2 = Math.sin(t * 1.3 + sd * 5) * 0.6 + Math.sin(t * 2.7 + sd) * 0.3 + Math.sin(t * 4.9 + sd * 4) * 0.1;
  c.look = addv(c.look, addv(mul(right, n1 * 0.006 * dist * hh), mul(up, n2 * 0.005 * dist * hh)));
  c.roll = (c.roll || 0) + (S.sway ?? 1.4) * Math.sin(t * 0.8 + sd) + 0.35 * hh * Math.sin(t * 2.3 + sd);
  // whip arrival (first 16 frames) and departure (during next shot's dissolve)
  const nx = SH[S.i + 1];
  let off = 0, dir = S.tr;
  const ua = (f - S.a) / 16; if (S.i > 0 && ua < 1 && !S.cut) off = -(1 - M.easeOut(ua)) * 0.45;
  if (nx && f >= nx.a - 0 && !nx.cut) { const ud = clamp((f - nx.a + 1) / XF); off = M.easeIn(ud) * 0.45; dir = nx.tr; }
  if (off) c.look = addv(c.look, addv(mul(right, dir[0] * off * dist), mul(up, dir[1] * off * dist)));
  for (const [kt, ka] of S.kicks || []) { const d = f - F(kt); if (d >= 0 && d < 7) { const s = (d % 2 ? -1 : 1) * ka * (1 - d / 7); c.look = addv(c.look, addv(mul(up, s * 0.1 * dist), mul(right, s * 0.05 * dist))); c.roll += s * 8; } }
  if (S.flash) c.flash = S.flash(t, f);
  cache.set(key, c); if (cache.size > 400) cache.clear();
  return c;
};
export const dofAt = (f, S, Cm) => { if (S.dof) return typeof S.dof === 'function' ? S.dof(f / 30, f) : S.dof; const d = Math.hypot(...sub(Cm.look, Cm.pos)); return { focus: d, cinf: S.blur ?? 3.5 }; };
export const worldAt = (f, S) => (S.w ? S.w(f / 30, f, S) : {});
export const fxAt = (f, S) => (S.fx ? S.fx(f / 30, f, S) : []);

// ---- actors ----
export const actorsAt = (f, S) => {
  if (!S.act) return [];
  const list = S.act(f / 30, f, S, camAt(f, S));
  return list.filter(Boolean);
};
