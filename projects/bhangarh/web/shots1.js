// Shots 1: hook, the road, the entrance board, the market, the guide (frames 0-1647)
import { H, roadX, clamp, lerp, lerp3, R, sm, eo, ei, bk, hash, deg, sub, addv, norm, len, ck, orbitCam, camRight, toCam, cardPt, lk, arm, osc, mk, monkeyCard, sunCard, cowCard,
  burst, column, orbit, ringFx, popS, drift, bird, WD } from './helpers.js';

// ---------- shared places ----------
const BC = [7.2, 2.35, 15], BR = [Math.cos(-0.35), 0, -Math.sin(-0.35)], BN = [Math.sin(-0.35), 0, Math.cos(-0.35)]; // ASI board centre / right / normal
const bp = (u, y, d) => [BC[0] + BR[0] * u + BN[0] * d, y, BC[2] + BR[2] * u + BN[2] * d];
const rickOn = (z, f, o = {}) => { const x = roadX(z) + (o.dx || 0); const d = roadX(z + 0.5) - roadX(z - 0.5); return { x, y: H(x, z), z, ry: o.ry ?? Math.atan2(-d, -1), wheel: -z / 0.3, rx: Math.sin(f * 0.53) * 0.008 * (o.bump ?? 1), rz: Math.sin(f * 0.71) * 0.012 * (o.bump ?? 1) }; };
const rl = (Rk, lx, ly, lz) => [Rk.x + lx * Math.cos(Rk.ry) + lz * Math.sin(Rk.ry), Rk.y + ly, Rk.z - lx * Math.sin(Rk.ry) + lz * Math.cos(Rk.ry)];
const riders = (p, Rk, f, you = {}, drv = {}) => { const a = rl(Rk, 0, 0.91, -0.55), b = rl(Rk, 0, 0.95, 0.75);
  return [p('driver', b[0], b[2], { pose: 'sit', y: b[1], s: 0.82, expr: 'grin', L: 'hold', R: 'hold', blob: false, ...drv }), p('you', a[0], a[2], { pose: 'sit', y: a[1], s: 0.82, blob: false, ...you })]; };
const birdsAcross = (out, f, f0, o) => { for (let i = 0; i < (o.n || 4); i++) { const t = f - f0; out.push(bird(o.at[0] + o.v[0] * t + (hash(i) - 0.5) * 3, o.at[1] + o.v[1] * t + i * 0.5 + Math.sin(f * 0.2 + i) * 0.3, o.at[2] + o.v[2] * t + (hash(i + 9) - 0.5) * 3, Math.atan2(o.v[0], o.v[2]), o.s || 1.2)); } };
const BOOTH = (lx, lz) => [-8.5 + lx * Math.cos(0.4) + lz * Math.sin(0.4), 0, 16 - lx * Math.sin(0.4) + lz * Math.cos(0.4)];
const walkPh = (f, f0, sp) => (Math.max(0, f - f0) * sp / 1.25) % 1; // sp in m/frame
// free spot among the houses (computed once from the built world)
let SPOT = null, HOUSE = null, HOUSE2 = null;
const spot = () => { if (SPOT) return SPOT; const hs = WD().houses; let best = null, bs = -1;
  for (let x = 12; x <= 52; x += 2) for (let z = -88; z <= -12; z += 2) { let md = 1e9, cnt = 0; for (const h of hs) { const d = Math.hypot(h.x - x, h.z - z); md = Math.min(md, d); if (d < 22) cnt++; }
    if (md < 9.5) continue; if (cnt > bs) { bs = cnt; best = [x, z]; } }
  SPOT = best; // the house nearest the spot, for the facade + roof shots
  let hb = null, hd = 1e9; for (const h of hs) { const d = Math.hypot(h.x - best[0], h.z - best[1]); if (d < hd) { hd = d; hb = h; } } HOUSE = hb; return SPOT; };
const house = () => { if (!HOUSE2) { const hs = WD().houses; let bs = -1e9;
    for (const h of hs) { if (h.x < 8 || h.x > 34 || h.w < 4.2) continue; const n = [Math.sin(h.ry), 0, Math.cos(h.ry)]; let ok = 0;
      for (let k = 1; k <= 9; k++) { const p = [h.door[0] + n[0] * k, h.door[1] + n[2] * k]; if (Math.abs(H(p[0], p[1]) - h.y - 0.5) > 1.2) break; let clear = true;
        for (const o of hs) { if (o === h) continue; if (Math.hypot(o.x - p[0], o.z - p[1]) < Math.max(o.w, o.d) * 0.62 + 1.4) { clear = false; break; } } if (!clear) break; ok = k; }
      const sc = ok * 10 - Math.abs(h.x - 18) * 0.3 - Math.abs(h.z + 40) * 0.05; if (sc > bs) { bs = sc; HOUSE2 = h; } } }
  const h = HOUSE2, n = [Math.sin(h.ry), 0, Math.cos(h.ry)], t = [Math.cos(h.ry), 0, -Math.sin(h.ry)]; return { h, n, t, D: [h.door[0], h.y, h.door[1]], C: [h.x, h.y, h.z] }; };
export { BC, BR, BN, bp, rickOn, rl, riders, birdsAcross, walkPh, spot, house };

