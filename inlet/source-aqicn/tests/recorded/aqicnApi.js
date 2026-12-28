'use strict';
// Recorded World Air Quality Index API for the tests, written by hand in the
// shape of the documented API (aqicn.org/json-api/doc: the city and station
// feeds, with their HTTP 200 error answers); NOT captured from the real API.
// The stations and values in it are made up.

const ORIGIN = 'https://api.waqi.info';
const TOKEN = 'demo-token';
const station = (idx, name, aqi, iso, extra = {}) => ({ aqi, idx, attributions: [{ url: 'https://example.org/agency', name: 'Demo Environment Agency' }], city: { geo: [41.9961, 21.4317], name, url: `https://aqicn.org/city/demo/${idx}` }, dominentpol: 'pm25', iaqi: { pm25: { v: aqi }, pm10: { v: 40 }, no2: { v: 12.3 }, t: { v: 2.5 }, h: { v: 81 }, p: { v: 1021 }, w: { v: 1.5 }, ...extra }, time: { s: iso.slice(0, 19).replace('T', ' '), tz: '+01:00', v: Date.parse(iso) / 1000, iso },
  forecast: { daily: { pm25: [{ avg: 120, day: '2026-12-27', max: 150, min: 90 }, { avg: 98, day: '2026-12-28', max: 130, min: 70 }], uvi: [{ avg: 0, day: '2026-12-27', max: 1, min: 0 }] } } });

const createAqicnApi = () => {
  const now = { skopje: station(9356, 'Centar, Skopje, Macedonia', 155, '2026-12-27T09:00:00+01:00'), '@1451': station(1451, 'Demo Station', '-', '2026-12-27T08:00:00+01:00', { so2: { v: 3 } }) };
  const handler = (req) => {
    if (req.query.get('token') !== TOKEN) return { json: { status: 'error', data: 'Invalid key' } };
    const m = req.path.match(/^\/feed\/([^/]+)\/$/);
    const s = m && now[decodeURIComponent(m[1])];
    if (!s) return { json: { status: 'error', data: 'Unknown station' } };
    return { json: { status: 'ok', data: s } };
  };
  return { handler, advance: () => { now.skopje = station(9356, 'Centar, Skopje, Macedonia', 162, '2026-12-27T10:00:00+01:00'); } };
};

module.exports = { createAqicnApi, ORIGIN, TOKEN };
