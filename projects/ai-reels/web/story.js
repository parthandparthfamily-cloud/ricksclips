// "Reel Factory" — shot plan timed to the supplied voiceover word timestamps (Raw/script.json, 30 fps). No Whisper.
// Words (frame): If 2 | you 5 | wanna 8 | learn 14 | how 20 | to 23 | make 26 | an 31 | animated 38 | reels 52 | like 62 | this 68 |
//                using 77 | an 84 | AI 89 | please 106 | check 115 | the 121 | comment 125 | for 135 | more 140 | details 146 (ends 159) | cut 168
// Action timeline (every clause = story action + camera move):
//  hook    0-37  "If you wanna learn how to make"  Tobi throws his hand up, a 3D light bulb pops on "learn", Rosa slams the clapper on "make"; fast push-in with roll
//  reels  38-75  "an animated reels like this"     whip to the projector: reels spin up on "reels", follow the film strip to the giant phone playing THIS video; Pip points, hearts fly on "like"
//  ai     76-104 "using an AI"                     orbit to the robot typing; on "AI" it spins to camera, star eyes, antenna lights, sparkles; Pip gasps
//  comm  105-139 "please check the comment"        whip back: a comment bubble springs out of the phone on "please", green check on "check", comments roll in on "comment"; Tobi + Mika run in
//  end   140-167 "for more details"                fast pull-back reveal: poppers fire confetti, DETAILS banner drops, arrow bounces, everyone cheers
import { M, camFromKeys, blinkAt, q, clamp, lerp, ramp } from './motion.js';
export const FPS = 30, TOTAL = 168, CS = 1.1;
export const SHOTS = [
  { id: 'hook', a: 0, b: 37 }, { id: 'reels', a: 38, b: 75 }, { id: 'ai', a: 76, b: 104 }, { id: 'comm', a: 105, b: 139 }, { id: 'end', a: 140, b: 167 },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- light (one bright loft-studio look; faces are unlit cards, never graded) ----------
export const LIGHTS = {
  studio: { az: 118, el: 50, sky: '#fff5e6', ground: '#b9926c', hemi: 1.45, sun: '#fff1da', sunI: 1.35, fog: '#e6f0fa', fogNear: 30, fogFar: 230,
    skyTop: '#3d8be0', skyHor: '#d4ebff', sat: 1.1, vig: 0.15, shadowExt: 7 },
};
export const lightFor = (S, f) => ({ ...LIGHTS.studio });

// ---------- camera: one continuous flight. Fast eased move into each composition, then drift with roll. ----------
const K = [
  { f: 0, pos: [-2.9, 2.5, 5.3], look: [-3.3, 1.05, -1.2], fov: 48, roll: -3 },
  { f: 12, ease: 'easeOut', pos: [-3.2, 1.62, 3.6], look: [-3.32, 1.36, -1.2], fov: 46, roll: 1.5 },          // push in on the hook
  { f: 37, pos: [-3.42, 1.58, 3.3], look: [-3.3, 1.38, -1.25], fov: 45, roll: -1 },
  { f: 48, ease: 'smooth', pos: [-0.75, 1.9, 0.15], look: [-0.55, 1.78, -2.0], fov: 40, roll: 2.5 },            // whip right onto the reels
  { f: 56, pos: [-0.5, 1.86, 0.05], look: [-0.35, 1.74, -2.0], fov: 39, roll: 1 },
  { f: 68, ease: 'smooth', pos: [1.75, 1.6, 1.9], look: [1.75, 1.25, -2.0], fov: 46, roll: -1.5, path: [[0.55, 1.6, 0.8]] }, // follow the strip, pull back to the phone
  { f: 76, pos: [1.85, 1.58, 1.75], look: [1.82, 1.27, -2.0], fov: 45.5, roll: 0.5 },
  { f: 88, ease: 'smooth', pos: [3.5, 1.5, 0.95], look: [3.05, 1.25, -2.4], fov: 46, roll: 1.5, path: [[2.85, 1.62, 1.75]] }, // orbit to the robot
  { f: 95, ease: 'easeOut', pos: [3.38, 1.5, 0.3], look: [3.18, 1.32, -2.5], fov: 46, roll: -1 },              // punch in on "AI"
  { f: 104, pos: [3.36, 1.49, 0.2], look: [3.18, 1.34, -2.5], fov: 45.5, roll: 1.5 },
  { f: 113, ease: 'smooth', pos: [1.0, 1.72, 2.6], look: [1.2, 1.72, -1.6], fov: 48, roll: -1 },               // whip back to the phone
  { f: 124, pos: [1.08, 1.76, 2.4], look: [1.22, 1.76, -1.6], fov: 47, roll: 1 },
  { f: 134, ease: 'easeOut', pos: [1.1, 1.92, 1.75], look: [1.14, 1.95, -1.5], fov: 46, roll: -1.5 },            // push to the comment
  { f: 140, pos: [1.11, 1.93, 1.65], look: [1.15, 1.96, -1.5], fov: 45.5, roll: -1 },
  { f: 153, ease: 'easeOut', pos: [0.85, 2.2, 4.0], look: [1.2, 1.4, -1.6], fov: 50, roll: 2 },                // pull-back reveal
  { f: 167, pos: [0.8, 2.25, 4.25], look: [1.2, 1.42, -1.6], fov: 50.5, roll: -1 },
];
const KICKS = [{ f: 26, a: 0.025 }, { f: 89, a: 0.03 }, { f: 115, a: 0.02 }, { f: 141, a: 0.025 }];
export const camAt = (f) => {
  const c = camFromKeys(K, f, { creep: 0, kicks: KICKS });
  // subtle handheld noise (1-2 px feel)
  c.look = [c.look[0] + 0.006 * Math.sin(f * 0.37) + 0.003 * Math.sin(f * 0.91), c.look[1] + 0.005 * Math.sin(f * 0.29 + 1) + 0.003 * Math.sin(f * 0.83), c.look[2]];
  c.roll = (c.roll || 0) + 0.25 * Math.sin(f * 0.13);
  c.flash = 0;
  return c;
};
// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const C = camAt(f);
  if (f < 40) return { focus: dist(C.pos, [-3.45, 1.3, -0.5]), cinf: 5 };
  if (f < 58) return { focus: dist(C.pos, [-0.6, 1.9, -2.1]), cinf: 7 };
  if (f < 78) return { focus: dist(C.pos, [1.9, 1.4, -2.0]), cinf: lerp(7, 6, ramp(f, 58, 68)) };
  if (f < 108) return { focus: dist(C.pos, [3.3, 1.5, -2.5]), cinf: 6 };
  if (f < 141) return { focus: dist(C.pos, [1.2, 1.8, -1.5]), cinf: 6 };
  return { focus: dist(C.pos, [1.0, 1.4, -1.5]), cinf: lerp(6, 4, ramp(f, 141, 153)) };
};

