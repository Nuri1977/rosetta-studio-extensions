'use strict';
// Recorded NOAA CO-OPS Tides and Currents API for the tests, written by hand in
// the shape of the documented APIs (api.tidesandcurrents.noaa.gov: the metadata
// API mdapi/prod/webapi/stations and the data API api/prod/datagetter with
// format=json); NOT captured from the real service. The levels are made up.

const ORIGIN = 'https://api.tidesandcurrents.noaa.gov';
const station = (id, name, state, lat, lng) => ({ tidal: true, greatlakes: false, shefcode: 'FTPC1', details: {}, id, name, lat, lng, affiliations: 'NWLORTS', portscode: '', state, timezone: 'PST', timezonecorr: -8 });

const createNoaaTidesApi = () => {
  const levels = [
    { t: '2026-12-26 23:54', v: '1.512', s: '0.004', f: '0,0,0,0', q: 'p' },
    { t: '2026-12-27 00:00', v: '1.534', s: '0.003', f: '0,0,0,0', q: 'p' },
    { t: '2026-12-27 00:06', v: '', s: '', f: '1,0,0,0', q: 'p' },
  ];
  const temps = [{ t: '2026-12-27 00:00', v: '11.2', f: '0,0,0' }];
  const all = [station('9414290', 'San Francisco', 'CA', 37.8063, -122.4659), station('8518750', 'The Battery', 'NY', 40.7006, -74.0142)];
  const inRange = (rows, q) => {
    const b = q.get('begin_date'); const e = q.get('end_date');
    const d = (r) => r.t.slice(0, 10).replace(/-/g, '');
    return rows.filter((r) => d(r) >= b && d(r) <= e);
  };
  const handler = (req) => {
    if (req.path === '/mdapi/prod/webapi/stations.json') return { json: { count: all.length, units: null, stations: all } };
    if (req.path === '/mdapi/prod/webapi/stations/9414290.json') return { json: { count: 1, units: null, stations: [all[0]] } };
    if (req.path !== '/api/prod/datagetter') return { status: 404, json: { error: { message: 'Not found' } } };
    const q = req.query;
    if (q.get('format') !== 'json' || q.get('time_zone') !== 'gmt' || !/^\d{8}$/.test(q.get('begin_date') || '') || !/^\d{8}$/.test(q.get('end_date') || '')) return { json: { error: { message: 'Wrong or missing parameters' } } };
    if (q.get('station') !== '9414290') return { json: { error: { message: 'No data was found. This product may not be offered at this station at the requested time.' } } };
    const metadata = { id: '9414290', name: 'San Francisco', lat: '37.8063', lon: '-122.4659' };
    if (q.get('product') === 'water_level') { const data = inRange(levels, q); return data.length ? { json: { metadata, data } } : { json: { error: { message: 'No data was found.' } } }; }
    if (q.get('product') === 'air_temperature') { const data = inRange(temps, q); return data.length ? { json: { metadata, data } } : { json: { error: { message: 'No data was found.' } } }; }
    if (q.get('product') === 'predictions' && q.get('interval') === 'hilo') return { json: { predictions: [{ t: '2026-12-28 03:12', v: '1.802', type: 'H' }, { t: '2026-12-28 09:40', v: '-0.121', type: 'L' }] } };
    return { json: { error: { message: 'Wrong product' } } };
  };
  return { handler, advance: () => { levels.push({ t: '2026-12-27 00:12', v: '1.561', s: '0.002', f: '0,0,0,0', q: 'p' }); } };
};

module.exports = { createNoaaTidesApi, ORIGIN };
