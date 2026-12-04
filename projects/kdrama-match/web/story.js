// "It's almost impossible to meet a South Korean guy online" — shot plan, timed word-by-word to Raw/voiceover.mp3 (55.35 s, 30 fps).
// Every clause gets a story action + a camera move. Frames = word start * 30 (see work/words.json).
import * as T from './toon.js';
import { M, clamp, lerp, lerp3, ramp, spline, blinkAt, q } from './motion.js';
import { BX, AX, BED, APP } from './world.js';

export const FPS = 30, TOTAL = 1661;
const sm = M.smooth, eo = M.easeOut, D2R = Math.PI / 180;
const B = (x, y, z) => [BX + x, y, z], A = (x, y, z) => [AX + x, y, z];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const add3 = (a, b) => a.map((v, i) => v + b[i]);
const pop = (f, f0, d = 9) => (f < f0 ? 0 : M.back(clamp((f - f0) / d), 2.4));
const win = (f, a, b) => f >= a && f < b;
const rnd = (seed) => { let s = (seed * 9301 + 49297) % 233280 || 7; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };
const sched = (f, list) => { let v = list[0][1]; for (const [k, e] of list) if (f >= k) v = e; return v; };

// ---------- lights ----------
const LIGHTS = {
  park:    { az: 60, el: 52, sky: '#e6ecff', ground: '#c0ae90', hemi: 1.3, sun: '#fff1dc', sunI: 1.75, fog: '#f6dfea', fogNear: 40, fogFar: 260, skyTop: '#4f9cf0', skyHor: '#ffd9e8', sat: 1.12, vig: 0.16, shadowExt: 12 },
  alley:   { az: 120, el: 50, sky: '#ece6ff', ground: '#b0a090', hemi: 1.32, sun: '#ffe6c8', sunI: 1.6, fog: '#ffd8cc', fogNear: 30, fogFar: 230, skyTop: '#5c8ef0', skyHor: '#ffc9b4', sat: 1.12, vig: 0.16, shadowExt: 16 },
  night:   { az: 75, el: 58, sky: '#dcd0ff', ground: '#b9a0de', hemi: 1.42, sun: '#ffe6cf', sunI: 1.0, fog: '#5a62c8', fogNear: 30, fogFar: 200, skyTop: '#14308a', skyHor: '#4066d0', sat: 1.12, vig: 0.18, shadowExt: 6 },
  morning: { az: 75, el: 50, sky: '#fff2e0', ground: '#ecccaa', hemi: 1.45, sun: '#fff0d8', sunI: 1.45, fog: '#ffd8b8', fogNear: 30, fogFar: 200, skyTop: '#6fb2ff', skyHor: '#ffd9a8', sunDisc: '#fff4d0', sunSize: 0.004, sat: 1.1, vig: 0.15, shadowExt: 6 },
  app:     { az: 50, el: 55, sky: '#ffe4f6', ground: '#cbb4ff', hemi: 1.38, sun: '#ffffff', sunI: 1.25, fog: '#eccaff', fogNear: 30, fogFar: 140, skyTop: '#8a78ff', skyHor: '#ffb4da', sat: 1.1, vig: 0.15, shadowExt: 8 },
};
const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mixHex = (a, b, t) => '#' + hx(a).map((v, i) => Math.round(lerp(v, hx(b)[i], t)).toString(16).padStart(2, '0')).join('');
const mixLight = (a, b, t) => { const o = {}; for (const k in a) o[k] = typeof a[k] === 'number' ? lerp(a[k], b[k] ?? a[k], t) : (typeof a[k] === 'string' && a[k][0] === '#' && b[k]) ? mixHex(a[k], b[k], t) : a[k]; if (t > 0.5) { o.sunDisc = b.sunDisc; o.sunSize = (b.sunSize || 0) * t; } return o; };

// ---------- camera ----------
function camKeys(K, f) {
  const n = K.length; let c;
  if (f <= K[0].f) c = { pos: K[0].pos, look: K[0].look, fov: K[0].fov, roll: K[0].roll || 0 };
  else if (f >= K[n - 1].f) { const a = K[Math.max(0, n - 2)], b = K[n - 1], k = (f - b.f) / Math.max(8, b.f - a.f) * 0.4; c = { pos: b.pos.map((v, i) => v + (v - a.pos[i]) * k), look: b.look.map((v, i) => v + (v - a.look[i]) * k), fov: b.fov, roll: (b.roll || 0) + ((b.roll || 0) - (a.roll || 0)) * k }; }
  else { const i = K.findIndex((k, j) => j < n - 1 && f >= k.f && f <= K[j + 1].f), a = K[i], b = K[i + 1]; const t = M[b.ease || 'smooth']((f - a.f) / (b.f - a.f));
    c = { pos: b.path ? spline([a.pos, ...b.path, b.pos], t) : lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) }; }
  return c;
}
const KICKS = [[18, 0.03], [64, 0.02], [329, 0.04], [553, 0.03], [920, 0.04], [975, 0.03], [1000, 0.05], [1130, 0.05], [1305, 0.03], [1384, 0.02], [1521, 0.04], [1597, 0.05]];
function finishCam(c, f) {
  // handheld noise + roll drift (never parked) + impact kicks
  const nz = [Math.sin(f * 0.21) * 0.006 + Math.sin(f * 0.53 + 1) * 0.003, Math.sin(f * 0.17 + 2) * 0.005 + Math.sin(f * 0.47) * 0.002, Math.sin(f * 0.13 + 4) * 0.004];
  c.pos = add3(c.pos, nz); c.roll = (c.roll || 0) + Math.sin(f * 0.045) * 1.2 + Math.sin(f * 0.19) * 0.25;
  for (const [k, a] of KICKS) { const d = f - k; if (d >= 0 && d < 8) { const s = (d % 2 ? -1 : 1) * a * (1 - d / 8); c.look = [c.look[0] + s * 1.5, c.look[1] + s * 2.2, c.look[2]]; c.roll += s * 25; } }
  return c;
}

// ---------- characters ----------
const KD2 = {
  girlB: { outfit: 'dress', top: '#b38cff', hat: 'bangs', hair: '#3a2420', clip: '#ffffff', shoes: '#7a5cd6' },
  grandpa: { outfit: 'cardigan', top: '#c9965a', shirt: '#f6f3ee', stripe: '#8a8f9a', pants: '#5a5f6a', hat: 'bald', hair: '#f2f0ea', moustache: '#e8e4dc' },
};
const OUT = (who) => T.KD[who] || KD2[who];
function drawRick(g, o, op) {
  const sc = op.sc ?? 0.92; g.save(); g.scale(sc, sc);
  if (op.lean) g.rotate(op.lean * D2R);
  const opts = { ...op, blink: !!op.blink };
  if (op.bend) {
    const hip = op.pose === 'sit' ? 0 : -255;
    g.save(); g.beginPath(); g.rect(-500, hip + 4, 1000, 700); g.clip(); T.rick(g, o, opts); g.restore();
    g.save(); g.beginPath(); g.rect(-500, -1400, 1000, 1400 + hip + 4); g.clip(); g.translate(0, hip); g.rotate(op.bend * D2R); g.translate(0, -hip); T.rick(g, o, opts); g.restore();
  } else T.rick(g, o, opts);
  g.restore();
}
const life = (f, seed) => ({ roll: 0.018 * Math.sin(f * 0.07 + seed * 1.3), dy: 0.006 * Math.sin(f * 0.11 + seed) });
/** a character card: who, rick opts, world pos, extra (flip, s, roll, still, order, ...) */
function ch(f, who, op, pos, ex = {}) {
  const seed = ex.seed ?? who.length * 7;
  const o = { ...op }; if (o.blink === undefined) o.blink = blinkAt(f, seed) > 0;
  if (o.look === undefined) o.look = q(Math.sin(Math.floor((f + seed * 5) / 22) * 2.7 + seed) * 0.6, 1); // eye darts
  for (const k of ['headTilt']) if (o[k] != null) o[k] = Math.round(o[k]);
  const L = ex.still ? { roll: 0, dy: 0 } : life(f, seed);
  const off = o.pose === 'sit' ? 168 * (o.sc ?? 0.92) : 0; // sit: origin is the seat, legs hang below
  return { key: who + JSON.stringify(o), draw: (g) => { g.translate(300, 975 - off); drawRick(g, OUT(who), o); }, x: pos[0], y: pos[1] - off * 0.00225 * (ex.s ?? 1) + L.dy, z: pos[2], blob: off ? false : undefined, ...ex, roll: (ex.roll || 0) + L.roll };
}
const armT = (a, b, t) => ({ a, b, t: q(clamp(t), 2) });
const walkPh = (f, speed = 0.09) => q((f * speed) % 1, 2);

// ---------- FX builders (all 3D) ----------
function burst(f, f0, o) {
  const life_ = o.life ?? 1.2, t = (f - f0) / 30; if (t < 0 || t > life_) return [];
  const R = rnd(o.seed ?? f0 + 3), out = [], g = o.g ?? 5;
  for (let i = 0; i < o.n; i++) {
    const v = [(R() - 0.5) * o.spread[0], (o.up ?? 2) + R() * o.spread[1], (R() - 0.5) * o.spread[2]], r0 = [R() * 6, R() * 6, R() * 6], sp = (R() + 0.5) * (o.spin ?? 6);
    const fade = clamp(1 - (t - life_ * 0.65) / (life_ * 0.35));
    out.push({ type: o.type, p: [o.p[0] + v[0] * t, o.p[1] + v[1] * t - 0.5 * g * t * t, o.p[2] + v[2] * t], r: [r0[0] + t * sp, r0[1] + t * sp * 0.7, r0[2]], s: (o.s ?? 0.1) * (0.7 + R() * 0.6) * fade * (o.grow ? Math.min(1, t * 8) : 1), c: o.cols[i % o.cols.length], glow: o.glow });
  }
  return out;
}
function fall(f, o) { // ambient falling particles in a box (petals, confetti), wraps
  const R = rnd(o.seed ?? 5), out = [];
  for (let i = 0; i < o.n; i++) {
    const x0 = o.box[0][0] + R() * (o.box[1][0] - o.box[0][0]), z0 = o.box[0][2] + R() * (o.box[1][2] - o.box[0][2]), ph = R(), sp = (o.speed ?? 0.012) * (0.7 + R() * 0.6), H = o.box[1][1] - o.box[0][1];
    const y = o.box[1][1] - (((ph + f * sp / H) % 1) * H), sw = Math.sin(f * 0.05 + i) * (o.sway ?? 0.25);
    out.push({ type: o.type, p: [x0 + sw, y, z0 + Math.cos(f * 0.04 + i) * 0.1], r: [f * 0.05 + i, f * 0.07 + i * 2, i], s: (o.s ?? 0.06) * (0.7 + R() * 0.6), c: o.cols[i % o.cols.length] });
  }
  return out;
}
const PETAL = ['#ffb7cf', '#ff9fc0', '#ffd1e0', '#ffffff'], CONF = ['#ff4f7f', '#ffcf3f', '#3fb8ff', '#7ac74f', '#b38cff', '#ff8f3f'], HEARTS = ['#ff4f7f', '#ff8fb3', '#e0335a'];
const bubble = (text, p, s = 1, ex = {}) => ({ text, p, s, r: ex.r || [0, 0, 0], w: ex.w ?? Math.max(0.7, Math.min(2.2, text.length * 0.075 + 0.35)), h: ex.h ?? 0.42, bg: ex.bg ?? '#ffffff', fg: ex.fg ?? '#2e211d', side: ex.side });
const qmarks = (f, f0, p, n = 3, col = '#ffcf3f') => { const out = []; for (let i = 0; i < n; i++) { const k = pop(f, f0 + i * 5, 8); if (k <= 0) continue; out.push({ type: 'qmark', p: [p[0] + (i - 1) * 0.28, p[1] + i % 2 * 0.15 + Math.sin(f * 0.15 + i) * 0.04, p[2]], r: [0, 0, Math.sin(f * 0.12 + i) * 0.3], s: 0.42 * k, c: [col, '#ff4f7f', '#3fb8ff'][i % 3] }); } return out; };

// ---------- screens: TV + 3D phone ----------
function sceneBg(g, w, h, top, bot) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
const tvDrama = (f, theEnd) => ({ key: 'drama' + (f >> 1) + (theEnd > 0 ? q(theEnd, 1) : ''), draw: (g, w, h) => {
  sceneBg(g, w, h, '#2a3f8a', '#5a6fc0'); g.fillStyle = '#1f2f6a'; for (let i = 0; i < 7; i++) g.fillRect(i * 150 - 20, 160 + (i % 3) * 40, 120, 400); g.fillStyle = '#ffd86a'; for (let i = 0; i < 30; i++) g.fillRect((i * 97) % w, 200 + (i * 53) % 200, 14, 18);
  g.save(); g.translate(400, 560); g.scale(0.5, 0.5); T.rick(g, T.KD.oppa, { expr: 'smile', R: 'staff', propR: 'umbrella' }); g.restore();
  g.save(); g.translate(560, 560); g.scale(0.48, 0.48); T.rick(g, T.KD.tvGirl, { expr: 'beam', L: 'hold' }); g.restore();
  g.strokeStyle = 'rgba(200,220,255,.7)'; g.lineWidth = 3; for (let i = 0; i < 70; i++) { const x = (i * 137 + f * 9) % w, y = (i * 71 + f * 23) % h; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y + 26); g.stroke(); }
  for (let i = 0; i < 6; i++) { const x = 480 + Math.sin(f * 0.1 + i) * 120, y = 140 - ((f * 2 + i * 40) % 140); g.fillStyle = '#ff6f9a'; g.font = '44px sans-serif'; g.fillText('♥', x, y + 60); }
  if (theEnd > 0) { g.save(); g.translate(w / 2, h / 2); g.scale(theEnd, theEnd); g.font = "74px 'Lilita One'"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#2e211d'; g.strokeText('THE END ♥', 0, 0); g.fillStyle = '#ffffff'; g.fillText('THE END ♥', 0, 0); g.restore(); }
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, h - 40, w, 40); g.fillStyle = '#fff'; g.font = "26px 'Lilita One'"; g.fillText('LOVE IN SEOUL · EP 16 · FINALE', 20, h - 12); } });
const tvUs = (f) => ({ key: 'us' + (f >> 1), draw: (g, w, h) => {
  sceneBg(g, w, h, '#ffc4dc', '#ffeaf2'); for (let i = 0; i < 5; i++) { g.fillStyle = '#7a5a4a'; g.fillRect(60 + i * 200, 200, 20, 260); g.fillStyle = i % 2 ? '#ff9fc0' : '#ffb7cf'; g.beginPath(); g.arc(70 + i * 200, 190, 90, 0, 7); g.fill(); }
  g.fillStyle = '#c9e7a8'; g.fillRect(0, 430, w, 90);
  const sw = Math.sin(f * 0.1) * 0.05; g.save(); g.translate(400, 560); g.rotate(sw); g.scale(0.5, 0.5); T.rick(g, T.KD.junho, { expr: 'beam', R: 'staff', propR: 'umbrella' }); g.restore();
  g.save(); g.translate(560, 560); g.rotate(-sw); g.scale(0.48, 0.48); T.rick(g, T.KD.haleyDay, { expr: 'smugsmile', L: 'hold' }); g.restore();
  for (let i = 0; i < 26; i++) { const x = (i * 131 + f * 3) % w, y = (i * 61 + f * 4) % h; g.fillStyle = i % 2 ? '#ff9fc0' : '#ffffff'; g.beginPath(); g.ellipse(x, y, 9, 5, i + f * 0.05, 0, 7); g.fill(); }
  g.font = "44px 'Lilita One'"; g.textAlign = 'center'; g.lineWidth = 10; g.strokeStyle = '#2e211d'; g.strokeText('LOVE IN SEOUL 2: US ♥', w / 2, 70); g.fillStyle = '#ff4f7f'; g.fillText('LOVE IN SEOUL 2: US ♥', w / 2, 70); g.textAlign = 'left'; } });
