// "Paris Syndrome" — word-by-word action timeline (voice: raw/voiceover.mp3, word times from raw/script.json, 30 fps).
// Every clause = a story action + a camera move. Coordinates are LOCAL to each set (story adds the set origin).
export const FPS = 30, TOTAL = 2004; // last word ends 66.50 s; cut 0.3 s later
const F = (s) => Math.round(s * 30);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const sm = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const EASE = { lin: (t) => clamp(t), io: sm, out: (t) => 1 - Math.pow(1 - clamp(t), 3), in: (t) => Math.pow(clamp(t), 2.2), back: (t) => { t = clamp(t) - 1; return t * t * (2.2 * t + 1.2) + 1; } };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ORIG = { street: [0, 0, 0], bedroom: [-400, 0, 0], metro: [400, 0, 0], ward: [800, 0, 0], office: [1100, 0, 0], hospext: [1400, 0, 0], airport: [2000, 0, 0] };
const SW = 0.15, SIT = 0.5175; // sidewalk height; sit-card offset (seat -> card origin)

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 120, el: 50, sky: '#cfe0ff', ground: '#b9a888', hemi: 1.25, sun: '#fff4e0', sunI: 2.3, fog: '#d6e6f7', fogNear: 120, fogFar: 1100, skyTop: '#4a8fe0', skyHor: '#cfe3f7', sat: 1.1, shadowExt: 24 },
  dream: { az: 200, el: 24, sky: '#ffd6e8', ground: '#c99a7a', hemi: 1.3, sun: '#ffcf8a', sunI: 2.5, fog: '#ffd9c0', fogNear: 90, fogFar: 900, skyTop: '#8a9bff', skyHor: '#ffcfa8', sunDisc: '#fff0c8', sunSize: 0.004, sat: 1.16, shadowExt: 26 },
  night: { night: true, az: 60, el: 40, sky: '#6f86e0', ground: '#3a3a6a', hemi: 1.05, sun: '#a8b8ff', sunI: 0.9, fog: '#3a4fa0', fogNear: 120, fogFar: 1300, skyTop: '#1a2a78', skyHor: '#5a6fd0', sat: 1.15, shadowExt: 26, vig: 0.26 },
  grey: { az: 100, el: 55, sky: '#d5dde8', ground: '#a8a090', hemi: 1.3, sun: '#f4f1ea', sunI: 1.8, fog: '#cdd6e2', fogNear: 80, fogFar: 800, skyTop: '#7f9cc4', skyHor: '#d8e0ea', sat: 1.05, shadowExt: 24 },
  rain: { az: 90, el: 65, sky: '#b9c8dc', ground: '#6f7a8c', hemi: 1.35, sun: '#dfe8f4', sunI: 1.25, fog: '#9fb0c6', fogNear: 30, fogFar: 420, skyTop: '#6f86a8', skyHor: '#b4c3d6', sat: 1.08, shadowExt: 22, vig: 0.24 },
  halluc: { az: 160, el: 35, sky: '#e2b8ff', ground: '#8a6aa0', hemi: 1.3, sun: '#ffc6ea', sunI: 2.0, fog: '#e6c2ff', fogNear: 60, fogFar: 700, skyTop: '#8a5ad8', skyHor: '#ffb8d8', sat: 1.2, shadowExt: 24, vig: 0.3 },
  room: { az: 40, el: 68, sky: '#fff4e6', ground: '#c9a888', hemi: 1.35, sun: '#fff1dc', sunI: 1.6, fog: '#f0e6d6', fogNear: 30, fogFar: 200, skyTop: '#9cc6f0', skyHor: '#f2e6d8', sat: 1.1, shadowExt: 9 },
  roomNight: { az: 40, el: 70, sky: '#b8c4ff', ground: '#6a5a8a', hemi: 1.25, sun: '#c8d0ff', sunI: 1.1, fog: '#5a6ab0', fogNear: 30, fogFar: 200, skyTop: '#1a2a78', skyHor: '#5a6fd0', sat: 1.12, shadowExt: 9, vig: 0.26 },
  metro: { az: 30, el: 80, sky: '#fff0c8', ground: '#a89470', hemi: 1.35, sun: '#fff1d0', sunI: 1.3, fog: '#d9c9a0', fogNear: 25, fogFar: 110, skyTop: '#d9c9a0', skyHor: '#d9c9a0', sat: 1.08, shadowExt: 12, vig: 0.26 },
  ward: { az: 30, el: 70, sky: '#f0fbf6', ground: '#a9c4b8', hemi: 1.38, sun: '#ffffff', sunI: 1.5, fog: '#e6f2ee', fogNear: 30, fogFar: 200, skyTop: '#9cc6f0', skyHor: '#e6f2ee', sat: 1.08, shadowExt: 11 },
  office: { az: 50, el: 60, sky: '#ffeccc', ground: '#a8845a', hemi: 1.32, sun: '#ffe2b0', sunI: 1.7, fog: '#e8d6b8', fogNear: 30, fogFar: 200, skyTop: '#9cc6f0', skyHor: '#f2e6d8', sat: 1.12, shadowExt: 9 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light], ...(S.lightMod || {}) });

// ---------- helpers for acting ----------
const blinkAt = (f, seed) => { const per = 44 + (seed * 17) % 37, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
const dart = (f, seed, amp = 0.45) => { const k = Math.floor((f + seed * 11) / (16 + seed % 9)); return amp * (hash(k * 3.7 + seed) * 2 - 1); };
const pick = (f, list, def) => { let v = def; for (const [k, x] of list) if (f >= k) v = x; return v; };
/** arm timeline with 6-frame blends: [[frame, pose], ...] */
const arm = (f, list, dur = 6) => { let prev = list[0][1], cur = list[0][1], k0 = -1e9; for (const [k, p] of list) if (f >= k) { prev = cur; cur = p; k0 = k; } const t = clamp((f - k0) / dur); return t >= 1 || prev === cur ? cur : { a: prev, b: cur, t: sm(t) }; };
const talkAt = (f, a, b, seed = 1) => (f >= a && f <= b ? (Math.sin(f * 1.9 + seed) > 0.1 ? 1 : 0.3) : 0);
/** an actor; who = CAST key. o: expr, L, R, propL, propR, look, pose, walk, talk, s, roll, flip, id, over */
const A = (who, x, y, z, o = {}, f = 0, seed = 1) => ({ who, x, y, z, blink: o.blink ?? blinkAt(f, seed), look: o.look ?? dart(f, seed), headTilt: o.headTilt ?? 2.2 * Math.sin((f + seed * 9) * 0.06),
  bob: (o.bob ?? 0) + 0.006 * Math.sin((f + seed * 5) * 0.13), roll: (o.roll ?? 0) + 0.8 * Math.sin((f + seed * 3) * 0.045), ...o });
const walkPhase = (dist) => (dist / 1.3) % 1;

// ---------- camera ----------
const camKeys = (K, f) => {
  const n = K.length; let c;
  const at = (k) => ({ pos: k.pos, look: k.look, fov: k.fov, roll: k.roll || 0 });
  if (f <= K[0].f) { const a = K[0], b = K[1] || K[0], d = Math.max(1, b.f - a.f), v = (f - a.f) / d * 0.35; c = { pos: a.pos.map((x, i) => x + (b.pos[i] - x) * v), look: a.look.map((x, i) => x + (b.look[i] - x) * v), fov: a.fov + (b.fov - a.fov) * v, roll: (a.roll || 0) }; }
  else if (f >= K[n - 1].f) { const b = K[n - 1], a = K[n - 2] || b, d = Math.max(1, b.f - a.f), v = (f - b.f) / d * 0.35; c = { pos: b.pos.map((x, i) => x + (x - a.pos[i]) * v), look: b.look.map((x, i) => x + (x - a.look[i]) * v), fov: b.fov + (b.fov - a.fov) * v, roll: b.roll || 0 }; }
  else { const i = K.findIndex((k, j) => f >= k.f && f <= K[j + 1].f), a = K[i], b = K[i + 1], t = EASE[b.e || 'io']((f - a.f) / (b.f - a.f));
    c = { pos: a.pos.map((x, k) => lerp(x, b.pos[k], t)), look: a.look.map((x, k) => lerp(x, b.look[k], t)), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) }; }
  return c;
};
export const camFor = (S, f) => {
  const c = camKeys(S.cam, f), O = ORIG[S.set];
  const d = Math.hypot(...c.pos.map((x, i) => x - c.look[i])), hn = 0.0045 * d * (S.hand ?? 1);
  c.look = [c.look[0] + hn * (Math.sin(f * 0.071) + 0.5 * Math.sin(f * 0.19 + 1)), c.look[1] + hn * (Math.sin(f * 0.083 + 2) + 0.5 * Math.sin(f * 0.23)), c.look[2] + hn * Math.sin(f * 0.067 + 4)];
  c.roll = (c.roll || 0) + 0.9 * Math.sin(f * 0.043 + 1) + 0.4 * Math.sin(f * 0.11);
  for (const k of S.kicks || []) { const dd = f - k.f; if (dd >= 0 && dd < 9) { const s = (dd % 2 ? -1 : 1) * k.a * (1 - dd / 9); c.look = [c.look[0] + s * d * 0.03, c.look[1] + s * d * 0.04, c.look[2]]; c.roll += s * 6; } }
  if (S.rollFn) c.roll += S.rollFn(f);
  if (S.track) { const tp = S.track(f), w = S.trackW ?? 1; c.look = c.look.map((x, i) => lerp(x, tp[i], w)); }
  c.pos = c.pos.map((x, i) => x + O[i]); c.look = c.look.map((x, i) => x + O[i]);
  if (S.shadowAt) c.shadowAt = S.shadowAt.map((x, i) => x + O[i]);
  c.flash = S.flash ? S.flash(f) : 0;
  return c;
};
export const dofFor = (S, f, C) => { const O = ORIG[S.set]; const p = (typeof S.focus === 'function' ? S.focus(f) : S.focus || C.look.map((x, i) => x - O[i])).map((x, i) => x + O[i]);
  return { focus: Math.hypot(...C.pos.map((x, i) => x - p[i])), cinf: S.cinf ?? 7, near: 1 }; };

// ---------- background life for street shots ----------
const passers = (f, list) => list.map(([who, x0, z0, dir, speed, seed, extra = {}]) => { const d = ((f / 30) * speed + seed * 3) % 40; const z = z0 + dir * d - (dir > 0 ? 20 : -20);
  return A(who, x0, x0 * x0 > 25 ? SW : 0, z, { walk: walkPhase(d * 1.0), L: 'hang', R: 'hang', expr: extra.expr || 'neutral', ...extra, id: who + '_p' + seed }, f, seed); });

