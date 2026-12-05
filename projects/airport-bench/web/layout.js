// Shared coordinates (metres, y up) for world.js and story.js.
export const HALL = { x0: -36, x1: 36, z0: -14, z1: 14, h: 10 };
export const BENCH = { x: 0, z: -10.4, seat: 0.47, len: 2.6 };            // the red bench, facing +z (back to the glass wall)
export const BLUE_BENCHES = [-10.4, -6.9, -3.45, 3.45, 6.9, 10.4];          // same row, blue
export const BOARD = { x: 0, y: 6.55, z: -12.7, w: 7.6, h: 3.1 };          // departures board above the bench, faces +z
export const ARR = { x: 3.2, y: 4.15, z: -11.6 };                          // "ARRIVALS" sign with the arrow down at the bench
export const DOORS = { x: 36, z: 0, w: 4.4, h: 3.3 };                       // SORTIE sliding doors (east wall)
export const BOOTHS = { x: 27.5, zs: [-9, -3, 3, 9] };                       // passport booths; lanes between them at z = -6, 0, 6
export const BARRIER = { x: 29.4, z: 0 };
export const CAROUSEL = { x: -17.6, z: 8.3, half: 3.2, r: 1.4, y: 0.47, speed: 0.45 }; // oval belt (stadium), flaps housing at the west end
/** point on the belt centre-line: u in [0,1) around the loop -> [x, z, yaw] (yaw: rotation.y that turns +x into the travel direction) */
export const carPath = (u) => {
  const C = CAROUSEL, Ls = 2 * C.half, La = Math.PI * C.r, tot = 2 * Ls + 2 * La; let d = (((u % 1) + 1) % 1) * tot;
  if (d < Ls) return [C.x - C.half + d, C.z + C.r, 0];
  d -= Ls; if (d < La) { const a = d / C.r; return [C.x + C.half + Math.sin(a) * C.r, C.z + Math.cos(a) * C.r, a]; }
  d -= La; if (d < Ls) return [C.x + C.half - d, C.z - C.r, Math.PI];
  d -= Ls; const a = d / C.r; return [C.x - C.half - Math.sin(a) * C.r, C.z - Math.cos(a) * C.r, Math.PI + a];
};
export const CAR_LEN = 2 * (2 * CAROUSEL.half) + 2 * Math.PI * CAROUSEL.r;
export const COUNTERS = { x: -34.6, zs: [-10.4, -5.2, 0, 5.2, 10.4], names: ['LONDON', 'BRUXELLES', 'AMSTERDAM', 'ROMA', 'NEW YORK'] };
export const NEWS = { x0: -29, x1: -21 }, PHARMA = { x0: -15, x1: -7 }, CAFE = { x0: 1, x1: 11 }, SHOPZ = 14, SHOPD = 3.4;
export const RESTROOM = { x0: 14, x1: 24, z0: 14, z1: 22, door: 19 };
export const MAP = { x: 9, z: 2.5 };
export const CHAIRS = { z: -0.2, x0: -19, x1: -6 };                         // armrest chairs (night shot)
export const PILLARS = [[-24, -6], [-12, -6], [12, -6], [24, -6], [-24, 6], [-12, 6], [12, 6], [24, 6]];
export const CAL = { x: 12, y: 1.75, z: -5.42 };                            // calendar on the pillar (12,-6), facing +z
export const CLOCK = { x: 6, y: 6.2, z: 13.62 };                            // big wall clock above the cafe, facing -z
export const RUNWAY_Z = -118, RUNWAY2_Z = 236, GATES = [-24, 24];
export const CURB = { x0: 36, walk: 43, road0: 43, road1: 55 };
export const SKY = [[-18, 0], [0, 0], [18, 0]];                             // round skylights (x, z), radius 3
export const STUDIO = [3000, 0, 0], HOSPITAL = [3150, 0, 0], SHELTER = [3166, 0, 0];
