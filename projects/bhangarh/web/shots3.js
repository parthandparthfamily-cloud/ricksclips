// Shots 3: legend two — the princess and the magician — and the ending at sunset (frames 2732-4452)
import { H, clamp, lerp, lerp3, R, sm, eo, ei, hash, deg, sub, addv, norm, len, ck, orbitCam, cardPt, lk, arm, osc, mk, sunCard, cowCard, monkeyCard,
  burst, column, orbit, ringFx, popS, drift, bird, beam, WD } from './helpers.js';
import { birdsAcross, walkPh } from './shots1.js';

const BAL = [0, 24.7, -108.1];                 // princess on the balcony
const MY = H(-38, -73);
const MAG = [-38.2, H(-38.2, -70.9), -70.9];   // magician's spot at his hut (on the slope)
const CAUL = () => { const p = WD().cauldron.position; return [p.x, p.y + 0.9, p.z]; };
const bz = (f) => { if (f < 3412) return { x: -36, z: -99.5 }; if (f < 3427) { const t = eo(R(f, 3412, 3418)); return { x: -36, z: lerp(-99.5, -99.0, t) }; }
  const t = Math.pow(R(f, 3427, 3495), 1.5); return { x: lerp(-36, -38.2, t), z: lerp(-99.0, -71.6, t) }; };
const boulder = (f) => { const b = bz(f); const tr = f >= 3392 && f < 3427 ? Math.sin(f * 2.3) * 0.05 * R(f, 3392, 3410) : 0; const hop = f >= 3427 && f < 3495 ? Math.abs(Math.sin((f - 3427) * 0.35)) * 0.25 : 0;
  return { x: b.x + tr, y: H(b.x, b.z) + 1.45 + hop, z: b.z, rx: (b.z + 99.5) / 1.5, rz: tr * 2, s: 1 }; };
const tourists = ['tourist2', 'grandma', 'dad', 'mom', 'kid'];
let SUNPOS = null;
const sunPos = (c) => { const d = norm([c.look[0] - c.pos[0], 0, c.look[2] - c.pos[2]]); let mx = 0; for (let k = 10; k < 420; k += 5) { const x = c.pos[0] + d[0] * k, z = c.pos[2] + d[2] * k; mx = Math.max(mx, Math.atan2(H(x, z) - c.pos[1], k)); }
  const D = 650, el = mx + 1.0 * deg; return [c.pos[0] + d[0] * D, c.pos[1] + Math.tan(el) * D, c.pos[2] + d[2] * D]; };

