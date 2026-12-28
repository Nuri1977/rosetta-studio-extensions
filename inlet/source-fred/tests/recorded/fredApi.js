'use strict';
// Recorded FRED API for the tests, written by hand in the shape of the FRED API
// documentation (fred.stlouisfed.org/docs/api/fred); NOT captured from the real
// API. Every value in it is made up.
//
// api_key and file_type=json go in the query on api.stlouisfed.org/fred.
// /series answers { seriess: [...] }; /series/observations answers
// { count, offset, limit, observations: [{ realtime_start, realtime_end, date,
// value }] } with "." for a missing value, paging with limit and offset;
// /releases answers { releases }. A bad key answers 400 { error_code, error_message }.

const ORIGIN = 'https://api.stlouisfed.org';
const KEY = 'abcdefabcdefabcdefabcdefabcdef12';

const createFredApi = () => {
  let calls = 0;
  let extra = 0;
  const months = (from, n) => Array.from({ length: n }, (_, k) => { const d = new Date(Date.UTC(from, k, 1)); return d.toISOString().slice(0, 10); });
  const handler = (req) => {
    const q = req.query;
    if (q.get('api_key') !== KEY) return { status: 400, json: { error_code: 400, error_message: 'Bad Request.  The value for variable api_key is not registered.  Read https://fred.stlouisfed.org/docs/api/api_key.html for more information.' } };
    if (q.get('file_type') !== 'json') return { text: '<xml/>' };
    calls += 1;
    if (calls === 3) return { status: 429, json: { error_code: 429, error_message: 'Too Many Requests.  Exceeded Rate Limit' } };
    const id = q.get('series_id');
    if (req.path === '/fred/series') {
      if (!['UNRATE', 'GDP'].includes(id)) return { status: 400, json: { error_code: 400, error_message: 'Bad Request.  The series does not exist.' } };
      return { json: { realtime_start: '2026-12-28', realtime_end: '2026-12-28', seriess: [{ id, realtime_start: '2026-12-28', realtime_end: '2026-12-28', title: id === 'GDP' ? 'Gross Domestic Product' : 'Unemployment Rate', observation_start: '2020-01-01', observation_end: '2026-11-01', frequency: id === 'GDP' ? 'Quarterly' : 'Monthly', frequency_short: id === 'GDP' ? 'Q' : 'M', units: 'Percent', units_short: '%', seasonal_adjustment: 'Seasonally Adjusted', seasonal_adjustment_short: 'SA', last_updated: '2026-12-05 07:47:02-06', popularity: 95, notes: 'Made-up notes.' }] } };
    }
    if (req.path === '/fred/series/observations') {
      const start = q.get('observation_start');
      if (q.get('sort_order') !== 'asc' || !/^\d{4}-\d\d-\d\d$/.test(start || '')) return { status: 400, json: { error_code: 400, error_message: 'Bad Request.' } };
      const all = id === 'UNRATE' ? months(2020, 12 + extra) : months(2020, 3).filter((_, k) => k % 3 === 0).concat(['2020-04-01', '2020-07-01']);
      const rows = all.filter((d) => d >= start).map((date, k) => ({ realtime_start: '2026-12-28', realtime_end: '2026-12-28', date, value: id === 'GDP' && k === 1 ? '.' : String(3.5 + k / 10) }));
      const offset = Number(q.get('offset') || 0); const limit = Number(q.get('limit'));
      return { json: { realtime_start: '2026-12-28', realtime_end: '2026-12-28', observation_start: start, observation_end: '9999-12-31', units: 'lin', output_type: 1, file_type: 'json', order_by: 'observation_date', sort_order: 'asc', count: rows.length, offset, limit, observations: rows.slice(offset, offset + limit) } };
    }
    if (req.path === '/fred/releases') return { json: { realtime_start: '2026-12-28', realtime_end: '2026-12-28', order_by: 'release_id', sort_order: 'asc', count: 2, offset: 0, limit: 1000, releases: [{ id: 9, realtime_start: '2026-12-28', realtime_end: '2026-12-28', name: 'Advance Monthly Sales for Retail and Food Services', press_release: true, link: 'http://www.census.gov/retail/' }, { id: 10, realtime_start: '2026-12-28', realtime_end: '2026-12-28', name: 'Consumer Price Index', press_release: true, link: 'http://www.bls.gov/cpi/', notes: 'Made up.' }] } };
    return { status: 404, json: { error_code: 404, error_message: 'Not Found' } };
  };
  return { handler, advance: () => { extra = 1; } };
};

module.exports = { createFredApi, ORIGIN, KEY };
