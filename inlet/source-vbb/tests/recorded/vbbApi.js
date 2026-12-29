'use strict';
// Recorded vbb-rest API for the tests, written by hand in the shape of the
// documented API (v6.vbb.transport.rest: /stops/:id, /stops/:id/departures and
// /stops/:id/arrivals); NOT captured from the real service. The trips and
// times in it are made up.

const ORIGIN = 'https://v6.vbb.transport.rest';
const stop = { type: 'stop', id: '900100003', name: 'S+U Alexanderplatz (Berlin)', location: { type: 'location', id: '900100003', latitude: 52.521508, longitude: 13.411267 }, products: { suburban: true, subway: true, tram: true, bus: true, ferry: false, express: false, regional: true } };
const line = (name, product) => ({ type: 'line', id: name.toLowerCase(), fahrtNr: '1234', name, public: true, adminCode: 'BVU', productName: product === 'subway' ? 'U' : 'S', mode: 'train', product, operator: { type: 'operator', id: 'berliner-verkehrsbetriebe', name: 'Berliner Verkehrsbetriebe' } });
const trip = (id, platformStop, when, planned, delay, l, product, dir) => ({ tripId: id, stop: { type: 'stop', id: platformStop, name: 'S+U Alexanderplatz (Berlin)' }, when, plannedWhen: planned, delay, platform: '1', plannedPlatform: '1', prognosisType: 'prognosed', direction: dir, provenance: null, line: line(l, product), remarks: [{ type: 'hint', code: 'bf', text: 'barrier-free' }], origin: null, destination: { type: 'stop', id: '900120003', name: dir } });

const createVbbApi = () => {
  const deps = [trip('1|1001|2|86|28122026', '900100703', '2026-12-28T10:02:00+01:00', '2026-12-28T10:00:00+01:00', 120, 'U2', 'subway', 'S+U Pankow'), trip('1|1002|0|86|28122026', '900100703', '2026-12-28T10:05:00+01:00', '2026-12-28T10:05:00+01:00', 0, 'U5', 'subway', 'Hönow')];
  const arrs = [{ ...trip('1|2001|1|86|28122026', '900100003', '2026-12-28T10:04:00+01:00', '2026-12-28T10:04:00+01:00', 0, 'S5', 'suburban', null), direction: null, provenance: 'S Westkreuz', cancelled: true, when: null, delay: null }];
  const handler = (req) => {
    const m = req.path.match(/^\/stops\/(\d+)(?:\/(departures|arrivals))?$/);
    if (!m || m[1] !== '900100003') return { status: 404, json: { message: 'Not Found', statusCode: 404 } };
    if (!m[2]) return { json: stop };
    if (!(Number(req.query.get('duration')) > 0)) return { status: 400, json: { message: 'duration must be a number' } };
    return { json: m[2] === 'departures' ? { departures: deps, realtimeDataUpdatedAt: 1766912400 } : { arrivals: arrs, realtimeDataUpdatedAt: 1766912400 } };
  };
  return { handler, advance: () => { deps[0] = { ...deps[0], when: '2026-12-28T10:04:00+01:00', delay: 240 }; deps.push(trip('1|1003|0|86|28122026', '900100703', '2026-12-28T10:10:00+01:00', '2026-12-28T10:10:00+01:00', 0, 'U8', 'subway', 'S+U Wittenau')); } };
};

module.exports = { createVbbApi, ORIGIN };
