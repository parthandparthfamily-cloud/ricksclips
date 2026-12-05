// Shots 34-50: a decade passes, the news, the papers, the open door, the old name, he won't sign, leaving on a stretcher, hospital, shelter,
// coming back old, November 2022 in the rain, the end, strangers rushing past, the sunset take-off, SOMEWHERE ELSE.
import { camK, LY, PI, clamp, lerp, L3, ramp, sm, ss, eo, ei, back, pulse, hash, nz, q2, LT, mixL, withL, at, arm, talk, A, walkPath, handW, headW, faceCam,
  crowd, lanes, HALLBOX, toward, pop, prop, flipRows, ROWS0, fit, pa, K, nudge, fitK, lb } from './story_lib.js';

const BZ = LY.BENCH.z, SEAT = LY.BENCH.seat, RW = LY.RUNWAY_Z;
const flat = (yaw = 0) => [-PI / 2, yaw, 0];
const DAYCYC = [LT.day, LT.sunset, LT.night, LT.dawn];
const cycL = (p) => { const i = ((Math.floor(p) % 4) + 4) % 4, t = p - Math.floor(p); const o = mixL(DAYCYC[i], DAYCYC[(i + 1) % 4], ss(t)); o.az = -165 + ((p % 4) / 4) * 210; return o; };
const nightK = (p) => { const x = ((p % 4) + 4) % 4; return x < 1 ? 0 : x < 2 ? ss(x - 1) : x < 3 ? 1 : 1 - ss(x - 3); };
const onBench = (key, f, opts = {}, extra = {}) => A(key, 0, SEAT, BZ + 0.08, { L: 'hang', R: 'hang', ...opts }, { f, seed: 1, sit: true, ...extra });
const HSIT = [0, SEAT - 0.3, SEAT + 1.05, BZ + 0.08, 0.38];
const box = (x, z, y1 = 1.72, r = 0.36, y0 = 0) => [x, y0, y1, z, r];
const rowsOf = (fn) => ROWS0.map((r, i) => ({ ...r, ...fn(r, i) }));
const HO = LY.HOSPITAL[0], SHX = LY.SHELTER[0];
const HOSPBOX = [HO - 3.6, HO + 3.6, 0.3, 3.8, -3.6, 3.6], SHBOX = [SHX - 5.6, SHX + 5.6, 0.3, 3.8, -3.6, 3.6];
const AMB = { x: 45.4, z: 1.6 };
/** walkers whose lanes run along z (lane 'z' = fixed x): crowd() output with x and z swapped */
const crossZ = (list) => list.map((a) => ({ ...a, x: a.z, z: a.x }));
const glowPapers = (p, f, cam, s = 1.1) => [{ k: 'paper', tex: 'papers', a: 1, p, r: [0, faceCam(p, cam), 0.05 * Math.sin(f * 0.2)], s },
  { k: 'glow', p: [p[0], p[1], p[2]], s: 0.42 + 0.04 * Math.sin(f * 0.5), a: 0.4, c: '#ffd86b' }];

