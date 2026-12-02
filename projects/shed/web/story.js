// "The Shed" — word-by-word shot plan, timed to the supplied voiceover (74.74 s, 30 fps). Word times come from the supplied script.json.
// Every clause has a story action + a camera move; one continuous flight per set, sets joined by moving dissolves / push-throughs.
export const FPS = 30, TOTAL = 2244;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
const back = (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
const h1 = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const PZ = (x, y, z) => [x - 300, y, z], LR = (x, y, z) => [x + 200, y, z], JF = (x, y, z) => [x, y, z + 300];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// ---------------- cast (same as shed_cast.js CAST) ----------------
const O = {
  you: { outfit: 'hoodie', top: '#2e9c8c', print: '#f2c14e', hair: '#5a3726', hairStyle: 'hair', shoes: '#c0392b' },
  host: { outfit: 'waistcoat', top: '#8a2c3c', hairStyle: 'slick', hair: '#22181a', moustache: '#22181a' },
  dj: { outfit: 'tee', top: '#f08a24', pants: '#3b3f52', hat: 'beaniephones', hatCol: '#7b4bb5', glasses: 'aviator' },
  friendA: { outfit: 'dress', top: '#4f9a4a', hairStyle: 'bun', hair: '#2b211c', glasses: 'round' },
  friendB: { outfit: 'tee', top: '#d2453a', pants: '#2f3a55', hairStyle: 'curly', hair: '#1e1714' },
  critic: { outfit: 'suit', top: '#3b3550', tie: '#e5c158', hat: 'tophat', moustache: '#9a958c' },
  bouncer: { outfit: 'suit', top: '#1d1f26', tie: '#1d1f26', hairStyle: 'bald', hair: '#f2f0ea', glasses: 'aviator' },
  dinerA: { outfit: 'dress', top: '#d96aa0', hairStyle: 'pigtails', hair: '#8a4a22' },
  dinerB: { outfit: 'trench', top: '#7c8f4a', hat: 'flatcap', hatCol: '#5a4a3a', beard: '#6b4a32' },
  q1: { outfit: 'suit', top: '#4a6fa5', tie: '#f2c14e', hairStyle: 'bun', hair: '#c48a3a' },
  q2: { kid: true, outfit: 'puffer', top: '#e8b23a', hat: 'cap', hatCol: '#3d6fb5' },
  q3: { outfit: 'cardigan', top: '#6b7f9a', hairStyle: 'bald', hair: '#f2f0ea', beard: '#ece8e0' },
  q4: { outfit: 'suit', top: '#5d4a7a', tie: '#c0392b', hat: 'bowler' },
};
const SEED = { you: 1, host: 2, dj: 3, friendA: 4, friendB: 5, critic: 6, bouncer: 7, dinerA: 8, dinerB: 9, q1: 10, q2: 11, q3: 12, q4: 13, cat: 14 };

// ---------------- performance helpers (layer B/C: faces, eyes, blinks, body) ----------------
const blinkAt = (f, s) => { const per = 46 + (s * 17) % 37, ph = (f + s * 13) % per; return ph < 3; };
const dart = (f, s, amp = 0.5) => q(amp * Math.sin(Math.floor((f + s * 7) / (16 + s % 9)) * 2.3 + s), 1);
const talkAt = (f, on = true) => (on ? [0, 0.4, 1, 0.4, 0.8, 0][Math.floor(f / 2.5) % 6] : 0);
const exAt = (t, seq) => { let e = seq[0][1]; for (const [t0, x] of seq) if (t >= t0) e = x; return e; };
const sway = (f, s, a = 2.5) => q(a * Math.sin(f * 0.07 + s * 1.3), 1);
const armB = (a, b, t) => (t <= 0.02 ? a : t >= 0.98 ? b : { a, b, t: q(t, 2) });
/** a character card. o: outfit id. p: rick opts + {blind}. pos world [x,y,z]. ex: {s, flip, sq, roll, hop} */
const ch = (T, id, p, pos, ex = {}) => {
  const sit = p.pose === 'sit', o = O[id], seed = SEED[id] ?? 1;
  const opts = { expr: 'neutral', look: 0, ...p }; if (opts.blink === undefined) opts.blink = 0; if (opts.headTilt) opts.headTilt = q(opts.headTilt, 1);
  if (opts.look) opts.look = q(opts.look, 1); if (opts.walk != null) opts.walk = q(opts.walk, 2); if (opts.talk) opts.talk = q(opts.talk, 1);
  const key = id + JSON.stringify(opts);
  return { key, draw: (pen) => { const g = pen.g; g.translate(300, sit ? 760 : 975); g.scale(1.25, 1.25); T.rick(g, o, opts); if (opts.blind) T.blindfold(g, opts.pose, opts.headTilt || 0); },
    x: pos[0], y: pos[1] - (sit ? 0.484 : 0) + (ex.hop || 0), z: pos[2], s: ex.s ?? 1, flip: ex.flip, sq: ex.sq, roll: ex.roll, ground: ex.ground ?? (sit ? pos[1] - 0.48 : pos[1]), blob: ex.blob ?? !sit, order: ex.order };
};
const live = (f, id, extra = {}) => { const s = SEED[id] ?? 1; return { blink: blinkAt(f, s), look: dart(f, s), headTilt: sway(f, s), ...extra }; };
const catCard = (T, f, pos, ex = {}) => { const t = q((f * 0.02) % 1, 2), blink = blinkAt(f, 14); const e = ex.expr ?? 'dot'; return { key: 'cat' + t + blink + e + (ex.look ?? 0), draw: (pen) => { const g = pen.g; g.translate(300, 975); g.scale(0.9, 0.9); T.cat(g, { t, blink, expr: e, look: ex.look ?? 0 }); }, x: pos[0], y: pos[1] + (ex.hop || 0), z: pos[2], s: 1, ground: pos[1], blob: false, flip: ex.flip, roll: ex.roll }; };

// ---------------- camera: beats = fast eased move in, then a slow curved drift; handheld + roll ----------------
const mkCam = (B, kicks = []) => (f) => {
  const t = f / FPS; let i = 0; for (let k = 0; k < B.length; k++) if (t >= B[k].t) i = k;
  const pose = (k, tt) => { const b = B[k], nt = B[k + 1] ? B[k + 1].t : b.t + 2.2, u = clamp((tt - b.t - (b.mv ?? 0.45) * 0.5) / Math.max(0.3, nt - b.t), -0.2, 1.6), ue = u * 0.85 + 0.15 * Math.sin(u * Math.PI / 2);
    const d = b.d || [0, 0, 0], dl = b.dl || [0, 0, 0];
    return { pos: b.p.map((v, j) => v + d[j] * ue), look: b.l.map((v, j) => v + dl[j] * ue + (j === 1 ? 0.02 * Math.sin(ue * Math.PI) : 0)), fov: b.fov + (b.df || 0) * ue, roll: (b.roll || 0) + (b.dr ?? 1.6) * Math.sin(ue * Math.PI * 0.9 + k) }; };
  let c = pose(i, t); const b = B[i], mv = b.mv ?? 0.45;
  if (i > 0 && t < b.t + mv) { const a = pose(i - 1, b.t), x = (t - b.t) / mv, e = b.ease === 'smooth' ? smooth(x) : easeOut(x) * 0.6 + smooth(x) * 0.4;
    const pts = b.via ? [a.pos, ...b.via, c.pos] : null;
    const pos = pts ? spline(pts, e) : lerp3(a.pos, c.pos, e);
    c = { pos, look: lerp3(a.look, c.look, e), fov: lerp(a.fov, c.fov, e), roll: lerp(a.roll, c.roll, e) + (b.whip ?? 0) * Math.sin(x * Math.PI) }; }
  c.look = c.look.map((v, j) => v + 0.012 * Math.sin(t * (1.3 + j * 0.7) + j * 2) + 0.006 * Math.sin(t * 4.1 + j));
  c.roll += 0.35 * Math.sin(t * 0.9) + 0.15 * Math.sin(t * 2.3);
  for (const k of kicks) { const d = f - k.f; if (d >= 0 && d < 8) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 8); c.look = [c.look[0] + s * 0.4, c.look[1] + s * 0.6, c.look[2]]; c.roll += s * 12; } }
  c.foc = b.foc; c.ci = b.ci; return c;
};
const spline = (pts, u) => { const n = pts.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i; const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)]; return p1.map((_, k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t)); };
const mkDof = (def = 7) => (f, C) => ({ focus: dist(C.pos, C.foc || C.look), cinf: C.ci ?? def, near: 1 });