// ---------- helpers for acting ----------
const pick = (f, tl) => { let v = tl[0][1]; for (const [k, x] of tl) if (f >= k) v = x; return v; };
// arm timeline [[frame, pose], ...] with a quick eased blend (6 f) into each new pose; blends stay continuous (q to 0.02)
const arm = (f, tl, d = 6) => { let i = 0; for (let k = 0; k < tl.length; k++) if (f >= tl[k][0]) i = k; if (i === 0) return tl[0][1];
  const t = M.easeOut((f - tl[i][0]) / d); return t >= 1 ? tl[i][1] : { a: tl[i - 1][1], b: tl[i][1], t: q(t, 2) }; };
// hand end points of rick.js ARM poses (adult, rick units, right arm s=+1)
const HAND = { hang: [78, -290], hip: [64, -330], wave: [128, -550], up: [100, -590], point: [186, -446], hold: [36, -362], holdUp: [100, -430], staff: [100, -384], thumb: [136, -446] };
const handAt = (p, s = 1) => { const h = (n) => HAND[n] || HAND.hang; if (typeof p === 'string') return [s * h(p)[0], h(p)[1]]; const A = h(p.a), B = h(p.b); return [s * lerp(A[0], B[0], p.t), lerp(A[1], B[1], p.t)]; };
const sway = (f, seed) => ({ headTilt: q(2.2 * Math.sin((f + seed * 5) * 0.06 + 1) + 1.2 * Math.sin((f + seed * 3) * 0.17), 2) });
const walkTo = (f, f0, f1, a, b) => { const t = clamp((f - f0) / (f1 - f0)), e = M.smooth(t); return { x: lerp(a[0], b[0], e), z: lerp(a[1], b[1], e), walking: t > 0 && t < 1, ph: q(((f - f0) / 10) % 1, 2) }; };
const jump = (f, f0, h = 0.22, d = 14) => { const t = (f - f0) / d; return t > 0 && t < 1 ? h * 4 * t * (1 - t) : 0; };

