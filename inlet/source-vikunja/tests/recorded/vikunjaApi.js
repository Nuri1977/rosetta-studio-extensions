'use strict';
// Recorded Vikunja API for the tests, written by hand in the shape of
// Vikunja's API reference (/api/v1/docs); NOT captured from a real server.
// Every name and address in it is made up.
//
// Bearer token. Lists are bare arrays and take page and per_page (50 at
// most). Empty dates are written as 0001-01-01T00:00:00Z. Errors are
// { code, message }; one 429.

const ORIGIN = 'https://vikunja.example.com';
const AUTH = 'Bearer tk_recorded';
const HOUR = 3600 * 1000;
const ZERO = '0001-01-01T00:00:00Z';

const createVikunjaApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');
  const me = { id: 1, username: 'ana', name: 'Ana' };
  const projects = [1, 2, 3].map((id) => ({ id, title: ['Inbox', 'Home', 'Old'][id - 1], description: '', identifier: ['INB', 'HOME', 'OLD'][id - 1], hex_color: '1973ff', parent_project_id: 0, owner: me, is_archived: id === 3, is_favorite: id === 2, position: id * 65536, created: iso(T0), updated: iso(T0 + id * HOUR) }));
  const task = (k) => ({ id: k + 1, project_id: (k % 3) + 1, identifier: `#${k + 1}`, index: k + 1, title: `Task ${k}`, description: '', done: k % 3 === 0, done_at: k % 3 === 0 ? iso(T0 + k * HOUR) : ZERO, due_date: k % 5 ? ZERO : iso(T0 + (k + 24) * HOUR), start_date: ZERO, end_date: ZERO, priority: k % 4, percent_done: 0, repeat_after: 0, bucket_id: 0, is_favorite: false, labels: k % 2 ? [{ id: 1, title: 'errand' }] : null, assignees: null, created_by: me, created: iso(T0 + k * HOUR), updated: iso(T0 + k * HOUR) });
  const tasks = Array.from({ length: 120 }, (_, k) => task(k));
  const labels = [{ id: 1, title: 'errand', description: '', hex_color: 'e8e8e8', created_by: me, created: iso(T0), updated: iso(T0) }];
  const teams = [{ id: 1, name: 'Family', description: '', members: [{ id: 1, username: 'ana', admin: true }], is_public: false, created: iso(T0), updated: iso(T0) }];
  const page = (rows, q) => {
    const per = Math.min(Number(q.get('per_page') || 50), 50);
    const p = Number(q.get('page') || 1);
    return { headers: { 'x-pagination-total-pages': String(Math.ceil(rows.length / per)) }, json: rows.slice((p - 1) * per, p * per) };
  };
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { code: 11, message: 'missing, malformed, expired or otherwise invalid token provided' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    const q = req.query;
    if (req.path === '/api/v1/user') return { json: me };
    if (req.path === '/api/v1/projects') return page(q.get('is_archived') === 'true' ? projects : projects.filter((p) => !p.is_archived), q);
    if (req.path === '/api/v1/tasks/all') return page(tasks, q);
    if (req.path === '/api/v1/labels') return page(labels, q);
    if (req.path === '/api/v1/teams') return page(teams, q);
    return { status: 404, json: { code: 404, message: 'Not found' } };
  };
  return { handler, advance: () => tasks.push(task(120)) };
};

module.exports = { createVikunjaApi, ORIGIN };
