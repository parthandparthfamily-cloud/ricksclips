// Ghost Flights — word-by-word shot list. Every clause: a story action + a camera move. Times are absolute seconds (script.json).
import { A, hand, burst, rain, swirl, arc, sparkle, R, S as SS, EO, BK, on, pulse, wob, lerp, lerp3, clamp, M, q } from './kit.js';
import { ROWZ, SEATX_E, SEATX_B } from './set_cabin.js';
import { JB } from './set_apron.js';
import { CITY } from './set_ops.js';
import { CAST } from './cast.js';

export const SH = [];
const shot = (t0, set, light, d) => SH.push({ t0, set, light, id: 's' + SH.length, ...d });
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const ex = (k, v) => ({ [k]: v });
const LEFT = [-1, 0], RIGHT = [1, 0], UP = [0, 1], DOWN = [0, -1], IN = [0.6, 0.6], OUT = [-0.6, -0.6];
// desk (ops) local -> world
const DK = (lx, ly, lz) => [6 + 0.8776 * lx - 0.4794 * lz, ly, 4.5 + 0.4794 * lx + 0.8776 * lz];
const CPG = [0, 3.2, 24];          // ground cockpit origin (faces +z, runway ahead)
const CPA = [300, 0, 0];           // in-flight cockpit origin
const cg = (x, y, z) => [CPG[0] + x, CPG[1] + y, CPG[2] + z], ca = (x, y, z) => [CPA[0] + x, CPA[1] + y, CPA[2] + z];
const ez = (r) => ROWZ(r);
const walkPh = (t, t0, sp = 1.1, stride = 0.75) => ((Math.max(0, t - t0) * sp) / (2 * stride)) % 1;

