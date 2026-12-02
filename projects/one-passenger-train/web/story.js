// "The Train That Ran For One Passenger" — shot plan timed to the supplied word timestamps (script.json, 30 fps).
// Every clause has a story action + a camera move. Times in comments are word onsets in seconds.
export const FPS = 30, TOTAL = 2102; // last word ends 69.74 s -> cut ~0.3 s later
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const E = {
  s: (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); },
  o: (t) => 1 - Math.pow(1 - clamp(t), 3),
  io: (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
  l: (t) => clamp(t),
  back: (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; },
};
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
const blinkAt = (f, seed) => { const per = 46 + (seed * 17) % 37, ph = (f + seed * 13) % per; return ph < 2 ? 1 : 0; };
const dart = (f, seed, amp = 0.5) => [0, 0.6, -0.4, 0.2, -0.7, 0.3][Math.floor((f + seed * 7) / 19) % 6] * amp;
const exAt = (f, list) => { let e = list[0][1]; for (const [k, v] of list) if (f >= k) e = v; return e; };
const pulse = (f, a, b) => (f >= a && f <= b ? Math.sin((f - a) / (b - a) * Math.PI) : 0);

// ---------- lights ----------
const BASE = { az: 130, el: 34, sky: '#cfe0f7', ground: '#9aa4b8', hemi: 1.35, sun: '#fff3e2', sunI: 2.6, fog: '#d9e6f5', fogNear: 80, fogFar: 1300,
  skyTop: '#3f86dc', skyHor: '#cfe4f7', sat: 1.12, vig: 0.18, shadowExt: 22, trainLight: 0.8 };
export const LIGHTS = {
  morning: { ...BASE },
  day: { ...BASE, el: 42, az: 150 },
  dawn: { ...BASE, az: 95, el: 10, sky: '#e0c8f0', ground: '#8f86a8', hemi: 1.4, sun: '#ffc6a0', sunI: 2.4, fog: '#f2cfe0', skyTop: '#6f7fd8', skyHor: '#ffc7c0', sunDisc: '#fff0d8', sunSize: 0.004, gain: '#fff4f6' },
  evening: { ...BASE, az: 260, el: 9, sky: '#f0c8a8', ground: '#8a7088', hemi: 1.3, sun: '#ffb070', sunI: 2.8, fog: '#f6c8a0', skyTop: '#5a68c4', skyHor: '#ffb27a', sunDisc: '#fff0c8', sunSize: 0.0045, gain: '#fff2e6', trainLight: 1.2 },
  sunset: { ...BASE, az: 200, el: 7, sky: '#f4b8a0', ground: '#7a6088', hemi: 1.3, sun: '#ff9a5a', sunI: 3.0, fog: '#f5a888', fogNear: 120, fogFar: 1500, skyTop: '#4a4fb0', skyHor: '#ff9e6a', sunDisc: '#fff0c0', sunSize: 0.006, gain: '#fff0e4', shadowExt: 40, trainLight: 1.2 },
  dusk: { ...BASE, az: 250, el: 6, sky: '#a8b8f0', ground: '#6a6f9a', hemi: 1.5, sun: '#c8b0ff', sunI: 1.6, fog: '#8fa4e0', fogNear: 40, fogFar: 700, skyTop: '#2f4fb8', skyHor: '#9db4f0', sat: 1.18, trainLight: 1.4 },
  grey: { ...BASE, az: 140, el: 30, sky: '#d8dfea', ground: '#a8adb8', hemi: 1.7, sun: '#eef0f6', sunI: 1.5, fog: '#d6dce8', fogNear: 40, fogFar: 600, skyTop: '#8fa4c4', skyHor: '#dfe6f0', sat: 1.05 },
  rain: { ...BASE, az: 140, el: 30, sky: '#c4d0e4', ground: '#8a94a8', hemi: 1.6, sun: '#dfe8f6', sunI: 1.3, fog: '#b8c6dc', fogNear: 25, fogFar: 380, skyTop: '#6f86ac', skyHor: '#c8d4e6', sat: 1.12 },
  blizzard: { ...BASE, az: 140, el: 30, sky: '#e4ecf8', ground: '#b8c4d8', hemi: 1.75, sun: '#f4f8ff', sunI: 1.3, fog: '#e8eef8', fogNear: 12, fogFar: 160, skyTop: '#b8c8e4', skyHor: '#eef2f8', sat: 1.05 },
  cold: { ...BASE, az: 100, el: 12, sky: '#c8d8f8', ground: '#8a9ac0', hemi: 1.5, sun: '#ffd8e8', sunI: 2.0, fog: '#cfdcf6', skyTop: '#4a7ad8', skyHor: '#f0d4e8', sunDisc: '#fff4f0', sunSize: 0.004, gain: '#f2f6ff' },
  summer: { ...BASE, az: 150, el: 55, sky: '#cfe8ff', ground: '#8aa870', hemi: 1.3, sun: '#fff6d8', sunI: 2.8, fog: '#d8ecff', skyTop: '#2f7ae0', skyHor: '#bfe0ff', sat: 1.2 },
  spring: { ...BASE, az: 150, el: 45, sky: '#f0e4f4', ground: '#98a888', hemi: 1.4, sun: '#fff0e8', sunI: 2.6, fog: '#f0e0ee', skyTop: '#4f8ae0', skyHor: '#f6dcea', sat: 1.15 },
  office: { ...BASE, az: 160, el: 30, sky: '#fff4e4', ground: '#a89880', hemi: 1.55, sun: '#fff0d8', sunI: 1.4, fog: '#e8ecf4', fogNear: 60, fogFar: 600, skyTop: '#6fa0e0', skyHor: '#e4eef8', room: 1.0, shadowExt: 14 },
  flashback: { ...BASE, az: 160, el: 30, sky: '#fff0d8', ground: '#a89880', hemi: 1.6, sun: '#ffe8c8', sunI: 1.4, fog: '#efe4d0', fogNear: 60, fogFar: 600, skyTop: '#a8b8d0', skyHor: '#efe0c8', room: 1.0, shadowExt: 14, sat: 0.82, gain: '#fff2dc', lift: '#140c00' },
};
export const lightFor = (f, Sh) => { const L = typeof Sh.light === 'function' ? Sh.light(f) : LIGHTS[Sh.light]; return L; };
const mixLight = (a, b, t) => { const A = LIGHTS[a], B = LIGHTS[b], o = {}; const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const toHex = (v) => '#' + v.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) { const x = A[k] ?? B[k], y = B[k] ?? A[k]; o[k] = typeof x === 'number' ? lerp(x, y, t) : typeof x === 'string' && x[0] === '#' ? toHex(hex(x).map((v, i) => lerp(v, hex(y)[i], t))) : t < 0.5 ? x : y; } return o; };

// ---------- train motion ----------
// arrive: the train decelerates to a stop at xStop on frame fStop
const arrive = (f, fStop, xStop = 0, v0 = 14, dur = 2.6) => { const t = (fStop - f) / 30; if (t <= 0) return xStop; const d = t < dur ? v0 * t * t / (2 * dur) : v0 * dur / 2 + v0 * (t - dur); return xStop - d; };
const depart = (f, fGo, x0 = 0, a = 1.8) => { const t = (f - fGo) / 30; return t <= 0 ? x0 : x0 + 0.5 * a * t * t; };
const FL = 1.2, SEAT = 1.75; // train floor / seat top (world y)

// ---------- camera ----------
// keys: {f, p, l, fov, roll, e} ; e = ease INTO this key ('o' fast eased move, 's' glide). rel: offsets are train-relative (x + tx)
const camKeys = (K, f, tx, seed = 0) => {
  let c; if (f <= K[0].f) c = { p: K[0].p, l: K[0].l, fov: K[0].fov, roll: K[0].roll || 0 };
  else if (f >= K[K.length - 1].f) { const k = K[K.length - 1]; c = { p: k.p, l: k.l, fov: k.fov, roll: k.roll || 0 }; }
  else { const i = K.findIndex((k, j) => f >= k.f && f <= K[j + 1].f), a = K[i], b = K[i + 1]; const t = E[b.e || 's']((f - a.f) / (b.f - a.f));
    c = { p: lerp3(a.p, b.p, t), l: lerp3(a.l, b.l, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) }; }
  let p = [...c.p], l = [...c.l]; if (K[0].rel && tx != null) { p[0] += tx; l[0] += tx; }
  // handheld drift + slow dutch roll (never parked)
  const d = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]), h = 0.0035 * d;
  l = [l[0] + h * Math.sin(f * 0.21 + seed), l[1] + h * Math.sin(f * 0.17 + 1 + seed), l[2] + h * Math.cos(f * 0.19 + seed)];
  return { pos: p, look: l, fov: c.fov, roll: c.roll + 1.6 * Math.sin(f * 0.035 + seed * 2) + 0.5 * Math.sin(f * 0.11 + seed) };
};
const kick = (C, f, list) => { for (const k of list || []) { const d = f - k.f; if (d >= 0 && d < 8) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 8); C.look = [C.look[0] + s * 0.4, C.look[1] + s * 0.6, C.look[2]]; C.roll += s * 14; } } return C; };

// ---------- actors ----------
const SCL = { hero: 0.92, heroHat: 0.92, classA: 0.9, classB: 0.95, classC: 0.9 };
const FH = (who) => 1.22 * (SCL[who] ?? 1); // head-centre height above the feet
const act = (T, who, o, x, y, z, ex = {}) => { const sit = o.pose === 'sit', s = ex.s ?? SCL[who] ?? 1;
  return { key: who + JSON.stringify(o), draw: (g) => { g.save(); g.translate(300, sit ? 790 : 975); T.rick(g, T.castOf(who), o); g.restore(); },
    x, y: sit ? y - 0.416 * s : y, z, s, ground: ex.ground ?? (sit ? y - 0.55 : y), blob: ex.blob ?? !sit, ...ex }; };
const life = (f, seed, o = {}) => ({ blink: blinkAt(f, seed), look: q(o.look ?? dart(f, seed)), headTilt: q(2.2 * Math.sin(f * 0.06 + seed) + (o.tilt ?? 0), 1), ...o });
const sway = (f, seed, a = 1) => ({ roll: q(0.018 * a * Math.sin(f * 0.07 + seed), 3) });
const shrug = (f, a, b) => { const t = q(pulse(f, a, b), 2); return { L: { a: 'hang', b: 'up', t: q(t * 0.55) }, R: { a: 'hang', b: 'up', t: q(t * 0.55) } }; };
const walkPh = (f, speed = 1.2) => q(((f * speed) / 30 / 0.9) % 1, 2);