// ---------- SHOTS ----------
const tables = [[6.4, 6.5], [7.6, 4.3], [6.4, 2.1], [7.6, -0.1], [6.4, -2.3], [7.6, -4.5]];
export const SHOTS = [
  // 0.12 "Every year a few tourists visit Paris" — hook happening at frame 0: tourists stride in, camera already flying back; tilt to the tower on "Paris"
  { id: 'hook', a: 0, b: 69, set: 'street', light: 'day', cinf: 5,
    cam: [{ f: 0, pos: [0.15, 1.55, 2.6], look: [0, 1.3, -2.6], fov: 46 }, { f: 30, pos: [0.6, 2.0, 7.5], look: [0, 2.4, -14], fov: 48, e: 'io' }, { f: 48, pos: [0.5, 2.4, 10], look: [0, 4.5, -60], fov: 46 }, { f: 66, pos: [0.4, 3.0, 11.6], look: [0, 22, -320], fov: 40, e: 'out' }],
    focus: (f) => [0, 1.5, -1 + f / 30 * 1.1], kicks: [{ f: 47, a: 0.05 }],
    actors: (f) => { const z = -1.6 + f / 30 * 1.1, w = walkPhase(f / 30 * 1.1);
      return [A('hero', 0, 0, z, { expr: pick(f, [[0, 'beam'], [40, 'grin'], [56, 'shock']]), walk: w, L: arm(f, [[0, 'wave'], [36, 'up']]), R: 'hold', propR: 'suitcase', look: f > 50 ? 0 : dart(f, 1) }, f, 1),
        A('tour2', -1.1, 0, z - 0.8, { expr: pick(f, [[0, 'grin'], [24, 'beam']]), walk: (w + 0.3) % 1, L: arm(f, [[0, 'holdUp'], [30, 'thumb']]), propL: 'camera', R: 'hang' }, f, 2),
        A('tour3', 1.15, 0, z - 1.1, { expr: 'smile', walk: (w + 0.6) % 1, L: 'hang', R: 'hold', propR: 'map' }, f, 3),
        ...passers(f, [['local1', 7.0, -10, 1, 1.1, 1], ['local2', -6.8, -6, -1, 0.9, 2], ['amelie', 6.6, -26, 1, 1.2, 3]])]; },
    fx: (f) => { const o = []; for (const k of [18, 44]) if (f >= k && f < k + 5) o.push({ type: 'flash', x: -1.35, y: 1.95, z: -1.6 + f / 30 * 1.1 - 0.4, s: 0.35 * (1 - (f - k) / 5), noink: true });
      if (f > 50) for (let i = 0; i < 6; i++) { const t = (f - 50 + i * 4) / 20; if (t > 0 && t < 1) o.push({ type: 'star', x: (i - 2.5) * 9, y: 150 + i * 6, z: -470, s: 4 * Math.sin(t * Math.PI), rz: t * 3, face: true }); }
      return o; } },
  // 2.36 "and some of them end up in a psychiatric ward" — ward, patient clutching a tiny tower; tilt up to the sign on "psychiatric"
  { id: 'wardHook', a: 69, b: 137, set: 'ward', light: 'ward', cinf: 6,
    cam: [{ f: 69, pos: [2.6, 1.7, 2.4], look: [-0.6, 1.4, -3.6], fov: 50 }, { f: 92, pos: [0.6, 1.5, 0.4], look: [-0.6, 1.4, -3.6], fov: 44, e: 'out' }, { f: 104, pos: [0.5, 1.6, 0.6], look: [-0.5, 1.6, -3.8], fov: 44 }, { f: 120, pos: [0.4, 1.8, 1.4], look: [-0.3, 2.45, -4.5], fov: 48, e: 'out' }, { f: 137, pos: [0.3, 1.85, 1.6], look: [-0.3, 2.4, -4.5], fov: 47, e: 'lin' }],
    focus: [-0.6, 1.5, -3.6], kicks: [{ f: 104, a: 0.04 }],
    actors: (f) => { const sh = Math.sin(f * 2.3) * 0.012;
      return [A('pat1', -0.6 + sh, 0.78 - SIT, -3.3, { pose: 'sit', expr: pick(f, [[0, 'nervous'], [100, 'shock'], [118, 'nervous']]), L: 'hold', propL: 'eiffel', R: arm(f, [[0, 'chin'], [104, 'up']]), roll: Math.sin(f * 1.7) * 2.5, headTilt: Math.sin(f * 1.3) * 4 }, f, 4),
        A('pat2', -4.6, 0.78 - SIT, -3.3, { pose: 'sit', expr: pick(f, [[0, 'sleepy'], [110, 'think']]), L: 'hang', R: 'hang' }, f, 5),
        A('pat3', 3.4, 0.78 - SIT, -3.3, { pose: 'sit', expr: 'beam', L: arm(f, [[0, 'wave'], [90, 'up'], [115, 'wave']]), R: 'hold', propR: 'camera' }, f, 6),
        A('nurse', lerp(-4.5, 2.0, ramp(f, 69, 137)), 0, -1.6, { walk: walkPhase(ramp(f, 69, 137) * 6.5), expr: pick(f, [[0, 'smile'], [106, 'bored']]), L: 'hold', propL: 'clipboard', R: 'hang' }, f, 7)]; },
    fx: (f) => { const o = []; if (f >= 104) { const t = clamp((f - 104) / 8); o.push({ type: 'ex', x: -0.25, y: 2.45, z: -3.2, s: 0.28 * EASE.back(t), rz: 0.2 * Math.sin(f * 0.5) }); }
      for (let i = 0; i < 2; i++) { const t = ((f + i * 20) % 40) / 40; o.push({ type: 'drop', x: -0.2 + i * 0.05, y: 1.85 - t * 0.5, z: -3.15, s: 0.07 }); } return o; } },
  // 4.66 "Imagine you've dreamed about Paris your whole life" — bed, the 3D dream cloud blooms with a turning tower
  { id: 'dream', a: 137, b: 204, set: 'bedroom', light: 'roomNight', cinf: 6,
    cam: [{ f: 137, pos: [0.8, 1.5, 0.9], look: [-2.1, 1.6, -1.9], fov: 52 }, { f: 160, pos: [-0.4, 1.8, 1.2], look: [-2.0, 1.9, -1.9], fov: 46, e: 'out' }, { f: 204, pos: [-2.5, 1.9, 1.4], look: [-2.0, 1.95, -1.9], fov: 44, e: 'lin' }],
    focus: [-2.2, 1.6, -2.2],
    actors: (f) => [A('hero', -2.25, 0.78 - SIT, -2.25, { pose: 'sit', expr: pick(f, [[0, 'sleepy'], [150, 'smugsmile'], [182, 'beam']]), blink: f < 182 ? 1 : blinkAt(f, 1), L: 'cross', R: 'cross', headTilt: 6 * Math.sin(f * 0.05), over: { cam: false } }, f, 1)],
    world: (f) => ({ dream: EASE.back(ramp(f, 142, 165)), hotel: false }),
    fx: (f) => { const o = []; for (let i = 0; i < 5; i++) { const t = ((f - 137) / 40 + i / 5) % 1; o.push({ type: 'heart', x: -2.0 + Math.sin(t * 6 + i) * 0.5, y: 1.9 + t * 1.0, z: -1.5 + i * 0.05, s: 0.14 * Math.sin(t * Math.PI), ry: t * 4 }); }
      for (let i = 0; i < 3; i++) { const t = ((f - 137) / 50 + i / 3) % 1; o.push({ type: 'z', x: -1.9 + t * 0.4, y: 1.7 + t * 0.6, z: -1.8, s: 0.12 * Math.sin(t * Math.PI), rz: 0.3 }); } return o; } },
  // 6.88 "You've seen every movie" — armchair, Paris film on TV, popcorn flying
  { id: 'movies', a: 204, b: 240, set: 'bedroom', light: 'roomNight', cinf: 5,
    cam: [{ f: 204, pos: [2.0, 1.3, 1.1], look: [3.4, 1.2, 1.5], fov: 44 }, { f: 212, pos: [2.15, 1.28, 1.15], look: [3.4, 1.2, 1.5], fov: 42 }, { f: 224, pos: [3.05, 1.45, 0.4], look: [0.95, 1.15, 1.6], fov: 48, e: 'out' }, { f: 240, pos: [2.95, 1.42, 0.55], look: [0.95, 1.12, 1.6], fov: 45, e: 'lin' }],
    focus: (f) => (f < 216 ? [3.4, 1.2, 1.5] : [0.95, 1.1, 1.55]),
    actors: (f) => [A('hero', 0.95, 0.5 - SIT, 1.55, { pose: 'sit', expr: pick(f, [[0, 'beam'], [222, 'smugsmile'], [232, 'laugh']]), L: arm(f, [[0, 'hold'], [214, 'mouth'], [222, 'hold'], [230, 'mouth']]), R: 'hang', propL: 'cup', look: 0.6, over: { cam: false } }, f, 1)],
    world: () => ({ dream: 0 }),
    fx: (f) => { const o = [{ type: 'box', x: 1.25, y: 0.62, z: 1.95, s: [0.22, 0.3, 0.22], col: '#d6413a' }]; for (let i = 0; i < 7; i++) { const t = ((f - 204) / 16 + i / 7) % 1; o.push({ type: 'puff', x: 1.25 + Math.sin(i * 2) * 0.2 * t, y: 0.8 + Math.sin(t * Math.PI) * 0.5, z: 1.95 + Math.cos(i * 2) * 0.2 * t, s: 0.06, col: '#fff3c4' }); } return o; } },
  // 8.10 "little cafés," 9.06 "accordion music," — golden dream terrace; glide past chairs, land on the accordion man
  { id: 'cafes', a: 240, b: 299, set: 'street', light: 'dream', cinf: 7,
    cam: [{ f: 240, pos: [5.0, 1.3, 7.8], look: [7.0, 1.0, 3.2], fov: 44 }, { f: 268, pos: [4.8, 1.4, 1.8], look: [6.4, 1.4, -3.5], fov: 44, e: 'io' }, { f: 284, pos: [4.9, 1.5, -2.2], look: [6.1, 1.55, -6.2], fov: 40, e: 'out' }, { f: 299, pos: [4.95, 1.55, -2.8], look: [6.1, 1.55, -6.3], fov: 39, e: 'lin' }],
    focus: (f) => (f < 268 ? [7.0, 1.2, 4.0] : [6.0, 1.5, -6.2]),
    actors: (f) => [A('waiter', lerp(5.6, 6.0, ramp(f, 240, 270)), SW, lerp(7.5, 1.2, ramp(f, 240, 270)), { expr: 'grin', walk: walkPhase(ramp(f, 240, 270) * 6), L: 'holdUp', propL: 'croissant', R: 'hang' }, f, 8),
      A('amelie', 7.0, 0.46 + SW - SIT, 4.3, { pose: 'sit', expr: pick(f, [[0, 'smile'], [255, 'smugsmile']]), L: 'hold', propL: 'cup', R: 'hang' }, f, 9), A('gaston', 7.0, 0.46 + SW - SIT, 2.1, { pose: 'sit', expr: 'smile', L: 'hang', R: 'hold', propR: 'croissant' }, f, 10),
      A('accord', 6.1, SW, -6.2, { expr: pick(f, [[0, 'smugsmile'], [272, 'beam']]), L: 'hold', R: 'hold', propL: 'accordion', squash: 0.025 * Math.sin(f * 0.35), headTilt: 7 * Math.sin(f * 0.17) }, f, 11),
      A('local2', 7.6, 0.46 + SW - SIT, -0.1, { pose: 'sit', expr: 'smile', L: 'hold', propL: 'cup', R: 'hang' }, f, 12)],
    fx: (f) => { const o = []; for (let i = 0; i < 5; i++) { const t = ((f - 262) / 30 + i / 5); if (t < 0) continue; const tt = t % 1; o.push({ type: 'note', x: 5.9 + tt * 0.8 * Math.sin(i), y: 1.9 + tt * 1.4, z: -6.0 + tt * 0.8, s: 0.28 * Math.sin(tt * Math.PI), rz: 0.4 * Math.sin(tt * 6 + i), col: ['#2b2630', '#d6413a', '#2f6db5'][i % 3] }); }
      for (let i = 0; i < 6; i++) { const t = ((f - 240) / 45 + i / 6) % 1; o.push({ type: 'heart', x: 5.2 + i * 0.4, y: 1.2 + t * 2.2, z: 5 - i * 1.6, s: 0.1 * Math.sin(t * Math.PI), ry: t * 5 }); } return o; } },
  // 10.06 "the Eiffel Tower sparkling at night" — night vista, tilt up the tower while it twinkles
  { id: 'night', a: 299, b: 354, set: 'street', light: 'night', cinf: 4,
    cam: [{ f: 299, pos: [3.0, 1.1, -82], look: [0.3, 1.5, -90], fov: 46 }, { f: 318, pos: [2.4, 1.4, -80], look: [0, 34, -470], fov: 42, e: 'out' }, { f: 354, pos: [1.6, 2.2, -84], look: [0, 72, -470], fov: 34, e: 'lin' }],
    focus: (f) => (f < 310 ? [0.3, 1.5, -90] : [0, 60, -470]),
    actors: (f) => [A('amelie', 0.9, 0, -90.5, { expr: 'beam', L: arm(f, [[0, 'hang'], [306, 'point']]), R: 'hang', look: 0.3 }, f, 9), A('gaston', -0.4, 0, -90.2, { expr: 'smugsmile', L: 'hang', R: 'hip' }, f, 10)],
    fx: (f) => { const o = []; for (let i = 0; i < 4; i++) { const t = ((f - 299) / 35 + i / 4) % 1; o.push({ type: 'heart', x: 0.3 + Math.sin(i * 3) * 0.5, y: 2.2 + t * 1.4, z: -90.3, s: 0.14 * Math.sin(t * Math.PI), ry: t * 5 }); } return o; } },
  // 11.88 "and everyone dressed like a magazine cover" — push through a giant CHIC cover frame, models pose, flashes pop
  { id: 'fashion', a: 354, b: 416, set: 'street', light: 'dream', cinf: 6,
    cam: [{ f: 354, pos: [0.6, 1.7, -14.5], look: [0.5, 2.3, -24], fov: 48 }, { f: 395, pos: [0.5, 1.65, -20.6], look: [0.5, 1.65, -25.4], fov: 46, e: 'io' }, { f: 416, pos: [0.65, 1.6, -21.6], look: [0.6, 1.6, -25.4], fov: 43, e: 'lin' }],
    focus: [0.5, 1.6, -24.4],
    actors: (f) => [A('model', 0.5, 0, -24.4, { expr: pick(f, [[0, 'smirk'], [375, 'smugsmile'], [400, 'wink']]), L: arm(f, [[0, 'hip'], [380, 'up'], [398, 'hip']]), R: arm(f, [[0, 'hip'], [388, 'chin']]), headTilt: pick(f, [[0, -6], [380, 8], [398, -4]]) }, f, 13),
      A('gaston', lerp(-2.2, 2.6, ramp(f, 354, 416)), 0, -27.5, { expr: 'smirk', walk: walkPhase(ramp(f, 354, 416) * 4.8), L: 'hang', R: 'hip' }, f, 10),
      A('amelie', -1.4, 0, -26.5, { expr: pick(f, [[0, 'smugsmile'], [390, 'wink']]), L: 'hip', R: arm(f, [[0, 'hang'], [372, 'wave']]) }, f, 9),
      A('local1', 2.0, 0, -26.8, { expr: 'smirk', L: 'hang', R: 'hip', propR: null }, f, 14)],
    world: () => ({ mag: true }),
    fx: (f) => { const o = []; for (const [k, x, y] of [[362, -0.9, 2.6], [378, 1.9, 1.9], [392, -0.2, 3.0], [404, 1.2, 2.8]]) if (f >= k && f < k + 6) o.push({ type: 'flash', x, y, z: -23.6, s: 0.55 * (1 - (f - k) / 6), noink: true });
      for (let i = 0; i < 5; i++) { const t = ((f - 354) / 30 + i / 5) % 1; o.push({ type: 'star', x: -1.2 + i * 0.6, y: 1.0 + t * 2.6, z: -23.8, s: 0.12 * Math.sin(t * Math.PI), rz: t * 4, col: '#ffd23f' }); } return o; } },
  // 13.94 "You save for years" — coins clink into the PARIS jar, it fills; calendar pages fly
  { id: 'save', a: 416, b: 459, set: 'bedroom', light: 'room', cinf: 6,
    cam: [{ f: 416, pos: [0.4, 1.6, 1.6], look: [3.2, 1.15, -1.4], fov: 48 }, { f: 430, pos: [0.9, 1.5, 1.2], look: [3.25, 1.15, -1.4], fov: 44, e: 'out' }, { f: 459, pos: [1.1, 1.45, 1.0], look: [3.3, 1.1, -1.45], fov: 41, e: 'lin' }],
    focus: [3.3, 1.0, -1.4],
    actors: (f) => [A('hero', 2.85, 0, -1.25, { expr: pick(f, [[0, 'grin'], [440, 'beam']]), L: arm(f, [[0, 'hang'], [418, 'hold'], [428, 'hang'], [432, 'hold'], [442, 'hang'], [446, 'hold']], 4), propL: 'coin', R: 'hip', look: 0.7, over: { cam: false } }, f, 1)],
    world: (f) => ({ jar: lerp(0.15, 1.0, ramp(f, 418, 455)), pigWobble: ((f - 420) % 14) / 14 }),
    fx: (f) => { const o = []; for (let i = 0; i < 6; i++) { const t = ((f - 416) / 9 + i / 6) % 1; o.push({ type: 'coin', x: 3.5, y: 1.55 - t * 0.6, z: -1.15 + (i % 2) * 0.02, s: 0.08, rx: t * 6, ry: i }); }
      for (let i = 0; i < 4; i++) { const t = ((f - 416) / 26 + i / 4) % 1; o.push({ type: 'paper', x: 3.8 - t * 2.4, y: 2.75 - t * 0.5 + Math.sin(t * 7) * 0.1, z: -2.0 + t * 0.8, s: [0.32, 0.32, 1], rx: t * 5, ry: t * 3, rz: t * 2 }); } return o; } },
  // 15.40 "Finally you land" — the plane touches down in smoke; 16.46 "and you're thinking"
  { id: 'land', a: 459, b: 513, set: 'airport', light: 'day', cinf: 3,
    cam: [{ f: 459, pos: [40, 5, 110], look: [10, 22, 150], fov: 40 }, { f: 488, pos: [32, 2.4, 40], look: [10, 3, 20], fov: 44, e: 'io' }, { f: 513, pos: [30, 2.6, -10], look: [10, 3, -60], fov: 46, e: 'lin' }],
    focus: (f) => planeLand(f).slice(0, 3), kicks: [{ f: 489, a: 0.07 }], track: (f) => { const p = planeLand(f); return [p[0], p[1] + 3, p[2]]; },
    world: (f) => { const p = planeLand(f); return { plane: { x: p[0], y: p[1], z: p[2], pitch: p[3] }, noStairs: true }; },
    actors: (f) => [], fx: (f) => { const o = []; if (f >= 488) for (let i = 0; i < 8; i++) { const t = (f - 488 - i * 2) / 18; if (t < 0 || t > 1) continue; const pz = planeLand(488 + i * 2)[2]; o.push({ type: 'puff', x: 10 + (i % 2 ? 2.2 : -2.2) + t * (i % 2 ? 1 : -1), y: 0.5 + t * 1.6, z: pz + 2 + t * 3, s: 0.6 + t * 1.6, col: '#e9e6e0' }); } return o; } },
  // 17.28 "This is going to be perfect" — top of the stairs, arms up, sparkles
  { id: 'perfect', a: 513, b: 563, set: 'airport', light: 'day', cinf: 5,
    cam: [{ f: 513, pos: [-34.5, 2.2, -3.5], look: [-27.6, 5.0, -10.9], fov: 46 }, { f: 534, pos: [-32.6, 4.0, -5.4], look: [-27.6, 5.4, -10.9], fov: 42, e: 'out' }, { f: 563, pos: [-31.6, 4.9, -6.6], look: [-27.6, 5.45, -10.9], fov: 38, e: 'lin' }],
    focus: [-27.5, 5.3, -10.9],
    actors: (f) => [A('hero', -27.5, 4.17, -10.9, { expr: pick(f, [[0, 'think'], [523, 'smile'], [541, 'beam']]), L: arm(f, [[0, 'chin'], [530, 'hang'], [541, 'up']]), R: arm(f, [[0, 'hold'], [541, 'up']]), propR: f < 541 ? 'suitcase' : null, headTilt: f < 530 ? 6 : 2 * Math.sin(f * 0.2) }, f, 1),
      A('tour2', -28.8, 3.4, -10.9, { expr: 'grin', L: 'holdUp', propL: 'camera', R: 'hang' }, f, 2), A('tour3', -30.0, 2.63, -10.9, { expr: 'beam', L: 'wave', R: 'hang' }, f, 3)],
    world: () => ({ plane: { x: -25, y: 0, z: 0, pitch: 0 } }),
    fx: (f) => { const o = []; if (f < 540) { for (let i = 0; i < 3; i++) o.push({ type: 'puff', x: -27.3 + i * 0.15, y: 6.0 + i * 0.25, z: -10.7 + i * 0.12, s: 0.08 + i * 0.05, col: '#ffffff' }); o.push({ type: 'minitower', x: -26.8, y: 6.75, z: -10.2, s: 0.45, ry: f * 0.1 }); for (let i = 0; i < 5; i++) o.push({ type: 'puff', x: -26.8 + Math.cos(i * 1.3) * 0.4, y: 7.0 + Math.sin(i * 1.3) * 0.3, z: -10.3 - Math.cos(i * 1.3) * 0.3, s: 0.38, col: '#ffffff' }); }
      if (f >= 541) for (let i = 0; i < 10; i++) { const t = clamp((f - 541) / 18), a = i / 10 * Math.PI * 2; o.push({ type: 'star', x: -27.5 + Math.cos(a) * t * 1.2, y: 5.6 + Math.sin(a) * t * 1.4, z: -10.6 + Math.cos(a) * t * 0.8, s: 0.2 * Math.sin(Math.min(1, t * 1.3) * Math.PI) + 0.04, rz: a + f * 0.2, face: true }); } return o; } },
  // 18.78 "Day one," — the giant tear-off calendar on the wall shows JOUR 1 (rainclouds roll in)
  { id: 'day1', a: 563, b: 586, set: 'street', light: 'grey', cinf: 4,
    cam: [{ f: 563, pos: [-1.5, 3.8, 4.5], look: [-8.6, 5.6, -3], fov: 46 }, { f: 575, pos: [-3.2, 5.0, 1.6], look: [-8.6, 6.0, -3.0], fov: 44, e: 'out' }, { f: 586, pos: [-3.5, 5.1, 1.2], look: [-8.6, 6.0, -3.0], fov: 43, e: 'lin' }],
    focus: [-8.6, 5.8, -3], world: () => ({ day: 1 }), kicks: [{ f: 566, a: 0.04 }],
    actors: (f) => [A('hero', -6.7, SW, -0.8, { expr: 'nervous', L: 'hang', R: 'hold', propR: 'suitcase', look: -0.6 }, f, 1)],
    fx: () => [] },
  // 19.48 "the metro smells like a toilet" — a train wipes past, then stink clouds and flies around a nose-holding tourist
  { id: 'metro', a: 586, b: 632, set: 'metro', light: 'metro', cinf: 5,
    cam: [{ f: 586, pos: [4.7, 1.5, 5.2], look: [-1.0, 1.4, -0.6], fov: 40 }, { f: 612, pos: [4.6, 1.5, 3.2], look: [-1.0, 1.35, -0.8], fov: 36, e: 'io' }, { f: 632, pos: [4.5, 1.5, 2.6], look: [-1.0, 1.35, -0.8], fov: 34, e: 'lin' }],
    focus: [-1.0, 1.3, -0.8], kicks: [{ f: 592, a: 0.05 }, { f: 617, a: 0.05 }],
    world: (f) => ({ train: lerp(-75, 75, ramp(f, 586, 616)) }),
    actors: (f) => [A('hero', -1.0, 0, -0.8, { expr: pick(f, [[0, 'nervous'], [608, 'angry'], [617, 'shock']]), L: arm(f, [[0, 'hang'], [603, 'mouth']]), R: arm(f, [[0, 'hold'], [617, 'up']]), propR: f < 617 ? 'ticket' : null, roll: f > 617 ? 6 : 0 }, f, 1),
      A('local1', -2.4, 0, -2.6, { expr: 'bored', L: 'hold', propL: 'book', R: 'hang' }, f, 14), A('local2', -1.0, 0, -3.6, { expr: pick(f, [[0, 'bored'], [612, 'stern']]), L: 'mouth', R: 'hang' }, f, 15),
      A('thief', -4.6, 0.48 - SIT, 2.6, { pose: 'sit', expr: 'sly', L: 'hang', R: 'hang' }, f, 16)],
    fx: (f) => { const o = []; for (let i = 0; i < 8; i++) { const t = ((f - 586) / 30 + i / 8) % 1; o.push({ type: 'stink', x: -1.7 + Math.sin(i * 2.1) * 0.5 + t * 0.3, y: 0.1 + t * 2.0, z: -1.2 + Math.cos(i * 1.7) * 0.3, s: 0.12 + t * 0.35, op: 0.85 }); }
      for (let i = 0; i < 4; i++) { const a = f * 0.35 + i * 1.6; o.push({ type: 'flybug', x: -1.0 + Math.cos(a) * 0.45, y: 1.95 + Math.sin(a * 1.7) * 0.15, z: -0.7 + Math.sin(a) * 0.35, s: 0.06, ry: -a }); }
      if (f >= 617) o.push({ type: 'ex', x: -0.6, y: 2.35, z: -0.7, s: 0.25 * EASE.back(clamp((f - 617) / 7)) }); return o; } },
  // 21.12 "The waiter sighs when you try to order" — menu macro, pull back: waiter rolls eyes, 3D sigh puff
  { id: 'waiter', a: 632, b: 686, set: 'street', light: 'grey', cinf: 6,
    cam: [{ f: 632, pos: [6.0, 1.25, 6.2], look: [7.5, 1.1, 4.3], fov: 36 }, { f: 652, pos: [4.6, 1.5, 7.2], look: [7.2, 1.35, 3.8], fov: 46, e: 'out' }, { f: 686, pos: [4.5, 1.55, 6.6], look: [7.1, 1.35, 3.6], fov: 44, e: 'lin' }],
    focus: [7.2, 1.3, 3.9],
    actors: (f) => [A('hero', 7.6, 0.46 + SW - SIT, 4.3, { pose: 'sit', expr: pick(f, [[0, 'grin'], [656, 'smile'], [672, 'nervous']]), L: 'hold', propL: 'menu', R: arm(f, [[0, 'hang'], [656, 'point'], [670, 'hang']]), talk: talkAt(f, 656, 681, 1), look: 0.5 }, f, 1),
      A('waiter', 6.7, SW, 3.2, { expr: pick(f, [[0, 'bored'], [645, 'sleepy'], [660, 'bored'], [674, 'stern']]), L: 'hip', R: arm(f, [[0, 'hang'], [646, 'cross']]), look: pick(f, [[0, -0.4], [645, 0.9], [660, -0.6]]), headTilt: f > 645 && f < 660 ? -10 : 0 }, f, 8),
      A('amelie', 6.4, 0.46 + SW - SIT, -2.3, { pose: 'sit', expr: 'bored', L: 'hold', propL: 'cup', R: 'hang' }, f, 9), ...passers(f, [['local1', 3.0, 12, -1, 1.2, 4]])],
    fx: (f) => { const o = []; if (f >= 646 && f < 676) { const t = (f - 646) / 30; for (let i = 0; i < 3; i++) o.push({ type: 'puff', x: 6.6 - t * 0.8 - i * 0.12, y: 1.62 - t * 0.2, z: 3.4 + t * 0.3, s: (0.12 + i * 0.03) * Math.sin(Math.min(1, t * 1.4) * Math.PI) + 0.02, col: '#ffffff', op: 0.9 }); } return o; } },
  // 22.96 "Nobody smiles back" — waving tourist on the pavement, stony locals file past; the INTERDIT DE SOURIRE sign
  { id: 'nosmile', a: 686, b: 723, set: 'street', light: 'grey', cinf: 6,
    cam: [{ f: 686, pos: [3.8, 1.6, -3.2], look: [7.6, 1.8, -9], fov: 46 }, { f: 700, pos: [3.6, 1.55, -4.8], look: [7.6, 1.75, -10], fov: 44, e: 'out' }, { f: 723, pos: [3.4, 1.5, -6.2], look: [7.6, 1.7, -10.6], fov: 43, e: 'lin' }],
    focus: [7.0, 1.6, -9.0],
    actors: (f) => { const d = (f - 686) / 30 * 0.6; return [A('hero', 7.0, SW, -8.6 - d, { expr: pick(f, [[0, 'beam'], [712, 'smile']]), L: arm(f, [[0, 'wave'], [712, 'hang']]), R: 'hang', walk: walkPhase(d), headTilt: 4 * Math.sin(f * 0.3) }, f, 1),
      A('gaston', 7.6, SW, -13 + (f - 686) / 30 * 1.4, { expr: 'stern', walk: walkPhase((f - 686) / 30 * 1.4), L: 'hang', R: 'hang' }, f, 10),
      A('local2', 6.2, SW, -15 + (f - 686) / 30 * 1.2, { expr: 'bored', walk: walkPhase((f - 686) / 30 * 1.2 + 0.4), L: 'hold', propL: 'baguette', R: 'hang' }, f, 15),
      A('local1', 7.9, SW, -5.5 - (f - 686) / 30 * 1.0, { expr: 'angry', walk: walkPhase((f - 686) / 30), L: 'hang', R: 'hold', propR: 'briefcase' }, f, 14)]; },
    fx: () => [] },
  // 24.22 "It's raining," 24.88 "there's trash in the street" — crane down through the rain to the trash pile, soaked tourist
  { id: 'rain', a: 723, b: 782, set: 'street', light: 'rain', cinf: 5,
    cam: [{ f: 723, pos: [-1.2, 3.8, 6.4], look: [-3.0, 10, -12], fov: 52 }, { f: 752, pos: [-2.6, 1.6, 3.4], look: [-6.4, 1.1, -1.2], fov: 46, e: 'io' }, { f: 782, pos: [-3.0, 1.5, 2.4], look: [-6.5, 1.1, -1.3], fov: 43, e: 'lin' }],
    focus: [-6.6, 1.0, -1.0], world: () => ({ rain: true, trash: true, day: 1 }),
    actors: (f) => [A('hero', -6.9, SW, -0.4, { expr: pick(f, [[0, 'bored'], [754, 'angry']]), L: arm(f, [[0, 'up'], [750, 'hang'], [756, 'point']]), R: 'hang', look: pick(f, [[0, 0.5], [754, 0.9]]) }, f, 1), ...passers(f, [['local1', 2.0, 4, -1, 2.0, 5, { expr: 'stern' }]])],
    fx: (f, cam) => [...rainFX(f, [-4, 0, -2]), ...trashFX(f, [-5.9, -2.0]), ...dripFX(f, [-6.9, 2.1, -0.3])] },
  // 26.12 "and someone's hand is already in your bag" — the thief leans in behind, wallet out, bills fly
  { id: 'thief', a: 782, b: 842, set: 'street', light: 'rain', cinf: 6,
    cam: [{ f: 782, pos: [-4.3, 1.45, 4.8], look: [-6.85, 1.25, 2.2], fov: 36 }, { f: 812, pos: [-4.0, 1.55, 5.6], look: [-6.85, 1.4, 2.2], fov: 46, e: 'out' }, { f: 842, pos: [-3.8, 1.6, 6.0], look: [-6.85, 1.45, 2.2], fov: 44, e: 'lin' }],
    focus: [-6.8, 1.3, 2.0], world: () => ({ rain: true, trash: true }), kicks: [{ f: 830, a: 0.04 }],
    actors: (f) => [A('hero', -6.5, SW, 2.3, { expr: pick(f, [[0, 'think'], [836, 'shock']]), L: 'hold', propL: 'map', R: 'hang', look: f < 836 ? -0.8 : 0.6, over: { bag: '#7a4a2a' } }, f, 1),
      A('thief', -7.25, SW, 2.1, { expr: pick(f, [[0, 'sly'], [822, 'smirk']]), L: 'hang', R: arm(f, [[0, 'hang'], [794, 'point'], [828, 'holdUp']]), propR: f > 828 ? 'wallet' : null, roll: lerp(0, -9, ramp(f, 790, 810)) * (f < 830 ? 1 : 0.4), x: -7.25 + (f > 830 ? -(f - 830) * 0.04 : 0), walk: f > 830 ? walkPhase((f - 830) * 0.05) : null }, f, 16)],
    fx: (f) => [...rainFX(f, [-5, 0, 2]), ...(f > 829 ? Array.from({ length: 5 }, (_, i) => { const t = (f - 829) / 14; return { type: 'bill', x: -7.0 + i * 0.1 - t * 0.6, y: 1.3 + t * 0.9 - t * t * 0.4, z: 2.0 + i * 0.05, s: [0.25, 0.25, 1], rz: t * 4 + i, ry: i }; }) : [])] },
  // 28.18 "Fine." 28.72 "Bad first day." — soaked on a bench, shrug, pigeons
  { id: 'fine', a: 842, b: 888, set: 'street', light: 'rain', cinf: 6,
    cam: [{ f: 842, pos: [4.4, 1.5, -15.2], look: [7.4, 1.0, -18.5], fov: 46 }, { f: 856, pos: [4.8, 1.35, -16.2], look: [7.5, 1.05, -18.5], fov: 41, e: 'out' }, { f: 888, pos: [5.1, 1.3, -16.9], look: [7.5, 1.05, -18.6], fov: 37, roll: -3, e: 'lin' }],
    focus: [7.5, 1.0, -18.5], world: () => ({ rain: true }),
    actors: (f) => [A('hero', 7.5, 0.48 + SW - SIT, -18.5, { pose: 'sit', expr: pick(f, [[0, 'bored'], [846, 'smugsmile'], [860, 'sleepy'], [874, 'bored']]), L: arm(f, [[0, 'hang'], [846, 'up'], [856, 'hang']]), R: arm(f, [[0, 'hang'], [846, 'up'], [856, 'hang']]), headTilt: f > 860 ? -8 : 0, propR: null }, f, 1)],
    fx: (f) => [...rainFX(f, [6, 0, -18]), ...dripFX(f, [7.5, 1.55, -18.4]), ...splashFX(f, [[6.8, SW, -17.6], [6.2, SW, -19.8], [3.5, 0, -18]])] },
  // 29.76 "Day two," 30.50 "it's worse." — calendar page rips off to 2, a pigeon drops one on the hat
  { id: 'day2', a: 888, b: 939, set: 'street', light: 'grey', cinf: 5, lightMod: { sunI: 1.5, hemi: 1.25 },
    cam: [{ f: 888, pos: [-4.6, 5.6, -0.4], look: [-8.6, 5.8, -3.0], fov: 38 }, { f: 908, pos: [-3.0, 3.0, 0.6], look: [-6.6, 2.2, -5.0], fov: 46, e: 'io' }, { f: 939, pos: [-4.0, 1.9, -1.4], look: [-6.6, 1.55, -5.0], fov: 42, e: 'lin' }],
    focus: (f) => (f < 900 ? [-8.6, 5.8, -3] : [-6.6, 1.6, -5]), kicks: [{ f: 916, a: 0.05 }],
    world: (f) => ({ day: f < 893 ? 1 : 2, tear: f >= 893 && f < 915 ? (f - 893) / 22 : -1, pigeonsFly: 895 }),
    actors: (f) => [A('hero', -6.6, SW, -5.0, { expr: pick(f, [[0, 'neutral'], [917, 'shock'], [926, 'angry']]), L: arm(f, [[0, 'hang'], [918, 'up']]), R: 'hang', squash: f >= 916 && f < 922 ? 0.06 : 0 }, f, 1)],
    fx: (f) => { const o = []; if (f >= 900 && f < 917) { const t = (f - 900) / 16; o.push({ type: 'drop', x: -6.6, y: 5.2 - t * t * 2.8, z: -5.0, s: 0.12, col: '#ffffff' }); o.push({ type: 'ball', x: -6.0 + t * 1.5, y: 6.4 + t * 0.6, z: -4.5, s: [0.3, 0.2, 0.2], col: '#8d93a6' }); }
      if (f >= 916) o.push({ type: 'puff', x: -6.55, y: 2.32, z: -4.9, s: [0.18, 0.08, 0.14], col: '#ffffff' });
      if (f >= 917 && f < 930) for (let i = 0; i < 5; i++) { const t = (f - 917) / 13, a = i * 1.25; o.push({ type: 'drop', x: -6.6 + Math.cos(a) * t * 0.6, y: 2.3 + Math.sin(t * Math.PI) * 0.3, z: -4.9 + Math.sin(a) * t * 0.3, s: 0.05, col: '#ffffff' }); } return o; } },
  // 31.42 "You can't read the signs." — the sign cluster spins, upside-down map, ? marks pop
  { id: 'signs', a: 939, b: 978, set: 'street', light: 'grey', cinf: 5,
    cam: [{ f: 939, pos: [4.0, 1.1, -10.8], look: [6.2, 2.9, -14.8], fov: 50 }, { f: 952, pos: [4.3, 1.3, -11.6], look: [6.2, 2.5, -14.8], fov: 48, e: 'out' }, { f: 978, pos: [4.3, 1.4, -12.0], look: [6.2, 2.3, -14.8], fov: 46, roll: 3, e: 'lin' }],
    focus: [6.5, 2.5, -15], world: () => ({ signSpin: 1, day: 2 }),
    actors: (f) => [A('hero', 6.0, SW, -14.0, { expr: pick(f, [[0, 'think'], [958, 'nervous']]), L: 'holdUp', propL: 'map', R: arm(f, [[0, 'chin'], [960, 'up']]), look: 0.3 * Math.sin(f * 0.25), headTilt: 8 * Math.sin(f * 0.12) }, f, 1)],
    fx: (f) => { const o = []; [[944, 5.6, 2.4], [952, 6.3, 2.5], [960, 6.0, 2.75], [968, 5.4, 2.1]].forEach(([k, x, y], i) => { if (f >= k) o.push({ type: 'q', x, y: y + 0.05 * Math.sin(f * 0.3 + i), z: -13.8, s: 0.25 * EASE.back(clamp((f - k) / 6)), rz: 0.2 * Math.sin(f * 0.2 + i) }); }); return o; } },
  // 32.68 "You can't understand anyone." — a Parisian fires off words; the 3D bubble keeps changing
  { id: 'talk', a: 978, b: 1020, set: 'street', light: 'grey', cinf: 6,
    cam: [{ f: 978, pos: [4.2, 1.75, 0.9], look: [7.0, 1.75, -3.1], fov: 48 }, { f: 992, pos: [4.4, 1.7, -0.2], look: [7.0, 1.75, -3.1], fov: 46, e: 'out' }, { f: 1020, pos: [4.35, 1.7, -0.5], look: [7.0, 1.75, -3.1], fov: 45, roll: -2, e: 'lin' }],
    focus: [7.0, 1.6, -3.1],
    world: (f) => ({ bubble: { pos: [6.55, 2.55, -3.45], text: ['BLA BLA BLA!', 'ALORS?!', 'OH LÀ LÀ', 'QUOI?!', 'BREF...'][Math.floor((f - 978) / 8) % 5], ry: -0.65, s: 0.62 }, day: 2 }),
    actors: (f) => [A('gaston', 6.8, SW, -3.55, { expr: pick(f, [[0, 'angry'], [995, 'stern'], [1008, 'angry']]), talk: talkAt(f, 978, 1020, 3), L: arm(f, [[0, 'point'], [990, 'up'], [1000, 'point'], [1010, 'hip']], 4), R: 'hip', headTilt: 5 * Math.sin(f * 0.4) }, f, 10),
      A('hero', 7.26, SW, -2.73, { expr: pick(f, [[0, 'nervous'], [1000, 'shock']]), L: 'hang', R: 'hang', look: -0.7 }, f, 1), ...passers(f, [['amelie', 2.0, -10, 1, 1.5, 6, { expr: 'bored' }]])],
    fx: (f) => { const o = []; for (let i = 0; i < 2; i++) { const t = ((f - 978) / 18 + i / 2) % 1; o.push({ type: 'drop', x: 7.55, y: 2.0 - t * 0.4, z: -2.55, s: 0.06 }); } if (f > 1000) o.push({ type: 'q', x: 7.55, y: 2.45, z: -2.55, s: 0.22 * EASE.back(clamp((f - 1000) / 6)) }); return o; } },
  // 34.04 "You haven't slept," — hotel bed at 3 a.m., eyes wide, neon blinking, clock ticking
  { id: 'noslept', a: 1020, b: 1047, set: 'bedroom', light: 'roomNight', cinf: 6, lightMod: { sunI: 0.9 },
    cam: [{ f: 1020, pos: [0.2, 1.7, 0.9], look: [-2.2, 1.5, -2.0], fov: 46 }, { f: 1034, pos: [-0.8, 1.6, -0.3], look: [-2.2, 1.5, -2.2], fov: 42, e: 'out' }, { f: 1047, pos: [-1.0, 1.6, -0.5], look: [-2.25, 1.5, -2.2], fov: 40, e: 'lin' }],
    focus: [-2.25, 1.5, -2.2], world: () => ({ hotel: true, dream: 0 }),
    actors: (f) => [A('hero', -2.25, 0.78 - SIT, -2.25, { pose: 'sit', expr: 'shock', blink: 0, L: 'cross', R: 'cross', roll: Math.sin(f * 1.5) * 1.5, look: dart(f, 3, 0.8), over: { cam: false } }, f, 1)],
    fx: (f) => [{ type: 'box', x: -0.95, y: 0.62, z: -2.45, s: [0.1, 0.14, 0.1], col: '#ffffff' }, { type: 'box', x: -0.85, y: 0.62, z: -2.7, s: [0.1, 0.14, 0.1], col: '#ffffff' }, { type: 'box', x: -1.05, y: 0.76, z: -2.6, s: [0.1, 0.14, 0.1], col: '#ffffff' }] },
  // 34.96 "your hands won't stop shaking" — close on the coffee cup rattling, drops jumping out
  { id: 'shake', a: 1047, b: 1089, set: 'street', light: 'grey', cinf: 7, hand: 2.2,
    cam: [{ f: 1047, pos: [5.4, 1.35, 1.8], look: [7.5, 1.2, -0.1], fov: 42 }, { f: 1062, pos: [5.7, 1.3, 1.5], look: [7.5, 1.2, -0.15], fov: 39, e: 'out' }, { f: 1089, pos: [5.8, 1.3, 1.4], look: [7.5, 1.22, -0.2], fov: 37, e: 'lin' }],
    focus: [7.5, 1.1, -0.1], world: () => ({ day: 2 }),
    actors: (f) => [A('hero', 7.6 + Math.sin(f * 2.7) * 0.012, 0.46 + SW - SIT, -0.1, { pose: 'sit', expr: pick(f, [[0, 'nervous'], [1066, 'shock']]), L: { a: 'hold', b: 'holdUp', t: 0.35 + 0.15 * Math.sin(f * 2.9) }, R: { a: 'hold', b: 'hang', t: 0.3 + 0.2 * Math.sin(f * 3.3) }, propL: 'cup', blink: 0, look: dart(f, 4, 0.7), headTilt: 3 * Math.sin(f * 2.1) }, f, 1),
      ...passers(f, [['local1', 3.0, 6, -1, 1.3, 7]])],
    fx: (f) => { const o = []; for (let i = 0; i < 5; i++) { const t = ((f - 1047) / 10 + i / 5) % 1; o.push({ type: 'drop', x: 7.42 + (i - 2) * 0.03, y: 1.32 + Math.sin(t * Math.PI) * 0.22, z: -0.05 + (i % 2) * 0.03, s: 0.035, col: '#8a5a34' }); } return o; } },
  // 36.34 "and it starts to feel like the whole city is laughing at you" — orbit: everyone, even the waiter and the mime, laughing and pointing
  { id: 'laugh', a: 1089, b: 1166, set: 'street', light: 'grey', cinf: 4, lightMod: { sat: 1.15 },
    cam: Array.from({ length: 8 }, (_, i) => { const f = 1089 + i * 11, a = -0.4 + i * 0.42, r = 4.4 - i * 0.12; return { f, pos: [Math.sin(a) * r, 1.9 - i * 0.04, -6 + Math.cos(a) * r], look: [0, 1.5, -6], fov: 50 - i * 0.6, e: i === 1 ? 'out' : 'lin' }; }),
    focus: [0, 1.5, -6], world: () => ({ wobble: 0.35, day: 2 }), rollFn: (f) => 3 * Math.sin(f * 0.12),
    actors: (f) => { const L = []; const ring = [['waiter', 0], ['amelie', 0.8], ['gaston', 1.6], ['mime', 2.4], ['local1', 3.2], ['local2', 4.0], ['accord', 4.8], ['model', 5.6]];
      for (const [who, a] of ring) { const x = Math.sin(a) * 2.3, z = -6 + Math.cos(a) * 2.3, s = ring.findIndex((r) => r[0] === who) + 20, on = f > 1095 + (s - 20) * 3;
        L.push(A(who, x, 0, z, { expr: on ? 'laugh' : 'smirk', L: on ? arm(f, [[0, 'hang'], [1095 + (s - 20) * 3, 'point']]) : 'hang', R: on ? 'cross' : 'hang', bob: on ? Math.abs(Math.sin((f + s) * 0.55)) * 0.05 : 0, roll: on ? 6 * Math.sin(f * 0.5 + s) : 0, squash: on ? 0.03 * Math.sin(f * 1.1 + s) : 0 }, f, s)); }
      L.push(A('hero', 0, 0, -6, { expr: pick(f, [[0, 'nervous'], [1130, 'shock']]), L: 'up', R: 'up', look: dart(f, 2, 0.9), roll: 4 * Math.sin(f * 0.4) }, f, 1)); return L; },
    fx: (f) => { const o = []; for (let i = 0; i < 4; i++) { const t = ((f - 1089) / 24 + i / 4) % 1; o.push({ type: 'drop', x: 0.3, y: 2.0 - t * 0.4, z: -5.8, s: 0.05 }); } return o; } },
  // 39.00 "By day three" 39.88 "you're not sure what's real anymore" — page rips to 3, the street melts: tower sways, croissants orbit, a second "you"
  { id: 'day3', a: 1166, b: 1248, set: 'street', light: 'halluc', cinf: 5,
    cam: [{ f: 1166, pos: [-4.6, 5.6, -0.4], look: [-8.6, 5.8, -3.0], fov: 38 }, { f: 1180, pos: [-4.7, 5.6, -0.5], look: [-8.6, 5.8, -3.0], fov: 37 }, { f: 1198, pos: [2.6, 1.8, 2.2], look: [0, 1.7, -6], fov: 50, e: 'io' }, { f: 1248, pos: [1.6, 1.6, -1.6], look: [0, 1.8, -6], fov: 44, e: 'lin' }],
    focus: (f) => (f < 1190 ? [-8.6, 5.8, -3] : [0, 1.6, -6]), rollFn: (f) => (f > 1196 ? 7 * Math.sin(f * 0.09) : 0),
    world: (f) => ({ day: f < 1170 ? 2 : 3, tear: f >= 1170 && f < 1190 ? (f - 1170) / 20 : -1, wobble: lerp(0.2, 1, ramp(f, 1190, 1215)) }),
    actors: (f) => [A('hero', 0, 0, -6, { expr: pick(f, [[0, 'shock'], [1210, 'nervous'], [1232, 'shock']]), L: arm(f, [[0, 'hang'], [1205, 'chin']]), R: 'hang', look: dart(f, 5, 0.9), roll: 5 * Math.sin(f * 0.11) }, f, 1),
      A('hero', 1.5 + 0.3 * Math.sin(f * 0.05), 0, -7.5, { id: 'heroTwin', expr: 'beam', L: 'wave', R: 'hang', alpha: clamp((f - 1215) / 12) * 0.85, roll: -6 * Math.sin(f * 0.1) }, f, 9),
      A('mime', -1.6, 0, -8.2, { expr: 'smirk', L: { a: 'up', b: 'point', t: 0.5 + 0.5 * Math.sin(f * 0.15) }, R: { a: 'up', b: 'hang', t: 0.5 + 0.5 * Math.cos(f * 0.15) } }, f, 17)],
    fx: (f) => { const o = []; if (f > 1190) for (let i = 0; i < 6; i++) { const a = f * 0.06 + i * Math.PI / 3; o.push({ type: i % 2 ? 'croissant' : 'minitower', x: Math.cos(a) * 1.1, y: 2.4 + 0.25 * Math.sin(a * 2), z: -6 + Math.sin(a) * 1.1, s: i % 2 ? 0.28 : 0.35, rz: a, ry: a * 2 }); } return o; } },
  // 41.84 "You see," 42.38 "back in the 1980s" — macro on the 1986 calendar, pull back into the doctor's office
  { id: 'eighties', a: 1248, b: 1304, set: 'office', light: 'office', cinf: 6, tin: 'dis',
    cam: [{ f: 1248, pos: [-1.35, 2.0, -2.5], look: [-1.4, 2.0, -3.44], fov: 40 }, { f: 1262, pos: [-1.3, 2.0, -2.2], look: [-1.4, 2.0, -3.44], fov: 42 }, { f: 1286, pos: [1.0, 1.8, 2.6], look: [-0.3, 1.4, -1.6], fov: 50, e: 'io' }, { f: 1304, pos: [1.2, 1.75, 2.4], look: [-0.2, 1.4, -1.7], fov: 48, e: 'lin' }],
    focus: (f) => (f < 1270 ? [-1.4, 2.0, -3.44] : [0, 1.5, -1.8]),
    actors: (f) => [A('doctor', 0, 0, -1.85, { expr: pick(f, [[0, 'think'], [1286, 'neutral']]), L: 'hold', propL: 'clipboard', R: arm(f, [[0, 'hold'], [1280, 'chin']]), look: 0.4 }, f, 18), A('nurse', lerp(3.2, 2.0, ramp(f, 1270, 1304)), 0, 0.6, { expr: 'smile', walk: walkPhase(ramp(f, 1270, 1304) * 1.2), L: 'hold', propL: 'book', R: 'hang' }, f, 19)],
    fx: (f) => { const o = []; if (f > 1265) { const ring = Math.sin(f * 1.4) * 0.04; o.push({ type: 'note', x: -0.75 + ring, y: 1.25 + ((f - 1265) % 20) / 40, z: -1.1, s: 0.16, col: '#d6413a' }); } return o; } },
  // 43.58 "a Japanese psychiatrist working in Paris" 45.74 "noticed something strange" — window with the tower, then push in: magnifier, ? pops
  { id: 'doctor', a: 1304, b: 1407, set: 'office', light: 'office', cinf: 6,
    cam: [{ f: 1304, pos: [2.2, 1.5, 2.4], look: [0.2, 1.5, -2.0], fov: 48 }, { f: 1322, pos: [1.6, 1.55, 1.6], look: [0.1, 1.6, -2.2], fov: 44, e: 'out' }, { f: 1338, pos: [0.9, 1.7, 0.4], look: [1.2, 1.9, -3.45], fov: 38, e: 'io' }, { f: 1356, pos: [0.85, 1.7, 0.3], look: [1.15, 1.9, -3.45], fov: 37 },
      { f: 1374, pos: [0.4, 1.65, 1.0], look: [0.05, 1.7, -1.8], fov: 40, e: 'io' }, { f: 1407, pos: [0.3, 1.65, 0.4], look: [0.05, 1.72, -1.8], fov: 31, e: 'lin' }],
    focus: (f) => (f > 1336 && f < 1366 ? [1.2, 1.9, -3.4] : [0, 1.6, -1.85]),
    actors: (f) => [A('doctor', 0, 0, -1.85, { expr: pick(f, [[0, 'neutral'], [1340, 'smile'], [1372, 'think'], [1388, 'shock']]), L: arm(f, [[0, 'hold'], [1372, 'hang']]), propL: f < 1372 ? 'clipboard' : null, R: arm(f, [[0, 'hold'], [1372, 'holdUp']]), propR: f >= 1372 ? 'magnifier' : null, look: pick(f, [[0, 0.5], [1340, -0.6], [1372, 0]]), headTilt: f > 1372 ? 8 : 0 }, f, 18),
      A('nurse', 2.0, 0, 0.6, { expr: pick(f, [[0, 'smile'], [1390, 'shock']]), L: 'hold', propL: 'book', R: 'hang' }, f, 19)],
    fx: (f) => { const o = []; if (f >= 1388) o.push({ type: 'q', x: 0.45, y: 2.25, z: -1.7, s: 0.2 * EASE.back(clamp((f - 1388) / 6)) }); if (f > 1350 && f < 1372) for (let i = 0; i < 3; i++) { const t = ((f - 1350) / 14 + i / 3) % 1; o.push({ type: 'paper', x: -0.4 + t * 0.4, y: 0.95 + t * 0.5, z: -1.2, s: [0.25, 0.25, 1], rx: t * 3, rz: t * 2 }); } return o; } },
  // 47.06 "Every year a steady trickle of tourists arrived at his hospital" — a single-file line of dizzy tourists shuffling into Sainte-Anne
  { id: 'trickle', a: 1407, b: 1503, set: 'hospext', light: 'day', cinf: 4,
    cam: [{ f: 1407, pos: [10.5, 1.9, 5.5], look: [5.5, 1.7, -3.5], fov: 46 }, { f: 1428, pos: [9.0, 2.3, 6.5], look: [4.0, 2.0, -4.0], fov: 48, e: 'out' }, { f: 1470, pos: [6.5, 3.0, 8.0], look: [1.5, 4.0, -6.0], fov: 52, e: 'io' }, { f: 1503, pos: [5.5, 2.8, 7.0], look: [0.8, 4.2, -6.3], fov: 50, e: 'lin' }],
    focus: (f) => [lerp(5.5, 1, ramp(f, 1407, 1480)), 1.6, -3.5], kicks: [{ f: 1490, a: 0.03 }],
    actors: (f) => { const who = ['hero', 'tour2', 'tour3', 'pat3', 'pat1', 'tour2']; return who.map((w, i) => { const d = (f - 1407) / 30 * 1.3 - i * 1.6, x = 6.2 - d; const inDoor = x < 0.6;
      return A(w, inDoor ? 0.3 : x, 0, inDoor ? -3.5 - Math.min(3, (0.6 - x)) : -3.5 + Math.sin(d) * 0.1, { id: w + 'q' + i, expr: ['nervous', 'shock', 'nervous', 'think', 'shock', 'sleepy'][i], walk: walkPhase(Math.max(0, d)), L: ['up', 'mouth', 'hang', 'chin', 'up', 'hang'][i], R: ['hold', 'hang', 'hold', 'hang', 'hang', 'hold'][i], propR: ['suitcase', null, 'map', null, null, 'camera'][i], roll: 6 * Math.sin(f * 0.15 + i), alpha: inDoor ? clamp(1 - (0.6 - x) / 1.5) : 1, over: i === 5 ? { top: '#ff8ac0' } : undefined }, f, 30 + i); }); },
    fx: (f) => { const o = []; for (let i = 0; i < 3; i++) { const a = f * 0.2 + i * 2.1; o.push({ type: 'star', x: 6.2 - (f - 1407) / 30 * 1.3 + Math.cos(a) * 0.35, y: 2.35, z: -3.5 + Math.sin(a) * 0.35, s: 0.1, rz: a }); }
      if (f > 1486 && f < 1503) for (let i = 0; i < 4; i++) o.push({ type: 'spark', x: -3.6 + i * 2.4, y: 7.6 + Math.sin(f * 0.5 + i) * 0.2, z: -6.3, s: 0.22 * Math.sin((f - 1486) / 17 * Math.PI), face: true }); return o; } },
  // 50.18 "dizzy," 50.68 "panicking," 51.38 "even hallucinating" — track along the three beds, one symptom per word
  { id: 'symptoms', a: 1503, b: 1569, set: 'ward', light: 'ward', cinf: 6,
    cam: [{ f: 1503, pos: [-4.4, 1.75, -0.6], look: [-4.6, 1.5, -3.6], fov: 44 }, { f: 1512, pos: [-4.4, 1.7, -0.9], look: [-4.6, 1.5, -3.6], fov: 42 }, { f: 1524, pos: [-0.6, 1.7, -0.7], look: [-0.6, 1.5, -3.6], fov: 43, e: 'out' }, { f: 1536, pos: [-0.5, 1.7, -0.9], look: [-0.6, 1.5, -3.6], fov: 41 },
      { f: 1548, pos: [3.2, 1.75, -0.5], look: [3.4, 1.6, -3.6], fov: 44, e: 'out' }, { f: 1569, pos: [3.1, 1.7, -0.9], look: [3.4, 1.6, -3.6], fov: 40, e: 'lin' }],
    focus: (f) => [f < 1518 ? -4.6 : f < 1542 ? -0.6 : 3.4, 1.5, -3.3],
    actors: (f) => [A('pat2', -4.6, 0.78 - SIT, -3.3, { pose: 'sit', expr: 'sleepy', blink: 0, L: 'hang', R: 'hang', headTilt: 14 * Math.sin(f * 0.25), roll: 6 * Math.sin(f * 0.25) }, f, 5),
      A('pat1', -0.6 + Math.sin(f * 2.1) * 0.015, 0.78 - SIT, -3.3, { pose: 'sit', expr: f > 1518 ? 'nervous' : 'think', L: f > 1518 ? 'up' : 'hang', R: f > 1518 ? 'up' : 'hold', propR: f > 1518 ? null : 'eiffel', roll: f > 1518 ? 5 * Math.sin(f * 1.3) : 0 }, f, 4),
      A('pat3', 3.4, 0.78 - SIT, -3.3, { pose: 'sit', expr: f > 1540 ? 'beam' : 'neutral', L: f > 1540 ? 'point' : 'hang', R: 'hang', look: f > 1540 ? 0.9 * Math.sin(f * 0.09) : 0 }, f, 6),
      A('nurse', lerp(5.5, 1.5, ramp(f, 1503, 1569)), 0, -1.4, { expr: pick(f, [[0, 'smile'], [1525, 'nervous']]), walk: walkPhase(ramp(f, 1503, 1569) * 4), L: 'hold', propL: 'clipboard', R: 'hang' }, f, 7)],
    fx: (f) => { const o = []; for (let i = 0; i < 5; i++) { const a = f * 0.18 + i * 1.256; o.push({ type: 'star', x: -4.6 + Math.cos(a) * 0.5, y: 2.05 + Math.sin(a * 2) * 0.05, z: -3.2 + Math.sin(a) * 0.3, s: 0.1, rz: a, face: true }); }
      if (f > 1518) for (let i = 0; i < 4; i++) { const t = ((f - 1518) / 12 + i / 4) % 1; o.push({ type: 'drop', x: -0.6 + (i - 1.5) * 0.25 * (1 + t), y: 2.0 - t * 0.2 + Math.sin(t * Math.PI) * 0.2, z: -3.1, s: 0.06 }); }
      if (f > 1540) for (let i = 0; i < 6; i++) { const a = f * 0.07 + i * Math.PI / 3; o.push({ type: i % 2 ? 'croissant' : 'minitower', x: 3.4 + Math.cos(a) * 0.75, y: 2.1 + 0.15 * Math.sin(a * 3), z: -3.1 + Math.sin(a) * 0.4, s: i % 2 ? 0.16 : 0.2, rz: a, ry: a }); } return o; } },
  // 52.42 "The doctor gave it a name." 53.70 "Paris syndrome." — chalk on the board, letter by letter, chalk dust
  { id: 'name', a: 1569, b: 1638, set: 'office', light: 'office', cinf: 5,
    cam: [{ f: 1569, pos: [3.0, 1.8, 2.2], look: [-3.8, 1.55, 0.9], fov: 48 }, { f: 1590, pos: [2.0, 1.8, 1.7], look: [-3.8, 1.75, 1.05], fov: 45, e: 'out' }, { f: 1612, pos: [1.8, 1.8, 1.65], look: [-3.8, 1.8, 1.05], fov: 44 }, { f: 1638, pos: [1.6, 1.8, 1.6], look: [-3.8, 1.8, 1.05], fov: 43, e: 'lin' }],
    focus: [-3.8, 1.85, 0.5], kicks: [{ f: 1622, a: 0.03 }],
    world: (f) => ({ board: f < 1608 ? 0 : f < 1619 ? ramp(f, 1608, 1618) * 5 / 13 : 5 / 13 + ramp(f, 1621, 1634) * 8 / 13 }),
    actors: (f) => { const k = f < 1608 ? 0 : f < 1619 ? ramp(f, 1608, 1618) * 5 / 14 : 5 / 14 + ramp(f, 1621, 1634) * 9 / 14, cz = 1.35 - k * 2.0;
      return [A('doctor', -3.35, 0, 1.68 + 0 * cz, { expr: pick(f, [[0, 'think'], [1590, 'smile'], [1636, 'beam']]), L: f < 1606 ? arm(f, [[0, 'chin'], [1592, 'point']]) : { a: 'up', b: 'point', t: 0.5 + 0.4 * Math.sin(f * 1.3) }, propL: 'chalk', R: 'hip', look: -0.7, walk: null }, f, 18),
        A('nurse', -1.2, 0, -0.9, { expr: pick(f, [[0, 'neutral'], [1625, 'shock']]), L: 'hold', propL: 'clipboard', R: 'hang' }, f, 19)]; },
    fx: (f) => { const o = []; if (f >= 1608 && f < 1636) { const k = f < 1619 ? ramp(f, 1608, 1618) : ramp(f, 1621, 1634), line1 = f < 1619; for (let i = 0; i < 3; i++) o.push({ type: 'puff', x: -3.8, y: (line1 ? 2.05 : 1.75) + i * 0.05, z: (line1 ? 0.95 - k * 0.9 : 1.2 - k * 1.4) - i * 0.06, s: 0.04 + ((f + i * 3) % 9) / 9 * 0.05, col: '#ffffff', op: 0.85 }); }
      if (f >= 1634) for (let i = 0; i < 6; i++) { const t = clamp((f - 1634) / 6); o.push({ type: 'star', x: -3.7, y: 2.45 + Math.sin(i) * 0.15, z: 1.3 - i * 0.32, s: 0.1 * t, rz: f * 0.2 + i, face: true }); } return o; } },
  // 54.76 "Paris didn't do anything wrong" — the tower, innocent, with a golden halo; pigeons circle
  { id: 'innocent', a: 1638, b: 1693, set: 'street', light: 'day', cinf: 3,
    cam: [{ f: 1638, pos: [2.5, 2.5, -110], look: [0, 30, -470], fov: 46 }, { f: 1660, pos: [-6, 30, -260], look: [0, 120, -470], fov: 46, e: 'io' }, { f: 1693, pos: [-14, 52, -300], look: [0, 150, -470], fov: 44, e: 'lin' }],
    focus: [0, 150, -470],
    actors: (f) => [A('amelie', 1.0, 0, -116, { expr: 'smile', L: 'point', R: 'hang', look: 0.4 }, f, 9)],
    fx: (f) => { const o = [{ type: 'ring', x: 0, y: 205 + 2 * Math.sin(f * 0.1), z: -470, s: [24, 24, 30], rx: Math.PI / 2 + 0.2, col: '#ffd23f' }]; for (let i = 0; i < 7; i++) { const a = f * 0.03 + i * 0.9; o.push({ type: 'ball', x: Math.cos(a) * 40, y: 150 + i * 6 + Math.sin(f * 0.4 + i) * 2, z: -470 + Math.sin(a) * 40, s: [1.6, 0.8, 3.0], col: '#8d93a6', ry: -a }); } return o; } },
  // 56.70 "It's just a city." 57.68 "crowded," 58.30 "rude," 58.80 "dirty," 59.34 "normal." — one whip per word
  { id: 'city', a: 1693, b: 1796, set: 'street', light: 'day', cinf: 5,
    cam: [{ f: 1693, pos: [0.5, 9, 12], look: [0, 3, -40], fov: 52 }, { f: 1722, pos: [0.4, 3.2, 6], look: [-1, 2, -18], fov: 48, e: 'io' }, { f: 1736, pos: [-3.4, 1.6, -5.6], look: [-7.0, 1.5, -10.0], fov: 46, e: 'out' }, { f: 1745, pos: [-3.5, 1.6, -6.0], look: [-7.0, 1.5, -10.2], fov: 45 },
      { f: 1755, pos: [4.2, 1.6, 4.4], look: [7.0, 1.5, 0.6], fov: 44, e: 'out' }, { f: 1761, pos: [4.3, 1.6, 4.2], look: [7.0, 1.5, 0.5], fov: 43 }, { f: 1770, pos: [3.4, 1.3, -7.6], look: [6.0, 0.6, -11.0], fov: 46, e: 'out' }, { f: 1777, pos: [3.5, 1.3, -7.9], look: [6.0, 0.6, -11.0], fov: 45 },
      { f: 1786, pos: [-3.2, 1.7, -17.2], look: [-6.9, 1.4, -22.0], fov: 48, e: 'out' }, { f: 1796, pos: [-3.3, 1.7, -17.6], look: [-6.9, 1.4, -22.2], fov: 46, e: 'lin' }],
    focus: (f) => (f < 1730 ? [0, 1.6, -14] : f < 1750 ? [-7, 1.5, -10] : f < 1765 ? [7, 1.5, 0.6] : f < 1781 ? [6, 0.6, -11] : [-6.9, 1.4, -22]), world: () => ({ trash: true, day: 3 }),
    actors: (f) => { const L = [];
      const crowd = [['local1', -6.4, -9.2], ['local2', -7.2, -9.8], ['amelie', -6.0, -10.6], ['gaston', -7.6, -10.9], ['model', -6.8, -11.5], ['tour2', -7.9, -8.8], ['thief', -6.2, -12.2], ['mime', -7.4, -12.6]];
      crowd.forEach(([w, x, z], i) => L.push(A(w, x + 0.06 * Math.sin(f * 0.4 + i), SW, z + ((f / 30 * 0.6 + i) % 1.2) - 0.6, { id: w + 'c', expr: ['angry', 'bored', 'stern', 'angry', 'smirk', 'nervous', 'sly', 'bored'][i], walk: walkPhase(f / 30 * 0.6 + i * 0.3), L: 'hang', R: i % 2 ? 'hold' : 'hang', propR: i % 2 ? ['briefcase', 'baguette', 'map', 'phone'][i % 4] : null, roll: 4 * Math.sin(f * 0.3 + i) }, f, 40 + i)));
      L.push(A('waiter', 6.7, SW, 0.6, { expr: f > 1752 ? 'angry' : 'bored', L: 'cross', R: 'cross', headTilt: f > 1752 ? -12 : 0, look: f > 1752 ? 0.9 : 0 }, f, 8));
      L.push(A('hero', 7.5, SW, 1.4, { id: 'heroRude', expr: f > 1752 ? 'shock' : 'smile', L: 'hold', propL: 'menu', R: 'hang' }, f, 1));
      L.push(A('local2', -6.8, SW, -21.4, { id: 'l2n', expr: 'smile', L: 'hold', propL: 'baguette', R: 'hang', walk: walkPhase(f / 30) }, f, 50)); L.push(A('local1', -7.6, SW, -20.6, { id: 'l1n', expr: 'neutral', L: 'hold', propL: 'book', R: 'hang' }, f, 51));
      L.push(...passers(f, [['amelie', 2.0, -6, -1, 1.4, 8], ['tour3', -2.0, -20, 1, 1.0, 9], ['gaston', 1.5, -30, 1, 1.2, 10]].map((p) => [p[0], p[1], p[2], p[3], p[4], p[5], { id: p[0] + 'pp', expr: 'neutral' }])));
      return L; },
    fx: (f) => [...trashFX(f, [6.0, -11]), ...(f > 1760 && f < 1785 ? Array.from({ length: 3 }, (_, i) => { const a = f * 0.4 + i * 2; return { type: 'flybug', x: 6.0 + Math.cos(a) * 0.4, y: 1.0 + Math.sin(a * 1.3) * 0.2, z: -11 + Math.sin(a) * 0.4, s: 0.05, ry: -a }; }) : [])] },
  // 59.94 "And the cure doctors recommend" — prescription pad, scribble, STAMP
  { id: 'cure', a: 1796, b: 1842, set: 'office', light: 'office', cinf: 6,
    cam: [{ f: 1796, pos: [1.2, 1.6, 2.0], look: [0, 1.5, -1.8], fov: 48 }, { f: 1812, pos: [0.5, 1.6, 0.9], look: [0.02, 1.5, -1.8], fov: 42, e: 'out' }, { f: 1842, pos: [0.2, 1.6, 0.3], look: [0.0, 1.5, -1.8], fov: 35, e: 'lin' }],
    focus: [0, 1.5, -1.8], kicks: [{ f: 1831, a: 0.05 }],
    actors: (f) => [A('doctor', 0, 0, -1.85, { expr: pick(f, [[0, 'neutral'], [1818, 'smirk'], [1831, 'grin']]), L: arm(f, [[0, 'hold'], [1814, 'holdUp']]), propL: 'rx', R: arm(f, [[0, 'hang'], [1822, 'holdUp'], [1831, 'point']]), look: 0.1 }, f, 18)],
    fx: (f) => { const o = []; if (f >= 1831 && f < 1842) for (let i = 0; i < 5; i++) { const t = (f - 1831) / 11, a = i * 1.25; o.push({ type: 'puff', x: -0.35 + Math.cos(a) * t * 0.3, y: 1.6 + Math.sin(a) * t * 0.3, z: -1.55, s: 0.06 * (1 - t) + 0.01, col: '#ffffff' }); } return o; } },
  // 61.50 "Get on a plane home" — up the stairs with the suitcase
  { id: 'board', a: 1842, b: 1879, set: 'airport', light: 'day', cinf: 5,
    cam: [{ f: 1842, pos: [-38.0, 1.8, -4.2], look: [-32.8, 1.8, -10.9], fov: 46 }, { f: 1856, pos: [-35.8, 2.6, -4.9], look: [-30.6, 3.0, -10.9], fov: 44, e: 'out' }, { f: 1879, pos: [-33.0, 4.0, -6.0], look: [-27.8, 4.8, -10.9], fov: 42, e: 'lin' }],
    focus: (f) => heroStairs(f).slice(0, 3), world: () => ({ plane: { x: -25, y: 0, z: 0, pitch: 0 } }),
    actors: (f) => { const p = heroStairs(f); return [A('hero', p[0], p[1], p[2], { expr: pick(f, [[0, 'angry'], [1866, 'grin']]), walk: f < 1868 ? walkPhase((f - 1842) / 30 * 2.2) : null, L: arm(f, [[0, 'hang'], [1868, 'wave']]), R: 'hold', propR: 'suitcase' }, f, 1)]; },
    fx: () => [] },
  // 62.64 "and never come back" — takeoff: jet blast, the camera chases the plane into the sky
  { id: 'takeoff', a: 1879, b: 1913, set: 'airport', light: 'day', cinf: 2,
    cam: [{ f: 1879, pos: [34, 2.0, 0], look: [10, 3, -20], fov: 44 }, { f: 1913, pos: [30, 4, -60], look: [10, 22, -170], fov: 50, e: 'in' }],
    focus: (f) => planeTake(f).slice(0, 3), kicks: [{ f: 1882, a: 0.05 }], track: (f) => { const p = planeTake(f); return [p[0], p[1] + 3, p[2]]; },
    world: (f) => { const p = planeTake(f); return { plane: { x: p[0], y: p[1], z: p[2], pitch: p[3] }, noStairs: true }; },
    actors: () => [], fx: (f) => { const o = []; for (let i = 0; i < 12; i++) { const fe = f - i * 2; if (fe < 1879) continue; const p = planeTake(fe), t = (f - fe) / 24; o.push({ type: 'puff', x: p[0] + (i % 2 ? 6.5 : -6.5), y: p[1] + 1.3, z: p[2] + 4 + t * 6, s: 0.8 + t * 2.4, col: '#eeeeee', op: clamp(1 - t) }); } return o; } },
  // 63.82 "which city let YOU down the most?" 65.62 "Tell me in the comments" — the departures board flaps; the tourist points at YOU
  { id: 'which', a: 1913, b: 2004, set: 'airport', light: 'day', cinf: 6,
    cam: [{ f: 1913, pos: [-52.5, 6.3, -6.2], look: [-61.3, 6.2, -6], fov: 42 }, { f: 1930, pos: [-46.5, 2.6, -2.8], look: [-55, 2.6, -5.4], fov: 48, e: 'io' }, { f: 1944, pos: [-49.6, 1.7, -4.4], look: [-53.3, 1.6, -5.0], fov: 40, e: 'out' }, { f: 1975, pos: [-48.8, 1.75, -4.0], look: [-55, 2.4, -5.2], fov: 46, e: 'io' }, { f: 2004, pos: [-48.4, 1.8, -3.8], look: [-55, 2.5, -5.2], fov: 44, e: 'lin' }],
    focus: (f) => (f < 1925 ? [-61.3, 6.2, -6] : [-53.3, 1.6, -5]), kicks: [{ f: 1936, a: 0.05 }],
    world: (f) => ({ plane: { x: 60, y: 120, z: -400 + (f - 1913) * 2, pitch: 0.12 }, noStairs: true, flip: 1913, rows: [['PARIS', '✗  ANNULÉ'], ['ROME', '?'], ['LONDRES', '?'], ['NEW YORK', '?'], ['VOTRE VILLE', '?']] }),
    actors: (f) => [A('hero', -53.3, 0, -5.0, { expr: pick(f, [[0, 'think'], [1936, 'grin'], [1962, 'smile'], [1972, 'grin']]), L: arm(f, [[0, 'hang'], [1934, 'point'], [1966, 'hang']]), R: arm(f, [[0, 'hold'], [1966, 'point']]), propR: f < 1966 ? 'suitcase' : null, talk: talkAt(f, 1968, 1996, 2), look: f > 1934 ? 0 : -0.8, flip: false }, f, 1),
      A('pat1', -54.9, 0, -6.8, { expr: pick(f, [[0, 'nervous'], [1950, 'think']]), L: 'point', R: 'hang', look: -0.8 }, f, 4), A('tour3', -51.6, 0, -6.9, { expr: 'think', L: 'chin', R: 'hold', propR: 'map' }, f, 3),
      A('tour2', -55.8, 0, -4.2, { expr: pick(f, [[0, 'shock'], [1960, 'grin']]), L: 'holdUp', propL: 'camera', R: 'hang' }, f, 2), A('pat3', -50.9, 0, -3.6, { expr: 'beam', L: 'wave', R: 'hang' }, f, 6)],
    fx: (f) => { const o = []; if (f >= 1966) for (let i = 0; i < 3; i++) { const t = ((f - 1966) / 20 + i / 3) % 1; o.push({ type: 'ex', x: -52.4 + i * 0.25, y: 2.3 + t * 0.4, z: -4.7, s: 0.12 * Math.sin(t * Math.PI) + 0.02, rz: 0.2 }); } return o; } },
];

