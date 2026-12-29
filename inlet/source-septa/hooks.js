'use strict';
// Hooks of the SEPTA source: two answers of SEPTA's real-time API nest their
// records under names that change (a heading with the time for arrivals, the
// route number for vehicles), which a config path cannot follow, so these
// flatten them into plain records.

const lists = (v) => (Array.isArray(v) ? v : v && typeof v === 'object' ? [v] : []);

// { "<Station> Departures: <time>": [{ Northbound: [..] }, { Southbound: [..] }] }
exports.parseArrivals = (body) => {
  const out = [];
  for (const groups of Object.values(body && typeof body === 'object' ? body : {})) {
    for (const group of lists(groups)) {
      for (const [direction, trains] of Object.entries(group || {})) {
        for (const t of lists(trains)) out.push({ ...t, direction: t.direction || direction });
      }
    }
  }
  return out;
};

// { routes: [{ "17": [vehicle, ..], "21": [..] }] }
exports.parseVehicles = (body) => {
  const out = [];
  for (const block of lists(body && body.routes)) {
    for (const [route, vehicles] of Object.entries(block || {})) {
      for (const v of lists(vehicles)) out.push({ ...v, route: v.route_id || route });
    }
  }
  return out;
};
