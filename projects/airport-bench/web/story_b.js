// Shots 17-33: the nightmare night, the routine, the red bench, restroom, dawn landing, pharmacist, café, diary, crowds, board, arrivals,
// years go by, journalists, Hollywood, the studio, famous resident, POPULATION: 1.
import { camK, LY, PI, clamp, lerp, L3, ramp, sm, ss, eo, ei, back, pulse, hash, nz, q2, LT, mixL, withL, at, arm, talk, A, walkPath, handW, headW, faceCam,
  crowd, lanes, HALLBOX, toward, pop, prop, flipRows, ROWS0, fit, pa, K, nudge, fitK } from './story_lib.js';

const BZ = LY.BENCH.z, SEAT = LY.BENCH.seat, RW = LY.RUNWAY_Z;
const flat = (yaw = 0) => [-PI / 2, yaw, 0];
const DAYCYC = [LT.day, LT.sunset, LT.night, LT.dawn];
const cycL = (p) => { const i = ((Math.floor(p) % 4) + 4) % 4, t = p - Math.floor(p); const o = mixL(DAYCYC[i], DAYCYC[(i + 1) % 4], ss(t)); o.az = -165 + ((p % 4) / 4) * 210; return o; };
const nightK = (p) => { const x = ((p % 4) + 4) % 4; return x < 1 ? 0 : x < 2 ? ss(x - 1) : x < 3 ? 1 : 1 - ss(x - 3); };
/** the hero on the red bench */
const onBench = (key, f, opts = {}, extra = {}) => A(key, 0, SEAT, BZ + 0.08, { L: 'hang', R: 'hang', ...opts }, { f, seed: 1, sit: true, ...extra });
const HSIT = [0, SEAT - 0.3, SEAT + 1.05, BZ + 0.08, 0.38];                       // subject box: hero sitting on the bench
const box = (x, z, y1 = 1.72, r = 0.36, y0 = 0) => [x, y0, y1, z, r];
const RB = [LY.RESTROOM.x0 + 0.3, LY.RESTROOM.x1 - 0.3, 0.3, 3.95, LY.RESTROOM.z0 + 0.35, LY.RESTROOM.z1 - 0.3];
const rowsOf = (fn) => ROWS0.map((r, i) => ({ ...r, ...fn(r, i) }));
const tlaneWalkers = (f, start, zs, v, trail = 2, lo = -14, hi = 14, n = 3) => crowd(f, lanes({ start, lanes: zs.map((z, i) => ({ z, lo, hi, n, dir: i % 2 ? -1 : 1, v, trail, jit: 0.25 })) }));

