// Story for "Stuck at the Airport": 51 compositions timed to the voice (30 fps, TOTAL frames). Shots live in story_a/b/c.js.
import { finishCam, camK, LT, dist } from './story_lib.js';
import { SA } from './story_a.js';
let SB = [], SCC = [];
try { SB = (await import('./story_b.js')).SB; } catch (e) { console.log('story_b missing', e.message); }
try { SCC = (await import('./story_c.js')).SCC; } catch (e) { console.log('story_c missing', e.message); }
export const FPS = 30, TOTAL = 2349;
export const SHOTS = [...SA, ...SB, ...SCC].map((s, i) => ({ seed: i + 1, ...s }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const frameState = (f, S) => {
  const i = SHOTS.indexOf(S), nx = SHOTS[i + 1];
  let cam = typeof S.cam === 'function' ? S.cam(f) : camK(S.cam, f);
  cam = finishCam({ ...cam, pos: [...cam.pos], look: [...cam.look] }, f, S, nx);
  const L = typeof S.L === 'function' ? S.L(f) : LT[S.L || 'day'];
  const r = S.run ? S.run(f, cam) : {};
  return { cam: { ...cam, focus: r.focus ?? S.focus ?? dist(cam.pos, cam.look), cinf: r.cinf ?? S.cinf ?? 5, near: 1, flash: r.flash || 0, shadowAt: r.shadowAt },
    L: r.L || L, world: r.world || {}, actors: r.actors || [], fx: r.fx || [] };
};