// ============ 0.00 HOOK: snowy dawn takeoff roars past, marshal waves ============
shot(0, 'apron', 'apron', {
  cam: (t) => { const u = M.smooth(clamp(t / 1.42)); return { pos: [4.2 + 0.6 * u, 1.75 + 0.35 * u, 21.4 + 0.5 * u], look: [3 + 11 * u, 3.4 + 1.2 * u, 50], fov: 56, roll: -5 + 9 * u }; },
  w: (t) => ({ rw: { x: -25 + t * 50, z: 50, pitch: 0.12 * SS(t, 0.9, 1.4), y: 5 * SS(t, 0.95, 1.6) ** 2 }, wind: [6, 0, 2], clock: 6 }),
  act: (t, f) => [A('bodo', f, 4.6, 0, 24.6, { expr: t < 0.55 ? 'grin' : 'shock', L: 'up', R: (t * 4 | 0) % 2 ? 'up' : 'wave', propL: 'wand', propR: 'wand', look: t > 0.6 ? 1 : -1 }, { s: 1 + 0.05 * pulse(t, 0.55, 0.3) })],
  fx: (t) => [...burst(t, 0.75, [-25 + 0.75 * 50 - 8, 0.5, 50], 10, 'puff', { v: 5, up: 1.5, g: 0, s: 2.2, life: 1.2, fade: true, seed: 4 })],
});
// 1.40 "fly planes" — cruising over the cloud sea
shot(1.38, 'sky', 'sky', {
  cam: [[1.38, [-26, 6, 30], [0, 2, 0], 48, -8], [2.2, [-20, 3, 14], [0, 3, -4], 44, 6, 'easeOut']],
  w: (t) => ({ speed: 80, pl: { bank: -0.1 + 0.1 * SS(t, 1.4, 2.2) } }),
});
// 2.20 "with almost nobody on them" — cabin push: empty rows, one sleepy passenger, crew waves
shot(2.18, 'cabin', 'cabin', {
  cam: [[2.18, [0.25, 1.75, 1.0], [0, 0.9, 16], 52, 2], [3.55, [0.0, 1.45, 6.6], [-1.3, 0.85, 13], 46, -3, 'easeOut']],
  w: () => ({ cabinView: 'air' }),
  act: (t, f) => [A('sleepy', f, -1.66, 0, ez(12), { pose: 'sit', expr: 'sleepy', L: 'hang', R: 'hang', headTilt: 14 }),
    A('lena', f, 0.15, 0, ez(15), { expr: 'grin', L: 'hang', R: t > 2.6 ? (t % 0.5 < 0.25 ? 'wave' : 'up') : 'hip' })],
  fx: (t) => [...[0, 1, 2].map((i) => ({ t: 'zz', p: [-1.6 + 0.12 * i, 1.55 + ((t * 0.5 + i * 0.33) % 1) * 0.5, ez(12) - 0.1], face: true, s: 0.8 - 0.15 * i }))],
});
// 3.56 "Not by accident." — ops room: Rosa wags a finger over the ghost-plane map
shot(3.56, 'ops', 'ops', {
  cam: [[3.56, [2.4, 2.3, 2.6], [0.6, 1.4, -3.9], 50, 6], [4.66, [1.6, 1.85, 1.4], [0.6, 1.35, -3.9], 44, -2, 'easeOut']],
  w: (t) => ({ ghosts: 60, flights: 1204 }),
  act: (t, f) => [A('rosa', f, 0.6, 0, -3.9, { expr: 'smirk', L: 'hip', R: (t * 4 | 0) % 2 ? 'point' : 'up', look: -1 })],
});
// 4.66 "On purpose." — STAMP: APPROVED on PASSENGERS: 0, Rosa winks
shot(4.64, 'ops', 'ops', {
  cam: [[4.64, DK(0.55, 2.05, 1.75), DK(0.05, 1.3, -0.35), 50, -10], [5.45, DK(0.3, 1.8, 1.3), DK(0.0, 1.25, -0.35), 46, 3, 'easeOut']],
  kicks: [[4.98, 0.35]],
  w: (t) => ({ stamp: t < 4.9 ? SS(t, 4.64, 4.9) : 1 - SS(t, 5.1, 5.45), stamped: t > 4.94, ghosts: 30 }),
  act: (t, f) => [A('rosa', f, ...DK(0.15, 0, -0.85), { expr: t > 5.05 ? 'wink' : 'stern', L: 'hip', R: 'holdUp' })],
  fx: (t) => [...burst(t, 4.95, DK(0, 0.98, 0.1), 8, 'spark', { v: 1.2, up: 1.5, g: -3, s: 0.6, life: 0.6, face: true, noink: true }), ...(on(t, 4.95, 5.3) ? [{ t: 'ring', p: DK(0, 0.99, 0.1), r: [PI / 2, 0, 0], s: 0.4 + (t - 4.95) * 3, a: 1 - (t - 4.95) * 2.5 }] : [])],
});
// 5.46 "Imagine you're a pilot." — Felix by the plane; cap pops onto his head
shot(5.44, 'apron', 'apronN', {
  cam: [[5.44, [10.0, 1.65, -35.2], [6.5, 1.45, -33.4], 40, -4], [6.62, [12.2, 2.3, -36.8], [6.2, 2.0, -32.6], 50, 4, 'easeOut']],
  w: () => ({ clock: 5.95 }),
  act: (t, f) => [A('felix', f, 6.5, 0, -33.4, { expr: t < 6.1 ? 'smile' : 'beam', L: 'hang', R: t > 6.15 ? 'wave' : 'hang' }, { who: t < 6.08 ? { ...CAST.felix, hat: 'hairx', hair: '#3a2a1e' } : CAST.felix, s: 1 + 0.08 * pulse(t, 6.08, 0.25) })],
  fx: (t) => [...burst(t, 6.08, [6.5, 1.9, -33.2], 7, 'puff', { v: 1.0, up: 0.6, g: 0, s: 0.35, life: 0.5, fade: true, seed: 6 })],
});
// 6.66 "It's six in the morning" — terminal clock hands snap to 6:00, pull back
shot(6.64, 'apron', 'apron', {
  cam: [[6.64, [30, 12.6, -33.5], [30, 12.6, -39.6], 40, 4], [7.56, [27, 9.5, -22], [28.5, 12.4, -40], 54, -3, 'easeOut']],
  w: (t) => ({ clock: 5.75 + 0.25 * SS(t, 6.7, 7.2) }),
});
// 7.56 "in Frankfurt" — crane up to the glowing FRANKFURT letters over the snowy plane
shot(7.54, 'apron', 'apron', {
  cam: [[7.54, [10, 6, -4], [0, 9, -40], 52, -5], [8.34, [6, 14, 0], [0, 17, -46], 48, 3, 'easeOut']],
  w: () => ({ clock: 6 }),
  act: (t, f) => [A('bodo', f, 5, 0, -6, { expr: 'grin', L: 'wave', R: 'hip' })],
});
// 8.36 "snow on the wings" — Bodo sweeps the wing, snow puffs fly
shot(8.32, 'apron', 'apronN', {
  cam: [[8.32, [-13.5, 5.6, -9.5], [-8.6, 3.3, -16.5], 48, 6], [9.34, [-11.2, 4.6, -11.6], [-7.6, 3.4, -17.5], 44, -4, 'easeOut']],
  w: (t) => ({ wingSnow: 1 - 0.3 * R(t, 8.4, 9.3), wind: [2, 0, 0.5] }),
  act: (t, f) => [A('bodo', f, -8.6, 3.35, -16.4, { expr: 'stern', L: 'holdUp', R: 'holdUp', propR: 'broom', headTilt: 6 * sin(t * 12) }, { roll: 0.12 * sin(t * 12) })],
  fx: (t) => [...[0, 1, 2, 3].flatMap((k) => burst(t, 8.4 + k * 0.22, [-8.3, 3.6, -16.0], 6, 'puff', { v: 1.2, up: 1.6, g: -2, s: 0.25, life: 0.8, fade: true, seed: 10 + k }))],
});
// 9.36 "and you walk down the jet bridge" — tracking backwards ahead of Felix
shot(9.34, 'apron', 'apronN', {
  cam: (t) => { const x = -14 + (t - 9.34) * 1.15; return { pos: [x + 2.2, JB.y + 1.55, JB.z + 0.35], look: [x - 0.3, JB.y + 1.25, JB.z - 0.05], fov: 50, roll: 3 * sin(t * 2) }; },
  w: () => ({ cal: 0 }),
  act: (t, f) => { const x = -14 + (t - 9.34) * 1.15; return [A('felix', f, x, JB.y, JB.z, { expr: 'grin', walk: walkPh(t, 9.34), L: 'hang', R: 'hold', propR: 'suitcase' })]; },
});
// 10.56 "into a plane with a hundred and eighty seats" — crane reveal of all the rows
shot(10.54, 'cabin', 'cabin', {
  cam: [[10.54, [-0.6, 1.2, -0.9], [0.4, 1.4, 2.0], 50, -6], [11.4, [0.0, 2.05, 0.6], [0, 0.8, 12], 54, 2, 'easeOut'], [12.56, [0.1, 2.25, 2.0], [0, 0.7, 20], 60, -2]],
  w: () => ({ cabinView: 'ground' }),
  act: (t, f) => [A('felix', f, 0.15, 0, 1.6 + (t - 10.54) * 0.55, { expr: t < 11.4 ? 'grin' : 'shock', walk: walkPh(t, 10.54, 0.6), L: 'up', R: 'up' }), A('lena', f, -0.4, 0, 0.6, { expr: 'beam', L: 'wave', R: 'up' })],
});
// 12.66 "And they're empty." — Felix face; tumbleweed rolls through the aisle
shot(12.6, 'cabin', 'cabin', {
  cam: [[12.6, [0.2, 1.6, 3.0], [0.0, 1.3, 5.6], 46, 4], [13.48, [0.1, 1.5, 3.5], [0.0, 1.3, 5.6], 40, -3, 'easeOut']],
  w: (t) => ({ cabinView: 'ground', tumble: { p: [1.6 - (t - 12.6) * 3.2, 0.25 + Math.abs(sin(t * 7)) * 0.2, 6.3], r: [0, 0, t * 9], s: 1 } }),
  act: (t, f) => [A('felix', f, 0.0, 0, 5.6, { expr: 'shock', L: 'mouth', R: 'hang', look: (t - 13) * 2 })],
});
// 13.52 "No crying babies." — mum + crying baby POOF away
shot(13.46, 'cabin', 'cabin', {
  cam: [[13.46, [0.05, 1.58, ez(10) - 1.1], [-1.4, 1.05, ez(10)], 58, -5], [14.9, [0.0, 1.52, ez(10) - 0.95], [-1.4, 1.05, ez(10)], 54, 4, 'easeOut']],
  w: () => ({ cabinView: 'air' }),
  act: (t, f) => t < 14.15 ? [A('mom', f, -1.12, 0, ez(10), { pose: 'sit', expr: 'nervous', L: 'hold', R: 'hip' }), A('baby', f, -1.66, 0, ez(10), { pose: 'sit', expr: 'angry', talk: 1, L: 'up', R: 'up', propR: 'rattle' }, { roll: 0.1 * sin(t * 30) })] : [],
  fx: (t) => [...burst(t, 14.1, [-1.4, 0.9, ez(10)], 9, 'puff', { v: 1.6, up: 1.2, g: -0.5, s: 0.5, life: 0.8, fade: true, grow: true, seed: 7 }), ...(t < 14.15 ? burst(t % 0.6 + 13.4, 13.4, [-1.66, 1.2, ez(10) + 0.1], 3, 'drop', { v: 0.8, up: 1.4, g: -6, s: 1.2, life: 0.6, seed: 8 }) : [])],
});
// 14.94 "No one fighting over the armrest." — elbows fight, then POOF
shot(14.88, 'cabin', 'cabin', {
  cam: [[14.88, [-0.05, 1.58, ez(15) - 1.1], [0.85, 1.05, ez(15)], 60, 6], [16.44, [0.0, 1.52, ez(15) - 0.95], [0.85, 1.05, ez(15)], 56, -4, 'easeOut']],
  w: () => ({ cabinView: 'air' }),
  act: (t, f) => t < 16.05 ? [A('arm1', f, 0.58 + 0.05 * sin(t * 18), 0, ez(15), { pose: 'sit', expr: 'angry', L: 'hip', R: 'hip', look: 1 }), A('arm2', f, 1.12 - 0.05 * sin(t * 18), 0, ez(15), { pose: 'sit', expr: 'angry', L: 'hip', R: 'cross', look: -1 })] : [],
  fx: (t) => [...burst(t, 16.0, [0.85, 0.9, ez(15)], 10, 'puff', { v: 1.6, up: 1.2, g: -0.5, s: 0.5, life: 0.8, fade: true, grow: true, seed: 9 }), ...(t < 16 ? [{ t: 'bang', p: [0.85, 1.75 + 0.05 * sin(t * 20), ez(15) - 0.1], r: [0, 0, 0.2 * sin(t * 15)], s: 0.8 }] : [])],
});
// 16.52 "Just you, your co-pilot" — cockpit: Felix thumbs-up, Otto waves
shot(16.46, 'apron', 'cockpitG', {
  cam: [[16.46, cg(0.1, 1.75, 1.55), cg(0.6, 1.45, -0.35), 48, 4], [16.95, cg(0.1, 1.75, 1.55), cg(0.58, 1.45, -0.35), 47, 2], [17.35, cg(-0.05, 1.74, 1.6), cg(-0.6, 1.45, -0.35), 48, -3, 'smooth'], [17.94, cg(-0.1, 1.72, 1.5), cg(-0.62, 1.45, -0.35), 45, -2]],
  hand: 0.6,
  w: (t) => ({ cockpit: { thrust: 0.1, dest: 'EBBR', clip: false }, snow: true, parked: true, rw: { x: -120 + t * 8, z: 50 } }),
  act: (t, f) => [A('felix', f, ...cg(0.62, 0.07, -0.35), { pose: 'sit', expr: t > 16.78 ? 'grin' : 'smile', L: 'hang', R: t > 16.7 ? 'thumb' : 'hang' }), A('otto', f, ...cg(-0.62, 0.07, -0.35), { pose: 'sit', expr: t > 17.3 ? 'beam' : 'neutral', L: t > 17.3 ? (t % 0.5 < 0.25 ? 'wave' : 'up') : 'hang', R: 'hang' })],
});
// 18.00 "and a cabin crew" — galley: three bored crew
shot(17.94, 'cabin', 'cabin', {
  cam: [[17.94, [0.3, 1.65, 0.05], [0, 1.2, -2.3], 60, -4], [19.06, [0.1, 1.5, -0.25], [0, 1.2, -2.3], 56, 3, 'easeOut']],
  w: () => ({ cabinView: 'air', trolley: [1.7, 0, -1.0] }),
  act: (t, f) => [A('lena', f, -0.45, 0, -2.3, { expr: 'bored', L: 'chin', R: 'cross', headTilt: -8 }), A('marco', f, 0.0, 0, -2.4, { expr: 'sleepy', L: 'hang', R: 'hold', propR: 'coffee' }), A('ines', f, 0.45, 0, -2.3, { expr: 'bored', L: 'hip', R: 'chin', headTilt: 10 })],
  fx: (t) => [{ t: 'zz', p: [0.12, 2.1 + ((t * 0.6) % 1) * 0.25, -2.2], face: true, s: 0.6 }],
});
// 19.06 "with absolutely nothing to do" — Ines rides the trolley down the empty aisle
shot(19.04, 'cabin', 'cabin', {
  cam: (t) => { const z = 2 + (t - 19.04) * 2.4; return { pos: [0.4, 1.75, z - 2.6], look: [0, 1.35, z + 0.4], fov: 54, roll: -4 + 3 * sin(t * 2) }; },
  w: (t) => ({ cabinView: 'air', trolley: [0, 0, 2.2 + (t - 19.04) * 2.4] }),
  act: (t, f) => [A('ines', f, 0, 0.62, 2.2 + (t - 19.04) * 2.4, { pose: 'sit', expr: 'bored', L: 'chin', R: 'hang' }, { gy: 0 })],
  fx: (t) => [{ t: 'zz', p: [0.15, 2.3 + ((t * 0.6) % 1) * 0.3, 2.3 + (t - 19.04) * 2.4], face: true, s: 0.5 }],
});
// 20.68 "You take off anyway." — wheels up in the snow
shot(20.6, 'apron', 'apron', {
  cam: (t) => { const x = -60 + (t - 20.6) * 55, y = Math.max(0, (t - 21.1)) ** 2 * 9; return { pos: [x * 0.4 - 10, 1.6 + 2.5 * (t - 20.6), 32], look: [x + 6, 3 + y, 50], fov: 50, roll: 5 * sin(t * 1.3) }; },
  w: (t) => { const x = -60 + (t - 20.6) * 55; return { rw: { x, z: 50, pitch: 0.16 * SS(t, 21.0, 21.5), y: Math.max(0, (t - 21.1)) ** 2 * 9, gear: t < 21.6 }, wind: [5, 0, 1] }; },
  fx: (t) => [...burst(t, 21.0, [-60 + 0.4 * 55 - 12, 0.4, 50], 12, 'puff', { v: 4, up: 1.6, g: 0, s: 2.0, life: 1.2, fade: true, seed: 12 })],
});
// 21.94 "Full fuel. Full crew." — checklist ticks in the in-flight cockpit
shot(21.86, 'sky', 'cockpitA', {
  cam: [[21.86, ca(0.3, 1.95, 0.1), ca(0.5, 1.36, 0.78), 50, -6], [22.95, ca(0.36, 1.9, 0.15), ca(0.5, 1.36, 0.78), 42, 4], [23.42, ca(-0.15, 1.62, 0.95), ca(0.62, 1.3, -0.35), 58, -2, 'easeOut']],
  w: (t) => ({ speed: 70, plane: false, cockpit: { ticks: t > 23.0 ? 2 : t > 22.25 ? 1 : 0, fuel: 1, thrust: 0.6, alt: 24000, dest: 'EBBR' } }),
  act: (t, f) => [A('felix', f, ...ca(0.62, 0.07, -0.35), { pose: 'sit', expr: 'grin', L: 'hang', R: t > 22.2 ? 'point' : 'hold' })],
  fx: (t) => [...burst(t, 22.25, ca(0.42, 1.52, 0.68), 6, 'spark', { v: 0.9, up: 1.0, g: -2, s: 0.14, life: 0.5, face: true, noink: true, seed: 3 }), ...burst(t, 23.0, ca(0.42, 1.52, 0.68), 6, 'spark', { v: 0.9, up: 1.0, g: -2, s: 0.14, life: 0.5, face: true, noink: true, seed: 5 })],
});
// 23.52 "Destination: Brussels." — plane flies past the BRUSSELS signpost on a cloud
shot(23.42, 'sky', 'sky', {
  cam: [[23.42, [-3, 7, -26], [-9, 1, 60], 48, -6], [24.96, [-6, 5, -20], [-14, 0, 30], 52, 8, 'smooth']],
  w: (t) => ({ speed: 70, post: [-17, -5, 150 - (t - 23.42) * 105], postRy: PI, pl: { bank: 0.1 } }),
});
// 25.06 "You land, you turn around, and you fly back." — toy plane on the map
shot(24.96, 'ops', 'ops', {
  cam: (t) => { const h = t < 25.8 ? R(t, 24.96, 25.8) : t < 26.6 ? 1 + R(t, 25.8, 26.6) * 0.25 : 1.25 + R(t, 26.6, 27.4) * 0.75; const u = h <= 1 ? h : 2 - Math.min(2, h); const x = 0.6 - 1.9 * u, z = -0.35 - 0.4 * u;
    return { pos: [x + 1.2 + 0.5 * sin(t), 2.1 - 0.2 * sin(t * 1.3), z + 2.0], look: [x, 1.0, z], fov: 46, roll: 6 * sin(t * 1.5) }; },
  w: (t) => ({ ghosts: 40, hero: t < 25.8 ? R(t, 24.96, 25.8) : t < 26.6 ? 1 + R(t, 25.8, 26.6) * 0.25 : 1.25 + R(t, 26.6, 27.4) * 0.75 }),
  act: (t, f) => [A('rosa', f, -2.2, 0, 2.6, { expr: t > 26 ? 'bored' : 'neutral', look: t < 26 ? -1 : 1, L: 'hip', R: 'chin' })],
});
// 27.52 "Tomorrow, you'll do it again." — jet bridge, calendar flips, bored Felix with coffee
shot(27.44, 'apron', 'apronN', {
  cam: [[27.44, [-8.4, JB.y + 1.55, JB.z + 0.9], [-11.5, JB.y + 1.3, JB.z - 0.74], 56, 5], [28.96, [-8.8, JB.y + 1.45, JB.z + 0.85], [-11.6, JB.y + 1.2, JB.z - 0.6], 54, -4, 'easeOut']],
  w: (t) => ({ cal: R(t, 27.6, 28.1) }),
  act: (t, f) => [A('felix', f, -12.6 + (t - 27.44) * 0.5, JB.y, JB.z - 0.2, { expr: 'sleepy', walk: walkPh(t, 27.44, 0.5), L: 'hang', R: 'hold', propR: 'coffee' })],
  fx: (t) => [{ t: 'zz', p: [-12.4 + (t - 27.44) * 0.5, JB.y + 2.45 + ((t * 0.6) % 1) * 0.3, JB.z - 0.2], face: true, s: 0.55 }],
});
// 29.18 "At first, it's paradise." — business class: Felix reclines with a tropical drink
shot(28.96, 'cabin', 'cabin', {
  cam: [[28.96, [0.75, 1.15, 0.45], [1.5, 1.05, 1.25], 36, -4], [30.96, [-0.2, 1.75, 0.3], [1.3, 0.9, 1.6], 54, 4, 'easeOut']],
  w: (t) => ({ cabinView: 'air' }),
  act: (t, f) => [A('felix', f, 1.55, 0.02, 1.25, { pose: 'sit', expr: 'beam', L: 'hold', R: 'holdUp', propL: 'drink' }, { roll: -0.12 })],
  fx: (t) => [...sparkle(t, [1.45, 1.4, 1.15], 4, 0.4, 0.5, 9), ...[0, 1, 2].map((i) => ({ t: 'heart', p: [1.5 + 0.2 * sin(t * 2 + i), 1.6 + ((t * 0.5 + i / 3) % 1) * 0.7, 1.25], face: true, s: 0.7 }))],
});
// 31.08 "The smoothest shift of your career." — in-flight cockpit, coffee, smooth clouds
shot(30.96, 'sky', 'cockpitA', {
  cam: [[30.96, ca(-1.25, 1.75, 2.6), ca(0.0, 1.45, -0.3), 52, -6], [32.66, ca(-1.15, 1.72, 2.4), ca(0.05, 1.45, -0.3), 50, 5, 'smooth']],
  w: () => ({ speed: 40, plane: false, cockpit: { thrust: 0.5, alt: 34000, dest: 'EBBR', clip: false } }),
  act: (t, f) => [A('felix', f, ...ca(0.62, 0.07, -0.35), { pose: 'sit', expr: 'smile', L: 'hang', R: 'hold', propR: 'coffee', headTilt: -6 }), A('otto', f, ...ca(-0.62, 0.07, -0.35), { pose: 'sit', expr: 'sleepy', L: 'cross', R: 'cross', headTilt: 12 })],
  fx: (t) => [{ t: 'zz', p: [299.4, 1.6 + ((t * 0.6) % 1) * 0.3, -0.3], face: true, s: 0.5 }],
});
// 32.76 "The flight attendants play cards" — cards fly between hands
shot(32.66, 'cabin', 'cabin', {
  cam: (t) => { const a = (t - 32.66) * 0.35 - 0.2; return { pos: [0.25 * sin(a), 2.25, 1.55], look: [0.08 * sin(a), 0.9, 2.75], fov: 60, roll: 5 * sin(t) }; },
  w: () => ({ cabinView: 'air', trolley: [0, 0, 2.2] }),
  act: (t, f) => [A('lena', f, -0.5, 0.02, 2.55, { pose: 'sit', expr: 'sly', L: 'hold', R: 'hold', propL: 'cards' }), A('marco', f, 0.5, 0.02, 2.55, { pose: 'sit', expr: 'smirk', L: 'hold', R: 'hold', propR: 'cards' })],
  fx: (t) => [0, 1, 2, 3, 4].map((i) => { const u = ((t - 32.66) * 1.6 + i / 5) % 1; return { t: 'card', p: arc(u, 0, 1, [-0.35, 1.15, 2.35], [0.35, 1.15, 2.35], 0.4), r: [u * 8, u * 3, 0], s: 1.3 }; }),
});
// 33.90 "in business class." — wide: BUSINESS sign, crew + Ines in recliner
shot(33.88, 'cabin', 'cabin', {
  cam: [[33.88, [0.35, 2.05, 4.1], [0.0, 1.3, 0.3], 50, 4], [35.14, [0.05, 1.85, 3.5], [0.0, 1.4, 0.3], 46, -4, 'easeOut']],
  w: () => ({ cabinView: 'air' }),
  act: (t, f) => [A('lena', f, 0.0, 0, 1.9, { expr: 'laugh', L: 'up', R: 'hold', propL: 'cards' })],
  fx: (t) => burst(t, 34.3, [0, 1.6, 1.9], 10, 'card', { v: 1.2, up: 2, g: -4, s: 1.3, life: 1.0, seed: 13 }),
});
// 35.24 "Somebody lies down across an entire row" — Ines stretched over three seats
shot(35.14, 'cabin', 'cabin', {
  cam: [[35.14, [-0.85, 2.38, ez(9) - 0.03], [-0.85, 0.6, ez(9)], 72, -50], [36.9, [-0.82, 2.3, ez(9) - 0.03], [-0.82, 0.6, ez(9)], 66, -90, 'easeOut']],
  w: () => ({ cabinView: 'air' }),
  act: (t, f) => [A('ines', f, 0.05, 0.72, ez(9) - 0.05, { expr: 'beam', L: (t * 3 | 0) % 2 ? 'up' : 'wave', R: 'up', talk: t > 35.4 && t < 36.4 ? 0.4 : 0 }, { fixedYaw: PI, pitch: -PI / 2, roll: -PI / 2, blob: false, still: true, s: 0.85 })],
  fx: (t) => [...[0, 1, 2].map((i) => ({ t: 'zz', p: [-1.4 + 0.25 * i, 1.0 + ((t * 0.5 + i / 3) % 1) * 0.5, ez(9) + 0.3], face: true, s: 0.45 * SS(t, 35.9, 36.2) + 0.001 })), ...sparkle(t, [-0.8, 0.9, ez(9)], 5, 0.7, 0.4, 13)],
});
// 37.30 "and takes a selfie." — phone up, FLASH
shot(36.9, 'cabin', 'cabin', {
  cam: [[36.9, [-0.82, 2.3, ez(9) - 0.03], [-0.82, 0.6, ez(9)], 66, -95], [38.2, [-0.6, 2.05, ez(9) - 0.03], [-0.6, 0.6, ez(9)], 56, -84, 'easeOut']],
  flash: (t) => 0.75 * pulse(t, 37.76, 0.18),
  w: () => ({ cabinView: 'air' }),
  act: (t, f) => [A('ines', f, 0.05, 0.72, ez(9) - 0.05, { expr: t > 37.7 ? 'wink' : 'grin', L: 'hang', R: 'holdUp', propR: 'phone' }, { fixedYaw: PI, pitch: -PI / 2, roll: -PI / 2, blob: false, still: true, s: 0.85 })],
  fx: (t) => [...(on(t, 37.7, 38.0) ? [{ t: 'flashbulb', p: [-0.2, 1.2, ez(9) - 0.25], face: true, s: 1.2 * pulse(t, 37.7, 0.3) + 0.01, noink: true }] : []), ...sparkle(t, [-0.6, 0.95, ez(9)], 4, 0.5, 0.5, 11)],
});
// 38.28 "You make the safety announcement" — Felix with the PA mic
shot(38.2, 'cabin', 'cabin', {
  cam: [[38.2, [0.5, 1.55, 3.0], [0, 1.4, 0.9], 40, 5], [39.5, [0.2, 1.5, 2.6], [0, 1.4, 0.8], 34, -4, 'easeOut']],
  w: () => ({ cabinView: 'air' }),
  act: (t, f) => [A('felix', f, 0, 0, 0.8, { expr: 'grin', talk: true, L: t > 39 ? 'point' : 'hang', R: 'hold', propR: 'mic' })],
});
// 39.50 "to a cabin full of empty headrests" — dolly over rows of headrests
shot(39.48, 'cabin', 'cabin', {
  cam: (t) => { const z = 6 + (t - 39.48) * 3.2; return { pos: [-1.1, 1.38, z], look: [0.2, 1.0, z + 4], fov: 50, roll: -6 + 4 * sin(t * 1.5) }; },
  w: () => ({ cabinView: 'air' }),
  fx: (t) => [...[0, 1, 2, 3].map((i) => ({ t: 'qmark', p: [-1.12 + (i % 2) * 2.24, 1.55 + 0.05 * sin(t * 5 + i), ez(14 + i * 2)], r: [0, 0, 0.2 * sin(t * 3 + i)], s: 0.7 }))],
});
// 41.46 "and honestly..." — every empty seat buckled in
shot(41.38, 'cabin', 'cabin', {
  cam: [[41.38, [0.05, 1.05, ez(6) - 0.35], [-1.1, 0.45, ez(6)], 50, -8], [42.92, [0.0, 1.0, ez(8) - 0.35], [-1.1, 0.45, ez(8)], 46, 4, 'smooth']],
  w: () => ({ cabinView: 'air', belts: true }),
  fx: (t) => [...[0, 1, 2, 3, 4, 5].map((i) => ({ t: 'spark', p: [SEATX_E[i % 3], 0.62, ez(6 + (i >> 1))], face: true, s: 0.5 * Math.max(0, sin(t * 6 + i)), noink: true }))],
});
// 42.92 "Best-behaved passengers you've ever had." — Lena hands out gold stars
shot(42.9, 'cabin', 'cabin', {
  cam: [[42.9, [0.15, 1.65, ez(5)], [-0.3, 1.15, ez(9)], 48, 5], [44.46, [0.1, 1.55, ez(6)], [-0.3, 1.1, ez(9)], 44, -4, 'easeOut']],
  w: () => ({ cabinView: 'air', belts: true }),
  act: (t, f) => [A('lena', f, 0.15, 0, ez(9) + 0.25, { expr: 'beam', L: 'point', R: 'hold' })],
  fx: (t) => [...[0, 1, 2].map((i) => ({ t: 'star', p: [-0.58, 1.18 + 0.5 * (1 - BK(t, 43.1 + i * 0.4, 43.4 + i * 0.4)), ez(7 + i) + 0.1], r: [0, PI, 0], s: 1.6 * BK(t, 43.1 + i * 0.4, 43.4 + i * 0.4) + 0.001 })), ...sparkle(t, [-0.58, 1.2, ez(8)], 4, 0.6, 0.5, 3)],
});
// 44.56 "But then you start doing the maths." — calculator, receipt spills, sweat
shot(44.46, 'sky', 'cockpitA', {
  cam: [[44.46, ca(0.3, 1.7, 1.45), ca(0.62, 1.2, -0.35), 50, 0], [46.12, ca(0.38, 1.55, 1.2), ca(0.62, 1.2, -0.35), 42, -12, 'easeIn']],
  w: () => ({ speed: 60, plane: false, cockpit: { thrust: 0.5, alt: 34000, dest: 'EBBR', clip: false } }),
  act: (t, f) => [A('felix', f, ...ca(0.62, 0.07, -0.35), { pose: 'sit', expr: t > 45.2 ? 'nervous' : 'think', L: 'hold', R: 'point', propL: 'calc' })],
  fx: (t) => [...burst((t % 0.5) + 44.6, 44.6, ca(0.5, 1.65, -0.2), 2, 'drop', { v: 0.5, up: 1, g: -5, s: 1, life: 0.5, seed: (t * 2) | 0 }), ...[0, 1, 2, 3, 4].map((i) => ({ t: 'paper', p: [CPA[0] + 0.45 + 0.1 * sin(t * 3 + i), 0.95 - i * 0.1 * SS(t, 45.0, 45.8), -0.2 + i * 0.12 * SS(t, 45.0, 45.8)], r: [0.6 + i * 0.3, 0, 0.1 * i], s: 1.2 }))],
});
// 46.22 "Every flight burns tonnes of fuel." — money sucked into the engine
shot(46.12, 'sky', 'sky', {
  cam: [[46.12, [-9.5, 2.4, 10.5], [-5.8, 1.45, 4.5], 48, -6], [48.04, [-8.0, 1.9, 8.2], [-5.8, 1.45, 4.2], 40, 6, 'easeOut']],
  w: () => ({ speed: 90, pl: { bank: 0 } }),
  fx: (t) => [...Array.from({ length: 14 }, (_, i) => { const u = ((t - 46.12) * 1.2 + i / 14) % 1; const a = i * 2.4 + u * 6; return { t: 'bill', p: [-5.8 + cos(a) * 1.6 * (1 - u), 1.45 + sin(a) * 1.6 * (1 - u), 10 - u * 5.3], r: [u * 9, a, u * 5], s: 2.2 * (1 - 0.6 * u) }; }), ...burst((t % 0.4) + 46.2, 46.2, [-5.8, 1.45, -1.6], 5, 'co2', { v: 0.6, up: 0.2, g: 0, s: 0.7, life: 0.4, dir: [0, 0, -12], fade: true, seed: (t * 3) | 0 })],
});
// 48.14 "Salaries," — coins pour out of the SALARIES kiosk
shot(48.04, 'apron', 'apronN', {
  cam: [[48.04, [-12.2, 2.0, 5.2], [-15.5, 2.2, -1.6], 46, 6], [48.82, [-12.8, 1.9, 4.5], [-15.6, 2.4, -1.8], 40, -3, 'easeOut']],
  act: (t, f) => [A('bodo', f, -13.4, 0, 1.4, { expr: 'beam', L: 'holdUp', R: 'holdUp' })],
  fx: (t) => burst((t % 0.5) + 48.1, 48.1, [-15.4, 1.6, -0.9], 8, 'coin', { v: 1.2, up: 2.4, g: -9, s: 1.3, life: 0.6, dir: [0.6, 0, 0.9], seed: (t * 2) | 0 }),
});
// 48.90 "landing fees," — toll booth barrier lifts as coins drop
shot(48.8, 'apron', 'apron', {
  cam: [[48.8, [36, 2.2, 22], [30, 3, 14], 48, -5], [49.7, [34.5, 3.2, 21.5], [29.5, 3.2, 14.2], 44, 4, 'easeOut']],
  w: (t) => ({ barrier: SS(t, 49.1, 49.5), clock: 6 }),
  act: (t, f) => [A('klaus', f, 31.6, 0, 16.2, { expr: 'smugsmile', L: 'hip', R: 'holdUp' })],
  fx: (t) => [...[0, 1, 2, 3].map((i) => ({ t: 'coin', p: arc(t, 48.85 + i * 0.15, 49.3 + i * 0.15, [34, 3.5, 18], [31.0, 1.4, 15.3], 1.2), r: [t * 8 + i, 0, 0], s: 2.2 }))],
});
// 49.80 "airport charges." — giant register rings up
shot(49.7, 'apron', 'apron', {
  cam: [[49.7, [-25, 3.2, -24], [-30, 4.2, -33.4], 48, 6], [50.76, [-26.5, 4.2, -25.5], [-30, 4.6, -33.4], 42, -4, 'easeOut']],
  kicks: [[50.16, 0.3]],
  w: (t) => ({ reg: 1280000 * SS(t, 49.8, 50.5) + 990, drawer: BK(t, 50.15, 50.4) }),
  fx: (t) => burst(t, 50.2, [-30, 2.0, -32.2], 14, 'bill', { v: 2, up: 3, g: -4, s: 4, life: 0.6, seed: 21 }),
});
// 50.86 "All paid. For no one." — Felix holds the endless receipt in the empty aisle
shot(50.76, 'cabin', 'cabin', {
  cam: [[50.76, [0.25, 1.6, ez(8) - 1.2], [0, 1.25, ez(8)], 40, 4], [52.12, [0.4, 2.0, ez(8) - 4.0], [0, 0.9, ez(10)], 54, -4, 'easeOut']],
  w: () => ({ cabinView: 'air' }),
  act: (t, f) => [A('felix', f, 0, 0, ez(8), { expr: t > 51.5 ? 'bored' : 'nervous', L: 'holdUp', R: 'hang', propL: 'bill' })],
  fx: (t) => [...Array.from({ length: 6 }, (_, i) => ({ t: 'paper', p: [-0.2 + 0.05 * sin(t * 2 + i), 0.05, ez(8) + 0.2 + i * 0.26 * SS(t, 50.8, 51.6)], r: [0, 0.1 * i, 0], s: 1.4 }))],
});
// 52.22 "And you're not the only one." — the empty fleet joins formation
shot(52.12, 'sky', 'sky', {
  cam: [[52.12, [0, 14, -40], [0, 2, 20], 50, 0], [53.32, [-50, 26, -110], [0, -2, 0], 54, -8, 'easeOut']],
  w: (t) => ({ speed: 80, flock: Math.floor(1 + 6 * R(t, 52.2, 53.1)) }),
});
// 53.42 "Across the company, there are thousands of flights" — ghost planes fill the map, counter rolls
shot(53.32, 'ops', 'ops', {
  cam: [[53.32, [1.0, 1.5, 3.6], [0, 1.0, 0], 46, -4], [55.1, [0.4, 4.4, 4.2], [0, 0.8, -0.6], 56, 4, 'easeOut']],
  w: (t) => ({ ghosts: Math.floor(20 + 220 * R(t, 53.5, 54.9)), flights: 1204 + 2210 * R(t, 53.6, 55.0) }),
  act: (t, f) => [A('ops1', f, -2.2, 0, 3.6, { expr: 'shock', L: 'mouth', R: 'hang' }), A('ops2', f, 2.4, 0, 3.6, { expr: 'shock', L: 'up', R: 'up' })],
});
// 55.20 "just like yours, drifting across Europe" — skimming low through the ghost flock
shot(55.1, 'ops', 'ops', {
  cam: (t) => { const u = R(t, 55.1, 57.3); return { pos: [-4.0 + 6.5 * u, 1.65 + 0.1 * sin(t * 2), 2.6 - 1.2 * u], look: [-1.0 + 6.5 * u, 0.95, -1.4], fov: 54, roll: 8 * sin(t * 1.3) }; },
  w: (t) => ({ ghosts: 240, flights: 3414 }),
});
// 57.42 "all winter, like ghosts." — croupiers rake ghost planes across the map
shot(57.3, 'ops', 'ops', {
  cam: [[57.3, [-2.2, 2.3, 3.6], [0, 1.2, -2.0], 50, 5], [59.34, [2.2, 2.1, 3.4], [0, 1.2, -2.0], 46, -5, 'smooth']],
  w: (t) => ({ ghosts: 240, flights: 3414 }),
  act: (t, f) => [A('ops1', f, -1.6 + 0.3 * sin(t * 4), 0, -3.9, { expr: 'bored', L: 'holdUp', R: 'holdUp', propR: 'rake' }), A('ops2', f, 1.6 - 0.3 * sin(t * 4), 0, -3.9, { expr: 'sly', L: 'holdUp', R: 'holdUp', propL: 'rake' }), A('rosa', f, 0, 0, -4.3, { expr: 'nervous', L: 'cross', R: 'cross', headTilt: 4 * sin(t * 30) })],
});
// 59.44 "So you ask your captain" — on the taxiway, Felix turns to Otto
shot(59.34, 'apron', 'cockpitG', {
  cam: [[59.34, cg(0.1, 1.75, 1.55), cg(0.6, 1.45, -0.35), 48, -4], [59.8, cg(0.05, 1.75, 1.55), cg(0.55, 1.45, -0.35), 47, 0], [60.4, cg(-0.05, 1.72, 1.5), cg(-0.6, 1.45, -0.35), 46, 4, 'smooth']],
  w: (t) => ({ cockpit: { thrust: 0.15, dest: 'EBBR', clip: false } }),
  act: (t, f) => [A('felix', f, ...cg(0.62, 0.07, -0.35), { pose: 'sit', expr: 'think', look: -1, L: 'hang', R: 'up' }), A('otto', f, ...cg(-0.62, 0.07, -0.35), { pose: 'sit', expr: 'neutral', look: 1, L: 'hang', R: 'hang' })],
});
// 60.44 "the obvious question:" — close on Felix, question mark pops
shot(60.4, 'apron', 'cockpitG', {
  cam: [[60.4, cg(0.3, 1.65, 1.4), cg(0.62, 1.25, -0.35), 46, 5], [61.66, cg(0.36, 1.58, 1.25), cg(0.62, 1.25, -0.35), 42, -3, 'easeOut']],
  w: () => ({ cockpit: { thrust: 0.15, dest: 'EBBR', clip: false } }),
  act: (t, f) => [A('felix', f, ...cg(0.62, 0.07, -0.35), { pose: 'sit', expr: 'think', L: 'chin', R: 'hang', look: -1 })],
  fx: (t) => [{ t: 'qmark', p: [0.95, CPG[1] + 1.75 + 0.05 * sin(t * 6), CPG[2] - 0.3], r: [0, 0, 0.2 * sin(t * 4)], s: 0.7 * BK(t, 60.7, 61.0) + 0.001 }],
});
// 61.76 "Why are we doing this?" — big shrug
shot(61.66, 'apron', 'cockpitG', {
  cam: [[61.66, cg(0.2, 1.75, 1.5), cg(0.62, 1.3, -0.35), 52, -6], [62.86, cg(0.3, 1.65, 1.3), cg(0.62, 1.3, -0.35), 46, 5, 'easeOut']],
  kicks: [[62.52, 0.2]],
  w: () => ({ cockpit: { thrust: 0.15, dest: 'EBBR', clip: false } }),
  act: (t, f) => [A('felix', f, ...cg(0.62, 0.07, -0.35), { pose: 'sit', expr: 'angry', talk: true, L: 'up', R: 'up' }, { s: 1 + 0.04 * pulse(t, 62.4, 0.3) })],
  fx: (t) => [...[0, 1, 2].map((i) => ({ t: 'qmark', p: [0.62 + (i - 1) * 0.35, CPG[1] + 1.9 + 0.08 * sin(t * 5 + i), CPG[2] - 0.35], r: [0, 0, 0.3 * sin(t * 4 + i)], s: 0.6 * BK(t, 61.9 + i * 0.15, 62.2 + i * 0.15) + 0.001 }))],
});
// 62.96 "And he points out the window." — Otto points; camera swings to the windshield
shot(62.86, 'apron', 'cockpitG', {
  cam: [[62.86, cg(-0.2, 1.75, 1.6), cg(-0.55, 1.1, -0.35), 46, 4], [63.6, cg(-0.3, 1.7, 1.2), cg(-0.6, 1.15, -0.35), 44, -2], [64.2, cg(0.1, 1.65, -0.9), cg(-0.3, 1.6, 2.5), 50, -4, 'smooth']],
  w: () => ({ cockpit: { thrust: 0.15, dest: 'EBBR', clip: false } }),
  act: (t, f) => [A('otto', f, ...cg(-0.62, 0.07, -0.35), { pose: 'sit', expr: 'stern', L: 'hang', R: t > 63.2 ? 'point' : 'hang', look: 1 }), A('felix', f, ...cg(0.62, 0.07, -0.35), { pose: 'sit', expr: 'neutral', look: -1 })],
});
// 64.30 "Not at the sky." — tilt up to the empty sky... Otto shakes his head
shot(64.2, 'apron', 'cockpitG', {
  cam: [[64.2, cg(-0.3, 1.8, 1.55), cg(-0.6, 1.6, -0.35), 52, 3], [65.16, cg(-0.36, 1.7, 1.35), cg(-0.6, 1.45, -0.35), 46, -3, 'easeOut']],
  w: () => ({ cockpit: { thrust: 0.15, dest: 'EBBR', clip: false }, wind: [2, 0, 0.5] }),
  act: (t, f) => [A('otto', f, ...cg(-0.62, 0.07, -0.35), { pose: 'sit', expr: 'stern', L: 'hang', R: t < 64.6 ? 'up' : 'hang', headTilt: t > 64.55 ? 14 * sin((t - 64.55) * 22) : 0 })],
  fx: (t) => [...[0, 1].map((i) => ({ t: 'puff', p: [-0.85 + i * 0.5, CPG[1] + 2.0 + 0.04 * sin(t * 3 + i), CPG[2] - 0.45], face: true, s: 0.32 * (1 - SS(t, 64.6, 64.85)) + 0.001 })), ...burst(t, 64.62, [-0.6, CPG[1] + 2.0, CPG[2] - 0.45], 8, 'puff', { v: 1.2, up: 0.4, g: 0, s: 0.18, life: 0.6, fade: true, seed: 21 }), ...(t > 64.7 ? [{ t: 'bang', p: [-0.25, CPG[1] + 1.85 + 0.04 * sin(t * 12), CPG[2] - 0.35], r: [0, 0, 0.2 * sin(t * 9)], s: 0.45 }] : [])],
});
// 65.26 "At the runway." — dive down to the runway lights ahead
shot(65.16, 'apron', 'cockpitG', {
  cam: [[65.16, cg(0.6, 3.4, 1.0), cg(0.6, 1.0, 9), 56, -3], [66.0, cg(0.4, 2.4, 5.5), cg(1.5, 0.2, 26), 48, 4, 'easeOut']],
  w: (t) => ({ cockpit: { thrust: 0.15, dest: 'EBBR', clip: false }, rw: { x: -40 + (t - 65.16) * 40, z: 50 } }),
  fx: (t) => [...sparkle(t, [0, 0.6, 38], 10, 6, 1.4, 17), ...(on(t, 65.4, 66) ? [{ t: 'ring', p: [0, 0.3, 40], r: [PI / 2, 0, 0], s: 4 + (t - 65.4) * 10, a: 1 - (t - 65.4) * 1.5 }] : [])],
});
// 66.10 "You see, the plane was never the valuable thing." — Otto waves off the plane
shot(66.0, 'apron', 'apron', {
  cam: [[66.0, [14, 2.0, -3], [3, 2.2, -12], 46, 4], [68.32, [20, 6.5, 6], [0, 3.6, -16], 54, -4, 'easeOut']],
  w: (t) => ({ clock: 6.1 }),
  act: (t, f) => [A('otto', f, 8.5, 0, -6.5, { expr: t > 67 ? 'bored' : 'neutral', talk: t < 67.6, L: t > 67.1 ? 'wave' : 'hip', R: 'hip' }), A('felix', f, 10.2, 0, -5.8, { expr: 'think', look: -1, L: 'chin', R: 'hang' })],
  fx: (t) => [...(t > 67.2 ? [{ t: 'qmark', p: [4, 9.5 + 0.2 * sin(t * 4), -14], s: 3 * BK(t, 67.2, 67.5) }] : [])],
});
// 68.42 "The valuable thing is the time you took off." — plane bursts through the golden SLOT gate
shot(68.32, 'apron', 'apronGold', {
  cam: (t) => { const x = -90 + (t - 68.32) * 48, y = Math.max(0, (t - 69.0)) * 6; return { pos: [x * 0.7 - 32, 5 + 0.6 * (t - 68.32), 24], look: [x + 12, 8 + y * 0.5, 50], fov: 52, roll: -5 + 4 * (t - 68.32) }; },
  w: (t) => ({ gate: { x: 0 }, rw: { x: -90 + (t - 68.32) * 48, z: 50, y: Math.max(0, (t - 69.0)) * 6, pitch: 0.12 * SS(t, 69, 69.6), gear: t < 69.6 }, clock: 7.08 }),
  fx: (t) => [...sparkle(t, [0, 9, 50], 12, 10, 3, 4), ...burst(t, 70.0, [0, 9, 50], 24, 'confetti', { v: 6, up: 6, g: -5, s: 5, life: 1.4, seed: 31, c: '#ffd23f' })],
});
// 70.70 "Big airports like Frankfurt" — taxiway jammed with queued planes
shot(70.6, 'apron', 'apron', {
  cam: [[70.6, [20, 4, 34], [80, 5, 20], 50, 5], [72.12, [12, 9, 40], [70, 4, 18], 54, -4, 'easeOut']],
  w: (t) => ({ queue: { shift: (t - 70.6) * 2 }, clock: 7.1 }),
});
// 72.24 "and London Heathrow" — grey sky, LONDON HEATHROW lights up
shot(72.12, 'apron', 'lhr', {
  cam: [[72.12, [10, 13, 6], [0, 17, -46], 52, -5], [73.36, [6, 15, -4], [0, 19, -46], 46, 4, 'easeOut']],
  w: () => ({ airport: 'LHR', clock: 7.2, wind: [3, 0, 0.5] }),
  fx: (t) => sparkle(t, [0, 19.8, -45.6], 10, 14, 2.5, 23),
});
// 73.14 "are completely full." — AIRPORT FULL sign flashes over the queue
shot(73.36, 'apron', 'lhr', {
  cam: [[73.36, [28, 3, 40], [20, 6, 27], 44, 6], [74.46, [26, 5, 44], [22, 6, 24], 50, -4, 'easeOut']],
  kicks: [[73.68, 0.3]],
  w: () => ({ airport: 'LHR', full: true, queue: { shift: 0 } }),
});
// 74.52 "Every takeoff and every landing" — one plane up, one plane down
shot(74.46, 'apron', 'apron', {
  cam: (t) => { const a = -40 + (t - 74.46) * 45, b = 60 - (t - 74.46) * 40; return { pos: [12 + 2 * sin(t), 2.5 + (t - 74.46), 24], look: [(a + b) / 2, 6, 52], fov: 56, roll: 4 * sin(t * 1.2) }; },
  w: (t) => ({ rw: { x: -40 + (t - 74.46) * 45, z: 45, y: Math.max(0, t - 75.2) ** 2 * 6, pitch: 0.14 * SS(t, 75.2, 75.7), gear: t < 75.9 }, rw2: { x: 60 - (t - 74.46) * 40, z: 57, y: Math.max(0, 14 - (t - 74.46) * 9), pitch: 0.05 } }),
});
// 76.32 "happens in a tiny window called a slot." — the gate shrinks to a tiny glowing window
shot(76.26, 'apron', 'apronGold', {
  cam: (t) => { const x = -60 + (t - 76.26) * 45, u = SS(t, 77.2, 77.9); return { pos: [lerp(x - 26, -20, u), 7 + u * 2, lerp(30, 36, u)], look: lerp3([x + 8, 8, 50], [0, 9, 50], u), fov: lerp(52, 36, u), roll: 4 * sin(t * 1.4) }; },
  w: (t) => ({ gate: { x: 0, s: 1 - 0.6 * SS(t, 77.6, 78.2) }, rw: { x: -60 + (t - 76.26) * 45, z: 50, y: 5.4 * SS(t, 76.3, 77.2), pitch: 0.06 } }),
  fx: (t) => sparkle(t, [0, 9, 50], 10, 6, 2.5, 7),
});
// 78.44 "And slots are so rare" — push through the round vault door to shelves of gold slots
shot(78.36, 'hall', 'hall', {
  cam: [[78.36, [12.6, 2.6, -1.5], [12, 3, -9], 50, 4], [79.8, [12.2, 3.0, -6.6], [12, 2.8, -10], 48, -3, 'easeOut']],
  w: () => ({ lasers: true }),
  act: (t, f) => [A('guard', f, 10.0, 0, -6.8, { expr: 'stern', L: 'cross', R: 'cross' })],
  fx: (t) => sparkle(t, [12, 2.6, -9.6], 8, 1.6, 0.6, 9),
});
// 79.88 "that a pair of them at Heathrow can sell" — the pair on the velvet pedestal
shot(79.8, 'hall', 'hall', {
  cam: (t) => { const a = -0.6 + (t - 79.8) * 0.7; return { pos: [-12.6 + 2.3 * sin(a), 2.3, -4.6 + 2.3 * cos(a)], look: [-12.6, 1.85, -4.6], fov: 48, roll: 4 * sin(t * 1.4) }; },
  w: () => ({ price: 0 }),
  act: (t, f) => [A('auct', f, -10.4, 0.4, -5.75, { expr: 'grin', talk: true, L: 'point', R: t > 80.9 ? 'up' : 'holdUp', propR: 'gavel' })],
  fx: (t) => sparkle(t, [-12.6, 1.85, -4.6], 6, 0.5, 0.5, 2),
});
// 81.52 "for tens of millions of dollars." — paddles fly up, price board races, money rains
shot(81.5, 'hall', 'hall', {
  cam: [[81.5, [-12, 1.5, 6.5], [-12, 2.0, 0], 50, -5], [83.06, [-12.5, 2.3, 4.4], [-12, 4.0, -7], 52, 5, 'easeOut']],
  w: (t) => ({ price: 75000000 * EO(t, 81.6, 82.9) }),
  act: (t, f) => [['bid1', -15], ['bid2', -13.5], ['bid3', -10.5], ['boss', -12]].map(([id, x], i) => A(id, f, x, 0.06, 1.6, { pose: 'sit', expr: t > 82.3 ? 'shock' : 'grin', L: 'hang', R: t > 81.6 + i * 0.15 ? 'up' : 'hang', propR: 'paddle' })),
  fx: (t) => rain(t, 'bill', { c: [-12, 2.4, 1.2], box: [7, 5, 3], n: 26, fall: 1.4, s: 3, seed: 5 }),
});
// 83.18 "Airlines guard them like gold." — the Boss hugs a slot behind lasers, guard on watch
shot(83.06, 'hall', 'hall', {
  cam: [[83.06, [15.5, 1.8, -2.6], [13.6, 1.5, -6.2], 46, 6], [84.56, [16.2, 2.2, -2.0], [13.2, 1.7, -6.4], 50, -4, 'easeOut']],
  w: (t, f, S) => ({ lasers: true, tokens: [{ p: [14.1, 1.25, -5.5], r: [0, 0.2 * sin(t * 3), 0], s: 1.2 }] }),
  act: (t, f) => [A('boss', f, 14.1, 0.2, -5.8, { expr: 'smugsmile', L: 'hold', R: 'hold' }), A('guard', f, 11.8, 0, -6.4, { expr: 'stern', L: 'cross', R: 'cross', look: 1 })],
  fx: (t) => sparkle(t, [14.1, 1.3, -5.4], 6, 0.6, 0.6, 3),
});
// 84.68 "But there's a catch." — Klaus nets a slot right out of the air
shot(84.56, 'hall', 'hall', {
  cam: [[84.56, [2.0, 1.7, 2.5], [0, 1.6, -2], 48, -6], [85.56, [1.2, 1.5, 1.6], [-0.4, 1.7, -2], 42, 5, 'easeOut']],
  kicks: [[85.05, 0.3]],
  w: (t) => ({ tokens: [{ p: t < 85.05 ? arc(t, 84.56, 85.05, [3, 2.6, -2], [-0.3, 2.0, -1.9], 0.6) : [-0.3, 2.0, -1.9], r: [t * 5, t * 7, 0] }], net: { p: [-0.3, 1.75, -1.9], r: [0, 0, 0.4 - 0.5 * SS(t, 84.8, 85.05)] } }),
  act: (t, f) => [A('klaus', f, -0.8, 0, -2.0, { expr: t > 85.05 ? 'smugsmile' : 'think', L: 'hip', R: 'up' })],
  fx: (t) => burst(t, 85.05, [-0.3, 2.0, -1.9], 6, 'spark', { v: 1.2, up: 1.2, g: -2, s: 0.7, life: 0.5, face: true, noink: true }),
});
// 85.64 "It's called use it or lose it." — the neon flickers on, Klaus points
shot(85.56, 'hall', 'hall', {
  cam: [[85.56, [-1.4, 2.0, -9.2], [-3.0, 3.8, -17.6], 50, 5], [87.36, [-0.8, 1.8, -9.8], [-2.8, 3.4, -17.6], 52, -4, 'easeOut']],
  lightMod: (t) => ({ vig: 0.28 }),
  act: (t, f) => [A('klaus', f, -2.4, 0, -14.4, { expr: 'stern', L: 'hip', R: t > 86.1 ? 'point' : 'hang', talk: t > 86.1 && t < 87, look: -1 }, { mirror: true })],
  fx: (t) => sparkle(t, [-3.2, 5, -17.3], 8, 3, 0.8, 6),
});
// 87.46 "In Europe, an airline normally has to fly" — Klaus over the Europe map
shot(87.36, 'ops', 'ops', {
  cam: [[87.36, [0.6, 2.4, 1.8], [1.1, 1.45, -4.0], 52, -5], [89.46, [-0.2, 2.1, 1.2], [1.2, 1.5, -4.0], 48, 5, 'easeOut']],
  w: (t) => ({ ghosts: 120, flights: 3414 }),
  act: (t, f) => [A('klaus', f, 1.5, 0, -4.0, { expr: 'stern', talk: true, L: 'hip', R: 'point', look: -1 })],
});
// 89.58 "at least eighty percent of its scheduled slots." — gauge needle swings to 80%
shot(89.46, 'hall', 'hall', {
  cam: [[89.46, [3.4, 3.4, -12.2], [3.4, 3.4, -17.5], 48, 6], [91.76, [1.5, 3.0, -11.6], [3.2, 3.3, -17.5], 52, -5, 'easeOut']],
  w: (t) => ({ gauge: 0.25 + 0.55 * BK(t, 89.9, 90.5) + 0.01 * sin(t * 30) * R(t, 90.4, 90.8) }),
  act: (t, f) => [A('klaus', f, 2.1, 0, -16.2, { expr: t > 90.4 ? 'smugsmile' : 'neutral', L: 'hip', R: 'point', look: 1 })],
  fx: (t) => burst(t, 90.4, [3.4, 4.6, -17.2], 8, 'spark', { v: 1.5, up: 1.5, g: -3, s: 0.9, life: 0.6, face: true, noink: true }),
});
// 91.86 "If it doesn't, those slots can be handed" — Klaus plucks a slot from the Boss
shot(91.76, 'hall', 'hall', {
  cam: [[91.76, [0.1, 1.6, 2.9], [0.05, 1.4, 0], 48, -5], [93.36, [-0.2, 1.65, 2.5], [0.05, 1.4, 0], 44, 5, 'easeOut']],
  w: (t) => ({ tokens: [{ p: arc(t, 92.6, 93.2, [0.5, 1.25, 0.15], [-0.4, 1.3, 0.15], 0.3), r: [0, t * 3, 0] }] }),
  act: (t, f) => [A('boss', f, 0.55, 0, 0, { expr: t > 92.8 ? 'shock' : 'nervous', L: t > 92.8 ? 'up' : 'hold', R: 'hold' }), A('klaus', f, -0.45, 0, 0, { expr: 'stern', L: 'hip', R: 'holdUp' })],
});
// 93.86 "to a rival." — Vince snatches it with a smug grin
shot(93.36, 'hall', 'hall', {
  cam: [[93.36, [-0.9, 1.6, 2.7], [-0.95, 1.45, 0], 46, 6], [94.4, [-1.1, 1.55, 2.3], [-0.95, 1.45, 0], 42, -4, 'easeOut']],
  w: (t) => ({ tokens: [{ p: arc(t, 93.5, 93.95, [-0.4, 1.3, 0.15], [-1.35, 1.25, 0.2], 0.3), r: [0, t * 3, 0] }] }),
  act: (t, f) => [A('klaus', f, -0.45, 0, 0, { expr: 'neutral', L: 'hip', R: 'holdUp' }), A('vince', f, -1.45, 0, 0, { expr: t > 93.95 ? 'smugsmile' : 'grin', L: 'hold', R: 'hold' })],
  fx: (t) => sparkle(t, [-1.35, 1.3, 0.25], 5, 0.4, 0.5, 4),
});
// 94.46 "Maybe forever." — into the GREENJET safe: slam, chains, lock
shot(94.4, 'hall', 'hall', {
  cam: [[94.4, [0.6, 1.9, 14.4], [-0.3, 1.3, 8.8], 54, -5], [95.36, [0.45, 1.8, 13.9], [-0.3, 1.3, 8.8], 54, 4, 'easeOut']],
  kicks: [[94.85, 0.4]],
  w: (t) => ({ safeOpen: 1 - SS(t, 94.55, 94.85), chained: t > 94.95, dial: t, tokens: t < 94.7 ? [{ p: arc(t, 94.4, 94.7, [-1.2, 1.3, 9.4], [0, 1.1, 8.3], 0.2) }] : [] }),
  act: (t, f) => [A('vince', f, -1.45, 0, 9.4, { expr: t > 94.9 ? 'wink' : 'smugsmile', L: 'hip', R: 'thumb' })],
  fx: (t) => burst(t, 94.85, [0, 1.2, 9.0], 8, 'puff', { v: 1.5, up: 0.8, g: 0, s: 0.4, life: 0.5, fade: true }),
});
// 95.40 "So when passengers stop showing up" — travellers fade out of the check-in hall
shot(95.36, 'terminal', 'terminal', {
  cam: [[95.36, [-6, 1.8, 6], [0, 1.6, -9], 48, -4], [97.06, [3, 2.2, 6.5], [0, 1.8, -9], 52, 4, 'smooth']],
  w: () => ({ board: 'normal' }),
  act: (t, f) => [A('clerk', f, 0, 0, -9.7, { expr: t > 96.4 ? 'bored' : 'smile', L: 'hip', R: 'wave' }), ...[['pax1', -3], ['pax2', 1.6], ['pax3', 3.8]].map(([id, x], i) => A(id, f, x - (t - 95.36) * 0.8, 0, -4.5, { expr: 'neutral', walk: walkPh(t, 95.4, 0.8) }, { alpha: 1 - SS(t, 95.9 + i * 0.25, 96.5 + i * 0.25) }))],
  fx: (t) => [...[0, 1, 2].flatMap((i) => burst(t, 96.3 + i * 0.25, [[-3, 1.6, 3.8][i], 1.0, -4.5], 5, 'puff', { v: 0.8, up: 0.8, g: 0, s: 0.35, life: 0.5, fade: true, seed: 40 + i }))],
});
// 97.10 "because of a pandemic," — virus balls bounce, masked travellers flee
shot(97.06, 'terminal', 'terminal', {
  cam: [[97.06, [-2, 1.4, 4], [1, 1.5, -3], 50, 6], [98.2, [-1.2, 1.6, 3.2], [1.5, 1.4, -3], 46, -5, 'easeOut']],
  act: (t, f) => [A('pax1', f, -1 + (t - 97.06) * 2.2, 0, -2.5, { expr: 'shock', walk: walkPh(t, 97.06, 2.2), L: 'up', R: 'up' }), A('pax2', f, 1.5 + (t - 97.06) * 2.0, 0, -3.5, { expr: 'nervous', walk: walkPh(t, 97.06, 2.0), L: 'mouth', R: 'up' })],
  fx: (t) => Array.from({ length: 9 }, (_, i) => ({ t: 'virus', p: [-3 + i * 1.0 + sin(t * 2 + i) * 0.4, 0.3 + Math.abs(sin(t * 4 + i)) * 1.6, -1 - (i % 3) * 1.5], r: [t * 2 + i, t * 3, 0], s: 1.1 })),
});
// 98.34 "a strike," — placards march
shot(98.2, 'terminal', 'terminal', {
  cam: [[98.2, [6, 1.4, 1.6], [3, 1.6, -4], 46, -6], [98.9, [5.4, 1.5, 1.2], [2.5, 1.7, -4], 42, 4, 'easeOut']],
  w: (t) => ({ placards: [{ p: [2.6 + (t - 98.2) * 0.8, 2.25 + 0.12 * Math.abs(sin(t * 9)), -3.9], rz: 0.15 * sin(t * 9) }, { p: [4.2 + (t - 98.2) * 0.8, 2.25 + 0.12 * Math.abs(sin(t * 9 + 1.5)), -4.4], rz: 0.15 * sin(t * 9 + 1.5) }] }),
  act: (t, f) => [A('striker1', f, 2.4 + (t - 98.2) * 0.8, 0, -4.0, { expr: 'angry', walk: walkPh(t, 98.2, 0.8), L: 'hip', R: 'up', talk: true }), A('striker2', f, 4.0 + (t - 98.2) * 0.8, 0, -4.5, { expr: 'angry', walk: walkPh(t, 98.3, 0.8), L: 'up', R: 'hip' })],
});
// 99.02 "a bad season," — the passenger chart nosedives
shot(98.9, 'terminal', 'terminal', {
  cam: [[98.9, [-11.2, 2.8, -1.8], [-14, 3.4, -7], 46, 5], [99.8, [-11.8, 2.4, -2.4], [-14, 3.0, -7], 50, -6, 'easeOut']],
  w: (t) => ({ chart: R(t, 98.95, 99.6) }),
  act: (t, f) => [A('clerk', f, -12.0, 0, -4.4, { expr: 'shock', L: 'mouth', R: 'hang', look: -1 })],
});
// 99.84 "the airline has two choices:" — the Boss hovers over two big buttons
shot(99.8, 'terminal', 'terminal', {
  w: () => ({ buttons: true }),
  cam: [[99.8, [0, 2.9, 5.6], [0, 1.2, 2], 48, -4], [101.66, [0.6, 2.2, 4.6], [0, 1.3, 2], 44, 4, 'easeOut']],
  act: (t, f) => [A('boss', f, 0.0, 0, 0.9, { expr: 'think', L: (t * 2 | 0) % 2 ? 'point' : 'hang', R: (t * 2 | 0) % 2 ? 'hang' : 'point', look: sin(t * 4) }, { mirror: ((t * 2) | 0) % 2 === 1 })],
});
// 101.76 "Cancel the flights" — CANCEL pressed, the board flips red
shot(101.66, 'terminal', 'terminal', {
  cam: [[101.66, [-0.9, 1.7, 3.4], [-0.85, 1.45, 1.6], 50, 6], [102.0, [-0.9, 1.75, 3.5], [-0.85, 1.5, 1.6], 50, 3], [102.7, [-0.6, 2.6, 5.4], [0, 3.6, -14], 50, -4, 'easeOut']],
  kicks: [[101.8, 0.3]],
  w: (t) => ({ buttons: true, press: 'cancel', pressF: 3053, board: t > 101.95 ? 'cancel' : 'normal', boardF: 3058 }),
  act: (t, f) => [A('boss', f, -0.85, 0, 0.9, { expr: 'stern', L: 'holdUp', R: 'hang' })],
});
// 102.76 "and lose the slots." — golden slots fly out of the Boss's hands and away
shot(102.7, 'terminal', 'terminal', {
  w: () => ({ buttons: true }),
  cam: [[102.7, [0.4, 1.6, 4.0], [0, 1.6, 0.8], 46, -5], [103.66, [0.9, 2.2, 4.6], [0, 2.4, 0], 52, 5, 'easeOut']],
  act: (t, f) => [A('boss', f, 0, 0, 0.9, { expr: 'shock', L: 'up', R: 'up' })],
  fx: (t) => Array.from({ length: 6 }, (_, i) => ({ t: 'slot', p: arc(t, 102.75 + i * 0.08, 103.6 + i * 0.08, [0, 1.3, 1.0], [-4 + i * 1.6, 6.5, -6], 1.5), r: [t * 6 + i, t * 4, 0], s: 1.2 })),
});
// 103.74 "Or fly them anyway." — FLY EMPTY pressed, the board flips green
shot(103.66, 'terminal', 'terminal', {
  cam: [[103.66, [0.95, 1.7, 3.4], [0.85, 1.45, 1.6], 50, -6], [104.0, [0.95, 1.75, 3.5], [0.85, 1.5, 1.6], 50, -3], [104.86, [0.6, 2.6, 5.4], [0, 3.6, -14], 50, 4, 'easeOut']],
  kicks: [[103.95, 0.3]],
  w: (t) => ({ buttons: true, press: 'fly', pressF: 3118, board: t > 104.1 ? 'ontime' : 'cancel', boardF: t > 104.1 ? 3123 : 3058 }),
  act: (t, f) => [A('boss', f, 0.85, 0, 0.9, { expr: t > 104.2 ? 'grin' : 'stern', L: 'hang', R: 'holdUp' })],
});
// 104.90 "Empty." — rush down the totally empty aisle
shot(104.86, 'cabin', 'cabin', {
  cam: (t) => { const z = 1 + (t - 104.86) * 9; return { pos: [0, 1.5, z], look: [0, 1.1, z + 6], fov: 56, roll: 8 * sin(t * 3) }; },
  w: (t) => ({ cabinView: 'air', tumble: { p: [-0.1, 0.25 + Math.abs(sin(t * 7)) * 0.2, 8.5 - (t - 104.86) * 2], r: [0, 0, t * 9], s: 1 } }),
});
// 105.48 "And that's exactly what happened." — press pack, flashbulbs
shot(105.4, 'terminal', 'terminal', {
  cam: [[105.4, [17, 1.3, 2.5], [14, 1.6, -3], 48, 5], [106.9, [11.5, 1.8, 3.2], [14, 1.8, -3], 52, -5, 'smooth']],
  flash: (t) => 0.45 * (pulse(t, 105.8, 0.12) + pulse(t, 106.3, 0.12)),
  act: (t, f) => [A('rep1', f, 12.8, 0, -1.6, { expr: 'grin', L: 'holdUp', R: 'holdUp', propR: 'camera' }), A('rep2', f, 14.2, 0, -1.4, { expr: 'think', L: 'hold', R: 'point', propL: 'notebook' }), A('rep3', f, 15.5, 0, -1.7, { expr: 'shock', L: 'holdUp', R: 'holdUp', propR: 'camera' })],
  fx: (t) => [...(on(t, 105.75, 105.95) ? [{ t: 'flashbulb', p: [12.9, 1.75, -1.4], face: true, s: 1.4, noink: true }] : []), ...(on(t, 106.25, 106.45) ? [{ t: 'flashbulb', p: [15.4, 1.75, -1.5], face: true, s: 1.4, noink: true }] : [])],
});
// 106.96 "In the winter of 2021," — WINTER 2021 banner, snow beyond the glass
shot(106.9, 'terminal', 'terminal', {
  cam: [[106.9, [14, 5.6, -1.6], [14, 6.6, -6.7], 44, -4], [108.46, [13, 3.2, 1.4], [14, 4.8, -6.7], 52, 5, 'easeOut']],
  w: () => ({ counter: 0, counterLabel: 'EMPTY FLIGHTS' }),
  fx: (t) => rain(t, 'confetti', { c: [14, 5.5, -5], box: [7, 5, 2], n: 30, fall: 1.2, s: 1.5, c2: '#ffffff', seed: 9 }),
});
// 108.54 "the boss of Lufthansa admitted" — the Boss strides to the podium
shot(108.46, 'terminal', 'terminal', {
  cam: [[108.46, [17.5, 1.7, 0.8], [15, 1.6, -4.6], 46, -5], [109.76, [16.2, 1.6, -0.6], [14.2, 1.7, -5], 42, 5, 'easeOut']],
  flash: (t) => 0.4 * pulse(t, 109.3, 0.12),
  act: (t, f) => { const x = 16.4 - 2.3 * SS(t, 108.5, 109.5); return [A('boss', f, x, 0.3, -5.6, { expr: 'smugsmile', walk: t < 109.5 ? walkPh(t, 108.5) : null, L: 'hang', R: t > 109.5 ? 'wave' : 'hang' })]; },
});
// 109.76 "his airline would run around" — close at the mics, sweating
shot(109.76, 'terminal', 'terminal', {
  cam: [[109.76, [14.4, 2.2, -2.2], [14, 1.85, -5.6], 40, 4], [111.0, [14.6, 2.1, -2.7], [14, 1.85, -5.6], 34, -3, 'easeOut']],
  act: (t, f) => [A('boss', f, 14, 0.3, -5.6, { expr: 'nervous', talk: true, L: 'hold', R: 'hold' })],
  dof: { focus: 3.4, cinf: 3 },
  fx: (t) => burst((t % 0.5) + 109.8, 109.8, [14.3, 2.2, -5.4], 2, 'drop', { v: 0.6, up: 1, g: -5, s: 1, life: 0.5, seed: (t * 2) | 0 }),
});
// 111.10 "eighteen thousand empty, unnecessary flights" — the counter rolls to 18,000
shot(111.0, 'terminal', 'terminal', {
  cam: [[111.0, [14, 3.0, 3.5], [14, 3.3, -6.8], 50, -3], [112.4, [14, 3.0, 2.2], [14, 3.2, -6.8], 46, 3, 'easeOut']],
  kicks: [[111.9, 0.3]],
  w: (t) => ({ counter: 18000 * EO(t, 111.2, 111.95), counterLabel: 'EMPTY FLIGHTS' }),
  act: (t, f) => [A('boss', f, 15.4, 0.3, -5.2, { expr: 'nervous', L: 'mouth', R: 'hang', look: -1 })],
  fx: (t) => burst(t, 111.95, [14, 3.3, -6.4], 18, 'confetti', { v: 3, up: 3, g: -4, s: 2, life: 1.0, c: '#ffd23f' }),
});
// 112.50 "...unnecessary flights" — reporters' jaws drop, flashes, notes fly
shot(112.4, 'terminal', 'terminal', {
  cam: [[112.4, [14.2, 1.6, 2.2], [14, 1.6, -1.6], 48, 6], [114.1, [13.4, 1.8, 2.6], [14.2, 1.6, -1.6], 44, -5, 'easeOut']],
  flash: (t) => 0.5 * (pulse(t, 112.7, 0.12) + pulse(t, 113.3, 0.12) + pulse(t, 113.8, 0.12)),
  act: (t, f) => [A('rep1', f, 12.8, 0, -1.6, { expr: 'shock', L: 'mouth', R: 'holdUp', propR: 'camera' }), A('rep2', f, 14.2, 0, -1.4, { expr: 'shock', L: 'up', R: 'up', propL: 'notebook' }), A('rep3', f, 15.5, 0, -1.7, { expr: 'shock', L: 'holdUp', R: 'holdUp', propR: 'camera' })],
  fx: (t) => [...burst(t, 112.8, [14.2, 1.7, -1.2], 8, 'paper', { v: 1.4, up: 2.6, g: -3, s: 1.4, life: 1.3, seed: 33 }), ...[0, 1, 2].map((i) => ({ t: 'bang', p: [12.8 + i * 1.35, 2.25 + 0.05 * sin(t * 12 + i), -1.5], r: [0, 0, 0.2 * sin(t * 9 + i)], s: 0.7 * BK(t, 112.5 + i * 0.12, 112.8 + i * 0.12) + 0.001 }))],
});
// 114.20 "just to hold on to its takeoff and landing rights." — the Boss hugs TAKEOFF + LANDING slots
shot(114.1, 'hall', 'hall', {
  cam: (t) => { const a = 0.4 - (t - 114.1) * 0.45; return { pos: [-12.6 + 2.2 * sin(a), 1.8, -2.2 + 2.2 * cos(a)], look: [-12.6, 1.35, -3.0], fov: 46, roll: 5 * sin(t) }; },
  w: (t) => ({ pairGone: true, glassUp: true, tokens: [{ p: [-12.85, 1.3, -2.85], r: [0, 0.3 * sin(t * 2), 0.2] }, { p: [-12.35, 1.3, -2.85], r: [0, 0.3 * sin(t * 2 + 1), -0.2] }] }),
  act: (t, f) => [A('boss', f, -12.6, 0, -3.0, { expr: 'beam', L: 'hold', R: 'hold' }, { s: 1 + 0.02 * sin(t * 10) })],
  fx: (t) => [...[0, 1, 2].map((i) => ({ t: 'heart', p: [-12.6 + (i - 1) * 0.4, 2.2 + ((t * 0.6 + i / 3) % 1) * 0.6, -2.9], face: true, s: 1 })), ...sparkle(t, [-12.6, 1.3, -2.8], 4, 0.4, 0.5, 8)],
});
// 116.84 "Its sister airline, Brussels Airlines," — Bea takes the podium
shot(116.74, 'terminal', 'terminal', {
  cam: [[116.74, [11.6, 1.9, -0.2], [14.3, 1.8, -5.4], 48, 5], [118.8, [12.6, 2.0, -1.4], [14.4, 1.85, -5.6], 44, -4, 'easeOut']],
  w: () => ({ counter: 18000, counterLabel: 'EMPTY FLIGHTS', scrBg: '#5a1424' }),
  act: (t, f) => [A('bea', f, 14, 0.3, -5.6, { expr: 'smugsmile', talk: t > 117.8, L: 'wave', R: 'hip' }), A('boss', f, 15.3, 0.3, -5.4, { expr: 'smile', L: 'thumb', R: 'hang', look: -1 })],
});
// 118.90 "expected another three thousand." — "+3,000" climbs on the screen
shot(118.8, 'terminal', 'terminal', {
  cam: [[118.8, [13.2, 2.6, 2.6], [14, 2.9, -6.8], 50, -4], [120.6, [14.4, 2.8, 1.6], [14, 2.9, -6.8], 46, 4, 'easeOut']],
  kicks: [[120.1, 0.25]],
  w: (t) => ({ counter: 3000 * EO(t, 119.4, 120.2), counterPlus: true, counterLabel: 'MORE EMPTY FLIGHTS', scrBg: '#5a1424' }),
  act: (t, f) => [A('bea', f, 12.8, 0.3, -5.2, { expr: 'beam', L: 'up', R: 'hip' })],
});
// 120.72 "Climate activists were furious." — at the fence in the snow
shot(120.6, 'apron', 'apron', {
  cam: [[120.6, [1.5, 1.7, 90.2], [1.5, 1.65, 93.5], 60, -5], [122.46, [1.8, 1.8, 89.8], [1.5, 1.7, 93.5], 58, 5, 'easeOut']],
  w: (t) => ({ wind: [3, 0, -0.5] }),
  act: (t, f) => [A('act1', f, 0.8 + 0.05 * sin(t * 14), 0, 93.4, { expr: 'angry', talk: true, L: 'up', R: 'up' }), A('act2', f, 1.5, 0, 93.6, { expr: 'angry', L: 'holdUp', R: 'holdUp' }), A('act3', f, 2.2 + 0.05 * sin(t * 12), 0, 93.4, { expr: 'angry', talk: true, L: 'up', R: 'point' })],
  fx: (t) => [{ t: 'placard', p: [1.5, 2.35 + 0.1 * Math.abs(sin(t * 8)), 93.45], r: [0, PI, 0.15 * sin(t * 8)], s: 1 }, ...[0, 1].map((i) => ({ t: 'bang', p: [0.8 + i * 1.4, 2.35 + 0.05 * sin(t * 10 + i), 93.3], r: [0, 0, 0.2 * sin(t * 7 + i)], s: 0.7 }))],
});
// 122.58 "Tonnes and tonnes of carbon burned" — the empty jet climbs out trailing CO2 clouds
shot(122.46, 'apron', 'apron', {
  cam: [[122.46, [20, 3, 28], [-10, 6, 50], 50, 6], [124.36, [34, 6, 18], [-20, 14, 50], 56, -5, 'easeOut']],
  w: (t) => ({ rw: { x: -40 + (t - 122.46) * 40, z: 50, y: Math.max(0, t - 122.9) ** 2 * 4, pitch: 0.15 * SS(t, 122.9, 123.4), gear: t < 123.5 } }),
  fx: (t) => Array.from({ length: 22 }, (_, i) => { const tb = 122.5 + i * 0.08; if (t < tb) return null; const x = -40 + (tb - 122.46) * 40 - 14; const dt = t - tb; return { t: 'co2', p: [x - dt * 4, Math.max(0, tb - 122.9) ** 2 * 4 + 1.5 + dt * 1.2, 50 + (i % 3 - 1) * 2], r: [0, i, 0], s: 2 + dt * 2.5 }; }).filter(Boolean),
});
// 124.40 "to move nothing from one city to another." — forklift loads a crate of NOTHING
shot(124.36, 'apron', 'apronN', {
  cam: [[124.36, [10.5, 2.0, -32], [5, 1.4, -26.5], 46, -5], [126.46, [9.0, 2.6, -32.5], [3, 1.6, -26.5], 50, 5, 'smooth']],
  w: (t) => { const u = SS(t, 124.4, 126.2); const x = 8 - 4 * u; return { fork: [x, 0.3 + 1.4 * SS(t, 125.6, 126.3), -26.5, -PI / 2], crate: [x - 1.6, 0.3 + 1.4 * SS(t, 125.6, 126.3) + 0.04, -26.5] }; },
  act: (t, f) => [A('bodo', f, 7.6 - 3.6 * SS(t, 124.4, 126.2), 0, -28.2, { expr: 'bored', walk: walkPh(t, 124.4, 0.8), L: 'hang', R: 'thumb' })],
  fx: (t) => [{ t: 'qmark', p: [6.4 - 4 * SS(t, 124.4, 126.2), 2.9 + 0.1 * sin(t * 5), -26.5], s: 0.8 }],
});
// 126.52 "And here's the strangest part." — Felix leans into the lens
shot(126.46, 'sky', 'cockpitA', {
  cam: [[126.46, ca(0.3, 1.65, 1.45), ca(0.62, 1.2, -0.35), 48, -5], [127.96, ca(0.38, 1.55, 1.25), ca(0.62, 1.25, -0.15), 40, 5, 'easeIn']],
  w: () => ({ speed: 50, plane: false, cockpit: { thrust: 0.5, alt: 34000, dest: 'EBBR', clip: false } }),
  act: (t, f) => [A('felix', f, ...ca(0.62, 0.07, -0.35 + 0.25 * SS(t, 126.5, 127.3)), { pose: 'sit', expr: 'sly', L: 'mouth', R: 'hang', look: 0 })],
});
// 128.00 "Nobody broke a rule." — Klaus can't snap THE RULE
shot(127.96, 'hall', 'hall', {
  cam: [[127.96, [0.3, 1.7, -9.6], [0.0, 1.6, -13], 48, 6], [129.1, [0.8, 1.6, -10.2], [0.0, 1.6, -13], 42, -5, 'easeOut']],
  w: (t) => ({ ruler: { p: [0, 1.5 + 0.04 * sin(t * 30), -12.8], r: [0, 0, 0.05 * sin(t * 25)], bend: 0 } }),
  act: (t, f) => [A('klaus', f, 0, 0, -13.1, { expr: 'angry', L: 'holdUp', R: 'holdUp' }, { roll: 0.06 * sin(t * 25) })],
  fx: (t) => burst((t % 0.4) + 128, 128, [0.3, 2.0, -12.9], 2, 'drop', { v: 0.6, up: 1.2, g: -5, s: 1, life: 0.4, seed: (t * 3) | 0 }),
});
// 129.30 "The rule is the reason." — the rulebook glows: THE RULE 80%
shot(129.1, 'hall', 'hall', {
  cam: [[129.1, [-1.8, 2.5, -6.4], [-4.38, 1.6, -10.69], 54, -4], [130.46, [-2.4, 2.2, -7.2], [-4.61, 1.7, -11.12], 54, 5, 'easeOut']],
  w: (t) => ({ bookGlow: t > 129.3 }),
  act: (t, f) => [A('klaus', f, -5.4, 0, -10.9, { expr: 'smugsmile', L: 'hip', R: 'point', look: 1 })],
  fx: (t) => sparkle(t, [-4.0, 1.6, -11.3], 8, 0.8, 0.6, 12),
});
// 130.52 "Because to an airline, an empty seat" — the Boss shrugs at one empty seat
shot(130.46, 'cabin', 'cabin', {
  cam: [[130.46, [0.1, 1.55, ez(11) - 2.6], [-0.15, 1.15, ez(11) + 0.1], 58, 5], [131.8, [0.05, 1.5, ez(11) - 2.2], [-0.2, 1.1, ez(11) + 0.1], 54, -4, 'easeOut']],
  w: () => ({ cabinView: 'air' }),
  act: (t, f) => [A('boss', f, 0.15, 0, ez(11) + 0.25, { expr: 'bored', L: 'hip', R: 'wave', look: -1 })],
});
// 132.18 "is a small loss." — one tiny coin drops on the seat
shot(131.8, 'cabin', 'cabin', {
  cam: [[131.8, [-0.4, 1.05, ez(11) - 0.42], [-0.58, 0.5, ez(11)], 50, -5], [133.46, [-0.45, 0.95, ez(11) - 0.4], [-0.58, 0.5, ez(11)], 42, 4, 'easeOut']],
  w: () => ({ cabinView: 'air' }),
  fx: (t) => [{ t: 'coin', p: [-0.58, 0.5 + 0.9 * (1 - EO(t, 132.4, 132.8)) + 0.04 * Math.abs(wob(t, 132.8, 4)), ez(11) - 0.02], r: [PI / 2 * (1 - SS(t, 132.4, 132.8)), t * 2, 0], s: 0.7 }, ...sparkle(t, [-0.58, 0.6, ez(11) - 0.05], 2, 0.1, 0.3, 4)],
});
// 133.56 "But an empty slot is a gift" — the gift box lands, the Boss freezes
shot(133.46, 'hall', 'hall', {
  cam: [[133.46, [0.6, 1.4, 3.0], [0, 0.9, 0], 46, 6], [134.8, [0.2, 1.2, 2.4], [0, 0.9, 0], 40, -4, 'easeOut']],
  kicks: [[133.95, 0.3]],
  w: (t) => ({ gift: { p: [0, 2.4 * (1 - EO(t, 133.6, 133.95)), 0], ry: t * 0.6, s: 1 + 0.1 * wob(t, 133.95) } }),
  act: (t, f) => [A('boss', f, 1.3, 0, -0.6, { expr: t > 134.0 ? 'shock' : 'neutral', L: 'mouth', R: 'hang', look: -1 })],
  fx: (t) => burst(t, 133.95, [0, 0.2, 0], 8, 'puff', { v: 1.2, up: 0.5, g: 0, s: 0.35, life: 0.5, fade: true }),
});
// 134.86 "to the competition." — Vince opens it: a golden slot rises, confetti
shot(134.8, 'hall', 'hall', {
  cam: [[134.8, [-0.3, 1.6, 3.2], [-0.25, 1.3, 0], 48, -5], [136.0, [-0.6, 1.9, 3.6], [-0.25, 1.5, 0], 52, 5, 'easeOut']],
  w: (t) => ({ gift: { p: [0, 0, 0], ry: 0.3, open: t > 135.1 } }),
  act: (t, f) => [A('vince', f, -0.75, 0, 0.2, { expr: t > 135.1 ? 'beam' : 'grin', L: 'up', R: 'up' })],
  fx: (t) => [...burst(t, 135.1, [0, 1.0, 0], 30, 'confetti', { v: 2.2, up: 4, g: -4, s: 2, life: 1.2, seed: 7 }), ...sparkle(t, [0, 1.1, 0], 6, 0.5, 0.6, 2)],
});
// 136.10 "And they never give it back." — rival jets parade through the golden gate, fireworks; our crew stunned
shot(136.0, 'apron', 'apronGold', {
  cam: [[136.0, [-12, 2.0, 32.6], [8, 8, 50], 50, -5], [137.44, [-18, 4.2, 31.4], [16, 10, 50], 58, 6, 'easeOut']],
  w: (t) => ({ gate: { x: 0 }, thanks: true, rivals: { x: -40 + (t - 136) * 60, z: 50, gap: 55, y: 7, climb: 0.02, pitch: 0.08 } }),
  act: (t, f) => [A('boss', f, -10.6, 0, 36.2, { expr: 'shock', L: 'mouth', R: 'up' }), A('felix', f, -11.9, 0, 36.8, { expr: 'shock', L: 'up', R: 'up' }), A('otto', f, -9.4, 0, 36.9, { expr: 'angry', L: 'hip', R: 'point' })],
  fx: (t) => [...[0, 1, 2].flatMap((k) => burst(t, 136.2 + k * 0.35, [-10 + k * 14, 18 + k * 3, 60], 18, 'firework', { v: 5, up: 3, g: -2, s: 1.5, life: 1.0, flat: 0.4, seed: 50 + k })), ...sparkle(t, [0, 9, 50], 10, 10, 3, 6)],
});