const ROLES = {};
const actor = (T, id, who, opts, pos, extra = {}) => ({
  id, key: who + JSON.stringify(opts), x: pos[0], y: pos[1] || 0, z: pos[2], s: 1, ...extra,
  draw: (g) => { g.save(); g.translate(300, 975); g.scale(CS, CS); T.rick(g, T.ROSTER[who], opts); g.restore(); },
});

// ---------- actors (2D cards) ----------
export const actorsAt = (f, T) => {
  const out = [];
  // TOBI — the learner ("you"): hand shoots up on "wanna", light bulb on "learn", flinches at the clap, then runs to the comment and cheers
  if (f <= 60) {
    const expr = pick(f, [[0, 'grin'], [8, 'beam'], [14, 'shock'], [20, 'grin'], [27, 'laugh'], [33, 'grin']]);
    const R = arm(f, [[0, 'hold'], [8, 'wave']], 5), L = arm(f, [[0, 'hang'], [8, 'hold']]);
    const sq = f >= 26 && f < 31 ? q(0.05 * Math.sin((f - 26) / 5 * Math.PI), 2) : 0;
    out.push(actor(T, 'tobi', 'tobi', { expr, R, L, propR: f < 8 ? 'notebook' : null, propL: f >= 8 ? 'notebook' : null, look: f < 14 ? 0.25 : f < 26 ? 0 : -0.5, blink: blinkAt(f, 3), squash: sq, ...sway(f, 3) }, [-3.45, 0, -0.45]));
  } else if (f >= 104) {
    const w = walkTo(f, 106, 124, [-0.75, -0.95], [0.95, -1.05]);
    const expr = pick(f, [[0, 'grin'], [115, 'shock'], [121, 'beam'], [140, 'laugh'], [152, 'beam'], [160, 'laugh']]);
    const R = arm(f, [[0, 'hang'], [125, { a: 'point', b: 'up', t: 0.45 }], [141, 'up']]), L = arm(f, [[0, 'hang'], [141, 'up']]);
    const y = jump(f, 142) + jump(f, 155, 0.18);
    out.push(actor(T, 'tobi', 'tobi', { expr, R, L, walk: w.walking ? w.ph : null, look: 0.5, blink: blinkAt(f, 3), ...sway(f, 3) }, [w.x, y, w.z]));
  }
  // MIKA — note-taker: pencil, then thinks, then shocked at the clap; later runs in to read the comments
  if (f <= 60) {
    const expr = pick(f, [[0, 'smile'], [14, 'think'], [26, 'shock'], [31, 'laugh']]);
    const R = arm(f, [[0, 'hang'], [14, 'hang']]), L = arm(f, [[0, 'hold'], [14, 'chin'], [26, 'up']]);
    out.push(actor(T, 'mika', 'mika', { expr, L, R, propL: f < 14 ? 'pencil' : null, look: f < 26 ? -0.5 : -0.3, blink: blinkAt(f, 7), ...sway(f, 7) }, [-2.85, 0, -1.0]));
  } else if (f >= 136) {
    const w = walkTo(f, 136, 150, [-1.0, -1.7], [0.4, -1.7]);
    const expr = pick(f, [[0, 'smile'], [116, 'shock'], [126, 'grin'], [141, 'beam'], [156, 'laugh']]);
    const L = arm(f, [[0, 'hang'], [126, 'wave'], [141, 'up']]), R = arm(f, [[0, 'hold'], [141, 'up']]);
    out.push(actor(T, 'mika', 'mika', { expr, L, R, propR: f < 141 ? 'pencil' : null, walk: w.walking ? w.ph : null, look: 0.55, blink: blinkAt(f, 7), ...sway(f, 7) }, [w.x, jump(f, 147, 0.15), w.z]));
  }
  // OLLIE — bored on his phone until the bulb pops, then cheers; runs in at the finale
  if (f <= 60) {
    const expr = pick(f, [[0, 'bored'], [14, 'shock'], [22, 'grin'], [27, 'laugh']]);
    const R = arm(f, [[0, 'hold'], [27, 'up']]), L = arm(f, [[0, 'hip'], [27, 'up']]);
    out.push(actor(T, 'ollie', 'ollie', { expr, R, L, propR: f < 27 ? 'phone' : null, look: f < 14 ? 0 : 0.4, blink: blinkAt(f, 11), ...sway(f, 11) }, [-2.38, 0, -2.1]));
  } else if (f >= 136) {
    const w = walkTo(f, 136, 150, [-0.95, -0.85], [0.2, -0.85]);
    out.push(actor(T, 'ollie', 'ollie', { expr: pick(f, [[0, 'grin'], [150, 'laugh']]), L: arm(f, [[0, 'wave'], [150, 'up']]), R: arm(f, [[0, 'hang'], [150, 'up']]), walk: w.walking ? w.ph : null, look: 0.4, blink: blinkAt(f, 11), ...sway(f, 11) }, [w.x, jump(f, 152, 0.2), w.z]));
  }
  // ROSA — the animator/teacher: points at the board, raises the clapper and SLAMS it on "make"; later reacts to the bubble
  if (f <= 60) {
    const expr = pick(f, [[0, 'smugsmile'], [16, 'grin'], [26, 'beam'], [32, 'wink']]);
    const R = arm(f, [[0, 'point'], [16, 'hip']]), L = arm(f, [[0, 'hold'], [17, 'holdUp']], 7);
    out.push(actor(T, 'rosa', 'rosa', { expr, L, R, look: f < 16 ? 0.6 : 0.4, blink: blinkAt(f, 5), ...sway(f, 5) }, [-4.3, 0, -2.4]));
  } else if (f >= 105) {
    const expr = pick(f, [[0, 'smile'], [107, 'shock'], [118, 'grin'], [141, 'laugh'], [158, 'beam']]);
    const L = arm(f, [[0, 'hang'], [118, 'thumb'], [141, 'up']]), R = arm(f, [[0, 'hang'], [141, 'wave']]);
    out.push(actor(T, 'rosa', 'rosa', { expr, L, R, look: 0.3, blink: blinkAt(f, 5), ...sway(f, 5) }, [1.6, jump(f, 150, 0.16), -1.95]));
  }
  // PIP — crew: points at the phone on "this", walks to the robot, gasps on "AI", cheers at the end
  {
    let x = 2.45, z = -1.55, walk = null;
    if (f >= 76 && f < 140) { const w = walkTo(f, 74, 88, [2.45, -1.55], [2.95, -2.0]); x = w.x; z = w.z; walk = w.walking ? w.ph : null; }
    if (f >= 140) { x = 2.3; z = -1.75; }
    const expr = pick(f, [[0, 'smirk'], [60, 'grin'], [68, 'wink'], [76, 'grin'], [89, 'shock'], [96, 'laugh'], [140, 'laugh'], [154, 'beam']]);
    const L = arm(f, [[0, 'hip'], [59, 'point'], [76, 'hang'], [89, 'up'], [97, 'thumb'], [140, 'up']]);
    const R = arm(f, [[0, 'hang'], [66, 'thumb'], [76, 'hang'], [89, 'up'], [97, 'hip'], [140, 'wave']]);
    out.push(actor(T, 'pip', 'pip', { expr, L, R, walk, look: f < 76 ? -0.6 : f < 140 ? 0.2 : -0.3, blink: blinkAt(f, 9), ...sway(f, 9) }, [x, jump(f, 144, 0.2), z]));
  }
  return out;
};