// ---------- fx helpers (all real 3D geometry) ----------
const puffTrail = (out, f, base, n, per, rise, k = 'puff', s0 = 0.12, s1 = 0.5, drift = [0.3, 0, 0], seed = 0) => { for (let i = 0; i < n; i++) { const t = ((f / per + i / n + seed * 0.37) % 1); out.push({ k, p: [base[0] + drift[0] * t, base[1] + rise * t, base[2] + drift[2] * t], s: lerp(s0, s1, Math.sin(t * Math.PI * 0.9)) * (1 - t * 0.2) }); } };
const breath = (out, f, mouth, seed = 0) => { const t = ((f + seed * 9) % 34) / 34; if (t < 0.7) for (let i = 0; i < 3; i++) out.push({ k: 'puff', p: [mouth[0] + t * 0.35 + i * 0.05, mouth[1] + t * 0.12 + i * 0.02, mouth[2] + 0.15], s: 0.04 + t * 0.09 - i * 0.012 }); };
const burstCoins = (out, f, f0, origin, n, seed = 1, k = 'coin', sp = 2.5, s = 0.07) => { if (f < f0) return; const t = (f - f0) / 30; let r = seed * 99991;
  const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) { const vx = (rnd() - 0.5) * sp, vy = 1.5 + rnd() * sp, vz = (rnd() - 0.2) * sp * 0.6, dl = rnd() * 0.5; const tt = t - dl; if (tt < 0) continue;
    const y = origin[1] + vy * tt - 4.9 * tt * tt; if (y < (origin[3] ?? 0)) continue; out.push({ k, p: [origin[0] + vx * tt, y, origin[2] + vz * tt], r: [tt * 7 + i, tt * 5, tt * 3 + i], s: k === 'coin' ? [s, s, s] : [s * 4, 1, s * 4] }); } };
const sparks = (out, f, f0, p, n = 6, dur = 10, s = 0.05) => { const t = (f - f0) / dur; if (t < 0 || t > 1) return; for (let i = 0; i < n; i++) { const a = i * 2.4 + f0; out.push({ k: 'spark', p: [p[0] + Math.cos(a) * t * 0.6, p[1] + Math.sin(a * 1.3) * t * 0.5 + t * 0.2, p[2] + Math.sin(a) * t * 0.3], r: [t * 4, i, 0], s: s * (1 - t) }); } };
const chimneys = (out, f, spots) => spots.forEach((sp, j) => { const b = sp(); puffTrail(out, f, [b.x, b.y, b.z], 4, 70, 4.5, 'puff', 0.3, 1.0, [1.5, 0, 0.4], j); });
const exhaust = (out, f, tx, on = 1) => { if (tx == null || !on) return; puffTrail(out, f, [tx + 7.5, 4.3, 0.6], 4, 24, 2.0, 'dpuff', 0.1, 0.45, [-1.2, 0, 0], 3); };

// ---------- shots ----------
const HQX = -2600, SX = 2600; // office / school offsets
const crowRow = (f, fly0 = 1e9, x0 = -2) => [0, 1, 2, 3].map((i) => { const fly = f > fly0 + i * 3; const t = Math.max(0, (f - fly0 - i * 3) / 30);
  return { p: [x0 + i * 1.3 + t * 4, 7.95 + t * 3.5 + Math.sin(t * 5 + i) * 0.2, -4.2 + (i % 3 - 1) * 0.9 - t * 1.5], ry: fly ? 0.3 : (i % 2 ? Math.PI : 0), fly }; });

const SH = [];
// 1. HOOK (0.10 "In Japan" … 3.74 "one" 3.92 "passenger") — train rushes in, pull-back reveal of the whole station (lamps flick on), push to the lone passenger
SH.push({ id: 'hook', a: 0, b: 135, light: 'morning',
  tx: (f) => arrive(f, 104, 0, 15, 2.8),
  cam: [{ f: 0, p: [14.6, 1.8, 1.68], l: [9.0, 1.9, -0.3], fov: 44, rel: 1 }, { f: 56, p: [13.2, 1.75, 1.68], l: [8.4, 1.95, -0.2], fov: 46 }],
  cam2: [{ f: 57, p: [13.2 + arrive(57, 104, 0, 15, 2.8), 1.75, 1.68], l: [8.4 + arrive(57, 104, 0, 15, 2.8), 1.95, -0.2], fov: 46 }, { f: 74, p: [17, 8.8, 27], l: [0, 2.2, 1.0], fov: 44, e: 'o' }, { f: 106, p: [13.5, 7.6, 25.5], l: [0, 2.0, 1.2], fov: 42 },
    { f: 121, p: [3.4, 2.2, 9.0], l: [0.7, 2.1, 3.4], fov: 38, e: 'o' }, { f: 135, p: [3.0, 2.1, 8.4], l: [0.7, 2.05, 3.4], fov: 36 }],
  kicks: [{ f: 104, a: 0.02 }],
  world: (f, tx) => ({ weather: 'snow', dens: 0.7, lampsA: f >= 66, train: { x: tx, door: 0 }, crows: crowRow(f, 24, -1), fox: f > 60 ? { p: [lerp(16, 9, ramp(f, 60, 135)), 0, 9.5], ry: Math.PI, walk: 1 } : null }),
  actors: (f, T, tx) => { const o = [];
    o.push(act(T, 'heroHat', life(f, 1, { expr: exAt(f, [[0, 'neutral'], [100, 'smile'], [112, 'beam']]), L: f > 110 ? { a: 'hang', b: 'wave', t: q(ramp(f, 110, 116)) } : 'hang', R: 'hang', look: f > 112 ? 0.3 : dart(f, 1) }), 1.3, 0.95, 3.2, sway(f, 1)));
    o.push(act(T, 'driver', life(f, 4, { expr: f > 100 ? 'smile' : 'stern', R: f > 112 ? 'thumb' : 'hang' }), tx + 9.0, FL, 0.25, { blob: false }));
    return o; },
  fx: (f, tx) => { const o = []; exhaust(o, f, tx); if (f > 40 && f < 108) for (const wx of [-7.3, -5.7, 5.7, 7.3]) { const t = ((f * 0.9 + wx * 3) % 12) / 12; o.push({ k: 'puff', p: [tx + wx - t * 1.2, 0.55 + t * 0.6, 1.5 + t * 0.6], s: 0.15 + t * 0.35 }); }
    if (f > 70 && f < 104) for (let i = 0; i < 4; i++) sparks(o, f, 70 + i * 8, [tx + 6.5, 0.45, 1.4], 5, 9, 0.05); if (f >= 64 && f < 80) for (const lx of [-3.3, 6.6]) o.push({ k: 'ring', p: [lx, 3.73, 3.8], r: [0, 0, 0], s: 0.15 + (f - 64) * 0.04 });
    return o; },
  dof: (f, C) => ({ focus: f < 57 ? 3.6 : f < 108 ? 28 : 5.0, cinf: f < 57 ? 9 : f < 108 ? 4 : 10 }) });
// 2. IMAGINE (4.66 "Imagine you're 15" … 7.56 "Hokkaido") — blowing out the 15 candles at home, crane up over the tiny snowy village
SH.push({ id: 'imagine', a: 136, b: 250, mix: 'dis', light: 'morning', tx: () => null,
  cam: [{ f: 132, p: [8.6, 2.0, 54.6], l: [3.2, 1.3, 62.2], fov: 44 }, { f: 186, p: [6.8, 1.8, 54.4], l: [3.0, 1.3, 62.3], fov: 42 },
    { f: 204, p: [24, 18, 36], l: [-2, 1, 76], fov: 44, e: 'o' }, { f: 250, p: [20, 30, 24], l: [-4, 0, 82], fov: 46 }],
  world: (f) => ({ weather: 'snow', dens: 0.8, cake: { lit: f < 164 }, train: null, crows: f > 190 ? [0, 1, 2].map((i) => ({ p: [-20 + (f - 190) * 0.4 + i * 2, 14 + i, 70 + i * 3], ry: 0, fly: true })) : null }),
  actors: (f, T) => { const o = [];
    const blow = pulse(f, 154, 170);
    o.push(act(T, 'hero', life(f, 1, { expr: exAt(f, [[0, 'smile'], [150, 'think'], [154, 'neutral'], [170, 'beam'], [196, 'grin']]), L: f > 170 ? { a: 'hang', b: 'up', t: q(ramp(f, 170, 176)) } : 'hang', R: f > 170 ? { a: 'hang', b: 'up', t: q(ramp(f, 172, 178)) } : 'hang', look: 0.4, talk: blow > 0.2 ? 0.7 : 0 }), 4.7, 0, 61.6, { ...sway(f, 1), x: 4.7 + blow * 0.12 }));
    o.push(act(T, 'mom', life(f, 2, { expr: exAt(f, [[0, 'beam'], [168, 'laugh']]), L: { a: 'hang', b: 'up', t: q(f > 168 ? 0.5 + 0.5 * Math.abs(Math.sin(f * 0.4)) : 0.2) }, R: f > 168 ? { a: 'hang', b: 'up', t: q(0.5 + 0.5 * Math.abs(Math.sin(f * 0.4 + 1))) } : 'hip', look: 0.4 }), 3.3, 0, 62.4, sway(f, 2)));
    const sh = Math.abs(Math.sin(f * 0.12)); o.push(act(T, 'grandpa', life(f, 3, { expr: 'think', R: { a: 'hold', b: 'holdUp', t: q(sh) }, propR: 'shovel' }), -0.3, 0, 63.0, sway(f, 3)));
    o.push(act(T, 'grandma', life(f, 5, { expr: exAt(f, [[0, 'smile'], [170, 'laugh']]), L: 'hip' }), 1.9, 0, 61.2, sway(f, 5)));
    return o; },
  fx: (f, tx, spots) => { const o = []; chimneys(o, f, spots); if (f > 164) for (let i = 0; i < 5; i++) { const t = (f - 164) / 40; if (t < 1) o.push({ k: 'puff', p: [5.6 + Math.cos(i * 1.256) * 0.15 + t * 0.2, 1.48 + t * 0.6, 62.4 + Math.sin(i * 1.256) * 0.15], s: 0.04 + t * 0.07 }); }
    const sh = (f % 50) / 50; if (sh < 0.5) o.push({ k: 'puff', p: [-0.9 - sh * 1.2, 0.3 + sh * 1.2, 63.4], s: 0.12 + sh * 0.2 }); breath(o, f, [4.7, 1.1, 61.7], 1); return o; },
  dof: (f, C) => (f < 188 ? { focus: Math.hypot(C.pos[0] - 4.7, C.pos[1] - 1.2, C.pos[2] - 61.6), cinf: 10 } : { focus: 40, cinf: 0 }) });