// ---------------- 3D FX generators (all real geometry) ----------------
const FXL = {
  sparkles: (out, c, t, n = 8, r = 0.5, s = 1, seed = 1) => { for (let i = 0; i < n; i++) { const a = h1(i + seed) * 6.28 + t * (0.6 + h1(i * 3 + seed)), rr = r * (0.5 + 0.5 * h1(i * 7 + seed)), tw = Math.max(0, Math.sin(t * 5 + i * 2.1)); if (tw < 0.05) continue; out.push({ type: 'sparkle', x: c[0] + Math.cos(a) * rr, y: c[1] + Math.sin(t * 2 + i) * r * 0.6, z: c[2] + Math.sin(a) * rr, s: s * tw * 0.9, ry: t * 3 + i, rx: t * 2 }); } },
  burst: (out, type, c, t, n, sp = 2.5, grav = 4, seed = 1, s = 1, cols = null, dur = 2.2) => { if (t < 0 || t > dur) return; for (let i = 0; i < n; i++) { const a = h1(i + seed) * 6.28, el = 0.3 + h1(i * 5 + seed) * 1.1, v = sp * (0.5 + h1(i * 9 + seed)); const vx = Math.cos(a) * Math.cos(el) * v, vy = Math.sin(el) * v + 1, vz = Math.sin(a) * Math.cos(el) * v; const y = c[1] + vy * t - 0.5 * grav * t * t; out.push({ type, x: c[0] + vx * t, y, z: c[2] + vz * t, s: s * Math.min(1, t * 8) * (t > dur - 0.4 ? (dur - t) / 0.4 : 1), rx: t * 7 + i, ry: t * 5 + i * 2, rz: t * 3, c: cols ? cols[i % cols.length] : undefined, v: i }); } },
  rain: (out, type, c, w, h, t, n, speed = 1.2, seed = 1, s = 1, cols = null) => { for (let i = 0; i < n; i++) { const ph = (h1(i + seed) + t * speed / h) % 1; out.push({ type, x: c[0] + (h1(i * 3 + seed) - 0.5) * w + 0.3 * Math.sin(t * 2 + i), y: c[1] + h * (1 - ph), z: c[2] + (h1(i * 7 + seed) - 0.5) * w * 0.6, s, rx: t * 4 + i, ry: t * 3 + i, rz: t * 2, c: cols ? cols[i % cols.length] : undefined, v: i }); } },
  rings: (out, c, t, n = 3, per = 0.5, s = 1, rot = [0, 0, 0], col) => { for (let i = 0; i < n; i++) { const k = ((t / per) + i / n) % 1; out.push({ type: 'ring', x: c[0], y: c[1], z: c[2], s: s * (0.3 + k * 1.6) * (1 - k * 0.5), rx: rot[0], ry: rot[1], rz: rot[2], c: col }); } },
  puffs: (out, c, t, n = 6, s = 1, seed = 2) => { if (t < 0 || t > 0.9) return; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + h1(i + seed); out.push({ type: 'puff', x: c[0] + Math.cos(a) * t * 0.9, y: c[1] + 0.08 + t * 0.3, z: c[2] + Math.sin(a) * t * 0.6, s: s * (0.6 + t) * (1 - t / 0.9) }); } },
  steam: (out, c, t, n = 6, s = 1) => { for (let i = 0; i < n; i++) { const k = (t * 0.6 + i / n) % 1; out.push({ type: 'steam', x: c[0] + 0.05 * Math.sin(k * 8 + i), y: c[1] + k * 0.5, z: c[2], s: s * (0.4 + k) * (1 - k) * 2 }); } },
  moths: (out, c, t, n = 4) => { for (let i = 0; i < n; i++) { const a = t * (2 + i * 0.4) + i * 1.7; out.push({ type: 'moth', x: c[0] + Math.cos(a) * (0.35 + 0.1 * i), y: c[1] + 0.2 * Math.sin(t * 3 + i), z: c[2] + Math.sin(a * 1.3) * (0.35 + 0.08 * i), ry: -a, ph: i, s: 1.4 }); } },
  birds: (out, c, t, n = 4, seed = 1, dir = 1) => { for (let i = 0; i < n; i++) { out.push({ type: 'bird', x: c[0] + dir * (t * 3.2 + i * 1.3), y: c[1] + i * 0.6 + 0.4 * Math.sin(t * 1.5 + i), z: c[2] + i * 1.1 * h1(i + seed), ry: dir > 0 ? 0 : Math.PI, ph: i * 1.3, s: 1.2 }); } },
};

// ---------------- lights ----------------
const LIGHTS = {
  golden: { az: 215, el: 24, sky: '#cfe0ff', ground: '#9a8a62', hemi: 1.25, sun: '#ffe2b8', sunI: 2.6, fog: '#ffd6b0', fogNear: 60, fogFar: 420, skyTop: '#4f86e0', skyHor: '#ffd2a0', sunDisc: '#fff0c8', sunSize: 0.004, sat: 1.1, vig: 0.18, shadowExt: 12 },
  night: { night: true, az: 120, el: 42, sky: '#8aa0ff', ground: '#3a3870', hemi: 1.55, sun: '#b8c8ff', sunI: 1.0, fog: '#3047b0', fogNear: 30, fogFar: 260, skyTop: '#142380', skyHor: '#4a6ae8', stars: 1, sat: 1.12, gain: '#f2f4ff', vig: 0.22, shadowExt: 12, cloudTint: '#6f84d8' },
  room: { az: 60, el: 55, sky: '#fff1dc', ground: '#b89a80', hemi: 1.45, sun: '#fff3e0', sunI: 1.3, fog: '#ffe8d0', fogNear: 30, fogFar: 200, skyTop: '#1a2a8a', skyHor: '#4a6ae8', sat: 1.08, vig: 0.2, shadowExt: 6, noClouds: true },
  day: { az: 140, el: 48, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.2, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 70, fogFar: 600, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, vig: 0.18, shadowExt: 22 },
  flat: { az: 230, el: 50, sky: '#fff6e8', ground: '#b09070', hemi: 1.5, sun: '#fff0d8', sunI: 1.5, fog: '#fff0e0', fogNear: 30, fogFar: 200, skyTop: '#5aa0f0', skyHor: '#c8e4ff', sat: 1.08, vig: 0.18, shadowExt: 6, noClouds: true },
};

// =====================================================================================================
// SEQUENCES
// =====================================================================================================
const SEQ = [];
const seq = (o) => { o.a = Math.round(o.a * FPS); o.b = Math.round(o.b * FPS); o.cam = mkCam(o.beats, (o.kicks || []).map((k) => ({ f: Math.round(k[0] * FPS), a: k[1] }))); o.dof = o.dof || mkDof(o.ci ?? 7); o.lightFor = () => LIGHTS[o.light]; SEQ.push(o); return o; };