export const SHOTS3 = [
  // 64 "The second story is about" — the guide, two fingers
  { id: 'second', a: 2732, light: 'golden',
    cam: ck(2732, [[0, [36.6, 21.6, -102.6], [38.6, 21.5, -106.6], 40, -2], [38, [37.6, 21.6, -104.4], [38.6, 21.5, -106.6], 34, 3, 'easeOut']]),
    act: (f, T) => { const p = mk(T, f); return [p('guide', 38.6, -106.6, { y: 20, expr: 'sly', R: arm('hang', 'up', R(f, 2736, 2742)), L: arm('hang', 'up', R(f, 2740, 2746)), talk: true })]; },
    fx: (f, o, c) => { for (const [u, f0] of [[0.3, 2741], [-0.3, 2745]]) { const s = popS(f, f0, 6); if (s > 0) { const p = cardPt(c, { x: 38.6, y: 20, z: -106.6 }, u, 1.7); o.push({ type: 'star', x: p[0], y: p[1], z: p[2], s: 0.08 * s, c: '#ffe27a', rz: f * 0.1, face: true }); } } } },
  // 65 "a princess named Ratnavati" — dissolve to the palace balcony
  { id: 'princess', a: 2770, tr: 'dis', era: 'past', light: 'past',
    cam: ck(2770, [[0, [2.6, 25.6, -98.8], [0.3, 25.6, -108], 44, -3], [53, [1.3, 25.9, -103.0], [0.3, 25.8, -108], 38, 2, 'easeOut']]),
    act: (f, T) => { const p = mk(T, f); return [p('princess', BAL[0], BAL[2], { y: BAL[1], expr: 'beam', R: osc(f, 'wave', 'up', 0.45), look: 0 }), p('maid', 1.6, -108.3, { y: BAL[1], expr: 'smile', R: osc(f, 'hold', 'up', 0.6), propR: 'fan', look: -0.6 })]; },
    fx: (f, o) => { drift(o, f, { at: [0, 25, -106], n: 14, r: 4, type: 'leaf', c: ['#f2a0c0', '#ffd0e0', '#e84a6a'], s: 0.1, wind: 0.02 }); orbit(o, f, { at: [0, 25.8, -108], n: 8, r: 1.0, s: 0.05, c: ['#ffd84a', '#ffffff'] }); } },
  // 66 "so beautiful that" — hearts and sparkles
  { id: 'beauty', a: 2822, era: 'past', light: 'past', L: (f, L) => { L.gain = '#fff0f4'; },
    cam: ck(2822, [[0, [0.9, 25.9, -104.6], [0, 26.0, -108], 36, 3], [29, [0.6, 25.95, -105.4], [0, 26.0, -108], 32, -3, 'easeOut']]),
    act: (f, T) => { const p = mk(T, f); return [p('princess', BAL[0], BAL[2], { y: BAL[1], expr: 'beam', R: 'hip', headTilt: 8 }), p('maid', 1.5, -108.4, { y: BAL[1], expr: 'smile', R: osc(f, 'hold', 'up', 0.7), propR: 'fan', look: -0.7 })]; },
    fx: (f, o) => { orbit(o, f, { at: [0, 26.1, -108], n: 6, r: 0.75, type: 'heart', s: 0.09, c: ['#e84a6a', '#ff7aa8'], sp: 0.07 }); orbit(o, f, { at: [0, 26.3, -108], n: 6, r: 0.9, s: 0.04, c: '#fff6c8', sp: -0.06 }); } },
  // 67 "kings from faraway kingdoms" — three suitors line up
  { id: 'suitors', a: 2850, era: 'past', light: 'past',
    cam: ck(2850, [[0, [-3.6, 21.5, -95.5], [-0.8, 21.3, -103.5], 40, 2], [47, [3.6, 21.5, -95.5], [0.8, 21.3, -103.5], 40, -2, 'smooth']]),
    act: (f, T) => { const p = mk(T, f); return [['suitor1', -1.0, 'grin'], ['suitor2', 0, 'smirk'], ['suitor3', 1.0, 'wink']].map(([w, x, e], i) => p(w, x, -103.5, { y: 20.4, expr: e, R: 'holdUp', propR: 'scrollOpen', jump: Math.abs(Math.sin(f * 0.3 + i)) * 0.06, lean: Math.sin(f * 0.1 + i) * 0.05 })); } },
  // 68 "sent proposals" — pigeons drop scrolls, the pile grows, she is bored
  { id: 'proposals', a: 2896, era: 'past', light: 'past',
    cam: ck(2896, [[0, [3.2, 22.6, -97.6], [0.4, 21.6, -103], 42, -2], [38, [2.4, 26.0, -100.5], [0.2, 25.6, -108], 42, 3, 'easeOut']]),
    w: (f) => ({ scrolls: { x: 0, y: 20.4, z: -102.5, s: lerp(0.6, 1.8, R(f, 2896, 2930)), ry: 0.3 } }),
    act: (f, T) => { const p = mk(T, f); return [p('princess', BAL[0], BAL[2], { y: BAL[1], expr: 'bored', R: 'chin', look: -0.4 })]; },
    fx: (f, o) => { for (let i = 0; i < 5; i++) { const t = ((f - 2896) * 0.03 + i * 0.2) % 1; const x = -8 + i * 3.5 + t * 6, y = 27 - t * 4, z = -96 - t * 6; o.push(bird(x, y, z, 2.4, 1.1));
        const d = (t * 3) % 1; o.push({ type: 'scroll', x, y: y - 0.3 - d * (y - 20.6), z: z - d * 1.5, s: 1, ry: i, rx: d * 6, c: '#f2e2b8' }); } } },
  // 69 "There was also a black magician" — green smoke at the hut, he steps out
  { id: 'magician', a: 2934, era: 'past', light: 'magic', w: () => ({ magician: true }),
    cam: ck(2934, [[0, [-31.6, 7.2, -66.4], [-39.4, 6.4, -73], 44, 3], [44, [-34.6, 6.6, -68.0], [-38.6, 5.9, -72], 40, -2, 'easeOut']]),
    act: (f, T) => { const p = mk(T, f); const t = sm(R(f, 2936, 2962)); const q = lerp3([-41, 0, -73.0], [-38.6, 0, -71.6], t); return [p('magician', q[0], q[2], { walk: t > 0 && t < 1 ? walkPh(f, 2936, 0.11) : null, expr: 'sly', L: 'staff', propL: 'staff' })]; },
    fx: (f, o) => { column(o, f, { at: CAUL(), n: 16, type: 'orb', c: ['#7ee08a', '#4ab060', '#b8f0a0'], h: 3.5, s: 0.12, sp: 0.02, wob: 0.3, a: 0.5 }); burst(o, f, 2940, { at: [-41, H(-41, -73.4) + 1.0, -73.4], n: 10, type: 'puff', c: '#7a4aa8', sp: 1.5, s: 0.4, up: 0.8 }); } },
  // 70 "called Singhia" — his sign: LOVE SPELLS, NO REFUNDS
  { id: 'singhia', a: 2977, era: 'past', light: 'magic', w: () => ({ magician: true }),
    cam: ck(2977, [[0, [-33.0, 7.4, -65.4], [-35.2, 5.7, -71.0], 42, 2], [36, [-35.6, 7.2, -65.2], [-35.6, 5.7, -71.0], 40, -2, 'smooth']]),
    act: (f, T) => { const p = mk(T, f); return [p('magician', -36.0, -71.0, { expr: f < 2990 ? 'sly' : 'smirk', L: 'staff', propL: 'staff', R: f < 2990 ? 'hip' : 'point', look: 0.6 })]; },
    fx: (f, o, c) => { const s = cardPt(c, { x: -36.0, y: H(-36.0, -71.0), z: -71.0 }, -0.26, 1.55); o.push({ type: 'orb', x: s[0], y: s[1], z: s[2], s: 0.09 + 0.02 * Math.sin(f * 0.4), c: '#7ee08a' }); orbit(o, f, { at: s, n: 5, r: 0.22, s: 0.03, c: '#d8ffc8', sp: 0.15 });
      column(o, f, { at: CAUL(), n: 12, type: 'orb', c: ['#7ee08a', '#4ab060'], h: 3.5, s: 0.11, sp: 0.02, a: 0.5 }); } },
  // 71 "who knew she would never marry" — he gazes up toward the palace, lovesick
  { id: 'knew', a: 3012, era: 'past', light: 'magic', w: () => ({ magician: true }),
    cam: ck(3012, [[0, [-37.0, 4.9, -67.0], [-38.4, 5.9, -70.6], 40, -3], [28, [-37.4, 5.0, -67.6], [-38.4, 6.0, -70.6], 36, 2, 'easeOut']]),
    act: (f, T) => { const p = mk(T, f); return [p('magician', -38.4, -70.6, { expr: 'smugsmile', look: 0.8, headTilt: -10, R: 'chin', L: 'staff', propL: 'staff' })]; },
    fx: (f, o) => orbit(o, f, { at: [-38.4, H(-38.4, -70.6) + 1.9, -70.6], n: 4, r: 0.55, type: 'heart', s: 0.06, c: '#e84a6a', sp: 0.06 }) },
  // 72 "someone like him" — she shakes her head: no
  { id: 'nope', a: 3040, era: 'past', light: 'past', kicks: [[3050, 0.7]],
    cam: ck(3040, [[0, [1.6, 25.7, -104.0], [0, 25.9, -108], 38, -2], [29, [1.2, 25.8, -104.8], [0, 25.95, -108], 34, 2, 'easeOut']]),
    act: (f, T) => { const p = mk(T, f); return [p('princess', BAL[0], BAL[2], { y: BAL[1], expr: 'stern', L: 'cross', R: 'cross', headTilt: Math.sin(f * 0.9) * 10 })]; },
    fx: (f, o) => { const s = popS(f, 3050, 6); if (s > 0) o.push({ type: 'x', x: 0.95, y: 26.7, z: -107.6, s: 0.5 * s, c: '#e03030', face: true }); } },
  // 73 "One day he saw her maid in the market" — he spies on her from behind a pillar
  { id: 'spy', a: 3069, era: 'past', light: 'past',
    cam: ck(3069, [[0, [-1.6, 1.7, -7.5], [1.2, 1.4, -18], 40, 3], [51, [-0.6, 1.7, -10.8], [2.0, 1.4, -19.4], 36, -2, 'smooth']]),
    act: (f, T, c) => { const p = mk(T, f); const mz = -11 - (f - 3069) * 0.06;
      return [p('maid', -0.2, mz, { walk: walkPh(f, 3069, 0.06), expr: 'smile', L: 'holdUp', propL: 'bundle' }), p('magician', 3.3, -19.6, { expr: 'sly', look: -0.8, L: 'staff', propL: 'staff', lean: -0.1 }),
        p('villagerC', 1.6, -26 + (f - 3069) * 0.04, { walk: walkPh(f, 3069, 0.04), expr: 'grin' }), cowCard(T, f, -2.6, -24 + (f - 3069) * 0.01, { walk: f * 0.02 })]; } },
  // 74 "buying scented oil" — the bottle changes hands, perfume wisps
  { id: 'oil', a: 3120, era: 'past', light: 'past',
    cam: ck(3120, [[0, [1.6, 1.7, -21.2], [-3.6, 1.4, -24.8], 40, -2], [42, [0.6, 1.6, -22.4], [-3.6, 1.35, -24.9], 36, 3, 'easeOut']]),
    w: (f, c) => { const A = cardPt(c, { x: -5.0, y: 0.7, z: -25.0 }, 0.25, 1.0, 0.2), B = cardPt(c, { x: -2.7, y: 0, z: -24.6 }, -0.25, 1.0, 0.2); const t = sm(R(f, 3138, 3150)); const q = lerp3(A, B, t);
      return { bottle: { x: q[0], y: q[1] + Math.sin(t * Math.PI) * 0.3 - 0.1, z: q[2], s: 1.6, rz: Math.sin(f * 0.2) * 0.1 } }; },
    act: (f, T) => { const p = mk(T, f); return [p('seller', -5.0, -25.0, { y: 0.7, expr: 'grin', R: f < 3148 ? 'hold' : 'hip', talk: f < 3140 }), p('maid', -2.7, -24.6, { expr: f < 3146 ? 'smile' : 'beam', L: f < 3146 ? 'hold' : 'hold', look: -0.7 })]; },
    fx: (f, o, c) => { const B = cardPt(c, { x: f < 3144 ? -5.0 : -2.7, y: f < 3144 ? 0.7 : 0, z: f < 3144 ? -25.0 : -24.6 }, f < 3144 ? 0.25 : -0.25, 1.25, 0.2);
      column(o, f, { at: B, n: 8, c: ['#ffb0d0', '#f07ab0'], h: 0.9, s: 0.05, sp: 0.03, wob: 0.08, a: 0.7 });
      const t = (f - 3128) / 9; if (t >= 0 && t <= 1) { const q = lerp3(cardPt(c, { x: -2.7, y: 0, z: -24.6 }, -0.2, 1.1), cardPt(c, { x: -5.0, y: 0.7, z: -25.0 }, 0.2, 1.1), t); o.push({ type: 'coin', x: q[0], y: q[1] + Math.sin(t * Math.PI) * 0.4, z: q[2], s: 0.06, c: '#f2c14e', rx: f * 0.6 }); } } },
  // 75 "and he cast a spell on it" — green magic streams into the bottle
  { id: 'spell', a: 3161, era: 'past', light: 'past', L: (f, L) => { L.gain = '#eaffe8'; },
    cam: ck(3161, [[0, [4.2, 1.9, -16.8], [0.2, 1.4, -23.6], 44, 2], [37, [3.6, 1.8, -17.8], [-0.2, 1.3, -24], 40, -3, 'smooth']]),
    w: (f, c) => { const B = cardPt(c, { x: -0.5, y: 0, z: -23.6 }, -0.25, 1.0, 0.2); return { bottle: { x: B[0], y: B[1] - 0.1, z: B[2], s: 1.6, rz: Math.sin(f * 0.5) * 0.15 * R(f, 3170, 3180) } }; },
    act: (f, T) => { const p = mk(T, f); return [p('magician', 2.6, -20.0, { expr: f < 3166 ? 'sly' : 'laugh', L: osc(f, 'staff', 'up', 0.6), propL: 'staff', R: 'wave', look: -0.8 }), p('maid', -0.5, -23.6, { expr: 'smile', L: 'hold', walk: walkPh(f, 3161, 0.02) })]; },
    fx: (f, o, c) => { const A = cardPt(c, { x: 2.6, y: 0, z: -20.0 }, -0.26, 1.55), B = cardPt(c, { x: -0.5, y: 0, z: -23.6 }, -0.25, 1.0, 0.2);
      for (const f0 of [3164, 3172, 3180]) beam(o, f, f0, A, B, { dur: 12, n: 9, c: '#7ee08a', arc: 0.5 }); if (f > 3172) { o.push({ type: 'orb', x: B[0], y: B[1], z: B[2], s: 0.16 + 0.03 * Math.sin(f * 0.6), c: '#7ee08a', a: 0.55 }); orbit(o, f, { at: B, n: 6, r: 0.3, s: 0.03, c: '#d8ffc8', sp: 0.2 }); } } },
  // 76 "One touch and the princess" — he daydreams, hearts spinning
  { id: 'onetouch', a: 3197, era: 'past', light: 'past', L: (f, L) => { L.gain = '#fff0f6'; },
    cam: (f) => { const t = sm(R(f, 3197, 3238)); return orbitCam([2.6, 1.55, -20.0], lerp(0.9, 0.25, t), 2.6, 0.1, 38, lerp(-3, 3, t), 0); },
    act: (f, T) => { const p = mk(T, f); return [p('magician', 2.6, -20.0, { expr: 'smugsmile', R: 'chin', L: 'staff', propL: 'staff', headTilt: 10 })]; },
    fx: (f, o) => orbit(o, f, { at: [2.6, 1.7, -20.0], n: 7, r: 0.8, type: 'heart', s: 0.08, c: ['#e84a6a', '#ff7aa8'], sp: 0.08 }) },
  // 77 "would fall in love with him" — his fantasy: she swoons, he pops in beside her
  { id: 'fantasy', a: 3237, era: 'past', light: 'past', L: (f, L) => { L.gain = '#ffe4f0'; L.vig = 0.45; },
    cam: ck(3237, [[0, [2.2, 26.0, -101.8], [0.7, 25.8, -108], 40, 3], [37, [1.6, 26.0, -102.6], [0.7, 25.8, -108], 38, -2, 'easeOut']]),
    act: (f, T) => { const p = mk(T, f); const out = [p('princess', BAL[0], BAL[2], { y: BAL[1], expr: 'beam', L: 'chin', R: 'chin', headTilt: 10 })];
      const s = popS(f, 3256, 7); if (s > 0) out.push(p('magician', 1.4, -108.0, { y: BAL[1], s, expr: 'smugsmile', L: 'staff', propL: 'staff', R: 'thumb' })); return out; },
    fx: (f, o) => { orbit(o, f, { at: [0, 26.1, -108], n: 6, r: 0.7, type: 'heart', s: 0.09, c: ['#e84a6a', '#ff7aa8'], sp: 0.09 }); const s = popS(f, 3253, 8); if (s > 0) o.push({ type: 'heart', x: 0.6, y: 26.8, z: -107.6, s: 0.4 * s, c: '#e84a6a', face: true, ry: Math.sin(f * 0.2) * 0.3 }); } },
  // 78 "But Ratnavati saw what he did" — she narrows her eyes
  { id: 'saw', a: 3273, era: 'past', light: 'past', kicks: [[3299, 0.9]],
    cam: ck(3273, [[0, [-1.4, 25.6, -104.4], [0, 25.9, -108], 40, -3], [58, [-0.6, 25.85, -105.4], [0, 25.95, -108], 32, 2, 'easeOut']]),
    act: (f, T) => { const p = mk(T, f); return [p('princess', BAL[0], BAL[2], { y: BAL[1], expr: f < 3299 ? 'think' : 'stern', R: 'chin', lean: 0.08, look: 0.7 })]; },
    fx: (f, o) => drift(o, f, { at: [0, 25.5, -106], n: 8, r: 3, type: 'leaf', c: ['#f2a0c0', '#ffd0e0'], s: 0.08 }) },
  // 79 "She poured the oil onto a rock" — at the cliff edge, pink drops onto the boulder
  { id: 'pour', a: 3331, era: 'past', light: 'golden',
    cam: ck(3331, [[0, [-29.6, 22.6, -94.0], [-35, 21.6, -100], 40, 2], [54, [-30.6, 22.4, -94.6], [-35.2, 21.6, -100], 38, -2, 'smooth']]),
    w: (f) => ({ boulder: boulder(f) }),
    act: (f, T) => { const p = mk(T, f); return [p('princess', -34.0, -100.4, { expr: 'stern', R: 'holdUp', propR: 'oil', lean: -0.12, look: -0.7 })]; },
    fx: (f, o, c) => { if (f < 3346) return; const A = cardPt(c, { x: -34.0, y: H(-34, -100.4), z: -100.4 }, 0.33, 1.45); const B = [-36, H(-36, -99.5) + 2.9, -99.5];
      for (let i = 0; i < 10; i++) { const u = ((f * 0.06 + i / 10) % 1); const q = lerp3(A, B, u); o.push({ type: 'orb', x: q[0], y: q[1] - Math.sin(u * Math.PI) * 0.0 + (1 - u) * 0.1, z: q[2], s: 0.05, c: '#f07ab0', a: 0.9 }); } } },
  // 80 "and the rock began to move" — it trembles, glows, lurches
  { id: 'move', a: 3384, era: 'past', light: 'golden', kicks: [[3412, 1.0]],
    cam: ck(3384, [[0, [-25.6, 22.6, -101.6], [-35.6, 21.4, -99.8], 40, -2], [43, [-26.6, 22.4, -102.2], [-35.8, 21.6, -99.6], 38, 3, 'easeOut']]),
    w: (f) => ({ boulder: boulder(f) }),
    act: (f, T) => { const p = mk(T, f); const t = sm(R(f, 3400, 3414)); return [p('princess', lerp(-34.0, -32.8, t), -100.4, { expr: f < 3405 ? 'shock' : 'smirk', look: -0.7, R: 'hip', L: 'hip' })]; },
    fx: (f, o) => { const b = boulder(f); if (f > 3392) { o.push({ type: 'orb', x: b.x, y: b.y, z: b.z, s: 1.9 + 0.1 * Math.sin(f * 0.7), c: '#f07ab0', a: 0.1 }); orbit(o, f, { at: [b.x, b.y, b.z], n: 8, r: 1.9, s: 0.06, c: ['#ffd0e8', '#ffffff'], sp: 0.12 }); } burst(o, f, 3412, { at: [b.x, b.y - 1.3, b.z], n: 10, type: 'dust', c: '#cdbfa8', sp: 1.5, s: 0.12, up: 0.3, flat: true }); } },
  // 81 "It rolled straight down the hill" — chase the boulder
  { id: 'roll', a: 3427, era: 'past', light: 'golden',
    cam: (f) => { const b = boulder(f), b2 = boulder(f - 4); const px = b2.x + 8.0, pz = b2.z + 1.5; return { pos: [px, Math.max(b2.y + 3.0, H(px, pz) + 1.8), pz], look: [b.x, b.y - 0.2, b.z + 1.0], fov: 42, roll: lerp(-4, 4, R(f, 3427, 3466)) }; },
    w: (f) => ({ boulder: boulder(f), magician: true }),
    fx: (f, o) => { for (let k = 0; k < 6; k++) { const b = boulder(f - k * 3); burst(o, f, f - k * 3, { at: [b.x, H(b.x, b.z) + 0.2, b.z], n: 3, type: 'puff', c: '#cdbfa8', sp: 1.2, s: 0.4, up: 0.6, dur: 20, seed: f - k * 3 }); } } },
  // 82 "toward the magician" — reverse: he looks up, it comes for him
  { id: 'toward', a: 3465, era: 'past', light: 'golden', w: (f) => ({ boulder: boulder(f), magician: true }),
    cam: ck(3465, [[0, [-38.8, 5.6, -66.0], [-37.8, 8.6, -80], 44, 3], [26, [-38.9, 5.5, -65.6], [-37.9, 8.0, -78], 42, -3, 'easeOut']]),
    act: (f, T) => { const p = mk(T, f); return [p('magician', MAG[0], MAG[2], { expr: f < 3474 ? 'neutral' : 'shock', L: f < 3474 ? 'staff' : 'up', R: f < 3474 ? 'hang' : 'up', propL: f < 3474 ? 'staff' : null, headTilt: -10, jump: f > 3474 && f < 3480 ? 0.1 : 0 })]; },
    fx: (f, o) => { for (let k = 0; k < 5; k++) { const b = boulder(f - k * 3); burst(o, f, f - k * 3, { at: [b.x, H(b.x, b.z) + 0.2, b.z], n: 3, type: 'puff', c: '#cdbfa8', sp: 1.2, s: 0.4, up: 0.6, dur: 20, seed: f - k * 3 }); } } },
  // 83 "and crushed him" — hard cut: impact
  { id: 'crush', a: 3491, tr: 'cut', era: 'past', light: 'golden', kicks: [[3497, 2.0]], flashAt: [[3497, 0.7, 8]],
    cam: ck(3491, [[0, [-33.8, 7.6, -64.8], [-38.2, 5.8, -71.2], 42, 2], [25, [-33.2, 7.9, -64.0], [-38.2, 5.9, -71.2], 44, -3, 'easeOut']]),
    w: (f) => ({ boulder: boulder(f), magician: true }),
    act: (f, T) => { const p = mk(T, f); return f < 3497 ? [p('magician', MAG[0], MAG[2], { expr: 'shock', L: 'up', R: 'up', headTilt: -10 })] : [p('magician', -38.2, -69.9, { expr: 'shock', squash: 0.72, L: 'up', R: 'hang' })]; },
    fx: (f, o) => { burst(o, f, 3497, { at: [-38.2, H(-38.2, -70.4) + 0.3, -70.4], n: 14, type: 'puff', c: '#cdbfa8', sp: 2.2, s: 0.45, up: 0.6, flat: true, dur: 22 }); burst(o, f, 3497, { at: [-38.2, H(-38.2, -70.4) + 1.2, -70.4], n: 9, type: 'star', c: '#ffe27a', sp: 1.5, s: 0.12, up: 0.6, face: true, dur: 16 }); } },
  // 84 "With his last breath" — squashed, he shakes a fist; purple wisps
  { id: 'lastbreath', a: 3515, era: 'past', light: 'golden', light2: ['curse', (f) => sm(R(f, 3520, 3548))],
    cam: ck(3515, [[0, [-33.4, 6.0, -65.0], [-38.2, 4.5, -70.6], 40, -3], [36, [-34.4, 5.8, -65.6], [-38.2, 4.4, -70.4], 36, 2, 'easeOut']]),
    w: (f) => ({ boulder: boulder(f), magician: true }),
    act: (f, T) => { const p = mk(T, f); return [p('magician', -38.2, -69.9, { expr: 'angry', squash: 0.55, R: osc(f, 'up', 'wave', 0.8), talk: true })]; },
    fx: (f, o) => column(o, f, { at: [-38.2, H(-38.2, -69.9) + 0.6, -69.9], n: 12, c: ['#9a4aff', '#c88aff', '#5a2a9a'], h: 3, s: 0.2, sp: 0.03, wob: 0.25, a: 0.7 }) },
  // 85 "he cursed the village" — a purple column climbs over the city
  { id: 'cursevillage', a: 3550, era: 'past', light: 'curse',
    cam: ck(3550, [[0, [-6, 26, -36], [-36, 12, -72], 44, 2], [33, [-2, 30, -30], [-34, 18, -74], 42, -2, 'smooth']]),
    w: (f) => ({ boulder: boulder(f), magician: true, goods: false }),
    fx: (f, o) => { column(o, f, { at: [-38.2, MY + 1.5, -71.4], n: 24, type: 'orb', c: ['#9a4aff', '#c88aff', '#7a3ad0'], h: 28, s: 1.2, sp: 0.018, wob: 2.0, drift: [10, 8], a: 0.4 }); ringFx(o, f, 3560, { at: [-38, MY + 6, -72], r0: 2, r1: 40, c: '#b04aff', dur: 24 }); } },
  // 86 "everyone inside would die" — villagers look up as the curse passes overhead
  { id: 'die', a: 3582, era: 'past', light: 'curse',
    cam: ck(3582, [[0, [1.0, 1.1, -24.4], [-0.6, 3.0, -31], 42, -3], [42, [1.4, 1.0, -25.5], [-0.6, 2.6, -31], 44, 3, 'smooth']]),
    w: () => ({ goods: false }),
    act: (f, T) => { const p = mk(T, f); return [p('villagerA', -1.4, -29.2, { expr: f < 3596 ? 'nervous' : 'shock', headTilt: -12, L: 'up', R: 'up' }), p('villagerB', 0.4, -30.4, { expr: 'nervous', headTilt: -10, L: 'mouth', R: 'mouth' }), p('villagerC', -0.4, -32.6, { expr: 'shock', headTilt: -12, R: 'up' })]; },
    fx: (f, o) => { ringFx(o, f, 3584, { at: [-20, 9, -50], r0: 20, r1: 70, c: '#b04aff', dur: 34 }); ringFx(o, f, 3598, { at: [-20, 11, -50], r0: 15, r1: 60, c: '#d07aff', dur: 30 }); drift(o, f, { at: [0, 3, -30], n: 10, r: 4, type: 'orb', c: '#c88aff', s: 0.05, wind: 0.02 }); } },
  // 87 "and their souls would never leave" — ghosts rise, bump the purple dome, sink back
  { id: 'souls', a: 3624, era: 'past', light: 'curse', L: (f, L) => { L.stars = 1; },
    cam: ck(3624, [[0, [10, 14, -20], [0, 12, -45], 44, -2], [49, [14, 20, -14], [0, 13, -48], 42, 3, 'smooth']]),
    w: () => ({ goods: false }),
    act: (f, T) => { const p = mk(T, f); const G = [['villagerA', -3, -34], ['villagerB', 2, -40], ['villagerC', 6, -32], ['seller', -6, -46], ['maid', 1, -52], ['villagerA', 9, -44]];
      return G.map(([w, x, z], i) => { const t = (f - 3624 - i * 3) * 0.3; const y = Math.min(12.5, Math.max(0, t)) - (t > 12.5 ? Math.abs(Math.sin((t - 12.5) * 0.25)) * 1.5 : 0); return p(w, x, z, { y: 1 + y, alpha: 0.5, expr: t > 12.5 ? 'shock' : 'sleepy', L: 'up', R: 'up', blob: false, seed: 20 + i, shadow: false }); }); },
    fx: (f, o) => { o.push({ type: 'thinring', x: 1, y: 16, z: -42, s: 14 + Math.sin(f * 0.2) * 0.4, c: '#b04aff', a: 0.7 + 0.2 * Math.sin(f * 0.3), rx: Math.PI / 2 + 0.38, ry: f * 0.004 }); o.push({ type: 'thinring', x: 1, y: 15.4, z: -42, s: 12, c: '#d07aff', a: 0.5, rx: Math.PI / 2 + 0.5, ry: -f * 0.005 }); } },
  // 88 "Not long after, the story goes," — back to the guide on the palace terrace
  { id: 'storygoes', a: 3672, tr: 'dis', light: 'golden',
    cam: ck(3672, [[0, [2.5, 22.0, -96.5], [-0.2, 21.4, -102], 40, 2], [56, [0.5, 21.8, -97.4], [-0.2, 21.4, -102], 38, -2, 'smooth']]),
    act: (f, T) => { const p = mk(T, f); return [p('guide', -1.0, -102.0, { y: 20.4, expr: 'sly', talk: true, R: osc(f, 'point', 'hip', 0.3) }), p('you', 0.6, -101.6, { y: 20.4, expr: 'nervous', look: -0.7 })]; } },
  // 89 "war came" — soldiers storm out of the gate, fires, arrows
  { id: 'war', a: 3727, era: 'past', light: 'war', kicks: [[3736, 1.2], [3746, 0.9]],
    cam: ck(3727, [[0, [4.5, 2.0, 23], [0, 4, 6], 42, -3], [30, [3.0, 1.8, 19], [0, 4.2, 6], 40, 3, 'easeOut']]),
    w: () => ({ goods: false }),
    act: (f, T) => { const p = mk(T, f); return [[-1.2, 3.0, 0], [0.9, 1.0, 1], [-0.2, -1.2, 2]].map(([x, z0, i]) => p('soldier', x, z0 + (f - 3727) * 0.2, { walk: walkPh(f, 3727, 0.2) + i * 0.3, expr: 'angry', R: 'holdUp', propR: 'spear', seed: 30 + i, lean: 0.1 })); },
    fx: (f, o) => { for (const s of [-1, 1]) for (let k = 0; k < 3; k++) o.push({ type: 'flame', x: s * 7.4 + (k - 1) * 0.8, y: 11.0, z: 7.2, s: [0.7, 1.0 + 0.3 * Math.sin(f * 0.7 + k), 0.7], c: k % 2 ? '#ff8a2a' : '#ffd24a' });
      for (const s of [-1, 1]) column(o, f, { at: [s * 7.4, 12, 6], n: 8, c: '#3a2a28', h: 10, s: 1.0, sp: 0.02, wob: 0.8, a: 0.6, seed: s + 2 });
      for (let i = 0; i < 5; i++) { const t = ((f - 3727) * 0.05 + i * 0.21) % 1; o.push({ type: 'arrow', x: -18 + t * 36, y: 7 + Math.sin(t * Math.PI) * 3 + i * 0.4, z: 2 + i * 2, s: 1, ry: Math.PI / 2, rx: -Math.cos(t * Math.PI) * 0.4, c: '#5a3a24' }); } } },
  // 90 "The princess died" — she fades from the balcony, petals fall
  { id: 'died', a: 3756, tr: 'dis', era: 'past', light: 'sad',
    cam: ck(3756, [[0, [1.0, 25.8, -104.5], [0, 25.9, -108], 36, 2], [35, [1.6, 26.2, -101.5], [0, 25.9, -108], 40, -2, 'smooth']]),
    w: () => ({ goods: false }),
    act: (f, T) => { const p = mk(T, f); const a = 1 - sm(R(f, 3772, 3790)); return a > 0.02 ? [p('princess', BAL[0], BAL[2], { y: BAL[1], expr: 'sleepy', headTilt: 12, alpha: a, shadow: false })] : []; },
    fx: (f, o) => { drift(o, f, { at: [0, 25, -106], n: 16, r: 4, type: 'leaf', c: ['#f2a0c0', '#ffd0e0', '#c84a6a'], s: 0.1, wind: 0.015 }); if (f > 3774) orbit(o, f, { at: [0, 25.6 + (f - 3774) * 0.05, -108], n: 6, r: 0.5, s: 0.04, c: '#ffffff', a: clamp(1 - (f - 3774) / 18) }); } },
  // 91 "the city emptied" — people trudge out of the gate with their bundles
  { id: 'emptied', a: 3791, era: 'past', light: 'golden', L: (f, L) => { L.sat = 0.9; },
    cam: ck(3791, [[0, [3.5, 2.4, 22], [0, 3, 4], 40, 2], [29, [4.2, 2.8, 24.5], [0, 3.4, 4], 42, -2, 'smooth']]),
    w: () => ({ goods: false }),
    act: (f, T) => { const p = mk(T, f); const P = [['villagerA', -1.0, 6, 'bundle'], ['villagerB', 0.9, 4.2, 'bundle'], ['seller', -0.3, 2.0, 'bundle'], ['maid', 1.4, 0.4, null], ['villagerC', -1.5, -1.2, 'bundle']];
      return [...P.map(([w, x, z0, pr], i) => p(w, x, z0 + (f - 3791) * 0.06, { walk: walkPh(f, 3791, 0.06) + i * 0.2, expr: 'sleepy', L: pr ? 'holdUp' : 'hang', propL: pr, headTilt: 8, seed: 50 + i })), cowCard(T, f, 2.2, 1.0 + (f - 3791) * 0.05, { walk: f * 0.03, flip: true })]; } },
  // 92 "and nobody ever moved back" — present day: TO LET, no takers since 1783
  { id: 'tolet', a: 3820, tr: 'dis', light: 'golden',
    cam: ck(3820, [[0, [0.2, 1.6, -9.6], [1.8, 1.4, -15.4], 40, -2], [47, [1.0, 1.5, -12.2], [2.1, 1.3, -15.5], 34, 2, 'easeOut']]),
    w: (f) => ({ tolet: f >= 3836 ? { x: 2.2, y: 0, z: -15.6, ry: -0.45, s: popS(f, 3836, 8), rz: Math.sin(f * 0.1) * 0.02 } : null }),
    act: (f, T) => f < 3846 ? [] : [monkeyCard(T, f, 2.2, 1.6, -15.65, { arm: 'scratch', expr: 'smirk', look: -0.5, jump: f < 3852 ? Math.sin((f - 3846) / 6 * Math.PI) * 0.3 : 0 })],
    fx: (f, o) => drift(o, f, { at: [1, 0.8, -14], n: 12, r: 3, type: 'leaf', c: ['#c9a24e', '#9a7a3a'], s: 0.12, wind: 0.03 }) },
  // 93 "You check your phone. It's 5:40" — sunset in seven minutes
  { id: 'phone2', a: 3867, light: 'dusk', kicks: [[3905, 0.8]],
    cam: ck(3867, [[0, [1.6, 1.62, -21.6], [0.7, 1.45, -24], 38, 3], [63, [1.25, 1.6, -22.4], [0.7, 1.45, -24], 34, -2, 'smooth']]),
    w: (f, c) => { const q = cardPt(c, { x: 0.6, y: 0, z: -24 }, 0.14, 1.08, 0.35); return { phone: { x: q[0], y: q[1], z: q[2], ry: Math.atan2(c.pos[0] - q[0], c.pos[2] - q[2]), rx: -0.15, s: 2.6, screen: { bars: 1, time: '5:40', dusk: true } } }; },
    act: (f, T) => { const p = mk(T, f); return [p('you', 0.6, -24, { expr: f < 3905 ? 'neutral' : 'nervous', R: 'hold', headTilt: 6 })]; } },
  // 94 "the sun is touching the hills" — the Sun, smirking, sinks behind the ridge
  { id: 'touchhills', a: 3930, light: 'dusk', L: (f, L) => { L.az = 185; L.el = 1.5; L.sunSize = 0; },
    cam: ck(3930, [[0, [-10, 23.5, -100], [-200, 30, -116], 34, 2], [43, [-6, 24.5, -96], [-200, 31, -114], 38, -2, 'smooth']]),
    act: (f, T, c) => { if (!SUNPOS) SUNPOS = sunPos(c); const s = 140; return [sunCard(T, f, SUNPOS[0], SUNPOS[1] - 0.675 * s - (f - 3930) * 0.45, SUNPOS[2], { s, expr: 'smirk', arm: 'key', shadow: false })]; },
    fx: (f, o) => birdsAcross(o, f, 3930, { at: [-30, 30, -104], v: [-0.2, 0.02, 0.05], n: 5, s: 1.6 }) },
  // 95 "The guard is already walking around" — he patrols the street with his lathi
  { id: 'patrol', a: 3973, light: 'dusk',
    cam: (f) => { const z = -14 - (f - 3973) * 0.06; return { pos: [2.6, 1.5, z + 2.2], look: [-0.6, 1.4, z - 0.6], fov: 42, roll: Math.sin(f * 0.05) * 2 }; },
    act: (f, T) => { const p = mk(T, f); const z = -14 - (f - 3973) * 0.06; return [p('guard', -0.6, z, { walk: walkPh(f, 3973, 0.06), expr: 'stern', R: 'staff', propR: 'lathi', look: 0.5 }), p('tourist2', -2.0, -30, { expr: 'grin', R: 'holdUp', propR: 'camera' })]; } },
  // 96 "blowing a whistle" — tweet! tweet! tweet!
  { id: 'whistle', a: 4026, light: 'dusk', kicks: [[4031, 0.7], [4040, 0.7], [4048, 0.7]],
    cam: ck(4026, [[0, [0.6, 1.7, -19.2], [-0.6, 1.6, -22.0], 36, -3], [30, [0.2, 1.65, -20.0], [-0.6, 1.6, -22.0], 32, 3, 'easeOut']]),
    act: (f, T) => { const p = mk(T, f); const b = [4031, 4040, 4048].some((f0) => f >= f0 && f < f0 + 5); return [p('guard', -0.6, -22.0, { expr: 'angry', R: 'mouth', propR: 'whistle', squash: b ? 0.05 : 0, L: 'staff', propL: 'lathi' })]; },
    fx: (f, o, c) => { const w = cardPt(c, { x: -0.6, y: 0, z: -22 }, 0.42, 1.45, 0.2); for (const f0 of [4031, 4040, 4048]) { ringFx(o, f, f0, { at: w, r0: 0.04, r1: 0.35, c: '#ffffff', face: true, dur: 10 }); ringFx(o, f, f0 + 3, { at: w, r0: 0.04, r1: 0.25, c: '#ffe27a', face: true, dur: 9 }); } } },
  // 97 "and waving people out" — tourists hurry past toward the gate
  { id: 'waveout', a: 4056, light: 'dusk',
    cam: ck(4056, [[0, [0.6, 1.7, -15.0], [-0.2, 1.4, -22], 42, 2], [32, [0.6, 1.8, -11.6], [-0.2, 1.4, -22], 44, -2, 'smooth']]),
    act: (f, T) => { const p = mk(T, f); const out = [p('guard', -0.9, -21.6, { expr: 'stern', R: osc(f, 'wave', 'up', 0.7), L: 'staff', propL: 'lathi', look: 0.6 })];
      tourists.forEach((w, i) => out.push(p(w, [1.0, 1.9, 0.3, 1.4, 0.7][i], -25 - i * 1.4 + (f - 4056) * 0.1, { walk: walkPh(f, 4056, 0.1) + i * 0.25, expr: i % 2 ? 'nervous' : 'smile', look: -0.6, seed: 60 + i }))); return out; } },
  // 98 "Nobody argues" — hands up, nodding, walking faster
  { id: 'noargue', a: 4088, light: 'dusk',
    cam: ck(4088, [[0, [1.8, 1.6, -10.2], [0.4, 1.5, -15], 40, 3], [29, [1.5, 1.6, -11.0], [0.4, 1.5, -14.6], 36, -2, 'easeOut']]),
    act: (f, T) => { const p = mk(T, f); const z = -15.5 + (f - 4088) * 0.05; return [p('tourist2', 0.6, z, { walk: walkPh(f, 4088, 0.05), expr: 'nervous', L: 'up', R: 'up', headTilt: Math.sin(f * 0.6) * 8 }), p('grandma', -0.6, z - 1.2, { walk: walkPh(f, 4088, 0.05) + 0.5, expr: 'smile', headTilt: Math.sin(f * 0.5) * 9 })]; } },
  // 99 "Families who were laughing an hour ago" — an hour earlier, golden and silly
  { id: 'hourago', a: 4117, tr: 'dis', light: 'golden', L: (f, L) => { L.el = 22; L.gain = '#fff6e8'; },
    cam: ck(4117, [[0, [-25.6, 1.8, -50.4], [-30.0, 1.4, -55.4], 40, -3], [55, [-27.4, 1.7, -49.6], [-30.0, 1.4, -55.4], 38, 3, 'smooth']]),
    act: (f, T) => { const p = mk(T, f); return [p('dad', -29.6, -55.6, { expr: 'laugh', L: 'hip', R: 'hip', lean: -0.06 }), p('mom', -31.0, -55.2, { expr: 'laugh', R: 'mouth' }), p('kid', -30.3, -54.4, { expr: 'laugh', L: 'up', R: 'up', jump: Math.abs(Math.sin(f * 0.3)) * 0.3 }), p('grandma', -28.4, -54.8, { expr: 'beam', R: 'wave' })]; },
    fx: (f, o) => birdsAcross(o, f, 4117, { at: [-36, 9, -62], v: [0.2, 0.02, 0.1], n: 4, s: 1.3 }) },
  // 100 "are walking a little faster" — now at dusk, glancing back
  { id: 'faster', a: 4171, light: 'dusk',
    cam: (f) => { const z = -34 + (f - 4171) * 0.16; return { pos: [0.8, 1.7, z + 5.5], look: [0, 1.3, z], fov: 42, roll: Math.sin(f * 0.07) * 2.5 }; },
    act: (f, T) => { const p = mk(T, f); const z = -34 + (f - 4171) * 0.16; return [['dad', -0.9, 0], ['mom', 0.6, -0.5], ['kid', 0.0, 0.4], ['grandma', 1.4, -1.4]].map(([w, x, dz], i) => p(w, x, z + dz, { walk: walkPh(f, 4171, 0.16) + i * 0.25, expr: 'nervous', look: Math.sin(f * 0.2 + i) > 0 ? -0.9 : 0.4, seed: 70 + i })); } },
  // 101 "A guy filming a vlog" — chattering into his selfie stick
  { id: 'vlog', a: 4221, light: 'dusk',
    cam: ck(4221, [[0, [-16.4, 1.7, -27.2], [-18.2, 1.6, -30.2], 40, 2], [37, [-19.8, 1.75, -27.0], [-18.2, 1.6, -30.2], 38, -2, 'smooth']]),
    act: (f, T) => { const p = mk(T, f); return [p('vlogger', -18.2, -30.2, { expr: f < 4240 ? 'grin' : 'wink', talk: true, R: 'holdUp', propR: 'selfie', L: 'thumb' })]; } },
  // 102 "stops talking to his camera" — silence; a bat flits past
  { id: 'stops', a: 4258, light: 'dusk', L: (f, L) => { const t = R(f, 4258, 4305); L.hemi *= 1 - 0.3 * t; L.sunI *= 1 - 0.4 * t; L.vig = 0.32 + 0.15 * t; },
    cam: ck(4258, [[0, [-18.9, 1.7, -27.6], [-18.2, 1.6, -30.2], 38, 2], [47, [-18.6, 1.65, -28.6], [-18.2, 1.6, -30.2], 32, -2, 'smooth']]),
    act: (f, T) => { const p = mk(T, f); return [p('vlogger', -18.2, -30.2, { expr: f < 4262 ? 'grin' : 'nervous', talk: f < 4259, R: 'holdUp', propR: 'selfie', look: f < 4280 ? -0.8 : 0.8 })]; },
    fx: (f, o) => { const t = (f - 4272) / 14; if (t >= 0 && t <= 1) o.push(bird(lerp(-21, -15, t), 2.4 + Math.sin(t * 9) * 0.3, lerp(-29, -28.6, t), Math.PI / 2, 0.8, 'bat')); } },
  // 103 "You step out through the gate" — out, toward us; the guard behind
  { id: 'stepout', a: 4304, light: 'dusk',
    cam: ck(4304, [[0, [1.1, 1.5, 16.0], [0.2, 2.4, 6], 40, -2], [40, [1.3, 1.6, 17.6], [0.2, 2.6, 6], 42, 2, 'smooth']]),
    act: (f, T) => { const p = mk(T, f); return [p('you', 0.4, 4 + (f - 4304) * 0.14, { walk: walkPh(f, 4304, 0.14), expr: 'nervous', look: -0.5 }), p('guard', -1.4, 2.2, { expr: 'stern', R: osc(f, 'wave', 'hip', 0.6), L: 'staff', propL: 'lathi' })]; } },
  // 104 "The guard pulls the iron doors shut behind you" — clang, lock
  { id: 'shut', a: 4343, light: 'dusk', kicks: [[4387, 1.5], [4403, 0.7]],
    cam: ck(4343, [[0, [2.4, 1.2, 16.8], [0.2, 3.0, 7], 42, 3], [44, [1.9, 1.25, 15.6], [0.2, 3.0, 7], 38, -2, 'easeOut'], [71, [1.8, 1.3, 15.2], [0.1, 3.2, 7], 36, 0, 'smooth']]),
    w: (f) => ({ doors: ei(R(f, 4357, 4387)), lock: R(f, 4398, 4404) }),
    act: (f, T) => { const p = mk(T, f); return [p('guard', lerp(-1.6, -0.7, sm(R(f, 4357, 4387))), 5.4, { expr: 'stern', L: 'hold', R: 'hold', lean: -0.06 }), p('you', 1.0, 11.6, { expr: f < 4388 ? 'nervous' : 'shock', look: -0.8, jump: f > 4387 && f < 4393 ? 0.08 : 0 })]; },
    fx: (f, o) => { burst(o, f, 4387, { at: [0, 0.3, 8.2], n: 16, type: 'puff', c: '#b8a890', sp: 2.2, s: 0.4, up: 0.4, flat: true, dur: 22 }); burst(o, f, 4402, { at: [0, 3.6, 7.6], n: 6, type: 'spark', c: '#ffd84a', sp: 0.6, s: 0.04, dur: 8 }); } },
  // 105 "and the fort goes dark" — darkness sweeps the fort, bats pour out
  { id: 'goesdark', a: 4414, light: 'dusk', motes: false,
    L: (f, L) => { const t = R(f, 4414, 4450); L.duskWave = lerp(0, 1400, ei(t)); L.duskK = 0.9; L.stars = t; L.night = '#3a42a0'; },
    cam: ck(4414, [[0, [2.4, 2.4, 20], [0, 6, -10], 42, 2], [39, [6, 9, 40], [0, 8, -20], 46, -3, 'smooth']]),
    w: () => ({ doors: 1, lock: 1 }),
    act: (f, T) => { const p = mk(T, f); return [p('you', 1.2, 12 + (f - 4414) * 0.1, { walk: walkPh(f, 4414, 0.1), expr: 'nervous', look: -0.6 })]; },
    fx: (f, o) => { for (let i = 0; i < 22; i++) { const t = (f - 4418 - i * 0.7) / 30; if (t < 0 || t > 1) continue; o.push(bird((hash(i) - 0.5) * 24 * t + (hash(i + 3) - 0.5) * 4, 9 + t * (8 + hash(i + 5) * 10), 4 + t * 10 * hash(i + 8), hash(i) * 6, 0.9, 'bat')); } } },
];