// 3. EVERY MORNING (8.36 … 11.66 "nowhere") — trudging through snow at dawn, the train stops, tilt up from the wooden planks, huge pull-back to the middle of nowhere
SH.push({ id: 'morning', a: 251, b: 368, mix: 'dis', light: 'dawn',
  tx: (f) => arrive(f, 296, 0, 13, 2.4),
  cam: [{ f: 247, p: [13.6, 1.3, 14.6], l: [9.4, 1.05, 12.2], fov: 40 }, { f: 278, p: [13.0, 1.3, 12.6], l: [9.2, 1.05, 10.6], fov: 40 },
    { f: 286, p: [8.4, 1.75, 2.3], l: [-6, 1.85, 0.4], fov: 42, e: 'o' }, { f: 300, p: [8.2, 1.8, 2.4], l: [-4, 1.9, 0.6], fov: 42 },
    { f: 310, p: [3.6, 1.35, 4.0], l: [2.6, 0.95, 3.0], fov: 40, e: 'o' }, { f: 336, p: [5.6, 2.1, 8.6], l: [3.0, 1.7, 3.0], fov: 38 },
    { f: 346, p: [-6.6, 2.3, 14.6], l: [-9, 1.9, 9.5], fov: 40, e: 'o' }, { f: 368, p: [-34, 44, 64], l: [0, 0, 0], fov: 40, e: 'io' }],
  kicks: [{ f: 296, a: 0.015 }],
  world: (f, tx) => ({ weather: 'snow', dens: 0.6, lampsA: true, train: { x: tx, door: f > 330 ? ramp(f, 330, 340) : 0 }, crows: crowRow(f), fox: { p: [lerp(-6, 4, ramp(f, 300, 368)), 0, 7.5], ry: 0, walk: 1 } }),
  actors: (f, T, tx) => { const o = [];
    if (f < 300) { const z = lerp(13.2, 10.0, ramp(f, 247, 300)); o.push(act(T, 'heroHat', life(f, 1, { expr: exAt(f, [[0, 'sleepy'], [268, 'bored']]), walk: walkPh(f, 0.8), L: 'hold', R: 'hang' }), 9.6, 0, z, { ...sway(f, 1, 2), y: Math.abs(Math.sin(f * 0.3)) * 0.03 })); }
    else { const x = lerp(6.4, 3.2, ramp(f, 300, 334)); o.push(act(T, 'heroHat', life(f, 1, { expr: exAt(f, [[0, 'bored'], [318, 'smile']]), walk: f < 334 ? walkPh(f) : null, look: -0.5 }), x, 0.95, 3.0, sway(f, 1))); }
    o.push(act(T, 'driver', life(f, 4, { expr: 'smile', R: f > 320 ? { a: 'hang', b: 'wave', t: q(0.5 + 0.5 * Math.sin(f * 0.4)) } : 'hang' }), tx + 9.0, FL, 0.25, { blob: false }));
    return o; },
  fx: (f, tx) => { const o = []; exhaust(o, f, tx); if (f < 300) breath(o, f, [9.6, 1.15, lerp(13.2, 10.0, ramp(f, 247, 300))], 2);
    for (let i = 0; i < 6; i++) { const t = ((f + i * 9) % 54) / 54; if (f < 300) o.push({ k: 'puff', p: [9.6 + (i % 2 ? 0.2 : -0.2), 0.08 + t * 0.15, lerp(13.2, 10.0, ramp(f, 247, 300)) + 0.4 + t * 0.5], s: 0.12 * (1 - t) + 0.05 }); }
    if (f > 276 && f < 298) for (const wx of [-7.3, 5.7, 7.3]) { const t = ((f + wx * 3) % 10) / 10; o.push({ k: 'puff', p: [tx + wx - t, 0.5 + t * 0.7, 1.5 + t * 0.8], s: 0.2 + t * 0.4 }); }
    return o; },
  dof: (f, C) => (f < 280 ? { focus: Math.hypot(C.pos[0] - 9.6, C.pos[2] - 11.5), cinf: 11 } : f < 304 ? { focus: 8, cinf: 6 } : f < 340 ? { focus: Math.hypot(C.pos[0] - 3.2, C.pos[1] - 1.9, C.pos[2] - 3.0), cinf: 10 } : { focus: 60, cinf: 0 }) });
// 4. BOARD (12.28 "Nobody gets off" … 15.84 "back") — doors open on an empty car, push through the door: you alone among empty seats; dusk return
SH.push({ id: 'board', a: 369, b: 436, mix: 'dis', light: 'morning',
  tx: (f) => depart(f, 418, 0, 2.2),
  cam: [{ f: 365, p: [6.4, 1.95, 6.2], l: [6.0, 2.0, 0.2], fov: 40, rel: 1 }, { f: 398, p: [6.2, 2.0, 5.0], l: [6.0, 2.05, 0.0], fov: 40 },
    { f: 410, p: [6.0, 2.15, 1.7], l: [4.5, 2.1, 0.0], fov: 46, e: 'io' }, { f: 420, p: [1.4, 3.0, -0.2], l: [-2.9, 1.9, 0.85], fov: 50, e: 'o' }, { f: 436, p: [0.9, 2.9, -0.1], l: [-2.9, 1.9, 0.85], fov: 48 }],
  world: (f, tx) => ({ weather: 'snow', dens: 0.6, lampsA: true, train: { x: tx, door: f < 412 ? ramp(f, 369, 380) : 1 - ramp(f, 412, 420) }, crows: crowRow(f) }),
  actors: (f, T, tx) => { const o = [];
    if (f < 408) { const step = ramp(f, 396, 408); o.push(act(T, 'heroHat', life(f, 1, { expr: exAt(f, [[0, 'think'], [380, 'shock'], [394, 'smile']]), walk: step > 0 && step < 1 ? walkPh(f) : null, look: -0.6 }), lerp(5.0, 6.0, step), lerp(0.95, FL, step), lerp(2.7, 1.5, step), sway(f, 1))); }
    else o.push(act(T, 'heroHat', life(f, 1, { pose: 'sit', expr: exAt(f, [[0, 'smile'], [425, 'smugsmile']]), L: 'hang', R: f > 424 ? { a: 'hang', b: 'wave', t: q(ramp(f, 424, 430)) } : 'hang', look: 0.5 }), tx - 2.9, SEAT, 0.95, { blob: false }));
    o.push(act(T, 'driver', life(f, 4, { expr: exAt(f, [[0, 'neutral'], [378, 'think']]), ...shrug(f, 378, 398) }), tx + 9.0, FL, 0.25, { blob: false }));
    return o; },
  fx: (f, tx) => { const o = []; exhaust(o, f, tx); if (f > 372 && f < 398) { const t = (f - 372) / 26; o.push({ k: 'paper', p: [tx + 6.0 + t * 0.6, 1.4 + Math.sin(t * 9) * 0.15, 1.3 + t * 1.6], r: [t * 6, t * 4, t * 3], s: 0.5 }); } return o; },
  dof: (f, C) => (f < 410 ? { focus: Math.hypot(C.pos[0] - 6.0, C.pos[2] - 1.2), cinf: 8 } : { focus: Math.hypot(C.pos[0] - (C.look[0]), C.pos[2] - 0.9) * 0.95, cinf: 7 }) });
SH.push({ id: 'evening', a: 437, b: 484, mix: 'dis', light: 'evening',
  tx: (f) => arrive(f, 466, 0, 12, 2.2),
  cam: [{ f: 433, p: [12.6, 2.0, 3.4], l: [5.6, 1.85, 1.4], fov: 42 }, { f: 484, p: [10.4, 1.9, 4.6], l: [5.2, 1.8, 1.9], fov: 40 }],
  world: (f, tx) => ({ weather: 'snow', dens: 0.5, lampsA: true, train: { x: tx, door: ramp(f, 466, 474) }, crows: null }),
  actors: (f, T, tx) => { const o = [];
    if (f <= 472) o.push(act(T, 'heroHat', life(f, 1, { expr: 'smile', look: 0.6 }), tx + 6.0, FL, 0.9, { blob: false }));
    if (f > 472) { const t = ramp(f, 472, 484); o.push(act(T, 'heroHat', life(f, 1, { expr: 'beam', walk: walkPh(f), L: { a: 'hang', b: 'wave', t: q(t) }, look: 0.7 }), lerp(6.0, 5.2, t), lerp(FL, 0.95, t), lerp(1.4, 2.6, t), sway(f, 1))); }
    o.push(act(T, 'driver', life(f, 4, { expr: f > 470 ? 'beam' : 'smile', R: f > 474 ? { a: 'hang', b: 'wave', t: q(0.5 + 0.5 * Math.sin(f * 0.5)) } : 'hang' }), tx + 9.0, FL, 0.25, { blob: false }));
    o.push(act(T, 'grandpa', life(f, 3, { expr: 'smile', L: 'wave' }), 9.2, 0, 6.2, sway(f, 3)));
    return o; },
  fx: (f, tx, spots) => { const o = []; exhaust(o, f, tx); return o; },
  dof: (f, C) => ({ focus: Math.hypot(C.pos[0] - 5, C.pos[2] - 2), cinf: 6 }) });
// 5. NORMAL (16.68 "At first it feels normal" … 20.34 "things") — reading on her own train, sprawling like she owns it, eyes narrow, camera turns out the window
const runX = (f, f0, x0, v = 0.42) => x0 + (f - f0) * v;
SH.push({ id: 'normal', a: 485, b: 616, mix: 'dis', light: 'day',
  tx: (f) => runX(f, 485, -980),
  cam: [{ f: 481, p: [0.6, 2.3, -0.1], l: [-2.9, 2.05, 0.85], fov: 42, rel: 1 }, { f: 538, p: [0.0, 2.25, 0.15], l: [-2.9, 2.1, 0.85], fov: 40 },
    { f: 552, p: [-6.2, 3.25, -0.25], l: [-2.6, 1.85, 0.85], fov: 46, e: 'o' }, { f: 578, p: [-5.8, 3.2, 0.1], l: [-2.6, 1.85, 0.85], fov: 44 },
    { f: 590, p: [-1.4, 2.05, 0.1], l: [-2.9, 1.95, 0.95], fov: 34, e: 'o' }, { f: 600, p: [-1.6, 2.1, 0.15], l: [-2.9, 2.0, 0.95], fov: 34 },
    { f: 612, p: [-2.6, 2.4, 0.4], l: [-2.8, 2.4, 6], fov: 44, e: 'io' }, { f: 620, p: [-2.8, 2.4, 1.45], l: [-2.8, 2.4, 9], fov: 48, e: 'l' }],
  world: (f, tx) => ({ weather: 'snow', dens: 0.6, train: { x: tx, reserved: f > 545 } }),
  actors: (f, T, tx) => { const o = []; const yawn = pulse(f, 512, 530);
    const R = f < 541 ? { a: 'hold', b: 'hold', t: 0 } : f < 579 ? { a: 'hold', b: 'up', t: q(ramp(f, 541, 548)) } : 'hang';
    o.push(act(T, 'heroHat', life(f, 1, { pose: 'sit', expr: exAt(f, [[0, 'smile'], [512, 'sleepy'], [530, 'smile'], [548, 'smugsmile'], [585, 'think'], [598, 'stern']]), R, propR: f < 541 ? 'book2' : null, L: f > 541 && f < 579 ? { a: 'hang', b: 'up', t: q(ramp(f, 541, 548)) } : 'hang', talk: yawn > 0.3 ? 1 : 0, look: f > 590 ? 1 : dart(f, 1), headTilt: q(f > 541 && f < 579 ? -8 : 2 * Math.sin(f * 0.05), 1) }), tx - 2.9, SEAT, 0.95, { blob: false }));
    o.push(act(T, 'driver', life(f, 4, { expr: 'neutral' }), tx + 9.0, FL, 0.25, { blob: false }));
    return o; },
  fx: (f, tx) => [],
  dof: (f, C) => (f < 605 ? { focus: Math.hypot(C.pos[0] - (tx_ => tx_)(C.look[0]), C.pos[2] - 0.95) , cinf: 5 } : { focus: 12, cinf: 0 }) });
