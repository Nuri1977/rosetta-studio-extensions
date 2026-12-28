'use strict';
// Recorded CityBikes API for the tests, written by hand in the shape of its
// documentation (api.citybik.es/v2/); NOT captured from the real API. Every
// network, station and count in it is made up.
//
// No key. /v2/networks answers { networks: [...] }; /v2/networks/<id>
// answers { network: { ..., stations: [{ id, name, latitude, longitude,
// free_bikes, empty_slots, timestamp, extra }] } }. An unknown network is HTTP
// 404 { error: "Not found" }.

const ORIGIN = 'https://api.citybik.es';

const createCitybikesApi = () => {
  const nets = { 'demo-bikes': { city: 'Skopje', country: 'MK' }, 'river-cycle': { city: 'Ohrid', country: 'MK' } };
  let at = '2026-12-28T06:00:00.000000Z';
  const st = (net, n, free, time) => ({ id: `${net}-${n}`, name: `Station ${n}`, latitude: 41.99 + n / 100, longitude: 21.43, free_bikes: free, empty_slots: 10 - free, timestamp: time, extra: { uid: `${n}`, address: `${n} Main Street`, slots: 10, ebikes: 1, normal_bikes: free - 1, renting: 1, returning: 1 } });
  let stations = () => ({ 'demo-bikes': [st('demo-bikes', 1, 4, at), st('demo-bikes', 2, 7, at)], 'river-cycle': [st('river-cycle', 1, 2, at)] });
  const handler = (req) => {
    if (req.path === '/v2/networks') return { json: { networks: Object.entries(nets).map(([id, l]) => ({ id, name: `${id} share`, href: `/v2/networks/${id}`, company: ['Demo Mobility'], location: { city: l.city, country: l.country, latitude: 41.99, longitude: 21.43 }, gbfs_href: null, source: null })) } };
    const m = /^\/v2\/networks\/([^/]+)$/.exec(req.path);
    if (!m || !nets[m[1]]) return { status: 404, json: { error: 'Not found' } };
    return { json: { network: { id: m[1], name: `${m[1]} share`, location: nets[m[1]], stations: stations()[m[1]] } } };
  };
  return { handler, advance: () => { const first = at; at = '2026-12-28T06:30:00.000000Z'; stations = () => ({ 'demo-bikes': [st('demo-bikes', 1, 3, at), st('demo-bikes', 2, 7, first)], 'river-cycle': [st('river-cycle', 1, 2, first)] }); } };
};

module.exports = { createCitybikesApi, ORIGIN };
