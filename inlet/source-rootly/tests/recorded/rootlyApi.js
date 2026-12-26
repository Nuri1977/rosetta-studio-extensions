'use strict';
// Recorded Rootly REST API (v1, JSON:API) for the tests, written by hand in
// the shape of Rootly's API reference (docs.rootly.com/api-reference); NOT
// captured from a real account. Every name in it is made up.
//
// Bearer API key on https://api.rootly.com/v1. Lists answer
// { data: [{ id, type, attributes }], links: { self, next }, meta } and take
// page[number] and page[size]; incidents also take filter[updated_at][gt].
// Errors are { errors: [{ title, detail }] }; one 429.

const ORIGIN = 'https://api.rootly.com';
const KEY = 'rootly_recorded_key';
const HOUR = 3600000;
const iso = (t) => new Date(t).toISOString();

const createRootlyApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * 24 * HOUR;
  const res = (type) => (r) => ({ id: r.id, type, attributes: Object.fromEntries(Object.entries(r).filter(([k]) => k !== 'id')) });
  const incidents = [];
  const addIncident = (k) => incidents.push({ id: `i-${k}`, sequential_id: k + 1, title: `API errors ${k}`, slug: `api-errors-${k}`, summary: null, status: k % 3 ? 'resolved' : 'started', kind: 'normal', severity: { data: { id: 's1', type: 'severities', attributes: { name: k % 2 ? 'SEV2' : 'SEV1' } } }, url: `https://rootly.com/account/incidents/${k + 1}`, private: false, labels: k % 4 ? {} : { area: 'api' }, services: [{ id: 'svc1', name: 'API' }], started_at: iso(T0 + k * 2 * HOUR), mitigated_at: null, resolved_at: null, created_at: iso(T0 + k * 2 * HOUR), updated_at: iso(T0 + k * 2 * HOUR) });
  for (let k = 0; k < 215; k += 1) addIncident(k);
  const services = [{ id: 'svc1', name: 'API', slug: 'api', description: '', color: '#047BF8', created_at: iso(T0), updated_at: iso(T0) }];
  const teams = [{ id: 't1', name: 'Platform', slug: 'platform', description: '', created_at: iso(T0), updated_at: iso(T0) }];
  const severities = [{ id: 's1', name: 'SEV1', slug: 'sev1', severity: 'critical', description: '', color: '#FF0000', created_at: iso(T0), updated_at: iso(T0) }, { id: 's2', name: 'SEV2', slug: 'sev2', severity: 'high', description: '', color: '#FF9900', created_at: iso(T0), updated_at: iso(T0) }];
  const users = [{ id: '42', email: 'ola@acme.example', full_name: 'Ola Oncall', time_zone: 'UTC', created_at: iso(T0), updated_at: iso(T0) }];
  const page = (type, rows, q, path) => {
    const since = q.get('filter[updated_at][gt]');
    const list = since ? rows.filter((r) => r.updated_at > since) : rows;
    const size = Number(q.get('page[size]') || 20);
    const p = Number(q.get('page[number]') || 1);
    const pages = Math.max(1, Math.ceil(list.length / size));
    const link = (n) => { const u = new URL(`${ORIGIN}${path}`); q.forEach((v, k) => u.searchParams.set(k, v)); u.searchParams.set('page[number]', String(n)); return u.toString(); };
    return { json: { data: list.slice((p - 1) * size, p * size).map(res(type)), links: { self: link(p), next: p < pages ? link(p + 1) : null }, meta: { current_page: p, next_page: p < pages ? p + 1 : null, total_count: list.length, total_pages: pages } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { errors: [{ title: 'Unauthorized', detail: 'Invalid API key' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ title: 'Too Many Requests' }] } };
    if (req.path === '/v1/users/me') return { json: { data: res('users')(users[0]) } };
    const lists = { '/v1/incidents': ['incidents', incidents], '/v1/services': ['services', services], '/v1/teams': ['groups', teams], '/v1/severities': ['severities', severities], '/v1/users': ['users', users] };
    if (lists[req.path]) return page(lists[req.path][0], lists[req.path][1], req.query, req.path);
    return { status: 404, json: { errors: [{ title: 'Not Found' }] } };
  };
  return { key: KEY, handler, advance: () => addIncident(215) };
};

module.exports = { createRootlyApi, ORIGIN };