// 6. CLOSING (20.8 "The other small stations" … 23.64 "one") — boards hammered over KITAMINE as we pass; aerial: lamps go dark one by one
SH.push({ id: 'closing', a: 617, b: 711, mix: 'dis', light: 'day',
  tx: (f) => runX(f, 617, -246, 0.36),
  cam: [{ f: 613, p: [-212.5, 2.5, 10.0], l: [-220.4, 1.95, 3.0], fov: 40 }, { f: 664, p: [-215.8, 2.3, 8.6], l: [-220.4, 2.0, 3.0], fov: 38 },
    { f: 680, p: [-404, 7.5, 8.5], l: [-560, 1.0, 3.0], fov: 32, e: 'o' }, { f: 711, p: [-410, 7.0, 8.0], l: [-560, 1.0, 3.0], fov: 29 }],
  world: (f, tx) => ({ weather: 'snow', dens: 0.5, train: { x: tx }, lineLamps: [f < 652, f < 688, f < 702], lineClosed: [f > 640, f > 688, f > 702], crows: crowRow(f, 1e9, -224) }),
  actors: (f, T, tx) => { const o = []; const hit = Math.abs(Math.sin(f * 0.35));
    o.push(act(T, 'workerA', life(f, 6, { expr: exAt(f, [[0, 'bored'], [640, 'smirk']]), R: { a: 'hold', b: 'holdUp', t: q(hit) }, propR: 'hammer' }), -219.4, 0.95, 3.6, sway(f, 6)));
    o.push(act(T, 'workerB', life(f, 7, { expr: exAt(f, [[0, 'neutral'], [645, 'grin']]), L: 'holdUp', R: 'holdUp' }), -221.6, 0.95, 3.3, sway(f, 7)));
    o.push(act(T, 'grandma', life(f, 5, { expr: exAt(f, [[0, 'shock'], [650, 'nervous']]), L: 'mouth' }), -215.4, 0, 5.0, sway(f, 5)));
    return o; },
  fx: (f, tx) => { const o = []; exhaust(o, f, tx); for (let i = 0; i < 4; i++) sparks(o, f, 622 + i * 9, [-219.2, 2.3, 3.7], 5, 8, 0.05);
    for (const [i, x, f0] of [[1, -440, 688], [2, -660, 702]]) if (f >= f0 && f < f0 + 20) { const t = (f - f0) / 20; for (let k = 0; k < 5; k++) o.push({ k: 'dpuff', p: [x - 3 + k * 1.4, 2 + t * 3, 3 + Math.sin(k) * 0.6], s: 0.6 + t * 1.6 }); }
    for (const [x, f0] of [[-440, 688], [-660, 702]]) if (f >= f0) o.push({ k: 'ex', p: [x - 0.6, 4.6 + 0.1 * Math.sin(f * 0.3), 4.2], r: [0, 0, 0.1 * Math.sin(f * 0.4)], s: (x < -500 ? 4 : 1.8) * E.back(ramp(f, f0, f0 + 8)) });
    if (f >= 641 && f < 661) { const t = (f - 641) / 20; for (let k = 0; k < 4; k++) o.push({ k: 'dpuff', p: [-218.4 + k * 0.4, 2.6 + t * 1.2, 4.3], s: 0.12 + t * 0.4 }); }
    return o; },
  dof: (f, C) => (f < 668 ? { focus: Math.hypot(C.pos[0] + 220, C.pos[2] - 3.5), cinf: 7 } : { focus: 80, cinf: 0 }) });
// 7. COMPANY (23.94 "The rail company is losing money" … 28.38 "day") — HQ: profit arrow crashes, piggy bank cracks; the map: one green light; calendar flips every single day
const HQc = (p) => [p[0] + HQX, p[1], p[2]];
SH.push({ id: 'company', a: 712, b: 866, mix: 'dis', light: 'office',
  tx: () => null,
  cam: [{ f: 708, p: HQc([1.8, 2.1, 5.6]), l: HQc([0.8, 1.8, -2.5]), fov: 48 }, { f: 760, p: HQc([0.6, 2.0, 4.6]), l: HQc([0.8, 1.9, -2.5]), fov: 44 },
    { f: 772, p: HQc([-3.2, 2.05, -1.3]), l: HQc([-4.0, 1.85, -4.35]), fov: 42, e: 'o' }, { f: 806, p: HQc([-3.7, 2.0, -1.55]), l: HQc([-4.0, 1.85, -4.35]), fov: 40 },
    { f: 816, p: HQc([-0.1, 1.42, 1.3]), l: HQc([-0.4, 1.12, 0.12]), fov: 40, e: 'o' }, { f: 846, p: HQc([-0.1, 1.5, 1.6]), l: HQc([-0.35, 1.15, 0.1]), fov: 40 }, { f: 866, p: HQc([0.3, 1.85, 2.8]), l: HQc([0.0, 1.45, -0.4]), fov: 44, e: 'o' }],
  kicks: [{ f: 752, a: 0.03 }],
  world: (f) => { const fl = f > 812 ? (f - 812) % 6 / 6 : 0, n = f > 812 ? Math.floor((f - 812) / 6) : 0; const months = ['APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC', 'JAN', 'FEB', 'MAR'];
    return { weather: 'none', roof: 1, train: null, arrow: lerp(0.25, 0.95, E.back(ramp(f, 740, 752))), arrowDrop: E.o(ramp(f, 742, 752)), crack: f > 750, calFlip: fl, calDay: 1 + (n * 3) % 30, calMonth: months[Math.floor(n / 3) % 12] }; },
  actors: (f, T) => { const o = []; const H = (x, z) => [x + HQX, 0, z];
    o.push(act(T, 'boss', life(f, 8, { expr: exAt(f, [[0, 'stern'], [745, 'shock'], [790, 'think'], [826, 'nervous']]), L: f > 752 && f < 790 ? 'mouth' : 'hip', R: 'hang', look: f > 812 ? -0.6 : dart(f, 8) }), ...H(0.6, -0.7), sway(f, 8)));
    o.push(act(T, 'counter', life(f, 9, { expr: exAt(f, [[0, 'think'], [748, 'nervous'], [800, 'shock']]), R: 'hold', propR: 'calculator', look: 0.5 }), ...H(-0.7, -1.4), sway(f, 9)));
    const ax = f < 766 ? 2.1 : lerp(2.1, -2.6, ramp(f, 766, 776)); o.push(act(T, 'aide', life(f, 10, { expr: exAt(f, [[0, 'neutral'], [746, 'shock'], [776, 'grin']]), L: f > 774 && f < 810 ? 'point' : f < 766 ? 'point' : 'hang', walk: f > 766 && f < 776 ? walkPh(f, 2) : null, look: -0.8 }), ...H(ax, f < 766 ? -2.4 : lerp(-2.4, -3.1, ramp(f, 766, 776))), { ...sway(f, 10), flip: f < 766 }));
    return o; },
  fx: (f) => { const o = []; burstCoins(o, f, 750, [HQX + 1.5, 1.2, 0.3, 0.9], 26, 3, 'coin', 2.2, 0.06); burstCoins(o, f, 752, [HQX + 1.5, 1.3, 0.3, 0.0], 14, 5, 'coin', 3.0, 0.06);
    if (f >= 748 && f < 762) for (let k = 0; k < 4; k++) o.push({ k: 'dpuff', p: [HQX + 1.6 + k * 0.5, 0.8 + (f - 748) * 0.03, -4.0], s: 0.15 + (f - 748) * 0.02 });
    if (f > 790) o.push({ k: 'drop', p: [HQX + 1.0, 2.35 - ((f - 790) % 20) * 0.02, -0.5], s: [0.04, 0.055, 0.04] }); return o; },
  dof: (f, C) => ({ focus: f < 766 ? 6 : f < 812 ? 2.9 : f < 850 ? 1.3 : 3.4, cinf: f < 766 ? 4 : 8 }) });
// 8. WHY (28.86 "So why are they still stopping?" … 31.36 "it") — a big 3D "?" above you; villagers and a crow shrug
SH.push({ id: 'why', a: 867, b: 955, mix: 'dis', light: 'day',
  tx: () => 0,
  cam: [{ f: 863, p: [6.0, 1.95, 7.2], l: [2.9, 1.8, 2.9], fov: 38 }, { f: 912, p: [4.6, 1.9, 7.6], l: [2.9, 1.85, 2.9], fov: 36 },
    { f: 924, p: [12.5, 2.9, 12.2], l: [5.2, 1.4, 3.2], fov: 44, e: 'o' }, { f: 955, p: [11.6, 2.7, 13.0], l: [5.0, 1.4, 3.2], fov: 42 }],
  world: (f) => ({ weather: 'snow', dens: 0.6, train: { x: 0, door: 1 }, lampsA: true, crows: [{ p: [1.6, 3.3, 4.3], ry: Math.PI / 2 + Math.sin(f * 0.1) * 0.5, fly: f > 928 && f < 940 }], fox: { p: [lerp(4, 12, ramp(f, 900, 955)), 0, 7.2], ry: 0 } }),
  actors: (f, T) => { const o = [];
    o.push(act(T, 'heroHat', life(f, 1, { expr: exAt(f, [[0, 'think'], [890, 'shock'], [905, 'think'], [930, 'bored']]), L: f < 912 ? 'chin' : 'hang', ...(f > 914 ? shrug(f, 918, 950) : {}), look: f < 912 ? -0.8 : 0.3 }), 3.0, 0.95, 3.1, sway(f, 1)));
    o.push(act(T, 'grandpa', life(f, 3, { expr: exAt(f, [[0, 'think'], [925, 'bored']]), ...shrug(f, 920, 952), propR: null }), 8.6, 0, 5.6, sway(f, 3)));
    o.push(act(T, 'grandma', life(f, 5, { expr: exAt(f, [[0, 'smile'], [926, 'think']]), ...shrug(f, 924, 954) }), 9.9, 0, 5.0, sway(f, 5)));
    o.push(act(T, 'driver', life(f, 4, { expr: 'smile', R: 'thumb' }), 9.0, FL, 0.25, { blob: false }));
    return o; },
  fx: (f) => { const o = []; const t = E.back(ramp(f, 878, 890)); if (f > 878) o.push({ k: 'q', p: [3.0, 0.95 + 1.6 + 0.1 * Math.sin(f * 0.2), 2.9], r: [0, Math.sin(f * 0.12) * 0.6, 0.1 * Math.sin(f * 0.3)], s: 0.55 * t });
    exhaust(o, f, 0); breath(o, f, [3.0, 2.05, 3.1], 3); breath(o, f, [8.6, 1.2, 5.6], 5); return o; },
  dof: (f, C) => (f < 914 ? { focus: Math.hypot(C.pos[0] - 3.6, C.pos[2] - 2.9), cinf: 9 } : { focus: Math.hypot(C.pos[0] - 7, C.pos[2] - 4.5), cinf: 5 }) });