// ---------- motion paths ----------
function planeLand(f) { const t = (f - 459) / 30, z = 170 - t * 120 * Math.max(0.35, 1 - t * 0.12); const y = Math.max(0, (z - 22) * 0.16); return [10, y, z, y > 0.2 ? 0.07 : 0.02]; }
function planeTake(f) { const t = (f - 1879) / 30, z = 30 - (t * 30 + t * t * 55), y = Math.max(0, (-z - 40) * 0.28); return [10, y, z, y > 0 ? 0.2 : 0.03]; }
function heroStairs(f) { const p = clamp((f - 1842) / 26); return [-33.8 + 6.3 * p, 0.32 + 3.85 * p, -10.9]; }

// ---------- shared FX ----------
function rainFX(f, c) { const o = []; for (let i = 0; i < 90; i++) { const x = c[0] + (hash(i) - 0.5) * 12, z = c[2] + (hash(i + 99) - 0.5) * 12, h = 9, y = h - ((f * 0.55 + hash(i + 7) * h) % h); o.push({ type: 'rain', x, y: c[1] + y, z, s: [0.012, 0.55, 0.012], rz: 0.12, noink: true }); }
  for (let i = 0; i < 6; i++) { const t = ((f / 14) + hash(i + 3)) % 1; o.push({ type: 'ring', x: c[0] + (hash(i + 40) - 0.5) * 7, y: (c[0] + (hash(i + 40) - 0.5) * 7) ** 2 > 25 ? SW + 0.02 : 0.02, z: c[2] + (hash(i + 60) - 0.5) * 7, s: 0.12 + t * 0.4, rx: Math.PI / 2, op: 1 - t }); } return o; }
