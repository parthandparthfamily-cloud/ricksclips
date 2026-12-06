// "The Fort The Sun Locks" (Bhangarh) — shot plan timed to the given word stamps (work/words.json), 30 fps.
// Every shot: camera move + story action + reactors + 3D FX/env life; transitions are camera moves (whips) or dissolves for era changes.
import { clamp, lerp, ramp, sub, len, norm, deg, hash, drift } from './helpers.js';
import { SHOTS1 } from './shots1.js';
import { SHOTS2 } from './shots2.js';
import { SHOTS3 } from './shots3.js';
export const FPS = 30, TOTAL = 4453;
export const SHOTS = [...SHOTS1, ...SHOTS2, ...SHOTS3].sort((a, b) => a.a - b.a);
SHOTS.forEach((s, i) => { s.b = i < SHOTS.length - 1 ? SHOTS[i + 1].a - 1 : TOTAL - 1; s.i = i; });
let FORCE = null; export const setForce = (s) => { FORCE = s; };
const byFrame = (f) => { let lo = 0; for (let i = 0; i < SHOTS.length; i++) if (SHOTS[i].a <= f) lo = i; return SHOTS[lo]; };
export const shotAt = (f) => FORCE || byFrame(f);

// ---------- lights ----------
const LIGHTS = {
  day: { az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.4, fog: '#cadcf0', fogNear: 120, fogFar: 1400, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, vig: 0.2, shadowExt: 40 },
  golden: { az: 205, el: 16, sky: '#b0a6d2', ground: '#6a5040', hemi: 1.0, sun: '#ffc888', sunI: 2.7, fog: '#f2c8a0', fogNear: 110, fogFar: 1300, skyTop: '#6a80c8', skyHor: '#ffd09a', sunDisc: '#fff0c8', sunSize: 0.003, sat: 1.12, gain: '#fff2e4', vig: 0.24, shadowExt: 50 },
  past: { az: 150, el: 40, sky: '#e6d6b4', ground: '#8a7050', hemi: 1.12, sun: '#ffe4b8', sunI: 2.45, fog: '#ecdab8', fogNear: 110, fogFar: 1200, skyTop: '#76a4d6', skyHor: '#f2dcb4', sat: 1.14, gain: '#fff2e0', lift: '#0a0603', vig: 0.34, shadowExt: 45 },
  sunset: { az: 182, el: 7, sky: '#b08aa8', ground: '#5a3a40', hemi: 0.88, sun: '#ffa058', sunI: 3.0, fog: '#f0a474', fogNear: 100, fogFar: 1100, skyTop: '#4c4c9c', skyHor: '#ffa464', sunDisc: '#fff2b8', sunSize: 0.006, sat: 1.15, gain: '#ffeadc', vig: 0.3, shadowExt: 70 },
  dusk: { az: 188, el: 4, sky: '#a084b4', ground: '#4a3442', hemi: 0.86, sun: '#ff8c50', sunI: 2.6, fog: '#e2967a', fogNear: 100, fogFar: 1100, skyTop: '#3c3c8c', skyHor: '#ff9c66', sunDisc: '#fff0b0', sunSize: 0.007, sat: 1.12, gain: '#ffe6d8', vig: 0.32, shadowExt: 50, night: '#4a50a0' },
  night: { az: 120, el: 50, sky: '#4a5a98', ground: '#1e1e36', hemi: 0.78, sun: '#a8bcff', sunI: 0.95, fog: '#1e2850', fogNear: 90, fogFar: 800, skyTop: '#0a1030', skyHor: '#2c3c72', sunDisc: '#f4f4ff', sunSize: 0.0016, sat: 0.92, gain: '#cdd8ff', vig: 0.42, stars: 1, shadowExt: 50 },
  curse: { az: 192, el: 6, sky: '#8a62a8', ground: '#2a1a34', hemi: 0.85, sun: '#c88aff', sunI: 1.7, fog: '#4c3264', fogNear: 90, fogFar: 800, skyTop: '#1c1044', skyHor: '#8e52a6', sat: 1.02, gain: '#e6d6ff', vig: 0.42, stars: 0.6, shadowExt: 50 },
  magic: { az: 200, el: 12, sky: '#9c88c0', ground: '#3a2c3c', hemi: 0.95, sun: '#ffb4a0', sunI: 2.3, fog: '#b49cc4', fogNear: 100, fogFar: 1000, skyTop: '#4c4c9c', skyHor: '#e4a8b8', sunDisc: '#fff0d8', sunSize: 0.003, sat: 1.1, gain: '#f2e6ff', vig: 0.34, shadowExt: 40 },
  war: { az: 172, el: 12, sky: '#c47454', ground: '#3a2018', hemi: 0.92, sun: '#ff7444', sunI: 2.6, fog: '#a4563c', fogNear: 70, fogFar: 700, skyTop: '#5c2222', skyHor: '#ff8444', sunDisc: '#ffe0a0', sunSize: 0.004, sat: 1.12, gain: '#ffdccc', vig: 0.42, shadowExt: 40 },
  sad: { az: 150, el: 30, sky: '#aab4cc', ground: '#5a5a62', hemi: 1.0, sun: '#e4e8f4', sunI: 1.9, fog: '#b8c0d4', fogNear: 100, fogFar: 1000, skyTop: '#6a80aa', skyHor: '#c4ccdc', sat: 0.72, gain: '#e8eeff', vig: 0.4, shadowExt: 40 },
};
const mixL = (A, B, t) => { const o = { ...A }; for (const k in B) { if (typeof B[k] === 'number' && typeof A[k] === 'number') o[k] = lerp(A[k], B[k], t); else if (t > 0.5) o[k] = B[k]; }
  for (const k of ['sky', 'ground', 'sun', 'fog', 'skyTop', 'skyHor', 'gain', 'lift', 'sunDisc', 'night']) if (A[k] && B[k]) o[k] = mixHex(A[k], B[k], t); return o; };