// 9. DRIVER (31.84 "The driver just nods when you board") — through the cab window, a slow nod
SH.push({ id: 'driver', a: 956, b: 1007, mix: 'dis', light: 'morning',
  tx: () => 0,
  cam: [{ f: 952, p: [9.3, 2.45, 4.6], l: [9.0, 2.15, 0.3], fov: 34 }, { f: 1007, p: [8.5, 2.35, 4.2], l: [9.0, 2.15, 0.3], fov: 31 }],
  world: (f) => ({ weather: 'snow', dens: 0.7, train: { x: 0, door: 1 }, lampsA: true }),
  actors: (f, T) => { const o = []; const nod = pulse(f, 976, 990);
    o.push(act(T, 'driver', life(f, 4, { expr: exAt(f, [[0, 'neutral'], [976, 'smile'], [992, 'smugsmile']]), headTilt: q(nod * 9, 1), look: 0.6 }), 9.0, FL - nod * 0.05, 0.25, { blob: false }));
    const t = ramp(f, 972, 1004); o.push(act(T, 'heroHat', life(f, 1, { expr: exAt(f, [[0, 'neutral'], [988, 'smile']]), walk: walkPh(f), look: -0.8 }), lerp(10.6, 6.4, t), 0.95, 3.2, sway(f, 1)));
    return o; },
  fx: (f) => { const o = []; exhaust(o, f, 0); breath(o, f, [lerp(10.6, 6.4, ramp(f, 972, 1004)), 2.0, 3.2], 1); return o; },
  dof: (f, C) => ({ focus: Math.hypot(C.pos[0] - 9, C.pos[2] - 0.3), cinf: 9 }) });
// 10. ALWAYS ON TIME (33.62 … 37.62 "year") — clock snaps to 7:04 as it arrives; rain; blizzard; -31°C
SH.push({ id: 'ontime', a: 1008, b: 1044, mix: 'dis', light: 'morning',
  tx: (f) => arrive(f, 1032, 0, 12, 2.0),
  cam: [{ f: 1004, p: [-2.5, 3.66, 5.6], l: [-2.5, 3.62, 4.1], fov: 40 }, { f: 1026, p: [-2.45, 3.64, 5.45], l: [-2.5, 3.62, 4.1], fov: 38 }, { f: 1040, p: [5.6, 2.7, 10.8], l: [0.4, 2.0, 1.8], fov: 44, e: 'o' }, { f: 1044, p: [5.4, 2.65, 10.6], l: [0.4, 2.0, 1.8], fov: 44 }],
  kicks: [{ f: 1026, a: 0.015 }],
  world: (f, tx) => ({ weather: 'snow', dens: 0.5, train: { x: tx }, lampsA: true, clock: f < 1026 ? 423 + ramp(f, 1008, 1020) * 0.8 : 424 }),
  actors: (f, T, tx) => [act(T, 'heroHat', life(f, 1, { expr: exAt(f, [[0, 'bored'], [1032, 'smile']]), L: f > 1033 ? 'wave' : 'hang' }), 1.6, 0.95, 3.0, sway(f, 1)), act(T, 'driver', life(f, 4, { expr: 'smugsmile', R: 'thumb' }), tx + 9.0, FL, 0.25, { blob: false })],
  fx: (f, tx) => { const o = []; exhaust(o, f, tx); sparks(o, f, 1026, [-2.5, 3.9, 4.25], 7, 10, 0.06); return o; },
  dof: (f, C) => (f < 1028 ? { focus: 0.95, cinf: 10 } : { focus: 8, cinf: 4 }) });
SH.push({ id: 'rain', a: 1045, b: 1066, mix: 'dis', light: 'rain',
  tx: (f) => arrive(f, 1060, 0, 10, 1.6),
  cam: [{ f: 1041, p: [6.8, 1.8, 7.8], l: [2.2, 1.85, 2.4], fov: 40 }, { f: 1066, p: [5.4, 1.85, 7.6], l: [2.4, 1.85, 2.4], fov: 38 }],
  world: (f, tx) => ({ weather: 'rain', train: { x: tx }, lampsA: true, season: 'winter' }),
  actors: (f, T, tx) => [act(T, 'hero', life(f, 1, { expr: exAt(f, [[0, 'bored'], [1058, 'smile']]), R: 'holdUp', propR: 'umbrella', look: -0.6 }), 2.4, 0.95, 2.9, sway(f, 1)), act(T, 'driver', life(f, 4, { expr: 'stern' }), tx + 9.0, FL, 0.25, { blob: false })],
  fx: (f, tx) => { const o = []; exhaust(o, f, tx); for (let i = 0; i < 6; i++) { const t = ((f + i * 5) % 14) / 14; o.push({ k: 'drop', p: [2.4 + Math.cos(i * 2) * (0.6 + t * 0.4), 1.0 + Math.sin(t * Math.PI) * 0.3, 2.9 + Math.sin(i * 2) * 0.4], s: 0.03 }); } return o; },
  dof: (f, C) => ({ focus: Math.hypot(C.pos[0] - 2.4, C.pos[2] - 2.9), cinf: 8 }) });
SH.push({ id: 'blizzard', a: 1067, b: 1088, mix: 'dis', light: 'blizzard',
  tx: (f) => arrive(f, 1084, 0, 10, 1.6),
  cam: [{ f: 1063, p: [11.6, 2.2, 7.2], l: [2.6, 1.7, 2.0], fov: 40 }, { f: 1088, p: [9.8, 2.0, 7.8], l: [2.6, 1.7, 2.2], fov: 38 }],
  world: (f, tx) => ({ weather: 'heavy', dens: 1, wind: 1.6, train: { x: tx }, lampsA: true }),
  actors: (f, T, tx) => [act(T, 'heroHat', life(f, 1, { expr: 'nervous', L: 'cross', R: 'cross', headTilt: q(3 * Math.sin(f * 1.7), 1) }), 2.6 + (f % 2 ? 0.01 : -0.01), 0.95, 2.9, sway(f, 1)), act(T, 'driver', life(f, 4, { expr: 'stern' }), tx + 9.0, FL, 0.25, { blob: false })],
  fx: (f, tx) => { const o = []; for (let i = 0; i < 8; i++) { const a = i * 0.78; o.push({ k: 'puff', p: [2.6 + Math.cos(a) * 0.55, 0.95 + 0.15 + (i % 3) * 0.1, 2.9 + Math.sin(a) * 0.35], s: 0.28 + (i % 2) * 0.08 }); }
    if (f < 1086) for (let k = 0; k < 6; k++) { const t = ((f + k * 4) % 12) / 12; o.push({ k: 'puff', p: [tx + 10.4 + t * 1.5, 0.6 + t * 1.5, (k % 2 ? 1 : -1) * (1.2 + t * 1.4)], s: 0.3 + t * 0.6 }); } return o; },
  dof: (f, C) => ({ focus: Math.hypot(C.pos[0] - 2.6, C.pos[2] - 2.9), cinf: 6 }) });
SH.push({ id: 'coldest', a: 1089, b: 1135, mix: 'dis', light: 'cold',
  tx: (f) => arrive(f, 1122, 0, 10, 1.8),
  cam: [{ f: 1085, p: [5.4, 3.1, 7.0], l: [5.4, 3.05, 4.35], fov: 38 }, { f: 1104, p: [5.35, 3.05, 6.7], l: [5.4, 3.0, 4.35], fov: 36 }, { f: 1120, p: [2.6, 2.1, 8.0], l: [3.6, 1.7, 2.8], fov: 40, e: 'o' }, { f: 1135, p: [2.9, 2.0, 7.6], l: [3.6, 1.7, 2.8], fov: 38 }],
  world: (f, tx) => ({ weather: 'snow', dens: 0.4, train: { x: tx, frost: 0.35 }, lampsA: true, thermo: { k: 0.25 + 0.05 * Math.sin(f * 0.3) } }),
  actors: (f, T, tx) => [act(T, 'heroHat', life(f, 1, { expr: exAt(f, [[0, 'nervous'], [1122, 'smile']]), L: 'cross', R: 'cross', headTilt: q(2.5 * Math.sin(f * 1.9), 1) }), 3.5 + (f % 2 ? 0.008 : -0.008), 0.95, 2.9, sway(f, 1)),
    act(T, 'driver', life(f, 4, { expr: 'smile', R: f > 1124 ? 'thumb' : 'hang' }), tx + 9.0, FL, 0.25, { blob: false })],
  fx: (f, tx) => { const o = []; exhaust(o, f, tx); breath(o, f, [3.5, 2.05, 2.9], 2); breath(o, f, [3.6, 2.05, 2.9], 19); return o; },
  dof: (f, C) => (f < 1108 ? { focus: 2.5, cinf: 9 } : { focus: Math.hypot(C.pos[0] - 3.5, C.pos[2] - 2.9), cinf: 8 }) });
// 11. SEASONS (38.1 "Exams come" … 41.36 "again") — the train becomes her study room as the window changes season
SH.push({ id: 'exams', a: 1136, b: 1170, mix: 'dis', light: 'day',
  tx: (f) => runX(f, 1136, -1200),
  cam: [{ f: 1132, p: [0.5, 2.15, -0.2], l: [-2.6, 1.85, 0.85], fov: 44, rel: 1 }, { f: 1170, p: [-0.1, 2.05, 0.0], l: [-2.6, 1.85, 0.85], fov: 40 }],
  world: (f, tx) => ({ weather: 'snow', dens: 0.6, train: { x: tx, books: 3 + Math.floor(ramp(f, 1136, 1170) * 2) } }),
  actors: (f, T, tx) => [act(T, 'heroHat', life(f, 1, { pose: 'sit', expr: exAt(f, [[0, 'nervous'], [1155, 'stern']]), R: 'hold', propR: 'book2', L: 'chin', look: 0.6 }), tx - 2.9, SEAT, 0.95, { blob: false })],
  fx: (f, tx) => { const o = []; for (let i = 0; i < 5; i++) { const t = ((f - 1136) / 24 + i / 5) % 1; o.push({ k: 'paper', p: [tx - 3.2 + t * 1.0 + i * 0.1, 2.0 + Math.sin(t * Math.PI) * 0.8, 1.1 - t * 0.2], r: [t * 5 + i, t * 3, t * 2], s: 0.7 }); } o.push({ k: 'drop', p: [tx - 2.65, 2.42 - ((f % 16) * 0.012), 1.05], s: [0.035, 0.05, 0.035] }); return o; },
  dof: (f, C) => ({ focus: 2.9, cinf: 6 }) });