export const SCC = [
  // 34 "Then after more than a decade": he tears the pillar calendar page after page; suns race; the years roll to 1999
  { id: 'decade', a: 1577, b: 1633, dis: 6, T: [35, 0], box: HALLBOX, kicks: [[1613, 0.6]],
    L: (f) => cycL((f - 1577) / 6 + 0.15),
    cam: fitK([{ f: 1577, az: 58, el: 14, fov: 50, k: 1.3, roll: -3 }, { f: 1589, az: 72, el: 6, fov: 46, k: 1.08, roll: 2, e: 'eo' }, { f: 1612, az: 86, el: 5, fov: 44, k: 1.0, roll: -2, e: 'ss' },
      { f: 1620, az: 100, el: 12, fov: 50, k: 1.35, roll: 3, e: 'eo' }, { f: 1633, az: 104, el: 13, fov: 50, k: 1.4, roll: 1, e: 'lin' }],
      () => [box(12.75, -4.95), [12.0, 1.3, 2.25, -5.25, 0.36]]),
    run: (f, cam) => { const fx = [], p = (f - 1577) / 6 + 0.15;
      const tears = [1584, 1592, 1599, 1605, 1610, 1613]; const n = tears.filter((t) => f >= t).length, years = ['1993', '1994', '1995', '1996', '1997', '1998', '1999'];
      const tearPh = tears.reduce((m, t) => (f >= t && f < t + 5 ? (f - t) / 5 : m), 0);
      const hero = A('hero2', 12.75, 0, -4.95, { expr: at(f, [[1577, 'bored'], [1592, 'sleepy'], [1605, 'bored'], [1613, 'shock'], [1620, 'think']]), look: -0.7,
        L: tearPh > 0 ? { a: 'up', b: 'hang', t: q2(tearPh) } : 'up', R: 'hang', headTilt: f > 1613 ? 6 : 0 }, { f, seed: 1 });
      tears.forEach((t, k) => { const u = (f - t) / 22; if (u < 0 || u > 1) return; fx.push({ k: 'paper', tex: 'cal', a: 'ANNÉE · YEAR', b: years[k], p: [12.0 + u * 1.6 + k * 0.05, 1.8 + Math.sin(u * PI) * 0.8 - u * u * 1.7, -5.15 + u * 1.4], r: [u * 5 + k, u * 4, u * 3], s: 1.6, sc: [1.4, 1.2] }); });
      if (f >= 1613 && f < 1626) for (let k = 0; k < 6; k++) fx.push({ k: 'spark', p: [12.0 + Math.cos(k) * 0.5, 1.75 + Math.sin(k * 2) * 0.4, -5.1], s: 0.3, t: (f - 1613 - k * 0.5) / 11, c: '#ffd23f' });
      const walkers = crowd(f, lanes({ start: 5, lanes: [{ z: -7.3, lo: 2, hi: 22, n: 4, dir: 1, v: 6, trail: 2 }, { z: -8.4, lo: 2, hi: 22, n: 4, dir: -1, v: 6, trail: 2 }] }));
      return { world: { cal: ['ANNÉE · YEAR', years[Math.min(6, n)], n >= 6 ? '★' : ''], calTear: tearPh > 0 ? Math.sin(tearPh * PI) : 0, lamps: 1 + 0.6 * nightK(p) }, actors: [hero, ...walkers], fx, focus: 2.6 }; } },

  // 35 "the news finally comes": the rookie sprints across the hall waving an OFFICIEL envelope; he springs off the bench
  { id: 'news', a: 1634, b: 1671, dis: 6, T: [-40, 0], L: 'day', box: HALLBOX, kicks: [[1656, 0.7]],
    cam: fitK([{ f: 1634, az: 118, el: 10, fov: 50, k: 1.25, roll: 3 }, { f: 1645, az: 104, el: 7, fov: 48, k: 1.1, roll: -2, e: 'eo' }, { f: 1660, az: 92, el: 8, fov: 46, k: 1.04, roll: 2, e: 'ss' }, { f: 1671, az: 88, el: 8, fov: 46, k: 1.02, roll: 0, e: 'lin' }],
      (f) => { const hb = lb(HSIT, box(0, -9.75), ss((f - 1650) / 6)), rb = box(rookX(f), -9.05);
        return f < 1656 ? { a: [rb], b: [hb], w: ss((f - 1641) / 10) } : { a: [hb], b: [hb, rb], w: ss((f - 1656) / 8) }; }),
    run: (f, cam) => { const fx = [];
      const up = f >= 1652;
      const hero = up ? A('hero2', 0, 0, -9.75, { expr: at(f, [[1652, 'shock'], [1660, 'beam']]), L: 'up', R: f > 1660 ? 'holdUp' : 'up', squash: f < 1658 ? 0.08 * Math.sin((f - 1652) / 6 * PI) : 0 }, { f, seed: 1 })
        : onBench('hero2', f, { expr: at(f, [[1634, 'sleepy'], [1643, 'think'], [1648, 'shock']]), look: 0.6 });
      const rx = rookX(f), running = rx > 1.12;
      const rookie = A('rookie', rx, 0, -9.05, { expr: at(f, [[1634, 'beam'], [1650, 'grin'], [1656, 'laugh']]), walk: running ? f * 0.2 : undefined, R: arm(f, [[1634, 'up'], [1640, 'wave'], [1646, 'up'], [1656, 'holdUp']], 3), L: 'hang', look: -0.8, talk: talk(f, 1640, 1662, 2) }, { f, seed: 6, flip: true });
      const ep = f < 1660 ? handW(rookie, 'R', cam) : L3(handW(rookie, 'R', cam), handW(hero, 'R', cam), ss((f - 1660) / 6));
      fx.push({ k: 'env', p: [ep[0], ep[1] + 0.05, ep[2]], r: [0, faceCam(ep, cam), 0.25 * Math.sin(f * 0.6)], s: 1.6 });
      if (f >= 1643) for (let k = 0; k < 3; k++) fx.push({ k: 'spark', p: [ep[0] + Math.cos(f * 0.4 + k * 2) * 0.3, ep[1] + 0.2 + Math.sin(f * 0.3 + k) * 0.15, ep[2]], s: 0.2, t: ((f - 1643) / 8 + k / 3) % 1, c: '#ffd23f' });
      if (f >= 1655 && f < 1667) fx.push({ k: 'puff', p: [rx + 0.35, 0.08, -9.05], s: 0.25, t: (f - 1655) / 12, c: '#f2eee6', rise: 0.15 });
      const walkers = crowd(f, lanes({ start: 12, lanes: [{ z: -11.75, lo: -12, hi: 12, n: 4, dir: -1, v: 1.3 }] }));
      return { world: { mat: true, pop: true, palm: 0.85 }, actors: [hero, rookie, ...walkers], fx, focus: 3.2 }; } },

  // 36 "France will give you papers": back at the booth where it began: the chief holds up golden papers, the barrier swings UP, confetti
  { id: 'papers', a: 1672, b: 1720, dis: 6, T: [45, 0], L: 'day', box: HALLBOX, kicks: [[1696, 0.8]],
    cam: fitK([{ f: 1672, az: 238, el: 18, fov: 52, k: 1.35, roll: -3 }, { f: 1684, az: 220, el: 9, fov: 46, k: 1.08, roll: 2, e: 'eo' }, { f: 1699, az: 208, el: 12, fov: 44, k: 1.0, roll: -2, e: 'eo' }, { f: 1720, az: 200, el: 12, fov: 44, k: 0.98, roll: 1, e: 'lin' }],
      () => [[27.85, 0.9, 2.07, 2.95, 0.32], box(25.95, 0.7)]),
    run: (f, cam) => { const fx = [];
      const chief = A('chief', 27.85, 0.35, 2.95, { expr: at(f, [[1672, 'stern'], [1684, 'smugsmile'], [1696, 'beam'], [1708, 'wink']]), talk: talk(f, 1676, 1694, 2),
        R: arm(f, [[1672, 'hold'], [1690, 'holdUp']], 4), L: arm(f, [[1672, 'hip'], [1697, 'up']], 4) }, { f, seed: 2 });
      const hero = A('hero2', 25.95, 0, 0.7, { expr: at(f, [[1672, 'nervous'], [1687, 'shock'], [1697, 'beam'], [1710, 'laugh']]), L: f > 1697 ? 'up' : 'hang', R: f > 1699 ? 'up' : 'hang', squash: f >= 1697 && f < 1703 ? 0.07 * Math.sin((f - 1697) / 6 * PI) : 0 }, { f, seed: 1 });
      const hp = handW(chief, 'R', cam), pp = [hp[0], hp[1] + 0.12, hp[2] + 0.02];
      if (f >= 1690) fx.push(...glowPapers(pp, f, cam, 1.2)); else fx.push({ k: 'paper', tex: 'papers', p: [27.7, 1.262, 2.6], r: flat(0.3), s: 1.1 });
      if (f >= 1696) for (let k = 0; k < 14; k++) { const t = ((f - 1696) / 26 + k / 14) % 1, a = k * 2.4; fx.push({ k: 'paper', tex: 'doc', p: [26.9 + Math.cos(a) * (0.4 + t * 1.2), 2.6 - t * 2.2 + Math.sin(t * PI) * 0.5, 1.8 + Math.sin(a) * (0.4 + t * 1.2)], r: [t * 9 + k, t * 7, t * 5], s: 0.35, sc: [0.6, 0.4] }); }
      if (f >= 1696 && f < 1710) for (let k = 0; k < 8; k++) fx.push({ k: 'spark', p: [pp[0] + Math.cos(k * 0.8) * 0.5, pp[1] + Math.sin(k * 0.8) * 0.5, pp[2]], s: 0.3, t: (f - 1696 - (k % 3)) / 12, c: k % 2 ? '#ffd23f' : '#ffffff' });
      const barrier = f < 1700 ? 1 : 1 - back(clamp((f - 1700) / 6), 1.6);
      return { world: { barrier: clamp(barrier, -0.2, 1), doors: 0 }, actors: [chief, hero], fx, focus: 2.8 }; } },

  // 37 "You're free, and you can walk out the door": the X lamp dies, SORTIE slides open, sunlight pours in; he walks toward it, papers glowing
  { id: 'free', a: 1721, b: 1780, dis: 6, T: [-35, 0], L: 'day', box: HALLBOX, boxFrom: 1721, kicks: [[1729, 0.5]],
    cam: fitK([{ f: 1721, az: 152, el: 12, fov: 50, k: 1.3, roll: 3 }, { f: 1733, az: 160, el: 8, fov: 48, k: 1.15, roll: -2, e: 'eo' }, { f: 1760, az: 170, el: 9, fov: 48, k: 1.12, roll: 2, e: 'ss' }, { f: 1780, az: 176, el: 10, fov: 48, k: 1.1, roll: -1, e: 'lin' }],
      (f) => { const [x, z] = freeHero(f); return [box(x, z), [35.9, 0.4, 2.9, 0, 0.8]]; }),
    run: (f, cam) => { const fx = [];
      const [hx, hz, hph] = freeHero(f);
      const hero = A('hero2', hx, 0, hz, { expr: at(f, [[1721, 'shock'], [1729, 'beam'], [1745, 'smile'], [1760, 'beam']]), walk: hph ?? undefined, R: 'holdUp', L: f > 1765 ? 'wave' : 'hang', look: 0.7 }, { f, seed: 1 });
      const hp = handW(hero, 'R', cam); fx.push(...glowPapers([hp[0], hp[1] + 0.12, hp[2]], f, cam, 1.0));
      const doors = f < 1728 ? 0 : eo((f - 1728) / 8);
      if (f >= 1728) { fx.push({ k: 'glow', p: [36.6, 1.6, 0], s: 2.4 + 0.15 * Math.sin(f * 0.3), a: 0.32 * doors, c: '#fff3c8' });
        for (let k = 0; k < 5; k++) { const t = ((f - 1728) / 30 + k / 5) % 1; fx.push({ k: 'spark', p: [36.0 - t * 2.4, 0.5 + (k % 3) * 0.8, -1.4 + k * 0.7], s: 0.22, t, c: '#fff7c2' }); } }
      return { world: { doors, xOn: false, mat: true }, actors: [hero], fx, focus: 3.2 }; } },

  // 38 "But the papers have your old name on them": he stops at the threshold and reads; macro: red ink circles flare around NAME
  { id: 'name', a: 1781, b: 1843, dis: 6, T: [0, -30], L: 'day', box: HALLBOX, kicks: [[1810, 0.6]],
    cam: fitK([{ f: 1781, az: 142, el: 12, fov: 48, k: 1.6, roll: 2 }, { f: 1792, az: 134, el: 7, fov: 44, k: 1.12, roll: -2, e: 'eo' }, { f: 1806, az: 128, el: 4, fov: 44, k: 1.0, roll: 1, e: 'eo' },
      { f: 1826, az: 126, el: 4, fov: 44, k: 0.98, roll: -1, e: 'lin' }, { f: 1843, az: 132, el: 6, fov: 44, k: 1.02, roll: 2, e: 'eo' }],
      () => [[34.85, 0.72, 1.72, -0.7, 0.56]]),
    run: (f, cam) => { const fx = [];
      const hero = A('hero2', 34.85, 0, -0.7, { expr: at(f, [[1781, 'beam'], [1792, 'think'], [1810, 'shock'], [1820, 'nervous']]), R: 'hold', L: 'hold', look: 0.2, headTilt: f > 1812 ? -6 : 0 }, { f, seed: 1 });
      const a = handW(hero, 'R', cam), b = handW(hero, 'L', cam), pp = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.02, (a[2] + b[2]) / 2];
      const tex = f < 1810 ? 'papers' : 'name';
      fx.push({ k: 'paper', tex, a: f < 1810 ? 1 : '', p: pp, r: [0, faceCam(pp, cam), 0], s: 1.1 });
      if (f < 1806) fx.push({ k: 'glow', p: pp, s: 0.45, a: 0.3, c: '#ffd86b' });
      if (f >= 1810 && f < 1824) for (let k = 0; k < 6; k++) fx.push({ k: 'spark', p: [pp[0] + Math.cos(k) * 0.28, pp[1] + Math.sin(k * 1.7) * 0.25, pp[2] + 0.03], s: 0.16, t: (f - 1810 - k * 0.4) / 12, c: '#ff4a3a' });
      if (f >= 1812 && f < 1840) fx.push({ k: 'ex', p: headW(hero, 0.2), s: 0.7 * pop(f, 1812, 6), r: [0, faceCam(headW(hero), cam), 0.15 * Math.sin(f * 0.3)] });
      return { world: { doors: 1, xOn: false, mat: true }, actors: [hero], fx, focus: dist2(cam, pp), cinf: f > 1800 && f < 1830 ? 3 : 5 }; } },

  // 39 "and the old nationality": his face falls; the warm light drains, a cold blue sweeps in; slow-feeling push with a roll
  { id: 'nationality', a: 1844, b: 1876, L: (f) => mixL(LT.day, withL('day', { sat: 0.75, sky: '#a9b6c9', sun: '#cfd8e6', sunI: 1.6, gain: '#d8e2f2' }), ss((f - 1846) / 14)), box: HALLBOX, kicks: [[1850, 0.5]],
    cam: fitK([{ f: 1844, az: 132, el: 6, fov: 44, k: 1.02, roll: 2 }, { f: 1853, az: 126, el: 4, fov: 44, k: 0.95, roll: -4, e: 'eo' }, { f: 1876, az: 122, el: 3, fov: 43, k: 0.92, roll: -7, e: 'lin' }],
      (f) => [lb([34.85, 0.72, 1.72, -0.7, 0.56], [34.85, 0.85, 1.75, -0.7, 0.56], ss((f - 1844) / 12))]),
    run: (f, cam) => { const fx = [];
      const hero = A('hero2', 34.85, 0, -0.7, { expr: at(f, [[1844, 'nervous'], [1850, 'shock'], [1858, 'nervous'], [1866, 'sleepy']]), R: 'hold', L: arm(f, [[1844, 'hold'], [1856, 'hang']], 5), look: -0.3, headTilt: -6 - 6 * ramp(f, 1850, 1870) }, { f, seed: 1, roll: -0.04 * ramp(f, 1850, 1870) });
      const hr = handW(hero, 'R', cam), hl = handW(hero, 'L', cam), mid = L3(hr, hl, 0.5), h = L3(mid, hr, ss((f - 1852) / 8));
      fx.push({ k: 'paper', tex: 'name', p: [h[0], h[1] + 0.02, h[2]], r: [0, faceCam(h, cam), -0.2 * ramp(f, 1856, 1866)], s: 1.1 });
      for (let k = 0; k < 2; k++) { const t = ((f - 1844) / 16 + k * 0.5) % 1; fx.push({ k: 'drop', p: [34.85 + 0.12 * (k ? 1 : -1), 1.55 - t * 0.6, -0.55], s: 0.7, c: '#9fd8ff' }); }
      return { world: { doors: 1 - 0.25 * ss((f - 1850) / 20), xOn: false, mat: true }, actors: [hero], fx, focus: 1.3 }; } },

  // 40 "So you don't sign": the chief offers a pen; arms crossed, head shake; the pen clatters away and the doors slam on "sign"
  { id: 'nosign', a: 1877, b: 1910, dis: 5, T: [-30, 0], L: 'day', box: HALLBOX, kicks: [[1895, 1.0]],
    cam: fitK([{ f: 1877, az: 150, el: 14, fov: 50, k: 1.3, roll: -3 }, { f: 1887, az: 166, el: 8, fov: 46, k: 1.06, roll: 2, e: 'eo' }, { f: 1896, az: 172, el: 9, fov: 46, k: 1.04, roll: -3, e: 'eo' }, { f: 1910, az: 178, el: 10, fov: 46, k: 1.04, roll: 1, e: 'lin' }],
      () => [box(34.4, -0.7), box(33.3, 0.55), [35.9, 0.4, 2.9, 0, 0.6]]),
    run: (f, cam) => { const fx = [];
      const hero = A('hero2', 34.4, 0, -0.7, { expr: at(f, [[1877, 'stern'], [1886, 'angry'], [1896, 'shock'], [1902, 'stern']]), L: arm(f, [[1877, 'hang'], [1883, 'cross']], 4), R: arm(f, [[1877, 'hold'], [1883, 'cross']], 4), headTilt: f > 1885 && f < 1895 ? 12 * Math.sin((f - 1885) * 0.9) : 0, look: 0.6 }, { f, seed: 1 });
      const chief = A('chief', 33.3, 0, 0.55, { expr: at(f, [[1877, 'smugsmile'], [1886, 'think'], [1894, 'shock'], [1902, 'stern']]), R: arm(f, [[1877, 'point'], [1893, 'hang']], 4), L: 'hip', talk: talk(f, 1877, 1886, 2), look: -0.6 }, { f, seed: 2 });
      fx.push({ k: 'paper', tex: 'name', p: [33.62, 0.02, 0.1], r: flat(0.7), s: 1.1 });
      if (f < 1893) fx.push({ ...prop('pen', chief, 'R', cam, { d: [0, 0.02, 0] }), r: [0, 0, 1.2], s: 1.6 });
      else { const t = clamp((f - 1893) / 6), x = lerp(handW(chief, 'R', cam)[0], 34.0, t) + 0.25 * Math.max(0, (f - 1899) / 10); fx.push({ k: 'pen', p: [x, lerp(1.2, 0.03, t * t), lerp(0.4, -0.15, t)], r: [PI / 2, 0, f * 0.5], s: 1.6 }); }
      const doors = f < 1894 ? 1 : 1 - ei((f - 1894) / 4);
      if (f >= 1898 && f < 1912) for (let k = 0; k < 3; k++) fx.push({ k: 'puff', p: [35.6, 0.25, -1.2 + k * 1.2], s: 0.45, t: (f - 1898) / 14, c: '#d8d2c8', rise: 0.3, seed: k });
      if (f >= 1898) fx.push({ k: 'x', p: [35.55, 1.75, 0], s: 1.1 * pop(f, 1898, 6), r: [0, -PI / 2 + 0.25 * Math.sin(f * 0.3), 0] });
      return { world: { doors, xOn: f >= 1898, mat: true }, actors: [hero, chief], fx, focus: 3.2 }; } },

  // 41 "Eventually, you do leave": years later, out through the SORTIE doors on a stretcher, to a flashing ambulance
  { id: 'leave', a: 1911, b: 1953, dis: 6, T: [35, 0], L: 'day', kicks: [[1942, 0.4]],
    cam: fitK([{ f: 1911, az: 22, el: 16, fov: 52, k: 1.15, roll: 3 }, { f: 1922, az: 30, el: 9, fov: 48, k: 0.98, roll: -2, e: 'eo' }, { f: 1942, az: 52, el: 8, fov: 48, k: 0.96, roll: 2, e: 'ss' }, { f: 1953, az: 60, el: 9, fov: 48, k: 0.96, roll: 0, e: 'lin' }],
      (f) => { const [x, z] = strAt(f); return [[x, 0.0, 1.75, z, 1.62]]; }),
    run: (f, cam) => { const fx = [];
      const [sx, sz] = strAt(f), moving = f < 1950;
      const d = [cam.look[0] - cam.pos[0], cam.look[2] - cam.pos[2]], n = Math.hypot(...d) || 1, rt = [-d[1] / n, d[0] / n], bk = [d[0] / n, d[1] / n];
      const yaw = Math.atan2(-rt[1], rt[0]), on = (u, v) => [sx + rt[0] * u + bk[0] * v, sz + rt[1] * u + bk[1] * v];
      fx.push({ k: 'stretcher', p: [sx, 0, sz], r: [0, yaw, 0], s: 1 });
      const hp = on(0.75, 0), mp = on(1.25, 0.35), m2 = on(-1.2, 0.35), bp = on(0.3, 0);
      const hero = A('hero2', hp[0], 1.12, hp[1], { expr: at(f, [[1911, 'sleepy'], [1932, 'smile'], [1942, 'sleepy']]), L: f > 1934 && f < 1946 ? 'wave' : 'hang', R: 'hang', blink: f > 1946 ? true : undefined }, { f, seed: 1, roll: PI / 2, noTilt: true, shadow: false });
      const medic = A('medic', mp[0], 0, mp[1], { expr: 'stern', walk: moving ? f * 0.1 : undefined, L: 'hold', R: 'hold', look: -0.7 }, { f, seed: 18 });
      const medic2 = A('x11', m2[0], 0, m2[1], { expr: 'nervous', walk: moving ? f * 0.1 + 0.5 : undefined, L: 'hold', R: 'hold', look: 0.7 }, { f, seed: 66 });
      fx.push({ k: 'blanket', p: [bp[0], 1.04, bp[1]], r: [0, yaw, 0], s: 0.85 });
      if (f >= 1930) for (let k = 0; k < 3; k++) { const t = ((f - 1930) / 18 + k / 3) % 1; fx.push({ k: 'ring', p: [AMB.x, 3.2, AMB.z], r: [PI / 2, 0, 0], s: 0.8, t, c: k % 2 ? '#5aa8ff' : '#ff5a4a' }); }
      return { world: { doors: 1, xOn: false, amb: { x: AMB.x, z: AMB.z, yaw: PI / 2, flash: true }, birds: true, noCars: true }, actors: [hero, medic, medic2], fx, focus: 5 }; } },

  // 42 "You get sick, go": loaded into the ambulance, thermometer in his mouth, a big sneeze; the doors shut and it pulls away
  { id: 'sick', a: 1954, b: 1980, dis: 5, T: [-35, 0], L: 'day', kicks: [[1964, 0.6], [1975, 0.4]],
    cam: (f) => { const c = sickK(Math.min(f, 1972)); if (f <= 1972) return c; const u = f - 1972, dz = -0.08 * u * u;
      return { ...c, pos: [c.pos[0] - 0.02 * u, c.pos[1] + 0.015 * u, c.pos[2] - 0.04 * u], look: [c.look[0], c.look[1], c.look[2] + dz * 0.85], fov: c.fov + 0.25 * u, roll: c.roll - 0.35 * u }; },
    run: (f, cam) => { const fx = [];
      const go = f >= 1972, dz = go ? -0.08 * (f - 1972) ** 2 : 0, az = AMB.z + dz;
      const actors = [];
      fx.push({ k: 'stretcher', p: [AMB.x, 0.1, 5.15 + dz], r: [0, PI / 2, 0], s: 1 });
      const hero = A('hero2', AMB.x, 1.08, 5.6 + dz, { expr: at(f, [[1954, 'sleepy'], [1961, 'nervous'], [1964, 'shock'], [1968, 'sleepy'], [1974, 'smile']]), L: 'hang', R: f > 1974 ? 'wave' : 'hang', squash: f >= 1964 && f < 1968 ? 0.1 : 0 }, { f, seed: 1, roll: 0.2, sit: true, shadow: false });
      actors.push(hero);
      const m = headW(hero, -0.34); fx.push({ k: 'thermo', p: [m[0] + 0.12, m[1], m[2] + 0.05], r: [0, 0, 1.2], s: 1.4 });
      if (f >= 1964 && f < 1974) fx.push({ k: 'puff', p: [m[0] + 0.35, m[1] - 0.05, m[2] + 0.2], s: 0.3, t: (f - 1964) / 10, c: '#d7f0c8', rise: 0.1 });
      actors.push(A('medic', AMB.x + 1.05, 0, 6.55, { expr: go ? 'smile' : 'stern', L: go ? 'hang' : 'hold', R: go ? 'wave' : 'point', look: -0.6 }, { f, seed: 18 }));
      for (let k = 0; k < 3; k++) { const t = ((f - 1954) / 14 + k / 3) % 1; fx.push({ k: 'ring', p: [AMB.x, 3.2, az], r: [PI / 2, 0, 0], s: 0.9, t, c: k % 2 ? '#5aa8ff' : '#ff5a4a' }); }
      return { world: { doors: 0, amb: { x: AMB.x, z: az, yaw: PI / 2, flash: true }, noCars: true }, actors, fx, focus: 4 }; } },

  // 43 "to hospital, and then": Room 12; nurse with the thermometer, monitor beeping, flowers; whip right into the shelter next door
  { id: 'hospital', a: 1981, b: 2012, dis: 5, T: [40, 0], L: 'hosp', box: HOSPBOX, boxFrom: 1981, kicks: [[1986, 0.4]],
    cam: fitK([{ f: 1981, az: 68, el: 14, fov: 50, k: 1.2, roll: -3 }, { f: 1991, az: 80, el: 9, fov: 48, k: 1.02, roll: 2, e: 'eo' }, { f: 2012, az: 88, el: 8, fov: 48, k: 0.96, roll: -1, e: 'lin' }],
      () => [[HO - 0.05, 0.5, 1.5, -2.4, 1.3], box(HO - 1.45, -2.55), [HO + 1.7, 1.55, 2.15, -1.6, 0.45]]),
    run: (f, cam) => { const fx = [];
      const hero = A('hero2', HO + 0.8, 1.12, -2.4, { expr: at(f, [[1981, 'sleepy'], [1990, 'smile'], [2002, 'sleepy']]), L: 'hang', R: f > 1990 && f < 2000 ? 'wave' : 'hang', blink: f > 2004 ? true : undefined }, { f, seed: 1, roll: PI / 2, noTilt: true, shadow: false });
      const nurse = A('nurse', HO - 1.45, 0, -2.55, { expr: at(f, [[1981, 'smile'], [1993, 'think'], [2000, 'beam']]), R: arm(f, [[1981, 'up'], [1995, 'point']], 4), L: 'hip', look: 0.6, talk: talk(f, 1993, 2004, 3) }, { f, seed: 19 });
      fx.push({ ...prop('thermo', nurse, 'R', cam, { d: [0, 0.05, 0] }), r: [0, 0, 0.4 + 0.2 * Math.sin(f * 0.4)], s: 2.0 });
      fx.push({ k: 'blanket', p: [HO + 0.35, 1.03, -2.4], r: [0, 0, 0], s: 0.85 });
      for (let k = 0; k < 2; k++) { const t = ((f - 1981) / 16 + k * 0.5) % 1; fx.push({ k: 'ring', p: [HO + 1.7, 1.85, -1.4], r: [0, -0.5, 0], s: 0.25, t, c: '#3bff8a' }); }
      return { world: {}, actors: [hero, nurse], fx, focus: 2.4 }; } },

  // 44 "a shelter": bunk beds, a warm lamp, FOYER · SHELTER; he sits on the lower bunk with a blanket over his knees
  { id: 'shelter', a: 2013, b: 2028, dis: 4, T: [45, 0], L: 'shelter', box: SHBOX, boxFrom: 2013, inN: 9,
    cam: fitK([{ f: 2013, az: 64, el: 12, fov: 56, k: 1.15, roll: 3 }, { f: 2022, az: 76, el: 8, fov: 54, k: 1.0, roll: -1, e: 'eo' }, { f: 2028, az: 80, el: 8, fov: 54, k: 0.98, roll: -2, e: 'lin' }],
      () => [[SHX - 0.5, 0.41, 1.76, -2.67, 0.38], [SHX + 0.05, 1.61, 2.96, -2.77, 0.38], box(SHX + 1.15, -1.95, 1.72, 0.42)]),
    run: (f, cam) => { const fx = [];
      const hero = A('hero2', SHX - 0.5, 0.71, -2.75, { expr: at(f, [[2013, 'smile'], [2022, 'sleepy']]), L: 'hold', R: 'hold' }, { f, seed: 1, sit: true });
      fx.push({ k: 'blanket', p: [SHX - 0.5, 0.82, -2.45], r: [0, 0, 0], s: 0.55 });
      const n1 = A('x19', SHX + 1.15, 0, -1.95, { expr: at(f, [[2013, 'sleepy'], [2021, 'grin']]), R: 'mouth', L: 'hold', look: -0.6 }, { f, seed: 67 });
      const n2 = A('x7', SHX + 0.05, 1.91, -2.85, { expr: at(f, [[2013, 'smile'], [2020, 'laugh']]), R: 'wave', L: 'hang', look: -0.5 }, { f, seed: 68, sit: true, s: 1.0 });
      fx.push({ ...prop('cup', hero, 'R', cam), s: 1.3 }, { ...prop('cup', n1, 'L', cam), s: 1.2 });
      return { world: {}, actors: [hero, n1, n2], fx, focus: 3.4 }; } },

  // 45 "But years later, you come back": time-lapse at the doors (suns race), then SORTIE opens and an old man with a cane steps back in
  { id: 'comeback', a: 2029, b: 2080, dis: 6, T: [-40, 0], box: HALLBOX, kicks: [[2061, 0.5]],
    L: (f) => (f < 2052 ? cycL((f - 2029) / 6 + 0.2) : mixL(cycL((2052 - 2029) / 6 + 0.2), LT.day, ss((f - 2052) / 8))),
    cam: fitK([{ f: 2029, az: 205, el: 14, fov: 52, k: 1.4, roll: 3 }, { f: 2041, az: 196, el: 9, fov: 50, k: 1.3, roll: -2, e: 'eo' }, { f: 2060, az: 186, el: 8, fov: 48, k: 1.18, roll: 2, e: 'ss' }, { f: 2080, az: 178, el: 8, fov: 46, k: 1.05, roll: -1, e: 'lin' }],
      (f) => ({ a: [[35.6, 0.2, 3.1, 0, 0.9], [35.9, 0.4, 3.0, 0, 0.6]], b: [box(backHero(f)[0], backHero(f)[1]), [35.9, 0.4, 3.0, 0, 0.6]], w: ss((f - 2056) / 9) })),
    run: (f, cam) => { const fx = [];
      const doors = f < 2056 ? 0 : eo((f - 2056) / 7), actors = [];
      if (f >= 2058) { const [hx, hz, hph] = backHero(f);
        const hero = A('hero3', hx, 0, hz, { expr: at(f, [[2058, 'smile'], [2068, 'beam']]), walk: hph != null ? hph * 0.6 : undefined, R: 'staff', L: f > 2070 ? 'wave' : 'hang', look: -0.3 }, { f, seed: 1 });
        actors.push(hero); const h = handW(hero, 'R', cam); fx.push({ k: 'cane', p: [h[0], h[1], h[2]], r: [0, faceCam(h, cam), 0.08 * Math.sin(f * 0.3)], s: 1.15 });
        if (hph != null && Math.floor(hph * 2) !== Math.floor((hph - 0.04) * 2)) fx.push({ k: 'puff', p: [h[0], 0.05, h[2]], s: 0.15, t: 0.5, c: '#e8e2d6' }); }
      if (f >= 2056) fx.push({ k: 'glow', p: [36.6, 1.6, 0], s: 2.2, a: 0.28 * doors, c: '#fff3c8' });
      const walkers = f < 2054 ? crossZ(crowd(f, lanes({ start: 4, lanes: [{ z: 33.2, lo: -7, hi: 7, n: 4, dir: 1, v: 6.5, trail: 2 }, { z: 34.6, lo: -7, hi: 7, n: 4, dir: -1, v: 6.5, trail: 2 }] }))) : [];
      return { world: { doors, xOn: false, lamps: 1.2 }, actors: [...actors, ...walkers], fx, focus: 4 }; } },

  // 46 "Same airport": same red bench, the palm now towering; he lowers himself onto the seat in a puff of dust; tilt up to the same old board
  { id: 'same', a: 2081, b: 2116, dis: 6, T: [35, 0], L: 'day', box: HALLBOX, kicks: [[2092, 0.5]],
    cam: [{ f: 2081, pos: [1.55, 1.25, -6.0], look: [0.2, 1.0, -10.2], fov: 48, roll: 3 },
      { f: 2093, pos: [1.15, 1.2, -6.9], look: [0.1, 1.0, -10.25], fov: 46, roll: -2, e: 'eo' },
      { f: 2116, pos: [0.6, 2.05, -4.6], look: [-0.6, 3.6, -11.8], fov: 54, roll: 2, e: 'ss' }],
    run: (f, cam) => { const fx = [];
      const sat = f >= 2091;
      const [hx, hz, hph] = walkPath(f, 2081, [0.8, -9.4], [0.2, -9.7], 2.0);
      const hero = sat ? onBench('hero3', f, { expr: at(f, [[2091, 'sleepy'], [2098, 'smile'], [2106, 'beam']]), R: 'staff', L: 'hang', look: f > 2104 ? 0.3 : 0, squash: f < 2096 ? 0.06 * Math.sin((f - 2091) / 5 * PI) : 0 })
        : A('hero3', hx, 0, hz, { expr: 'smile', walk: hph != null ? hph * 0.6 : undefined, R: 'staff', L: 'hang' }, { f, seed: 1 });
      const h = handW(hero, 'R', cam); fx.push({ k: 'cane', p: h, r: [0, faceCam(h, cam), 0.1], s: 1.15 });
      if (sat && f < 2102) for (const dx of [-0.55, 0.55]) fx.push({ k: 'puff', p: [dx, 0.42, BZ + 0.05], s: 0.22, t: (f - 2091) / 11, c: '#ded6c4', rise: 0.2 });
      const walkers = crowd(f, lanes({ start: 7, lanes: [{ z: -6.6, lo: -12, hi: 12, n: 3, dir: 1, v: 1.5 }, { z: -4.6, lo: -12, hi: 12, n: 3, dir: -1, v: 1.4 }] }));
      return { world: { palm: 1, mat: true, pop: true, board: { title: 'DÉPARTS · DEPARTURES', clock: '10:41', rows: ROWS0 } }, actors: [hero, ...walkers], fx, focus: f < 2100 ? 3 : 6 }; } },

  // 47 "And one November day": outside in the rain looking in through the glass: the old man alone on the red bench
  { id: 'november', a: 2117, b: 2147, dis: 6, T: [0, -30], L: 'rain', kicks: [[2128, 0.3]],
    cam: [{ f: 2117, pos: [1.6, 3.0, -21.5], look: [0.2, 1.4, -10.3], fov: 46, roll: -3 },
      { f: 2128, pos: [1.1, 1.75, -18.6], look: [0.1, 1.05, -10.3], fov: 42, roll: 2, e: 'eo' },
      { f: 2147, pos: [0.85, 1.7, -17.9], look: [0.05, 1.05, -10.3], fov: 40, roll: -1, e: 'lin' }],
    run: (f, cam) => { const fx = [];
      const hero = onBench('hero3', f, { expr: at(f, [[2117, 'sleepy'], [2131, 'smile'], [2141, 'sleepy']]), R: 'staff', L: 'hang', look: -0.2 });
      const h = handW(hero, 'R', cam); fx.push({ k: 'cane', p: h, r: [0, faceCam(h, cam), 0.1], s: 1.15 });
      for (let k = 0; k < 70; k++) { const x = -3 + hash(k * 3.1) * 6, z = -14.4 - hash(k * 7.7) * 6, y = 4.2 - (((f * 0.55 + hash(k * 1.3) * 8) % 8) * 0.55); fx.push({ k: 'rain', p: [x, y, z], r: [0, 0, 0.12], s: 1.1 }); }
      return { world: { palm: 1, mat: true, pop: true, lamps: 1.5, birds: false }, actors: [hero], fx, focus: 7.6, cinf: 4 }; } },

  // 48 "day in 2022": inside: the board clock flips to NOV 2022, rain streaks the glass behind him
  { id: 'y2022', a: 2148, b: 2183, dis: 6, T: [0, 30], L: 'rain', box: HALLBOX, kicks: [[2153, 0.5]],
    cam: [{ f: 2148, pos: [0.9, 2.0, -5.0], look: [0.0, 1.6, -10.4], fov: 50, roll: 2 },
      { f: 2158, pos: [0.4, 2.8, -3.6], look: [-1.0, 4.1, -12.6], fov: 62, roll: -2, e: 'eo' },
      { f: 2183, pos: [0.3, 2.9, -3.3], look: [-1.05, 4.2, -12.6], fov: 62, roll: 1, e: 'lin' }],
    run: (f, cam) => { const fx = [];
      const hero = onBench('hero3', f, { expr: at(f, [[2148, 'sleepy'], [2160, 'smile'], [2172, 'sleepy']]), R: 'staff', L: 'hang', look: 0.3 });
      const h = handW(hero, 'R', cam); fx.push({ k: 'cane', p: h, r: [0, faceCam(h, cam), 0.1], s: 1.15 });
      for (let k = 0; k < 50; k++) { const x = -5 + hash(k * 3.1) * 10, z = -14.4 - hash(k * 7.7) * 5, y = 8 - (((f * 0.6 + hash(k * 1.3) * 12) % 12) * 0.7); fx.push({ k: 'rain', p: [x, y, z], r: [0, 0, 0.12], s: 1.3 }); }
      const clk = f < 2153 ? '10:41' : 'NOV 2022';
      const rows = flipRows(f, 2153, ROWS0, rowsOf((r, i) => ({ time: ['NOV', '2022', 'NOV', '2022', 'NOV', '2022'][i], st: i % 2 ? 'ANNULÉ' : 'RETARD', stCol: '#ff8a5a' })), 2);
      return { world: { palm: 1, mat: true, pop: true, board: { title: 'NOVEMBRE · NOVEMBER', clock: clk, rows }, lamps: 1.4 }, actors: [hero], fx, focus: 6 }; } },

  // 49 "that's where you die": his eyes close; the diary slips from his hands to the floor; a warm glow fades; gentle arc
  { id: 'die', a: 2184, b: 2216, dis: 8, T: [0, 0], L: (f) => mixL(LT.rain, withL('rain', { sun: '#ffd9a8', sunI: 1.4, gain: '#fff0dc' }), ss((f - 2190) / 20)), box: HALLBOX,
    cam: (f) => { const u = (f - 2184) / 32, th = (100 - 12 * eo((f - 2184) / 12) - 16 * ss(u)) * PI / 180, r = lerp(3.0, 2.6, ss(u));
      return { pos: [r * Math.cos(th) + 0.05, lerp(1.35, 1.25, ss(u)), BZ + 0.1 + r * Math.sin(th)], look: [0.0, 0.95, BZ + 0.05], fov: 46, roll: lerp(2, -2, u) }; },
    run: (f, cam) => { const fx = [];
      const closed = f >= 2200;
      const hero = onBench('hero3', f, { expr: closed ? 'sleepy' : at(f, [[2184, 'smile'], [2192, 'sleepy']]), blink: closed ? true : undefined, R: f < 2203 ? 'hold' : 'hang', L: f < 2203 ? 'hold' : 'hang', headTilt: -10 * ramp(f, 2198, 2212) }, { roll: -0.06 * ramp(f, 2198, 2212) });
      const dt = clamp((f - 2203) / 8), dp = L3([0.02, 0.8, BZ + 0.3], [0.45, 0.012, BZ + 0.75], dt * dt); dp[1] += Math.sin(dt * PI) * 0.12;
      fx.push({ k: 'diary', p: dp, r: [-0.8 * (1 - dt), 0.4 + dt * 0.8, dt * 0.3], s: 1.6, open: dt < 1 ? 0.6 + 0.4 * dt : 1 });
      fx.push({ k: 'cane', p: [0.85, 0.82, BZ + 0.15], r: [0, 0, 0.35], s: 1.15 });
      if (f >= 2196) fx.push({ k: 'glow', p: [0, 1.0, BZ + 0.2], s: 1.2, a: 0.25 * Math.sin(clamp((f - 2196) / 20) * PI), c: '#fff2c8' });
      if (f >= 2211 && f < 2222) fx.push({ k: 'puff', p: [0.45, 0.05, BZ + 0.75], s: 0.25, t: (f - 2211) / 11, c: '#e8e2d6', rise: 0.15 });
      return { world: { palm: 1, mat: true, pop: true, lamps: 1.3 }, actors: [hero], fx, focus: 2.6 }; } },

  // 50 "surrounded by strangers with boarding passes": the crowds stream around the still bench in time-lapse; a boarding pass whips past the lens
  { id: 'strangers', a: 2217, b: 2283, dis: 6, T: [-35, 0], L: 'day', box: HALLBOX, kicks: [[2257, 0.4]],
    cam: fitK([{ f: 2217, az: 78, el: 8, fov: 48, k: 0.62, roll: 3 }, { f: 2232, az: 88, el: 18, fov: 50, k: 1.0, roll: -2, e: 'eo' }, { f: 2250, az: 98, el: 18, fov: 50, k: 1.0, roll: 2, e: 'ss' },
      { f: 2264, az: 108, el: 17, fov: 50, k: 1.02, roll: -2, e: 'eo' }, { f: 2283, az: 114, el: 16, fov: 50, k: 1.02, roll: 1, e: 'lin' }],
      () => [[0, 0, 2.0, BZ + 0.3, 1.5]]),
    run: (f, cam) => { const fx = [];
      const hero = onBench('hero3', f, { expr: 'sleepy', blink: true, R: 'hang', L: 'hang', headTilt: -10 }, { roll: -0.06 });
      fx.push({ k: 'diary', p: [0.45, 0.012, BZ + 0.75], r: [0, 1.2, 0.3], s: 1.6, open: 1 });
      fx.push({ k: 'cane', p: [0.85, 0.82, BZ + 0.15], r: [0, 0, 0.35], s: 1.15 });
      const sp = f < 2232 ? lerp(1, 4.5, ss((f - 2217) / 15)) : 4.5;
      const walkers = crowd(f, lanes({ start: 3, lanes: [{ z: -11.75, lo: -14, hi: 14, n: 6, dir: -1, v: 1.4, trail: 2 }, { z: -7.6, lo: -14, hi: 14, n: 6, dir: 1, v: 1.35, trail: 2 },
        { z: -6.0, lo: -14, hi: 14, n: 5, dir: -1, v: 1.5, trail: 2 }] }), { speed: sp });
      walkers.forEach((w, i) => { if (!w.alpha && i % 2 === 0) fx.push({ ...prop('paper', w, 'R', cam), tex: 'ticket', sc: [1.4, 0.7], s: 0.9 }); });
      // a boarding pass held right across the lens on "boarding passes"
      if (f >= 2252 && f < 2272) { const t = (f - 2252) / 20, c = cam.pos, d = [cam.look[0] - c[0], cam.look[2] - c[2]], n = Math.hypot(...d), u = [d[0] / n, d[1] / n], r = [-u[1], u[0]], o = lerp(1.3, -1.3, t);
        const pp = [c[0] + u[0] * 1.6 + r[0] * o, c[1] - 0.15, c[2] + u[1] * 1.6 + r[1] * o]; fx.push({ k: 'paper', tex: 'ticket', p: pp, r: [0, faceCam(pp, cam), 0.2 * Math.sin(t * 6)], s: 1.4, sc: [1.4, 0.7] }); }
      return { world: { palm: 1, mat: true, pop: true, board: { title: 'DÉPARTS · DEPARTURES', clock: 'NOV 2022', rows: ROWS0 } }, actors: [hero, ...walkers], fx, focus: f > 2254 && f < 2272 ? 1.6 : 3.4 }; } },

  // 51 "rushing past you on their way": the spectacle: sunset, a marshal waves the batons as a jet thunders up right over the camera
  { id: 'takeoff', a: 2284, b: 2322, dis: 5, T: [0, 35], L: 'sunset', kicks: [[2296, 1.2], [2304, 0.8]], hand: 1.5, cinf: 3,
    cam: (f) => { const jt = toJet(f); const w = ss((f - 2292) / 14);
      return { pos: [lerp(30, 30.5, w), lerp(1.6, 1.2, w), -103.5], look: L3([18, 3.2, -112], [jt.x - 4, jt.y + 2, RW], w), fov: lerp(50, 58, w), roll: lerp(-3, 8, w) }; },
    run: (f, cam) => { const fx = [];
      const jt = toJet(f);
      const marshal = A('marshal', 26.35, 0, -105.3, { expr: at(f, [[2284, 'grin'], [2296, 'shock'], [2304, 'laugh']]), L: f % 12 < 6 ? 'up' : 'wave', R: f % 12 < 6 ? 'wave' : 'up', look: -0.6 }, { f, seed: 20 });
      for (const sd of ['L', 'R']) { const h = handW(marshal, sd, cam); fx.push({ k: 'baton', p: h, r: [0, faceCam(h, cam), (sd === 'L' ? 0.5 : -0.5) + 0.4 * Math.sin(f * 0.5)], s: 1.5 }); }
      for (let k = 0; k < 4; k++) { const fs = 2284 + k * 3; if (f >= fs && f < fs + 26) fx.push({ k: 'puff', p: [toJet(fs).x - 14, 1.2, RW + (k % 2 ? 6 : -6)], s: 2.2, t: (f - fs) / 26, c: '#ffd2b0', rise: 0.5, seed: k }); }
      const fo = lerp(dist2(cam, [26.35, 1.4, -105.3]), dist2(cam, [jt.x, jt.y, RW]), ss((f - 2289) / 8));
      return { world: { jets: [jt, { x: -60, y: 3.9, z: -92, yaw: 0 }], birds: true, birdsX: 30, birdsZ: 15 }, actors: [marshal], fx, focus: fo, cinf: 2 }; } },

  // 52 "somewhere else": the empty red bench, the diary left open on it; every row of the board flips to AILLEURS · SOMEWHERE ELSE
  { id: 'else', a: 2323, b: 2348, dis: 6, T: [0, -35], L: 'sunset', box: HALLBOX, kicks: [[2337, 0.5]],
    cam: [{ f: 2323, pos: [0.4, 1.25, -6.3], look: [0.0, 0.95, -10.3], fov: 48, roll: -2 },
      { f: 2333, pos: [0.5, 2.6, -3.0], look: [-0.9, 4.2, -12.4], fov: 56, roll: 2, e: 'eo' },
      { f: 2348, pos: [0.55, 2.7, -2.6], look: [-0.95, 4.3, -12.4], fov: 56, roll: 0, e: 'lin' }],
    run: (f, cam) => { const fx = [];
      fx.push({ k: 'diary', p: [0.15, SEAT + 0.012, BZ + 0.05], r: [0, 0.5, 0], s: 1.7, open: 1 });
      fx.push({ k: 'cane', p: [0.9, 0.82, BZ + 0.1], r: [0, 0, 0.35], s: 1.15 });
      const rowsE = rowsOf((r, i) => ({ dest: 'AILLEURS · SOMEWHERE ELSE', st: 'PARTI', stCol: '#ffd23f', col: '#ffd23f' }));
      const rows = flipRows(f, 2327, ROWS0, rowsE, 2.2);
      const walkers = crowd(f, lanes({ start: 8, lanes: [{ z: -11.75, lo: -14, hi: 14, n: 6, dir: -1, v: 1.5, trail: 1 }, { z: -8.1, lo: -14, hi: 14, n: 6, dir: 1, v: 1.4, trail: 1 }] }), { speed: 3 });
      if (f >= 2336 && f < 2348) for (let k = 0; k < 8; k++) fx.push({ k: 'spark', p: [-3 + k * 0.9, 5.6 + (k % 3) * 0.6, -12.4], s: 0.35, t: (f - 2336 - k * 0.6) / 11, c: '#ffd23f' });
      return { world: { palm: 1, mat: true, pop: true, board: { title: 'DÉPARTS · DEPARTURES', clock: '∞', rows }, lamps: 1.3 }, actors: walkers, fx, focus: f < 2330 ? 4 : 8 }; } },
];

