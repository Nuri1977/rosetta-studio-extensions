'use strict';
// Recorded OpenAQ answers for the tests, written by hand in the shape of the
// OpenAQ API v3 documentation (docs.openaq.org); NOT captured from a real
// account. Every name in it is made up.
//
// Answers are { meta: { name, website, page, limit, found }, results }; lists
// take limit and page. Errors are { detail } (404) or { message } (401).
// One 429 on the way.

const ORIGIN = 'https://api.openaq.org';
const KEY = 'recorded-0000-key';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');

const createOpenaqApi = () => {
  let calls = 0;
  const loc = (id, n) => ({ id, name: `Recorded Station ${n}`, locality: 'Skopje', timezone: 'Europe/Skopje', country: { id: 1, code: 'MK', name: 'North Macedonia' }, owner: { id: 3, name: 'Recorded Agency' }, provider: { id: 4, name: 'Recorded Network' }, isMobile: false, isMonitor: true, instruments: [{ id: 2, name: 'Government Monitor' }], coordinates: { latitude: 41.99, longitude: 21.43 }, datetimeFirst: { utc: '2016-01-01T00:00:00Z', local: 'x' }, datetimeLast: { utc: iso(T0), local: 'x' } });
  const locations = { 2178: loc(2178, 1), 8118: loc(8118, 2) };
  const params = [{ id: 2, name: 'pm25', units: 'µg/m³', displayName: 'PM2.5', description: 'Particulate matter' }, { id: 3, name: 'o3', units: 'ppm', displayName: 'O₃', description: 'Ozone' }];
  const sensors = { 2178: [21781, 21782], 8118: [81181] };
  const sensor = (id) => { const p = params[id % 2]; return { id, name: `${p.name} ${p.units}`, parameter: { id: p.id, name: p.name, units: p.units, displayName: p.displayName }, datetimeFirst: { utc: '2016-01-01T00:00:00Z' }, datetimeLast: { utc: iso(T0) }, latest: { datetime: { utc: iso(T0) }, value: 12.5 } }; };
  const meas = {};
  for (const id of [21781, 21782, 81181]) {
    meas[id] = [];
    for (let k = 0; k < 1200; k += 1) { const t = T0 - (1200 - k) * H; meas[id].push({ value: (k % 50) + 0.5, flagInfo: { hasFlags: false }, parameter: { id: 2, name: 'pm25', units: 'µg/m³' }, period: { label: 'raw', interval: '01:00:00', datetimeFrom: { utc: iso(t), local: 'x' }, datetimeTo: { utc: iso(t + H), local: 'x' } } }); }
  }
  const ok = (rows, q) => { const lim = Number(q.get('limit') || 100); const p = Number(q.get('page') || 1); return { json: { meta: { name: 'openaq-api', website: '/', page: p, limit: lim, found: rows.length > 1000 ? '>1000' : rows.length }, results: rows.slice((p - 1) * lim, p * lim) } }; };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { message: 'Unauthorized. A valid API key must be provided in the X-API-Key header.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    let m = req.path.match(/^\/v3\/locations\/(\d+)(\/sensors)?$/);
    if (m) {
      if (!locations[m[1]]) return { status: 404, json: { detail: 'Location not found' } };
      return m[2] ? ok(sensors[m[1]].map(sensor), req.query) : ok([locations[m[1]]], req.query);
    }
    m = req.path.match(/^\/v3\/sensors\/(\d+)\/measurements$/);
    if (m && meas[m[1]]) {
      const from = Date.parse(req.query.get('datetime_from')); const to = Date.parse(req.query.get('datetime_to'));
      return ok(meas[m[1]].filter((x) => Date.parse(x.period.datetimeFrom.utc) >= from && Date.parse(x.period.datetimeFrom.utc) <= to), req.query);
    }
    if (req.path === '/v3/parameters') return ok(params, req.query);
    return { status: 404, json: { detail: 'Not Found' } };
  };
  const advance = () => { for (const id of [21781, 21782, 81181]) meas[id].push({ ...meas[id][0], period: { label: 'raw', interval: '01:00:00', datetimeFrom: { utc: iso(T0), local: 'x' }, datetimeTo: { utc: iso(T0 + H), local: 'x' } } }); };
  return { key: KEY, handler, advance };
};

module.exports = { createOpenaqApi, ORIGIN };
