'use strict';
// Code the OpenSky config cannot say on its own.
//
// - states: /states/all gives each aircraft as a list of values in a fixed
//   order; this names them.
// - readArrivals, readDepartures: /flights/arrival and /flights/departure take
//   at most seven days in one question and answer HTTP 404 when no flight is
//   found; these read one day at a time from where the read starts and treat
//   a 404 as no flights.

const FIELDS = ['icao24', 'callsign', 'origin_country', 'time_position', 'last_contact', 'longitude', 'latitude', 'baro_altitude', 'on_ground', 'velocity', 'true_track', 'vertical_rate', 'sensors', 'geo_altitude', 'squawk', 'spi', 'position_source', 'category'];

const states = (body) => ((body && body.states) || []).map((s) => {
  const r = { time: body.time ?? null };
  FIELDS.forEach((f, i) => { if (f !== 'sensors') r[f] = s[i] ?? null; });
  if (typeof r.callsign === 'string') r.callsign = r.callsign.trim() || null;
  return r;
});

const DAY = 86400;
const flights = (kind) => async function* read({ start, slice, send, now }) {
  const end = Math.floor((now ? Date.parse(now) : Date.now()) / 1000);
  let from = Math.floor((start ? Date.parse(start) : (end * 1000) - 2 * DAY * 1000) / 1000);
  while (from < end) {
    const to = Math.min(from + DAY, end);
    let res;
    try {
      res = await send({ path: `/flights/${kind}`, query: { airport: slice.value, begin: from, end: to } }); // eslint-disable-line no-await-in-loop
    } catch (error) {
      if (error.status !== 404) throw error;
      res = { body: [] };
    }
    for (const f of Array.isArray(res.body) ? res.body : []) yield { ...f, airport: slice.value, callsign: typeof f.callsign === 'string' ? f.callsign.trim() || null : null };
    from = to;
  }
};

module.exports = { states, readArrivals: flights('arrival'), readDepartures: flights('departure') };
