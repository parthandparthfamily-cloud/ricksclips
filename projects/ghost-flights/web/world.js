// World: every set is built once at the origin; only the active shot's set is visible.
import { THREE } from './lib3.js';
import { makeFx } from './fxpool.js';
import { buildCabin } from './set_cabin.js';
import { buildApron } from './set_apron.js';
import { buildSky } from './set_sky.js';
import { buildOps } from './set_ops.js';
import { buildHall } from './set_hall.js';
import { buildTerminal } from './set_terminal.js';

export function buildWorld(scene, ctx) {
  const root = new THREE.Group(); scene.add(root);
  const SETS = { cabin: buildCabin(root), apron: buildApron(root), sky: buildSky(root), ops: buildOps(root), hall: buildHall(root), terminal: buildTerminal(root) };
  const fx = makeFx(scene);
  return {
    sets: SETS,
    update(f, S, st, cam) {
      for (const k in SETS) SETS[k].group.visible = k === S.set;
      SETS[S.set].update(f, st, cam, S);
    },
    fx,
  };
}
