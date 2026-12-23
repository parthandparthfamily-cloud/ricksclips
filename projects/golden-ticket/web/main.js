import { THREE, renderView, composite, E, clamp, lerp, rad } from './core.js';
import { S as SA } from './sets_a.js';
import { S as SB } from './sets_b.js';
import { S as SC } from './sets_c.js';
import { SHOTS, TOTAL } from './story.js';
import { camAt } from './act.js';
const MK = { ...SA, ...SB, ...SC }, sets = {};
export const getSet = (n) => { if (!sets[n]) { const g = new THREE.Group(); sets[n] = { group: g, ...MK[n](g) }; } return sets[n]; };
const yaw = (C, a, b = 0) => { const p = new THREE.Vector3(...C.pos), d = new THREE.Vector3(...C.look).sub(p); d.applyAxisAngle(new THREE.Vector3(0, 1, 0), rad(a)); d.y += d.length() * Math.tan(rad(b)); return { ...C, look: p.add(d).toArray() }; };
const view = (sh, T, tw = {}) => { const st = getSet(sh.set), t = T - sh.t0; let C = camAt(sh, t, T); if (tw.yaw || tw.pit) C = yaw(C, tw.yaw || 0, tw.pit || 0); if (tw.fov) C.fov *= tw.fov; const L = sh.light ? { ...st.light, ...(typeof sh.light === 'function' ? sh.light(t, T) : sh.light) } : st.light;
  return { set: st, cam: C, light: L, time: T, focus: sh.focus ? (typeof sh.focus === 'function' ? sh.focus(t, C) : Math.hypot(...C.pos.map((v, i) => v - sh.focus[i]))) : undefined, cinf: sh.cinf, near: sh.near, actors: () => (sh.actors ? sh.actors(t, T, st).flat() : []), update: () => { st.update && st.update(T); sh.fx && sh.fx(t, T, st); } }; };
window.renderFrame = (f) => {
  const T = f / 30; let i = SHOTS.findIndex((s, k) => T < (SHOTS[k + 1]?.t0 ?? 1e9)); const near = (j) => { const s = SHOTS[j]; if (!s || !s.tr || s.tr.k === 'cut') return null; const d = s.tr.d ?? .24, k = (T - (s.t0 - d / 2)) / d; return k > 0 && k < 1 ? k : null; };
  let j = null, k = near(i); if (k !== null && i > 0) j = i; else { k = near(i + 1); if (k !== null) j = i + 1; }
  if (j === null) { renderView(view(SHOTS[i], T), 0); composite(); return true; }
  const A = SHOTS[j - 1], B = SHOTS[j], tr = B.tr, dir = tr.dir || [1, 0];
  if (tr.k === 'whip') { const o = E.in2(k) * 26, n = (1 - E.out(k)) * -34; renderView(view(A, T, { yaw: -dir[0] * o, pit: dir[1] * o }), 0); renderView(view(B, T, { yaw: -dir[0] * n, pit: dir[1] * n }), 1); const s = Math.sin(Math.PI * k) * .2; composite({ k: clamp((k - .18) / .64), blur: [dir[0] * s, dir[1] * s * .56] }); }
  else if (tr.k === 'zoom') { const s = tr.out ? -1 : 1; renderView(view(A, T, { fov: 1 - s * .45 * E.in2(k) }), 0); renderView(view(B, T, { fov: 1 + s * .5 * (1 - E.out(k)) }), 1); composite({ k: clamp((k - .2) / .6), zoom: Math.sin(Math.PI * k) * .3 }); }
  else if (tr.k === 'iris') { renderView(view(A, T), 0); renderView(view(B, T), 1); const r = E.in2(k) * (tr.heart ? 1.75 : 1.25); composite({ iris: [tr.at?.[0] ?? .5, tr.at?.[1] ?? .5, r], heart: tr.heart ? 1 : 0 }); }
  else { renderView(view(A, T), 0); renderView(view(B, T), 1); composite({ k: E.smooth(k) * .5 + k * .5 }); }
  return true;
};
window.renderTest = (set, cam, actors = [], T = 1) => { const st = getSet(set); renderView({ set: st, cam, light: st.light, time: T, cinf: cam.cinf ?? 6, actors: () => actors.map((a) => ({ ...a, who: window.CAST[a.w] })), update: () => st.update && st.update(T) }, 0); composite(); return true; };
import { C } from './cast.js'; window.CAST = C; window.SHOTS = SHOTS; window.TOTAL = TOTAL; window.ready = true;

window.fitReport = () => SHOTS.map((sh, i) => { const t1 = SHOTS[i + 1]?.t0 ?? TOTAL / 30, D = t1 - sh.t0; const st = getSet(sh.set); return { id: sh.id, D: +D.toFixed(2), r: [.3, .55, .95].map((q) => { const t = Math.max(.42, D * q), C = camAt(sh, Math.min(t, D), sh.t0 + t), cam = new THREE.PerspectiveCamera(C.fov, 9 / 16, .01, 500); cam.position.set(...C.pos); cam.lookAt(...C.look); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); return (sh.actors ? sh.actors(t, sh.t0 + t, st).flat() : []).filter((a) => a && !a.hide).slice(0, 5).map((a) => { const s = a.s || 1, v = new THREE.Vector3(a.p[0], a.p[1] + (a.o.pose === 'sit' ? .83 : 1.42) * s, a.p[2]).project(cam), w = new THREE.Vector3(a.p[0], a.p[1] + 1.42 * s, a.p[2]).distanceTo(cam.position), r = .36 * s / (w * Math.tan(rad(C.fov / 2))); return `${a.who.id}:${(v.x - r / .5625).toFixed(2)}/${(v.x + r / .5625).toFixed(2)} y${(v.y - r).toFixed(2)}/${(v.y + r).toFixed(2)}`; }).join('  '); }) }; });