// Shots 0-16: landing, the doors, time-lapse, the 18-year gag, 1988 Paris, passport control, lost papers, refusal, counters, rulebook, stuck.
import { camK, LY, PI, clamp, lerp, L3, ramp, sm, ss, eo, ei, back, pulse, hash, nz, q2, LT, mixL, at, arm, talk, A, walkPath, handW, headW, faceCam,
  crowd, lanes, HALLBOX, toward, pop, prop, flipRows, ROWS0, fit, pa, K, nudge, fitK } from './story_lib.js';

const RW = LY.RUNWAY_Z, BZ = LY.BENCH.z, SEAT = LY.BENCH.seat;
const jx0 = (f) => { if (f <= 19) return -95 + 62 * f / 30; const t = (f - 19) / 30; return -95 + 62 * 19 / 30 + 62 * t - 9 * t * t; };
const jy0 = (f) => (f <= 19 ? 3.9 + 4.5 * Math.pow(1 - f / 19, 1.6) : 3.9);
const jp0 = (f) => (f <= 19 ? 0.1 - 0.04 * f / 19 : Math.max(0, 0.06 - (f - 19) * 0.004));
const taxiJet = (f, x0 = 62, z = -92, v = 5, dir = -1) => ({ x: x0 + dir * v * f / 30, y: 3.9, z, yaw: dir < 0 ? PI : 0 });
const flat = (yaw = 0) => [-PI / 2, yaw, 0];
const DAYCYC = [LT.day, LT.sunset, LT.night, LT.dawn];
const cycL = (p) => { const i = ((Math.floor(p) % 4) + 4) % 4, t = p - Math.floor(p); const o = mixL(DAYCYC[i], DAYCYC[(i + 1) % 4], ss(t)); o.az = -165 + ((p % 4) / 4) * 210; return o; };
const night = (p) => { const x = ((p % 4) + 4) % 4; return x < 1 ? 0 : x < 2 ? ss(x - 1) : x < 3 ? 1 : 1 - ss(x - 3); };