// ---------- Q1 HOOK: the #1 restaurant in London is a garden shed, and you can't get a table (golden hour) ----------
const HT = [-1.4, 1.2]; // hero table
const diners = (T, f, t, out, mood = 'happy') => {
  const nod = (s) => (Math.sin(f * 0.25 + s) > 0.3 ? 2 : -1);
  out.push(ch(T, 'dinerA', { pose: 'sit', ...live(f, 'dinerA'), expr: exAt(t + 0.3 * h1(1), [[0, 'smile'], [1.2, 'laugh'], [2.8, 'grin'], [4.2, 'smugsmile']]), R: armB('hang', 'holdUp', 0.5 + 0.5 * Math.sin(f * 0.08)), propR: 'wineglass', talk: talkAt(f, Math.sin(f * 0.05) > 0.4) ? 0 : 0 }, [-5.2, 0.48, 2.4]));
  out.push(ch(T, 'dinerB', { pose: 'sit', ...live(f, 'dinerB'), expr: exAt(t, [[0, 'laugh'], [1.6, 'grin'], [3, 'beam']]), R: Math.sin(f * 0.06) > 0 ? 'thumb' : 'hold', headTilt: nod(1) }, [-4.0, 0.48, 2.4]));
  out.push(ch(T, 'q3', { pose: 'sit', ...live(f, 'q3'), expr: exAt(t, [[0, 'smile'], [2, 'smugsmile']]), R: 'hold', propR: 'fork' }, [-4.2, 0.48, -1.6]));
  out.push(ch(T, 'q2', { pose: 'sit', ...live(f, 'q2'), expr: exAt(t, [[0, 'grin'], [1.4, 'beam'], [3.3, 'laugh']]), L: armB('hang', 'up', 0.5 + 0.5 * Math.sin(f * 0.15)) }, [-3.0, 0.48, -1.6]));
  out.push(ch(T, 'critic', { pose: 'sit', ...live(f, 'critic'), expr: exAt(t, [[0, 'smugsmile'], [2.4, 'grin']]), R: 'holdUp', propR: 'wineglass' }, [1.0, 0.48, 0.2]));
  out.push(ch(T, 'q1', { pose: 'sit', ...live(f, 'q1'), expr: exAt(t, [[0, 'laugh'], [1.8, 'smile']]), talk: talkAt(f, Math.sin(f * 0.04) > 0) }, [2.2, 0.48, 0.2]));
};
seq({ id: 'hook', set: 'G', light: 'golden', a: 0, b: 5.12, ci: 6,
  beats: [
    { t: 0, p: [4.6, 3.62, -2.85], l: [4.2, 3.45, -4.34], fov: 38, d: [0.3, -0.05, 0.3], ci: 10 },
    { t: 0.18, mv: 1.5, p: [7.4, 2.5, 2.4], l: [4.0, 2.3, -4.8], fov: 46, d: [-0.5, 0.1, 0.4], ease: 'smooth' },
    { t: 1.86, mv: 0.5, p: [-2.6, 3.6, 7.2], l: [1.8, 1.2, -2.6], fov: 52, d: [1.4, 0.2, -0.6] },
    { t: 3.1, mv: 0.42, p: [2.7, 1.75, -0.6], l: [4.0, 2.1, -4.6], fov: 44, d: [0.5, 0.05, -0.4], dr: -1.5 },
    { t: 3.94, mv: 0.55, p: [-9.9, 2.6, -12.3], l: [-4.6, 1.2, -9.4], fov: 52, d: [0.6, 0, 0.05], via: [[-1, 3.6, -5.5], [-6.5, 3.0, -11.2]], whip: 4 },
  ], kicks: [[4.68, 0.06]],
  actors: (f, T) => { const t = f / FPS, out = []; diners(T, f, t, out);
    // host by the gate: flips the sign and slams the gate on "table"
    const hs = t < 4.0 ? 'smugsmile' : t < 4.66 ? 'smirk' : 'sly';
    out.push(ch(T, 'host', { ...live(f, 'host'), expr: hs, L: t > 4.2 && t < 4.75 ? 'point' : 'hip', R: t > 4.4 && t < 4.8 ? 'up' : 'thumb' }, [-3.6, 0, -8.35]));
    // the queue in the alley (peeking over the fence in the wide shot)
    const sl = t > 4.66; const k = smooth(ramp(t, 4.66, 4.9));
    out.push(ch(T, 'q4', { ...live(f, 'q4'), expr: sl ? 'angry' : 'nervous', L: sl ? 'up' : 'hip', R: 'hang', talk: talkAt(f, sl) }, [-5.0, 0, -10.3]));
    out.push(ch(T, 'friendB', { ...live(f, 'friendB'), expr: sl ? 'shock' : 'grin', L: 'hang', R: sl ? 'mouth' : 'holdUp', propR: sl ? null : 'phone' }, [-5.8, 0, -10.8]));
    out.push(ch(T, 'friendA', { ...live(f, 'friendA'), expr: sl ? 'nervous' : 'smile', R: 'hold', propR: 'coffee' }, [-6.6, 0, -10.35], { roll: sl ? q(-0.9 * k, 2) : 0, hop: sl ? -0.1 * k : 0 }));
    out.push(ch(T, 'bouncer', { ...live(f, 'bouncer'), expr: sl ? 'shock' : 'bored', L: 'cross', R: 'cross' }, [-7.4, 0, -10.8]));
    out.push(catCard(T, f, [-7.9, 1.9, -9.0], { expr: sl ? 'ring' : 'dot', hop: sl ? 0.15 * Math.max(0, Math.sin((t - 4.66) * 9)) * (t < 5 ? 1 : 0) : 0 }));
    return out; },
  world: (f) => { const t = f / FPS, fx = [];
    FXL.sparkles(fx, [4.2, 3.45, -4.2], t, 10, 0.55, 0.8, 3); if (t > 1.6) FXL.burst(fx, 'star', [4.2, 3.5, -4.1], t - 1.68, 10, 2.2, 3, 5, 0.35, null, 1.4);
    FXL.birds(fx, [-14, 9, -14], t, 4, 1, 1); FXL.puffs(fx, [-3.4, 0.1, -9.2], t - 4.68, 7, 1.2);
    return { gate: t < 4.4 ? 0.55 : 0.55 * (1 - back(ramp(t, 4.4, 4.68), 1.2)), fullyBooked: t > 4.5, dish: 'fancy', shedDoor: 0.25, fx }; } });

// ---------- Q2 SCROLL: imagine scrolling for the best place in the city ----------
const HERO_SOFA = LR(-0.4, 0.68, -1.85);
seq({ id: 'scroll', set: 'L', light: 'room', a: 5.12, b: 8.25, ci: 6,
  beats: [
    { t: 5.0, p: LR(-0.08, 1.36, -0.95), l: LR(-0.08, 1.26, -1.5), fov: 40, d: [0, 0.03, 0.1], ci: 12 },
    { t: 6.08, mv: 0.5, p: LR(0.9, 1.35, 0.9), l: LR(-0.4, 1.15, -1.8), fov: 44, d: [0.5, 0.05, -0.2] },
    { t: 7.0, mv: 0.45, p: LR(2.2, 1.5, 1.0), l: LR(0.0, 1.25, -2.2), fov: 52, d: [-0.3, 0, -0.3] },
    { t: 7.86, mv: 0.4, p: LR(-0.08, 1.27, -1.36), l: LR(-0.08, 1.27, -1.6), fov: 40, ci: 0, ease: 'smooth' },
  ],
  actors: (f, T) => { const t = f / FPS, out = [];
    out.push(ch(T, 'you', { pose: 'sit', ...live(f, 'you'), look: q(0.2 * Math.sin(f * 0.3), 1) + 0.1, expr: exAt(t, [[0, 'neutral'], [5.6, 'think'], [6.1, 'grin'], [7.0, 'shock'], [7.5, 'beam']]), R: 'holdUp', L: armB('hang', 'hold', ramp(t, 5.0, 5.3)), headTilt: q(4 * Math.sin(f * 0.11), 1) }, HERO_SOFA));
    out.push(catCard(T, f, LR(0.75, 0.82, -1.85), { expr: t > 7.0 ? 'ring' : 'dash', hop: t > 7.0 && t < 7.4 ? 0.12 * Math.sin((t - 7.0) * 8) : 0 }));
    return out; },
  world: (f) => { const t = f / FPS; return { phone: { pos: LR(-0.08, 1.27, -1.6), rot: [-0.08, 0.05 * Math.sin(t), 0.03 * Math.sin(t * 1.3)], s: 0.55, screen: 'list', scroll: smooth(ramp(t, 5.4, 7.9)) }, fx: [] }; } });

