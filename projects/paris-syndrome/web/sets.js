import { buildStreet } from './set_street.js';
import { buildBedroom, buildMetro, buildWard, buildOffice } from './set_rooms.js';
import { buildHospExt, buildAirport } from './set_out.js';
export function buildSets(ctx) {
  return { street: buildStreet(ctx), bedroom: buildBedroom(ctx), metro: buildMetro(ctx), ward: buildWard(ctx), office: buildOffice(ctx), hospext: buildHospExt(ctx), airport: buildAirport(ctx) };
}