SH.push({ id: 'winter', a: 1171, b: 1199, mix: 'dis', light: 'cold',
  tx: (f) => runX(f, 1171, -1150),
  cam: [{ f: 1167, p: [-1.8, 2.5, 4.6], l: [-2.9, 2.1, 0.8], fov: 40, rel: 1 }, { f: 1199, p: [-3.4, 2.4, 4.2], l: [-2.9, 2.05, 0.8], fov: 38 }],
  world: (f, tx) => ({ weather: 'heavy', dens: 0.9, wind: 1.2, train: { x: tx, books: 5, frost: 0.3 } }),
  actors: (f, T, tx) => [act(T, 'heroHat', life(f, 1, { pose: 'sit', expr: 'nervous', L: 'cross', R: 'cross', headTilt: q(3 * Math.sin(f * 1.6), 1), look: 1 }), tx - 2.9, SEAT, 0.95, { blob: false })],
  fx: (f, tx) => { const o = []; exhaust(o, f, tx); return o; },
  dof: (f, C) => ({ focus: 3.8, cinf: 7 }) });
SH.push({ id: 'summer', a: 1200, b: 1225, mix: 'dis', light: 'summer',
  tx: (f) => runX(f, 1200, -1100),
  cam: [{ f: 1196, p: [-6.2, 2.25, -0.3], l: [-2.6, 1.95, 1.0], fov: 44, rel: 1 }, { f: 1225, p: [-5.4, 2.2, -0.1], l: [-2.6, 1.95, 1.0], fov: 42 }],
  world: (f, tx) => ({ season: 'summer', weather: 'none', train: { x: tx, books: 5 } }),
  actors: (f, T, tx) => [act(T, 'hero', life(f, 1, { pose: 'sit', expr: exAt(f, [[0, 'bored'], [1214, 'sleepy']]), R: { a: 'hold', b: 'holdUp', t: q(0.5 + 0.5 * Math.sin(f * 0.9)) }, propR: 'book2', look: 0.8 }), tx - 2.9, SEAT, 0.95, { blob: false })],
  fx: (f, tx) => { const o = []; for (let i = 0; i < 2; i++) o.push({ k: 'drop', p: [tx - 2.85 + i * 0.25, 2.45 - (((f + i * 7) % 18) * 0.014), 1.0], s: [0.035, 0.05, 0.035] }); return o; },
  dof: (f, C) => ({ focus: 3.5, cinf: 5 }) });
SH.push({ id: 'again', a: 1226, b: 1255, mix: 'dis', light: 'day',
  tx: (f) => runX(f, 1226, -1050),
  cam: [{ f: 1222, p: [-0.4, 2.3, -0.1], l: [-2.45, 2.0, 0.9], fov: 44, rel: 1 }, { f: 1255, p: [-0.2, 2.25, 0.05], l: [-2.45, 2.05, 0.9], fov: 42 }],
  world: (f, tx) => ({ weather: 'snow', dens: 0.6, train: { x: tx, books: 9 } }),
  actors: (f, T, tx) => [act(T, 'heroHat', life(f, 1, { pose: 'sit', expr: exAt(f, [[0, 'shock'], [1238, 'nervous']]), L: { a: 'hang', b: 'up', t: q(pulse(f, 1226, 1240)) }, R: { a: 'hang', b: 'up', t: q(pulse(f, 1226, 1240)) } }), tx - 2.9, SEAT, 0.95, { blob: false })],
  fx: (f, tx) => { const o = []; for (let i = 0; i < 5; i++) { const t = ((f - 1226) / 30 + i / 5) % 1; o.push({ k: 'paper', p: [tx - 2.4 + Math.sin(i * 2) * 0.6, 2.0 + t * 1.0, 1.15], r: [t * 6 + i, t * 4 + i, t * 2], s: 0.7 }); } return o; },
  dof: (f, C) => ({ focus: 2.2, cinf: 6 }) });
// 12. GRADUATION DAY (41.58 … 42.64)
const Sc = (p) => [p[0] + SX, p[1], p[2]];
SH.push({ id: 'grad', a: 1256, b: 1290, mix: 'dis', light: 'spring',
  tx: () => null,
  cam: [{ f: 1252, p: Sc([2.2, 1.7, -2.6]), l: Sc([0.2, 1.8, -8.6]), fov: 46 }, { f: 1290, p: Sc([2.6, 3.0, -2.6]), l: Sc([0, 4.6, -14]), fov: 48 }],
  world: (f) => ({ season: 'spring', weather: 'petals', train: null }),
  actors: (f, T) => { const o = []; const P = (x, z) => [x + SX, 0, z]; const cheer = (s) => ({ L: { a: 'hang', b: 'up', t: q(0.6 + 0.4 * Math.abs(Math.sin(f * 0.4 + s))) }, R: { a: 'hang', b: 'up', t: q(0.6 + 0.4 * Math.abs(Math.sin(f * 0.4 + s + 1))) } });
    o.push(act(T, 'hero', life(f, 1, { expr: 'beam', R: 'holdUp', propR: 'diploma', L: 'wave' }), ...P(0.2, -8.6), sway(f, 1)));
    o.push(act(T, 'teacher', life(f, 11, { expr: 'smile', L: 'wave', R: 'hip' }), ...P(-1.4, -9.3), sway(f, 11)));
    o.push(act(T, 'classA', life(f, 12, { expr: 'laugh', ...cheer(0) }), ...P(1.7, -9.2), sway(f, 12)));
    o.push(act(T, 'classB', life(f, 13, { expr: 'grin', ...cheer(2) }), ...P(-2.6, -8.2), sway(f, 13)));
    o.push(act(T, 'classC', life(f, 14, { expr: 'beam', ...cheer(4) }), ...P(2.9, -8.0), sway(f, 14)));
    return o; },
  fx: (f) => { const o = []; for (let i = 0; i < 4; i++) sparks(o, f, 1260 + i * 7, [SX + 0.45, 1.6, -8.5], 6, 10, 0.05); return o; },
  dof: (f, C) => ({ focus: Math.hypot(C.pos[0] - SX, C.pos[2] + 8.6), cinf: 7 }) });
// 13. LAST TIME (43.02 "You step off that platform for the last time" … 46.04 "hand")
SH.push({ id: 'last', a: 1291, b: 1390, mix: 'dis', light: 'evening',
  tx: () => 0,
  cam: [{ f: 1287, p: [9.0, 1.7, 6.6], l: [5.2, 1.7, 2.3], fov: 40 }, { f: 1336, p: [6.6, 1.75, 7.2], l: [4.6, 1.75, 2.5], fov: 38 },
    { f: 1348, p: [4.7, 1.95, 4.75], l: [4.15, 1.9, 2.95], fov: 34, e: 'o' }, { f: 1372, p: [4.75, 1.95, 4.6], l: [4.12, 1.92, 2.95], fov: 33 }, { f: 1390, p: [4.9, 2.15, 5.3], l: [4.0, 2.0, 2.9], fov: 34, e: 's' }],
  world: (f) => ({ weather: 'snow', dens: 0.35, train: { x: 0, door: 1 }, lampsA: true, crows: crowRow(f) }),
  actors: (f, T) => { const o = []; const t = ramp(f, 1291, 1325);
    o.push(act(T, 'hero', life(f, 1, { expr: exAt(f, [[0, 'smile'], [1320, 'think'], [1350, 'smugsmile'], [1372, 'beam']]), walk: t < 1 ? walkPh(f) : null, R: 'holdUp', propR: 'diploma', look: f > 1340 ? 0.3 : -0.4 }), lerp(6.0, 4.0, t), lerp(FL, 0.95, ramp(f, 1291, 1300)), lerp(1.5, 2.9, ramp(f, 1291, 1305)), sway(f, 1)));
    o.push(act(T, 'driver', life(f, 4, { expr: exAt(f, [[0, 'smile'], [1330, 'stern']]), R: f > 1312 ? 'up' : 'hang', headTilt: q(f > 1312 ? -6 : 0, 1) }), 9.0, FL, 0.25, { blob: false }));
    return o; },
  fx: (f) => { const o = []; exhaust(o, f, 0); for (let i = 0; i < 3; i++) sparks(o, f, 1350 + i * 10, [4.25, 1.9, 2.95], 6, 10, 0.03); return o; },
  dof: (f, C) => (f < 1340 ? { focus: Math.hypot(C.pos[0] - 4.5, C.pos[2] - 2.9), cinf: 8 } : { focus: Math.hypot(C.pos[0] - 4.2, C.pos[1] - 1.86, C.pos[2] - 2.95), cinf: 11 }) });
// 14. CLOSES (46.84 "A few weeks later" … 48.76 "forever")
SH.push({ id: 'closes', a: 1391, b: 1477, mix: 'dis', light: 'grey',
  tx: () => null,
  cam: [{ f: 1387, p: [-1.0, 2.2, 9.6], l: [-4.2, 1.8, 3.6], fov: 42 }, { f: 1430, p: [-2.0, 2.1, 8.8], l: [-4.4, 1.8, 3.6], fov: 40 },
    { f: 1442, p: [2.2, 1.75, 9.6], l: [-0.6, 2.0, 4.2], fov: 38, e: 'o' }, { f: 1477, p: [1.6, 1.7, 9.2], l: [-0.6, 1.6, 4.2], fov: 38 }],
  kicks: [{ f: 1464, a: 0.04 }],
  world: (f) => ({ weather: 'snow', dens: 0.4, train: null, lampsA: f < 1428, boardsA: f > 1424 ? 3 : f > 1414 ? 2 : f > 1404 ? 1 : 0, closedA: f > 1440, signFall: E.easeIn ? 0 : 0, crows: f > 1466 ? [{ p: [-0.6, 1.25 + Math.max(0, 1470 - f) * 0.1, 4.6], ry: 1.2, fly: f < 1472 }] : null, ...(f > 1450 ? { signFall: Math.pow(ramp(f, 1452, 1464), 2) } : {}) }),
  actors: (f, T) => { const o = []; const hit = Math.abs(Math.sin(f * 0.38));
    o.push(act(T, 'workerA', life(f, 6, { expr: exAt(f, [[0, 'bored'], [1464, 'shock']]), R: { a: 'hold', b: 'holdUp', t: q(f < 1430 ? hit : 0) }, propR: 'hammer' }), -3.2, 0.95, 4.9, { ...sway(f, 6), ground: 0.95 }));
    o.push(act(T, 'workerB', life(f, 7, { expr: exAt(f, [[0, 'neutral'], [1464, 'shock']]), L: f < 1430 ? 'holdUp' : 'mouth', R: f < 1430 ? 'holdUp' : 'hang' }), -1.9, 0.95, 3.6, sway(f, 7)));
    return o; },
  fx: (f) => { const o = []; for (let i = 0; i < 3; i++) sparks(o, f, 1404 + i * 10, [-4.0, 1.6 + i * 0.6, 4.75], 5, 8, 0.05);
    if (f >= 1464 && f < 1486) { const t = (f - 1464) / 22; for (let k = 0; k < 9; k++) o.push({ k: 'puff', p: [-2.0 + k * 0.35, 1.0 + t * 0.7 + (k % 2) * 0.1, 4.5 + Math.sin(k) * 0.4], s: 0.15 + t * 0.4 }); } return o; },
  dof: (f, C) => (f < 1432 ? { focus: Math.hypot(C.pos[0] + 3.4, C.pos[2] - 4.3), cinf: 7 } : { focus: Math.hypot(C.pos[0] + 0.6, C.pos[2] - 4.2), cinf: 8 }) });