export const SHOTS1 = [
  // 1 "There's a fort in India" — fly-in over the ruined hill city at golden hour
  { id: 'hook', a: 0, light: 'golden', cam: ck(0, [[0, [36, 64, 122], [0, 20, -80], 48, -6], [44, [10, 30, 44], [0, 24, -100], 40, 3, 'easeOut']]),
    fx: (f, o) => { birdsAcross(o, f, 0, { at: [26, 44, 84], v: [-0.22, -0.05, -0.5], n: 5, s: 1.6 }); } },
  // 2 "where the government itself tells you" — ASI officer at the board, wagging a finger
  { id: 'officer', a: 43, light: 'golden', cam: ck(43, [[0, [3.2, 1.0, 22.5], [5.6, 1.7, 17.2], 40, -3], [50, [4.3, 1.25, 20.3], [5.6, 1.6, 17.0], 36, 2, 'easeOut']]),
    act: (f, T, c) => { const p = mk(T, f); const wag = f > 52;
      return [p('officer', 5.4, 17.4, { expr: f < 70 ? 'stern' : 'angry', talk: f > 78, L: 'holdUp', propL: 'stamp', R: wag ? osc(f, 'point', 'hip', 0.55) : 'hang', look: 0 }),
        monkeyCard(T, f, ...bp(1.5, 3.7, 0.05), { look: lk(c, bp(1.5, 3.7, 0), [5.4, 1.6, 17.4]), arm: 'scratch', expr: 'think', s: 0.9 })]; },
    fx: (f, o) => drift(o, f, { at: [5.0, 1.2, 19], n: 8, r: 3, c: ['#c9a24e', '#9a7a3a', '#d8b860'], s: 0.1, wind: 0.02 }) },
  // 3 "not to come in" — NOT AFTER DARK stamp slams onto the board
  { id: 'stamp', a: 92, light: 'golden', kicks: [[99, 1.4]], flashAt: [[99, 0.25, 6]],
    cam: ck(92, [[0, bp(-1.3, 2.1, 7.4), bp(-0.3, 2.3, 0), 40, 2], [20, bp(0.2, 2.3, 5.6), bp(0, 2.25, 0), 38, -2, 'easeOut']]),
    w: (f) => ({ stamp: { x: bp(0, 0, 0.07)[0], y: 2.3, z: bp(0, 0, 0.07)[2], ry: -0.35, rz: 0.12, s: 1 + 2.5 * (1 - ei(R(f, 93, 99))), a: lerp(0.3, 1, R(f, 93, 99)) } }),
    fx: (f, o) => { burst(o, f, 99, { at: bp(0, 2.3, 0.15), n: 14, type: 'dust', c: ['#d8c8b0', '#f4ecdc'], sp: 1.3, s: 0.07, up: 0.3, flat: true, dur: 16 }); } },
  // 4 "after dark" — the gate doors slam, darkness sweeps the fort, bats burst
  { id: 'dark', a: 112, light: 'dusk', kicks: [[125, 1.3]], L: (f, L) => { L.duskWave = lerp(0, 90, sm(R(f, 118, 137))); L.duskK = 0.8; },
    cam: ck(112, [[0, [3.6, 1.0, 24], [0, 4.0, 7], 44, 3], [24, [1.6, 1.8, 16.5], [0, 4.4, 7], 40, -2, 'easeOut']]),
    w: (f) => ({ doors: ei(R(f, 113, 125)), lock: R(f, 127, 131) }),
    act: (f, T) => { const p = mk(T, f); return [p('guard', -1.0, 5.0, { expr: 'stern', R: 'hold', L: 'hold', lean: -0.05 })]; },
    fx: (f, o) => { burst(o, f, 125, { at: [0, 0.3, 8.2], n: 16, type: 'puff', c: '#cdbfa8', sp: 2.2, s: 0.4, up: 0.4, flat: true, dur: 22 });
      for (let i = 0; i < 12; i++) { const t = (f - 126 - i * 0.6) / 22; if (t < 0 || t > 1) continue; o.push(bird((hash(i) - 0.5) * 14 * t + (hash(i + 3) - 0.5) * 2, 9 + t * (6 + hash(i + 5) * 6), 6 + t * 7 * hash(i + 8), hash(i) * 6, 0.8, 'bat')); } } },
  // 5 "Imagine you're on a road in India" — riding the auto, tracking alongside
  { id: 'ride', a: 137, light: 'day',
    cam: (f) => { const Rk = rickOn(452 - (f - 137) * 0.36, f); const t = sm(R(f, 137, 190)); const ang = lerp(1.45, 0.8, t);
      return { pos: rl(Rk, Math.sin(ang) * 6.0, 1.6 + 0.3 * t, Math.cos(ang) * 6.0), look: rl(Rk, 0, 1.1, -0.2), fov: 42, roll: lerp(-3, 2, t) }; },
    w: (f) => ({ rick: rickOn(452 - (f - 137) * 0.36, f) }),
    act: (f, T) => riders(mk(T, f), rickOn(452 - (f - 137) * 0.36, f), f, { expr: 'beam', R: osc(f, 'wave', 'up', 0.5), look: 0.3 }),
    fx: (f, o) => { const Rk = rickOn(452 - (f - 137) * 0.36, f); column(o, f, { at: rl(Rk, 0, 0.2, -1.6), n: 8, c: '#d8c8a8', h: 1.0, s: 0.3, sp: 0.06, drift: [0, 3], a: 0.5 }); } },
  // 6 "and the hills get quieter" — tiny auto on the lonely winding road
  { id: 'hills', a: 188, light: 'day', L: (f, L) => { L.gain = '#fff4e6'; },
    cam: (f) => { const z = 433.6 - (f - 188) * 0.36, t = sm(R(f, 188, 230)); return { pos: lerp3([46, 38, 404], [36, 44, 380], t), look: [roadX(z), 1.5, z - 6], fov: lerp(30, 38, t), roll: lerp(2, -2, t) }; },
    w: (f) => ({ rick: rickOn(433.6 - (f - 188) * 0.36, f) }),
    act: (f, T) => [cowCard(T, f, roadX(395) + 7, 395 - (f - 188) * 0.02, { walk: f * 0.03, flip: true })],
    fx: (f, o) => { birdsAcross(o, f, 188, { at: [roadX(412) + 9, 13, 408], v: [-0.16, 0.02, -0.1], n: 5, s: 1.8 }); } },
  // 7 "and your phone drops to one bar" — the phone insert, bars dropping
  { id: 'phone', a: 228, light: 'day', kicks: [[265, 0.6]],
    cam: (f) => { const Rk = rickOn(304 - (f - 228) * 0.05, f, { bump: 0.4 }); const t = sm(R(f, 228, 288)); return { pos: rl(Rk, lerp(2.0, 1.55, t), lerp(1.6, 1.55, t), lerp(1.0, 0.55, t)), look: rl(Rk, 0.15, 1.38, -0.4), fov: lerp(42, 38, t), roll: lerp(-4, 3, t) }; },
    w: (f, c) => { const Rk = rickOn(304 - (f - 228) * 0.05, f, { bump: 0.4 }); const p = rl(Rk, 0.4, 1.32, -0.12); const sh = f > 266 && f < 280 ? Math.sin(f * 2.1) * 0.12 : 0;
      return { rick: Rk, phone: { x: p[0], y: p[1], z: p[2], ry: Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]) + sh, rx: -0.2, rz: sh * 0.5, s: 2.6, screen: { bars: f < 242 ? 4 : f < 251 ? 3 : f < 259 ? 2 : 1, time: '3:12', map: true } } }; },
    act: (f, T) => riders(mk(T, f), rickOn(304 - (f - 228) * 0.05, f, { bump: 0.4 }), f, { expr: f < 259 ? 'smile' : 'nervous', R: 'hold', headTilt: 6, look: 0.3 }, { expr: 'neutral' }) },
  // 8 "Then you see it" — look up from the phone, shock
  { id: 'seeit', a: 287, light: 'day', kicks: [[301, 1.0]],
    cam: (f) => { const Rk = rickOn(165 + 2 * (1 - eo(R(f, 280, 300))), f, { bump: 0.2 }); const t = eo(R(f, 296, 306)); return { pos: rl(Rk, lerp(2.7, 1.8, t), lerp(1.55, 1.65, t), lerp(1.7, 0.9, t)), look: rl(Rk, 0, 1.5, -0.4), fov: lerp(42, 38, t), roll: lerp(3, -2, t) }; },
    w: (f) => ({ rick: rickOn(165 + 2 * (1 - eo(R(f, 280, 300))), f, { bump: 0.2 }) }),
    act: (f, T) => riders(mk(T, f), rickOn(165 + 2 * (1 - eo(R(f, 280, 300))), f, { bump: 0.2 }), f, { expr: f < 299 ? 'neutral' : 'shock', R: f < 299 ? 'hold' : 'hang', propR: f < 299 ? 'phone' : null, headTilt: f < 299 ? 6 : -4, look: -0.6, jump: f > 299 && f < 306 ? 0.04 : 0 }, { expr: f < 304 ? 'neutral' : 'shock', look: -0.5 }) },
  // 9 "a whole city of stone" — crane up from the auto: the city on the hill
  { id: 'reveal', a: 316, light: 'day', dof: () => ({ focus: 80, cinf: 0 }),
    cam: (f) => { const Rk = rickOn(165, f, { bump: 0 }); const t = eo(R(f, 316, 352)); return { pos: lerp3(rl(Rk, 0.8, 2.1, -2.2), rl(Rk, 2.4, 8.5, -13), t), look: lerp3([4, 14, -60], [0, 22, -85], t), fov: lerp(46, 36, t), roll: lerp(-3, 2, t) }; },
    w: (f) => ({ rick: rickOn(165, f, { bump: 0 }) }),
    act: (f, T) => riders(mk(T, f), rickOn(165, f, { bump: 0 }), f, { expr: 'shock', look: 0 }, { expr: 'shock' }),
    fx: (f, o) => { birdsAcross(o, f, 316, { at: [20, 16, 110], v: [-0.12, 0.05, -0.35], n: 5, s: 1.6 }); } },
  // 10 "climbing up the side of a mountain" — rush up the grand stairs
  { id: 'climb', a: 350, light: 'day',
    cam: ck(350, [[0, [0.4, 2.4, -47], [0, 5, -80], 46, -2], [46, [0.2, 24.5, -91], [0, 30, -118], 40, 3, 'smooth', [[0.4, 3.6, -57], [0.3, 11, -72]]]]),
    act: (f, T, c) => { const p = mk(T, f); const z1 = -66 - (f - 350) * 0.05, z2 = -73 - (f - 350) * 0.05;
      return [p('tourist2', 1.6, z1, { walk: walkPh(f, 350, 0.05), expr: 'grin', R: 'wave' }), p('dad', -1.7, z2, { walk: walkPh(f, 350, 0.05) + 0.3, expr: 'smile' }), p('kid', -0.9, z2 + 0.6, { walk: walkPh(f, 350, 0.05), expr: 'beam', R: 'up' }),
        monkeyCard(T, f, 4.9, H(4.9, -80) + 0.9, -80, { look: -0.5, arm: 'eat', expr: 'grin' })]; } },
  // 11 "with temples" — low orbit at the temple, flag flying
  { id: 'temples', a: 396, light: 'day',
    cam: ck(396, [[0, [-12.5, 1.4, -22.8], [-20, 6.0, -40], 46, 4], [26, [-25.5, 2.2, -23.4], [-20, 6.6, -40], 44, -3, 'easeOut']]),
    act: (f, T, c) => [monkeyCard(T, f, -18.6, 0.75, -30.6, { look: 0.4, arm: 'scratch', expr: 'neutral' })],
    fx: (f, o) => drift(o, f, { at: [-19, 2, -30], n: 10, r: 5, c: ['#f2a33a', '#e8c24e', '#d23b3b'], s: 0.12 }) },
  // 12 "markets" — fast dolly down the market street
  { id: 'markets', a: 420, light: 'day',
    cam: ck(420, [[0, [1.4, 1.6, -3], [0, 2.0, -40], 44, 2], [18, [0.6, 2.4, -17], [0, 2.4, -50], 40, -2, 'easeOut']]),
    act: (f, T) => { const p = mk(T, f); return [p('tourist2', -1.3, -24 + (f - 420) * 0.03, { walk: walkPh(f, 420, 0.03), expr: 'smile', R: 'holdUp', propR: 'camera' }), p('grandma', 1.7, -30, { walk: walkPh(f, 420, 0.02), expr: 'smile' })]; } },
  // 13 "gates" — rush at the main gate
  { id: 'gates', a: 437, light: 'day',
    cam: ck(437, [[0, [2.4, 1.0, 27], [0, 4.5, 5], 44, -4], [14, [0.6, 2.4, 14], [0, 5.0, 5], 40, 2, 'easeOut']]),
    fx: (f, o) => birdsAcross(o, f, 437, { at: [8, 12, 8], v: [-0.4, 0.05, 0.1], n: 4, s: 1.2 }) },
  // 14 "and a palace at the top" — crane up the palace face
  { id: 'palace', a: 451, light: 'day',
    cam: ck(451, [[0, [7, 21.6, -93], [0, 25, -112], 46, 3], [38, [3, 37, -86], [0, 36, -118], 40, -2, 'easeOut']]),
    act: (f, T) => { const p = mk(T, f); return [p('tourist2', 3.2, -103, { y: 20.4, expr: 'beam', R: osc(f, 'wave', 'up', 0.5), propL: 'camera', L: 'holdUp' }), monkeyCard(T, f, -2.5, 20.4, -102.4, { arm: 'scratch', look: 0.6 })]; } },
  // 15 "Not a single person lives in any of it" — POPULATION: 0, then the empty street
  { id: 'nobody', a: 489, light: 'day',
    cam: ck(489, [[0, [-1.4, 1.5, 2.2], [-5.2, 1.4, -1.2], 42, 3], [28, [-3.3, 1.6, 1.8], [-5.2, 1.55, -1.2], 38, -2, 'easeOut'], [56, [-1.2, 2.0, 1.4], [1.0, 2.2, -28], 44, 3, 'smooth']]),
    act: (f, T, c) => [monkeyCard(T, f, -5.2, 1.66, -1.25, { arm: f < 520 ? 'scratch' : 'point', expr: f < 520 ? 'think' : 'smirk', look: 0 })],
    fx: (f, o) => drift(o, f, { at: [-3, 1.0, -4], n: 12, r: 4, c: ['#c9a24e', '#9a7a3a', '#d8b860'], s: 0.13, wind: 0.025 }) },
  // 16 "At the entrance there's a board" — the auto pulls in, you hop out toward the board
  { id: 'arrive', a: 545, light: 'day',
    cam: ck(545, [[0, [10.0, 1.7, 22.5], [1.5, 1.3, 33], 42, 3], [51, [4.0, 1.9, 22.6], [6.4, 2.0, 15.6], 40, -2, 'smooth', [[8.0, 2.0, 23.5]]]]),
    w: (f) => ({ rick: { x: 1.0, y: 0, z: 24 + 20 * (1 - eo(R(f, 545, 576))), ry: Math.PI, wheel: -(24 + 20 * (1 - eo(R(f, 545, 576)))) / 0.3, rx: 0, rz: 0 } }),
    act: (f, T, c) => { const p = mk(T, f); const z = 24 + 20 * (1 - eo(R(f, 545, 576))); const Rk = { x: 1.0, y: 0, z, ry: Math.PI };
      const out = [p('driver', ...((q) => [q[0], q[2]])(rl(Rk, 0, 0, 0.75)), { pose: 'sit', y: 0.95, s: 0.82, expr: f > 580 ? 'grin' : 'neutral', R: f > 580 ? osc(f, 'wave', 'up', 0.5) : 'hold', L: 'hold', blob: false })];
      if (f < 578) { const a = rl(Rk, 0, 0.91, -0.55); out.push(p('you', a[0], a[2], { pose: 'sit', y: 0.91, s: 0.82, expr: 'grin', blob: false })); }
      else { const t = sm(R(f, 578, 600)); const a = lerp3(rl(Rk, 1.3, 0, -0.5), [5.0, 0, 18.6], t); out.push(p('you', a[0], a[2], { walk: walkPh(f, 578, 0.12), expr: 'smile', jump: f < 584 ? Math.sin((f - 578) / 6 * Math.PI) * 0.25 : 0, look: 0.6 })); }
      return out; } },
  // 17 "from the Archaeological Survey of India" — push onto the board's header
  { id: 'asi', a: 596, light: 'day', dof: (f, C) => ({ focus: 5.8, cinf: 2 }),
    cam: (f) => { const t = sm(R(f, 596, 651)); return { pos: bp(lerp(-1.7, -0.3, t), lerp(2.2, 2.6, t), lerp(6.6, 5.8, t)), look: bp(lerp(-0.9, 0.5, t), 2.9, 0), fov: 40, roll: lerp(-2, 2, t) }; },
    act: (f, T, c) => [monkeyCard(T, f, ...bp(0.9, 3.72, 0.05), { look: lk(c, bp(0.9, 3.7, 0), bp(-1.5, 3.1, 0)), arm: f < 622 ? 'scratch' : 'point', expr: f < 622 ? 'think' : 'smirk', s: 0.9 })] },
  // 18 "You expect opening hours" — the imagined OPEN sign pops out of your head
  { id: 'expect', a: 651, light: 'day',
    cam: (f) => { const t = sm(R(f, 651, 697)); return orbitCam([5.0, 1.55, 18.4], lerp(-0.5, 0.25, t), 3.1, 0.35, 42, lerp(-3, 3, t), 0.55); },
    w: (f, c) => { if (f < 672) return {}; const a = { x: 5.0, y: 0, z: 18.4 }; const p = cardPt(c, a, 0.95, 2.45); return { open95: { x: p[0], y: p[1] - 0.6, z: p[2], ry: Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]), rz: Math.sin(f * 0.15) * 0.06, s: 0.55 * popS(f, 673, 8) } }; },
    act: (f, T) => { const p = mk(T, f); return [p('you', 5.0, 18.4, { expr: f < 673 ? 'think' : 'smugsmile', R: 'chin', look: 0.7, headTilt: 5 })]; },
    fx: (f, o, c) => { const a = { x: 5.0, y: 0, z: 18.4 }; [[0.32, 1.95, 664], [0.55, 2.15, 667], [0.75, 2.35, 670]].forEach(([u, v, f0]) => { const s = popS(f, f0, 6); if (s > 0.01) { const p = cardPt(c, a, u, v); o.push({ type: 'puff', x: p[0], y: p[1], z: p[2], s: 0.07 * s + 0.01 * Math.sin(f * 0.3), c: '#ffffff' }); } }); } },
  // 19 "nine to five or something" — the dream sign, then you shrug
  { id: 'ninefive', a: 696, light: 'day',
    cam: (f) => { const P = signAt(); const d = norm(sub(P.cam, P.p)); const t = eo(R(f, 712, 745)); return { pos: lerp3(addv(P.p, d, 1.5), addv(addv(P.p, d, 4.4), [0, -0.35, 0]), t), look: lerp3(P.p, addv(P.p, [0, -0.6, 0]), t), fov: lerp(38, 44, t), roll: lerp(3, -2, t) }; },
    w: (f) => { const P = signAt(); const pulse = 1 + 0.18 * Math.max(Math.exp(-Math.max(0, f - 698) * 0.25) * (f >= 698), Math.exp(-Math.max(0, f - 709) * 0.25) * (f >= 709));
      return { open95: { x: P.p[0], y: P.p[1] - 0.6, z: P.p[2], ry: Math.atan2(P.cam[0] - P.p[0], P.cam[2] - P.p[2]), rz: Math.sin(f * 0.15) * 0.06, s: 0.55 * pulse } }; },
    act: (f, T) => { const p = mk(T, f); return [p('you', 5.0, 18.4, { expr: f < 716 ? 'beam' : 'smugsmile', L: f < 716 ? 'hang' : 'hip', R: f < 716 ? 'thumb' : 'hip', headTilt: f < 716 ? 0 : 10, look: 0.5 })]; },
    fx: (f, o) => { const P = signAt(); for (const f0 of [698, 709]) burst(o, f, f0, { at: P.p, n: 8, type: 'star', c: ['#ffd84a', '#ffffff'], sp: 1.1, s: 0.09, up: 0.2, dur: 14, face: true, flat: true }); } },
  // 20 "Instead it says entry before sunrise" — the camera reads the board word by word
  { id: 'sunrise', a: 744, light: 'day', hh: 0.6,
    cam: (f) => { const u = keyed(f, [[744, -2.0], [773, -1.15], [782, -0.25], [793, 0.8], [810, 1.25]]); const t = R(f, 744, 810); return { pos: bp(u, 2.05, lerp(4.6, 4.3, t)), look: bp(u, 2.0, 0), fov: 40, roll: lerp(-3, 2, t) }; },
    act: (f, T) => [],
    fx: (f, o) => { const k = eo(R(f, 791, 806)); if (f >= 790) { const p = bp(1.05, 1.82 + 0.4 * k, 0.25); o.push({ type: 'orb', x: p[0], y: p[1], z: p[2], s: 0.13 * k, c: '#ffd24a', a: 0.95 }); orbit(o, f, { at: p, n: 6, r: 0.26 * k, s: 0.04 * k, c: '#fff2a0' }); } } },
  // 21 "and after sunset is strictly prohibited" — down the board, the guard steps in
  { id: 'prohibited', a: 810, light: 'day', kicks: [[860, 1.3]],
    cam: (f) => { if (f < 846) { const t = sm(R(f, 810, 846)); return { pos: bp(lerp(-1.1, 0.7, t), 1.72, 4.4), look: bp(lerp(-1.1, 0.7, t), 1.7, 0), fov: 40, roll: lerp(-2, 2, t) }; }
      const t = eo(R(f, 846, 852)), t2 = sm(R(f, 856, 880)); const a = { pos: bp(lerp(0.7, -0.2, t), lerp(1.72, 1.34, t), lerp(4.4, 4.0, t)), look: bp(lerp(0.7, -0.2, t), lerp(1.7, 1.32, t), 0) };
      return { pos: lerp3(a.pos, [3.4, 1.8, 21.3], t2), look: lerp3(a.look, [6.0, 1.7, 15.8], t2), fov: lerp(40, 42, t2), roll: lerp(2, -3, t2) }; },
    act: (f, T) => { const p = mk(T, f); const t = sm(R(f, 838, 858)); const g = lerp3([2.0, 0, 19.5], [4.4, 0, 16.9], t);
      return f < 838 ? [] : [p('guard', g[0], g[2], { walk: t < 1 ? walkPh(f, 838, 0.1) : null, expr: 'stern', R: 'staff', propR: 'lathi', jump: f >= 858 && f < 864 ? -0.03 : 0 })]; },
    fx: (f, o) => { const s = popS(f, 860, 7); if (s > 0) { const p = bp(-0.1, 1.95, 0.35); o.push({ type: 'x', x: p[0], y: p[1], z: p[2], s: 1.5 * s, c: '#e03030', face: true }); }
      burst(o, f, 860, { at: [4.75, 0.05, 17.0], n: 8, type: 'dust', c: '#cdbfa8', sp: 0.7, s: 0.06, up: 0.2, flat: true, dur: 14 }); } },
  // 22 "It doesn't say 6 PM or 7" — 6 PM and 7 PM pop up and get crossed out
  { id: 'sixseven', a: 880, light: 'day', kicks: [[912, 0.8], [936, 0.8]],
    cam: ck(880, [[0, bp(-1.4, 2.0, 8.6), bp(-0.5, 2.1, 2.0), 40, -2], [63, bp(1.2, 2.2, 8.3), bp(0.5, 2.2, 2.0), 38, 3, 'smooth']]),
    w: (f, c) => { const o = {}; for (const [k, u, f0] of [['pm6', -0.7, 899], ['pm7', 0.7, 924]]) { const s = popS(f, f0, 7); if (s > 0) { const q = bp(u, 2.6 + Math.sin(f * 0.12 + u) * 0.06, 2.0); o[k] = { x: q[0], y: q[1], z: q[2], ry: Math.atan2(c.pos[0] - q[0], c.pos[2] - q[2]), rz: Math.sin(f * 0.1 + u) * 0.08, s }; } } return o; },
    act: (f, T, c) => { const p = mk(T, f); const me = bp(0, 0, 2.7); return [p('you', me[0], me[2], { expr: f < 912 ? 'think' : f < 936 ? 'shock' : 'nervous', look: f < 920 ? -0.8 : 0.8, R: 'chin', headTilt: f < 920 ? -6 : 6 })]; },
    fx: (f, o) => { for (const [u, f0] of [[-0.7, 912], [0.7, 936]]) { const s = popS(f, f0, 6); if (s > 0) { const q = bp(u, 2.6, 2.1); o.push({ type: 'x', x: q[0], y: q[1], z: q[2], s: 1.2 * s, c: '#e03030', face: true }); } } } },
  // 23 "It says sunset" — the sun sits low over the gate
  { id: 'sunset', a: 943, light: 'sunset', L: (f, L) => { L.az = 231; L.el = lerp(21, 18, R(f, 943, 976)); },
    cam: ck(943, [[0, [16, 1.6, 26], [0, 8, 6], 38, 2], [33, [20, 2.4, 31], [0, 9, 6], 44, -2, 'smooth']]),
    act: (f, T) => { const p = mk(T, f); return [p('you', 7.0, 17.5, { expr: 'neutral', look: -0.8, headTilt: -4 })]; },
    fx: (f, o) => birdsAcross(o, f, 943, { at: [-2, 15, -4], v: [0.1, 0.02, 0.14], n: 5, s: 1.4 }) },
  // 24 "as if the sun itself is the one locking the door" — the Sun, with a giant key, locks the gate
  { id: 'sunlock', a: 975, light: 'sunset', kicks: [[1033, 1.1]],
    cam: ck(975, [[0, [5.2, 1.1, 25.0], [-1.4, 3.4, 9], 42, -3], [40, [3.0, 1.3, 23.0], [-1.6, 3.4, 9], 40, 2, 'easeOut'], [73, [2.0, 1.4, 21.8], [-1.2, 3.5, 8.5], 38, 0, 'smooth']]),
    w: (f) => ({ doors: sm(R(f, 1000, 1030)), lock: R(f, 1032, 1037) }),
    act: (f, T) => [sunCard(T, f, -2.6, 0, 12.5, { s: 3.2, expr: f < 1033 ? 'smirk' : 'wink', arm: f < 1036 ? 'key' : 'wave', look: 0.4 })],
    fx: (f, o) => { ringFx(o, f, 1033, { at: [0, 3.6, 7.6], r0: 0.2, r1: 2.2, c: '#ffe27a', dur: 14, face: true }); orbit(o, f, { at: [-2.6, 2.4, 12.6], n: 8, r: 2.2, s: 0.09, c: '#ffe27a', sp: 0.05 }); } },
  // 25 "You laugh" — you crack up
  { id: 'laugh', a: 1047, light: 'day',
    cam: ck(1047, [[0, [3.3, 1.55, 16.4], [2.2, 1.55, 13.6], 38, -3], [22, [2.9, 1.62, 15.6], [2.2, 1.55, 13.6], 34, 3, 'easeOut']]),
    act: (f, T) => { const p = mk(T, f); return [p('you', 2.2, 13.6, { expr: 'laugh', L: 'hip', R: 'hip', jump: Math.abs(Math.sin(f * 0.55)) * 0.07, lean: -0.06 + Math.sin(f * 0.55) * 0.04, headTilt: 8 })]; } },
  // 26 "It's just a ruin" — you wave it off; behind you a stone drops off the gate
  { id: 'ruin', a: 1068, light: 'day',
    cam: ck(1068, [[0, [0.2, 1.1, 17.8], [3.0, 2.9, 11.0], 44, 2], [33, [0.6, 1.2, 17.0], [3.2, 3.3, 11.0], 44, -2, 'smooth']]),
    act: (f, T) => { const p = mk(T, f); return [p('you', 2.2, 13.6, { expr: 'smirk', R: osc(f, 'wave', 'hip', 0.6), look: -0.6 })]; },
    fx: (f, o) => { const t = ei(R(f, 1076, 1090)); if (f >= 1076 && f < 1091) o.push({ type: 'shard', x: 6.6, y: lerp(10.6, 0.35, t), z: 9.8, s: 0.35, c: '#c8a878', rx: f * 0.4, rz: f * 0.3 });
      burst(o, f, 1090, { at: [6.6, 0.2, 9.8], n: 12, type: 'puff', c: '#d8c8a8', sp: 1.4, s: 0.3, up: 0.4, flat: true }); } },
  // 27 "So you buy your ticket" — the ticket window
  { id: 'ticket', a: 1100, light: 'day',
    cam: ck(1100, [[0, addv(BOOTH(4.4, 7.0), [0, 1.6, 0]), addv(BOOTH(0.4, 1.6), [0, 1.45, 0]), 44, 3], [29, addv(BOOTH(3.6, 6.2), [0, 1.7, 0]), addv(BOOTH(0.5, 1.7), [0, 1.45, 0]), 44, -2, 'easeOut']]),
    act: (f, T) => { const p = mk(T, f); const a = BOOTH(0, 1.35), b = BOOTH(1.55, 2.3);
      return [p('officer', a[0], a[2], { expr: 'bored', R: f < 1119 ? 'hold' : 'hang', propR: f < 1119 ? 'ticket' : null, look: 0.6, talk: f > 1104 && f < 1116 }), p('you', b[0], b[2], { expr: f < 1119 ? 'smile' : 'beam', L: f < 1119 ? 'hang' : 'holdUp', propL: f < 1119 ? null : 'ticket', R: f < 1108 ? 'hold' : 'hang', look: -0.6 })]; },
    fx: (f, o) => { const t = (f - 1106) / 9; if (t >= 0 && t <= 1) { const A = addv(BOOTH(0.8, 2.4), [0, 1.2, 0]), B = addv(BOOTH(0.15, 1.5), [0, 1.1, 0]); const q = lerp3(A, B, t); o.push({ type: 'coin', x: q[0], y: q[1] + Math.sin(t * Math.PI) * 0.5, z: q[2], s: 0.07, c: '#f2c14e', rx: f * 0.6 }); } } },
  // 28 "and walk in" — through the gate
  { id: 'walkin', a: 1129, light: 'day',
    cam: ck(1129, [[0, [0.9, 1.6, 1.2], [0.2, 1.5, 12], 42, 2], [27, [0.7, 1.7, -2.4], [0.2, 1.6, 10], 40, -2, 'smooth']]),
    act: (f, T) => { const p = mk(T, f); const z = 11.6 - (f - 1129) * 0.12; return [p('you', 0.3, z, { walk: walkPh(f, 1129, 0.12), expr: 'beam', propL: 'ticket', L: 'holdUp' })]; },
    fx: (f, o) => birdsAcross(o, f, 1129, { at: [-6, 9, 4], v: [0.35, 0.03, -0.1], n: 4, s: 1.2 }) },
  // 29 "It's beautiful" — the market opens up, crane up
  { id: 'beautiful', a: 1155, light: 'day',
    cam: ck(1155, [[0, [0.9, 1.0, -8.6], [0, 1.6, -12], 40, -3], [33, [2.0, 4.6, -5.5], [0.2, 1.8, -19], 42, 3, 'easeOut']]),
    act: (f, T) => { const p = mk(T, f); return [p('you', 0.5, -12, { expr: 'beam', L: 'up', R: 'up', jump: f > 1160 && f < 1172 ? Math.sin((f - 1160) / 12 * Math.PI) * 0.3 : 0 })]; },
    fx: (f, o) => { orbit(o, f, { at: [0, 1.6, -12], n: 8, r: 1.0, s: 0.07, c: ['#ffd84a', '#ffffff'], sp: 0.09 }); birdsAcross(o, f, 1155, { at: [-6, 7, -18], v: [0.3, 0.02, 0.05], n: 5, s: 1.3 }); } },
  // 30 "There are rows of shops" — truck past the pillars
  { id: 'shops', a: 1187, light: 'day',
    cam: (f) => { const t = sm(R(f, 1187, 1229)); const z = lerp(-14, -27, t); return { pos: [1.8, 1.6, z], look: [-5.8, 1.4, z - 1.5], fov: 42, roll: lerp(-2, 3, t) }; },
    act: (f, T) => [monkeyCard(T, f, -4.4, 0.7, -21.6, { arm: 'eat', expr: 'grin', look: 0.6 })] },
  // 31 "with no roofs" — inside a shop, tilt up to open sky
  { id: 'noroof', a: 1228, light: 'day',
    cam: ck(1228, [[0, [-4.4, 1.8, -31.6], [-7.0, 2.2, -32.8], 42, -2], [24, [-4.3, 1.7, -31.4], [-6.9, 4.8, -32.6], 50, 6, 'easeOut']]),
    act: (f, T) => [monkeyCard(T, f, -7.5, 3.7, -32.4, { arm: f < 1240 ? 'hang' : 'point', expr: 'smirk', look: 0.8 })],
    fx: (f, o) => { birdsAcross(o, f, 1228, { at: [-9, 10, -30], v: [0.25, 0, -0.08], n: 3, s: 1.0 }); } },
  // 32 "and a long market street" — long lens, pulling back
  { id: 'street', a: 1251, light: 'day', dof: () => ({ focus: 16, cinf: 3 }),
    cam: ck(1251, [[0, [0.5, 2.0, -2.0], [0, 2.4, -60], 22, 1], [36, [0.7, 2.6, 4.5], [0, 2.6, -60], 26, -1, 'smooth']]),
    act: (f, T) => { const p = mk(T, f); return [p('you', 0.2, -13 - (f - 1251) * 0.08, { walk: walkPh(f, 1251, 0.08), expr: 'smile' }), p('tourist2', -1.6, -28, { walk: walkPh(f, 1251, 0.03), expr: 'grin' }), p('mom', 1.8, -36, { expr: 'smile', walk: walkPh(f, 1251, 0.03) })]; } },
  // 33 "where people once sold spices and silver" — dissolve into the busy past bazaar
  { id: 'bazaar', a: 1285, tr: 'dis', era: 'past', light: 'past',
    cam: ck(1285, [[0, [1.5, 1.8, -19.6], [-5.2, 1.3, -21.3], 40, -2], [35, [0.6, 1.7, -21.0], [-5.2, 1.3, -21.3], 36, 1, 'easeOut'], [71, [-0.6, 1.7, -17.0], [5.2, 1.3, -17.4], 38, 3, 'smooth']]),
    act: (f, T, c) => { const p = mk(T, f);
      return [p('seller', -6.4, -21.2, { y: 0.7, expr: f < 1318 ? 'grin' : 'laugh', R: osc(f, 'hold', 'up', 0.4), propR: 'fan', talk: f < 1316 }), p('villagerA', 6.5, -17.4, { y: 0.7, expr: 'smile', R: f < 1336 ? 'hold' : 'holdUp', propR: 'coin' }),
        p('villagerB', -1.2, -27 + (f - 1285) * 0.05, { walk: walkPh(f, 1285, 0.05), expr: 'smile', L: 'holdUp', propL: 'bundle' }), p('villagerC', 1.4, -10 - (f - 1285) * 0.04, { walk: walkPh(f, 1285, 0.04), expr: 'grin' }),
        cowCard(T, f, 3.0 - (f - 1285) * 0.03, -24.5, { walk: f * 0.03 })]; },
    fx: (f, o) => { burst(o, f, 1318, { at: [-4.9, 1.3, -21.4], n: 16, type: 'puff', c: ['#e0402a', '#f2b733', '#e86f2a', '#9a3a1a'], sp: 1.6, s: 0.22, up: 0.8, dur: 26 });
      burst(o, f, 1338, { at: [5.0, 1.4, -17.4], n: 9, type: 'coin', c: '#dfe4ea', sp: 1.1, s: 0.09, up: 1.0, grav: 1.2, dur: 22, shrink: true }); orbit(o, f, { at: [5.0, 1.4, -17.4], n: 5, r: 0.6, s: 0.05, c: '#ffffff' }); } },
  // 34 "Monkeys watch you from the walls" — monkeys track you down the street
  { id: 'monkeys', a: 1356, tr: 'dis', light: 'day',
    cam: ck(1356, [[0, [2.2, 0.9, -19.3], [-3.2, 3.0, -26.5], 42, -3], [49, [1.8, 1.0, -20.5], [-3.4, 3.2, -27], 40, 2, 'smooth']]),
    act: (f, T, c) => { const p = mk(T, f); const me = [-1.2, 1.5, -22 - (f - 1356) * 0.062];
      const M = [[-4.4, 3.7, -23.05, 'scratch'], [-4.6, 3.7, -26.85, 'eat'], [-5.6, 3.7, -30.65, 'hang']];
      return [p('you', me[0], me[2], { walk: walkPh(f, 1356, 0.062), expr: f < 1378 ? 'smile' : 'nervous', look: -0.7 }), ...M.map(([x, y, z, a], i) => monkeyCard(T, f, x, y, z, { arm: a, seed: 3 + i, look: lk(c, [x, y, z], me), expr: i === 1 ? 'grin' : 'smirk' }))]; } },
  // 35 "And everywhere you look are houses" — swirl around you among the houses
  { id: 'houses', a: 1404, light: 'day',
    cam: (f) => { const s = spot(); const t = sm(R(f, 1404, 1450)); const y = H(s[0], s[1]); return orbitCam([s[0], y + 1.5, s[1]], lerp(0, 2.7, t), 3.6, 0.7, 50, lerp(-5, 5, t), 0.1); },
    act: (f, T, c) => { const p = mk(T, f); const s = spot(); return [p('you', s[0], s[1], { expr: 'beam', look: Math.sin(f * 0.15) * 0.8, R: 'point' })]; },
    fx: (f, o) => { const s = spot(); drift(o, f, { at: [s[0], 2, s[1]], n: 10, r: 6, c: ['#c9a24e', '#9a7a3a'], s: 0.12 }); } },
  // 36 "that seem perfectly fine" — a sound house front, you give it a thumbs-up
  { id: 'fine', a: 1449, light: 'day',
    cam: (f) => { const { n, t, D } = house(); const k = eo(R(f, 1449, 1495)); const P = [D[0] + n[0] * lerp(8.0, 5.8, k) + t[0] * lerp(0.9, 0.3, k), 0, D[2] + n[2] * lerp(8.0, 5.8, k) + t[2] * lerp(0.9, 0.3, k)]; const g = H(D[0] + n[0] * 2.4, D[2] + n[2] * 2.4); P[1] = Math.max(H(P[0], P[2]) + 1.5, g + lerp(1.9, 1.7, k));
      return { pos: P, look: [D[0] + n[0] * 1.6 + t[0] * 0.4, g + 1.5, D[2] + n[2] * 1.6 + t[2] * 0.4], fov: 44, roll: lerp(3, -2, k) }; },
    act: (f, T) => { const p = mk(T, f); const { n, t, D } = house(); return [p('you', D[0] + n[0] * 2.6 + t[0] * 0.9, D[2] + n[2] * 2.6 + t[2] * 0.9, { expr: 'smile', R: 'thumb', headTilt: Math.sin(f * 0.4) * 8 })]; },
    fx: (f, o) => { const { n, t, D } = house(); burst(o, f, 1465, { at: [D[0] + n[0] * 2.6 + t[0] * 1.1, H(D[0] + n[0] * 2.4, D[2] + n[2] * 2.4) + 2.0, D[2] + n[2] * 2.6 + t[2] * 1.1], n: 7, type: 'star', c: ['#ffd84a', '#ffffff'], sp: 0.8, s: 0.08, face: true, dur: 16 }); } },
  // 37 "except none of them has a roof" — crane up: the house is open to the sky
  { id: 'roofless', a: 1495, light: 'day',
    cam: (f) => { const { h, n, t, D, C } = house(); const k = sm(R(f, 1495, 1546)); const g = H(D[0] + n[0] * 2.4, D[2] + n[2] * 2.4); const A = [D[0] + n[0] * 5.6 + t[0] * 0.8, Math.max(g + 1.7, H(D[0] + n[0] * 5.6, D[2] + n[2] * 5.6) + 1.5), D[2] + n[2] * 5.6 + t[2] * 0.8], B = [C[0] + n[0] * (h.d / 2 + 2.5), h.top + 9.0, C[2] + n[2] * (h.d / 2 + 2.5)];
      const k2 = eo(R(f, 1495, 1530)); return { pos: [lerp(A[0], B[0], k), lerp(A[1], B[1], k2), lerp(A[2], B[2], k)], look: lerp3([D[0], g + 1.6, D[2]], [C[0], h.floor + 1.0, C[2]], k), fov: lerp(40, 46, k), roll: lerp(-2, 4, k) }; },
    act: (f, T) => { const p = mk(T, f); const { h, n, t } = house(); const x = h.x - t[0] * h.w * 0.22 + n[0] * h.d * 0.1, z = h.z - t[2] * h.w * 0.22 + n[2] * h.d * 0.1;
      return [p('you', x, z, { y: h.floor, expr: f < 1506 ? 'think' : 'shock', headTilt: -10, L: f < 1515 ? 'hang' : 'up', R: f < 1515 ? 'hang' : 'up' })]; },
    fx: (f, o) => { const { h } = house(); birdsAcross(o, f, 1495, { at: [h.x - 8, h.top + 4, h.z + 2], v: [0.3, 0.02, -0.06], n: 3, s: 1.2 }); } },
  // 38 "A guide catches up with you" — the guide jogs in and taps your shoulder
  { id: 'guide', a: 1545, light: 'day',
    cam: ck(1545, [[0, [2.6, 1.6, -36.0], [0, 1.5, -28], 40, 2], [43, [2.9, 1.7, -37.4], [0, 1.6, -28], 42, -3, 'smooth']]),
    act: (f, T, c) => { const p = mk(T, f); const t = sm(R(f, 1548, 1572)); const g = lerp3([-1.4, 0, -20.5], [-0.8, 0, -29.4], t);
      return [p('guide', g[0], g[2], { walk: t < 1 ? walkPh(f, 1548, 0.36) : null, expr: 'grin', R: f > 1572 ? 'point' : 'hang', talk: f > 1576 }), p('you', 0.8, -30, { expr: f < 1575 ? 'neutral' : f < 1580 ? 'shock' : 'smile', look: f < 1574 ? 0.3 : -0.9, jump: f > 1574 && f < 1580 ? 0.06 : 0 })]; } },
  // 39 "You want to know why" — you ask
  { id: 'why', a: 1587, light: 'day', dof: (f) => ({ focus: 2.6, cinf: 9 }),
    cam: ck(1587, [[0, [-0.6, 1.7, -33.6], [0.8, 1.55, -30.0], 40, -3], [31, [0.1, 1.65, -32.2], [0.8, 1.55, -30.0], 36, 2, 'easeOut']]),
    act: (f, T) => { const p = mk(T, f); return [p('guide', -0.8, -29.4, { expr: 'smirk', R: 'hip' }), p('you', 0.8, -30, { expr: 'think', L: 'hip', R: arm('hip', 'up', R(f, 1592, 1600)), look: -0.6, headTilt: -8 })]; } },
  // 40 "He says" — the guide leans in, the light drops
  { id: 'hesays', a: 1618, light: 'day', L: (f, L) => { const t = R(f, 1618, 1647); L.hemi *= 1 - 0.25 * t; L.sunI *= 1 - 0.3 * t; L.vig = 0.2 + 0.25 * t; },
    cam: ck(1618, [[0, [-3.0, 1.75, -33.6], [-0.8, 1.5, -29.4], 40, 3], [30, [-2.0, 1.65, -32.4], [-0.8, 1.5, -29.4], 36, -2, 'easeOut']]),
    act: (f, T) => { const p = mk(T, f); return [p('guide', -0.8, -29.4, { expr: 'sly', L: arm('hang', 'up', R(f, 1622, 1628)), talk: f > 1623, lean: 0.06 })]; },
    fx: (f, o) => drift(o, f, { at: [-0.8, 1.2, -29.4], n: 10, r: 1.8, type: 'dust', c: '#e8dcc8', s: 0.03, wind: 0.02 }) },
];
// helpers that depend on the shot list
function keyed(f, K) { if (f <= K[0][0]) return K[0][1]; for (let i = 0; i < K.length - 1; i++) if (f <= K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], sm((f - K[i][0]) / (K[i + 1][0] - K[i][0]))); return K[K.length - 1][1]; }
let SIGN = null;
function signAt() { if (SIGN) return SIGN; const s18 = SHOTS1.find((s) => s.id === 'expect'); const c = s18.cam(695); const p = cardPt(c, { x: 5.0, y: 0, z: 18.4 }, 0.95, 2.45); SIGN = { p: [p[0], p[1], p[2]], cam: c.pos }; return SIGN; }
export { keyed };
