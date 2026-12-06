// Shots 2: legend one — the hermit, the palace shadow, every roof fell (frames 1647-2732)
import { H, clamp, lerp, lerp3, R, sm, eo, ei, hash, sub, addv, norm, ck, orbitCam, cardPt, lk, arm, osc, mk, hermitCard, burst, column, orbit, ringFx, popS, drift, bird, WD } from './helpers.js';
import { birdsAcross, walkPh } from './shots1.js';

const HS = [40.8, 20.55, -109.8]; // hermit's seat
const herm = (T, f, o = {}) => hermitCard(T, f, HS[0], HS[1], HS[2], o);
const finger = (c) => cardPt(c, { x: HS[0], y: HS[1], z: HS[2] }, -0.28, 1.07);
const BOUND = { x: 37, y: 20.06, z: -110, ry: 0, s: 1 };
let H2 = null;
const house2 = () => { if (H2) return H2; const hs = WD().houses; let hb = null, hd = 1e9; for (const h of hs) { const d = Math.hypot(h.x - 16, h.z + 14); if (d < hd && h.w > 4.6) { hd = d; hb = h; } }
  H2 = { h: hb, n: [Math.sin(hb.ry), 0, Math.cos(hb.ry)], t: [Math.cos(hb.ry), 0, -Math.sin(hb.ry)], C: [hb.x, hb.y, hb.z] }; return H2; };
const roofY = (f) => { const { h } = house2(); if (f < 2539) return h.top + 0.15 + 2.8 * (1 - eo(R(f, 2455, 2476))); return lerp(h.top + 0.15, h.floor + 0.25, ei(R(f, 2539, 2551))); };
const villagerSpots = () => WD().houses.filter((h, i) => i % 9 === 2).slice(0, 6);