export const SA = [
  // 0 "Imagine you land at an airport": the jet is already flaring at frame 0; tyres smoke on "land"; fast rise toward the terminal on "airport"
  { id: 'land', a: 0, b: 43, L: 'day', kicks: [[19, 0.9]], hand: 1.3, cinf: 2.5,
    cam: (f) => { const w = ss((f - 24) / 19), w2 = ss((f - 22) / 18);
      const tr = [-16 + 0.3 * f, 1.7 + 0.03 * f, -147 + 0.08 * f];
      const ri = [-6 + 0.35 * (f - 43), 9.5 - 0.05 * (f - 43), -98 + 1.4 * (f - 43)];
      return { pos: L3(tr, ri, w), look: L3([jx0(f) + 9, jy0(f) + 0.6 + 0.3 * Math.sin(f * 0.1), RW + 3], [0, 7.0, -14], w2), fov: lerp(44, 52, w), roll: lerp(-3 + 4 * ramp(f, 0, 19), -2, w) }; },
    run: (f, cam) => { const fx = [];
      for (let k = 0; k < 7; k++) { const fs = 19 + k * 2; if (f >= fs && f < fs + 24) for (const dz of [-2.2, 2.2]) fx.push({ k: 'puff', p: [jx0(fs) + 0.5, 0.45, RW + dz], s: 1.0 + k * 0.12, t: (f - fs) / 24, c: '#f4f2ee', rise: 0.5, seed: k }); }
      if (f >= 19 && f < 27) for (let k = 0; k < 4; k++) fx.push({ k: 'spark', p: [jx0(19) + 0.5 + k * 0.6, 0.3, RW + (k % 2 ? 2.2 : -2.2)], s: 0.7, t: (f - 19) / 8, c: '#ffd27a' });
      // the ground marshal (who waves the last jet off at the very end) waves "your" plane in on the shoulder, then cheers the touchdown
      const marshal = A('marshal', -27.34, 0, -139.08, { expr: at(f, [[0, 'grin'], [19, 'shock'], [25, 'laugh']]), L: arm(f, [[0, 'up'], [5, 'wave'], [10, 'up'], [15, 'wave'], [21, 'up']], 3),
        R: arm(f, [[0, 'wave'], [5, 'up'], [10, 'wave'], [15, 'up'], [21, 'up']], 3), squash: f >= 20 && f < 26 ? 0.07 * Math.sin((f - 20) / 6 * PI) : 0, look: -0.6 }, { f, seed: 7 });
      const md = Math.hypot(cam.pos[0] + 27.34, cam.pos[1] - 1.2, cam.pos[2] + 139.08);
      return { world: { jets: [{ x: jx0(f), y: jy0(f), z: RW, yaw: 0, pitch: jp0(f), roll: f < 19 ? 0.025 * Math.sin(f * 0.25) : 0 }, taxiJet(f + 60)], birdsZ: -30 }, actors: [marshal], fx,
        focus: lerp(md, 25, ss((f - 4) / 14)) }; } },

  // 1 "and you're not allowed to leave": push through the glass; he strides to SORTIE, the chief steps in, doors slam on "leave"
  { id: 'doors', a: 44, b: 88, dis: 8, T: [0, 0], L: 'day', kicks: [[74, 1.1]], box: HALLBOX, boxFrom: 54,
    cam: [{ f: 44, pos: [10.8, 5.6, -20], look: [27, 3, -5], fov: 50, roll: 2 },
      { f: 61, pos: [28.8, 2.0, -6.4], look: [34.2, 1.45, -1.2], fov: 44, roll: -1, e: 'sm', path: [[19.5, 3.95, -14], [24.5, 2.4, -6.5]] },
      { f: 88, pos: [30.5, 1.8, -5.5], look: [34.8, 1.5, -0.8], fov: 40, roll: 2, e: 'lin' }],
    run: (f, cam) => { const fx = [];
      const [hx, hz, hph] = walkPath(f, 44, [31.9, -3.6], [34.2, -1.2], 3.0);
      const hero = A('hero0', hx, 0, hz, { expr: at(f, [[44, 'smile'], [57, 'shock'], [63, 'nervous'], [73, 'shock'], [81, 'nervous']]), walk: hph ?? undefined, look: f > 56 ? 0.7 : 0,
        L: arm(f, [[44, 'hang'], [58, 'up'], [67, 'hang'], [74, 'up'], [80, 'hip']]), R: 'hold', squash: f >= 73 && f < 79 ? 0.07 * Math.sin((f - 73) / 6 * PI) : 0 }, { f, seed: 1 });
      const ct = eo((f - 49) / 9), cx = lerp(35.3, 34.75, ct), cz = lerp(3.0, 0.55, ct);
      const chief = { x: cx, z: cz };
      const side = toward(cam, chief, hero);
      const ch = A('chief', cx, 0, cz, { expr: at(f, [[44, 'stern'], [70, 'angry'], [82, 'stern']]), walk: f > 49 && f < 58 ? (f - 49) * 0.09 : undefined, talk: talk(f, 72, 80, 2),
        [side]: arm(f, [[44, 'hang'], [55, 'point'], [71, 'wave'], [76, 'point']]), [side === 'L' ? 'R' : 'L']: 'hip', headTilt: f > 72 && f < 80 ? 6 : 0 }, { f, seed: 2 });
      const [tx, tz, tph] = walkPath(f, 44, [33.6, 1.5], [38.6, 0.7], 1.6);
      const tourist = A('tourist', tx, 0, tz, { expr: 'beam', walk: tph ?? undefined, R: 'wave' }, { f, seed: 3 });
      fx.push(prop('suitcase', hero, 'R', cam, { d: [0, -0.4, 0], s: 0.55, c: '#6a3b22' }));
      if (f >= 57 && f < 70) fx.push({ k: 'ex', p: headW(hero, 0.2), s: 0.85 * pop(f, 57), r: [0, faceCam(headW(hero), cam), 0.15] });
      if (f >= 74) { fx.push({ k: 'x', p: [35.55, 1.75, 0], s: 1.15 * pop(f, 74, 7), r: [0, -PI / 2 + 0.25 * Math.sin(f * 0.3), 0] });
        for (let k = 0; k < 3; k++) if (f < 92) fx.push({ k: 'puff', p: [35.6, 0.25, -1.2 + k * 1.2], s: 0.45, t: (f - 74) / 16, c: '#d8d2c8', rise: 0.3, seed: k }); }
      const doors = f < 70 ? 1 : 1 - ei((f - 70) / 4);
      return { world: { doors, xOn: f >= 74 }, actors: [hero, ch, tourist], fx, focus: 5 }; } },

  // 2 "Not for a day, not for a week": time-lapse at the closed doors; sun races, day->night->day; calendar pages tear off on "week"
  { id: 'timelapse', a: 89, b: 144, dis: 6, T: [35, 0], box: HALLBOX,
    L: (f) => cycL((f - 89) / 8 + 0.05),
    cam: (f) => { const th = (212 - 22 * eo((f - 89) / 14) - 42 * ss((f - 89) / 55)) * PI / 180, r = lerp(3.9, 3.2, ss((f - 89) / 55));
      return { pos: [33.4 + r * Math.cos(th), lerp(1.8, 2.3, ss((f - 89) / 55)), -1.2 + r * Math.sin(th)], look: [34.1, 1.35, -1.75], fov: 48, roll: -1.5 }; },
    run: (f, cam) => { const p = (f - 89) / 8 + 0.05, nt = night(p), fx = [];
      const sitting = f >= 127;
      const hero = sitting ? A('hero0', 33.4, 0.36, -1.15, { expr: at(f, [[127, 'sleepy'], [136, 'bored'], [140, 'sleepy']]), L: 'chin', R: 'hang', headTilt: -8 }, { f, seed: 1, sit: true })
        : A('hero0', 33.4, 0, -1.2, { expr: at(f, [[89, 'bored'], [103, 'sleepy'], [110, 'bored'], [118, 'sleepy']]), L: f < 110 ? 'cross' : 'chin', R: f < 110 ? 'cross' : 'hang', headTilt: f < 103 ? 0 : -6, look: f % 30 < 15 ? 0.6 : -0.6 }, { f, seed: 1 });
      fx.push({ k: 'suitcase', p: sitting ? [33.4, 0.173, -1.02] : [33.95, 0, -1.25], r: sitting ? [0, PI / 2, PI / 2] : [0, faceCam([33.95, 0, -1.25], cam), 0], s: sitting ? 0.75 : 0.6, c: '#6a3b22' });
      // tear-off calendar on the wall next to the doors: 7 pages fly off on "week"
      const DAYS = ['LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI', 'SAMEDI', 'DIMANCHE'];
      const torn = clamp(Math.floor((f - 126) / 2.2), 0, 7);
      fx.push({ k: 'calpad', p: [35.66, 1.95, -2.75], r: [0, -PI / 2, 0], s: 1.6, a: torn < 7 ? DAYS[torn] : 'LUNDI', b: String(torn < 7 ? torn + 1 : 8) });
      for (let k = 0; k < 7; k++) { const f0 = 126 + k * 2.2, t = (f - f0) / 20; if (t < 0 || t > 1) continue;
        fx.push({ k: 'paper', tex: 'cal', a: DAYS[k], b: String(k + 1), p: [35.55 - t * 2.2 - k * 0.1, 1.95 + Math.sin(t * PI) * 0.9 - t * t * 1.6, -2.75 + (k - 3) * 0.25 * t], r: [t * 5 + k, -PI / 2 + t * 3, t * 4], s: 1.5, sc: [1.4, 1.2] }); }
      // time-lapse travellers streak past behind him + the night polisher
      const walkers = crowd(f, lanes({ start: 3, lanes: [{ z: 0, lo: -9, hi: 9, n: 3, dir: 1, v: 7, trail: 2 }] }), {}).map((a) => ({ ...a, x: 34.85, z: a.x }));
      const actors = [hero, ...walkers.filter((a) => Math.abs(a.z + 1.2) > 0.6 || a.alpha)];
      if (nt > 0.3) { const px = -6 + ((f * 0.35) % 12); actors.push(A('cleaner', 34.9, 0, px, { expr: 'bored', walk: f * 0.05, R: 'hold' }, { f, seed: 9 })); fx.push({ k: 'polisher', p: [34.9, 0, px - 0.75], t: f / 30, r: [0, PI / 2, 0] }); }
      return { world: { doors: 0, xOn: Math.floor(f / 8) % 2 === 0, lamps: 1 + 0.7 * nt, clock: 9 + p * 6 }, actors, fx, focus: 4 }; } },

  // 3 "For eighteen years": pop! a floor-length white beard and a cobweb; the board flips to 18 YEARS; the cleaner mops around the beard
  { id: 'beard', a: 145, b: 183, dis: 6, T: [-25, 0], L: 'day', kicks: [[146, 0.8], [166, 0.5]], box: HALLBOX, seed: 4,
    cam: [{ f: 145, pos: [0.25, 1.2, -7.75], look: [0.05, 1.05, -10.3], fov: 50, roll: -2 },
      { f: 157, pos: [0.3, 1.3, -7.45], look: [0.05, 1.1, -10.3], fov: 48, roll: -3, e: 'eo' },
      { f: 174, pos: [-0.5, 2.6, -3.9], look: [-0.45, 3.35, -11.6], fov: 56, roll: 2.5, e: 'ss' },
      { f: 183, pos: [-0.55, 2.75, -3.55], look: [-0.5, 3.5, -11.6], fov: 57, roll: 1, e: 'lin' }],
    run: (f, cam) => { const fx = [];
      const hero = A('heroGag', 0, SEAT, BZ + 0.08, { expr: at(f, [[145, 'shock'], [150, 'bored'], [162, 'sleepy'], [170, 'bored'], [177, 'sleepy']]), L: 'hang', R: 'hang', squash: f < 150 ? 0.1 * Math.sin((f - 145) / 5 * PI) : 0, look: f > 168 ? 0.8 : 0 }, { f, seed: 1, sit: true });
      const mx = 1.05 + 0.25 * Math.sin(f * 0.22);
      const cleaner = A('cleaner', mx, 0, BZ + 0.55, { expr: at(f, [[145, 'bored'], [165, 'think'], [175, 'bored']]), R: 'hold', L: 'hold', look: -0.8 }, { f, seed: 5 });
      fx.push({ k: 'mop', p: [mx - 0.35 + 0.18 * Math.sin(f * 0.45), 0.12, BZ + 0.7], r: [0.25 * Math.sin(f * 0.45), 0, 0.35] });
      if (f < 156) fx.push({ k: 'puff', p: [0, 0.9, BZ + 0.2], s: 1.0, t: (f - 145) / 11, c: '#ffffff', rise: 0.5 });
      if (f < 160) for (let k = 0; k < 5; k++) fx.push({ k: 'spark', p: [-0.6 + k * 0.3, 1.5 + (k % 2) * 0.4, BZ + 0.3], s: 0.25, t: (f - 146 - k) / 10 });
      for (let k = 0; k < 3; k++) { const t = ((f * 0.02 + k * 0.33) % 1); fx.push({ k: 'drop', p: [0.5 + k * 0.25, 0.04, BZ + 0.6 + t * 0.2], s: 0.6, c: '#9fd8ff' }); }
      const rows18 = ROWS0.map((r, i) => ({ ...r, time: '+18 ANS', dest: i % 2 ? '18 YEARS LATE' : 'RETARD 18 ANS', flt: '18 YRS', st: 'RETARD', stCol: '#ff5a4a', col: '#ffd23f' }));
      const walkers = crowd(f, lanes({ start: 5, lanes: [{ z: -7.7, lo: -9, hi: 9, n: 3, dir: 1, v: 1.4 }, { z: -3.4, lo: -12, hi: 12, n: 4, dir: -1, v: 1.2 }] }));
      return { world: { board: { title: 'DÉPARTS · DEPARTURES', clock: '2006', rows: flipRows(f, 150, ROWS0, rows18) }, palm: 0, birdsZ: -20 }, actors: [hero, cleaner, ...walkers], fx, focus: 3.0 }; } },

  // 4 "It's 1988 in Paris": rewind, fly up through the skylight; roof display rolls back to 1988; Paris on the horizon, the tower glints
  { id: 'paris', a: 184, b: 243, L: 'day', seed: 4, kicks: [[186, 0.6]], cinf: 1.5,
    cam: [{ f: 184, pos: [-0.55, 2.76, -3.53], look: [-0.5, 3.5, -11.6], fov: 57, roll: 1 },
      { f: 200, pos: [1.0, 10.2, 1.0], look: [0.3, 0.3, -9.0], fov: 52, roll: -4, e: 'sm', path: [[0.2, 5.4, -2.0]] },
      { f: 216, pos: [6, 16.5, 4.5], look: [18, 13.4, -14.7], fov: 50, roll: 3, e: 'sm', path: [[1.0, 13.2, 1.1]] },
      { f: 243, pos: [9.6, 14.2, -4.6], look: [11.17, 8.97, -64.35], fov: 50, roll: -1, e: 'sm' }],
    run: (f, cam) => { const fx = [];
      const old = f < 188;
      const hero = A(old ? 'heroGag' : 'hero0', 0, SEAT, BZ + 0.08, { expr: at(f, [[184, 'shock'], [192, 'smile'], [205, 'beam']]), L: f > 194 ? 'wave' : 'hang', R: 'hang' }, { f, seed: 1, sit: true });
      if (f < 196) fx.push({ k: 'puff', p: [0, 0.9, BZ + 0.25], s: 1.1, t: (f - 185) / 11, c: '#ffffff', rise: 0.4 });
      const ys = ['2006', '2001', '1995', '1990', '1988'], yi = clamp(Math.floor((f - 204) / 4), 0, 4), yph = f < 204 ? 0 : f >= 220 ? 0 : ((f - 204) % 4) / 4;
      if (f >= 224 && f < 242) { fx.push({ k: 'spark', p: [140, 236, -880], s: 34, t: (f - 224) / 16, c: '#fff7c2' }); fx.push({ k: 'glow', p: [140, 232, -880], s: 26 * Math.sin(clamp((f - 224) / 18) * PI), a: 0.45, c: '#fff2a8' }); }
      const walkers = crowd(f, lanes({ start: 8, lanes: [{ z: -7.7, lo: -9, hi: 9, n: 3, dir: 1, v: 1.4 }, { z: -3.4, lo: -12, hi: 12, n: 3, dir: -1, v: 1.2 }, { z: 2.5, lo: -14, hi: 14, n: 4, dir: 1, v: 1.3 }] }));
      // the airport cleaner up on the roof, beside the display he just flipped back to 1988, cheers on "Paris" with the tower glinting behind him
      const roofer = A('cleaner', 10, 10.79, -12.5, { expr: at(f, [[184, 'grin'], [227, 'laugh'], [237, 'beam']]),
        R: arm(f, [[184, 'wave'], [226, 'up']], 3), L: arm(f, [[184, 'hang'], [228, 'up']], 4),
        squash: f >= 227 && f < 233 ? 0.06 * Math.sin((f - 227) / 6 * PI) : 0, look: 0.3 }, { f, seed: 9 });
      const dd = Math.hypot(cam.pos[0] - 18, cam.pos[1] - 13.2, cam.pos[2] + 14.7), rd = Math.hypot(cam.pos[0] - 10, cam.pos[1] - 11.6, cam.pos[2] + 12.5);
      return { world: { year: f < 204 ? '2006' : ys[yi], yearFlip: yph, jets: [taxiJet(f - 100, -40, -92, 6, 1), taxiJet(f, 70, -92, 4)], tug: true, birdsZ: 10 },
        actors: [hero, roofer, ...walkers], fx, focus: f < 200 ? 3 : lerp(lerp(60, dd, ss((f - 200) / 10)), rd, ss((f - 222) / 12)) }; } },

  // 5 "You walk up to passport control": dive into the queue, track alongside the stanchions; the travellers ahead get stamped
  { id: 'queue', a: 244, b: 291, dis: 7, T: [0, -35], L: 'day', box: HALLBOX, kicks: [[262, 0.35], [280, 0.35]],
    cam: fitK([{ f: 244, az: 196, el: 34, fov: 52, k: 1.25, roll: -3 }, { f: 257, az: 203, el: 9, fov: 46, k: 1.05, roll: 1, e: 'eo' }, { f: 291, az: 209, el: 7, fov: 44, k: 1.0, roll: -1.5, e: 'lin' }],
      (f) => { const [hx, hz] = walkPath(f, 246, [21.0, -0.15], [24.0, -0.05], 1.7); return [[hx, 0, 1.72, hz, 0.36], [27.2, 0.6, 2.1, 2.4, 0.5]]; }),
    run: (f, cam) => { const fx = [];
      const [hx, hz, hph] = walkPath(f, 246, [21.0, -0.15], [24.0, -0.05], 1.7);
      const hero = A('hero0', hx, 0, hz, { expr: at(f, [[244, 'smile'], [266, 'smugsmile'], [282, 'smile']]), walk: hph ?? undefined, R: 'hold', L: 'hang', look: 0.5 }, { f, seed: 1 });
      const tt = eo((f - 266) / 14), ga = eo((f - 268) / 10), ka = eo((f - 270) / 10);
      const [tx, tz, tph] = f < 266 ? [26.0, 1.25, null] : walkPath(f, 266, [26.0, 1.25], [31.5, 1.3], 1.6);
      const tourist = A('tourist', tx, 0, tz, { expr: at(f, [[244, 'beam'], [262, 'grin'], [266, 'beam']]), walk: tph ?? undefined, R: f < 266 ? 'holdUp' : 'wave' }, { f, seed: 3 });
      const granny = A('granny', lerp(25.2, 26.0, ga), 0, lerp(0.35, 0.95, ga), { expr: at(f, [[244, 'smile'], [280, 'beam']]), walk: f > 268 && f < 278 ? (f - 268) * 0.07 : undefined, R: f > 276 ? 'holdUp' : 'hold' }, { f, seed: 4 });
      const kid = A('kid', lerp(24.55, 25.25, ka), 0, lerp(-0.25, 0.3, ka), { expr: 'grin', walk: f > 270 && f < 280 ? (f - 270) * 0.08 : undefined, R: at(f, [[244, 'point'], [262, 'up'], [270, 'point']]) }, { f, seed: 5 });
      const rookie = A('rookie', 27.95, 0.35, 3.0, { expr: at(f, [[244, 'smugsmile'], [262, 'grin'], [268, 'smugsmile'], [280, 'grin']]), R: arm(f, [[244, 'hold'], [258, 'holdUp'], [262, 'hold'], [275, 'holdUp'], [280, 'hold']], 3) }, { f, seed: 6 });
      // stamp thuds on the passports (3D stamp + passport + ink puff)
      const sy = 1.27 + 0.35 * Math.min(1, Math.min(Math.abs(f - 262), Math.abs(f - 280)) / 6);
      fx.push({ k: 'stamp', p: [26.75, sy, 2.2], r: [0, 0.4, 0], s: 0.7 });
      fx.push({ k: 'paper', tex: 'doc', p: [26.75, 1.265, 2.25], r: flat(0.4), s: 0.6 });
      for (const ft of [262, 280]) if (f >= ft && f < ft + 10) for (let k = 0; k < 4; k++) fx.push({ k: 'spark', p: [26.75 + Math.cos(k * 1.6) * 0.2, 1.33, 2.25 + Math.sin(k * 1.6) * 0.2], s: 0.2, t: (f - ft) / 10, c: '#ff6a5a' });
      const walkers = crowd(f, lanes({ start: 11, lanes: [{ z: -6, lo: 15, hi: 26, n: 3, dir: 1, v: 0.9 }, { z: 6, lo: 15, hi: 26, n: 2, dir: 1, v: 0.8 }] }));
      return { world: { doors: f > 276 ? 1 : 0, barrier: 0 }, actors: [hero, tourist, granny, kid, rookie, ...walkers], fx, focus: 3.2 }; } },

  // 6 "and you have no papers": pats the pockets, pulls them inside out, a moth flutters out; the rookie raises an eyebrow
  { id: 'nopapers', a: 292, b: 330, dis: 5, T: [20, 0], L: 'day', box: HALLBOX, kicks: [[307, 0.5]],
    cam: fitK([{ f: 292, az: 228, el: 14, fov: 50, k: 1.3, roll: 2 }, { f: 304, az: 214, el: 5, fov: 44, k: 1.06, roll: -2, e: 'eo' }, { f: 330, az: 207, el: 3, fov: 42, k: 1.0, roll: 1.5, e: 'lin' }],
      () => [[25.85, 0, 1.72, 0.75, 0.38], [27.75, 0.9, 2.1, 2.7, 0.3]]),
    run: (f, cam) => { const fx = [];
      const hero = A('hero0', 25.85, 0, 0.75, { expr: at(f, [[292, 'smile'], [299, 'nervous'], [307, 'shock'], [316, 'nervous']]), look: f > 316 ? 0.6 : 0,
        L: arm(f, [[292, 'hang'], [296, 'hip'], [299, 'hang'], [302, 'hip'], [307, { a: 'hip', b: 'hang', t: 0.5 }]], 3), R: arm(f, [[292, 'hang'], [297, 'hip'], [300, 'hang'], [303, 'hip'], [307, { a: 'hip', b: 'hang', t: 0.5 }]], 3) }, { f, seed: 1 });
      const rookie = A('rookie', 27.9, 0.35, 3.0, { expr: at(f, [[292, 'smugsmile'], [305, 'think'], [313, 'stern'], [322, 'think']]), R: 'hold', L: at(f, [[292, 'hang'], [313, 'chin']]), headTilt: f > 305 ? -8 : 0 }, { f, seed: 6, pitch: f > 305 ? 0.08 : 0 });
      if (f >= 307) for (const sd of ['L', 'R']) fx.push({ ...prop('pocket', hero, sd, cam, { d: [0, 0.02, 0] }), s: pop(f, 307, 5) });
      if (f >= 309) { const t = (f - 309) / 30; fx.push({ k: 'moth', p: [25.85 + Math.sin(t * 7) * 0.35, 0.75 + t * 1.3 + 0.1 * Math.sin(t * 13), 0.75 + Math.cos(t * 5) * 0.3 + 0.2], t: f / 30, r: [0.3, t * 6, 0], s: 1.4 }); }
      if (f >= 314 && f < 330) fx.push({ k: 'q', p: headW(rookie, 0.3), s: 0.55 * pop(f, 314), r: [0, faceCam(headW(rookie), cam), 0.2 * Math.sin(f * 0.3)] });
      fx.push({ k: 'stamp', p: [26.8, 1.27, 2.2], r: [0, 0.3, 0], s: 0.7 });
      const walkers = crowd(f, lanes({ start: 14, lanes: [{ z: -6, lo: 15, hi: 26, n: 3, dir: 1, v: 0.9 }] }));
      return { world: { barrier: 0 }, actors: [hero, rookie, ...walkers], fx, focus: 2.3 }; } },

  // 7 "Your refugee documents are": the DOCUMENTS folder rides the baggage carousel among the suitcases
  { id: 'carousel', a: 331, b: 369, dis: 6, T: [-40, 0], L: 'day', box: HALLBOX, seed: 8,
    cam: (f) => carCam(f),
    run: (f, cam) => { const p = folderAt(f); const fx = [{ k: 'folder', p: [p[0], 0.5, p[1]], r: flat(p[2] + 0.2), s: 1.1 }];
      const actors = [A('granny', -17.75, 0, 11.05, { expr: at(f, [[331, 'bored'], [352, 'think']]), L: 'chin' }, { f, seed: 4 }), A('kid', -19.55, 0, 10.9, { expr: at(f, [[331, 'grin'], [350, 'shock']]), R: at(f, [[331, 'point'], [350, 'up']]) }, { f, seed: 22 }),
        A('x6', -16.7, 0, 10.75, { expr: 'smile', R: arm(f, [[331, 'hang'], [345, 'hold']]) }, { f, seed: 23 }), A('x2', -20.05, 0, 10.75, { expr: at(f, [[331, 'bored'], [356, 'think']]), L: 'cross', R: 'cross', look: 0.5 }, { f, seed: 21 })];
      return { world: { belt: 3.5 }, actors, fx, focus: 1.6, cinf: 7 }; } },

  // 8 "gone, lost or stolen": through the flaps... pops out and tumbles... a masked thief snatches it and runs
  { id: 'stolen', a: 370, b: 414, L: 'day', box: HALLBOX, seed: 8, kicks: [[394, 0.5], [400, 0.7]],
    cam: (f) => { const c0 = carCam(370);
      const K = [{ f: 370, pos: c0.pos, look: c0.look, fov: 46, roll: -2 },
        { f: 378, pos: [-19.0, 1.5, 5.25], look: [-20.4, 0.85, 8.6], fov: 50, roll: -1, e: 'lin' },
        { f: 389, pos: [-18.5, 1.75, 5.2], look: [-18.7, 1.0, 11.4], fov: 50, roll: 3, e: 'eo' }];
      if (f <= 389) return camK(K, f);
      const w = ss((f - 399) / 15);
      return { pos: [lerp(-18.5, -19.5, w) - 0.006 * (f - 389), 1.75 - 0.004 * (f - 389), 5.2 + 0.01 * (f - 389)], look: [lerp(-18.7, -20.9, w), 1.0, lerp(11.4, 11.8, w)], fov: 50, roll: lerp(3, -2, w) }; },
    run: (f, cam) => { const fx = [];
      if (f < 375) { const p = folderAt(f); fx.push({ k: 'folder', p: [p[0], 0.5, p[1]], r: flat(p[2] + 0.2), s: 1.1 }); }
      else if (f >= 384 && f < 400) { const t = clamp((f - 384) / 10), pp = L3([-20.2, 0.75, 9.7], [-18.6, 0.03, 11.6], t); pp[1] += Math.sin(t * PI) * 1.1;
        fx.push({ k: 'folder', p: pp, r: t < 1 ? [t * 9, t * 5, t * 3] : flat(0.6), s: 1.1 });
        if (f >= 394) fx.push({ k: 'puff', p: [-18.6, 0.1, 11.6], s: 0.5, t: (f - 394) / 10, c: '#e8e2d6', rise: 0.3 }); }
      const th = thiefAt(f), actors = [];
      if (f >= 386) { const thief = A('thief', th[0], 0, th[1], { expr: at(f, [[386, 'sly'], [400, 'grin']]), walk: th[2] ?? undefined, L: f >= 400 ? 'holdUp' : 'hold', R: f >= 400 ? 'wave' : 'hang', look: -0.8 }, { f, seed: 30 });
        actors.push(thief); if (f >= 400) fx.push({ ...prop('folder', thief, 'L', cam), s: 1.0 }); }
      const gp = f > 401 ? 'point' : 'hang';
      actors.push(A('granny', -17.75, 0, 11.05, { expr: at(f, [[370, 'smile'], [386, 'shock'], [401, 'angry']]), R: gp, look: f > 401 ? 0.8 : 0 }, { f, seed: 4 }), A('x6', -16.7, 0, 10.75, { expr: at(f, [[370, 'smile'], [388, 'shock']]), L: f > 388 ? 'up' : 'hang' }, { f, seed: 23 }),
        A('kid', -19.55, 0, 10.9, { expr: at(f, [[370, 'grin'], [386, 'shock'], [402, 'angry']]), R: f > 402 ? 'point' : 'up', look: -0.6 }, { f, seed: 22 }),
        A('x2', -20.05, 0, 10.75, { expr: at(f, [[370, 'think'], [388, 'shock'], [404, 'angry']]), L: f > 404 ? 'up' : 'cross', R: f > 404 ? 'point' : 'cross', look: -0.5 }, { f, seed: 21 }));
      if (f >= 401) fx.push({ k: 'ex', p: headW(actors[1], 0.25), s: 0.6 * pop(f, 401), r: [0, faceCam(headW(actors[1]), cam), 0] });
      return { world: { belt: 3.5 }, actors, fx, focus: f < 384 ? 1.8 : 3.0, cinf: 6 }; } },

  // 9 "and nobody knows which": officer, hero and porter shrug; 3D "?" marks pop over their heads; orbit
  { id: 'shrug', a: 415, b: 462, dis: 6, T: [45, 0], L: 'day', box: HALLBOX,
    cam: (f) => { const u = (f - 415) / 47, th = (212 - 18 * eo((f - 415) / 13) - 50 * ss(u)) * PI / 180, r = lerp(3.4, 2.9, ss(u));
      return { pos: [14.5 + r * Math.cos(th), lerp(1.75, 2.05, ss(u)), -2.45 + r * Math.sin(th)], look: [14.6, 1.25, -2.45], fov: 47, roll: 1.5 }; },
    run: (f, cam) => { const fx = []; const sh = (f0) => arm(f, [[415, 'hang'], [f0, { a: 'hang', b: 'up', t: 0.55 }], [f0 + 14, 'hang']], 4);
      const hero = A('hero0', 14.5, 0, -2.45, { expr: at(f, [[415, 'think'], [421, 'nervous'], [440, 'think']]), L: sh(421), R: sh(421), look: Math.sin(f * 0.1) }, { f, seed: 1 });
      const rookie = A('rookie', 13.85, 0, -2.1, { expr: at(f, [[415, 'think'], [431, 'nervous'], [446, 'think']]), L: sh(431), R: sh(431), look: 0.6 }, { f, seed: 6 });
      const porter = A('porter', 15.15, 0, -2.75, { expr: at(f, [[415, 'smile'], [440, 'nervous']]), L: sh(440), R: sh(440), look: -0.6 }, { f, seed: 31 });
      [[hero, 423], [rookie, 432], [porter, 441]].forEach(([a, f0]) => { if (f >= f0) { const h = headW(a, 0.32); fx.push({ k: 'q', p: [h[0], h[1] + 0.04 * Math.sin(f * 0.25), h[2]], s: 0.55 * pop(f, f0), r: [0, faceCam(h, cam), 0.15 * Math.sin(f * 0.2 + f0)] }); } });
      fx.push({ k: 'cart', p: [15.9, 0, -3.4], r: [0, 0.6, 0], s: 0.9 });
      const walkers = crowd(f, lanes({ start: 2, lanes: [{ z: 2.2, lo: 2, hi: 16, n: 3, dir: 1, v: 1.3 }, { z: 3.2, lo: 2, hi: 16, n: 2, dir: -1, v: 1.2 }, { z: -8.0, lo: 4, hi: 25, n: 3, dir: 1, v: 1.5 }] }));
      return { world: { barrier: 0 }, actors: [hero, rookie, porter, ...walkers], fx, focus: 3 }; } },

  // 10 "France won't let you in": REFUSÉ stamp slam (ink burst + shake on "won't"); the tricolour barrier drops on "in"
  { id: 'refuse', a: 463, b: 499, dis: 6, T: [25, 0], L: 'day', box: HALLBOX, kicks: [[474, 0.8], [492, 0.7]],
    cam: (f) => blendCam(refA(f), refB(f), ss((f - 479) / 9)),
    run: (f, cam) => { const fx = [];
      const chief = A('chief', 27.85, 0.35, 2.95, { expr: at(f, [[463, 'stern'], [469, 'angry'], [480, 'stern'], [490, 'smugsmile']]), R: arm(f, [[463, 'hold'], [465, 'holdUp'], [472, 'hold'], [478, 'hang']], 3), L: 'hip' }, { f, seed: 2 });
      const hero = A('hero0', 25.95, 0, 0.7, { expr: at(f, [[463, 'nervous'], [474, 'shock'], [484, 'nervous'], [492, 'shock']]), L: f > 474 ? 'up' : 'hang', R: 'hang', squash: f >= 492 && f < 497 ? 0.06 : 0 }, { f, seed: 1 });
      const hd = handW(chief, 'R', cam), sy = f < 465 ? 1.27 + 0.1 : f < 472 ? 1.27 + 0.42 * eo((f - 465) / 4) : f < 474 ? 1.27 + 0.42 * (1 - ei((f - 472) / 2)) : 1.27 + 0.3 * eo((f - 476) / 6);
      fx.push({ k: 'stamp', p: [hd[0], sy, hd[2]], r: [0, 0.3, 0], s: 0.75 });
      fx.push({ k: 'paper', tex: f >= 474 ? 'refused' : 'papers', p: [hd[0] - 0.02, 1.262, hd[2] + 0.02], r: flat(faceCam([hd[0], 0, hd[2]], cam)), s: 1.1 });
      if (f >= 474 && f < 488) { for (let k = 0; k < 7; k++) fx.push({ k: 'spark', p: [hd[0] + Math.cos(k * 0.9) * 0.3 * ((f - 474) / 14 + 0.3), 1.32 + 0.05 * k % 3, hd[2] + Math.sin(k * 0.9) * 0.3 * ((f - 474) / 14 + 0.3)], s: 0.22, t: (f - 474) / 14, c: '#e8343a' });
        fx.push({ k: 'puff', p: [hd[0], 1.3, hd[2]], s: 0.35, t: (f - 474) / 12, c: '#e8343a', rise: 0.2 }); }
      const barrier = f < 490 ? 0 : back(clamp((f - 490) / 5), 2.4);
      if (f >= 492 && f < 506) fx.push({ k: 'puff', p: [29.4, 0.95, 0.2], s: 0.4, t: (f - 492) / 14, c: '#ffffff', rise: 0.2 });
      return { world: { barrier, doors: 0 }, actors: [chief, hero], fx, focus: f < 480 ? 1.3 : 3.0, cinf: 7 }; } },

  // 11 "and no other country will take you": speed whip along the transfer counters, every shutter slams FERMÉ
  { id: 'counters', a: 500, b: 550, dis: 6, T: [-50, 0], L: 'day', box: HALLBOX, kicks: [[504, 0.45], [519, 0.5], [535, 0.6], [549, 0.4]],
    cam: (f) => ctrCam(f),
    run: (f, cam) => { const fx = [], CZ = LY.COUNTERS.zs, close = [480, 504, 519, 535, 549];
      const shutters = close.map((c) => (f < c ? 0 : clamp(back(clamp((f - c) / 5), 1.2))));
      const agents = ['agent', 'agent2', 'agent3', 'agent4', 'agent5'].map((k, i) => A(k, -34.35, 0.15, CZ[i] - 0.3, { expr: at(f, [[500, 'smugsmile'], [close[i] - 6, 'stern'], [close[i], 'bored']]), headTilt: f > close[i] - 7 && f < close[i] ? 9 * Math.sin(f * 1.3) : 0, L: i === 4 && f > 533 ? 'cross' : 'hang', R: i === 4 && f > 533 ? 'cross' : (f > close[i] - 8 && f < close[i] ? 'wave' : 'hang') }, { f, seed: 40 + i }));
      const cc = ctrCam(f), z = cc.pos[2] + 0.53 * cc.lead + 0.35, hero = A('hero0', -30.3, 0, z, { expr: at(f, [[500, 'nervous'], [504, 'shock'], [510, 'nervous'], [519, 'shock'], [526, 'nervous'], [535, 'shock'], [542, 'nervous']]), walk: f * 0.16, R: 'holdUp', L: arm(f, [[500, 'hang'], [519, 'up'], [527, 'hang'], [535, 'up'], [543, 'hang']], 3), look: -0.8 }, { f, seed: 1 });
      fx.push({ ...prop('paper', hero, 'R', cam, { d: [0, 0.1, 0] }), tex: 'papers', s: 0.9 });
      close.forEach((c, i) => { if (f >= c && f < c + 12) fx.push({ k: 'puff', p: [-33.3, 0.4, CZ[i]], s: 0.6, t: (f - c) / 12, c: '#e8e2d6', rise: 0.2 }); });
      return { world: { shutters }, actors: [hero, ...agents], fx, focus: 3.3 }; } },

  // 12 "So the officers do the only thing they can": the RÈGLEMENT rulebook on the info desk, pages flipping, the rookie scratches his head
  { id: 'rulebook', a: 551, b: 619, dis: 6, T: [0, 30], L: 'day', box: HALLBOX, seed: 13,
    cam: (f) => rbCam(f),
    run: (f, cam) => rulebookScene(f, cam) },

  // 13 "nothing": the book slams shut (dust puff), they shrug and turn away, one sips coffee; fast pull-back
  { id: 'nothing', a: 620, b: 635, L: 'day', box: HALLBOX, seed: 13, kicks: [[623, 1.0]],
    cam: (f) => rbCam(f),
    run: (f, cam) => rulebookScene(f, cam) },

  // 14 "You're not arrested": the rookie dangles handcuffs, the chief taps them away, back on the belt
  { id: 'cuffs', a: 636, b: 669, dis: 5, T: [30, 0], L: 'day', box: HALLBOX, kicks: [[651, 0.4]],
    cam: fitK([{ f: 636, az: -66, el: 16, fov: 50, k: 1.3, roll: 2 }, { f: 648, az: -86, el: 5, fov: 44, k: 1.04, roll: -3, e: 'eo' }, { f: 669, az: -96, el: 3, fov: 42, k: 1.0, roll: 1.5, e: 'lin' }],
      () => [[-3.05, 0, 1.72, 2.6, 0.36], [-2.35, 0, 1.72, 2.95, 0.36], [-3.75, 0, 1.72, 2.95, 0.36]]),
    run: (f, cam) => { const fx = [];
      const hero = A('hero0', -3.05, 0, 2.6, { expr: at(f, [[636, 'nervous'], [647, 'shock'], [655, 'smile']]), L: 'hang', R: f > 655 ? 'thumb' : 'hang', look: f < 650 ? 0.7 : 0 }, { f, seed: 1 });
      const rookie = A('rookie', -2.35, 0, 2.95, { expr: at(f, [[636, 'grin'], [651, 'shock'], [658, 'nervous']]), R: arm(f, [[636, 'hang'], [640, 'holdUp'], [653, 'hang']], 5) }, { f, seed: 6 });
      const chief = A('chief', -3.75, 0, 2.95, { expr: at(f, [[636, 'stern'], [648, 'angry'], [656, 'stern']]), R: arm(f, [[636, 'hip'], [646, 'point'], [654, 'hip']], 4), L: 'hip', talk: talk(f, 647, 656, 4) }, { f, seed: 2 });
      fx.push({ ...prop('cuffs', rookie, 'R', cam, { d: [0, -0.06, 0] }), r: [0.4 * Math.sin(f * 0.35), faceCam([rookie.x, 0, rookie.z], cam), 0.3 * Math.sin(f * 0.27)], s: 1.6 });
      if (f >= 650 && f < 658) fx.push({ k: 'spark', p: handW(rookie, 'R', cam), s: 0.3, t: (f - 650) / 8 });
      const walkers = crowd(f, lanes({ start: 4, lanes: [{ z: 6.8, lo: -14, hi: 8, n: 3, dir: 1, v: 1.3 }, { z: 8.2, lo: -14, hi: 8, n: 2, dir: -1, v: 1.2 }] }));
      return { world: {}, actors: [hero, rookie, chief, ...walkers], fx, focus: 2.7 }; } },

  // 15 "and you're not deported": through the glass a jet takes off without him; he waves it off; the agent tears his ticket
  { id: 'notdeported', a: 670, b: 697, dis: 6, T: [-35, 0], L: 'day', box: HALLBOX, kicks: [[684, 0.3]],
    cam: [{ f: 670, pos: [7.95, 1.3, -7.6], look: [8.0, 1.85, -14], fov: 52, roll: -2 },
      { f: 682, pos: [8.05, 0.98, -7.95], look: [8.15, 2.55, -14], fov: 52, roll: 2, e: 'eo' },
      { f: 697, pos: [8.1, 0.94, -8.1], look: [8.35, 2.75, -14], fov: 52, roll: -1, e: 'lin' }],
    run: (f, cam) => { const fx = [], t = (f - 670) / 30, x = -34 + 72 * t, lift = Math.max(0, f - 670);
      const jet = { x, y: 6 + 1.55 * lift, z: RW, yaw: 0, pitch: 0.22, gear: lift < 12 };
      const hero = A('hero0', 7.4, 0, -12.45, { expr: at(f, [[670, 'smile'], [679, 'smugsmile'], [690, 'beam']]), R: arm(f, [[670, 'hang'], [676, 'wave'], [680, 'up'], [684, 'wave'], [688, 'up'], [692, 'wave']], 3), look: 0.5 }, { f, seed: 1 });
      const agent = A('agent', 8.7, 0, -12.3, { expr: at(f, [[670, 'smugsmile'], [680, 'stern'], [688, 'smile']]), L: 'hold', R: 'hold' }, { f, seed: 40 });
      const tt = clamp((f - 680) / 14);
      if (f < 680) fx.push({ ...prop('paper', agent, 'R', cam), tex: 'ticket', sc: [1.4, 0.7], s: 1 });
      else { const h = handW(agent, 'R', cam); for (let k = 0; k < 6; k++) fx.push({ k: 'paper', tex: 'ticket', p: [h[0] + (k - 2.5) * 0.12 * tt, h[1] + Math.sin(tt * PI) * 0.4 - tt * tt * 0.9, h[2] + 0.15 * tt], r: [tt * 6 + k, tt * 4, tt * 5], s: 0.5, sc: [0.7, 0.5] }); }
      const walkers = crowd(f, lanes({ start: 9, lanes: [{ z: -13.25, lo: 2, hi: 15, n: 2, dir: -1, v: 1.2 }] }));
      return { world: { jets: [jet, taxiJet(f, 50, -92, 4)] }, actors: [hero, agent, ...walkers], fx, focus: 3.0 }; } },

  // 16 "You're just stuck": alone on the YOU ARE HERE floor map while crowds stream around; fast crane up to top-down with roll
  { id: 'stuck', a: 698, b: 738, dis: 8, T: [0, 0], L: 'day', box: HALLBOX,
    cam: [{ f: 698, pos: [9.0, 1.75, -1.4], look: [9.0, 1.3, 2.5], fov: 44, roll: 2 },
      { f: 716, pos: [9.15, 7.2, 2.25], look: [9.0, 0, 2.55], fov: 58, roll: 25, e: 'eo', path: [[9.05, 4.2, 0.6]] },
      { f: 738, pos: [9.2, 7.4, 2.3], look: [9.0, 0, 2.55], fov: 56, roll: 48, e: 'lin' }],
    run: (f, cam) => { const fx = [];
      const el = Math.atan2(cam.pos[1] - 1, Math.hypot(cam.pos[0] - 9, cam.pos[2] - 2.5)), xp = -0.6 * clamp((el - 0.5) / 0.9);
      const hero = A('hero0', 9.0, 0, 2.5, { expr: at(f, [[698, 'nervous'], [716, 'bored'], [728, 'sleepy']]), L: 'hang', R: 'hang', look: Math.sin(f * 0.15) * 0.8 }, { f, seed: 1, pitch: xp });
      const ring = []; for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2 + f * 0.035 * (k % 2 ? 1 : -1), r = 2.2 + (k % 3) * 0.6; ring.push(A('x' + ((k * 5) % 22), 9 + Math.cos(a) * r, 0, 2.5 + Math.sin(a) * r, { expr: ['smile', 'neutral', 'bored', 'grin'][k % 4], walk: f * 0.05 + k * 0.3 }, { f, seed: 50 + k, pitch: xp, flip: k % 2 === 1 })); }
      return { world: {}, actors: [hero, ...ring], fx, focus: 4 }; } },
];