// ---------- helpers ----------
const sickK = fitK([{ f: 1954, az: 122, el: 10, fov: 48, k: 1.3, roll: -2 }, { f: 1963, az: 112, el: 6, fov: 46, k: 1.05, roll: 2, e: 'eo' }, { f: 1972, az: 108, el: 7, fov: 46, k: 1.08, roll: -1, e: 'ss' }],
  () => [[AMB.x, 0.78, 2.15, 5.6, 0.45], box(AMB.x + 1.05, 6.55)]);
function rookX(f) { return lerp(7.5, 1.1, ss((f - 1634) / 24)); }
function freeHero(f) { return walkPath(f, 1736, [31.4, -1.9], [34.85, -0.7], 0.95); }
function strAt(f) { const t = ss((f - 1911) / 39); return [lerp(33.0, 41.4, t), lerp(-0.4, 3.6, t)]; }
function backHero(f) { return walkPath(f, 2058, [36.9, 0.1], [33.6, -0.6], 0.55); }
const dist2 = (cam, p) => Math.hypot(cam.pos[0] - p[0], cam.pos[1] - p[1], cam.pos[2] - p[2]);
function toJet(f) { const t = (f - 2284) / 30, x = -30 + 30 * t + 22 * t * t, lift = Math.max(0, f - 2290), y = 3.9 + 0.35 * lift + 0.02 * lift * lift; return { x, y, z: RW, yaw: 0, pitch: Math.min(0.26, lift * 0.025), gear: lift < 14 }; }