// ---------- world state (3D props + FX timing) ----------
const spring = (t, freq = 2.0, damp = 6) => t <= 0 ? 0 : 1 - Math.exp(-damp * t) * Math.cos(freq * 2 * Math.PI * t);
const reelSpeed = (f) => 0.09 + 0.3 * M.smooth(ramp(f, 50, 58));
const INTEG = []; { let a = 0, s = 0; for (let f = 0; f <= TOTAL + 2; f++) { INTEG.push([a, s]); a += reelSpeed(f); s += reelSpeed(f) * 0.18; } }
export const worldAt = (f) => {
  const W = { reelSpin: INTEG[f][0], strip: INTEG[f][1] };
  // light bulb over Tobi on "learn"
  if (f >= 14 && f <= 60) W.bulb = { pos: [-3.0, 2.13 + 0.02 * Math.sin(f * 0.2), -0.5], s: spring((f - 14) / 30, 2.4, 7) };
  // the clapperboard: raised from frame 17, open, slammed shut on "make" (26)
  if (f <= 60) {
    const tl = [[0, 'hold'], [17, 'holdUp']]; let p = arm(f, tl, 7); const h = handAt(p, -1);
    const open = f < 18 ? 0.12 : f < 24 ? 0.12 + 0.5 * M.easeOut((f - 18) / 5) : f < 26 ? 0.62 : f < 28 ? 0.62 * (1 - (f - 26) / 2) : 0;
    W.clap = { id: 'rosa', ux: h[0] * CS - 18, uy: -h[1] * CS + 62, open, tilt: f >= 26 && f < 32 ? 0.12 * Math.sin((f - 26) * 1.6) : 0.05 };
  }
  W.starsT = (f - 26) / 30;
  // phone screen heart + flying 3D hearts on "like"
  W.like = f >= 62 ? Math.max(0.0001, 1 - (f - 62) / 15) : 0;
  W.heartsT = f >= 62 && f < 110 ? (f - 62) / 30 : null;
  // robot
  const ai = f >= 89;
  W.robot = { face: !ai ? 'type' : f < 98 ? 'star' : 'happy', blink: !ai && blinkAt(f, 13) > 0, typing: !ai, wave: f >= 98, cheer: ai && f < 98,
    yaw: ai ? lerp(0.55, -0.08, spring((f - 89) / 30, 1.6, 7)) : 0.55 + 0.05 * Math.sin(f * 0.3), tilt: ai ? 0 : 0.12, roll: ai ? 0.08 * Math.sin(f * 0.25) : 0.03 * Math.sin(f * 0.4),
    glow: ai ? 1 : 0, done: ai, lift: ai && f < 104 ? 0.12 * Math.max(0, Math.sin((f - 89) / 15 * Math.PI)) : 0 };
  W.sparkT = (f - 89) / 30;
  // comment bubble
  if (f >= 106) {
    const t = (f - 106) / 30, s = spring(t, 1.8, 6.5), from = [1.6, 1.55, -2.28], to = [1.36, 2.2, -1.55], e = M.easeOut(clamp(t / 0.4));
    W.bubble = { pos: [lerp(from[0], to[0], e), lerp(from[1], to[1], e) + 0.03 * Math.sin(f * 0.15), lerp(from[2], to[2], e)], s: 0.15 + 0.85 * s, yaw: 0.12 + 0.05 * Math.sin(f * 0.09), roll: 0.04 * Math.sin(f * 0.11),
      dots: f < 115, check: f >= 115 ? spring((f - 115) / 30, 2.4, 7) : 0, ringT: (f - 115) / 30, rows: f < 116 ? 0 : f < 125 ? 1 : f < 132 ? 2 : 3 };
    if (f >= 125 && f < 131) W.bubble.s *= 1 + 0.06 * Math.sin((f - 125) / 6 * Math.PI);
  }
  // finale
  W.confT = f >= 136 ? (f - 141) / 30 : null;
  W.banner = f >= 140 ? spring((f - 140) / 30, 1.6, 5.5) : null;
  if (f >= 146) W.arrow = { pos: [2.25, 2.3 + 0.09 * Math.abs(Math.sin((f - 146) * 0.3)), -1.45], s: spring((f - 146) / 30, 2.2, 6), yaw: 0.2 * Math.sin(f * 0.12) };
  return W;
};