// ---------- Q3 PLAZA: 18,000 restaurants, the shed on top, five stars, art, no address, appointment only ----------
const PYRZ = -14, TOPY = 17.6;
seq({ id: 'rank', set: 'P', light: 'day', a: 8.25, b: 19.62, ci: 6,
  beats: [
    { t: 8.1, p: PZ(-15, 6.5, 22), l: PZ(-2, 6, -10), fov: 56, d: [3, -2.2, -3.5], dr: 2 },
    { t: 9.42, mv: 0.45, p: PZ(-12.6, 2.4, 13.6), l: PZ(-8.4, 3.1, 8.0), fov: 46, d: [1.2, 0.3, 0.2] },
    { t: 10.1, mv: 0.4, p: PZ(0.3, 3.0, 8.6), l: PZ(0, 8.5, -4), fov: 52, d: [0, 7.5, -1.5], dl: [0, 8, -4] },
    { t: 10.9, mv: 0.55, p: PZ(0.4, 21.6, 6.0), l: PZ(0, 19.6, PYRZ), fov: 46, d: [0.3, 0.2, -1.0] },
    { t: 11.56, mv: 0.45, p: PZ(1.6, 20.1, -6.4), l: PZ(0, 19.9, PYRZ), fov: 42, d: [-0.6, 0.1, -0.5] },
    { t: 12.86, mv: 0.45, p: PZ(0.2, 21.6, 1.6), l: PZ(0, 22.3, PYRZ + 0.5), fov: 52, d: [0.4, 0.4, 0.6], dr: -2 },
    { t: 13.98, mv: 0.5, p: PZ(-4.6, 1.8, 13.4), l: PZ(-1.8, 1.4, 7.2), fov: 44, d: [0.8, 0.1, -0.6], via: [[-2, 12, 8]] },
    { t: 16.06, mv: 0.45, p: PZ(-3.2, 1.9, 21.6), l: PZ(-6.4, 1.6, 14.6), fov: 48, d: [-1.6, 0, 0.2] },
    { t: 17.36, mv: 0.4, p: PZ(6.1, 1.95, 19.8), l: PZ(7.6, 1.8, 13.6), fov: 50, d: [0.3, 0.05, -0.4], whip: 3 },
    { t: 18.54, mv: 0.42, p: PZ(0.6, 1.7, 23.2), l: PZ(1.7, 1.3, 17.6), fov: 46, d: [0.4, 0, -0.5] },
  ], kicks: [[14.98, 0.05], [19.24, 0.03]],
  actors: (f, T) => { const t = f / FPS, out = [];
    if (t < 13.6) { // crowd at the base looking up
      [['q1', -3, 7], ['q2', -2.2, 7.6], ['q4', 2.4, 7.0], ['dinerB', 3.4, 7.8], ['q3', -5.4, 8.6]].forEach(([id, x, z], i) => out.push(ch(T, id, { ...live(f, id, { look: 0 }), expr: exAt(t + i * 0.1, [[0, 'think'], [10.2, 'shock'], [11.0, 'grin']]), L: t > 10.3 ? 'point' : 'hang', R: id === 'q1' ? 'holdUp' : 'hang', propR: id === 'q1' ? 'phone' : null }, PZ(x, 0, z), { hop: t > 10.2 && t < 10.6 ? 0.12 * Math.sin((t - 10.2) * 8) : 0 })));
    }
    if (t >= 10.6 && t < 13.9) out.push(ch(T, 'host', { ...live(f, 'host', { look: -0.4 }), expr: exAt(t, [[10.6, 'smugsmile'], [12.0, 'wink'], [13.2, 'beam']]), R: Math.sin(f * 0.25) > 0 ? 'wave' : 'up', L: 'hip' }, PZ(1.45, TOPY + 1.0, PYRZ + 1.35)));
    if (t >= 13.4 && t < 16.2) { // reviewers hold up their reviews; the critic faints on "life-changing"
      const faint = smooth(ramp(t, 14.92, 15.4));
      out.push(ch(T, 'critic', { ...live(f, 'critic'), expr: t < 14.9 ? 'beam' : 'shock', R: armB('hang', 'holdUp', ramp(t, 13.9, 14.2)), propR: 'review', L: t > 14.9 ? 'up' : 'hang' }, PZ(-1.9, 0, 6.6), { roll: q(-1.35 * faint, 2), hop: -0.55 * faint }));
      out.push(ch(T, 'friendA', { ...live(f, 'friendA'), expr: t < 14.9 ? 'smugsmile' : 'laugh', R: armB('hang', 'holdUp', ramp(t, 14.0, 14.3)), propR: 'review', talk: talkAt(f, t > 14.4 && t < 15.6) }, PZ(-0.6, 0, 5.8)));
      out.push(ch(T, 'friendB', { ...live(f, 'friendB'), expr: t < 14.9 ? 'beam' : 'laugh', R: armB('hang', 'holdUp', ramp(t, 14.1, 14.4)), propR: 'review', L: armB('hang', 'up', ramp(t, 14.9, 15.1)) }, PZ(-3.2, 0, 5.6)));
      out.push(ch(T, 'dinerA', { ...live(f, 'dinerA'), expr: t < 14.9 ? 'smile' : 'shock', L: 'mouth' }, PZ(0.6, 0, 6.6)));
    }
    if (t >= 15.8 && t < 17.6) { // art admirers
      out.push(ch(T, 'q4', { ...live(f, 'q4', { look: -0.5 }), expr: exAt(t, [[15.8, 'think'], [16.9, 'smugsmile']]), L: 'chin' }, PZ(-6.2, 0, 16.6)));
      out.push(ch(T, 'dinerA', { ...live(f, 'dinerA', { look: -0.6 }), expr: exAt(t, [[15.8, 'shock'], [16.7, 'beam']]), L: 'mouth', R: 'hang' }, PZ(-3.6, 0, 18.4)));
      out.push(ch(T, 'critic', { ...live(f, 'critic', { look: -0.5 }), expr: 'smugsmile', R: 'holdUp', propR: 'magnifier' }, PZ(-9.4, 0, 15.6)));
    }
    if (t >= 17.1 && t < 18.7) { // you, confused at the map
      out.push(ch(T, 'you', { ...live(f, 'you', { look: 0.5 }), expr: exAt(t, [[17.1, 'think'], [17.9, 'nervous']]), L: armB('hang', 'point', ramp(t, 17.4, 17.6)), R: 'chin', headTilt: q(6 * Math.sin(f * 0.2), 1) }, PZ(8.5, 0, 14.9)));
      out.push(ch(T, 'q2', { ...live(f, 'q2', { look: 0.6 }), expr: 'shock', L: 'up' }, PZ(6.3, 0, 15.2)));
    }
    if (t >= 18.3) { // the bouncer behind the velvet rope
      const step = smooth(ramp(t, 18.6, 18.95));
      out.push(ch(T, 'bouncer', { ...live(f, 'bouncer'), expr: t < 19.0 ? 'stern' : 'angry', L: 'cross', R: t > 19.0 ? 'wave' : 'cross', headTilt: t > 19.1 ? q(8 * Math.sin(f * 0.6), 1) : 0 }, PZ(2.2, 0, 16.7)));
      out.push(ch(T, 'you', { ...live(f, 'you', { look: 0.4 }), expr: t < 19.0 ? 'grin' : 'nervous', walk: (f * 0.06) % 1, R: 'point' }, PZ(lerp(0.0, 1.0, step), 0, lerp(19.6, 18.5, step)), { hop: t > 19.05 ? -0.04 : 0 }));
      out.push(ch(T, 'friendB', { ...live(f, 'friendB', { look: 0.3 }), expr: 'nervous', R: 'holdUp', propR: 'phone' }, PZ(-2.2, 0, 19.2)));
    }
    return out; },
  world: (f) => { const t = f / FPS, fx = [];
    const k5 = t < 13.15 ? 0 : clamp((t - 13.15) / 0.13, 0, 5);
    FXL.sparkles(fx, PZ(0, TOPY + 2.2, PYRZ + 1.2), t, 12, 1.8, 2.2, 7);
    if (t > 10.5 && t < 12.9) FXL.burst(fx, 'confetti', PZ(0, TOPY + 3.5, PYRZ + 1.5), t - 10.7, 30, 4, 4, 9, 1.6, ['#e86a5a', '#f2c14e', '#5aa8e8', '#7ac05a', '#e88ac0'], 2.3);
    if (t > 13.2 && t < 15.2) for (let i = 0; i < 5; i++) FXL.burst(fx, 'sparkle', PZ((i - 2) * 1.6, TOPY + 5.4, PYRZ + 1.0), t - 13.2 - i * 0.13, 6, 2.0, 2, 20 + i, 1.4, null, 0.9);
    if (t > 13.9 && t < 16.3) for (let i = 0; i < 6; i++) { const tt = t - 14.0 - i * 0.12; if (tt < 0) continue; const a = i * 1.05 + tt * 0.7; fx.push({ type: 'review', v: i, x: -300 + -1.6 + Math.cos(a) * (1.4 + tt * 0.4), y: 1.4 + tt * 1.1 + 0.3 * Math.sin(tt * 3 + i), z: 6.6 + Math.sin(a) * 1.0, ry: -0.4 + 0.3 * Math.sin(tt * 2 + i), rz: 0.2 * Math.sin(tt * 3 + i), s: Math.min(1.5, tt * 5) }); }
    FXL.birds(fx, PZ(-30, 14, -6), t - 8, 5, 3, 1);
    if (t > 16) FXL.sparkles(fx, PZ(-5.5, 1.9, 15.6), t, 10, 3.2, 1.2, 11);
    if (t > 19.0) FXL.puffs(fx, PZ(0.3, 0, 18.6), t - 19.05, 6, 1.0);
    return { stars5: k5, fx }; } });

