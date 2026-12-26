'use strict';
// Recorded GoatCounter API for the tests, written by hand in the shape of
// GoatCounter's API documentation (goatcounter.com/help/api); NOT captured
// from a real site. Every name and address in it is made up.
//
// Bearer token. /paths takes limit and after (the id to page after) and
// answers { paths, more }; stats take start and end (dates) and answer
// { stats, more }. Errors are { error }; one 429.

const ORIGIN = 'https://mysite.goatcounter.com';
const AUTH = 'Bearer gc_recorded_token';
const DAY = 24 * 3600 * 1000;

const createGoatcounterApi = () => {
  let calls = 0;
  const T0 = Date.now() - 40 * DAY;
  const day = (t) => new Date(t).toISOString().slice(0, 10);
  const paths = Array.from({ length: 450 }, (_, k) => ({ id: k + 1, path: k % 50 ? `/blog/post-${k}` : `click-${k}`, title: `Post ${k}`, event: k % 50 === 0 }));
  const totals = Array.from({ length: 30 }, (_, k) => ({ day: day(T0 + k * DAY), daily: 100 + k, hourly: Array.from({ length: 24 }, (_, h) => (h === 12 ? 100 + k : 0)) }));
  const sites = [{ id: 1, parent: null, code: 'mysite', cname: 'stats.example.com', link_domain: 'example.com', state: 'a', settings: { public: 'private' }, created_at: '2023-01-01T00:00:00Z', updated_at: '2024-01-01T00:00:00Z' }];
  const top = { browsers: [{ id: 'Firefox', name: 'Firefox', count: 1200 }, { id: 'Chrome', name: 'Chrome', count: 2400 }], systems: [{ id: 'Linux', name: 'Linux', count: 900 }], locations: [{ id: 'MK', name: 'North Macedonia', count: 300 }, { id: 'NL', name: 'Netherlands', count: 200 }] };
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { error: 'unknown token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'rate limited' } };
    const q = req.query;
    if (req.path === '/api/v0/me') return { json: { user: { id: 1, email: 'me@example.com' } } };
    if (req.path === '/api/v0/sites') return { json: { sites } };
    if (req.path === '/api/v0/paths') {
      const limit = Math.min(Number(q.get('limit') || 20), 200);
      const rows = paths.filter((p) => p.id > Number(q.get('after') || 0));
      return { json: { paths: rows.slice(0, limit), more: rows.length > limit } };
    }
    if (req.path.startsWith('/api/v0/stats/')) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(q.get('start') || '') || !/^\d{4}-\d{2}-\d{2}$/.test(q.get('end') || '')) return { status: 400, json: { error: 'start and end are required' } };
      const kind = req.path.slice('/api/v0/stats/'.length);
      if (kind === 'total') { const stats = totals.filter((t) => t.day >= q.get('start') && t.day <= q.get('end')); return { json: { total: stats.reduce((a, t) => a + t.daily, 0), total_events: 0, stats } }; }
      if (top[kind]) return { json: { stats: top[kind], more: false } };
    }
    return { status: 404, json: { error: 'not found' } };
  };
  return { handler, advance: () => { totals.push({ day: day(Date.now()), daily: 7, hourly: Array(24).fill(0) }); top.locations.push({ id: 'DE', name: 'Germany', count: 5 }); } };
};

module.exports = { createGoatcounterApi, ORIGIN };