export const SHOTS2 = [
  // 41 "Long before any of this was built" — the city sinks back into the bare hill
  { id: 'before', a: 1647, tr: 'dis', era: 'build', light: 'day', light2: ['past', (f) => sm(R(f, 1650, 1690))],
    cam: ck(1647, [[0, [40, 55, 40], [0, 8, -50], 45, -3], [55, [62, 44, -8], [4, 10, -70], 42, 3, 'smooth']]),
    w: (f) => ({ cityRise: 1 - sm(R(f, 1652, 1688)), palaceRise: 1 - sm(R(f, 1662, 1696)), roofs: false, goods: false, hut: 'hut' }),
    fx: (f, o) => { const hs = WD().houses; for (let k = 0; k < 12; k++) { const h = hs[(k * 7) % hs.length]; burst(o, f, 1654 + k * 3, { at: [h.x, h.y + 0.5, h.z], n: 6, type: 'puff', c: '#d8c8a8', sp: 3, s: 1.0, up: 1.5, dur: 26, seed: k }); }
      burst(o, f, 1680, { at: [0, 21, -110], n: 12, type: 'puff', c: '#d8c8a8', sp: 8, s: 2.2, up: 3, dur: 28 }); } },
  // 42 "a holy man named Guru Balu Nath" — the hermit alone on the hill, incense curling
  { id: 'hermit', a: 1700, era: 'before', light: 'past',
    cam: ck(1700, [[0, [37.0, 21.4, -103.0], [40.8, 21.3, -109.8], 40, -3], [28, [43.6, 21.6, -104.4], [40.8, 21.4, -109.8], 38, 2, 'easeOut', [[40.5, 21.5, -102.6]]], [61, [36.6, 21.6, -104.2], [39.4, 21.1, -108.8], 40, -2, 'smooth']]),
    act: (f, T) => [herm(T, f, { expr: 'sleepy' })],
    fx: (f, o) => { const w = WD(); column(o, f, { at: [w.incenseTip.x, w.incenseTip.y, w.incenseTip.z], n: 12, type: 'orb', c: ['#fff4e0', '#f4e8ff'], h: 1.4, s: 0.03, sp: 0.02, wob: 0.06, a: 0.45 }); orbit(o, f, { at: [HS[0], HS[1] + 0.9, HS[2]], n: 7, r: 0.9, s: 0.04, c: '#ffe08a', sp: 0.04 });
      drift(o, f, { at: [40, 21, -106], n: 8, r: 4, c: ['#8ab050', '#c9a24e'], s: 0.1 }); } },
  // 43 "meditated on this hill" — wide orbit, pulses of calm
  { id: 'meditate', a: 1760, era: 'before', light: 'past',
    cam: ck(1760, [[0, [62, 36, -84], [42, 21, -110], 40, 3], [40, [26, 32, -80], [41, 21, -110], 38, -3, 'smooth']]),
    act: (f, T) => [herm(T, f, { expr: 'sleepy', dy: 0.12 + 0.08 * Math.sin(f * 0.1) })],
    fx: (f, o) => { for (const f0 of [1762, 1774, 1786, 1798]) ringFx(o, f, f0, { at: [HS[0], HS[1] + 0.3, HS[2]], r0: 0.4, r1: 5, c: '#ffd86a', dur: 18 }); birdsAcross(o, f, 1760, { at: [30, 30, -100], v: [0.25, 0.02, -0.08], n: 5, s: 1.6 }); } },
  // 44 "When the king's family asked to build a city here" — the royal family petitions him
  { id: 'family', a: 1799, era: 'before', light: 'past',
    cam: ck(1799, [[0, [35.2, 23.6, -98.2], [39.5, 20.7, -107.4], 42, 2], [70, [36.2, 23.4, -99.4], [39.6, 20.8, -107.6], 38, -2, 'smooth']]),
    act: (f, T, c) => { const p = mk(T, f); const t = sm(R(f, 1799, 1826)); const k = (a, b) => lerp3(a, b, t);
      const K = k([34.0, 0, -100.2], [37.8, 0, -104.0]), Q = k([33.0, 0, -99.6], [36.9, 0, -103.4]), P = k([34.8, 0, -99.4], [38.5, 0, -103.0]); const wk = t < 1 ? walkPh(f, 1799, 0.14) : null;
      return [herm(T, f, { expr: f < 1840 ? 'sleepy' : 'neutral', look: -0.4 }),
        p('king', K[0], K[2], { y: 20, walk: wk, expr: 'smile', R: f > 1829 ? 'holdUp' : 'hang', propR: f > 1829 ? 'scrollOpen' : null, lean: f > 1829 && f < 1850 ? 0.18 : 0, talk: f > 1830, look: 0.6 }),
        p('queen', Q[0], Q[2], { y: 20, walk: wk, expr: 'smile', look: 0.6 }), p('prince', P[0], P[2], { y: 20, walk: wk, expr: 'beam', R: 'wave', look: 0.6 })]; },
    fx: (f, o, c) => { burst(o, f, 1850, { at: [37.9, 21.9, -103.8], n: 8, type: 'star', c: ['#ffd84a', '#fff'], sp: 0.9, s: 0.07, face: true, dur: 16 }); } },
  // 45 "he said yes" — one eye opens, a nod
  { id: 'yes', a: 1868, era: 'before', light: 'past',
    cam: ck(1868, [[0, [39.2, 21.5, -106.2], [40.8, 21.35, -109.8], 38, 2], [28, [39.5, 21.5, -106.8], [40.8, 21.35, -109.8], 34, -2, 'easeOut']]),
    act: (f, T) => [herm(T, f, { expr: f < 1874 ? 'sleepy' : 'smile', headTilt: f > 1879 && f < 1890 ? Math.sin((f - 1879) * 0.6) * 10 : 0 })],
    fx: (f, o) => burst(o, f, 1881, { at: [HS[0], HS[1] + 1.6, HS[2]], n: 6, type: 'star', c: '#ffe08a', sp: 0.6, s: 0.05, face: true, dur: 14 }) },
  // 46 "on one condition" — one finger up
  { id: 'condition', a: 1895, era: 'before', light: 'past', kicks: [[1904, 0.8]],
    cam: ck(1895, [[0, [38.3, 21.4, -104.8], [40.8, 21.6, -109.8], 40, -3], [32, [39.2, 21.3, -106.2], [40.8, 21.6, -109.8], 38, 2, 'easeOut']]),
    act: (f, T) => [herm(T, f, { expr: f < 1902 ? 'smile' : 'stern', L: arm('hang', 'up', R(f, 1899, 1905)) })],
    fx: (f, o, c) => { if (f >= 1904) { const p = finger(c); o.push({ type: 'star', x: p[0], y: p[1] + 0.12, z: p[2], s: 0.1 * popS(f, 1904, 6), c: '#ffe27a', rz: f * 0.1, face: true }); ringFx(o, f, 1904, { at: [p[0], p[1] + 0.12, p[2]], r0: 0.03, r1: 0.2, c: '#ffe27a', face: true, dur: 10 }); } } },
  // 47 "the shadow of the palace must never touch his home" — the rule, drawn on the ground
  { id: 'rule', a: 1926, era: 'build', light: 'past', L: (f, L) => { L.az = 175; L.el = 22; },
    cam: ck(1926, [[0, [49, 31, -107], [31, 20, -112], 44, -2], [81, [46, 27, -109], [32, 20, -112], 42, 3, 'smooth']]),
    w: (f) => ({ cityRise: 0.35, shadow: { x: 15, y: 20.08, z: -118, len: lerp(11, 19.2, sm(R(f, 1938, 1985))), w: 1, a: 0.7 }, boundary: { ...BOUND, s: popS(f, 1930, 10) } }),
    act: (f, T) => [herm(T, f, { expr: f < 1964 ? 'stern' : 'angry', R: f > 1970 ? osc(f, 'point', 'hang', 0.7) : 'hang', look: -0.8 })],
    fx: (f, o) => drift(o, f, { at: [34, 20.4, -110], n: 8, r: 3, type: 'leaf', c: ['#c9a24e', '#8ab050'], s: 0.12 }) },
  // 48 "Never." — hard cut to his face
  { id: 'never', a: 2006, tr: 'cut', era: 'build', light: 'past', kicks: [[2009, 1.5]], hh: 0.6,
    cam: ck(2006, [[0, [40.0, 21.5, -107.4], [40.8, 21.45, -109.8], 32, -3], [17, [40.1, 21.5, -107.6], [40.8, 21.45, -109.8], 29, 2, 'easeOut']]),
    w: () => ({ cityRise: 0.35 }),
    act: (f, T) => [herm(T, f, { expr: 'angry', R: 'point', headTilt: -4 })],
    fx: (f, o) => { const s = popS(f, 2009, 6); if (s > 0) o.push({ type: 'x', x: HS[0] + 0.5, y: HS[1] + 1.3, z: HS[2] - 0.6, s: 1.3 * s, c: '#e03030', face: true }); } },
  // 49 "For a while everyone was careful" — builders measure the shadow, nervously
  { id: 'careful', a: 2022, era: 'build', light: 'past', L: (f, L) => { L.az = 175; L.el = 22; },
    cam: ck(2022, [[0, [20.6, 21.8, -102.4], [18.0, 21.0, -109], 40, 2], [55, [23.2, 21.6, -103.6], [18.4, 21.0, -109], 38, -3, 'smooth']]),
    w: (f) => ({ cityRise: lerp(0.35, 1, sm(R(f, 2022, 2072))), scaffold: true, shadow: { x: 15, y: 20.08, z: -118, len: 15 + Math.sin(f * 0.05) * 0.2, w: 1, a: 0.5 }, boundary: BOUND }),
    act: (f, T) => { const p = mk(T, f); return [p('builder1', 17.4, -109.2, { y: 20, expr: 'nervous', R: 'holdUp', propR: 'ruler', look: 0.6, lean: 0.08 }), p('builder2', 19.0, -107.8, { y: 20, expr: 'think', R: 'chin', look: -0.5 })]; },
    fx: (f, o) => drift(o, f, { at: [19, 21, -108], n: 8, r: 3, type: 'dust', c: '#e8dcc8', s: 0.04 }) },
  // 50 "But kings like taller palaces" — the new ruler wants more
  { id: 'taller', a: 2076, era: 'build', light: 'past',
    cam: ck(2076, [[0, [5.4, 21.6, -97.0], [2.2, 22.4, -104], 46, 3], [66, [7.0, 22.4, -95.0], [1.2, 26.0, -108], 46, -2, 'smooth']]),
    w: (f) => ({ scaffold: true, palx: R(f, 2110, 2118) }),
    act: (f, T) => { const p = mk(T, f); return [p('ruler', 2.4, -103.2, { y: 20.4, expr: f < 2100 ? 'smirk' : 'beam', R: f < 2106 ? 'chin' : 'up', headTilt: -8, look: -0.3 })]; },
    fx: (f, o) => burst(o, f, 2112, { at: [0, 33.4, -112], n: 12, type: 'puff', c: '#e8dcc8', sp: 4, s: 0.9, up: 1.5, flat: true, dur: 20 }) },
  // 51 "One day a ruler added more floors" — floors pop up one after another
  { id: 'floors', a: 2141, era: 'build', light: 'past', kicks: [[2176, 0.8], [2184, 0.8], [2192, 0.8]],
    cam: ck(2141, [[0, [9, 25, -88], [0, 30, -116], 44, -3], [62, [11, 42, -80], [0, 44, -118], 42, 3, 'smooth']]),
    w: (f) => ({ scaffold: true, palx: 1 + R(f, 2170, 2176) + R(f, 2178, 2184) + R(f, 2186, 2192) }),
    act: (f, T) => { const p = mk(T, f); return [p('ruler', 3.0, -102.6, { y: 20.4, expr: 'laugh', L: 'up', R: 'up', jump: Math.abs(Math.sin(f * 0.4)) * 0.08 }),
      p('builder1', -3.4, -103.0, { y: 20.4, expr: 'grin', R: osc(f, 'up', 'hold', 0.9), propR: 'hammer' }), p('builder2', 6.2, -103.4, { y: 20.4, expr: 'nervous', R: osc(f, 'up', 'hold', 0.9, 1.5), propR: 'hammer' })]; },
    fx: (f, o) => { [[2176, 37.6], [2184, 42.0], [2192, 46.4]].forEach(([f0, y], i) => burst(o, f, f0, { at: [0, y, -110], n: 12, type: 'puff', c: '#e8dcc8', sp: 4, s: 0.9, up: 1.2, flat: true, dur: 18, seed: i })); } },
  // 52 "and as the sun went down" — the tall palace against a sinking sun
  { id: 'sundown', a: 2202, era: 'build', light: 'sunset', L: (f, L) => { L.az = 215; L.el = lerp(9, 4, R(f, 2202, 2242)); },
    cam: ck(2202, [[0, [60, 30, -62], [0, 34, -118], 34, 2], [40, [74, 33, -50], [0, 36, -118], 38, -2, 'smooth']]),
    w: () => ({ palx: 4 }),
    fx: (f, o) => birdsAcross(o, f, 2202, { at: [40, 40, -80], v: [-0.3, 0.02, -0.15], n: 6, s: 2.0 }) },
  // 53 "the shadow slid across the ground" — low along the creeping edge
  { id: 'slide', a: 2241, era: 'build', light: 'sunset', L: (f, L) => { L.el = 4; },
    cam: (f) => { const l = lerp(15, 27, sm(R(f, 2241, 2292))); return { pos: [15 + l - 6, 30, -96], look: [15 + l + 2, 20, -112], fov: 44, roll: lerp(-3, 3, R(f, 2241, 2292)) }; },
    w: (f) => ({ palx: 4, shadow: { x: 15, y: 20.08, z: -118, len: lerp(15, 27, sm(R(f, 2241, 2292))), w: 1, a: 0.75 }, boundary: BOUND }),
    act: (f, T) => [herm(T, f, { expr: 'sleepy' })],
    fx: (f, o) => { const l = lerp(15, 27, sm(R(f, 2241, 2292))); drift(o, f, { at: [15 + l + 1, 20.4, -112], n: 12, r: 2.5, type: 'leaf', c: ['#c9a24e', '#8ab050', '#a86a2a'], s: 0.14, wind: 0.035 }); } },
  // 54 "and touched the hermit's home" — the shadow touches the hut; his eyes snap open
  { id: 'touch', a: 2291, era: 'build', light: 'sunset', L: (f, L) => { L.el = 4; }, kicks: [[2297, 1.4]], flashAt: [[2297, 0.6, 9]],
    cam: ck(2291, [[0, [35.5, 22.6, -100], [42, 21, -110], 42, -2], [10, [38.0, 22.0, -103.6], [41.5, 21.2, -110], 36, 3, 'easeOut'], [41, [38.6, 21.9, -104.6], [41.2, 21.3, -110], 34, -2, 'smooth']]),
    w: (f) => ({ palx: 4, shadow: { x: 15, y: 20.08, z: -118, len: lerp(27, 30.5, eo(R(f, 2291, 2299))), w: 1, a: 0.62 }, boundary: BOUND }),
    act: (f, T) => [herm(T, f, { expr: f < 2300 ? 'sleepy' : f < 2310 ? 'shock' : 'angry', jump: 0, dy: f > 2300 && f < 2306 ? 0.08 : 0 })],
    fx: (f, o) => { ringFx(o, f, 2298, { at: [44, 20.4, -112], r0: 1, r1: 9, c: '#b04aff', dur: 20 }); ringFx(o, f, 2304, { at: [44, 20.4, -112], r0: 1, r1: 7, c: '#ffd86a', dur: 18 }); } },
  // 55 "That night, the guide says," — back to the guide, voice low
  { id: 'night-guide', a: 2331, light: 'golden',
    cam: ck(2331, [[0, [0.4, 1.6, -35.0], [0, 1.5, -30], 44, 2], [49, [-0.2, 1.6, -33.4], [0, 1.5, -30], 44, -2, 'smooth']]),
    act: (f, T) => { const p = mk(T, f); return [p('guide', -0.8, -29.4, { expr: 'sly', talk: f > 2352, L: 'up', lean: 0.05 }), p('you', 0.8, -30, { expr: 'nervous', look: -0.7 })]; },
    fx: (f, o) => drift(o, f, { at: [0, 1.2, -30], n: 8, r: 2, type: 'dust', c: '#ffe2b8', s: 0.03 }) },
  // 56 "the city was cursed" — night, the curse ripples out from the hut, lightning
  { id: 'cursed', a: 2379, tr: 'dis', era: 'past', light: 'night', flashAt: [[2395, 0.45, 5], [2403, 0.35, 5]],
    cam: ck(2379, [[0, [30, 45, -30], [10, 12, -80], 44, -3], [33, [26, 40, -40], [12, 12, -86], 40, 3, 'easeOut']]),
    w: () => ({ goods: false }),
    fx: (f, o) => { ringFx(o, f, 2381, { at: [44, 21, -112], r0: 2, r1: 95, c: '#b04aff', dur: 30 }); ringFx(o, f, 2392, { at: [44, 21, -112], r0: 2, r1: 80, c: '#d07aff', dur: 26 });
      const hs = WD().houses; for (const [f0, k] of [[2395, 5], [2403, 23]]) if (f >= f0 && f < f0 + 4) { const h = hs[k]; o.push({ type: 'bolt', x: h.x, y: 16, z: h.z, s: [0.7, 32, 0.7], c: '#efe6ff' }); } } },
  // 57 "and every roof fell" — every roof slab drops at once
  { id: 'roofsfall', a: 2411, era: 'past', light: 'night', kicks: [[2437, 1.0]],
    cam: ck(2411, [[0, [8, 12, -10], [0, 2, -40], 44, -2], [42, [10, 9.5, -22], [0, 2, -50], 42, 3, 'smooth']]),
    w: (f) => ({ goods: false, roofFall: R(f, 2418, 2448) }),
    act: (f, T) => { const p = mk(T, f); const V = villagerSpots(); return V.slice(0, 3).map((h, i) => p(['villagerA', 'villagerB', 'villagerC'][i], h.x, h.z, { y: h.floor, expr: f < 2425 ? 'neutral' : 'shock', L: f < 2425 ? 'hang' : 'up', R: f < 2425 ? 'hang' : 'up', headTilt: -8 })); },
    fx: (f, o) => { const hs = WD().houses; for (let k = 0; k < 14; k++) { const h = hs[(k * 5 + 1) % hs.length]; burst(o, f, 2426 + (k % 7) * 3, { at: [h.x, h.top - 1.5, h.z], n: 6, type: 'puff', c: '#9a90a8', sp: 2.4, s: 0.8, up: 1.0, dur: 22, seed: k }); }
      for (let i = 0; i < 6; i++) burst(o, f, 2430 + i * 2, { at: [(i % 2 ? 5.6 : -5.6), 3.0, -8 - i * 6], n: 5, type: 'puff', c: '#9a90a8', sp: 1.6, s: 0.6, up: 0.8, dur: 20, seed: 40 + i }); } },
  // 58 "Even today they say" — a roofer lowers a brand-new roof onto a ruin
  { id: 'today', a: 2452, tr: 'dis', light: 'day',
    cam: (f) => { const { h, n, t, C } = house2(); const k = sm(R(f, 2452, 2490)); return { pos: [C[0] + n[0] * lerp(14, 11, k) + t[0] * lerp(4, 2, k), h.top + lerp(4.0, 3.2, k), C[2] + n[2] * lerp(14, 11, k) + t[2] * lerp(4, 2, k)], look: [C[0], h.top + lerp(-2.2, 0.6, k), C[2]], fov: 44, roll: lerp(-3, 2, k) }; },
    w: (f) => { const { h } = house2(); return { newRoof: { x: h.x, y: roofY(f), z: h.z, ry: h.ry, s: (h.w + 0.5) / 5.8 } }; },
    act: (f, T) => { const p = mk(T, f); const { h, t } = house2(); const on = f >= 2474; const { n } = house2(); const x = on ? h.x : h.x + n[0] * (h.d / 2 + 1.8) + t[0] * 1.0, z = on ? h.z : h.z + n[2] * (h.d / 2 + 1.8) + t[2] * 1.0; const y = on ? roofY(f) + 0.1 : H(x, z);
      return [p('roofer', x, z, { y, expr: 'grin', R: on ? 'thumb' : 'up', L: on ? 'hip' : 'up', jump: f >= 2474 && f < 2482 ? Math.sin((f - 2474) / 8 * Math.PI) * 0.4 : 0 })]; } },
  // 59 "if anyone builds a roof here" — hammering it down, sparks
  { id: 'builds', a: 2488, light: 'day',
    cam: (f) => { const { h } = house2(); const k = sm(R(f, 2488, 2537)); return orbitCam([h.x, roofY(f) + 1.3, h.z], lerp(0.5 + h.ry, -0.4 + h.ry, k), 4.4, 0.5, 40, lerp(3, -3, k), 0); },
    w: (f) => { const { h } = house2(); return { newRoof: { x: h.x, y: roofY(f), z: h.z, ry: h.ry, s: (h.w + 0.5) / 5.8 } }; },
    act: (f, T) => { const p = mk(T, f); const { h } = house2(); return [p('roofer', h.x, h.z, { y: roofY(f) + 0.1, expr: 'grin', R: osc(f, 'up', 'hold', 0.9), propR: 'hammer', talk: false })]; },
    fx: (f, o, c) => { const { h } = house2(); const ph = (f * 0.9 / (Math.PI * 2)) % 1; if (ph > 0.7 && ph < 0.85) { const p = cardPt(c, { x: h.x, y: roofY(f) + 0.1, z: h.z }, 0.3, 0.2); burst(o, f, f - 1, { at: p, n: 6, type: 'spark', c: '#ffd84a', sp: 0.8, s: 0.04, up: 0.4, dur: 6, seed: f }); } } },
  // 60 "it comes down" — the new roof crashes into the house
  { id: 'comesdown', a: 2536, light: 'day', kicks: [[2552, 1.6]],
    cam: (f) => { const { h, n, t } = house2(); const k = eo(R(f, 2548, 2572)); return orbitCam([h.x, h.floor + 0.8, h.z], h.ry + 0.3, lerp(5.5, 8.5, k), lerp(8.0, 9.5, k), lerp(42, 44, k), lerp(-3, 3, k), 0); },
    w: (f) => { const { h } = house2(); return { newRoof: { x: h.x, y: roofY(f), z: h.z, ry: h.ry, rx: 0.15 * ei(R(f, 2539, 2551)), s: (h.w + 0.5) / 5.8 } }; },
    act: (f, T) => { const p = mk(T, f); const { h } = house2(); return [p('roofer', h.x, h.z, { y: roofY(f) + 0.1, expr: f < 2541 ? 'grin' : 'shock', L: f < 2541 ? 'hang' : 'up', R: f < 2541 ? 'up' : 'up', propR: f < 2541 ? 'hammer' : null, squash: f > 2551 ? 0.3 * Math.exp(-(f - 2551) * 0.08) : 0 })]; },
    fx: (f, o) => { const { h } = house2(); burst(o, f, 2552, { at: [h.x, h.y + 1.0, h.z], n: 20, type: 'puff', c: '#d8c8a8', sp: 4, s: 0.9, up: 1.2, dur: 24 }); burst(o, f, 2553, { at: [h.x, h.y + 1.5, h.z], n: 8, type: 'shard', c: '#9aa8b4', sp: 3, s: 0.2, up: 2, grav: 3, dur: 18 }); } },
  // 61 "You look at the hermit's small tomb" — you and the guide at the tomb
  { id: 'tomb', a: 2571, light: 'golden',
    cam: ck(2571, [[0, [36.5, 21.5, -100.5], [42.5, 21.0, -110.5], 42, -2], [53, [38.0, 21.6, -101.8], [43.2, 21.4, -111], 38, 2, 'smooth']]),
    act: (f, T) => { const p = mk(T, f); return [p('you', 39.6, -106.0, { y: 20, expr: 'think', look: 0.8, R: 'chin' }), p('guide', 38.4, -106.8, { y: 20, expr: 'smile', look: 0.8, talk: f > 2600 })]; },
    fx: (f, o) => { const w = WD(); column(o, f, { at: [w.lampFlame.x, w.lampFlame.y, w.lampFlame.z], n: 6, c: '#efe8f4', h: 1.0, s: 0.05, sp: 0.02, a: 0.5 }); o.push({ type: 'flame', x: w.lampFlame.x, y: w.lampFlame.y - 0.05, z: w.lampFlame.z, s: 0.06 + 0.01 * Math.sin(f * 0.8), c: '#ffb43a' }); } },
  // 62 "still sitting among the ruins" — crane back over the tomb, the ruined city below
  { id: 'among', a: 2624, light: 'golden',
    cam: ck(2624, [[0, [42, 30, -126], [40, 18, -90], 40, -3], [47, [47, 36, -131], [37, 14, -75], 44, 3, 'smooth']]),
    fx: (f, o) => { birdsAcross(o, f, 2624, { at: [40, 26, -105], v: [-0.15, 0.03, 0.2], n: 5, s: 1.4 }); drift(o, f, { at: [44, 21, -112], n: 10, r: 3, type: 'leaf', c: ['#f2a33a', '#e8c24e'], s: 0.1 }); } },
  // 63 "That's the first one, the guide says" — one finger up
  { id: 'firstone', a: 2670, light: 'golden',
    cam: ck(2670, [[0, [36.6, 21.6, -102.4], [39.0, 21.4, -106.5], 40, 2], [63, [40.6, 21.6, -102.2], [39.0, 21.4, -106.5], 38, -2, 'smooth']]),
    act: (f, T) => { const p = mk(T, f); return [p('guide', 38.6, -106.6, { y: 20, expr: 'smile', L: arm('hang', 'up', R(f, 2676, 2684)), talk: f > 2706 }), p('you', 39.5, -106.1, { y: 20, expr: 'think', headTilt: Math.sin(f * 0.3) * 7, look: -0.7 })]; } },
];
export { house2 };