// ---------- shared scene builders ----------
function blendCam(a, b, w) { return { pos: L3(a.pos, b.pos, w), look: L3(a.look, b.look, w), fov: lerp(a.fov, b.fov, w), roll: lerp(a.roll || 0, b.roll || 0, w) }; }
const refA = fitK([{ f: 463, az: 222, el: 14, fov: 48, k: 1.3, roll: -2 }, { f: 473, az: 206, el: 18, fov: 42, k: 1.02, roll: 2, e: 'eo' }, { f: 490, az: 200, el: 16, fov: 42, k: 0.98, roll: 0, e: 'lin' }],
  () => [[27.85, 0.9, 2.07, 2.95, 0.32], [25.95, 0, 1.72, 0.7, 0.36]]);
const refB = fitK([{ f: 479, az: 196, el: 12, fov: 46, k: 1.12, roll: -2 }, { f: 499, az: 186, el: 10, fov: 44, k: 1.05, roll: 1, e: 'lin' }],
  () => [[25.95, 0, 1.72, 0.7, 0.36], [29.4, 0.3, 2.3, -0.1, 1.1]]);
const ZC = [[500, -6.5], [550, 6.5]];
const ctrCam = (f) => { const u = (f - 500) / 50, w = ss(u) * 0.6 + u * 0.4, z = lerp(-6.5, 6.5, w), lead = lerp(0.5, 3.5, w);
  return { pos: [-26.8, 1.95 - 0.08 * w, z], look: [-33.4, 1.45, z + lead], fov: 50, roll: -3 + 2 * Math.sin(f * 0.08), lead }; };