// ---------- Q4 CALLING: booked for weeks, call again, still full, the more you want it, finally booked ----------
const CAL = LR(3.72, 1.35, 0.3);
seq({ id: 'call', set: 'L', light: 'room', a: 19.62, b: 27.36, ci: 6,
  beats: [
    { t: 19.5, p: LR(1.2, 1.3, 0.7), l: LR(-0.4, 1.25, -1.8), fov: 42, d: [-0.4, 0, -0.3] },
    { t: 20.48, mv: 0.4, p: LR(2.55, 1.45, 0.45), l: LR(3.72, 1.35, 0.25), fov: 44, d: [0.25, 0.05, -0.2], whip: -3, ci: 10 },
    { t: 21.66, mv: 0.45, p: LR(-2.2, 1.55, 2.2), l: LR(-0.6, 1.1, -0.9), fov: 52, d: [1.6, 0, -0.2] },
    { t: 22.48, mv: 0.4, p: LR(0.5, 1.45, 2.4), l: LR(2.9, 1.3, 0.2), fov: 52, d: [0.3, 0, -0.3] },
    { t: 23.54, mv: 0.45, p: LR(0.3, 1.45, 2.0), l: LR(2.7, 1.4, -0.4), fov: 50, d: [0.3, 0, -0.3] },
    { t: 24.78, mv: 0.45, p: LR(1.4, 1.35, 1.1), l: LR(2.95, 2.05, -0.9), fov: 50, d: [0.2, 0.15, -0.1], dr: -2 },
    { t: 25.86, mv: 0.4, p: LR(0.02, 1.36, -0.85), l: LR(0.02, 1.3, -1.45), fov: 42, d: [0, 0, 0.12], ci: 12 },
    { t: 26.62, mv: 0.35, p: LR(0.6, 1.6, 1.6), l: LR(-0.4, 1.4, -1.8), fov: 52, d: [0.6, 0.2, 0.3], dr: 3 },
  ], kicks: [[23.06, 0.03], [26.76, 0.05]],
  actors: (f, T) => { const t = f / FPS, out = [];
    let pos = HERO_SOFA, opts = { pose: 'sit' }, ex = {};
    if (t < 21.5) opts = { pose: 'sit', expr: exAt(t, [[19.5, 'grin'], [20.6, 'shock'], [21.0, 'nervous']]), R: 'mouth', propR: 'phone', L: t > 20.6 ? 'chin' : 'hang', talk: talkAt(f, t > 20.0 && t < 20.5) };
    else if (t < 23.5) { const k = smooth(ramp(t, 21.6, 23.2)); pos = LR(lerp(-1.6, 2.4, k), 0, lerp(-0.9, 0.3, k)); opts = { expr: exAt(t, [[21.5, 'think'], [22.5, 'shock'], [23.0, 'nervous']]), R: 'mouth', propR: 'phone', L: t > 22.9 ? 'up' : 'hip', walk: t < 23.0 ? (f * 0.055) % 1 : null, talk: talkAt(f, t > 21.7 && t < 22.4) }; ex = { sq: t > 23.0 && t < 23.25 ? 0.06 : 0 }; }
    else if (t < 25.86) { pos = LR(2.4, 0, 0.3); opts = { expr: exAt(t, [[23.5, 'bored'], [24.0, 'think'], [24.8, 'nervous'], [25.2, 'grin']]), L: armB('hang', 'point', ramp(t, 24.0, 24.2)), R: 'holdUp', propR: 'phone', look: 0.8 }; }
    else { pos = HERO_SOFA; const j = t > 26.6 ? Math.max(0, Math.sin((t - 26.6) * 7)) * 0.45 * Math.exp(-(t - 26.6) * 1.2) : 0; opts = { pose: 'sit', expr: exAt(t, [[25.8, 'shock'], [26.5, 'beam'], [27.0, 'laugh']]), R: 'holdUp', L: t > 26.6 ? 'up' : 'hang' }; ex = { hop: j }; }
    out.push(ch(T, 'you', { ...live(f, 'you'), ...opts }, pos, ex));
    out.push(catCard(T, f, LR(0.75, 0.82, -1.85), { expr: t > 26.7 ? 'ring' : t > 23 ? 'dot' : 'dash', hop: t > 26.7 && t < 27.2 ? 0.3 * Math.sin((t - 26.7) * 6) : 0, roll: t > 26.7 && t < 27.2 ? q((t - 26.7) * 12, 1) : 0 }));
    return out; },
  world: (f) => { const t = f / FPS, fx = [];
    if (t < 21.5 && t > 19.9) FXL.rings(fx, LR(-0.05, 1.55, -1.75), t, 3, 0.45, 0.7, [0, 0, 0], '#7df0ff');
    if (t > 21.7 && t < 23.3) FXL.rings(fx, LR(-1.6 + smooth(ramp(t, 21.6, 23.2)) * 4.0 + 0.3, 1.55, -0.9 + smooth(ramp(t, 21.6, 23.2)) * 1.2), t, 3, 0.45, 0.7, [0, 0, 0], '#ff9af0');
    if (t > 25.25) FXL.burst(fx, 'sparkle', LR(2.95, 2.4, -0.9), t - 25.3, 12, 2.4, 3, 31, 1.2, null, 1.2);
    if (t > 25.25) FXL.puffs(fx, LR(2.95, 2.1, -0.9), t - 25.3, 6, 0.8);
    if (t > 26.7) FXL.burst(fx, 'confetti', LR(-0.4, 1.6, -1.3), t - 26.72, 46, 3.2, 3.5, 41, 1.3, ['#e86a5a', '#f2c14e', '#5aa8e8', '#7ac05a', '#e88ac0', '#b07ae0'], 2.5);
    const ph = t >= 25.7 && t < 26.7 ? { pos: LR(0.02, 1.3, -1.45), rot: [-0.08, 0.06 * Math.sin(t * 2), 0], s: 0.55, screen: t < 26.15 ? 'call' : 'booked' } : null;
    return { calFlip: t < 22.4 ? 3 * smooth(ramp(t, 20.6, 21.4)) : 3 + 3 * smooth(ramp(t, 22.5, 23.2)), meterOn: back(ramp(t, 23.5, 23.8)), meter: t < 25.3 ? lerp(0.12, 0.98, smooth(ramp(t, 23.7, 25.3))) : 1.0 + 0.02 * Math.sin(t * 20), phone: ph, fx }; } });

