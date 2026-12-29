'use strict';
// Recorded Grid Status answers for the tests, written by hand in the shape of
// the Grid Status API documentation (docs.gridstatus.io); NOT captured from
// the real service. Every figure in it is made up.
//
// /v1/datasets?page=&page_size= and /v1/datasets/{id}/query?start_time=
// &end_time=&page_size=&cursor= answer { status_code, data, meta: { page,
// page_size, hasNextPage, cursor } }; the key goes in x-api-key, and a wrong
// one is 401 { detail }.

const ORIGIN = 'https://api.gridstatus.io';
const H = 3600000;
const KEY = 'test-key';

const createGridstatusApi = (startMs, hours) => {
  let last = startMs + (hours - 1) * H;
  const iso = (t) => new Date(t).toISOString().replace('.000Z', '+00:00');
  const DS = {
    ercot_fuel_mix: (t) => [{ interval_start_utc: iso(t), interval_end_utc: iso(t + H), coal: 9000, natural_gas: 20000 + (t / H) % 100, nuclear: 5000, solar: (t / H) % 24 > 12 ? 8000 : 0, wind: 12000 }],
    pjm_lmp: (t) => ['WESTERN HUB', 'AEP'].map((loc, i) => ({ interval_start_utc: iso(t), interval_end_utc: iso(t + H), location: loc, location_type: 'HUB', market: 'REAL_TIME_HOURLY', lmp: 30 + i + (t / H) % 7, energy: 29.5, congestion: 0.3, loss: 0.2 })),
  };
  const ds = Object.keys(DS).map((id) => ({ id, name: id.replace(/_/g, ' '), description: `The ${id} dataset`, source: id.split('_')[0], earliest_available_time_utc: iso(startMs), latest_available_time_utc: iso(last), last_checked_time_utc: iso(last), primary_key_columns: ['interval_start_utc'], time_index_column: 'interval_start_utc', publish_time_column: null, data_frequency: '1_HOUR', all_columns: [{ name: 'interval_start_utc', type: 'TIMESTAMP' }] }));
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { detail: 'Invalid API key' } };
    if (req.path === '/v1/datasets') { const size = Number(req.query.get('page_size') || 50); const page = Number(req.query.get('page') || 1); return { json: { status_code: 200, data: ds.slice((page - 1) * size, page * size), meta: { page, page_size: size, hasNextPage: page * size < ds.length } } }; }
    const m = req.path.match(/^\/v1\/datasets\/([a-z0-9_]+)\/query$/);
    if (!m || !DS[m[1]]) return { status: 404, json: { detail: `Dataset ${m ? m[1] : req.path} not found` } };
    const from = Date.parse(req.query.get('start_time') || iso(startMs)); const to = Date.parse(req.query.get('end_time') || iso(last + H));
    const all = [];
    for (let t = Math.max(startMs, Math.ceil(from / H) * H); t <= Math.min(last, to); t += H) all.push(...DS[m[1]](t));
    const size = Math.min(Number(req.query.get('page_size') || req.query.get('limit') || 1000), 50000);
    const off = Number(req.query.get('cursor') || 0);
    const data = all.slice(off, off + size);
    const more = off + size < all.length;
    return { json: { status_code: 200, data, meta: { page: Math.floor(off / size) + 1, page_size: size, hasNextPage: more, cursor: more ? String(off + size) : null } } };
  };
  const advance = () => { last += 5 * H; };
  return { handler, advance, KEY };
};

module.exports = { createGridstatusApi, ORIGIN };