const mixHex = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join(''); };
export const LIGHT = LIGHTS;
export const lightFor = (S0, f) => { const S = shotAt(f); let L = { ...LIGHTS[S.light || 'day'] };
  if (S.light2) L = mixL(L, LIGHTS[S.light2[0]], S.light2[1](f));
  if (S.L) S.L(f, L); return L; };

// ---------- transitions ----------
const WH = 6, DIS = 10;
const BOUNDS = SHOTS.slice(1).map((s, i) => ({ B: s.a, from: SHOTS[i], to: s, tr: s.tr || 'whip', dir: s.dir ?? (i % 2 ? 1 : -1) }));
const nearB = (f) => { let best = null, bd = 1e9; for (const b of BOUNDS) { const d = Math.abs(f + 0.5 - b.B); if (d < bd) { bd = d; best = b; } } return best; };
const rotY = (pos, look, a) => { const v = sub(look, pos), c = Math.cos(a), s = Math.sin(a); return [pos[0] + v[0] * c - v[2] * s, look[1], pos[2] + v[0] * s + v[2] * c]; };
const rotP = (pos, look, a) => { const v = sub(look, pos), h = Math.hypot(v[0], v[2]); const el = Math.atan2(v[1], h) + a; const L = len(v); return [pos[0] + v[0] / h * Math.cos(el) * L, pos[1] + Math.sin(el) * L, pos[2] + v[2] / h * Math.cos(el) * L]; };

export const camAt = (f) => {
  const S = shotAt(f); const c0 = S.cam(f); const c = { ...c0, pos: [...c0.pos], look: [...c0.look], roll: c0.roll || 0 };
  const d = len(sub(c.look, c.pos)), hk = S.hh ?? 1;
  // handheld drift (always alive)
  const hh = hk * d * 0.0042;
  c.look = [c.look[0] + hh * (Math.sin(f * 0.071 + 1) + 0.5 * Math.sin(f * 0.19 + 2)), c.look[1] + hh * (Math.sin(f * 0.083 + 2) + 0.4 * Math.sin(f * 0.23)), c.look[2] + hh * Math.sin(f * 0.061 + 4)];
  c.roll += hk * (0.8 * Math.sin(f * 0.09 + 0.5) + 0.35 * Math.sin(f * 0.21 + 1));
  for (const k of S.kicks || []) { const t = f - k[0]; if (t >= 0 && t < 10) { const s = Math.sin(t * 2.4) * (k[1] ?? 1) * (1 - t / 10); c.look[1] += s * d * 0.02; c.look[0] += s * d * 0.012; c.roll += s * 2.4; } }
  c.blur = [0, 0];
  if (!FORCE) { const b = nearB(f);
    if (b && (b.tr === 'whip' || b.tr === 'whipV')) { const dt = f + 0.5 - b.B; if (Math.abs(dt) < WH) {
      const k = 1 - Math.abs(dt) / WH, sgn = dt < 0 ? 1 : -1, ang = b.dir * sgn * k * k * 30 * deg, bl = k * 150;
      if (b.tr === 'whip') { c.look = rotY(c.pos, c.look, ang); c.blur = [bl, 0]; } else { c.look = rotP(c.pos, c.look, ang * 0.8); c.blur = [0, bl]; }
      c.roll += b.dir * sgn * k * 4; } } }
  c.flash = S.flash ? S.flash(f) : 0;
  if (S.flashAt) for (const [f0, a, dd] of S.flashAt) { const t = f - f0; if (t >= 0 && t < (dd || 8)) c.flash = Math.max(c.flash, a * (1 - t / (dd || 8))); }
  return c;
};
export const mixAt = (f) => { const b = nearB(f); if (!b || b.tr !== 'dis') return null; const t = (f + 0.5 - (b.B - DIS / 2)) / DIS; if (t <= 0 || t >= 1) return null;
  const k = 0.5 - 0.5 * Math.cos(Math.PI * t); return f < b.B ? { shot: b.to, k } : { shot: b.from, k: 1 - k }; };

export const dofAt = (f, C) => { const S = shotAt(f); if (S.dof) return S.dof(f, C); const d = len(sub(C.look, C.pos)); return { focus: d, cinf: d < 6 ? 10 : d < 14 ? 6 : d < 30 ? 2.5 : 0 }; };

// ---------- world ----------
const ERA = { present: { era: 'present', hut: 'tomb', doors: 0 }, past: { era: 'past', hut: 'hut', goods: true, roofs: true }, before: { era: 'before', hut: 'hut', hermitSign: true }, build: { era: 'build', hut: 'hut', roofs: true, cityRise: 1, hermitSign: true } };
export const worldAt = (f) => { const S = shotAt(f); return { ...ERA[S.era || 'present'], ...(S.w ? S.w(f, camAt(f)) : {}) }; };
export const actorsAt = (f, T) => { const S = shotAt(f); return S.act ? S.act(f, T, camAt(f)) : []; };
export const fxAt = (f) => { const S = shotAt(f); const out = []; if (S.fx) S.fx(f, out, camAt(f));
  // ambient motes near the camera (local life in every frame)
  if (S.motes !== false) { const c = camAt(f); const dv = norm(sub(c.look, c.pos)); const at = [c.pos[0] + dv[0] * 3.2, c.pos[1] + dv[1] * 3.2, c.pos[2] + dv[2] * 3.2];
    drift(out, f, { at, n: S.moteN ?? 7, r: 2.2, type: 'orb', s: 0.011, c: S.moteC || '#fff2d0', wind: 0.012, seed: S.i * 7, a: 0.55 }); }
  return out; };