const rbPts = () => [[-6.4, 0, 1.72, 2.25, 0.36], [-4.65, 0, 1.72, 2.3, 0.36], [-5.5, 1.1, 1.5, 3.15, 0.35]];
const rbCam = fitK([{ f: 551, az: -118, el: 30, fov: 50, k: 1.25, roll: -2 }, { f: 563, az: -104, el: 22, fov: 46, k: 1.05, roll: 1, e: 'eo' }, { f: 619, az: -78, el: 18, fov: 46, k: 1.0, roll: -2, e: 'ss' },
  { f: 632, az: -70, el: 30, fov: 54, k: 1.9, roll: 3, e: 'eo' }, { f: 635, az: -69, el: 31, fov: 54, k: 1.95, roll: 3, e: 'lin' }], rbPts);
function folderAt(f) { const C = LY.CAROUSEL; const u0 = (6.4 + Math.PI * C.r + (C.x + C.half + 18.2)) / LY.CAR_LEN; return LY.carPath(u0 + (f - 331) / 30 * 3.5 * C.speed / LY.CAR_LEN); }
function thiefAt(f) { if (f < 386) return [-14.9, 12.1, null]; if (f < 400) { const [x, z, ph] = walkPath(f, 386, [-14.9, 12.1], [-18.4, 11.85], 7.5, 0.9); return [x, z, ph ?? 0]; }
  if (f < 402) return [-18.4, 11.85, null]; const [x, z, ph] = walkPath(f, 402, [-18.4, 11.85], [-26, 12.4], 6.5, 0.9); return [x, z, ph ?? 0]; }