export const SB = [
  // 17 "At first it's a nightmare": night; he tries to sleep across the armrest chairs, the floor polisher roars by, the PA blares, lights flicker
  { id: 'nightmare', a: 739, b: 783, dis: 6, T: [0, 30], box: HALLBOX, kicks: [[757, 0.5], [766, 1.0]],
    L: (f) => { const fl = f >= 765 && f < 778 && Math.floor(f / 2) % 2 ? 0.55 : 0; return { ...LT.night, hemi: LT.night.hemi * (1 - fl * 0.5), fillI: LT.night.fillI * (1 + fl) }; },
    cam: fitK([{ f: 739, az: 102, el: 30, fov: 52, k: 1.2, roll: 3 }, { f: 751, az: 96, el: 18, fov: 48, k: 1.04, roll: -2, e: 'eo' }, { f: 766, az: 92, el: 12, fov: 46, k: 1.0, roll: 2, e: 'eo' }, { f: 783, az: 88, el: 10, fov: 44, k: 0.98, roll: -1, e: 'lin' }],
      (f) => ({ a: [[-12.45, 0.5, 1.3, 0.75, 1.0]], b: [[-12.18, 0.2, 1.6, 0.5, 0.45]], w: ss((f - 763) / 8) })),
    run: (f, cam) => { const fx = [];
      const up = f >= 766, jolt = up ? back(clamp((f - 766) / 6), 2) : 0;
      const hero = up ? A('hero0', -12.18, 0.5, 0.5, { expr: at(f, [[766, 'shock'], [775, 'nervous']]), L: 'up', R: f < 774 ? 'up' : 'hip', squash: f < 772 ? 0.1 * Math.sin((f - 766) / 6 * PI) : 0 }, { f, seed: 1, sit: true })
        : A('hero0', -11.75, 0.79, 0.8, { expr: at(f, [[739, 'sleepy'], [749, 'nervous'], [752, 'sleepy'], [757, 'shock'], [760, 'nervous']]), L: 'up', R: 'hang', headTilt: 6 * Math.sin(f * 0.3), blink: f < 757 ? true : undefined }, { f, seed: 1, roll: PI / 2 + 0.06 * Math.sin(f * 0.25), noTilt: true });
      // the night cleaner and the roaring floor polisher sweep through the foreground
      const cx = -12.3 + (f - 739) * 0.06, sw = Math.sin(f * 0.22), px = cx + 0.7, pz = 1.45 + 0.2 * sw;   // roars past his legs and away, never over his face
      const cleaner = A('cleaner', cx, 0, 1.55, { expr: at(f, [[739, 'bored'], [758, 'grin']]), walk: f * 0.05, R: 'hold', L: 'hold', look: 0.4 * sw }, { f, seed: 9 });
      fx.push({ k: 'polisher', p: [px, 0, pz], t: f / 30, r: [0, 0.35 * sw, 0] });
      for (let k = 0; k < 3; k++) { const t = ((f * 0.07 + k / 3) % 1); fx.push({ k: 'spark', p: [px + 0.3 * Math.cos(k * 2.1 + f * 0.6), 0.06, pz + 0.3 * Math.sin(k * 2.1 + f * 0.6)], s: 0.18, t, c: '#bfe8ff' }); }
      // PA speaker on the pillar blares on "nightmare": yellow rings
      if (f >= 762) for (let k = 0; k < 3; k++) { const t = ((f - 762) / 9 - k * 0.33); if (t > 0 && t < 1) fx.push({ k: 'ring', p: [-12, 3.3, -5.3], r: [0, 0, 0], s: 0.6, t, c: '#ffd23f' }); }
      if (up && f < 778) fx.push({ k: 'ex', p: headW(hero, 0.15), s: 0.8 * pop(f, 766, 5), r: [0, faceCam(headW(hero), cam), 0.2] });
      const flick = f >= 765 && f < 778 ? (Math.floor(f / 2) % 2 ? 0.35 : 1.9) : 1.25;
      return { world: { lamps: flick, birds: false, clock: 3.2 + (f - 739) * 0.003 }, actors: [hero, cleaner], fx, focus: 3.0 }; } },

  // 18 "Then it becomes a routine": macro on the café clock, hands whirring; pull back: he loops past the café in time-lapse with ghost trails
  { id: 'routine', a: 784, b: 822, dis: 6, T: [-40, 0], box: HALLBOX, kicks: [[805, 0.4]],
    L: (f) => cycL((f - 784) / 7 + 0.1),
    cam: [{ f: 784, pos: [6.1, 6.05, 11.5], look: [6.0, 6.2, 13.6], fov: 46, roll: -4 },
      { f: 790, pos: [6.0, 6.0, 11.25], look: [6.0, 6.15, 13.6], fov: 46, roll: -2, e: 'lin' },
      { f: 806, pos: [3.6, 2.6, 5.4], look: [6.2, 2.1, 12.9], fov: 52, roll: 3, e: 'eo', path: [[5.2, 4.8, 8.6]] },
      { f: 822, pos: [3.2, 2.45, 5.0], look: [6.4, 2.0, 12.9], fov: 52, roll: 1, e: 'lin' }],
    run: (f, cam) => { const fx = [], p = (f - 784) / 7 + 0.1;
      const loop = (u) => { u = ((u % 1) + 1) % 1; return [2.2 + 8 * u, 12.75 - 0.3 * Math.sin(u * PI)]; };
      const actors = [];
      const u0 = (f - 784) / 40;
      const [hx, hz] = loop(u0);
      actors.push(A('hero1', hx, 0, hz, { expr: 'smile', walk: f * 0.12, R: 'hold', look: 0.7 }, { f, seed: 1 }));
      for (let k = 1; k <= 3; k++) { const [gx, gz] = loop(u0 - k * 0.045); actors.push(A('hero1', gx, 0, gz, { expr: 'smile', walk: f * 0.12 - k * 0.2, look: 0.7 }, { f, seed: 1, alpha: 0.42 / k, blob: false, shadow: false, order: 3 })); }
      fx.push({ ...prop('cup', actors[0], 'R', cam), s: 1.3 });
      actors.push(A('cook', 6.3, 0, 15.75, { expr: at(f, [[784, 'smile'], [800, 'grin']]), R: arm(f, [[784, 'hang'], [796, 'wave'], [806, 'hold']]), L: 'hold' }, { f, seed: 11 }));
      actors.push(...tlaneWalkers(f, 2, [10.4, 9.2], 7, 2, -6, 18, 3));
      return { world: { clock: 6 + (f - 784) * 0.35, clockSec: ((f * 0.37) % 1), lamps: 1 + 0.6 * nightK(p) }, actors, fx, focus: f < 795 ? 2 : 6 }; } },

  // 19 "You pick a red bench in Terminal 1": strolls past the blue benches, shakes his head, points; the red bench pops + sparkles; sits; crane to TERMINAL 1 on the board
  { id: 'pick', a: 823, b: 888, dis: 6, T: [35, 0], L: 'day', box: HALLBOX, kicks: [[838, 0.7], [850, 0.5]],
    cam: (f) => { const a = pickA(f), b = pickB(f), w = ss((f - 855) / 14); return { pos: L3(a.pos, b.pos, w), look: L3(a.look, b.look, w), fov: lerp(a.fov, b.fov, w), roll: lerp(a.roll, b.roll, w) }; },
    run: (f, cam) => { const fx = [];
      const [hx, hz, hph] = pickHero(f), sat = f >= 849;
      const hero = sat ? onBench('hero0', f, { expr: at(f, [[849, 'beam'], [858, 'smugsmile'], [870, 'beam']]), L: f > 858 ? 'up' : 'hang', R: f > 858 ? 'up' : 'hang', squash: f < 855 ? 0.08 * Math.sin((f - 849) / 6 * PI) : 0, look: f > 856 ? 0.2 : 0 })
        : A('hero0', hx, 0, hz, { expr: at(f, [[823, 'think'], [829, 'nervous'], [834, 'think'], [838, 'beam']]), walk: hph ?? undefined, look: f < 836 ? -0.7 : 0.5,
          R: arm(f, [[823, 'hang'], [829, 'chin'], [836, 'point']], 4), L: 'hold', headTilt: f > 828 && f < 836 ? 10 * Math.sin((f - 828) * 0.8) : 0 }, { f, seed: 1 });
      if (!sat) fx.push({ k: 'suitcase', p: [hx - 0.35, 0, hz + 0.08], r: [0, faceCam([hx, 0, hz], cam), 0], s: 0.55, c: '#6a3b22' });
      else fx.push({ k: 'suitcase', p: [0.95, 0, BZ + 0.35], r: [0, 0.3, 0], s: 0.55, c: '#6a3b22' });
      if (f >= 838 && f < 856) for (let k = 0; k < 7; k++) fx.push({ k: 'spark', p: [-1.2 + k * 0.4, 0.75 + (k % 3) * 0.3, BZ + 0.15], s: 0.3, t: (f - 838 - k * 0.6) / 12, c: k % 2 ? '#fff3a6' : '#ffd23f' });
      if (f >= 849 && f < 858) for (const dx of [-0.55, 0.55]) fx.push({ k: 'puff', p: [dx, 0.42, BZ + 0.05], s: 0.22, t: (f - 849) / 9, c: '#ffffff', rise: 0.2 });
      const title = f < 862 ? 'DÉPARTS · DEPARTURES' : 'TERMINAL 1';
      const walkers = crowd(f, lanes({ start: 4, lanes: [{ z: -7.6, lo: -14, hi: 14, n: 4, dir: 1, v: 1.4 }, { z: -6.2, lo: -14, hi: 14, n: 3, dir: -1, v: 1.3 }] }));
      return { world: { board: { title, clock: '06:00', rows: ROWS0 }, benchPop: pulse(f, 838, 10) * 1.2, palm: 0 }, actors: [hero, ...walkers], fx, focus: f < 860 ? 3.2 : 7 }; } },

  // 20 "You wash in the restroom": splash at the sink, soap bubbles drift; pull back to reveal the tiled restroom
  { id: 'wash', a: 889, b: 933, dis: 6, T: [0, -30], L: 'day', box: RB, boxFrom: 889, kicks: [[895, 0.5]],
    cam: fitK([{ f: 889, az: 196, el: 4, fov: 46, k: 1.12, roll: -2 }, { f: 898, az: 186, el: 6, fov: 44, k: 1.0, roll: 2, e: 'eo' }, { f: 909, az: 196, el: 9, fov: 50, k: 1.55, roll: -2, e: 'eo' }, { f: 933, az: 204, el: 11, fov: 52, k: 1.7, roll: 1, e: 'lin' }],
      (f) => ({ a: [box(22.85, 17.8), [23.55, 1.3, 2.1, 17.8, 0.3]], b: [box(22.85, 17.8), box(22.85, 19.85), box(22.85, 15.75, 1.32)], w: ss((f - 900) / 9) })),
    run: (f, cam) => { const fx = [];
      const hero = A('hero1', 22.85, 0, 17.8, { expr: at(f, [[889, 'smile'], [894, 'shock'], [899, 'grin'], [912, 'smile']]), L: arm(f, [[889, 'mouth'], [893, 'up'], [900, 'mouth'], [906, 'hang']], 3), R: arm(f, [[889, 'mouth'], [894, 'up'], [901, 'mouth'], [907, 'hold']], 3), look: 0.5, squash: f >= 894 && f < 899 ? 0.06 : 0 }, { f, seed: 1 });
      for (let k = 0; k < 10; k++) { const t = (f - 894 - (k % 4)) / 14; if (t < 0 || t > 1) continue; const a = k * 0.9;
        fx.push({ k: 'drop', p: [23.2 + Math.cos(a) * 0.4 * t, 1.25 + Math.sin(t * PI) * 0.55, 17.8 + Math.sin(a) * 0.45 * t], s: 0.9, c: '#8fd4ff' }); }
      for (let k = 0; k < 7; k++) { const t = ((f - 889) / 40 + k / 7) % 1; fx.push({ k: 'bubble', p: [23.1 + 0.3 * Math.sin(k * 2 + t * 6), 1.15 + t * 1.6, 17.6 + 0.4 * Math.cos(k * 1.3 + t * 5)], s: 0.8 + 0.5 * (k % 3) }); }
      const n1 = A('x8', 22.85, 0, 19.85, { expr: at(f, [[889, 'bored'], [912, 'grin']]), L: 'mouth', R: 'hold', look: -0.6 }, { f, seed: 61 });
      const n2 = A('x3', 22.9, 0, 15.75, { expr: 'sleepy', L: 'mouth', look: 0.6 }, { f, seed: 62 });
      fx.push({ ...prop('pen', n1, 'L', cam, { d: [0, 0.02, 0] }), r: [0, 0, 1.4 + 0.3 * Math.sin(f * 0.9)], s: 1.3 });
      return { world: { lamps: 1.2 }, actors: [hero, n1, n2], fx, focus: 2.4 }; } },

  // 21 "before the morning flights land": out of the restroom at dawn, the empty hall, a jet touches down beyond the north glass
  { id: 'morning', a: 934, b: 967, dis: 6, T: [-35, 0], L: 'dawn', box: HALLBOX, kicks: [[954, 0.4]],
    cam: [{ f: 934, pos: [20.3, 0.95, 13.25], look: [18.6, 2.2, -40], fov: 50, roll: -3 },
      { f: 945, pos: [20.15, 1.05, 12.9], look: [18.3, 3.2, -60], fov: 48, roll: 1, e: 'eo' },
      { f: 967, pos: [20.0, 1.1, 12.5], look: [18.0, 3.6, -60], fov: 47, roll: -1, e: 'lin' }],
    run: (f, cam) => { const fx = [];
      const [hx, hz, hph] = [20.3, 9.55, null];   // stands on the right third with his coffee while the jet comes down in the window
      const hero = A('hero1', hx, 0, hz, { expr: at(f, [[934, 'sleepy'], [946, 'smile'], [955, 'beam']]), walk: hph ?? undefined, R: 'hang', L: arm(f, [[934, 'hang'], [952, 'point']]), look: -0.3 }, { f, seed: 1 });   // cup held low at his side: the steam never crosses his face
      fx.push({ ...prop('cup', hero, 'R', cam), s: 1.3 });
      for (let k = 0; k < 3; k++) { const t = ((f - 934) / 26 + k / 3) % 1; fx.push({ k: 'puff', p: [handW(hero, 'R', cam)[0], handW(hero, 'R', cam)[1] + 0.12 + t * 0.3, handW(hero, 'R', cam)[2]], s: 0.06, t, c: '#ffffff', rise: 0.2, seed: k }); }
      const jx = (ff) => (ff <= 954 ? -40 + 2.3 * (ff - 934) : -40 + 2.3 * 20 + 2.0 * (ff - 954) - 0.02 * (ff - 954) ** 2);
      const jy = f <= 958 ? 3.9 + 27.8 * Math.pow(Math.max(0, 1 - (f - 934) / 24), 1.13) : 3.9;   // descends through the window sky, touches down behind the apron on "land"
      const jet = { x: jx(f), y: jy, z: RW, yaw: 0, pitch: f <= 958 ? 0.1 : 0.02, gear: true };
      if (f >= 958) for (let k = 0; k < 4; k++) { const fs = 958 + k * 2; fx.push({ k: 'puff', p: [jx(fs) + 0.5, 0.6, RW + (k % 2 ? 2.2 : -2.2)], s: 1.8, t: (f - fs) / 16, c: '#f4eee6', rise: 0.5, seed: k }); }
      const [cx, cz, cph] = walkPath(f, 934, [18.95, 6.1], [18.65, 6.0], 0.3);   // the night cleaner mops the queue lane on the left and jumps at the landing roar
      const cleaner = A('cleaner', cx, 0, cz, { expr: at(f, [[934, 'sleepy'], [956, 'shock'], [962, 'grin']]), walk: cph ?? undefined, R: 'hold', L: 'hold', look: -0.5, squash: f >= 955 && f < 961 ? 0.07 * Math.sin((f - 955) / 6 * PI) : 0 }, { f, seed: 9, flip: true });
      return { world: { jets: [jet], lamps: 1.4, birdsZ: -60, clock: 6.1 }, actors: [hero, cleaner], fx, focus: 3 }; } },

  // 22 "The pharmacist saves you newspapers": PHARMACIE sign + spinning cross; she slides a saved stack of papers across the counter
  { id: 'pharma', a: 968, b: 1020, dis: 6, T: [0, 35], L: 'day', box: HALLBOX, kicks: [[988, 0.4], [1001, 0.5]],
    cam: (f) => { const a = { pos: [-9.6, 4.6, 9.4], look: [-11.0, 4.7, 13.6], fov: 50, roll: -2 };
      const b = phCam(f), w = ss((f - 969) / 12); return { pos: L3(a.pos, b.pos, w), look: L3(a.look, b.look, w), fov: lerp(a.fov, b.fov, w), roll: lerp(a.roll, b.roll, w) }; },
    run: (f, cam) => { const fx = [];
      const ph = A('pharma', -11.25, 0, 15.75, { expr: at(f, [[968, 'smile'], [986, 'sly'], [1000, 'beam'], [1010, 'wink']]), talk: talk(f, 986, 998, 3),
        R: arm(f, [[968, 'hold'], [986, 'hang'], [992, 'hold'], [1000, 'point'], [1006, 'hold']], 4), L: arm(f, [[968, 'hang'], [994, 'hold'], [1004, 'hip']], 4) }, { f, seed: 12 });
      const hero = A('hero1', -10.85, 0, 13.85, { expr: at(f, [[968, 'smile'], [990, 'think'], [1000, 'beam'], [1012, 'grin']]), R: f >= 1003 ? 'holdUp' : 'hang', L: f >= 1003 ? 'holdUp' : 'hang', look: 0.4 }, { f, seed: 1 });
      // the stack: under the counter -> onto the counter (saves) -> slides to him (newspapers) -> in his hands
      let np, s = 1.2;
      if (f < 990) np = [-11.1, 0.5, 15.2]; else if (f < 1000) { const t = eo((f - 990) / 8); np = [-11.1, lerp(0.5, 1.14, t), 15.2]; } else if (f < 1007) { const t = ss((f - 1000) / 7); np = [lerp(-11.1, -10.9, t), 1.14 + 0.25 * Math.sin(t * PI), lerp(15.2, 14.35, t)]; }
      else { const h = handW(hero, 'R', cam); np = [h[0] - 0.1, h[1] - 0.05, h[2]]; s = 1.1; }
      if (f >= 990) fx.push({ k: 'news', p: np, r: [f >= 1007 ? -0.9 : 0, faceCam(np, cam) + 0.2, 0], s });
      if (f >= 1000 && f < 1012) for (let k = 0; k < 5; k++) fx.push({ k: 'spark', p: [np[0] + Math.cos(k * 1.3) * 0.3, np[1] + 0.2, np[2] + Math.sin(k * 1.3) * 0.3], s: 0.2, t: (f - 1000) / 12 });
      const walkers = crowd(f, lanes({ start: 7, lanes: [{ z: 11.6, lo: -20, hi: -2, n: 3, dir: 1, v: 1.3 }, { z: 9.8, lo: -20, hi: -2, n: 2, dir: -1, v: 1.2 }] }));
      return { world: {}, actors: [hero, ph, ...walkers], fx, focus: f < 975 ? 5 : 2.6 }; } },

  // 23 "and the guy at the food counter knows your order": the cook winks, slides THE USUAL tray along the counter before he even speaks
  { id: 'food', a: 1021, b: 1083, dis: 6, T: [40, 0], L: 'day', box: HALLBOX, kicks: [[1057, 0.4], [1074, 0.6]],
    cam: fitK([{ f: 1021, az: -84, el: 22, fov: 50, k: 1.35, roll: 2, dy: 0.5 }, { f: 1032, az: -92, el: 9, fov: 46, k: 1.08, roll: -2, e: 'eo', dy: 0.35 },
      { f: 1055, az: -112, el: 8, fov: 46, k: 1.05, roll: 1, e: 'ss', dy: 0.2 }, { f: 1066, az: -128, el: 14, fov: 46, k: 1.04, roll: -2, e: 'eo', dy: 0.0 }, { f: 1083, az: -132, el: 15, fov: 46, k: 1.03, roll: 1, e: 'lin' }],
      (f) => ({ a: [box(6.0, 13.85), box(6.35, 15.75), [6.2, 2.4, 3.3, 17.2, 0.5]], b: [box(6.0, 13.85), box(6.35, 15.75), [6.8, 1.05, 1.3, 14.85, 0.4]], w: ss((f - 1056) / 10) })),
    run: (f, cam) => { const fx = [];
      const cook = A('cook', 6.35, 0, 15.75, { expr: at(f, [[1021, 'grin'], [1028, 'smile'], [1057, 'wink'], [1063, 'smugsmile'], [1074, 'beam']]), talk: talk(f, 1028, 1036, 5),
        R: arm(f, [[1021, 'wave'], [1030, 'hold'], [1057, 'chin'], [1064, 'hold'], [1070, 'point'], [1078, 'thumb']], 4), L: arm(f, [[1021, 'hip'], [1064, 'hold'], [1072, 'hip']], 4), headTilt: f > 1056 && f < 1064 ? 10 : 0 }, { f, seed: 11 });
      const hero = A('hero1', 6.0, 0, 13.85, { expr: at(f, [[1021, 'smile'], [1046, 'think'], [1060, 'shock'], [1068, 'beam']]), talk: f > 1050 && f < 1058 ? 0.3 : 0, R: arm(f, [[1021, 'hang'], [1046, 'point'], [1056, 'hang'], [1076, 'thumb']], 4), L: 'hang', look: 0.5 }, { f, seed: 1 });
      const t = ss((f - 1068) / 8), tp = [lerp(7.4, 6.05, t), 1.15, lerp(15.0, 14.7, t)];
      fx.push({ k: 'tray', p: tp, r: [0, 0.15, 0], s: 1.4 });
      if (f >= 1074 && f < 1088) { fx.push({ k: 'spark', p: [tp[0], 1.35, tp[2]], s: 0.35, t: (f - 1074) / 12, c: '#ff8fa3' }); fx.push({ k: 'spark', p: [tp[0] + 0.25, 1.45, tp[2] - 0.1], s: 0.25, t: (f - 1076) / 10, c: '#fff3a6' }); }
      for (let k = 0; k < 3; k++) { const tt = ((f - 1021) / 30 + k / 3) % 1; fx.push({ k: 'puff', p: [tp[0] - 0.13, 1.3 + tt * 0.35, tp[2]], s: 0.07, t: tt, c: '#ffffff', rise: 0.25, seed: k }); }
      const walkers = crowd(f, lanes({ start: 12, lanes: [{ z: 11.2, lo: -6, hi: 18, n: 3, dir: 1, v: 1.3 }, { z: 9.6, lo: -6, hi: 18, n: 2, dir: -1, v: 1.25 }] }));
      return { world: {}, actors: [hero, cook, ...walkers], fx, focus: 2.6 }; } },

  // 24 "You sit and write in your diary": drops onto the red bench, opens the diary; push into a macro of the pen scratching the page
  { id: 'diary', a: 1084, b: 1128, dis: 6, T: [-35, 0], L: 'day', box: HALLBOX, seed: 24, kicks: [[1091, 0.4]],
    cam: (f) => diaryCam(f),
    run: (f, cam) => diaryScene(f, cam) },

  // 25 "while millions of people rush past you on their way somewhere else": pull back, time-lapse streams with ghost trails; orbit; rise to the board
  { id: 'crowds', a: 1129, b: 1222, L: 'day', box: HALLBOX, seed: 24, kicks: [[1170, 0.3]],
    cam: (f) => diaryCam(f),
    run: (f, cam) => diaryScene(f, cam) },

  // 26 "Everyone here is leaving": the board flips every row to BOARDING / EMBARQUEMENT; tilt down to the crowd hauling suitcases to the gates
  { id: 'leaving', a: 1223, b: 1269, dis: 6, T: [0, 35], L: 'day', box: HALLBOX, kicks: [[1246, 0.4]],
    cam: [{ f: 1223, pos: [-1.3, 4.6, -6.2], look: [-1.1, 6.6, -12.7], fov: 50, roll: -2 },
      { f: 1234, pos: [-1.4, 4.4, -5.6], look: [-1.1, 6.3, -12.7], fov: 50, roll: 1, e: 'eo' },
      { f: 1255, pos: [-1.0, 1.9, -1.6], look: [0.0, 1.6, -9.4], fov: 52, roll: -2, e: 'ss' },
      { f: 1269, pos: [-0.8, 1.8, -1.2], look: [0.3, 1.5, -9.4], fov: 52, roll: 1, e: 'lin' }],
    run: (f, cam) => { const fx = [];
      const gates = ['PORTE 12', 'PORTE 3', 'PORTE 7', 'PORTE 21', 'PORTE 9', 'PORTE 15'];
      const rowsB = rowsOf((r, i) => ({ st: 'EMBARQ.', stCol: '#7CFC9a', flt: gates[i], col: '#ffffff' }));
      const rowsC = rowsOf((r, i) => ({ st: 'PARTI', stCol: '#ff8a5a', flt: gates[i] }));
      const rows = f < 1246 ? flipRows(f, 1226, ROWS0, rowsB, 2) : flipRows(f, 1246, rowsB, rowsC, 2);
      const hero = onBench('hero1', f, { expr: at(f, [[1223, 'smile'], [1246, 'think'], [1258, 'bored']]), look: Math.sin(f * 0.12) * 0.8, L: 'hold', R: 'hold' });
      fx.push({ ...prop('diary', hero, 'R', cam, { d: [-0.09, 0.02, 0.05] }), r: [-0.9, faceCam([0, 0, BZ], cam), 0], s: 1.6, open: 1 });
      const list = lanes({ start: 6, lanes: [{ z: -8.6, lo: -16, hi: 16, n: 5, dir: 1, v: 1.9 }, { z: -6.9, lo: -16, hi: 16, n: 5, dir: 1, v: 2.2 }, { z: -4.8, lo: -16, hi: 16, n: 4, dir: 1, v: 1.7 }] });
      const walkers = crowd(f, list);
      walkers.forEach((w, i) => { if (i % 2 === 0) fx.push({ k: 'suitcase', p: [w.x - 0.42, 0, w.z + 0.05], r: [0, faceCam([w.x, 0, w.z], cam), 0], s: 0.5, c: ['#d23a33', '#2f6fb8', '#2a9d8f', '#f08a24'][i % 4] }); });
      return { world: { board: { title: 'DÉPARTS · DEPARTURES', clock: '13:25', rows }, palm: 0.15 }, actors: [hero, ...walkers], fx, focus: f < 1245 ? 7 : 6 }; } },

  // 27 "You're the only one who's arrived": the ARRIVALS sign flickers on over his head, its arrow pointing straight down at him
  { id: 'arrived', a: 1270, b: 1319, dis: 6, T: [30, 0], L: 'day', box: HALLBOX, kicks: [[1301, 0.6]],
    cam: [{ f: 1270, pos: [1.15, 1.25, -6.9], look: [0.35, 1.25, -10.3], fov: 48, roll: 3 },
      { f: 1282, pos: [1.25, 1.1, -7.25], look: [0.5, 1.4, -10.3], fov: 46, roll: -2, e: 'eo' },
      { f: 1302, pos: [2.9, 0.7, -4.4], look: [2.2, 3.0, -11.3], fov: 62, roll: -26, e: 'eo' },
      { f: 1319, pos: [2.95, 0.68, -4.25], look: [2.22, 3.02, -11.3], fov: 62, roll: -27, e: 'lin' }],
    run: (f, cam) => { const fx = [];
      const hero = onBench('hero1', f, { expr: at(f, [[1270, 'bored'], [1288, 'think'], [1301, 'shock'], [1307, 'beam']]), look: f > 1296 ? 0.6 : -0.3, R: f > 1303 ? 'up' : 'hang', L: f > 1305 ? 'thumb' : 'hang', squash: f >= 1301 && f < 1306 ? 0.07 : 0 });
      const on = f >= 1301 && !(f >= 1304 && f < 1306) && !(f >= 1309 && f < 1310);
      if (on) fx.push({ k: 'glow', p: [0, 1.15, BZ + 0.15], s: 1.2 + 0.1 * Math.sin(f * 0.6), a: 0.22, c: '#fff2a8' });
      if (f >= 1301 && f < 1316) for (let k = 0; k < 6; k++) fx.push({ k: 'spark', p: [-0.8 + k * 0.32, 1.6 + (k % 2) * 0.35, BZ + 0.2], s: 0.22, t: (f - 1301 - k) / 10 });
      const walkers = crowd(f, lanes({ start: 15, lanes: [{ z: -7.6, lo: -12, hi: 12, n: 3, dir: 1, v: 1.6 }, { z: -5.2, lo: -12, hi: 12, n: 3, dir: 1, v: 1.9 }] }));
      walkers.forEach((w, i) => { fx.push({ k: 'suitcase', p: [w.x - 0.42, 0, w.z + 0.05], r: [0, faceCam([w.x, 0, w.z], cam), 0], s: 0.5, c: ['#d23a33', '#2f6fb8', '#2a9d8f'][i % 3] }); });
      return { world: { arrOn: on, palm: 0.2 }, actors: [hero, ...walkers], fx, focus: f < 1295 ? 3 : 5 }; } },

  // 28 "Years go by": time-lapse orbit: suns race, the little palm shoots up, the board clock spins through the years, he ages (puff)
  { id: 'years', a: 1320, b: 1348, dis: 5, T: [-30, 0], box: HALLBOX, kicks: [[1334, 0.4]],
    L: (f) => cycL((f - 1320) / 4 + 0.3),
    cam: (f) => { const u = (f - 1320) / 28, th = (64 + 18 * eo((f - 1320) / 10) + 40 * ss(u)) * PI / 180, r = lerp(4.2, 3.6, ss(u));
      return { pos: [r * Math.cos(th) - 0.4, lerp(2.0, 1.75, ss(u)), BZ + 0.1 + r * Math.sin(th)], look: [-0.55, 1.15, BZ + 0.1], fov: 50, roll: lerp(-3, 2, u) }; },
    run: (f, cam) => { const fx = [], p = (f - 1320) / 4 + 0.3;
      const old = f >= 1334;
      const hero = onBench(old ? 'hero2' : 'hero1', f, { expr: old ? 'smile' : 'bored', L: 'hold', R: 'hold', look: 0.4 });
      fx.push({ ...prop('diary', hero, 'R', cam, { d: [-0.09, 0.02, 0.05] }), r: [-0.9, faceCam([0, 0, BZ], cam), 0], s: 1.6, open: 1 });
      if (f >= 1331 && f < 1342) for (const dx of [-0.6, 0.6]) fx.push({ k: 'puff', p: [dx, 0.95, BZ - 0.05], s: 0.3, t: (f - 1331) / 11, c: '#ffffff', rise: 0.3 });
      const yr = 1989 + Math.floor(clamp((f - 1320) / 28) * 6.99);
      const walkers = tlaneWalkers(f, 9, [-7.4, -5.6, -3.8], 8, 3, -12, 12, 3);
      return { world: { palm: clamp((f - 1320) / 28) * 0.8 + 0.2, board: { title: 'DÉPARTS · DEPARTURES', clock: String(yr), rows: ROWS0 }, lamps: 1 + 0.6 * nightK(p) }, actors: [hero, ...walkers], fx, focus: 3.6 }; } },

  // 29 "Journalists come to interview you": reporters storm in, the mic, the TV camera, the photographer's flashes
  { id: 'press', a: 1349, b: 1398, dis: 6, T: [40, 0], L: 'day', box: HALLBOX, kicks: [[1367, 0.5], [1380, 0.3]],
    cam: fitK([{ f: 1349, az: 112, el: 20, fov: 52, k: 1.3, roll: -3 }, { f: 1361, az: 98, el: 9, fov: 48, k: 1.1, roll: 2, e: 'eo' }, { f: 1378, az: 84, el: 7, fov: 46, k: 1.0, roll: -2, e: 'eo' }, { f: 1398, az: 76, el: 6, fov: 45, k: 0.97, roll: 1, e: 'lin' }],
      (f) => [HSIT, box(pressX(f, 0.85, 1349), -9.35), box(pressX(f, -0.95, 1353), -9.15)]),
    run: (f, cam) => { const fx = [];
      const hero = onBench('hero2', f, { expr: at(f, [[1349, 'shock'], [1360, 'nervous'], [1378, 'smile'], [1388, 'beam']]), talk: talk(f, 1382, 1396, 1), R: f > 1388 ? 'wave' : 'hang', L: f < 1360 ? 'up' : 'hang' });
      const rx = pressX(f, 0.85, 1349), px = pressX(f, -0.95, 1353);
      const rep = A('reporter', rx, 0, -9.35, { expr: at(f, [[1349, 'grin'], [1367, 'smugsmile'], [1378, 'grin']]), walk: Math.abs(rx - 0.85) > 0.02 ? f * 0.12 : undefined, talk: talk(f, 1370, 1386, 2), L: arm(f, [[1349, 'hang'], [1366, 'point']], 4), R: 'hold', look: -0.6 }, { f, seed: 13 });
      const pho = A('photog', px, 0, -9.15, { expr: at(f, [[1349, 'grin'], [1370, 'wink'], [1376, 'grin']]), walk: Math.abs(px + 0.95) > 0.02 ? f * 0.12 : undefined, L: 'holdUp', R: 'holdUp', look: 0.5 }, { f, seed: 14 });
      const mic = handW(rep, 'L', cam); fx.push({ k: 'mic', p: [lerp(mic[0], 0.45, ramp(f, 1366, 1374)), lerp(mic[1], 1.25, ramp(f, 1366, 1374)), lerp(mic[2], BZ + 0.55, ramp(f, 1366, 1374))], r: [0.5, 0, -0.7], s: 1.4 });
      fx.push({ ...prop('pcam', pho, 'R', cam, { d: [0, 0.05, 0] }), s: 1.5 });
      let flash = 0;
      for (const ff of [1358, 1364, 1380, 1386, 1392]) if (f >= ff && f < ff + 5) { const h = handW(pho, 'R', cam); fx.push({ k: 'flash', p: [h[0], h[1] + 0.1, h[2] + 0.05], s: 1.6, t: (f - ff) / 5 }); flash = Math.max(flash, 1 - (f - ff) / 5); }
      fx.push({ k: 'tvcam', p: [1.85, 0, -7.6], r: [0, -2.6, 0], s: 1 });
      const ex = [A('x10', 2.1, 0, -8.45, { expr: 'grin', R: 'holdUp', look: -0.7 }, { f, seed: 63 }), A('x5', -1.9, 0, -8.6, { expr: 'smile', L: 'holdUp', look: 0.6 }, { f, seed: 64 })];
      ex.forEach((a, i) => fx.push({ ...prop('pcam', a, i ? 'L' : 'R', cam), s: 1.4 }));
      return { world: { palm: 0.6, board: { title: 'DÉPARTS · DEPARTURES', clock: '15:10', rows: ROWS0 } }, actors: [hero, rep, pho, ...ex], fx, flash: flash * 0.12, focus: 3.4 }; } },

  // 30 "Hollywood buys your story": a producer drops a $ money bag at his feet and swaps a contract for the diary
  { id: 'hollywood', a: 1399, b: 1443, dis: 6, T: [-35, 0], L: 'day', box: HALLBOX, kicks: [[1415, 0.8], [1427, 0.4]],
    cam: fitK([{ f: 1399, az: 58, el: 18, fov: 50, k: 1.3, roll: 3 }, { f: 1409, az: 72, el: 8, fov: 46, k: 1.08, roll: -2, e: 'eo' }, { f: 1428, az: 86, el: 6, fov: 44, k: 1.0, roll: 2, e: 'ss' }, { f: 1443, az: 92, el: 6, fov: 44, k: 0.98, roll: -1, e: 'lin' }],
      (f) => [HSIT, box(prodX(f), -9.3)]),
    run: (f, cam) => { const fx = [];
      const hero = onBench('hero2', f, { expr: at(f, [[1399, 'think'], [1415, 'shock'], [1422, 'beam'], [1432, 'grin']]), R: arm(f, [[1399, 'hold'], [1426, 'up'], [1434, 'thumb']], 4), L: f < 1426 ? 'hold' : 'hang', look: 0.6 });
      const pxx = prodX(f);
      const pro = A('producer', pxx, 0, -9.3, { expr: at(f, [[1399, 'grin'], [1414, 'smugsmile'], [1426, 'grin'], [1436, 'laugh']]), walk: f < 1410 ? f * 0.12 : undefined, talk: talk(f, 1405, 1424, 6),
        R: arm(f, [[1399, 'holdUp'], [1413, 'hang'], [1418, 'hold'], [1426, 'holdUp']], 4), L: arm(f, [[1399, 'hold'], [1418, 'point'], [1428, 'hip']], 4), look: -0.7 }, { f, seed: 15 });
      // money bag: carried -> dropped (bounce) at his feet on "buys"
      if (f < 1413) fx.push({ ...prop('bag', pro, 'R', cam, { d: [0, -0.42, 0] }), s: 1.5 });
      else { const t = clamp((f - 1413) / 4), y = lerp(0.35, 0, t * t) + (f > 1417 ? 0.06 * Math.abs(Math.sin((f - 1417) * 0.9)) * Math.max(0, 1 - (f - 1417) / 8) : 0); fx.push({ k: 'bag', p: [0.42, y, BZ + 0.75], r: [0, -0.4, 0.1 * Math.sin(f * 0.5)], s: 1.6 }); }
      if (f >= 1415 && f < 1428) { fx.push({ k: 'puff', p: [0.42, 0.1, BZ + 0.75], s: 0.5, t: (f - 1415) / 13, c: '#e8dcc2', rise: 0.2 });
        for (let k = 0; k < 5; k++) fx.push({ k: 'spark', p: [0.42 + Math.cos(k * 1.25) * 0.35, 0.4 + (k % 2) * 0.2, BZ + 0.75 + Math.sin(k * 1.25) * 0.35], s: 0.25, t: (f - 1415 - k) / 10, c: '#7CFC9a' }); }
      // contract in, diary out on "story"
      if (f < 1426) { fx.push({ ...prop('paper', pro, 'L', cam), tex: 'contract', s: 1.1 }); fx.push({ ...prop('diary', hero, 'R', cam, { d: [-0.09, 0.02, 0.05] }), r: [-0.9, faceCam([0, 0, BZ], cam), 0], s: 1.6, open: 0.3 }); }
      else { const t = ss((f - 1426) / 7), a0 = handW(hero, 'R', cam), b0 = handW(pro, 'R', cam);
        fx.push({ k: 'diary', p: [lerp(a0[0], b0[0], t), lerp(a0[1], b0[1], t) + Math.sin(t * PI) * 0.35, lerp(a0[2], b0[2], t)], r: [-0.4 + t * 6.3, faceCam(b0, cam), 0], s: 1.6, open: 0 });
        fx.push({ ...prop('paper', hero, 'R', cam), tex: 'contract', s: 1.0 }); }
      const walkers = crowd(f, lanes({ start: 3, lanes: [{ z: -6.4, lo: -12, hi: 12, n: 3, dir: -1, v: 1.4 }] }));
      return { world: { palm: 0.65, board: { title: 'DÉPARTS · DEPARTURES', clock: '11:30', rows: ROWS0 } }, actors: [hero, pro, ...walkers], fx, focus: 2.9 }; } },

  // 31 "and makes a movie about it": THE BENCH, take 1: the clapperboard snaps, pull back across the studio; an actor plays him on a fake bench
  { id: 'movie', a: 1444, b: 1477, dis: 5, T: [45, 0], L: 'studio', kicks: [[1453, 0.9]],
    cam: [{ f: 1444, pos: [2999.75, 1.4, -1.35], look: [2999.5, 1.28, -3.1], fov: 46, roll: -3 },
      { f: 1452, pos: [2999.78, 1.42, -1.25], look: [2999.5, 1.28, -3.1], fov: 46, roll: -1, e: 'lin' },
      { f: 1464, pos: [3002.2, 2.6, 1.2], look: [3000.3, 1.3, -4.4], fov: 50, roll: 3, e: 'eo' },
      { f: 1477, pos: [3002.5, 2.75, 1.6], look: [3000.3, 1.25, -4.4], fov: 52, roll: 1, e: 'lin' }],
    run: (f, cam) => { const fx = [], X = 3000;
      const actor = A('actor', X + 0.1, 0.47, -4.52, { expr: at(f, [[1444, 'smile'], [1455, 'beam'], [1466, 'smugsmile']]), L: f > 1458 ? 'wave' : 'hang', R: 'hold' }, { f, seed: 16, sit: true });
      const dir = A('director', X + 1.45, 0, -2.85, { expr: at(f, [[1444, 'stern'], [1453, 'grin'], [1466, 'laugh']]), talk: talk(f, 1455, 1470, 7), R: 'mouth', L: arm(f, [[1444, 'hip'], [1458, 'point']], 4), look: -0.6 }, { f, seed: 17 });
      const clapper = A('x14', X - 0.45, 0, -3.15, { expr: at(f, [[1444, 'grin'], [1453, 'laugh']]), L: 'holdUp', R: 'holdUp', look: 0.5 }, { f, seed: 65 });
      const op = f < 1450 ? 1 : f < 1453 ? 1 - ei((f - 1450) / 3) : 0;
      const cp = f < 1456 ? [X - 0.42, 1.08, -2.95] : L3([X - 0.42, 1.08, -2.95], [X - 0.75, 0.95, -2.9], ss((f - 1456) / 6));
      fx.push({ k: 'clap', p: cp, r: [0, faceCam(cp, cam), 0], s: 1.25, open: op });
      if (f >= 1453 && f < 1462) fx.push({ k: 'puff', p: [cp[0] + 0.15, cp[1] + 0.25, cp[2]], s: 0.25, t: (f - 1453) / 9, c: '#ffffff', rise: 0.2 });
      fx.push({ ...prop('megaphone', dir, 'R', cam, { d: [0, 0, 0.05] }), r: [0, faceCam([dir.x, 0, dir.z], cam) + 0.9, 0.2], s: 1.3 });
      return { world: {}, actors: [actor, dir, clapper], fx, focus: f < 1456 ? 1.1 : 4.5, cinf: f < 1456 ? 3 : 5 }; } },

  // 32 "You become the most famous resident": fans line up for autographs, selfie flashes, a sack of fan mail; the RESIDENT mat pops in
  { id: 'famous', a: 1478, b: 1533, dis: 6, T: [-45, 0], L: 'day', box: HALLBOX, kicks: [[1503, 0.4], [1515, 0.7]],
    cam: fitK([{ f: 1478, az: 118, el: 16, fov: 52, k: 1.25, roll: -3 }, { f: 1489, az: 104, el: 8, fov: 48, k: 1.08, roll: 2, e: 'eo' }, { f: 1512, az: 92, el: 9, fov: 48, k: 1.04, roll: -2, e: 'ss' },
      { f: 1520, az: 86, el: 20, fov: 50, k: 1.08, roll: 2, e: 'eo' }, { f: 1533, az: 82, el: 21, fov: 50, k: 1.06, roll: 0, e: 'lin' }],
      () => [HSIT, box(-0.95, -9.3), box(0.85, -9.0)]),
    run: (f, cam) => { const fx = [];
      const hero = onBench('hero2', f, { expr: at(f, [[1478, 'smile'], [1495, 'smugsmile'], [1503, 'beam'], [1516, 'laugh'], [1524, 'grin']]), R: arm(f, [[1478, 'hold'], [1512, 'wave'], [1522, 'hold']], 4), L: 'hold', look: Math.sin(f * 0.1) * 0.6 });
      const sig = handW(hero, 'R', cam); fx.push({ k: 'pen', p: [sig[0] + 0.04 * Math.sin(f * 1.3), sig[1] + 0.02, sig[2]], r: [0.3, 0, 0.5 + 0.2 * Math.sin(f * 1.7)], s: 1.4 });
      // (no kid here: from the side-on angles he covered the hero)
      const granny = A('granny', -0.95, 0, -9.3, { expr: at(f, [[1478, 'smile'], [1494, 'wink'], [1500, 'beam']]), R: 'holdUp', L: 'hang', look: 0.6 }, { f, seed: 4 });
      const tour = A('tourist', 0.85, 0, -9.0, { expr: 'beam', R: 'holdUp', L: 'wave', look: -0.2 }, { f, seed: 3 });
      fx.push({ ...prop('pcam', tour, 'R', cam), s: 1.4 }, { ...prop('pcam', granny, 'R', cam), s: 1.3 });
      let flash = 0;
      for (const [ff, a] of [[1484, tour], [1497, granny], [1506, tour], [1522, granny], [1528, tour]]) if (f >= ff && f < ff + 5) { const h = handW(a, 'R', cam); fx.push({ k: 'flash', p: [h[0], h[1] + 0.1, h[2]], s: 1.4, t: (f - ff) / 5 }); flash = Math.max(flash, 1 - (f - ff) / 5); }
      fx.push({ k: 'sack', p: [-1.75, 0, BZ + 0.45], r: [0, 0.4, 0], s: 1.25 });
      for (let k = 0; k < 4; k++) { const t = ((f - 1478) / 22 + k / 4) % 1; fx.push({ k: 'paper', tex: 'letter', p: [-1.75 + Math.sin(k * 2 + t * 4) * 0.4, 1.05 + t * 1.3, BZ + 0.45 + Math.cos(k * 3) * 0.3], r: [t * 4, t * 6 + k, t * 3], s: 0.7, sc: [1.2, 0.7] }); }
      if (f >= 1515 && f < 1530) for (let k = 0; k < 6; k++) fx.push({ k: 'spark', p: [-0.7 + k * 0.28, 0.12, BZ + 0.85], s: 0.28, t: (f - 1515 - k * 0.7) / 11, c: '#ffd23f' });
      const queue = []; for (let k = 0; k < 4; k++) queue.push(A('x' + ((k * 5 + 1) % 22), 2.0 + k * 0.85, 0, -8.6 + k * 0.45, { expr: ['grin', 'smile', 'beam', 'think'][k], R: k % 2 ? 'holdUp' : 'wave', look: -0.7 }, { f, seed: 70 + k }));
      return { world: { mat: f >= 1515, palm: 0.75, board: { title: 'DÉPARTS · DEPARTURES', clock: '16:45', rows: ROWS0 } }, actors: [hero, granny, tour, ...queue], fx, flash: flash * 0.1, focus: 3.3 }; } },

  // 33 "of a place where nobody lives": the POPULATION: 1 sign springs up; fast crane up and back until he is a speck in the vast hall
  { id: 'nobody', a: 1534, b: 1576, dis: 5, T: [0, -30], L: 'day', box: HALLBOX, kicks: [[1536, 0.6]],
    cam: (f) => { const a = nbA(f), b = camK([{ f: 1546, pos: nbA(1546).pos, look: nbA(1546).look, fov: nbA(1546).fov, roll: 0 }, { f: 1564, pos: [3.5, 8.6, 6.5], look: [0.6, 0.5, -10.0], fov: 52, roll: 6, e: 'ss' },
      { f: 1576, pos: [3.7, 9.0, 7.6], look: [0.6, 0.4, -10.0], fov: 52, roll: 8, e: 'lin' }], f), w = f < 1546 ? 0 : 1;
      return w ? b : a; },
    run: (f, cam) => { const fx = [];
      const hero = onBench('hero2', f, { expr: at(f, [[1534, 'smile'], [1549, 'think'], [1561, 'bored']]), L: 'hang', R: f < 1548 ? 'point' : 'hang', look: f < 1548 ? 0.8 : -0.3 });
      const sp = pop(f, 1535, 7);
      if (f >= 1535 && f < 1546) for (let k = 0; k < 6; k++) fx.push({ k: 'spark', p: [1.9 + Math.cos(k) * 0.6, 1.0 + (k % 3) * 0.4, BZ + 0.55 + Math.sin(k) * 0.3], s: 0.3, t: (f - 1535 - k * 0.5) / 10 });
      if (f >= 1536 && f < 1546) fx.push({ k: 'puff', p: [1.9, 0.1, BZ + 0.6], s: 0.5, t: (f - 1536) / 10, c: '#e8e2d6', rise: 0.2 });
      const walkers = f < 1546 ? crowd(f, lanes({ start: 10, lanes: [{ z: -5.0, lo: -14, hi: 14, n: 3, dir: 1, v: 1.6 }] })) : [];
      return { world: { pop: sp > 0.05, popS: sp, mat: true, palm: 0.8, board: { title: 'DÉPARTS · DEPARTURES', clock: '16:45', rows: ROWS0 } }, actors: [hero, ...walkers], fx, focus: f < 1550 ? 3 : 14 }; } },
];