// ---------- Q5 NIGHT: dark street, blindfold, alley, back garden, heater, DJ, the food, the microwave ----------
const HSEAT = [-1.95, 0.48, 1.2];
seq({ id: 'night', set: 'G', light: 'night', a: 27.36, b: 51.0, ci: 6,
  beats: [
    { t: 27.2, p: [-29.2, 2.1, -24.8], l: [-25.4, 1.3, -16.5], fov: 46, d: [0.8, -0.2, 3.6] },
    { t: 29.3, mv: 0.45, p: [-28.0, 1.7, -12.0], l: [-25.4, 1.5, -14.6], fov: 40, d: [0.3, 0.05, -0.4], ci: 9 },
    { t: 30.98, mv: 0.5, p: [-18.0, 1.8, -10.0], l: [-22.2, 1.4, -11.2], fov: 46, d: [2.8, 0, -0.2], via: [[-24.5, 2.4, -10.6]] },
    { t: 32.15, mv: 0.6, p: [-2.4, 1.5, 3.9], l: [-1.95, 1.28, 1.2], fov: 44, via: [[-12, 4.5, -8.4], [-5, 3.4, -2]], whip: 5, ci: 9 },
    { t: 33.66, mv: 0.5, p: [1.4, 2.9, 7.4], l: [-1.9, 1.0, 0.4], fov: 54, d: [0.6, 0.3, 0.2], dr: 2.5 },
    { t: 35.34, mv: 0.45, p: [-0.5, 1.55, 4.4], l: [-2.3, 1.95, 0.5], fov: 52, d: [-0.4, 0.1, -0.2] },
    { t: 36.62, mv: 0.45, p: [2.1, 1.75, 5.9], l: [4.8, 1.45, 2.8], fov: 44, d: [0.4, 0, -0.4] },
    { t: 37.74, mv: 0.4, p: [4.05, 0.85, 4.45], l: [4.43, 0.62, 3.52], fov: 42, d: [-0.7, 0.55, 0.9], ci: 10 },
    { t: 39.36, mv: 0.45, p: [-3.8, 1.7, 4.6], l: [-0.6, 1.2, 0.4], fov: 46, d: [0.6, 0, -0.4] },
    { t: 40.34, mv: 0.42, p: [-0.95, 1.05, 1.9], l: [-1.35, 0.8, 1.32], fov: 40, d: [-0.4, 0.05, 0.25], ci: 12 },
    { t: 41.56, mv: 0.42, p: [-1.4, 1.42, 3.95], l: [-1.75, 1.15, 1.2], fov: 44, d: [0.25, 0, -0.3] },
    { t: 42.64, mv: 0.4, p: [-1.95, 1.48, 3.6], l: [-1.95, 1.4, 1.2], fov: 42, d: [0.1, 0.05, -0.2], dr: 3 },
    { t: 43.52, mv: 0.45, p: [-7.0, 1.9, 6.2], l: [-2.2, 1.3, -2.0], fov: 54, d: [1.0, 0.2, -0.2] },
    { t: 45.44, mv: 0.4, p: [-1.55, 1.5, 3.75], l: [-1.9, 1.32, 1.2], fov: 42, d: [-0.1, 0, -0.25] },
    { t: 46.62, mv: 0.45, p: [6.4, 1.65, 4.6], l: [5.0, 1.4, -4.6], fov: 44, d: [-0.5, 0, -1.6] },
    { t: 47.98, mv: 0.45, p: [5.6, 1.6, -1.4], l: [5.3, 1.45, -5.0], fov: 42, d: [-0.15, -0.05, -1.5] },
    { t: 49.6, mv: 0.32, p: [5.25, 1.45, -4.05], l: [5.1, 1.3, -6.5], fov: 42, ci: 8 },
    { t: 50.16, mv: 0.35, p: [5.62, 1.55, -4.75], l: [4.85, 1.42, -6.5], fov: 46, d: [-0.06, -0.02, -0.25], ci: 6 },
  ], kicks: [[28.1, 0.02], [33.4, 0.03], [49.62, 0.06]],
  actors: (f, T) => { const t = f / FPS, out = [];
    if (t < 32.4) { // street + alley
      let yp, hp, yo = {}, ho = {};
      if (t < 29.3) { const k = clamp((t - 27.2) / 1.9); yp = [-25.6, 0.12, lerp(-23, -15.2, k)]; yo = { expr: exAt(t, [[27, 'smile'], [28.1, 'shock'], [28.6, 'nervous']]), walk: k < 1 ? (f * 0.06) % 1 : null, look: 0.5, R: 'hang' };
        const hk = smooth(ramp(t, 27.9, 28.4)); hp = [lerp(-24.6, -25.2, hk), 0.12, -14.1]; ho = { expr: exAt(t, [[27, 'sly'], [28.1, 'smirk']]), L: 'hip', R: t > 28.1 ? 'wave' : 'hang', look: -0.5 }; }
      else if (t < 30.98) { yp = [-25.6, 0.12, -15.0]; const tie = ramp(t, 29.4, 29.9); yo = { expr: t < 29.6 ? 'nervous' : 'shock', blind: t > 29.62, L: t > 29.6 ? 'up' : 'hang', R: t > 29.6 ? 'up' : 'hang', talk: talkAt(f, t > 30.2 && t < 30.7) };
        hp = [-25.15, 0.12, -14.45]; ho = { expr: 'smirk', L: armB('hip', 'up', tie), R: armB('hang', 'up', tie), propR: t < 29.65 ? 'cloth' : null }; }
      else { const k = clamp((t - 30.98) / 1.3); const x = lerp(-24.8, -19.6, k); yp = [x - 0.9, 0.02, -11.1]; hp = [x, 0.02, -10.9]; yo = { expr: 'nervous', blind: true, walk: (f * 0.065) % 1, L: 'point', R: 'hang' }; ho = { expr: 'sly', walk: (f * 0.065 + 0.5) % 1, R: 'point', L: 'hang', look: -0.6 }; }
      out.push(ch(T, 'you', { ...live(f, 'you'), ...yo }, yp, { flip: false }));
      out.push(ch(T, 'host', { ...live(f, 'host'), ...ho }, hp));
      out.push(catCard(T, f, [-14.0, 2.5, -12.75], { expr: t > 31.6 ? 'ring' : 'dot', look: -0.8 }));
      out.push(ch(T, 'q3', { ...live(f, 'q3', { look: 0.8 }), expr: 'think', R: 'hold', propR: 'coffee' }, [-34.0, 0.12, -6.0])); // neighbour on a doorstep, witness
      return out; }
    // ---- garden at night ----
    const off = smooth(ramp(t, 33.3, 33.6));
    const heroEx = exAt(t, [[32.2, 'nervous'], [33.38, 'shock'], [34.2, 'beam'], [35.4, 'smile'], [36.7, 'grin'], [39.4, 'shock'], [40.3, 'beam'], [41.6, 'neutral'], [42.0, 'think'], [42.7, 'sly'], [43.5, 'think'], [44.2, 'nervous'], [45.44, 'grin'], [46.1, 'smile']]);
    const eat = t > 41.5 && t < 42.6; const fork = eat ? 'fork' : null;
    out.push(ch(T, 'you', { pose: 'sit', ...live(f, 'you'), expr: heroEx, blind: t < 33.38, look: t > 36.6 && t < 37.8 ? 0.8 : dart(f, 1), R: eat ? armB('hold', 'mouth', 0.5 + 0.5 * Math.sin((t - 41.5) * 6)) : t > 45.44 ? 'chin' : 'hang', propR: fork, L: t > 33.6 && t < 34.4 ? 'up' : t > 45.6 ? 'cross' : 'hang', talk: talkAt(f, t > 45.6 && t < 46.2) }, HSEAT, { hop: t > 33.6 && t < 33.9 ? 0.06 : 0 }));
    // host: removes the blindfold, then fetches the food, then sneaks to the shed microwave
    if (t < 36.6) out.push(ch(T, 'host', { ...live(f, 'host'), expr: t < 33.4 ? 'smirk' : 'smugsmile', R: t < 33.6 ? armB('up', 'wave', off) : 'hang', propR: t > 33.38 && t < 34.6 ? 'cloth' : null, L: 'hip' }, [-2.6, 0, 0.75]));
    else if (t < 41.5) { const k = smooth(ramp(t, 39.36, 40.3)); out.push(ch(T, 'host', { ...live(f, 'host'), expr: t < 40.3 ? 'smugsmile' : 'wink', R: t < 40.4 ? 'hold' : 'thumb', L: 'hip', walk: k > 0 && k < 1 ? (f * 0.07) % 1 : null }, t < 39.36 ? [2.0, 0, -1.4] : [lerp(1.2, -0.95, k), 0, lerp(-1.0, 0.75, k)])); }
    else if (t < 46.5) out.push(ch(T, 'host', { ...live(f, 'host'), expr: exAt(t, [[41.5, 'smugsmile'], [43.6, 'beam'], [45.5, 'sly']]), L: 'hip', R: t > 43.6 && t < 45 ? 'thumb' : 'hang' }, [-0.2, 0, 0.0]));
    else { const k = smooth(ramp(t, 46.6, 47.9)); out.push(ch(T, 'host', { ...live(f, 'host', { look: 0.7 }), expr: t < 49.6 ? 'sly' : 'smugsmile', walk: k < 1 ? (f * 0.07) % 1 : null, R: t > 49.0 ? 'hold' : 'hang', L: t > 49.6 ? 'thumb' : 'hip' }, k < 1 ? [lerp(0.4, 3.45, k), 0, lerp(-1.0, -4.2, k)] : [lerp(3.45, 4.62, smooth(ramp(t, 47.9, 48.7))), 0.2, lerp(-4.2, -6.35, smooth(ramp(t, 47.9, 48.7)))])); }
    // other diners (reactors)
    const rave = t > 43.6 && t < 45.4;
    out.push(ch(T, 'dinerA', { pose: 'sit', ...live(f, 'dinerA'), expr: rave ? 'beam' : exAt(t, [[32, 'smile'], [37, 'laugh'], [40, 'smugsmile'], [45.5, 'smile']]), R: rave ? 'thumb' : 'holdUp', propR: rave ? null : 'wineglass', talk: talkAt(f, rave) }, [-5.2, 0.48, 2.4]));
    out.push(ch(T, 'dinerB', { pose: 'sit', ...live(f, 'dinerB'), expr: rave ? 'laugh' : exAt(t, [[32, 'grin'], [38, 'beam']]), R: rave ? 'thumb' : 'hold', propR: rave ? null : 'fork', L: rave ? 'up' : 'hang', talk: talkAt(f, rave) }, [-4.0, 0.48, 2.4]));
    out.push(ch(T, 'critic', { pose: 'sit', ...live(f, 'critic'), expr: rave ? 'beam' : 'smugsmile', R: 'holdUp', propR: 'wineglass', L: rave ? 'thumb' : 'hang' }, [1.0, 0.48, 0.2]));
    out.push(ch(T, 'q1', { pose: 'sit', ...live(f, 'q1'), expr: rave ? 'grin' : exAt(t, [[32, 'smile'], [38, 'laugh']]), R: rave ? 'thumb' : 'hold', propR: rave ? null : 'fork', talk: talkAt(f, rave || (t > 36 && t < 37)) }, [2.2, 0.48, 0.2]));
    out.push(ch(T, 'q3', { pose: 'sit', ...live(f, 'q3'), expr: rave ? 'beam' : 'smile', R: rave ? 'thumb' : 'hold', propR: rave ? null : 'fork' }, [-4.2, 0.48, -1.6]));
    out.push(ch(T, 'q4', { pose: 'sit', ...live(f, 'q4'), expr: rave ? 'laugh' : 'smugsmile', L: rave ? 'up' : 'hang' }, [-3.0, 0.48, -1.6]));
    // DJ
    const scratch = q(0.5 + 0.5 * Math.sin(f * 0.6), 2);
    out.push(ch(T, 'dj', { ...live(f, 'dj'), expr: exAt(t, [[32, 'beam'], [37.8, 'laugh'], [39, 'beam'], [46.7, 'sly'], [47.6, 'beam']]), L: armB('hold', 'up', t > 36.6 && t < 39 ? (Math.sin(f * 0.3) > 0 ? 1 : 0) : 0), R: armB('hold', 'hang', scratch * 0.4), headTilt: q(7 * Math.sin(f * 0.42), 1) }, [4.89, 0, 2.67], { hop: 0.03 * Math.max(0, Math.sin(f * 0.42)) }));
    out.push(catCard(T, f, [-8.2, 1.92, 3.5], { expr: t > 49.6 && t < 50.2 ? 'ring' : 'dot', look: 0.6, hop: t > 49.62 && t < 50.0 ? 0.25 * Math.sin((t - 49.62) * 8) : 0 }));
    return out; },
  world: (f) => { const t = f / FPS, fx = [];
    if (t < 32.4) { FXL.steam(fx, [-23.2, 0.05, -11.4], t, 5, 1.2); FXL.moths(fx, [-25.0, 3.9, -10], t, 3); FXL.moths(fx, [-20.1, 3.1, -12.3], t + 3, 3); }
    else { FXL.moths(fx, [-2.7, 2.45, 0.3], t, 5); FXL.sparkles(fx, [-1.35, 0.9, 1.32], t, t > 40.3 && t < 41.6 ? 8 : 0, 0.25, 0.5, 4);
      if (t > 36.6 && t < 46.6) { FXL.rings(fx, [3.6, 1.3, 3.5], t, 3, 0.55, 0.8, [0, -0.5, 0], '#7df0ff'); FXL.rings(fx, [6.2, 1.3, 2.1], t + 0.2, 3, 0.55, 0.8, [0, -0.5, 0], '#ff9af0'); }
      if (t > 42.9 && t < 43.9) fx.push({ type: 'q', x: -1.95, y: 1.92 + 0.08 * Math.sin(t * 8), z: 1.25, s: 0.55 * back(ramp(t, 42.9, 43.15)), ry: 0.3 * Math.sin(t * 4), rz: 0.2 * Math.sin(t * 5) });
      if (t > 49.6) { FXL.steam(fx, [5.2, 1.45, -6.3], t, 6, 0.5); FXL.burst(fx, 'sparkle', [5.1, 1.4, -6.3], t - 49.62, 10, 1.6, 2, 51, 0.6, null, 1.0); }
      if (t > 33.38 && t < 34.4) FXL.burst(fx, 'sparkle', [-1.95, 1.55, 1.25], t - 33.4, 12, 1.6, 1.5, 61, 0.7, null, 1.0); }
    const carry = t > 39.36 && t < 40.3 ? (() => { const k = smooth(ramp(t, 39.36, 40.3)); return [lerp(1.2, -0.95, k) - 0.35, 1.22, lerp(-1.0, 0.75, k) + 0.2]; })() : null;
    return { dish: t < 40.3 ? null : 'fancy', carry, gate: t < 33 ? 0.8 : 0.1, shedDoor: t > 47.6 && t < 48.6 ? 1.1 : 0.15, microOpen: back(ramp(t, 49.6, 49.85)) * (t > 49.6 ? 1 : 0), microOn: t > 49.6 ? 0.4 : 1, microText: t < 49.6 ? (t > 46.5 ? '0:0' + Math.max(1, Math.floor(49.6 - t + 1)) : '1:30') : 'DING!', fx }; } });