function splashFX(f, pts) { return pts.map(([x, y, z], i) => { const t = ((f / 12) + i * 0.37) % 1; return { type: 'ring', x, y: y + 0.02, z, s: 0.1 + t * 0.35, rx: Math.PI / 2, op: 1 - t }; }); }
function dripFX(f, p) { return [0, 1].map((i) => { const t = ((f / 15) + i * 0.5) % 1; return { type: 'drop', x: p[0] + (i ? 0.18 : -0.2), y: p[1] - t * 0.7, z: p[2], s: 0.05 }; }); }
function trashFX(f, p) { const o = []; for (let i = 0; i < 3; i++) { const t = ((f / 40) + i / 3) % 1; o.push({ type: 'paper', x: p[0] + 0.8 - t * 3, y: 0.3 + Math.abs(Math.sin(t * 8 + i)) * 0.5, z: p[1] + 1.2 + i * 0.4, s: [0.3, 0.3, 1], rx: t * 6, rz: t * 4 }); }
  for (let i = 0; i < 3; i++) { const a = f * 0.33 + i * 2.1; o.push({ type: 'flybug', x: p[0] + Math.cos(a) * 0.5, y: 1.0 + Math.sin(a * 1.6) * 0.2, z: p[1] + Math.sin(a) * 0.5, s: 0.05, ry: -a }); } return o; }

// ---------- dispatch ----------
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const mixAt = (f) => {
  const i = SHOTS.findIndex((s) => f >= s.a && f < s.b), S = SHOTS[Math.max(0, i)];
  const N = SHOTS[i + 1]; if (N && N.tin !== 'cut' && f >= N.a - 4) return { A: S, B: N, t: (f - (N.a - 4) + 0.5) / 8 };
  const P = SHOTS[i - 1]; if (P && S.tin !== 'cut' && f < S.a + 4) return { A: P, B: S, t: (f - (S.a - 4) + 0.5) / 8 };
  return { A: S, B: null, t: 0 };
};
const off = (S, list) => { const O = ORIG[S.set]; return list.map((a) => ({ ...a, x: a.x + O[0], y: (a.y || 0) + O[1], z: a.z + O[2], ground: a.ground != null ? a.ground + O[1] : undefined })); };
export const actorsFor = (S, f) => off(S, S.actors ? S.actors(f) : []);
export const fxFor = (S, f, cam) => off(S, S.fx ? S.fx(f, cam) : []);
export const worldFor = (S, f) => ({ day: 1, ...(S.world ? S.world(f) : {}) });