// ---------- helpers for the shots above ----------
function pickHero(f) { if (f < 836) return walkPath(f, 823, [-5.0, -9.3], [-1.4, -9.45], 1.5); return walkPath(f, 836, [-1.4, -9.45], [-0.15, -9.85], 1.3); }
const pickA = fitK([{ f: 823, az: 70, el: 10, fov: 48, k: 1.25, roll: -3 }, { f: 834, az: 84, el: 8, fov: 46, k: 1.12, roll: 2, e: 'eo' }, { f: 849, az: 92, el: 8, fov: 46, k: 1.18, roll: -2, e: 'ss' }, { f: 870, az: 96, el: 8, fov: 46, k: 1.2, roll: 1, e: 'lin' }],
  (f) => { const [x, z] = pickHero(f); return { a: [box(x, z), [0, 0.3, 1.0, BZ, 1.3]], b: [HSIT, [0, 0.3, 1.0, BZ, 1.3]], w: ss((f - 845) / 8) }; });
const pickB = (f) => { const u = clamp((f - 869) / 19); return { pos: [lerp(0.2, 0.1, u), lerp(2.2, 2.35, u), lerp(-3.6, -3.25, u)], look: [lerp(-1.25, -1.35, u), lerp(4.0, 4.15, u), -12.0], fov: 56, roll: lerp(2, -1, u) }; };
const phCam = fitK([{ f: 968, az: -40, el: 12, fov: 48, k: 1.2, roll: 2 }, { f: 981, az: -48, el: 8, fov: 46, k: 1.06, roll: -2, e: 'eo' }, { f: 1000, az: -54, el: 12, fov: 46, k: 1.04, roll: 2, e: 'ss' }, { f: 1020, az: -58, el: 13, fov: 46, k: 1.02, roll: -1, e: 'lin' }],
  () => [box(-10.85, 13.85), box(-11.25, 15.75)]);