function appHeader(g, w, title = 'LoveLoop ♥') { sceneBg(g, w, 1000, '#fff0f6', '#ffe0ee'); g.fillStyle = '#ff4f7f'; g.fillRect(0, 0, w, 120); g.fillStyle = '#fff'; g.font = "60px 'Lilita One'"; g.textAlign = 'center'; g.fillText(title, w / 2, 82); g.textAlign = 'left'; }
const phoneLoc = (k) => ({ key: 'loc' + q(k, 1), draw: (g, w, h) => { appHeader(g, w); g.fillStyle = '#2e211d'; g.font = "54px 'Lilita One'"; g.fillText('Location', 40, 230); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(30, 270, w - 60, 140, 40); g.fill(); g.strokeStyle = '#2e211d'; g.lineWidth = 8; g.stroke(); g.fillStyle = k < 0.5 ? '#5b6070' : '#e0335a'; g.font = "70px 'Lilita One'"; g.fillText(k < 0.5 ? '📍 HOME' : '📍 KOREA', 60, 365); g.fillStyle = k < 0.5 ? '#c9ced8' : '#7ac74f'; g.beginPath(); g.roundRect(90, 520, 360, 140, 70); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(160 + k * 220, 590, 56, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#2e211d'; g.font = "46px 'Lilita One'"; g.textAlign = 'center'; g.fillText('SWITCH TO KOREA', w / 2, 760); g.textAlign = 'left'; } });
const phoneProfile = (gone) => ({ key: 'prof' + q(gone, 1), draw: (g, w, h) => { appHeader(g, w); g.fillStyle = gone > 0.5 ? '#c9ced8' : '#cdeeff'; g.beginPath(); g.roundRect(40, 160, w - 80, 560, 40); g.fill(); g.strokeStyle = '#2e211d'; g.lineWidth = 8; g.stroke();
  if (gone < 0.5) { g.save(); g.beginPath(); g.roundRect(40, 160, w - 80, 560, 40); g.clip(); g.translate(w / 2, 1180); g.scale(1.4, 1.4); T.rick(g, T.KD.junho, { expr: 'smile' }); g.restore(); g.fillStyle = '#2e211d'; g.font = "56px 'Lilita One'"; g.fillText('Jun-ho, 27', 60, 800); g.font = "40px 'Lilita One'"; g.fillStyle = '#5b6070'; g.fillText('📍 Seoul · online', 60, 860); }
  else { g.fillStyle = '#9aa1ad'; g.beginPath(); g.arc(w / 2, 380, 110, 0, 7); g.fill(); g.beginPath(); g.ellipse(w / 2, 650, 190, 150, 0, Math.PI, 0); g.fill(); g.fillStyle = '#ffffff'; g.font = "150px 'Lilita One'"; g.textAlign = 'center'; g.fillText('?', w / 2, 430); g.fillStyle = '#5b6070'; g.font = "40px 'Lilita One'"; g.fillText('User not found', w / 2, 800); g.fillText('0 matches', w / 2, 860); g.textAlign = 'left'; } } });

// =====================================================================================
// SHOTS
// =====================================================================================
const HAL0 = [1.35, 0, 1.55], HALW = [1.85, 0, 0.95], JUN_H = [1.75, 0, -1.3];
const JUN_A = [0.55, 0, -6.0];
const SEAT = B(...BED.seat);
const S = [];
const shot = (o) => { S.push(o); return o; };

// ---- 1. HOOK (0-137): bubble bonks the wall; crane over to him; side view: 1 metre apart ----
function hookBuild(f) {
    const A_ = [], fx = [], objs = {};
    const walkT = ramp(f, 64, 92), hp = lerp3(HAL0, HALW, sm(walkT));
    A_.push(ch(f, 'haleyDay', { expr: sched(f, [[0, 'smile'], [18, 'shock'], [27, 'nervous'], [44, 'stern'], [70, 'think'], [100, 'smile'], [121, 'shock'], [128, 'nervous']]), R: f < 60 ? 'holdUp' : f > 112 ? 'hip' : 'hold', propR: f < 112 ? 'smartphone' : null, L: f > 112 ? 'up' : 'hang', walk: win(f, 64, 92) ? walkPh(f) : null, headTilt: f > 18 && f < 30 ? -8 : 0, look: f > 104 ? -0.6 : 0 }, hp, { seed: 3 }));
    A_.push(ch(f, 'junho', { expr: sched(f, [[0, 'smile'], [52, 'grin'], [64, 'shock'], [72, 'nervous'], [84, 'think'], [104, 'smile'], [121, 'shock'], [128, 'think']]), R: f < 112 ? 'holdUp' : 'chin', propR: f < 112 ? 'smartphone' : null, L: f > 112 ? 'up' : 'hang', headTilt: f > 64 && f < 76 ? 8 : 0, look: f > 104 ? 0.6 : 0 }, JUN_H, { seed: 5, flip: true }));
    // her bubble: flies into the wall and bonks (f0-18), bounces back and drops
    if (f < 60) { const t = f / 18; let p; if (f <= 18) p = lerp3([1.42, 0.95, 1.45], [1.2, 1.75, 0.42], sm(t)); else { const u = (f - 18) / 30; p = [1.2 + u * 0.6, 1.75 + u * 1.2 - 4.9 * u * u * 1.4, 0.42 + u * 0.9]; }
      fx.push(bubble('Hi! 👋', p, 0.9, { r: [0, 0.4, f > 18 ? (f - 18) * 0.12 : 0], bg: '#ff8fb3', fg: '#ffffff', side: '#ff6f9a' })); }
    fx.push(...burst(f, 18, { n: 10, type: 'spark', p: [1.2, 1.75, 0.45], spread: [2, 2, 1.5], up: 0.5, s: 0.08, cols: ['#ffe14f', '#ffffff'], g: 3, life: 0.6, glow: true }));
    // his bubble on the Seoul side (f50-64 bonk)
    if (f > 48 && f < 100) { let p; if (f <= 64) p = lerp3([1.9, 1.0, -1.15], [1.8, 1.85, -0.45], sm((f - 48) / 16)); else { const u = (f - 64) / 30; p = [1.8 + u * 0.4, 1.85 + u * 1.0 - 6 * u * u, -0.45 - u * 1.4]; }
      fx.push(bubble('안녕! 👋', p, 0.9, { r: [0, 2.8, f > 64 ? -(f - 64) * 0.12 : 0], bg: '#8fd0ff', fg: '#ffffff', side: '#5fb0ef' })); }
    fx.push(...burst(f, 64, { n: 10, type: 'spark', p: [1.8, 1.85, -0.45], spread: [2, 2, 1.5], up: 0.5, s: 0.08, cols: ['#ffe14f', '#ffffff'], g: 3, life: 0.6, glow: true }));
    // tape measure over the wall + signs (aerial diagram)
    const tl = clamp((f - 104) / 16); objs.tape = { v: f > 100, p: [1.8, 3.15, -0.7] }; objs.tapeStrip = { s: [1, 1, Math.max(0.01, tl * 1.7)], p: [0, 0, 0.97 - tl * 0.85] };
    const ds = pop(f, 121, 10); objs.distSign = { v: ds > 0, s: ds, p: [1.8, 4.0, 0.1], r: [0, -0.36, Math.sin(f * 0.1) * 0.05] };
    const dx = pop(f, 127, 8); objs.distX = { v: dx > 0, s: dx, p: [1.85, 3.5, 0.18], r: [0, -0.36, -0.12] };
    fx.push(...fall(f, { n: 26, type: 'petal', box: [[-4, 0, -3], [5, 4.5, 4]], cols: PETAL, speed: 0.016, s: 0.08 }));
    return { actors: A_, fx, objs };
}
// ---- 1a. HOOK (0-47): her "Hi!" bonks the letter wall ----
shot({ id: 'hook', a: 0, b: 47, sets: ['seoul'], light: 'park',
  keys: [
    { f: 0, pos: [2.3, 1.15, 3.2], look: [1.2, 1.05, 1.3], fov: 38 },
    { f: 15, pos: [3.4, 1.65, 4.1], look: [0.8, 1.5, 0.6], fov: 44, ease: 'easeOut', roll: 2 },
    { f: 40, pos: [3.6, 1.9, 3.8], look: [0.7, 1.6, 0.5], fov: 43, roll: -1 },
    { f: 52, pos: [3.4, 3.2, 3.2], look: [0.6, 2.6, 0.2], fov: 44, roll: 2 },
  ],
  focus: (f) => [1.3, 1.1, 1.5], cinf: 5, build: hookBuild });
// ---- 1b. (48-99): his side of the wall: his "안녕!" bonks too ----
shot({ id: 'hookB', a: 48, b: 99, sets: ['seoul'], light: 'alley', mix: 7,
  keys: [
    { f: 41, pos: [3.2, 2.8, -4.8], look: [1.75, 1.6, -0.8], fov: 46, roll: -2 },
    { f: 60, pos: [2.9, 1.45, -3.8], look: [1.75, 1.3, -0.9], fov: 44, ease: 'easeOut', roll: 1 },
    { f: 84, pos: [2.7, 1.42, -3.55], look: [1.75, 1.3, -0.95], fov: 42, roll: -1 },
    { f: 104, pos: [2.6, 1.42, -3.35], look: [1.75, 1.28, -1.0], fov: 40, roll: 1 },
  ],
  focus: (f) => [1.75, 1.2, -1.3], cinf: 5, build: hookBuild });
// ---- 1c. (100-137): "nothing to do with distance": aerial diagram, 2 metres apart ----
shot({ id: 'hookC', a: 100, b: 137, sets: ['seoul'], light: 'park', mix: 6,
  keys: [
    { f: 94, pos: [0.2, 2.7, 4.3], look: [1.8, 1.6, -0.2], fov: 44, roll: -2 },
    { f: 118, pos: [-0.1, 3.0, 4.9], look: [1.8, 2.1, -0.2], fov: 44, ease: 'easeOut', roll: 1 },
    { f: 145, pos: [-0.3, 3.2, 5.3], look: [1.8, 2.2, -0.2], fov: 44, roll: -1 },
  ],
  focus: (f) => [1.8, 1.1, -0.2], cinf: 3, xray: (f) => sm(ramp(f, 100, 110)), build: hookBuild });

// ---- 2. MIDNIGHT (138-216): clock hits 12 -> pull back to Haley in bed crying at the drama finale ----
const midnight = shot({ id: 'midnight', a: 138, b: 198, sets: ['bed'], light: 'night', mix: 8,
  keys: [
    { f: 130, pos: B(-0.15, 1.9, 0.1), look: B(-0.35, 2.08, -2.44), fov: 38 },
    { f: 156, pos: B(-0.2, 1.95, -0.25), look: B(-0.35, 2.08, -2.44), fov: 36, roll: -2 },
    { f: 172, pos: B(0.5, 1.6, 1.55), look: B(-1.45, 1.05, -1.3), fov: 46, ease: 'easeOut', roll: 2 },
    { f: 186, pos: B(0.0, 1.35, 0.9), look: B(2.7, 1.12, 0.1), fov: 34, ease: 'easeOut' },
    { f: 205, pos: B(0.25, 1.28, 0.7), look: B(2.7, 1.12, 0.1), fov: 30, roll: -2 },
  ],
  focus: (f) => (f < 162 ? B(-0.35, 2.1, -2.44) : f < 200 && f > 180 ? B(2.7, 1.12, 0.1) : SEAT), cinf: 7,
  build(f) {
    const A_ = [], fx = [], objs = {};
    const cry = f > 196;
    A_.push(ch(f, 'haley', { pose: 'sit', expr: sched(f, [[0, 'sleepy'], [168, 'smile'], [196, 'beam'], [204, 'nervous'], [210, 'beam']]), L: 'hold', propL: 'remote', R: cry ? armT('hang', 'mouth', ramp(f, 196, 204)) : 'hang', propR: cry ? 'tissue' : null, headTilt: cry ? 6 * Math.sin(f * 0.6) : 0 }, SEAT, { seed: 3 }));
    // clock: hands sweep to midnight on "midnight"
    const k = sm(ramp(f, 138, 160)); const mins = lerp(-12, 0, k);
    objs.clockM = { r: [0, 0, -mins / 60 * Math.PI * 2] }; objs.clockH = { r: [0, 0, -(mins / 60) / 12 * Math.PI * 2] }; objs.clockS = { r: [0, 0, -f * 0.21] };
    if (f >= 158) fx.push(...burst(f, 158, { n: 12, type: 'spark', p: B(-0.35, 2.1, -2.3), spread: [1.6, 1.4, 0.8], up: 0.2, s: 0.06, cols: ['#ffe14f', '#ffffff', '#ff9fc0'], g: 1, life: 0.8, glow: true }));
    // tears + tissues
    if (cry) { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const t = ((f - 196 + i * 5) % 15) / 15; fx.push({ type: 'drop', p: add3(SEAT, [s * 0.13 + s * t * 0.1, 1.15 + t * 0.1 - t * t * 0.5, 0.15]), s: 0.05, c: '#8fd0f5' }); } fx.push(...burst(f, 205, { n: 5, type: 'puff', p: add3(SEAT, [0.25, 0.9, 0.2]), spread: [2, 1.5, 1.5], up: 1.5, s: 0.13, cols: ['#ffffff'], g: 3, life: 1 })); }
    objs.cat = { r: [0, 0.3, 0] }; objs.translator = { v: false };
    return { actors: A_, fx, objs, tv: tvDrama(f, f >= 196 ? pop(f, 196, 10) : 0) };
  } });

shot({ id: 'cry', a: 199, b: 216, sets: ['bed'], light: 'night', mix: 6,
  keys: [
    { f: 193, pos: B(0.5, 1.55, 1.5), look: B(-1.6, 1.05, -1.25), fov: 44 },
    { f: 216, pos: B(-0.1, 1.42, 0.95), look: B(-1.6, 1.0, -1.25), fov: 38, roll: -1 },
  ],
  focus: (f) => SEAT, cinf: 6, build: (f) => midnight.build(f) });

// ---- 3. SWITCH (217-295): she lifts the phone, camera pushes into the screen -> app space: pin flies to KOREA ----
const KOREA = { lat: 36.5, lon: 127.8 }, HOME = { lat: 40, lon: -98 };
const geo = (lat, lon, r) => { const u = (lon + 180) / 360, v = (90 - lat) / 180, ph = u * Math.PI * 2, th = v * Math.PI; return [-r * Math.cos(ph) * Math.sin(th), r * Math.cos(th), r * Math.sin(ph) * Math.sin(th)]; };
const globeRot = (lon) => Math.PI / 2 - ((lon + 180) / 360) * Math.PI * 2;
const sw = shot({ id: 'switch', a: 217, b: 236, sets: ['bed'], light: 'night', mix: 6,
  keys: [
    { f: 217, pos: B(0.1, 1.45, 1.1), look: B(-1.6, 1.0, -1.15), fov: 42 },
    { f: 240, pos: B(-0.4, 1.35, 0.5), look: B(-1.45, 1.0, -1.05), fov: 40, roll: -2 },
  ],
  focus: (f) => SEAT, cinf: 5,
  build(f) {
    const A_ = [], fx = [], objs = {};
    A_.push(ch(f, 'haley', { pose: 'sit', expr: sched(f, [[0, 'beam'], [222, 'smirk'], [236, 'grin']]), R: armT('hang', 'holdUp', ramp(f, 217, 228)), propR: 'smartphone', L: 'hang' }, SEAT, { seed: 3 }));
    const ph = { p: add3(SEAT, [0.4, 0.42, 0.32]), r: [-0.1, 0.33, 0], s: 0.55 * sm(ramp(f, 222, 234)) + 0.01, ...phoneLoc(sm(ramp(f, 236, 246))) };
    objs.translator = { v: false };
    return { actors: A_, fx, objs, phone: ph, tv: tvDrama(f, 1) };
  } });
shot({ id: 'phoneSw', a: 237, b: 251, sets: ['bed'], light: 'night', mix: 6,
  keys: [
    { f: 231, pos: B(-1.17, 1.06, -0.28), look: B(-1.35, 1.02, -0.93), fov: 34, roll: 2 },
    { f: 251, pos: B(-1.25, 1.04, -0.52), look: B(-1.35, 1.02, -0.93), fov: 30, roll: -1 },
  ],
  focus: (f) => B(-1.35, 1.02, -0.93), cinf: 5, build: (f) => sw.build(f) });
shot({ id: 'globe', a: 252, b: 295, sets: ['app'], light: 'app', mix: 8,
  keys: [
    { f: 244, pos: A(0.4, 3.6, 6.6), look: A(0, 2.9, -2.2), fov: 42 },
    { f: 262, pos: A(1.0, 3.8, 5.8), look: A(0.1, 3.0, -2.0), fov: 42 },
    { f: 276, pos: A(1.3, 3.9, 3.7), look: A(0.3, 3.2, -1.1), fov: 40, ease: 'easeOut', roll: -3 },
    { f: 300, pos: A(1.4, 4.0, 3.4), look: A(0.3, 3.2, -1.1), fov: 40, roll: 1 },
  ],
  focus: (f) => A(0, 2.6, -1), cinf: 5,
  build(f) {
    const objs = {}, fx = [];
    const k = sm(ramp(f, 250, 269)), lon = lerp(HOME.lon, KOREA.lon + 360 * 0, k), lat = lerp(HOME.lat, KOREA.lat, k);
    const rot = lerp(globeRot(HOME.lon), globeRot(KOREA.lon) - Math.PI * 2 * 0, k);
    const alt = 1.7 + Math.sin(k * Math.PI) * 0.5, p = geo(lat, lon, alt), n = geo(lat, lon, 1).map((v) => v);
    objs.globeMesh = { r: [0, rot, 0] }; objs.youPin = { p: geo(lat, lon, alt - 0.02), s: 1.6 };
    // pin lives in the globe group: rotate its position with the mesh rotation
    const c = Math.cos(rot), s = Math.sin(rot), pp = objs.youPin.p; objs.youPin.p = [pp[0] * c + pp[2] * s, pp[1], -pp[0] * s + pp[2] * c];
    const nn = [n[0] * c + n[2] * s, n[1], -n[0] * s + n[2] * c]; objs.youPin.r = [Math.atan2(nn[2], nn[1]), 0, -Math.asin(clamp(nn[0], -1, 1))]; objs.youPin.s = 1.15;
    objs.globeRing = { r: [1.2, 0, f * 0.03] };
    const sw = f >= 270; objs.locOld = { v: !sw, r: [0, -0.4, 0] }; objs.locCard = { v: sw, s: pop(f, 270, 9), r: [0, -0.4, 0] };
    objs.matchSign = { v: false }; objs.frameYou = { v: false }; objs.frameHim = { v: false }; objs.timerSign = { v: false };
    fx.push(...burst(f, 269, { n: 16, type: 'spark', p: A(0.2, 3.3, -0.6), spread: [3, 2.5, 2], up: 0.5, s: 0.09, cols: ['#ffe14f', '#ffffff', '#ff8fb3'], g: 1.5, life: 0.9, glow: true }));
    fx.push(...burst(f, 271, { n: 8, type: 'heart', p: A(0.2, 3.3, -0.6), spread: [2.5, 2, 1.5], up: 1.2, s: 0.18, cols: HEARTS, g: 2, life: 1.0 }));
    return { actors: [], fx, objs };
  } });

// ---- 4. MATCH (296-340): +10 MIN, IT'S A MATCH: frames slam together ----
shot({ id: 'match', a: 296, b: 340, sets: ['app'], light: 'app', mix: 6,
  keys: [
    { f: 296, pos: A(1.4, 4.0, 3.4), look: A(0.3, 3.2, -1.1), fov: 40 },
    { f: 306, pos: A(-0.9, 3.9, 4.4), look: A(-1.3, 3.9, -0.4), fov: 44, ease: 'easeOut', roll: 3 },
    { f: 322, pos: A(-0.8, 3.8, 4.6), look: A(-1.2, 3.85, -0.4), fov: 44, roll: 1 },
    { f: 332, pos: A(0, 3.6, 5.8), look: A(0, 3.6, 0), fov: 46, ease: 'easeOut', roll: -2 },
    { f: 348, pos: A(0.15, 3.5, 5.2), look: A(0.1, 3.5, 0), fov: 44, roll: 0 },
  ],
  focus: (f) => A(0, 3.5, 0), cinf: 5,
  build(f) {
    const objs = {}, fx = [];
    objs.globeMesh = { r: [0, globeRot(KOREA.lon) + (f - 296) * 0.01, 0] }; objs.globeRing = { r: [1.2, 0, f * 0.09] };
    const pk = geo(KOREA.lat, KOREA.lon, 1.7), rot = globeRot(KOREA.lon) + (f - 296) * 0.01, c = Math.cos(rot), s = Math.sin(rot); objs.youPin = { p: [pk[0] * c + pk[2] * s, pk[1], -pk[0] * s + pk[2] * c], r: [0, 0, 0], s: 1.15 };
    const nn = objs.youPin.p.map((v) => v / 1.7); objs.youPin.r = [Math.atan2(nn[2], nn[1]), 0, -Math.asin(clamp(nn[0], -1, 1))];
    objs.locCard = { v: true, r: [0, -0.4, 0] }; objs.locOld = { v: false };
    const tk = pop(f, 298, 8); objs.timerSign = { v: tk > 0 && f < 330, s: tk, p: [-1.3, 3.9, -0.4], r: [0, 0.3, Math.sin(f * 0.3) * 0.1] };
    // frames fly in from the sides and clash on "match" (f328)
    const fk = eo(ramp(f, 318, 329)); objs.frameYou = { v: f > 316, p: [lerp(-3.4, -0.58, fk), 3.3, 0], r: [0, 0.25, lerp(-0.6, -0.08, fk)] }; objs.frameHim = { v: f > 316, p: [lerp(3.4, 0.58, fk), 3.3, 0], r: [0, -0.25, lerp(0.6, 0.08, fk)] };
    const mk = pop(f, 326, 9); objs.matchSign = { v: mk > 0, s: mk, p: [0, 4.6, 0.2], r: [0, 0, Math.sin(f * 0.2) * 0.04] };
    fx.push(...burst(f, 329, { n: 18, type: 'heart', p: A(0, 3.3, 0.3), spread: [5, 3, 3], up: 1.5, s: 0.2, cols: HEARTS, g: 2.5, life: 1.1 }));
    fx.push(...burst(f, 329, { n: 20, type: 'confetti', p: A(0, 3.6, 0.3), spread: [5, 3, 3], up: 2, s: 0.08, cols: CONF, g: 3, life: 1.1 }));
    if (f > 300 && f < 328) { const t = (f - 300) / 28; for (let i = 0; i < 4; i++) fx.push({ type: 'ring', p: A(-1.3, 3.9, -0.45), r: [0, 0.3, 0], s: 0.6 + ((t * 3 + i * 0.25) % 1) * 1.2, c: '#ffcf3f', glow: true }); }
    return { actors: [], fx, objs };
  } });

// ---- 5. SWEET POLITE GUY (341-405): push through his photo into the Seoul alley: he bows, types "How was your day?" ----
shot({ id: 'junho', a: 341, b: 405, sets: ['seoul'], light: 'alley', mix: 8,
  keys: [
    { f: 333, pos: [0.9, 1.15, -4.3], look: [0.55, 1.12, -6.0], fov: 34 },
    { f: 350, pos: [1.2, 1.25, -3.7], look: [0.45, 1.05, -6.0], fov: 40, roll: 2 },
    { f: 362, pos: [1.9, 1.5, -2.9], look: [0.0, 1.05, -6.4], fov: 46, ease: 'easeOut', roll: -1 },
    { f: 380, pos: [1.6, 1.4, -3.4], look: [0.3, 1.2, -6.2], fov: 42 },
    { f: 392, pos: [1.5, 1.7, -3.3], look: [0.6, 1.65, -5.6], fov: 46, ease: 'easeOut', roll: 2 },
    { f: 412, pos: [1.4, 2.0, -2.9], look: [0.5, 1.95, -5.0], fov: 46, roll: -2 },
  ],
  focus: (f) => (f < 388 ? [0.55, 1.1, -6] : [0.55, 1.9, -5.4]), cinf: 6,
  build(f) {
    const A_ = [], fx = [], objs = {};
    const bow = f > 350 && f < 372 ? Math.sin(clamp((f - 350) / 22) * Math.PI) * 32 : 0;
    A_.push(ch(f, 'junho', { expr: sched(f, [[0, 'smile'], [352, 'beam'], [372, 'smile'], [384, 'grin'], [396, 'beam']]), bend: Math.round(bow), R: f < 372 ? 'hang' : armT('hang', 'holdUp', ramp(f, 372, 380)), propR: f < 372 ? null : 'smartphone', L: f > 342 && f < 350 ? 'wave' : 'hang' }, JUN_A, { seed: 5 }));
    A_.push(ch(f, 'ajumma', { expr: sched(f, [[0, 'smile'], [356, 'laugh'], [380, 'grin']]), R: f > 354 && f < 380 ? 'wave' : 'hang', L: 'hold' }, [-2.25, 0, -7.95], { seed: 9 }));
    A_.push(ch(f, 'rider', { pose: 'sit', expr: 'smile' }, [lerp(-1.4, 1.6, ramp(f, 341, 405)) + 0, 0.62, -13 + (f - 341) * 0.06], { seed: 12 }));
    A_.push(ch(f, 'girlA', { expr: 'smile', R: 'hold', propR: 'smartphone', walk: walkPh(f) }, [2.6, 0, -9 + (f - 341) * 0.025], { seed: 14 }));
    objs.scooter = { p: [lerp(-1.4, 1.6, ramp(f, 341, 405)), 0, -13 + (f - 341) * 0.06], r: [0, -Math.PI / 2 + 0.3, 0] };
    // steam from the tteokbokki pan
    for (let i = 0; i < 6; i++) { const t = ((f * 0.02 + i / 6) % 1); fx.push({ type: 'puff', p: [-2.55 + Math.sin(t * 6 + i) * 0.1, 1.3 + t * 1.2, -7.2], s: 0.08 + t * 0.12, c: '#ffffff', r: [t, i, 0] }); }
    // "How was your day?" bubble pops from his phone (f376) and flies up toward the camera
    if (f >= 376) { const k = pop(f, 376, 8), u = clamp((f - 388) / 20); fx.push(bubble('How was your day? ☀️', lerp3([0.85, 1.75, -5.7], [0.35, 2.45, -4.2], sm(u)), 0.75 * k, { r: [0, 0.1, Math.sin(f * 0.2) * 0.05], bg: '#8fd0ff', fg: '#ffffff', side: '#5fb0ef' })); }
    fx.push(...burst(f, 352, { n: 8, type: 'heart', p: [0.55, 1.4, -5.9], spread: [1.2, 1, 0.6], up: 1, s: 0.08, cols: HEARTS, g: 1, life: 1 }));
    fx.push(...fall(f, { n: 14, type: 'petal', box: [[-3, 0, -9], [3, 4, -2]], cols: PETAL, speed: 0.014, s: 0.07 }));
    objs.network = { v: false }; objs.billboard0 = { r: [0, 0, 0], s: [1, 1, 0.02] }; objs.billboard1 = { s: [1, 1, 0.02] }; objs.billboard2 = { s: [1, 1, 0.02] }; objs.neverSign = { v: false };
    return { actors: A_, fx, objs };
  } });

// ---- 6. LAUGH (406-460): the bubble lands on her phone; she laughs and falls back on the bed ----
shot({ id: 'laugh', a: 406, b: 460, sets: ['bed'], light: 'night', mix: 8,
  keys: [
    { f: 398, pos: B(-1.2, 1.6, 0.4), look: B(-1.6, 1.3, -1.1), fov: 40 },
    { f: 418, pos: B(-0.6, 1.5, 0.9), look: B(-1.65, 1.05, -1.2), fov: 44, roll: 2 },
    { f: 430, pos: B(0.4, 1.7, 1.6), look: B(-1.5, 0.9, -1.0), fov: 48, ease: 'easeOut', roll: -3 },
    { f: 470, pos: B(0.1, 1.6, 1.3), look: B(-1.5, 0.95, -1.1), fov: 46, roll: 1 },
  ],
  focus: (f) => SEAT, cinf: 6,
  build(f) {
    const A_ = [], fx = [], objs = {};
    const fallB = sm(ramp(f, 428, 442)), kick = f > 440;
    A_.push(ch(f, 'haley', { pose: 'sit', expr: sched(f, [[0, 'smile'], [416, 'grin'], [421, 'laugh'], [430, 'beam'], [436, 'laugh'], [446, 'beam'], [452, 'laugh']]), R: 'holdUp', propR: 'smartphone', L: f > 421 ? armT('hang', 'up', ramp(f, 421, 428)) : 'hang', headTilt: f > 421 ? 8 * Math.sin(f * 0.5) : 0, walk: kick ? walkPh(f, 0.25) : null }, add3(SEAT, [0, 0, 0]), { seed: 3, roll: -fallB * 0.42 }));
    // bubble arrives from above and lands on her phone
    if (f < 420) { const u = sm(ramp(f, 400, 416)); fx.push(bubble('How was your day? ☀️', lerp3(B(-1.0, 2.4, -0.2), B(-1.5, 1.55, -1.0), u), 0.62, { bg: '#8fd0ff', fg: '#ffffff', side: '#5fb0ef' })); }
    else if (f < 445) fx.push(bubble('I ate kimchi... for breakfast 🥬', B(-1.45, 1.75 + (f - 420) * 0.004, -0.95), 0.55 * pop(f, 420, 6), { bg: '#8fd0ff', fg: '#ffffff', side: '#5fb0ef' }));
    // laugh: "HA" cards bursting out, cat startled, bear bounces
    for (let i = 0; i < 3; i++) { const t0 = 423 + i * 7, k = pop(f, t0, 6); if (k > 0 && f < t0 + 22) fx.push({ text: 'HA', type: 'card', p: add3(SEAT, [-0.35 + i * 0.35, 1.45 + (f - t0) * 0.015, 0.1]), s: k * 0.6, w: 0.5, h: 0.3, bg: '#ffcf3f', fg: '#e0335a', r: [0, 0, (i - 1) * 0.3] }); }
    const jump = f > 424 && f < 444 ? Math.sin((f - 424) / 20 * Math.PI) * 0.45 : 0; objs.cat = { dp: [0, jump, 0], r: [0, 0.3 + jump * 2, 0] };
    objs.bear = { dp: [0, Math.abs(Math.sin(f * 0.4)) * (f > 430 ? 0.1 : 0), 0] };
    objs.translator = { v: false };
    if (f > 424) fx.push(...burst(f, 425, { n: 6, type: 'spark', p: B(-1.3, 1.05, -0.4), spread: [1.5, 1, 1], up: 1, s: 0.06, cols: ['#ffe14f'], g: 2, life: 0.6, glow: true }));
    return { actors: A_, fx, objs, tv: tvDrama(f, 0) };
  } });

// ---- 7. MOVIE (461-512): the TV now shows the two of them as the drama couple; petals drift in the room ----
shot({ id: 'movie', a: 461, b: 512, sets: ['bed'], light: 'night', mix: 6,
  keys: [
    { f: 461, pos: B(-0.2, 1.4, 1.2), look: B(-1.6, 1.0, -1.2), fov: 44 },
    { f: 476, pos: B(-0.6, 1.35, 1.1), look: B(2.7, 1.15, 0.1), fov: 40, ease: 'easeOut', roll: 2 },
    { f: 498, pos: B(0.6, 1.2, 0.6), look: B(2.7, 1.13, 0.1), fov: 34, roll: -1 },
    { f: 520, pos: B(1.0, 1.18, 0.35), look: B(2.7, 1.12, 0.1), fov: 30, roll: 1 },
  ],
  focus: (f) => (f < 470 ? SEAT : B(2.7, 1.12, 0.1)), cinf: 6,
  build(f) {
    const A_ = [], fx = [], objs = {};
    A_.push(ch(f, 'haley', { pose: 'sit', expr: sched(f, [[0, 'beam'], [470, 'smugsmile'], [490, 'beam']]), R: 'hold', L: 'hold', headTilt: 10 * Math.sin(f * 0.08) }, SEAT, { seed: 3, roll: 0.05 * Math.sin(f * 0.08) }));
    fx.push(...fall(f, { n: 26, type: 'petal', box: [B(-2.5, 0.2, -2.2), B(2.5, 2.6, 1.2)], cols: PETAL, speed: 0.012, s: 0.06 }));
    fx.push(...burst(f, 497, { n: 12, type: 'heart', p: B(2.55, 1.6, 0.1), spread: [1, 2, 2.4], up: 1, s: 0.12, cols: HEARTS, g: 0.6, life: 1.2 }));
    objs.translator = { v: false }; objs.cat = { r: [0, 0.3, 0] };
    return { actors: A_, fx, objs, tv: tvUs(f) };
  } });

// ---- 8. TRANSLATE (513-587): his joke goes into the TRANSLATE machine and comes out a tangled knot ----
shot({ id: 'translate', a: 513, b: 587, sets: ['bed'], light: 'night', mix: 6,
  keys: [
    { f: 507, pos: B(0.6, 1.4, 1.5), look: B(-0.9, 0.8, -0.8), fov: 46 },
    { f: 528, pos: B(0.4, 1.35, 1.3), look: B(-0.8, 0.8, -0.8), fov: 44, roll: 2 },
    { f: 540, pos: B(1.2, 1.9, 1.9), look: B(-0.45, 0.75, -0.55), fov: 42, ease: 'easeOut', roll: -2 },
    { f: 556, pos: B(1.05, 1.8, 1.75), look: B(-0.45, 0.62, -0.55), fov: 40 },
    { f: 566, pos: B(0.5, 1.5, 1.4), look: B(-1.2, 0.95, -1.0), fov: 46, ease: 'easeOut', roll: 2 },
    { f: 594, pos: B(0.3, 1.45, 1.2), look: B(-1.3, 1.0, -1.1), fov: 44, roll: -1 },
  ],
  focus: (f) => (f < 560 ? B(-0.45, 0.8, -0.55) : SEAT), cinf: 6,
  build(f) {
    const A_ = [], fx = [], objs = {};
    A_.push(ch(f, 'haley', { pose: 'sit', expr: sched(f, [[0, 'smile'], [531, 'grin'], [552, 'shock'], [560, 'think'], [570, 'nervous'], [578, 'think']]), R: f < 556 ? 'holdUp' : 'hold', propR: f < 556 ? 'smartphone' : null, L: f > 556 ? 'hold' : 'hang', headTilt: f > 560 ? -10 : 0 }, SEAT, { seed: 3 }));
    const mk = pop(f, 513, 10); objs.translator = { v: true, s: mk };
    const shake = f > 545 && f < 558 ? Math.sin(f * 2.1) * 0.025 : 0; objs.translator.dp = [shake, Math.abs(shake), 0];
    OBJ_GEARS(objs, f);
    // joke bubble into the hopper
    if (f >= 520 && f < 548) { const u = sm(ramp(f, 524, 546)); fx.push(bubble('😂 김치 joke!', lerp3(B(-1.35, 1.7, -0.9), B(-0.45, 1.05, -0.55), u), 0.55 * (1 - u * 0.7), { r: [0, 0, u * 2], bg: '#8fd0ff', fg: '#ffffff', side: '#5fb0ef' })); }
    // tangled knot of letters out of the chute -> into her hands
    if (f >= 552) { const u = sm(ramp(f, 552, 566)); const p = lerp3(B(-0.05, 0.25, -0.45), add3(SEAT, [0.12, 0.62, 0.25]), u); p[1] += Math.sin(u * Math.PI) * 0.6;
      fx.push({ type: 'knot', p, r: [f * 0.05, f * 0.08, 0], s: 0.5, c: '#ff4f7f' });
      const R = rnd(7); for (let i = 0; i < 8; i++) fx.push({ text: 'ㅋAㄱ?뭐Zㅎ!'[i], type: 'icon', p: add3(p, [(R() - 0.5) * 0.4, (R() - 0.5) * 0.4, (R() - 0.5) * 0.3]), s: 0.55, w: 0.2, h: 0.2, bg: ['#ffcf3f', '#8fd0ff', '#ff8fb3', '#7ac74f'][i % 4], fg: '#2e211d', r: [R() * 2, R() * 2 + f * 0.05, R()], font: "'WenQuanYi Zen Hei', 'Lilita One'" }); }
    fx.push(...burst(f, 553, { n: 10, type: 'puff', p: B(-0.1, 0.3, -0.4), spread: [1.4, 1, 1.2], up: 1, s: 0.1, cols: ['#ffffff'], g: 1, life: 0.8 }));
    fx.push(...qmarks(f, 566, add3(SEAT, [0, 1.65, 0.1]), 3));
    objs.cat = { r: [0, 0.3 + Math.sin(f * 0.1) * 0.2, 0] };
    return { actors: A_, fx, objs, tv: tvUs(f) };
  } });
function OBJ_GEARS(objs, f) { /* gears spin via the world animator below */ objs._gears = f; }

// ---- 9. INSTA (588-700): her "What's your Insta?" bubble flies out the window -> Seoul: app billboards light up ----
shot({ id: 'insta', a: 588, b: 624, sets: ['bed'], light: 'night', mix: 6,
  track: (f) => { const u = sm(ramp(f, 600, 626)); const p = lerp3(B(-1.4, 1.5, -0.95), B(1.4, 1.75, -3.2), u); p[1] += Math.sin(u * Math.PI) * 0.4; return { p, w: 0.75 * ramp(f, 596, 604) }; },
  keys: [
    { f: 588, pos: B(0.2, 1.45, 1.25), look: B(-1.4, 1.05, -1.1), fov: 42 },
    { f: 600, pos: B(-0.3, 1.5, 0.6), look: B(-1.0, 1.4, -1.4), fov: 42, ease: 'easeOut', roll: -2 },
    { f: 622, pos: B(0.9, 1.7, -0.6), look: B(1.4, 1.7, -2.6), fov: 46, roll: 3 },
    { f: 632, pos: B(1.3, 1.75, -1.6), look: B(1.4, 1.75, -3.5), fov: 48, roll: 2 },
  ],
  focus: (f) => (f < 606 ? SEAT : B(1.4, 1.7, -2.5)), cinf: 6,
  build(f) {
    const A_ = [], fx = [], objs = {};
    A_.push(ch(f, 'haley', { pose: 'sit', expr: sched(f, [[0, 'smile'], [594, 'smirk'], [608, 'grin']]), R: 'holdUp', propR: 'smartphone', L: 'hang' }, SEAT, { seed: 3 }));
    const u = sm(ramp(f, 600, 626)); const p = lerp3(B(-1.4, 1.5, -0.95), B(1.4, 1.75, -3.2), u); p[1] += Math.sin(u * Math.PI) * 0.4;
    fx.push(bubble("What's your Insta? 📸", p, 0.6 * pop(f, 594, 7), { bg: '#ff8fb3', fg: '#ffffff', side: '#ff6f9a', r: [0, -0.3, Math.sin(f * 0.3) * 0.08] }));
    objs.translator = { v: false };
    return { actors: A_, fx, objs, tv: tvUs(f) };
  } });
shot({ id: 'apps', a: 625, b: 700, sets: ['seoul'], light: 'alley', mix: 8,
  keys: [
    { f: 617, pos: [0.4, 2.3, -2.2], look: [0.5, 1.6, -5.8], fov: 46 },
    { f: 640, pos: [1.1, 1.5, -3.4], look: [0.5, 1.1, -6.0], fov: 42, roll: 2 },
    { f: 652, pos: [1.8, 2.2, -3.5], look: [-3.2, 5.6, -11.5], fov: 50, ease: 'easeOut', roll: -3 },
    { f: 672, pos: [2.0, 2.6, -5.5], look: [-3.4, 5.4, -14.8], fov: 48, roll: -1 },
    { f: 690, pos: [-1.2, 2.8, -7.0], look: [3.4, 6.2, -15.5], fov: 50, ease: 'easeOut', roll: 2 },
    { f: 712, pos: [-1.4, 3.0, -7.6], look: [3.4, 6.4, -16.0], fov: 50, roll: 0 },
  ],
  focus: (f) => (f < 648 ? [0.55, 1.1, -6] : [-1.5, 4.5, -14]), cinf: 4,
  build(f) {
    const A_ = [], fx = [], objs = {};
    A_.push(ch(f, 'junho', { expr: sched(f, [[0, 'smile'], [630, 'beam'], [644, 'grin'], [668, 'beam']]), R: armT('hang', 'holdUp', ramp(f, 626, 634)), propR: 'smartphone', L: f > 644 && f < 668 ? 'point' : 'hang', headTilt: f > 644 ? 5 : 0 }, JUN_A, { seed: 5 }));
    A_.push(ch(f, 'ajumma', { expr: sched(f, [[0, 'smile'], [660, 'laugh']]), R: 'hold' }, [-2.25, 0, -7.95], { seed: 9 }));
    A_.push(ch(f, 'girlA', { expr: 'smile', R: 'holdUp', propR: 'smartphone', walk: walkPh(f) }, [2.4, 0, -11 + (f - 625) * 0.028], { seed: 14 }));
    A_.push(ch(f, 'guyBow', { expr: sched(f, [[0, 'smile'], [656, 'grin']]), R: 'holdUp', propR: 'smartphone' }, [-1.4, 0, -12.5], { seed: 21, flip: true }));
    A_.push(ch(f, 'guyBags', { expr: 'smile', R: 'holdUp', propR: 'smartphone', walk: walkPh(f, 0.08) }, [1.2, 0, -16 + (f - 625) * 0.03], { seed: 22 }));
    A_.push(ch(f, 'rider', { pose: 'sit', expr: 'grin' }, [lerp(2, -1.5, ramp(f, 625, 700)), 0.62, -18 + (f - 625) * 0.08], { seed: 12 }));
    objs.scooter = { p: [lerp(2, -1.5, ramp(f, 625, 700)), 0, -18 + (f - 625) * 0.08], r: [0, Math.PI / 2 + 0.3, 0] };
    if (f < 640) { const u = sm(ramp(f, 625, 638)); fx.push(bubble("What's your Insta? 📸", lerp3([0.4, 2.6, -3.5], [0.85, 1.8, -5.6], u), 0.6, { bg: '#ff8fb3', fg: '#ffffff', side: '#ff6f9a' })); }
    // billboards flip on, one by one, on "Korean apps"; the sign lights on "never heard of"
    [644, 650, 656].forEach((t0, i) => { const k = eo(ramp(f, t0, t0 + 8)); objs['billboard' + i] = { s: [1, 1, Math.max(0.02, k)], r: [(1 - k) * 1.2, 0, 0] }; if (f >= t0) fx.push(...burst(f, t0, { n: 8, type: 'spark', p: [i === 1 ? 4.4 : -4.4, [6.2, 6.6, 8.4][i], [-10.5, -15.5, -19.5][i]], spread: [1.5, 2, 3], up: 1, s: 0.1, cols: ['#ffe14f', '#ffffff'], g: 2, life: 0.7, glow: true })); });
    const nk = pop(f, 668, 8); objs.neverSign = { v: nk > 0, s: nk };
    // his phone pops app icons
    if (f > 640) for (let i = 0; i < 4; i++) { const k = pop(f, 640 + i * 4, 7), ang = i * 1.4 + f * 0.02; fx.push({ text: ['T', 'Z', 'P', '?'][i], type: 'icon', p: [0.85 + Math.cos(ang) * 0.35, 1.75 + i * 0.12 + Math.sin(f * 0.1 + i) * 0.04, -5.8 + Math.sin(ang) * 0.2], s: 0.7 * k, w: 0.24, h: 0.24, bg: ['#ffd23f', '#3fd07a', '#ff5c8a', '#8a5cff'][i], fg: '#ffffff', r: [0, Math.sin(f * 0.05 + i) * 0.4, 0] }); }
    for (let i = 0; i < 6; i++) { const t = ((f * 0.02 + i / 6) % 1); fx.push({ type: 'puff', p: [-2.55 + Math.sin(t * 6 + i) * 0.1, 1.3 + t * 1.2, -7.2], s: 0.08 + t * 0.12, c: '#ffffff', r: [t, i, 0] }); }
    fx.push(...fall(f, { n: 18, type: 'petal', box: [[-3, 0, -14], [3, 5, -2]], cols: PETAL, speed: 0.014, s: 0.07 }));
    objs.network = { v: false };
    return { actors: A_, fx, objs };
  } });

// ---- 10. SHORTER (701-757): calendar pages fly, his replies shrink: long -> "haha yes" -> "ok" -> "k" ----
const REPLIES = [[703, 'Good morning!!\nDid you eat well? 😊', 1.35], [718, 'haha yes 😊', 0.95], [733, 'ok', 0.45], [745, 'k', 0.32]];
shot({ id: 'shorter', a: 701, b: 757, sets: ['bed'], light: 'night', mix: 8,
  keys: [
    { f: 693, pos: B(0.6, 1.6, 0.2), look: B(0.05, 1.55, -2.45), fov: 40 },
    { f: 712, pos: B(0.3, 1.55, -0.2), look: B(0.0, 1.5, -2.45), fov: 40, roll: 2 },
    { f: 724, pos: B(0.3, 1.75, 1.5), look: B(-1.2, 1.55, -1.0), fov: 46, ease: 'easeOut', roll: -2 },
    { f: 744, pos: B(0.0, 1.7, 1.15), look: B(-1.3, 1.5, -1.05), fov: 44, roll: 1 },
    { f: 765, pos: B(-0.2, 1.6, 0.9), look: B(-1.4, 1.4, -1.1), fov: 42, roll: -1 },
  ],
  focus: (f) => (f < 718 ? B(0.05, 1.55, -2.45) : SEAT), cinf: 6,
  build(f) {
    const A_ = [], fx = [], objs = {};
    A_.push(ch(f, 'haley', { pose: 'sit', expr: sched(f, [[0, 'beam'], [720, 'smile'], [734, 'neutral'], [742, 'think'], [748, 'nervous']]), R: 'holdUp', propR: 'smartphone', L: 'hang', headTilt: f > 742 ? -8 : 0 }, SEAT, { seed: 3 }));
    // calendar pages tear off
    const pages = {}; [701, 712, 724, 736, 748].forEach((t0, i) => { const u = (f - t0) / 30; if (u > 0) { pages[i] = u; } });
    objs._cal = pages;
    // shrinking reply bubbles stacked above her
    REPLIES.forEach(([t0, txt, w], i) => { if (f < t0) return; const k = pop(f, t0, 7); fx.push(bubble(txt, add3(SEAT, [0.5 - i * 0.05, 1.02 + (3 - i) * 0.27 + (i ? 0 : 0.06), 0.25]), 0.62 * k, { w, h: i ? 0.42 : 0.55, bg: '#8fd0ff', fg: '#ffffff', side: '#5fb0ef', r: [0, 0.1, Math.sin(f * 0.1 + i) * 0.03] })); });
    objs.translator = { v: false };
    return { actors: A_, fx, objs, tv: tvUs(f) };
  } });

// ---- 11. PATIENT / ANOTHER APP / SWIPING (758-850) ----
shot({ id: 'patient', a: 758, b: 850, sets: ['bed'], light: 'night', mix: 6,
  keys: [
    { f: 758, pos: B(-0.3, 1.55, 0.7), look: B(-1.6, 1.25, -1.3), fov: 42 },
    { f: 772, pos: B(0.2, 1.8, 0.4), look: B(-0.6, 1.7, -2.2), fov: 44, ease: 'easeOut', roll: 3 },
    { f: 788, pos: B(0.3, 1.7, 0.7), look: B(-0.8, 1.5, -2.0), fov: 44 },
    { f: 800, pos: B(-0.35, 1.45, 0.65), look: B(-1.5, 1.3, -1.0), fov: 42, ease: 'easeOut', roll: -2 },
    { f: 818, pos: B(-0.3, 1.5, 0.8), look: B(-1.45, 1.3, -1.0), fov: 42 },
    { f: 828, pos: B(1.2, 1.6, 1.9), look: B(-0.9, 1.05, -0.8), fov: 48, ease: 'easeOut', roll: 2 },
    { f: 858, pos: B(0.9, 1.55, 1.6), look: B(-1.0, 1.05, -0.9), fov: 46, roll: -1 },
  ],
  focus: (f) => (f > 770 && f < 795 ? B(-0.35, 2.0, -2.4) : SEAT), cinf: 6,
  build(f) {
    const A_ = [], fx = [], objs = {};
    const swipe = f >= 820;
    A_.push(ch(f, 'haley', { pose: 'sit', expr: sched(f, [[0, 'think'], [766, 'stern'], [776, 'bored'], [791, 'think'], [800, 'smirk'], [820, 'stern'], [830, 'angry'], [838, 'stern']]), L: f < 790 ? 'cross' : 'hang', R: f < 790 ? 'cross' : swipe ? armT('holdUp', 'point', (Math.sin(f * 0.9) + 1) / 2) : 'holdUp', propR: f < 790 ? null : 'smartphone' }, SEAT, { seed: 3 }));
    // the wall clock races (stay patient)
    objs.clockM = { r: [0, 0, -Math.max(0, f - 758) * 0.35] }; objs.clockH = { r: [0, 0, -Math.max(0, f - 758) * 0.03] }; objs.clockS = { r: [0, 0, -f * 0.5] };
    // try another app: icons swap above the phone
    if (f >= 791 && f < 830) { const old = clamp((f - 800) / 10); fx.push({ text: 'L♥', type: 'icon', p: add3(SEAT, [0.58, 1.05 - old * 0.6, 0.3 + old * 0.2]), s: 1 - old, w: 0.3, h: 0.3, bg: '#ff4f7f', fg: '#ffffff', r: [old * 2, 0, old * 3] });
      const k = pop(f, 806, 8); fx.push({ text: 'B?', type: 'icon', p: add3(SEAT, [0.58, 1.07, 0.3]), s: k, w: 0.3, h: 0.3, bg: '#3fd0b0', fg: '#ffffff', r: [0, Math.sin(f * 0.2) * 0.3, 0] }); }
    // keep swiping: profile cards fly off to the left
    if (swipe) for (let i = 0; i < 6; i++) { const t0 = 820 + i * 4, u = (f - t0) / 10; if (u < 0 || u > 1.6) continue; const R = rnd(i + 30); fx.push({ text: ['MIN, 28', 'JAE, 30', 'HYUN, 26', 'SOO, 29', 'WOO, 31', 'TAE, 27'][i], type: 'card', p: add3(SEAT, [0.2 - u * 1.4, 1.35 + u * 0.3, 0.3 + u * 0.3]), r: [0, 0.3, u * 0.8], s: 1, w: 0.36, h: 0.48, bg: ['#cdeeff', '#d7f5d0', '#fff1b3', '#e6dcff', '#ffe0c7', '#ffd6e4'][i], fg: '#2e211d' }); }
    // Dani walks in, shakes her head (reactor)
    const dk = sm(ramp(f, 812, 832)); if (f > 810) A_.push(ch(f, 'dani', { expr: sched(f, [[0, 'smile'], [834, 'bored'], [842, 'smirk']]), L: 'hold', propL: 'popcorn', R: f > 836 ? 'chin' : 'hang', walk: f < 832 ? walkPh(f) : null, headTilt: f > 834 ? 10 * Math.sin(f * 0.6) : 0 }, B(lerp(2.6, 0.55, dk), 0, lerp(1.4, -0.2, dk)), { seed: 31, flip: true }));
    objs.cat = { r: [0, 0.3, 0], dp: [0, 0, 0] }; objs.translator = { v: false };
    if (f < 790) fx.push(...qmarks(f, 776, add3(SEAT, [0, 1.6, 0.1]), 1, '#8fd0ff'));
    return { actors: A_, fx, objs, tv: tvUs(f) };
  } });

// ---- 12. GONE (851-1021): morning; the app; he's gone; blank profile; dead chat; back to zero ----
shot({ id: 'morning', a: 851, b: 882, sets: ['bed'], light: 'night', mix: 6,
  keys: [
    { f: 851, pos: B(0.4, 1.4, 0.4), look: B(1.4, 1.8, -2.6), fov: 46 },
    { f: 866, pos: B(0.2, 1.3, 0.6), look: B(1.3, 1.6, -2.6), fov: 42, roll: 2 },
    { f: 876, pos: B(-0.3, 1.4, 0.9), look: B(-1.6, 1.05, -1.2), fov: 44, ease: 'easeOut', roll: -2 },
    { f: 890, pos: B(-0.5, 1.35, 0.7), look: B(-1.6, 1.05, -1.2), fov: 42 },
  ],
  focus: (f) => (f < 870 ? B(1.4, 1.6, -2.5) : SEAT), cinf: 5,
  build(f) {
    const A_ = [], fx = [], objs = {};
    const up = sm(ramp(f, 866, 878));
    A_.push(ch(f, 'haleyMask', { pose: 'sit', expr: up > 0.5 ? sched(f, [[0, 'sleepy'], [874, 'bored']]) : 'sleepy', L: up > 0.3 ? armT('hang', 'up', up) : 'hang', R: up > 0.3 ? armT('hang', 'up', up) : 'hang' }, SEAT, { seed: 3, roll: (1 - up) * -1.25 }));
    const bk = sm(ramp(f, 858, 870)); objs.sillBird = { dp: [lerp(-1.5, 0, bk), lerp(1.2, 0, bk), 0], r: [0, 0, Math.sin(f * 0.5) * 0.1 * (1 - bk)] };
    objs.moon = { dp: [0, -sm(ramp(f, 851, 880)) * 6, 0] };
    fx.push(...burst(f, 866, { n: 6, type: 'spark', p: B(1.4, 2.0, -2.6), spread: [2, 1, 0.5], up: 0.5, s: 0.08, cols: ['#ffe14f', '#ffffff'], g: 0.5, life: 1, glow: true }));
    objs.translator = { v: false };
    return { actors: A_, fx, objs, morning: sm(ramp(f, 851, 876)), tv: { key: 'off', draw: (g, w, h) => { g.fillStyle = '#1a1626'; g.fillRect(0, 0, w, h); } } };
  } });
shot({ id: 'gone', a: 883, b: 1021, sets: ['bed'], light: 'morning', mix: 6,
  keys: [
    { f: 883, pos: B(-0.7, 1.4, 0.5), look: B(-1.5, 1.1, -0.9), fov: 42 },
    { f: 896, pos: B(-1.08, 1.08, -0.36), look: B(-1.2, 1.05, -0.9), fov: 36, ease: 'easeOut', roll: -2 },
    { f: 918, pos: B(-1.09, 1.07, -0.41), look: B(-1.2, 1.05, -0.9), fov: 33 },
    { f: 926, pos: B(-0.5, 1.5, 0.9), look: B(-1.45, 1.12, -1.0), fov: 46, ease: 'easeOut', roll: 3 },
    { f: 935, pos: B(-1.09, 1.07, -0.44), look: B(-1.2, 1.05, -0.9), fov: 30, ease: 'easeOut', roll: -3 },
    { f: 958, pos: B(-1.11, 1.06, -0.5), look: B(-1.2, 1.05, -0.9), fov: 27, roll: 2 },
    { f: 966, pos: B(0.8, 1.9, 1.6), look: B(-1.4, 0.8, -1.0), fov: 50, ease: 'easeOut', roll: -2 },
    { f: 986, pos: B(0.6, 1.8, 1.3), look: B(-1.5, 0.85, -1.0), fov: 48, roll: 1 },
    { f: 996, pos: B(0.4, 1.8, 1.6), look: B(-1.4, 1.1, -1.1), fov: 46, ease: 'easeOut', roll: 3 },
    { f: 1030, pos: B(0.25, 1.75, 1.35), look: B(-1.45, 1.1, -1.15), fov: 44, roll: 0 },
  ],
  focus: (f) => ((f > 890 && f < 922) || (f > 932 && f < 964) ? B(-1.2, 1.05, -0.9) : SEAT), cinf: 6,
  build(f) {
    const A_ = [], fx = [], objs = {};
    const plant = sm(ramp(f, 998, 1008));
    A_.push(ch(f, 'haleyMask', { pose: 'sit', expr: sched(f, [[0, 'bored'], [890, 'smile'], [914, 'neutral'], [920, 'shock'], [940, 'nervous'], [966, 'shock'], [978, 'nervous'], [992, 'angry'], [1000, 'sleepy']]), R: f < 998 ? 'holdUp' : 'hang', propR: f < 998 ? 'smartphone' : null, L: f > 966 && f < 998 ? 'up' : 'hang', headTilt: f > 940 && f < 960 ? -8 : 0 }, SEAT, { seed: 3, roll: plant * 1.3 }));
    // macro phone: profile -> gone -> blank
    const goneK = f >= 920 ? 1 : 0;
    const showPhone = (f >= 886 && f < 964);
    const phone = showPhone ? { p: B(-1.2, 1.05, -0.9), r: [-0.05, 0.2, 0.02], s: 0.34, ...phoneProfile(goneK) } : null;
    fx.push(...burst(f, 920, { n: 14, type: 'puff', p: B(-1.18, 1.08, -0.85), spread: [1.2, 1.2, 1], up: 0.8, s: 0.07, cols: ['#ffffff', '#e8e4f0'], g: 0.5, life: 0.9 }));
    // dead chat: old reply bubbles drop and thud on the bed; a tumbleweed rolls across
    REPLIES.forEach(([t0, txt, w], i) => { const fall0 = 966 + i * 3, u = Math.max(0, (f - fall0) / 30); if (f > 1000) return; const y = Math.max(0.68, SEAT[1] + 1.02 + (3 - i) * 0.27 - 5 * u * u); fx.push(bubble(txt, add3(SEAT, [0.5 - i * 0.05, y - SEAT[1], 0.25 + i * 0.05]), 0.62, { w, h: i ? 0.42 : 0.55, bg: '#c9ced8', fg: '#7a808c', side: '#aab0bb', r: [u > 0.3 ? -1.2 : 0, 0.1, (y <= 0.69 ? 0.5 * (i % 2 ? 1 : -1) : 0)] })); });
    if (f > 968 && f < 1000) { const u = (f - 968) / 32; fx.push({ type: 'tumble', p: B(lerp(0.4, -2.6, u), 0.75 + Math.abs(Math.sin(u * 9)) * 0.12, -0.6), r: [0, 0, u * 14], s: 0.6, c: '#b08a4a' }); }
    // back to zero: a big 3D "0" drops and bounces, MATCHES: 0 card
    if (f >= 988) { const u = (f - 988) / 30, y = 2.6 - Math.min(1, u * 2.2) * 1.5 + (u > 0.45 ? Math.abs(Math.sin((u - 0.45) * 9)) * 0.25 * Math.exp(-(u - 0.45) * 4) : 0); fx.push({ type: 'zero', p: B(-0.95, y - 0.35, -0.75), r: [0, Math.sin(f * 0.1) * 0.3, 0], s: 0.6, c: '#e0335a' }); fx.push({ text: 'MATCHES: 0', type: 'card', p: B(-0.95, y + 0.15, -0.75), s: pop(f, 999, 8), w: 0.9, h: 0.26, bg: '#ffffff', fg: '#e0335a', r: [0, 0.2, 0] }); }
    const ck = f > 1004 ? sm(ramp(f, 1004, 1016)) : 0; objs.cat = { dp: [-ck * 0.25, 0, -ck * 0.3], r: [0, 0.3 + ck * 1.2 + (f > 1010 ? Math.sin(f * 0.6) * 0.3 : 0), 0] };
    objs.translator = { v: false };
    return { actors: A_, fx, objs, phone, morning: 1, tv: { key: 'off', draw: (g, w, h) => { g.fillStyle = '#1a1626'; g.fillRect(0, 0, w, h); } } };
  } });

// ---- 13. NOT A MYTH (1022-1117): whip to Seoul; kind guys everywhere (umbrella, flowers, bags, bowing) ----
const KINDS = { umb: [-1.6, 0, -4.4], girlA: [-1.05, 0, -4.6], flow: [1.55, 0, -6.4], girlB: [2.25, 0, -6.6], bags: [-1.3, 0, -9.0], ajum: [-0.6, 0, -9.3], bow: [1.7, 0, -10.6], gpa: [2.4, 0, -10.9] };
function kindGuys(f, A_, mode = 'act') {
  A_.push(ch(f, 'guyUmb', { expr: sched(f, [[0, 'smile'], [1050, 'beam'], [1080, 'smile']]), R: 'staff', propR: 'umbrella' }, KINDS.umb, { seed: 41 }));
  A_.push(ch(f, 'girlA', { expr: sched(f, [[0, 'shock'], [1046, 'smugsmile'], [1070, 'beam']]), R: 'hold' }, KINDS.girlA, { seed: 42, flip: true }));
  A_.push(ch(f, 'guyFlow', { expr: sched(f, [[0, 'smile'], [1058, 'beam'], [1090, 'grin']]), R: armT('hang', 'hold', ramp(f, 1052, 1062)), propR: 'flowers' }, KINDS.flow, { seed: 43 }));
  A_.push(ch(f, 'girlB', { expr: sched(f, [[0, 'neutral'], [1062, 'shock'], [1070, 'beam']]), L: f > 1066 ? 'mouth' : 'hang' }, KINDS.girlB, { seed: 44, flip: true }));
  A_.push(ch(f, 'guyBags', { expr: 'smile', L: 'hang', propL: 'bags', R: 'hang', propR: 'bags', walk: walkPh(f, 0.07) }, add3(KINDS.bags, [0, 0, Math.sin(f * 0.02) * 0.2]), { seed: 45 }));
  A_.push(ch(f, 'ajumma', { expr: sched(f, [[0, 'smile'], [1075, 'laugh'], [1095, 'beam']]), R: 'wave' }, KINDS.ajum, { seed: 9 }));
  const bow = Math.round(Math.max(0, Math.sin(clamp((f - 1083) / 24) * Math.PI)) * 34);
  A_.push(ch(f, 'guyBow', { expr: 'smile', bend: bow }, KINDS.bow, { seed: 46 }));
  A_.push(ch(f, 'grandpa', { expr: sched(f, [[0, 'neutral'], [1090, 'smile']]), bend: Math.round(bow * 0.5) }, KINDS.gpa, { seed: 47, flip: true }));
}
shot({ id: 'myth', a: 1022, b: 1117, sets: ['seoul'], light: 'alley', mix: 8,
  keys: [
    { f: 1014, pos: [0.3, 2.4, -0.4], look: [0.2, 1.4, -8.0], fov: 52 },
    { f: 1040, pos: [0.6, 1.65, -2.3], look: [-0.6, 1.2, -6.5], fov: 50, roll: 2 },
    { f: 1066, pos: [0.3, 1.6, -3.4], look: [0.9, 1.2, -8.0], fov: 48, roll: -1 },
    { f: 1090, pos: [0.2, 1.65, -4.7], look: [1.3, 1.2, -10.4], fov: 46, roll: 1 },
    { f: 1104, pos: [0.3, 2.4, -4.3], look: [0.5, 1.9, -9.0], fov: 50, ease: 'easeOut', roll: 2 },
    { f: 1125, pos: [0.35, 2.6, -4.0], look: [0.5, 2.0, -9.0], fov: 52, roll: 0 },
  ],
  focus: (f) => (f < 1050 ? KINDS.umb : f < 1068 ? KINDS.flow : f < 1084 ? KINDS.bags : f < 1100 ? KINDS.bow : [0.5, 1.6, -8.5]), cinf: 6,
  build(f) {
    const A_ = [], fx = [], objs = {};
    kindGuys(f, A_);
    fx.push(...burst(f, 1062, { n: 10, type: 'heart', p: [2.0, 1.6, -6.4], spread: [1.5, 1.5, 1], up: 1.2, s: 0.1, cols: HEARTS, g: 1, life: 1.1 }));
    fx.push(...burst(f, 1046, { n: 8, type: 'heart', p: [-1.3, 1.6, -4.5], spread: [1.5, 1.5, 1], up: 1.2, s: 0.1, cols: HEARTS, g: 1, life: 1.1 }));
    const mk = pop(f, 1104, 9); if (mk > 0) fx.push({ text: 'NOT A MYTH ✓', type: 'card', p: [0.5, 2.75, -8.6], s: mk, w: 1.7, h: 0.45, bg: '#7ac74f', fg: '#ffffff', r: [0, 0, Math.sin(f * 0.15) * 0.05] });
    fx.push(...burst(f, 1106, { n: 18, type: 'confetti', p: [0.5, 2.8, -8.6], spread: [4, 3, 3], up: 2, s: 0.07, cols: CONF, g: 3, life: 1.1 }));
    fx.push(...fall(f, { n: 20, type: 'petal', box: [[-3, 0, -12], [3, 5, -2]], cols: PETAL, speed: 0.014, s: 0.07 }));
    for (let i = 0; i < 6; i++) { const t = ((f * 0.02 + i / 6) % 1); fx.push({ type: 'puff', p: [-2.55 + Math.sin(t * 6 + i) * 0.1, 1.3 + t * 1.2, -7.2], s: 0.08 + t * 0.12, c: '#ffffff', r: [t, i, 0] }); }
    objs.billboard0 = { s: 1 }; objs.neverSign = { v: true }; objs.network = { v: false };
    objs.scooter = { p: [lerp(-1.8, 1.8, ramp(f, 1022, 1117)), 0, -15 + (f - 1022) * 0.03], r: [0, -Math.PI / 2, 0] };
    return { actors: A_, fx, objs };
  } });

// ---- 14. LOCKED BEHIND A LANGUAGE BARRIER + DIFFERENT NETWORK (1118-1235) ----
shot({ id: 'barrier', a: 1118, b: 1235, sets: ['seoul'], light: 'park', mix: 6,
  keys: [
    { f: 1118, pos: [0.4, 2.8, -5.4], look: [0.4, 1.8, -9.5], fov: 52 },
    { f: 1136, pos: [0.9, 5.6, 3.6], look: [0.0, 1.6, -3.0], fov: 52, ease: 'easeOut', roll: -3, path: [[0.6, 5.2, -1.0]] },
    { f: 1150, pos: [1.0, 1.85, 5.6], look: [0.3, 2.1, 0.3], fov: 50, ease: 'easeOut', roll: 2 },
    { f: 1176, pos: [0.85, 1.8, 5.2], look: [0.3, 2.1, 0.3], fov: 50, roll: -1 },
    { f: 1196, pos: [0.8, 5.8, 1.6], look: [0.0, 5.0, -6.0], fov: 50, ease: 'easeOut', roll: 2 },
    { f: 1245, pos: [0.6, 6.1, 0.6], look: [0.0, 5.6, -5.5], fov: 48, roll: -1 },
  ],
  focus: (f) => (f < 1140 ? [0, 1.5, -4] : f < 1190 ? [0.3, 1.6, 0.5] : [0, 4.5, -6]), cinf: 5,
  build(f) {
    const A_ = [], fx = [], objs = {};
    kindGuys(f, A_);
    A_.push(ch(f, 'haleyDay', { expr: sched(f, [[0, 'nervous'], [1150, 'think'], [1162, 'nervous'], [1183, 'shock'], [1200, 'think']]), L: f > 1140 && f < 1180 ? 'up' : 'hang', R: f > 1140 && f < 1180 ? 'up' : 'hip', look: -0.5 }, [0.85, 0, 0.8], { seed: 3 }));
    // locked: shackle snaps down, chains rattle
    const lk = eo(ramp(f, 1128, 1134)); objs.shackle = { dp: [0, (1 - lk) * 0.12, 0] }; objs.chains = { dp: [f > 1130 && f < 1145 ? Math.sin(f * 2) * 0.02 : 0, 0, 0] };
    // LANGUAGE BARRIER sign flickers on
    const on = f >= 1150 && !(f > 1153 && f < 1156) && !(f > 1159 && f < 1161); objs.lbSign = { v: on, s: on ? 1 + 0.04 * Math.sin(f * 0.5) : 1 }; objs.lbDark = { v: !on };
    fx.push(...burst(f, 1150, { n: 14, type: 'spark', p: [0, 3.5, 0.3], spread: [3, 1.5, 1], up: 0.5, s: 0.07, cols: ['#ff6fa8', '#ffffff'], g: 1.5, life: 0.8, glow: true }));
    // network grows on "completely different social network"
    const nk = clamp((f - 1183) / 34); objs.network = { v: nk > 0, s: [1, sm(nk), 1], dp: [0, 0, 0] };
    const sk = pop(f, 1209, 9); objs.netSign = { v: sk > 0, s: sk };
    fx.push(...fall(f, { n: 24, type: 'petal', box: [[-4, 0, -2], [4, 5, 4]], cols: PETAL, speed: 0.016, s: 0.08 }));
    objs.booth = { v: false }; objs.freeBanner = { v: false }; objs.comments = { v: false }; objs.billboard0 = { s: 1 };
    return { actors: A_, fx, objs };
  } });

// ---- 15. WE BUILT A MATCHMAKING SERVICE ... TO OPEN THAT DOOR (1236-1339) ----
const SEO_DOOR = [0.85, 0, 0.75];
shot({ id: 'built', a: 1236, b: 1339, sets: ['seoul'], light: 'park', mix: 8,
  keys: [
    { f: 1228, pos: [3.6, 2.4, 7.0], look: [2.6, 1.8, 1.8], fov: 50 },
    { f: 1250, pos: [3.4, 2.1, 6.4], look: [2.8, 1.8, 1.8], fov: 48, roll: 2 },
    { f: 1266, pos: [2.0, 2.4, 6.6], look: [3.0, 2.6, 2.0], fov: 46, ease: 'easeOut', roll: -2 },
    { f: 1284, pos: [2.6, 1.7, 5.4], look: [3.0, 1.4, 2.0], fov: 44, roll: 1 },
    { f: 1296, pos: [1.9, 1.5, 3.6], look: [0.3, 1.25, 0.5], fov: 42, ease: 'easeOut', roll: -2 },
    { f: 1312, pos: [1.6, 1.7, 4.4], look: [0.0, 1.5, 0.0], fov: 50, ease: 'easeOut', roll: 2 },
    { f: 1348, pos: [1.3, 1.6, 4.0], look: [0.0, 1.4, -0.5], fov: 50, roll: 0 },
  ],
  focus: (f) => (f < 1292 ? [3.0, 1.5, 2.0] : [0.3, 1.3, 0.5]), cinf: 5,
  build(f) {
    const A_ = [], fx = [], objs = {};
    objs.booth = { v: true }; objs.lbSign = { v: true }; objs.lbDark = { v: false }; objs.network = { v: false };
    // pieces fly in and stack (f1240-1282)
    objs._booth = f;
    const seoIn = pop(f, 1283, 8), seoWalk = sm(ramp(f, 1288, 1300));
    const seoPos = f < 1288 ? [3.4, 0, 1.75] : lerp3([3.4, 0, 1.75], SEO_DOOR, seoWalk);
    if (f >= 1281) A_.push(ch(f, 'madamSeo', { expr: sched(f, [[0, 'beam'], [1290, 'smugsmile'], [1303, 'grin'], [1316, 'beam']]), R: f < 1290 ? 'wave' : f < 1303 ? 'holdUp' : armT('holdUp', 'point', ramp(f, 1303, 1310)), propR: f < 1290 ? null : 'key', walk: win(f, 1288, 1300) ? walkPh(f) : null }, add3(seoPos, [0, (1 - Math.min(1, seoIn)) * -0.5, 0]), { seed: 61, s: Math.max(0.01, Math.min(1, seoIn)) }));
    if (f >= 1284) A_.push(ch(f, 'minjae', { expr: sched(f, [[0, 'grin'], [1300, 'beam'], [1312, 'laugh']]), L: 'hold', propL: 'laptop', R: f > 1310 ? 'up' : 'hang' }, [2.3, 0, 1.75], { seed: 62, s: Math.max(0.01, Math.min(1, pop(f, 1284, 8))) }));
    A_.push(ch(f, 'haleyDay', { expr: sched(f, [[0, 'think'], [1250, 'shock'], [1268, 'smile'], [1298, 'shock'], [1310, 'beam'], [1322, 'laugh']]), L: f > 1310 ? 'up' : 'hang', R: f > 1310 ? 'up' : 'hip', look: 0.6 }, [-0.55, 0, 1.25], { seed: 3 }));
    // the key turns, the lock pops, chains drop, the door swings open
    const open = f >= 1303; const lockFall = Math.max(0, (f - 1305) / 30);
    objs.shackle = { dp: [0, open ? 0.1 : 0, 0], r: [0, open ? 1.2 : 0, 0] };
    objs.lock = { dp: [0, -Math.min(1.15, 4.9 * lockFall * lockFall), Math.min(0.3, lockFall)], r: [lockFall * 3, 0, lockFall * 2] };
    const cf = Math.max(0, (f - 1306) / 30); objs.chains = { dp: [0, -Math.min(1.1, 4.9 * cf * cf), 0.1], r: [0, 0, 0] };
    const dk = M.back(clamp((f - 1308) / 14), 1.2); objs.door = { r: [0, -dk * 1.75, 0] };
    fx.push(...burst(f, 1303, { n: 12, type: 'spark', p: [0, 1.25, 0.5], spread: [2, 2, 1.5], up: 1, s: 0.08, cols: ['#ffe14f', '#ffffff'], g: 2, life: 0.8, glow: true }));
    if (f > 1310) fx.push(...fall(f, { n: 30, type: 'petal', box: [[-1.5, 0, -1], [1.5, 3, 3]], cols: PETAL, speed: 0.02, s: 0.08 }));
    fx.push(...burst(f, 1312, { n: 16, type: 'heart', p: [0, 1.4, 0.2], spread: [3, 2, 3], up: 1.5, s: 0.12, cols: HEARTS, g: 1.2, life: 1.2 }));
    fx.push(...fall(f, { n: 18, type: 'petal', box: [[-4, 0, 0], [6, 5, 6]], cols: PETAL, speed: 0.016, s: 0.08 }));
    // guys waiting behind the door (visible once it opens)
    if (f > 1300) { A_.push(ch(f, 'guyFlow', { expr: 'beam', R: 'hold', propR: 'flowers' }, [0.1, 0, -1.6], { seed: 43 })); A_.push(ch(f, 'guyUmb', { expr: 'smile', R: 'wave' }, [-0.5, 0, -2.4], { seed: 41 })); }
    return { actors: A_, fx, objs };
  } });

// ---- 16. DM US YOUR PHOTO + AGE, 24 HOURS, COMPATIBLE GUY (1340-1493) ----
const HAL_P = [-0.7, 0, 2.2];
shot({ id: 'dm', a: 1340, b: 1493, sets: ['seoul'], light: 'park', mix: 6,
  keys: [
    { f: 1340, pos: [0.4, 1.5, 5.4], look: [-0.5, 1.1, 2.1], fov: 44 },
    { f: 1356, pos: [0.6, 1.55, 5.6], look: [-0.4, 1.15, 2.1], fov: 42, roll: 2 },
    { f: 1368, pos: [1.6, 2.0, 7.0], look: [1.6, 1.5, 2.3], fov: 46, ease: 'easeOut', roll: -2 },
    { f: 1388, pos: [3.0, 2.2, 8.6], look: [3.1, 1.9, 2.3], fov: 46, roll: 1 },
    { f: 1398, pos: [3.35, 2.2, 8.4], look: [3.3, 1.9, 2.2], fov: 46, ease: 'easeOut', roll: 2 },
    { f: 1426, pos: [3.4, 2.1, 8.2], look: [3.25, 1.9, 2.15], fov: 46, roll: -1 },
    { f: 1440, pos: [3.0, 2.1, 8.3], look: [3.25, 1.85, 2.1], fov: 46, ease: 'easeOut', roll: 1 },
    { f: 1458, pos: [2.8, 2.05, 8.2], look: [3.25, 1.85, 2.1], fov: 45, roll: -1 },
    { f: 1470, pos: [1.6, 1.6, 5.6], look: [0.3, 1.2, 0.6], fov: 46, ease: 'easeOut', roll: 2 },
    { f: 1500, pos: [1.4, 1.55, 5.2], look: [0.3, 1.2, 0.8], fov: 44, roll: -1 },
  ],
  focus: (f) => (f < 1362 ? HAL_P : f < 1394 ? [2.2, 1.2, 2.5] : f < 1466 ? [3.1, 1.8, 1.9] : [0.3, 1.1, 0.8]), cinf: 5,
  build(f) {
    const A_ = [], fx = [], objs = {};
    objs.booth = { v: true }; objs.lbSign = { v: true }; objs.lbDark = { v: false }; objs.network = { v: false }; objs.lock = { v: false }; objs.chains = { v: false }; objs.door = { r: [0, -1.75, 0] };
    objs.treeBooth = { v: false };   // the foreground cherry tree would block the booth in the wide frames
    A_.push(ch(f, 'haleyDay', { expr: sched(f, [[0, 'grin'], [1350, 'smugsmile'], [1364, 'beam'], [1384, 'smile'], [1450, 'shock'], [1462, 'beam']]), R: f < 1376 ? 'holdUp' : 'hang', propR: f < 1376 ? 'smartphone' : null, L: f > 1346 && f < 1364 ? 'wave' : 'hang' }, HAL_P, { seed: 3 }));
    A_.push(ch(f, 'madamSeo', { expr: sched(f, [[0, 'smile'], [1394, 'think'], [1412, 'grin'], [1447, 'beam']]), L: 'hold', propL: 'clipboard', R: f > 1420 && f < 1447 ? armT('hang', 'point', (Math.sin(f * 0.4) + 1) / 2) : f >= 1447 ? 'up' : 'hang' }, [4.35, 0, 2.4], { seed: 61, flip: true }));
    A_.push(ch(f, 'minjae', { expr: sched(f, [[0, 'grin'], [1398, 'think'], [1416, 'grin'], [1450, 'laugh']]), L: 'hold', propL: 'laptop', R: f >= 1450 ? 'up' : 'hang' }, [1.5, 0, 2.3], { seed: 62 }));
    // the photo flies as a paper plane into the INBOX (follow the object)
    if (f >= 1362 && f < 1392) { const u = sm(ramp(f, 1364, 1386)); const p = lerp3([-0.55, 1.05, 2.3], [2.2, 1.25, 2.5], u); p[1] += Math.sin(u * Math.PI) * 0.7; fx.push({ type: 'plane', p, r: [0, Math.PI / 2 - 0.2, Math.sin(f * 0.3) * 0.3], s: 0.45, c: '#ffffff' }); }
    if (f >= 1384) { const k = pop(f, 1384, 8); fx.push({ text: 'PHOTO ✓\nAGE ✓', type: 'card', p: [2.2, 1.7, 2.55], s: k * Math.max(0, 1 - Math.max(0, f - 1420) / 10), w: 0.75, h: 0.5, bg: '#7ac74f', fg: '#ffffff' }); }
    // 24 hours: hourglass flips, sign pops, profile cards shuffle between matchmakers
    const hk = sm(ramp(f, 1400, 1414)); objs.hourglassSpin = { r: [0, 0, hk * Math.PI * 2 + (f > 1414 ? (f - 1414) * 0.15 : 0)] };
    const s24 = pop(f, 1402, 8); objs.sign24 = { v: s24 > 0, s: s24, p: [0.8, 1.78, 0.45] };
    if (f > 1404 && f < 1446) for (let i = 0; i < 5; i++) { const u = ((f - 1404) / 16 + i / 5) % 1; fx.push({ text: '♥', type: 'card', p: [lerp(1.7, 4.3, u), 1.4 + Math.sin(u * Math.PI) * 0.8, 2.6], r: [0, 0, u * 6], s: 1, w: 0.24, h: 0.32, bg: ['#cdeeff', '#d7f5d0', '#fff1b3', '#e6dcff', '#ffe0c7'][i], fg: '#e0335a' }); }
    // compatible: her polaroid + the red string zips to his, heart pops
    const hp = pop(f, 1388, 8); objs.herPol = { v: hp > 0, s: hp };
    const sk = sm(ramp(f, 1442, 1452)); objs.matchString = { v: sk > 0.01, s: [Math.max(0.01, sk), 1, 1], p: [-0.15 + 0 * sk, 0, -0.1] };
    fx.push(...burst(f, 1452, { n: 14, type: 'heart', p: [3.2, 2.0, 2.05], spread: [2, 2, 1.5], up: 1.4, s: 0.1, cols: HEARTS, g: 1.5, life: 1.1 }));
    if (f >= 1454) { const k = pop(f, 1454, 8); fx.push({ text: 'COMPATIBLE ♥', type: 'card', p: [3.0, 2.55, 2.1], s: k, w: 1.1, h: 0.32, bg: '#ff4f7f', fg: '#ffffff', r: [0, 0, Math.sin(f * 0.2) * 0.05] }); }
    // the compatible guy walks out through the open door and bows on "guy"
    const tw = sm(ramp(f, 1462, 1480)); if (f > 1460) A_.push(ch(f, 'taeyang', { expr: sched(f, [[0, 'smile'], [1480, 'beam']]), R: 'hold', propR: 'flowers', walk: f < 1480 ? walkPh(f) : null, bend: Math.round(Math.max(0, Math.sin(clamp((f - 1480) / 14) * Math.PI)) * 30) }, lerp3([0.05, 0, -1.4], [0.35, 0, 1.0], tw), { seed: 71 }));
    fx.push(...fall(f, { n: 22, type: 'petal', box: [[-3, 0, 0], [5, 5, 5]], cols: PETAL, speed: 0.016, s: 0.08 }));
    return { actors: A_, fx, objs };
  } });

// ---- 17. FIRST MATCH FREE (1494-1532): banner drops, confetti cannons ----
shot({ id: 'free', a: 1494, b: 1532, sets: ['seoul'], light: 'park', mix: 6,
  keys: [
    { f: 1494, pos: [1.6, 1.6, 4.4], look: [0.4, 1.6, 0.8], fov: 46 },
    { f: 1506, pos: [0.4, 2.6, 7.6], look: [0.6, 3.0, 0.5], fov: 56, ease: 'easeOut', roll: -3 },
    { f: 1540, pos: [0.6, 2.5, 7.0], look: [0.6, 2.9, 0.5], fov: 54, roll: 2 },
  ],
  focus: (f) => [0.5, 2.5, 0.8], cinf: 4,
  build(f) {
    const A_ = [], fx = [], objs = {};
    objs.booth = { v: true }; objs.lbSign = { v: true }; objs.lbDark = { v: false }; objs.network = { v: false }; objs.lock = { v: false }; objs.chains = { v: false }; objs.door = { r: [0, -1.75, 0] }; objs.herPol = { v: true }; objs.matchString = { v: true };
    const bd = clamp((f - 1499) / 11), y = f < 1499 ? 9 : 4.25 + (1 - M.back(bd, 2)) * 4.5; objs.freeBanner = { v: f >= 1499, p: [0, y, 0.55], r: [0, 0, Math.sin(f * 0.25) * 0.03 * (1 - bd * 0.5)] };
    A_.push(ch(f, 'haleyDay', { expr: sched(f, [[0, 'beam'], [1516, 'shock'], [1521, 'laugh']]), L: f > 1519 ? 'up' : 'hang', R: f > 1519 ? 'up' : 'hold' }, [-0.6, 0, 2.0], { seed: 3 }));
    A_.push(ch(f, 'taeyang', { expr: sched(f, [[0, 'smile'], [1521, 'beam']]), R: 'hold', propR: 'flowers' }, [0.45, 0, 1.25], { seed: 71 }));
    A_.push(ch(f, 'madamSeo', { expr: sched(f, [[0, 'smugsmile'], [1521, 'laugh']]), L: f > 1520 ? 'up' : 'hold', propL: f > 1520 ? null : 'clipboard', R: 'up' }, [4.55, 0, 2.15], { seed: 61, flip: true }));
    A_.push(ch(f, 'minjae', { expr: sched(f, [[0, 'grin'], [1521, 'laugh']]), L: 'up', R: 'up' }, [1.6, 0, 2.3], { seed: 62 }));
    for (const s of [-1, 1]) fx.push(...burst(f, 1521, { n: 26, type: 'confetti', p: [s * 2.4, 0.4, 2.6], spread: [2, 3, 2], up: 5.5, s: 0.08, cols: CONF, g: 4, life: 1.4 }));
    fx.push(...burst(f, 1510, { n: 10, type: 'spark', p: [0, 4.3, 0.7], spread: [4, 2, 1], up: 0.5, s: 0.09, cols: ['#ffe14f', '#ffffff'], g: 1.5, life: 0.8, glow: true }));
    fx.push(...fall(f, { n: 26, type: 'petal', box: [[-4, 0, 0], [5, 6, 6]], cols: PETAL, speed: 0.016, s: 0.08 }));
    return { actors: A_, fx, objs };
  } });

// ---- 18. K-DRAMA BOYFRIEND SHOULDN'T JUST STAY A DREAM (1533-1612): dream cloud bursts -> the real guy; fireworks ----
shot({ id: 'dream', a: 1533, b: 1612, sets: ['seoul'], light: 'park', mix: 6,
  keys: [
    { f: 1527, pos: [0.3, 1.8, 6.2], look: [-0.3, 1.6, 1.9], fov: 44 },
    { f: 1546, pos: [0.2, 1.8, 6.4], look: [-0.4, 1.6, 1.9], fov: 44, roll: 2 },
    { f: 1560, pos: [-0.5, 1.9, 6.0], look: [-0.45, 1.65, 1.9], fov: 44, ease: 'easeOut', roll: -2 },
    { f: 1584, pos: [-0.3, 1.9, 6.1], look: [-0.4, 1.65, 1.9], fov: 44 },
    { f: 1596, pos: [0.6, 2.2, 6.6], look: [0.0, 2.6, 1.2], fov: 54, ease: 'easeOut', roll: 3 },
    { f: 1620, pos: [0.4, 2.4, 6.2], look: [0.0, 2.8, 1.0], fov: 54, roll: -1 },
  ],
  focus: (f) => (f < 1590 ? [-0.4, 2.0, 2.0] : [0, 1.6, 1.6]), cinf: 5,
  build(f) {
    const A_ = [], fx = [], objs = {};
    objs.booth = { v: true }; objs.lbSign = { v: true }; objs.lbDark = { v: false }; objs.network = { v: false }; objs.lock = { v: false }; objs.chains = { v: false }; objs.door = { r: [0, -1.75, 0] }; objs.herPol = { v: true }; objs.matchString = { v: true };
    objs.freeBanner = { v: true, p: [0, 4.25, 0.55], r: [0, 0, Math.sin(f * 0.25) * 0.02] };
    const burstF = 1588, popped = f >= burstF;
    A_.push(ch(f, 'haleyDay', { expr: sched(f, [[0, 'smugsmile'], [1559, 'beam'], [1574, 'think'], [1588, 'shock'], [1597, 'laugh']]), L: f > 1597 ? 'up' : 'hold', R: f > 1597 ? 'up' : 'hold', headTilt: f < 1588 ? 8 * Math.sin(f * 0.07) : 0 }, [-0.45, 0, 2.0], { seed: 3 }));
    // dream cloud with the TV K-drama hero inside
    const ck = pop(f, 1538, 10);
    if (!popped && ck > 0) { const c = [-0.45, 2.6, 1.95]; for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2; fx.push({ type: 'puff', p: add3(c, [Math.cos(a) * 0.5, Math.sin(a) * 0.36, -0.2]), s: 0.3 * ck, c: '#ffffff', r: [i, f * 0.01, 0] }); } for (let i = 0; i < 3; i++) fx.push({ type: 'puff', p: add3(c, [0.15 + i * 0.1, -0.45 - i * 0.18, 0]), s: (0.12 - i * 0.03) * ck, c: '#ffffff' });
      A_.push(ch(f, 'oppa', { expr: sched(f, [[0, 'smirk'], [1560, 'wink'], [1574, 'smile']]), L: 'hip', R: f > 1560 ? 'thumb' : 'hang' }, add3(c, [0, -0.42, 0.25]), { seed: 81, s: 0.42 * ck, blob: false, shadow: false, order: 6 })); }
    if (popped) for (const it of burst(f, burstF, { n: 22, type: 'heart', p: [-0.45, 2.35, 2.1], spread: [4, 3, 3], up: 1.5, s: 0.14, cols: HEARTS, g: 1.5, life: 1.3 })) fx.push(it);
    fx.push(...burst(f, burstF, { n: 16, type: 'puff', p: [-0.45, 2.35, 2.0], spread: [3, 2, 2], up: 0.5, s: 0.14, cols: ['#ffffff'], g: 0.3, life: 0.6 }));
    // the real guy steps in front of her
    const tk = sm(ramp(f, 1586, 1598)); A_.push(ch(f, 'taeyang', { expr: sched(f, [[0, 'smile'], [1592, 'beam']]), R: f > 1590 ? 'hold' : 'hang', propR: 'flowers', walk: win(f, 1586, 1598) ? walkPh(f) : null }, lerp3([1.3, 0, 1.4], [0.35, 0, 1.75], tk), { seed: 71, flip: true }));
    A_.push(ch(f, 'madamSeo', { expr: f > 1597 ? 'laugh' : 'smile', R: f > 1597 ? 'up' : 'hang', L: 'hold', propL: 'clipboard' }, [4.55, 0, 2.15], { seed: 61, flip: true }));
    A_.push(ch(f, 'minjae', { expr: f > 1597 ? 'laugh' : 'grin', L: f > 1597 ? 'up' : 'hold', R: 'up' }, [1.6, 0, 2.3], { seed: 62 }));
    // spectacle: fireworks + petal storm + confetti
    if (f >= 1596) { [[1597, [-2.5, 7, -4], '#ff4f7f'], [1601, [2.2, 7.8, -5], '#ffcf3f'], [1605, [0.2, 8.6, -6], '#3fb8ff']].forEach(([t0, p, c]) => { fx.push(...burst(f, t0, { n: 26, type: 'spark', p, spread: [7, 6, 4], up: 0.2, s: 0.16, cols: [c, '#ffffff'], g: 1.2, life: 1.0, glow: true })); }); }
    fx.push(...fall(f, { n: popped ? 60 : 24, type: 'petal', box: [[-4, 0, 0], [5, 6, 6]], cols: PETAL, speed: popped ? 0.03 : 0.016, s: 0.09 }));
    if (popped) fx.push(...fall(f, { n: 30, type: 'confetti', box: [[-3, 0, 0], [4, 6, 5]], cols: CONF, speed: 0.03, s: 0.07, seed: 9 }));
    return { actors: A_, fx, objs };
  } });

// ---- 19. MORE DETAILS IN THE COMMENTS (1613-1660): the comment bubble sign drops; everyone cheers ----
shot({ id: 'comments', a: 1613, b: 1660, sets: ['seoul'], light: 'park', mix: 6,
  keys: [
    { f: 1613, pos: [0.4, 2.4, 6.2], look: [0.0, 2.8, 1.0], fov: 54 },
    { f: 1626, pos: [0.9, 2.6, 7.6], look: [0.5, 2.9, 0.8], fov: 58, ease: 'easeOut', roll: -2 },
    { f: 1665, pos: [0.8, 2.7, 7.9], look: [0.5, 3.1, 0.8], fov: 58, roll: 1 },
  ],
  focus: (f) => [0.5, 2.6, 1.2], cinf: 4,
  build(f) {
    const A_ = [], fx = [], objs = {};
    objs.booth = { v: true }; objs.lbSign = { v: true }; objs.lbDark = { v: false }; objs.network = { v: false }; objs.lock = { v: false }; objs.chains = { v: false }; objs.door = { r: [0, -1.75, 0] }; objs.herPol = { v: true }; objs.matchString = { v: true };
    const up = sm(ramp(f, 1613, 1622)); objs.freeBanner = { v: up < 1, p: [0, 4.25 + up * 6, 0.55] };
    const ck = clamp((f - 1615) / 11), y = 4.55 + (1 - M.back(ck, 2)) * 5; objs.comments = { v: f >= 1615, p: [0.4, y, 0.9], r: [0, 0, Math.sin(f * 0.2) * 0.03] };
    objs.commentArrow = { dp: [0, -Math.abs(Math.sin(f * 0.35)) * 0.18, 0] };
    A_.push(ch(f, 'haleyDay', { expr: sched(f, [[0, 'laugh'], [1630, 'beam'], [1645, 'laugh']]), L: 'up', R: armT('up', 'point', ramp(f, 1636, 1642)) }, [-0.6, 0, 2.0], { seed: 3 }));
    A_.push(ch(f, 'taeyang', { expr: sched(f, [[0, 'beam'], [1640, 'grin']]), R: 'hold', propR: 'flowers', L: 'thumb' }, [0.35, 0, 1.75], { seed: 71, flip: true }));
    A_.push(ch(f, 'madamSeo', { expr: sched(f, [[0, 'laugh'], [1636, 'wink']]), R: 'point', L: 'hold', propL: 'clipboard' }, [4.55, 0, 2.15], { seed: 61, flip: true }));
    A_.push(ch(f, 'minjae', { expr: sched(f, [[0, 'laugh'], [1640, 'beam']]), L: 'thumb', R: 'up' }, [1.6, 0, 2.3], { seed: 62 }));
    A_.push(ch(f, 'guyFlow', { expr: 'beam', R: 'wave' }, [-0.2, 0, -1.6], { seed: 43 })); A_.push(ch(f, 'guyUmb', { expr: 'laugh', R: 'up' }, [0.4, 0, -2.3], { seed: 41 }));
    fx.push(...fall(f, { n: 50, type: 'petal', box: [[-4, 0, 0], [5, 6, 6]], cols: PETAL, speed: 0.026, s: 0.09 }));
    fx.push(...fall(f, { n: 26, type: 'confetti', box: [[-3, 0, 0], [4, 6, 5]], cols: CONF, speed: 0.028, s: 0.07, seed: 9 }));
    fx.push(...burst(f, 1626, { n: 12, type: 'spark', p: [0.4, 4.6, 1.0], spread: [4, 2, 1], up: 0.5, s: 0.09, cols: ['#ffe14f', '#ffffff'], g: 1.5, life: 0.8, glow: true }));
    return { actors: A_, fx, objs };
  } });

// =====================================================================================
export const SHOTS = S;
export const shotAt = (f) => { let s = S[0]; for (const x of S) if (f >= x.a) s = x; return s; };
const DEF = { tape: { v: false }, distSign: { v: false }, distX: { v: false }, booth: { v: false }, freeBanner: { v: false }, comments: { v: false }, network: { v: false }, netSign: { v: false },
  neverSign: { v: false }, lbSign: { v: false }, lbDark: { v: false }, translator: { v: false }, matchSign: { v: false }, frameYou: { v: false }, frameHim: { v: false }, timerSign: { v: false }, locCard: { v: false },
  sign24: { v: false }, herPol: { v: false }, matchString: { v: false } };
const sub3 = (a, b) => a.map((v, i) => v - b[i]), dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** directional motion blur from the camera's angular velocity (screen fraction per frame, half-shutter) */
function camBlur(sh, f, c) {
  const p = finishCam(camKeys(sh.keys, f - 1), f - 1), d0 = nrm(sub3(p.look, p.pos)), d1 = nrm(sub3(c.look, c.pos));
  const right = nrm(cross3(d1, [0, 1, 0])), up = cross3(right, d1), dd = sub3(d1, d0);
  const fy = c.fov * D2R, fx = 2 * Math.atan(Math.tan(fy / 2) * 1080 / 1920);
  let bx = dot3(dd, right) / fx, by = dot3(dd, up) / fy; const m = Math.hypot(bx, by);
  if (m < 0.012) return [0, 0]; const k = Math.min(0.06, (m - 0.012) * 0.6) / m; return [bx * k, -by * k];
}
function evalShot(sh, f) {
  const b = sh.build(f);
  const cam = finishCam(camKeys(sh.keys, f), f);
  let L = { ...LIGHTS[sh.light] };
  if (b.morning != null && sh.light === 'night') L = mixLight(LIGHTS.night, LIGHTS.morning, b.morning);
  const fp = sh.focus(f);
  // world-state hooks that need frame-level logic
  if (sh.track) { const t = sh.track(f); if (t) cam.look = lerp3(cam.look, t.p, t.w); }
  const objs = { ...DEF, ...(b.objs || {}) }; cam.blur = camBlur(sh, f, cam);
  if (objs._booth != null) { const bf = objs._booth; objs.boothPieces = bf; delete objs._booth; }
  return { shot: sh.id, xray: sh.xray ? sh.xray(f) : 0, sets: sh.sets, light: L, cam, dof: { focus: dist(cam.pos, fp), cinf: sh.cinf ?? 6, near: 0.6 }, actors: b.actors, fx: b.fx, objs, tv: b.tv, phone: b.phone, morning: b.morning ?? (sh.light === 'morning' ? 1 : 0), f };
}
export function plan(f) {
  const i = S.findIndex((x) => x === shotAt(f)), sh = S[i];
  const P0 = evalShot(sh, f);
  if (sh.mix && i > 0 && f < sh.a + sh.mix) { const prev = evalShot(S[i - 1], f); return { ...prev, mix: { other: P0, t: sm((f - sh.a + 1) / (sh.mix + 1)) } }; }
  return P0;
}