function carCam(f) { const p = folderAt(f), u = f - 331; return { pos: [p[0] + 0.45, 1.6 + 0.004 * u, 5.3], look: [p[0] - 0.4, 0.82, 8.6], fov: 50, roll: -2 + 0.06 * u }; }
function rulebookScene(f, cam) { const fx = [];
  const open = f < 620 ? 1 : 1 - ei((f - 620) / 4), flip = f < 620 ? ((f - 551) * (f > 586 ? 0.16 : 0.07)) % 1 : 0;
  fx.push({ k: 'book', p: [-5.5, 1.19, 3.15], r: [0, 0.15, 0], s: 1.2, open, flip });
  if (f >= 623 && f < 640) for (let k = 0; k < 4; k++) fx.push({ k: 'puff', p: [-5.5 + Math.cos(k * 1.7) * 0.4, 1.3, 3.15 + Math.sin(k * 1.7) * 0.4], s: 0.45, t: (f - 623) / 14, c: '#efe6d2', rise: 0.4, seed: k });
  const turn = f >= 626;
  const chief = A('chief', -6.4, 0, 2.25, { expr: at(f, [[551, 'stern'], [561, 'think'], [586, 'stern'], [606, 'think'], [620, 'bored'], [628, 'smugsmile']]), talk: talk(f, 586, 610, 4),
    R: arm(f, [[551, 'point'], [570, 'hold'], [593, 'point'], [608, 'hold'], [626, 'mouth']], 5), L: turn ? { a: 'hang', b: 'up', t: 0.5 } : 'hip' }, { f, seed: 2, flip: turn });
  const rookie = A('rookie', -4.65, 0, 2.3, { expr: at(f, [[551, 'think'], [575, 'nervous'], [593, 'think'], [620, 'shock'], [627, 'bored']]), L: arm(f, [[551, 'up'], [600, 'chin'], [622, { a: 'hang', b: 'up', t: 0.55 }]], 5), R: f > 622 ? { a: 'hang', b: 'up', t: 0.55 } : 'hold', headTilt: f < 600 ? 8 * Math.sin(f * 0.4) : 0 }, { f, seed: 6, flip: turn });
  const agent = A('agent', -5.95, 0, 4.75, { expr: at(f, [[551, 'smugsmile'], [600, 'bored'], [620, 'shock']]), L: 'hang', R: 'chin' }, { f, seed: 40 });
  if (f >= 620) fx.push({ ...prop('cup', chief, 'R', cam, { d: [0, -0.02, 0] }), s: 1.4 });
  else fx.push({ ...prop('cup', agent, 'R', cam), s: 1.3 });
  if (f < 620) for (let k = 0; k < 2; k++) { const t = ((f - 551) / 14 + k * 0.5) % 1; fx.push({ k: 'paper', tex: 'page', p: [-5.3 + t * 0.6 * (k ? -1 : 1), 1.3 + Math.sin(t * PI) * 0.8, 3.15 - t * 0.5], r: [t * 3, t * 5 + k, t * 2], s: 0.9 }); }
  const walkers = crowd(f, lanes({ start: 6, lanes: [{ z: 7.0, lo: -16, hi: 6, n: 3, dir: 1, v: 1.3 }, { z: 1.8, lo: -16, hi: 6, n: 3, dir: -1, v: 1.2 }] }));
  return { world: {}, actors: [chief, rookie, agent, ...walkers], fx, focus: 3.2 }; }