const nbA = fitK([{ f: 1534, az: 74, el: 9, fov: 50, k: 1.2, roll: 2 }, { f: 1544, az: 84, el: 8, fov: 50, k: 1.08, roll: -2, e: 'eo' }, { f: 1546, az: 85, el: 8, fov: 50, k: 1.07, roll: 0, e: 'lin' }],
  () => [HSIT, [1.9, 0.0, 1.95, BZ + 0.55, 0.55]]);
const pressX = (f, x1, f0) => { const t = eo((f - f0) / 14); return lerp(x1 > 0 ? 4.2 : -4.2, x1, t); };
const prodX = (f) => lerp(4.5, 0.85, eo((f - 1399) / 13));

/** diary (24) + crowds (25): one continuous camera; sit, open the diary, macro on the pen; pull back as the crowds stream past; orbit; rise to the board */
const diaryCam = (f) => {
  if (f < 1084) f = 1084;
  const K1 = [{ f: 1084, pos: [1.55, 1.25, -6.0], look: [0.2, 1.0, -10.2], fov: 48, roll: 3 },
    { f: 1094, pos: [1.1, 1.15, -7.3], look: [0.1, 0.9, -10.25], fov: 46, roll: -2, e: 'eo' },
    { f: 1104, pos: [0.75, 1.25, -8.55], look: [0.08, 1.06, -10.25], fov: 46, roll: 2, e: 'ss' },
    { f: 1118, pos: [0.5, 1.2, -8.75], look: [0.06, 1.05, -10.25], fov: 46, roll: -1, e: 'eo' },
    { f: 1129, pos: [0.44, 1.19, -8.8], look: [0.06, 1.05, -10.25], fov: 46, roll: 1, e: 'lin' },
    { f: 1150, pos: [-1.6, 1.7, -3.2], look: [0.0, 1.15, -10.2], fov: 50, roll: -3, e: 'eo' },
    { f: 1168, pos: [-1.9, 1.75, -2.9], look: [0.0, 1.15, -10.2], fov: 50, roll: -1, e: 'lin' },
    { f: 1182, pos: [2.6, 1.55, -3.6], look: [0.1, 1.2, -10.2], fov: 48, roll: 3, e: 'eo', path: [[0.6, 1.4, -2.5]] },
    { f: 1196, pos: [2.85, 1.6, -3.85], look: [0.1, 1.25, -10.2], fov: 48, roll: 1, e: 'lin' },
    { f: 1210, pos: [1.2, 2.5, -2.2], look: [-0.3, 3.9, -11.8], fov: 56, roll: -2, e: 'eo' },
    { f: 1222, pos: [1.1, 2.6, -2.0], look: [-0.35, 4.05, -11.8], fov: 56, roll: -3, e: 'lin' }];
  return camK(K1, f);
};
function diaryScene(f, cam) { const fx = [];
  const sat = f >= 1090;
  const [hx, hz, hph] = walkPath(f, 1084, [1.4, -9.1], [0.2, -9.7], 1.6);
  const hero = sat ? onBench('hero1', f, { expr: at(f, [[1090, 'smile'], [1100, 'think'], [1112, 'smugsmile'], [1130, 'think'], [1160, 'smile'], [1190, 'think']]), L: 'hold', R: 'hold', look: f > 1140 ? Math.sin(f * 0.11) * 0.5 : -0.2,
    squash: f < 1095 ? 0.07 * Math.sin((f - 1090) / 5 * PI) : 0 }) : A('hero1', hx, 0, hz, { expr: 'smile', walk: hph ?? undefined, R: 'hold', L: 'hang' }, { f, seed: 1 });
  const op = sat ? ss((f - 1096) / 8) : 0;
  const dp = sat ? [0.0, 0.76, BZ + 0.24] : handW(hero, 'R', cam);
  fx.push({ k: 'diary', p: dp, r: [sat ? -0.75 : 0, sat ? faceCam([0, 0, BZ + 0.24], cam) * 0.4 : faceCam(dp, cam), 0], s: 1.7, open: op });
  if (f >= 1100) { const t = (f - 1100) * 0.55; fx.push({ k: 'pen', p: [0.07 + 0.06 * Math.sin(t), 0.82 + 0.012 * Math.abs(Math.sin(t * 2.3)), BZ + 0.22 + 0.03 * Math.cos(t * 0.7)], r: [0.5, 0, -0.5 + 0.15 * Math.sin(t * 2.3)], s: 1.6 }); }
  if (f >= 1090 && f < 1098) for (const dx of [-0.55, 0.55]) fx.push({ k: 'puff', p: [dx, 0.42, BZ + 0.05], s: 0.2, t: (f - 1090) / 8, c: '#ffffff', rise: 0.2 });
  const actors = [hero];
  // the crowd: normal passers-by, then time-lapse streams with ghost trails on "rush"
  const sp = f < 1150 ? 1 : f < 1162 ? lerp(1, 5.5, ss((f - 1150) / 12)) : 5.5;
  const list = lanes({ start: 2, lanes: [{ z: -8.7, lo: -14, hi: 14, n: 4, dir: 1, v: 1.4, trail: f >= 1160 ? 2 : 0 }, { z: -7.2, lo: -14, hi: 14, n: 4, dir: -1, v: 1.3, trail: f >= 1160 ? 2 : 0 },
    { z: -5.4, lo: -14, hi: 14, n: 5, dir: 1, v: 1.5, trail: f >= 1160 ? 2 : 0 }, { z: -3.9, lo: -14, hi: 14, n: 4, dir: -1, v: 1.45, trail: f >= 1160 ? 2 : 0 }] });
  const walkers = crowd(f, list, { speed: sp }).filter((a) => !(f < 1130 && Math.abs(a.x) < 1.2 && a.z < -8));
  actors.push(...walkers);
  const rows = flipRows(f, 1196, ROWS0, rowsOf((r, i) => ({ dest: ['TOKYO', 'SYDNEY', 'RIO', 'MONTRÉAL', 'DAKAR', 'OSLO'][i], st: 'EMBARQ.', stCol: '#7CFC9a' })), 2.5);
  return { world: { board: { title: 'DÉPARTS · DEPARTURES', clock: '10:05', rows }, palm: 0.1 }, actors, fx, focus: f < 1129 ? (f < 1100 ? 3 : 0.9) : (f < 1150 ? 2 : 6), cinf: f >= 1104 && f < 1140 ? 3 : 5 }; }
