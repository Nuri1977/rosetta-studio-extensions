'use strict';
// Recorded Solidtime API v1 for the tests, written by hand in the shape of
// Solidtime's API reference (docs.solidtime.io/api-reference); NOT captured
// from a real account. Every name and ID in it is made up.
//
// Bearer token. Organization lists are Laravel pages ({ data, links, meta })
// with a next link; time entries page with limit and offset and take start
// (Y-m-dTH:i:sZ, UTC) to read only entries that start after it.

const ORIGIN = 'https://solidtime.example.com';
const TOKEN = 'st-recorded';

const createSolidtimeApi = () => {
  let calls = 0;
  const O = '9a2f0000-0000-4000-8000-000000000001';
  const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
  const memberships = [{ id: id(1), organization: { id: O, name: 'Acme', currency: 'EUR' }, role: 'owner' }];
  const members = [{ id: id(2), user_id: id(3), name: 'Ada', email: 'ada@example.com', role: 'owner', is_placeholder: false, billable_rate: 9000 }];
  const clients = [{ id: id(10), name: 'Globex', is_archived: false, created_at: '2026-09-01T08:00:00Z', updated_at: '2026-09-01T08:00:00Z' }];
  const project = (k) => ({ id: id(100 + k), name: `Project ${k}`, color: '#ef5350', client_id: k === 1 ? id(10) : null, is_archived: false, billable_rate: null, is_billable: k === 1, estimated_time: null, spent_time: 3600 * k, is_public: false });
  const projects = Array.from({ length: 20 }, (_, k) => project(k + 1));
  const tasks = [{ id: id(200), name: 'Design', is_done: false, project_id: id(101), estimated_time: 7200, spent_time: 3600, created_at: '2026-09-02T08:00:00Z', updated_at: '2026-09-02T08:00:00Z' }];
  const tags = [{ id: id(300), name: 'meeting', created_at: '2026-09-02T08:00:00Z', updated_at: '2026-09-02T08:00:00Z' }];
  const entry = (k, day) => ({ id: id(400 + k), start: `2026-12-${day}T09:00:00Z`, end: `2026-12-${day}T10:30:00Z`, duration: 5400, description: `Work ${k}`, task_id: id(200), project_id: id(101), organization_id: O, user_id: id(3), tags: [id(300)], billable: true });
  const entries = [entry(1, '10'), entry(2, '12')];
  const laravel = (list, req, path) => {
    const p = Number(req.query.get('page') || 1); const size = 15;
    const rows = list.slice((p - 1) * size, p * size);
    const next = p * size < list.length ? `${ORIGIN}${path}?page=${p + 1}` : null;
    return { json: { data: rows, links: { first: `${ORIGIN}${path}?page=1`, last: null, prev: null, next }, meta: { current_page: p, per_page: size, total: list.length } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'Unauthenticated.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'slow down' };
    if (req.path === '/api/v1/users/me') return { json: { data: { id: id(3), name: 'Ada', email: 'ada@example.com' } } };
    if (req.path === '/api/v1/users/me/memberships') return { json: { data: memberships } };
    const m = req.path.match(/^\/api\/v1\/organizations\/([^/]+)\/([a-z-]+)$/);
    if (!m || m[1] !== O) return { status: 404, json: { message: 'Not found' } };
    const lists = { members, clients, projects, tasks, tags };
    if (lists[m[2]]) return laravel(lists[m[2]], req, req.path);
    if (m[2] === 'time-entries') {
      const s = req.query.get('start');
      if (s && !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(s)) return { status: 422, json: { message: 'The start field must match the format Y-m-d\\TH:i:s\\Z.' } };
      const o = Number(req.query.get('offset') || 0); const l = Number(req.query.get('limit') || 150);
      const pick = entries.filter((e) => !s || Date.parse(e.start) > Date.parse(s));
      return { json: { data: pick.slice(o, o + l), meta: { total: pick.length } } };
    }
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => { entries.push(entry(3, '20')); };
  return { handler, key: TOKEN, advance };
};

module.exports = { createSolidtimeApi, ORIGIN };