// ---------- Q6 FLASHBACK: the journalist, fake reviews for £10, burner phone, website, sponge dishes, friends' reviews ----------
seq({ id: 'journo', set: 'J', light: 'flat', a: 51.0, b: 61.96, ci: 6,
  beats: [
    { t: 50.9, p: JF(0.3, 1.7, 2.2), l: JF(-2.1, 1.1, -1.4), fov: 50, d: [-0.8, -0.1, -0.6] },
    { t: 52.88, mv: 0.42, p: JF(-1.25, 1.18, -0.95), l: JF(-1.82, 1.0, -1.85), fov: 40, d: [0.1, 0, 0.15], ci: 10 },
    { t: 54.2, mv: 0.4, p: JF(-0.3, 1.25, -0.6), l: JF(-0.65, 0.95, -1.55), fov: 42, d: [0.15, 0.05, 0.1], ci: 10 },
    { t: 55.66, mv: 0.42, p: JF(-0.55, 1.3, -0.45), l: JF(-1.15, 0.86, -1.45), fov: 42, d: [-0.2, 0.05, 0.2], ci: 10 },
    { t: 56.84, mv: 0.4, p: JF(-0.35, 1.45, 0.2), l: JF(-1.9, 1.05, -1.6), fov: 46, d: [-0.3, 0, -0.2] },
    { t: 57.8, mv: 0.45, p: JF(2.9, 1.7, 1.9), l: JF(1.2, 1.0, -0.7), fov: 52, d: [-0.4, 0, 0.1], whip: -3 },
    { t: 58.88, mv: 0.42, p: JF(1.4, 1.08, -0.32), l: JF(1.7, 0.92, -0.9), fov: 40, d: [0.05, 0.12, 0.0], ci: 12 },
    { t: 60.64, mv: 0.5, p: JF(0.9, 1.5, 1.8), l: JF(1.4, 1.05, -2.2), fov: 50, d: [0.5, 0.1, 0.3] },
  ], kicks: [[55.92, 0.05]],
  actors: (f, T) => { const t = f / FPS, out = [];
    const typing = q(0.5 + 0.5 * Math.sin(f * 1.2), 1);
    if (t < 57.7) out.push(ch(T, 'host', { ...live(f, 'host', { look: 0.7 }), expr: exAt(t, [[50.9, 'grin'], [52.0, 'smugsmile'], [53.3, 'laugh'], [54.3, 'beam'], [55.7, 'sly'], [56.8, 'smirk']]), L: t < 55.6 ? armB('hold', 'holdUp', typing * 0.3) : 'hip', R: t > 55.6 && t < 56.1 ? 'holdUp' : t < 55.6 ? armB('hold', 'hang', typing * 0.3) : 'point', propR: t > 55.6 && t < 55.95 ? 'flipphone' : null }, JF(-2.55, 0, -1.25)));
    else out.push(ch(T, 'host', { ...live(f, 'host', { look: 0.8 }), expr: exAt(t, [[57.7, 'think'], [58.3, 'beam'], [59.7, 'sly'], [60.4, 'laugh']]), L: t > 59.6 && t < 60.5 ? 'up' : 'hold', R: t > 59.6 && t < 60.5 ? 'holdUp' : 'hold', propR: t > 59.6 && t < 60.5 ? 'foamcan' : null }, (t > 60.6 ? JF(-0.4, 0, -2.0) : JF(0.45, 0, 0.55))));
    const fA = t > 60.6, rv = (id, x, s) => out.push(ch(T, id, { pose: 'sit', ...live(f, id), expr: fA ? exAt(t + s, [[60.6, 'laugh'], [61.2, 'smugsmile'], [61.6, 'beam']]) : 'smile', R: 'hold', propR: 'laptop', L: armB('hold', 'hang', fA ? q(0.5 + 0.5 * Math.sin(f * 1.4 + s * 5), 1) * 0.4 : 0), talk: talkAt(f, fA && Math.sin(f * 0.1 + s) > 0) }, JF(x, 0.62, -2.3)));
    rv('friendA', 0.85, 0); rv('friendB', 1.95, 0.3);
    return out; },
  world: (f) => { const t = f / FPS, fx = [];
    if (t < 52.8) for (let i = 0; i < 5; i++) { const k = ((t - 50.9) * 0.6 + i / 5) % 1; fx.push({ type: 'review', v: i + 1, x: -1.8 + Math.sin(i * 2 + k * 3) * 0.8, y: 1.0 + k * 1.6, z: 300 - 1.6 + Math.cos(i * 3) * 0.4, rz: k * 3 + i, ry: k * 2, s: 0.5 * (1 - k * 0.3) }); }
    if (t > 54.25 && t < 55.4) for (let i = 0; i < 5; i++) { const tt = t - 54.3 - i * 0.16; if (tt < 0) continue; const y = 1.9 - 3.2 * tt * tt; if (y < 0.95) continue; fx.push({ type: 'note', x: -0.65 + 0.06 * Math.sin(i * 3 + tt * 6), y, z: 298.45 + 0.05 * Math.cos(i), rx: 0.6 * Math.sin(tt * 7 + i), ry: tt * 4 + i, rz: 0.4 * Math.sin(tt * 5), s: 0.55 }); }
    FXL.sparkles(fx, [-0.65, 1.2, 298.45], t, t > 54.2 && t < 55.6 ? 6 : 0, 0.25, 0.4, 5);
    if (t > 55.9) FXL.puffs(fx, [-1.15, 0.82, 298.55], t - 55.92, 6, 0.4);
    if (t > 58.28 && t < 58.6) fx.push({ type: 'bulbFlash', x: 1.15, y: 1.56, z: 300.3, s: 0.3 + (t - 58.28) * 1.5 });
    if (t > 60.7) for (const x of [0.85, 1.95]) FXL.burst(fx, 'star', [x + 0.25, 0.95, 297.85], ((t - 60.7) % 0.9), 3, 1.6, 1.5, Math.floor((t - 60.7) / 0.9) * 7 + x * 10, 0.22, null, 0.9);
    return { jScreen: t > 56.84 && t < 57.9 ? 'site' : 'review', jarFill: t < 54.2 ? 3 : Math.min(10, 3 + Math.floor((t - 54.45) / 0.16)), burner: smooth(ramp(t, 55.6, 55.92)), burnerFlame: t > 56.1 ? 1 : 0, camFlash: t > 58.28 && t < 58.5 ? 1 - (t - 58.28) / 0.22 : 0, foam: smooth(ramp(t, 59.8, 60.45)), canLift: smooth(ramp(t, 59.55, 59.8)) * (1 - smooth(ramp(t, 60.5, 60.9))), fx }; } });