// 15. PLAN (49.4 "You see, the company had planned to shut it down") — flashback: the CLOSED stamp hovers over the plan
SH.push({ id: 'plan', a: 1478, b: 1543, mix: 'dis', light: 'flashback',
  tx: () => null,
  cam: [{ f: 1474, p: HQc([1.6, 2.2, 3.6]), l: HQc([0.5, 1.2, 0.0]), fov: 42 }, { f: 1520, p: HQc([1.0, 1.85, 2.4]), l: HQc([0.5, 1.15, 0.2]), fov: 38 }, { f: 1543, p: HQc([0.8, 1.7, 1.9]), l: HQc([0.5, 1.05, 0.3]), fov: 36 }],
  kicks: [{ f: 1527, a: 0.03 }],
  world: (f) => ({ weather: 'none', roof: 1, train: null, arrow: 0.95, arrowDrop: 1, crack: true, stamped: f > 1527, calDay: 1, calMonth: 'APR' }),
  actors: (f, T) => { const up = f < 1520 ? ramp(f, 1490, 1505) : 1 - ramp(f, 1520, 1526);
    return [act(T, 'boss', life(f, 8, { expr: exAt(f, [[0, 'stern'], [1505, 'angry'], [1528, 'smirk']]), R: { a: 'hold', b: 'holdUp', t: q(up) }, propR: 'stamp', look: -0.3 }), HQX + 0.75, 0, -0.55, sway(f, 8)),
      act(T, 'counter', life(f, 9, { expr: exAt(f, [[0, 'think'], [1527, 'shock']]), R: 'hold', propR: 'calculator' }), HQX - 1.6, 0, -1.1, sway(f, 9))]; },
  fx: (f) => { const o = []; if (f >= 1527 && f < 1540) { const t = (f - 1527) / 13; for (let k = 0; k < 6; k++) o.push({ k: 'paper', p: [HQX + 0.5 + Math.cos(k) * t * 0.8, 1.0 + t * 0.4 + k * 0.03, 0.3 + Math.sin(k) * t * 0.6], r: [t * 4 + k, k, t] }); } return o; },
  dof: (f, C) => ({ focus: Math.hypot(C.pos[0] - (HQX + 0.5), C.pos[1] - 1.0, C.pos[2] - 0.2), cinf: 6 }) });
// 16. STUDENT (51.58 "But a student still needed it" … 53.16 "school") — the aide holds up her photo; the boss sticks a note: UNTIL SHE GRADUATES
SH.push({ id: 'student', a: 1544, b: 1607, mix: 'dis', light: 'office',
  tx: () => null,
  cam: [{ f: 1540, p: HQc([3.4, 1.95, 2.6]), l: HQc([1.2, 1.7, -0.9]), fov: 42 }, { f: 1580, p: HQc([2.8, 1.9, 2.3]), l: HQc([1.0, 1.6, -0.8]), fov: 40 }, { f: 1592, p: HQc([0.7, 1.55, 1.35]), l: HQc([0.45, 0.95, 0.35]), fov: 38, e: 'o' }, { f: 1607, p: HQc([0.75, 1.6, 1.45]), l: HQc([0.45, 0.95, 0.3]), fov: 36 }],
  world: (f) => ({ weather: 'none', roof: 1, train: null, arrow: 0.95, arrowDrop: 1, crack: true, stamped: true, note: f > 1594, calDay: 2, calMonth: 'APR' }),
  actors: (f, T) => [act(T, 'boss', life(f, 8, { expr: exAt(f, [[0, 'stern'], [1560, 'shock'], [1572, 'think'], [1586, 'smile']]), R: 'hang', L: f > 1586 ? 'hold' : 'chin', look: 0.6 }), HQX + 0.75, 0, -0.55, sway(f, 8)),
    act(T, 'aide', life(f, 10, { expr: exAt(f, [[0, 'nervous'], [1570, 'grin']]), R: 'holdUp', propR: 'photo', L: 'point', look: -0.7, walk: f < 1558 ? walkPh(f, 2) : null }), HQX + lerp(4.2, 2.3, ramp(f, 1544, 1558)), 0, -0.9, sway(f, 10)),
    act(T, 'counter', life(f, 9, { expr: exAt(f, [[0, 'neutral'], [1586, 'beam']]), L: 'hip' }), HQX - 1.6, 0, -1.2, sway(f, 9))],
  fx: (f) => { const o = []; for (let i = 0; i < 3; i++) sparks(o, f, 1562 + i * 8, [HQX + 2.55, 1.32, -0.85], 6, 10, 0.04); if (f > 1594) sparks(o, f, 1595, [HQX + 0.45, 0.95, 0.4], 7, 12, 0.04); return o; },
  dof: (f, C) => ({ focus: f < 1588 ? 3.2 : 1.25, cinf: 7 }) });
// 17. KEPT COMING (53.64 "so the train kept coming morning and evening" … 56.8 "anymore") — time-lapse: arrivals, dawn/dusk cycling, DAY counter to 1,095
const cyc = (f) => ((f - 1608) % 30 + 30) % 30;
SH.push({ id: 'kept', a: 1608, b: 1727, mix: 'dis',
  light: (f) => { if (f > 1684) return LIGHTS.evening; const k = Math.floor((f - 1608) / 30) % 2, t = cyc(f) / 30; return mixLight(k ? 'evening' : 'dawn', k ? 'dawn' : 'evening', E.s(t)); },
  tx: (f) => { if (f > 1684) return depart(f, 1694, 0, 3.2); const c = cyc(f); return c < 12 ? -(12 - c) * 4.2 : c < 18 ? 0 : (c - 18) * 4.2; },
  cam: [{ f: 1604, p: [15.5, 4.8, 16.5], l: [-0.5, 2.2, 2.0], fov: 46 }, { f: 1684, p: [7.0, 4.0, 18.5], l: [-1.0, 2.2, 2.0], fov: 46 }, { f: 1696, p: [4.8, 2.0, 8.6], l: [1.6, 1.9, 2.8], fov: 40, e: 'o' }, { f: 1727, p: [4.2, 1.95, 8.2], l: [1.6, 1.9, 2.8], fov: 38 }],
  world: (f, tx) => { const n = f > 1684 ? 1095 : Math.round(1 + 1094 * Math.pow(ramp(f, 1608, 1684), 1.6)); return { weather: 'snow', dens: 0.4, train: { x: tx, door: f < 1684 && cyc(f) >= 12 && cyc(f) < 18 ? 1 : 0 }, lampsA: true, dayCounter: [{ t: 'DAY ' + n.toLocaleString('en-US'), size: 96 }], season: 'winter' }; },
  actors: (f, T, tx) => { const o = []; const c = cyc(f);
    if (f <= 1684) { if (c < 15) o.push(act(T, 'heroHat', life(f, 1, { expr: 'smile', L: 'hang' }), 1.8, 0.95, 2.9, sway(f, 1))); }
    else o.push(act(T, 'hero', life(f, 1, { expr: exAt(f, [[0, 'smile'], [1700, 'beam'], [1712, 'smugsmile']]), R: 'holdUp', propR: 'diploma', L: { a: 'hang', b: 'wave', t: q(0.5 + 0.5 * Math.sin(f * 0.45)) }, look: 0.7 }), 1.8, 0.95, 2.9, sway(f, 1)));
    o.push(act(T, 'driver', life(f, 4, { expr: f > 1690 ? 'smile' : 'neutral', R: f > 1690 ? 'wave' : 'hang' }), tx + 9.0, FL, 0.25, { blob: false }));
    return o; },
  fx: (f, tx) => { const o = []; exhaust(o, f, tx); return o; },
  dof: (f, C) => (f < 1690 ? { focus: 16, cinf: 3 } : { focus: Math.hypot(C.pos[0] - 1.8, C.pos[2] - 2.9), cinf: 8 }) });
// 18. NO CEREMONY (57.56 "There was no speech" … 61.2 "stop")
SH.push({ id: 'nospeech', a: 1728, b: 1770, mix: 'dis', light: 'grey',
  tx: () => null,
  cam: [{ f: 1724, p: [4.6, 2.0, 7.0], l: [2.4, 2.0, 3.0], fov: 38 }, { f: 1770, p: [3.6, 2.1, 6.4], l: [2.4, 2.1, 3.0], fov: 34 }],
  world: (f) => ({ weather: 'snow', dens: 0.35, train: null, lampsA: false, mic: true, crows: [{ p: [lerp(6.0, 2.45, E.o(ramp(f, 1734, 1748))), lerp(4.5, 2.6, E.o(ramp(f, 1734, 1748))) + (f > 1756 && f < 1764 ? 0.04 : 0), 3.05], ry: f > 1748 ? Math.PI / 2 + 0.3 * Math.sin(f * 0.2) : Math.PI, fly: f < 1748 }] }),
  actors: (f, T) => [act(T, 'grandma', life(f, 5, { expr: exAt(f, [[0, 'neutral'], [1756, 'laugh']]), L: 'mouth' }), 5.4, 0.0, 6.4, sway(f, 5))],
  fx: (f) => { const o = []; if (f > 1756 && f < 1770) for (let i = 0; i < 3; i++) { const t = ((f - 1756) / 14 + i / 3) % 1; o.push({ k: 'ring', p: [2.7, 2.66, 3.05], r: [0, Math.PI / 2, 0], s: 0.06 + t * 0.25 }); } return o; },
  dof: (f, C) => ({ focus: Math.hypot(C.pos[0] - 2.4, C.pos[2] - 3.0), cinf: 9 }) });
SH.push({ id: 'noceremony', a: 1771, b: 1798, mix: 'dis', light: 'grey',
  tx: () => null,
  cam: [{ f: 1767, p: [4.9, 1.5, 7.6], l: [2.6, 2.2, 4.2], fov: 38 }, { f: 1798, p: [4.0, 1.6, 7.9], l: [2.6, 2.3, 4.2], fov: 36 }],
  world: (f) => ({ weather: 'snow', dens: 0.35, train: null, lampsA: false, mic: true, balloon: { sag: lerp(1, 0.55, ramp(f, 1771, 1798)) } }),
  actors: (f, T) => [act(T, 'grandpa', life(f, 3, { expr: exAt(f, [[0, 'bored'], [1786, 'think']]), L: { a: 'hang', b: 'wave', t: q(0.3 * Math.abs(Math.sin(f * 0.2))) } }), 0.6, 0.95, 3.4, sway(f, 3))],
  fx: (f) => { const o = []; o.push({ k: 'paper', p: [2.2 + Math.sin(f * 0.1) * 0.3, 1.0 + 0.05 * Math.sin(f * 0.3), 4.0], r: [0.1, f * 0.05, 0.2], s: [0.4, 1, 0.3] }); return o; },
  dof: (f, C) => ({ focus: Math.hypot(C.pos[0] - 2.6, C.pos[2] - 4.2), cinf: 9 }) });
