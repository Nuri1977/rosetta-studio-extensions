'use strict';
// Recorded SMHI meteorological observations API for the tests, written by hand
// in the shape of the documented API (opendata.smhi.se, Meteorological
// Observations: the version, parameter and station data.json answers); NOT
// captured from the real API. The stations and values in it are made up.

const ORIGIN = 'https://opendata-download-metobs.smhi.se';
const H = 3600000;
const t0 = Date.parse('2026-12-10T00:00:00Z');
const obs = (i, v) => ({ date: t0 + i * H, value: String(v), quality: i % 2 ? 'G' : 'Y' });

const createSmhiApi = () => {
  const data = { 98210: [obs(0, -1.5), obs(1, -1.2), obs(2, -0.8)], 53430: [obs(0, 2.1), obs(1, 2.4)] };
  const handler = (req) => {
    const P = '/api/version/1.0';
    if (req.path === `${P}.json`) return { json: { key: '1.0', resource: [{ key: '1', title: 'Lufttemperatur', summary: 'momentanvärde, 1 gång/tim', unit: 'celsius' }, { key: '4', title: 'Vindhastighet', summary: 'medelvärde 10 min, 1 gång/tim', unit: 'meter per sekund' }] } };
    if (req.path === `${P}/parameter/1.json`) return { json: { key: '1', title: 'Lufttemperatur', station: [
      { key: 98210, name: 'Stockholm-Observatoriekullen A', owner: 'SMHI', ownerCategory: 'CLIM', latitude: 59.3417, longitude: 18.0549, height: 43.1, active: true, from: -2208988800000, to: t0 + 2 * H, updated: t0 + 2 * H },
      { key: 53430, name: 'Lund', owner: 'SMHI', ownerCategory: 'CLIM', latitude: 55.7137, longitude: 13.2124, height: 73, active: true, from: 1104537600000, to: t0 + H, updated: t0 + H }] } };
    const m = req.path.match(/^\/api\/version\/1\.0\/parameter\/1\/station\/(\d+)\/period\/latest-months\/data\.json$/);
    if (m && data[m[1]]) return { json: { value: data[m[1]], updated: Date.now(), parameter: { key: '1', name: 'Lufttemperatur', unit: 'degree celsius' }, station: { key: m[1], name: 'Demo', owner: 'SMHI', height: 40 }, period: { key: 'latest-months', from: t0 - 90 * 24 * H, to: t0 + 3 * H } } };
    return { status: 404, text: 'Resource not found' };
  };
  return { handler, advance: () => { data[98210].push(obs(3, -0.2), obs(4, 0.3)); data[53430].push(obs(2, 2.9)); } };
};

module.exports = { createSmhiApi, ORIGIN };