// ---------- Q7 THE REVEAL: a £1 ready meal; you ask to book again ----------
seq({ id: 'tray', set: 'G', light: 'night', a: 61.96, b: 66.76, ci: 7,
  beats: [
    { t: 61.9, p: [-1.12, 1.05, 1.78], l: [-1.35, 0.8, 1.32], fov: 40, d: [0.05, 0.05, 0.1], ci: 12 },
    { t: 63.2, mv: 0.45, p: [-1.3, 1.5, 3.85], l: [-1.75, 1.15, 1.2], fov: 44, d: [0.15, 0.05, 0.25] },
    { t: 64.5, mv: 0.5, p: [-6.4, 1.8, -3.9], l: [-3.75, 1.3, -8.4], fov: 54, d: [0.6, 0, -0.4], via: [[-4.2, 2.6, -2]] },
  ], kicks: [[62.76, 0.04]],
  actors: (f, T) => { const t = f / FPS, out = [];
    if (t < 64.5) out.push(ch(T, 'you', { pose: 'sit', ...live(f, 'you'), expr: exAt(t, [[61.9, 'neutral'], [62.76, 'shock'], [63.6, 'nervous']]), R: 'hold', propR: 'fork', L: t > 63.3 ? 'mouth' : 'hang', look: t > 63.2 ? 0.7 : 0 }, HSEAT, { sq: t > 62.76 && t < 62.95 ? 0.05 : 0 }));
    else { const k = smooth(ramp(t, 64.5, 65.3)); out.push(ch(T, 'you', { ...live(f, 'you'), expr: exAt(t, [[64.5, 'grin'], [65.4, 'beam']]), walk: k < 1 ? (f * 0.06) % 1 : null, R: t > 65.4 ? 'point' : 'hang', L: t > 65.4 ? 'hip' : 'hang', talk: talkAt(f, t > 65.4 && t < 66.6) }, [lerp(-2.4, -2.95, k), 0, lerp(-6.4, -8.1, k)]));
      out.push(ch(T, 'host', { ...live(f, 'host'), expr: exAt(t, [[64.5, 'smugsmile'], [65.6, 'smirk'], [66.3, 'wink']]), L: 'hip', R: t > 66.2 ? 'thumb' : 'hang' }, [-4.55, 0, -8.2])); }
    out.push(ch(T, 'dinerA', { pose: 'sit', ...live(f, 'dinerA'), expr: 'beam', R: 'thumb' }, [-5.2, 0.48, 2.4]));
    out.push(ch(T, 'dinerB', { pose: 'sit', ...live(f, 'dinerB'), expr: 'laugh', R: 'hold', propR: 'fork' }, [-4.0, 0.48, 2.4]));
    out.push(ch(T, 'q3', { pose: 'sit', ...live(f, 'q3'), expr: 'smile', R: 'hold', propR: 'fork' }, [-4.2, 0.48, -1.6]));
    out.push(ch(T, 'q4', { pose: 'sit', ...live(f, 'q4'), expr: 'smugsmile' }, [-3.0, 0.48, -1.6]));
    out.push(catCard(T, f, [-7.9, 1.92, -6.5], { expr: 'dot', look: 0.4 }));
    return out; },
  world: (f) => { const t = f / FPS, fx = []; FXL.moths(fx, [-2.7, 2.45, 0.3], t, 5);
    if (t > 62.76 && t < 63.6) FXL.burst(fx, 'sparkle', [-1.25, 0.95, 1.4], t - 62.78, 8, 1.2, 2, 71, 0.5, null, 0.8);
    return { dish: 'tray', gate: t > 64.5 ? 0.1 : 0.1, nextTable: t > 65.6, fx }; } });

// ---------- Q8 FINALE: fooled by everyone else; giant five stars; the queue still climbs to the shed ----------
seq({ id: 'finale', set: 'P', light: 'day', a: 66.76, b: 74.8, ci: 6,
  beats: [
    { t: 66.6, p: PZ(1.5, 1.45, 12.4), l: PZ(0.9, 1.05, 8.6), fov: 46, d: [-0.6, 0.1, 0.3] },
    { t: 68.5, mv: 0.45, p: PZ(-4.2, 2.1, 12.2), l: PZ(0, 1.3, 7.4), fov: 52, d: [6.4, 0.6, 0.4], dr: 3 },
    { t: 70.8, mv: 0.9, p: PZ(-3, 7.5, 31), l: PZ(0, 11.5, -12), fov: 56, d: [2.2, 2.6, -3], ease: 'smooth' },
    { t: 73.12, mv: 0.6, p: PZ(3.6, 11.5, 9.5), l: PZ(0, 14.5, -9), fov: 48, d: [-1.4, 1.0, -1.8] },
  ], kicks: [[70.9, 0.03]],
  actors: (f, T) => { const t = f / FPS, out = [];
    if (t < 70.9) { const up = t > 68.5; const ids = [['dinerA', -2.2, 7.6], ['dinerB', 2.4, 7.4], ['critic', -1.4, 6.0], ['q1', 1.4, 6.0], ['q2', -2.6, 8.9], ['q3', 3.0, 8.6], ['friendA', -3.3, 6.6], ['friendB', 3.4, 6.4], ['bouncer', 0.2, 5.0], ['dj', -0.6, 4.4]];
      out.push(ch(T, 'you', { ...live(f, 'you'), expr: exAt(t, [[66.6, 'think'], [67.4, 'neutral'], [68.5, 'shock'], [69.4, 'nervous'], [70.2, 'grin']]), L: t < 68.4 ? 'point' : 'chin', R: t < 68.4 ? 'hip' : 'hang', look: t < 68.4 ? 0.7 : dart(f, 1, 0.8) }, PZ(0, 0, 8.0)));
      ids.forEach(([id, x, z], i) => { if (!up) return; const pop = back(ramp(t, 68.5 + i * 0.06, 68.75 + i * 0.06)); out.push(ch(T, id, { ...live(f, id, { look: x > 0 ? -0.6 : 0.6 }), expr: up ? ['beam', 'grin', 'laugh'][i % 3] : 'smugsmile', R: up ? 'thumb' : 'hang', L: up && i % 2 ? 'up' : 'hang', talk: talkAt(f + i * 3, up && t > 69.8) }, PZ(x, 0, z), { hop: up ? 0.05 * Math.max(0, Math.sin(f * 0.35 + i)) : 0, s: up ? Math.max(0.01, pop) : 1 })); }); }
    else { // the queue still climbing the stairs to the shed + a cheering crowd at the base
      const stairs = [4, 9, 14, 19, 24, 29, 34]; const ids = ['q1', 'q2', 'q4', 'dinerA', 'dinerB', 'critic', 'q3'];
      stairs.forEach((st, i) => { const id = ids[i]; const s = st + ((t - 70.8) * 1.6) % 1; out.push(ch(T, id, { ...live(f, id), expr: ['grin', 'beam', 'smile', 'laugh'][i % 4], walk: (f * 0.05 + i * 0.3) % 1, R: i % 2 ? 'holdUp' : 'hang', propR: i % 2 ? 'phone' : null }, PZ(((i % 2) - 0.5) * 0.6, s * 0.44 + 0.44, PYRZ + 15.2 - s * 0.35))); });
      [['you', -1.6, 6.4], ['friendA', 1.6, 6.2], ['friendB', -3.0, 7.4], ['bouncer', 3.2, 7.2], ['dj', 0.2, 7.8]].forEach(([id, x, z], i) => out.push(ch(T, id, { ...live(f, id), expr: id === 'you' ? exAt(t, [[70.8, 'nervous'], [72.4, 'think'], [73.4, 'grin']]) : ['laugh', 'beam'][i % 2], L: id === 'you' ? 'chin' : 'up', R: id === 'you' ? 'hang' : 'thumb', talk: talkAt(f + i * 4, id !== 'you' && t > 71) }, PZ(x, 0, z), { hop: id === 'you' ? 0 : 0.06 * Math.max(0, Math.sin(f * 0.4 + i)) })));
      out.push(ch(T, 'host', { ...live(f, 'host'), expr: 'smugsmile', R: Math.sin(f * 0.25) > 0 ? 'wave' : 'up', L: 'hip' }, PZ(1.45, TOPY + 1.0, PYRZ + 1.35)));
    }
    return out; },
  world: (f) => { const t = f / FPS, fx = [];
    if (t > 68.5) FXL.rain(fx, 'star', PZ(0, 0.6, 8), 7, 4.5, t, 14, 2.2, 81, 0.28);
    if (t > 68.6 && t < 70.9) FXL.rain(fx, 'review', PZ(0, 0.8, 8), 6, 4.0, t, 6, 1.4, 91, 0.9);
    if (t > 70.8) { for (let k = 0; k < 3; k++) FXL.burst(fx, k % 2 ? 'confetti' : 'star', PZ((k - 1) * 6, TOPY + 2, PYRZ + 1), (t - 70.9 - k * 0.7) % 2.1, 22, 5, 4, 100 + k * 13 + Math.floor((t - 70.9 - k * 0.7) / 2.1) * 3, k % 2 ? 2.0 : 0.6, ['#e86a5a', '#f2c14e', '#5aa8e8', '#7ac05a', '#e88ac0'], 2.1);
      FXL.sparkles(fx, PZ(0, TOPY + 5.5, PYRZ + 1.2), t, 14, 4.5, 2.4, 9); FXL.birds(fx, PZ(-24, 18, -2), t - 70.8, 5, 4, 1); }
    return { stars5: 5, fx }; } });

// =====================================================================================================
const XF = 8; // moving-dissolve length in frames (both shots keep moving)
export const layersAt = (f) => {
  let i = SEQ.findIndex((s) => f >= s.a && f < s.b); if (i < 0) i = SEQ.length - 1;
  const S = SEQ[i], nx = SEQ[i + 1], pv = SEQ[i - 1];
  if (nx && f >= nx.a - XF / 2) return [{ shot: S, w: 1 }, { shot: nx, w: (f - (nx.a - XF / 2)) / XF }];
  if (pv && f < S.a + XF / 2) return [{ shot: pv, w: 1 }, { shot: S, w: (f - (S.a - XF / 2)) / XF }];
  return [{ shot: S, w: 1 }];
};
export const SEQS = SEQ;
