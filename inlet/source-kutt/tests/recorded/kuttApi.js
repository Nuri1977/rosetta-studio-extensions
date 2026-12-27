'use strict';
// Recorded Kutt API v2 for the tests, written by hand in the shape of Kutt's
// API documentation (docs.kutt.it); NOT captured from a real account. Every
// name and address in it is made up.
//
// X-API-KEY: <key>. Links are { limit, skip, total, data } with limit (50 at
// most) and skip; /users is { email, domains }. Errors are { error }.

const ORIGIN = 'https://kutt.it';
const KEY = 'ExampleKuttKey0000000000000000000000000';
const HOUR = 3600 * 1000;

const createKuttApi = () => {
  let calls = 0;
  const T0 = Date.now() - 10 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const link = (k) => ({ id: `0a1b2c3d-0000-4000-8000-${String(k).padStart(12, '0')}`, address: `ab${k}`, link: `https://kutt.it/ab${k}`, target: `https://example.com/page/${k}`, description: null, domain: null, banned: false, password: k === 1, expire_in: null, visit_count: k * 2, created_at: iso(T0 + k * HOUR), updated_at: iso(T0 + k * HOUR) });
  const data = { links: Array.from({ length: 53 }, (_, k) => link(k)), domains: [{ id: 'd1', address: 'go.example.com', homepage: 'https://example.com', banned: false, created_at: iso(T0), updated_at: iso(T0) }] };
  const stats = (k) => ({ total: k * 2, updated_at: iso(T0 + HOUR), allTime: { stats: { browser: [{ name: 'chrome', value: k }], os: [{ name: 'linux', value: k }], country: [{ name: 'MK', value: k }], referrer: [] }, views: [k, 0, 1] }, lastDay: { stats: {}, views: [] }, lastWeek: { stats: {}, views: [] }, lastMonth: { stats: {}, views: [0, k] } });
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { error: 'API key is not correct.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests.' } };
    if (req.path === '/api/v2/links') {
      const limit = Math.min(Number(req.query.get('limit') || 10), 50);
      const skip = Number(req.query.get('skip') || 0);
      return { json: { limit, skip, total: data.links.length, data: data.links.slice(skip, skip + limit) } };
    }
    if (req.path === '/api/v2/users') return { json: { email: 'amelie@example.com', domains: data.domains } };
    const m = req.path.match(/^\/api\/v2\/links\/([\w-]+)\/stats$/);
    const i = m ? data.links.findIndex((l) => l.id === m[1]) : -1;
    if (i >= 0) return { json: stats(i) };
    return { status: 404, json: { error: 'Not found.' } };
  };
  const advance = () => { data.links[2] = { ...data.links[2], target: 'https://example.com/moved' }; data.links.push(link(99)); };
  return { handler, key: KEY, advance };
};

module.exports = { createKuttApi, ORIGIN };
