'use strict';
// Recorded Gcore CDN API for the tests, written by hand in the shape of
// Gcore's API reference (gcore.com/docs/api-reference/cdn); NOT captured from
// a real account. Every name in it is made up.
//
// Authorization: apikey <token> on api.gcore.com. /cdn/resources and
// /cdn/origin_groups with limit and offset answer { count, next, previous,
// results }; /cdn/resources/{id}/rules answers a bare list.

const ORIGIN = 'https://api.gcore.com';
const TOKEN = '1234_gcore_recorded';

const createGcoreApi = () => {
  let calls = 0;
  const resources = [];
  const add = (k) => resources.push({ id: 200000 + k, name: null, description: '', cname: `cdn${k}.example.test`, secondaryHostnames: k % 5 === 0 ? [`img${k}.example.test`] : [], active: k % 9 !== 0, enabled: true, status: k % 9 === 0 ? 'suspended' : 'active', deleted: false, suspended: k % 9 === 0, suspend_date: k % 9 === 0 ? '2026-06-01T00:00:00.000000Z' : null, originGroup: 300 + (k % 3), originGroup_name: `origins-${k % 3}`, originProtocol: 'HTTPS', sslEnabled: true, sslData: 41, shielded: k % 2 === 0, shield_dc: k % 2 === 0 ? 'Frankfurt' : null, client: 777, options: { edge_cache_settings: { enabled: true, value: '4d' } }, rules: [], created: '2026-01-10T10:00:00.000000Z', updated: '2026-01-10T10:00:00.000000Z' });
  for (let k = 0; k < 120; k += 1) add(k);
  const groups = [0, 1, 2].map((i) => ({ id: 300 + i, name: `origins-${i}`, use_next: true, proxy_next_upstream: ['error', 'timeout'], has_related_resources: true, sources: [{ source: `origin${i}.example.test`, backup: false, enabled: true }, { source: `backup${i}.example.test`, backup: true, enabled: i !== 2 }] }));
  const rules = (rid) => (rid % 40 === 0 ? [{ id: rid * 10 + 1, name: 'Images', rule: '/img/.*', ruleType: 0, active: true, weight: 1, originGroup: null, overrideOriginProtocol: null, options: { edge_cache_settings: { enabled: true, value: '30d' } } }, { id: rid * 10 + 2, name: 'No cache API', rule: '/api/.*', ruleType: 0, active: false, weight: 2, originGroup: 301, overrideOriginProtocol: 'HTTP', options: {} }] : []);
  const page = (req, all) => {
    const limit = Number(req.query.get('limit') || 0);
    if (!limit) return all;
    const offset = Number(req.query.get('offset') || 0);
    const next = offset + limit < all.length ? `${ORIGIN}${req.path}?limit=${limit}&offset=${offset + limit}` : null;
    return { count: all.length, next, previous: offset ? `${ORIGIN}${req.path}?limit=${limit}&offset=${Math.max(0, offset - limit)}` : null, results: all.slice(offset, offset + limit) };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `apikey ${TOKEN}`) return { status: 401, json: { message: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (req.path === '/cdn/resources') return { json: page(req, resources) };
    if (req.path === '/cdn/origin_groups') return { json: page(req, groups) };
    const m = req.path.match(/^\/cdn\/resources\/(\d+)\/rules$/);
    if (m && resources.some((r) => r.id === Number(m[1]))) return { json: rules(Number(m[1])) };
    return { status: 404, json: { message: 'Not found.' } };
  };
  return { token: TOKEN, handler, advance: () => { add(120); resources[1].status = 'suspended'; resources[1].active = false; } };
};

module.exports = { createGcoreApi, ORIGIN };