SH.push({ id: 'neverforgot', a: 1799, b: 1846, mix: 'dis', light: 'dusk',
  tx: (f) => arrive(f, 1828, 0, 12, 2.2),
  cam: [{ f: 1795, p: [13.5, 2.8, 11.5], l: [1.0, 2.0, 1.0], fov: 42 }, { f: 1846, p: [10.0, 2.4, 11.6], l: [0.5, 2.0, 1.4], fov: 40 }],
  world: (f, tx) => ({ weather: 'snow', dens: 0.8, train: { x: tx, door: ramp(f, 1830, 1838) }, lampsA: true, mic: true, balloon: { sag: 0.55 } }),
  actors: (f, T, tx) => [act(T, 'driver', life(f, 4, { expr: exAt(f, [[0, 'neutral'], [1834, 'smile']]), headTilt: q(pulse(f, 1834, 1846) * 8, 1) }), tx + 9.0, FL, 0.25, { blob: false })],
  fx: (f, tx) => { const o = []; exhaust(o, f, tx); return o; },
  dof: (f, C) => ({ focus: 13, cinf: 5 }) });
// 19. MOST EXPENSIVE TRAIN (61.8 … 66.06) — across the gorge bridge at sunset, money streaming off it, push to the one passenger in the window
SH.push({ id: 'expensive', a: 1847, b: 1990, mix: 'dis', light: 'sunset',
  tx: (f) => runX(f, 1847, 326, 0.42),
  cam: [{ f: 1843, p: [16, -9, 22], l: [-2, 0.5, 0], fov: 50, rel: 1 }, { f: 1890, p: [9, 3.5, 17], l: [-2, 1.8, 0], fov: 46, e: 's' }, { f: 1918, p: [3, 4.2, 12], l: [-2.5, 2.0, 0.5], fov: 44 },
    { f: 1936, p: [-2.85, 2.45, 5.6], l: [-2.85, 2.2, 0.9], fov: 36, e: 'o' }, { f: 1990, p: [-2.85, 2.35, 3.1], l: [-2.85, 2.15, 0.9], fov: 34 }],
  world: (f, tx) => ({ weather: 'none', train: { x: tx } }),
  actors: (f, T, tx) => [act(T, 'heroHat', life(f, 1, { pose: 'sit', expr: exAt(f, [[0, 'smile'], [1940, 'beam'], [1966, 'smugsmile']]), L: f > 1950 ? { a: 'hang', b: 'wave', t: q(0.5 + 0.5 * Math.sin(f * 0.5)) } : 'hang', look: 0.4 }), tx - 2.9, SEAT, 0.95, { blob: false }),
    act(T, 'driver', life(f, 4, { expr: 'beam' }), tx + 9.0, FL, 0.25, { blob: false })],
  fx: (f, tx) => { const o = []; exhaust(o, f, tx); const k = f < 1890 ? 0.6 : 1;
    for (let i = 0; i < 46 * k; i++) { const t = ((f / 40 + i / 46) % 1); const big = i % 3 === 0; o.push({ k: big ? 'bill' : 'coin', p: [tx - 10.5 - t * 9 + Math.sin(i) * 0.8, 3.0 + Math.sin(i * 1.7) * 0.6 - t * t * 9, Math.cos(i * 2.3) * (0.6 + t * 3)], r: [t * 9 + i, t * 6, i], s: big ? [0.32, 1, 0.32] : [0.08, 0.08, 0.08] }); }
    o.push({ k: 'tag', p: [tx - 10.9, 2.0 + Math.sin(f * 0.15) * 0.1, 1.4], r: [0, -0.3 + Math.sin(f * 0.1) * 0.2, Math.sin(f * 0.12) * 0.15], s: 1 });
    if (f > 1940) for (let i = 0; i < 3; i++) { const t = ((f - 1940) / 30 + i / 3) % 1; o.push({ k: 'ring', p: [tx - 2.9, 2.3, 0.45], r: [0, 0, 0], s: 0.35 + t * 0.7 }); } return o; },
  dof: (f, C) => (f < 1925 ? { focus: Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]), cinf: 3 } : { focus: Math.hypot(C.pos[2] - 0.95, C.pos[1] - 2.1), cinf: 8 }) });
// 20. SMART OR WASTE? (66.36 … 69.36 "comments") — giant scale: you vs. a pile of money, tipping back and forth, everyone looks at us
const SCX = 22, SCZ = 14;
const scaleTilt = (f) => f < 2016 ? 0 : f < 2040 ? lerp(0, -0.22, E.back(ramp(f, 2016, 2030))) : f < 2066 ? lerp(-0.22, 0.24, E.back(ramp(f, 2040, 2054))) : lerp(0.24, 0.02, E.s(ramp(f, 2066, 2096))) + 0.03 * Math.sin(f * 0.3);
SH.push({ id: 'scale', a: 1991, b: 2101, mix: 'dis', light: 'evening',
  tx: () => null,
  cam: [{ f: 1987, p: [SCX - 5.3, 3.6, SCZ + 3.6], l: [SCX - 5.3, 3.0, SCZ], fov: 40 }, { f: 2010, p: [SCX + 1, 5.6, SCZ + 22], l: [SCX, 4.2, SCZ + 1], fov: 52, e: 'o' }, { f: 2060, p: [SCX + 2.5, 5.0, SCZ + 21], l: [SCX + 0.4, 4.0, SCZ + 1], fov: 50 },
    { f: 2074, p: [SCX + 3.8, 3.0, SCZ + 13.5], l: [SCX + 2.9, 2.6, SCZ + 2], fov: 48, e: 'o' }, { f: 2101, p: [SCX + 3.4, 2.9, SCZ + 12.6], l: [SCX + 2.9, 2.6, SCZ + 2], fov: 46 }],
  world: (f) => ({ weather: 'snow', dens: 0.4, train: null, lampsA: true, scale: { tilt: scaleTilt(f) } }),
  actors: (f, T) => { const o = []; const tl = scaleTilt(f); const px = SCX + 5.3 * Math.cos(tl), py = 7.4 + 5.3 * Math.sin(tl) - 4.6 + 0.15;
    o.push(act(T, 'hero', life(f, 1, { expr: exAt(f, [[0, 'smile'], [2030, 'beam'], [2044, 'shock'], [2070, 'smugsmile']]), R: 'holdUp', propR: 'diploma', L: f > 2070 ? 'wave' : 'hang' }), px, py, SCZ + 0.2, { blob: false }));
    const look = f > 2074 ? 0 : null; const G = (x, z) => [SCX + x, 0, SCZ + z];
    o.push(act(T, 'boss', life(f, 8, { expr: exAt(f, [[0, 'think'], [2018, 'angry'], [2044, 'grin'], [2076, 'bored']]), ...(f > 2076 ? shrug(f, 2076, 2101) : { L: f > 2040 ? 'point' : 'hip' }), look: look ?? -0.6 }), ...G(1.2, 4.4), { ...sway(f, 8), flip: true }));
    o.push(act(T, 'counter', life(f, 9, { expr: exAt(f, [[0, 'nervous'], [2044, 'beam']]), R: 'hold', propR: 'calculator', look: look ?? -0.5 }), ...G(-0.6, 4.8), sway(f, 9)));
    o.push(act(T, 'aide', life(f, 10, { expr: exAt(f, [[0, 'grin'], [2040, 'shock']]), L: f < 2040 ? 'thumb' : 'mouth', look: look ?? 0.6 }), ...G(2.5, 5.4), sway(f, 10)));
    o.push(act(T, 'driver', life(f, 4, { expr: exAt(f, [[0, 'smile'], [2020, 'beam']]), R: 'thumb', look: look ?? 0.6 }), ...G(3.7, 5.0), sway(f, 4)));
    o.push(act(T, 'grandpa', life(f, 3, { expr: exAt(f, [[0, 'smile'], [2044, 'laugh']]), L: { a: 'hang', b: 'up', t: q(0.5 + 0.5 * Math.abs(Math.sin(f * 0.3))) }, look: look ?? 0.5 }), ...G(-2.0, 4.4), sway(f, 3)));
    o.push(act(T, 'grandma', life(f, 5, { expr: exAt(f, [[0, 'beam'], [2050, 'laugh']]), L: 'hip', look: look ?? 0.5 }), ...G(5.6, 5.0), sway(f, 5)));
    o.push(act(T, 'teacher', life(f, 11, { expr: 'smile', L: 'wave', look: look ?? 0.4 }), ...G(1.9, 6.4), sway(f, 11)));
    return o; },
  fx: (f) => { const o = []; if (f >= 2054 && f < 2076) burstCoins(o, f, 2054, [SCX - 5.3, 3.4, SCZ, 0.1], 18, 7, 'coin', 2.5, 0.12);
    for (let i = 0; i < 4; i++) sparks(o, f, 2030 + i * 6, [SCX + 5.3, 5.0, SCZ + 0.5], 7, 10, 0.1); return o; },
  dof: (f, C) => (f < 2002 ? { focus: 3.8, cinf: 8 } : { focus: Math.hypot(C.pos[0] - SCX, C.pos[2] - SCZ - 4), cinf: 4 }) });

// ---------- plumbing ----------
export const SHOTS = SH;
const shotIndex = (f) => { for (let i = SH.length - 1; i >= 0; i--) if (f >= SH[i].a) return i; return 0; };
export const shotAt = (f) => SH[shotIndex(f)];
const HALF = 4; // moving dissolve = 8 frames, both shots keep moving
export const layersAt = (f) => { const i = shotIndex(f);
  if (i + 1 < SH.length && SH[i + 1].mix === 'dis' && f >= SH[i + 1].a - HALF) return [{ S: SH[i] }, { S: SH[i + 1], w: clamp((f - (SH[i + 1].a - HALF) + 1) / (2 * HALF + 1)) }];
  if (SH[i].mix === 'dis' && f < SH[i].a + HALF && i > 0) return [{ S: SH[i - 1] }, { S: SH[i], w: clamp((f - (SH[i].a - HALF) + 1) / (2 * HALF + 1)) }];
  return [{ S: SH[i] }]; };
const txOf = (f, Sh) => (Sh.tx ? Sh.tx(f) : null);
export const camAt = (f, Sh) => { const tx = txOf(f, Sh); const K = Sh.cam2 && f >= Sh.cam2[0].f ? Sh.cam2 : Sh.cam; const C = camKeys(K, f, tx, SH.indexOf(Sh));
  if (Sh.id === 'hook' && f >= 57) { /* cam2 is absolute */ } return kick(C, f, Sh.kicks); };
export const worldAt = (f, Sh) => { const tx = txOf(f, Sh); const w = Sh.world(f, tx); return { season: 'winter', ...w }; };
export const actorsAt = (f, T, Sh) => Sh.actors(f, T, txOf(f, Sh));
export const fxAt = (f, Sh, spots) => Sh.fx(f, txOf(f, Sh), spots);
export const dofAt = (f, Sh, C) => Sh.dof(f, C);
