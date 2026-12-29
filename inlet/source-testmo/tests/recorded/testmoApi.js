'use strict';
// Recorded Testmo API (v1) for the tests, written by hand in the shape of
// Testmo's API documentation (docs.testmo.com/api); NOT captured from a real
// account. Every name in it is made up.
//
// Bearer token on https://<name>.testmo.net/api/v1. Lists take page and
// per_page (at most 100) and answer { page, prev_page, next_page, last_page,
// per_page, total, result: [...] }. Errors are { message }; one 429 on the
// way.

const ORIGIN = 'https://acme.testmo.net';
const TOKEN = 'testmo_recorded_token';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;

const createTestmoApi = () => {
  let calls = 0;
  const projects = [1, 2].map((id) => ({ id, name: `Project ${id}`, note: null, is_completed: false, milestone_count: 1, run_count: 2, automation_run_count: id === 1 ? 130 : 1, completed_at: null, created_at: iso(T0), updated_at: iso(T0) }));
  const per = {};
  for (const { id } of projects) {
    const auto = [];
    for (let k = 1; k <= (id === 1 ? 130 : 1); k += 1) auto.push({ id: id * 1000 + k, project_id: id, name: `CI #${k}`, source_id: 1, config_id: null, milestone_id: null, status: k % 10 ? 2 : 3, elapsed: 120000, is_completed: true, completed_at: iso(T0 + k * H), success_count: 40, failure_count: k % 10 ? 0 : 2, total_count: 42, tags: ['main'], created_by: 7, created_at: iso(T0 + k * H) });
    per[id] = {
      runs: [1, 2].map((k) => ({ id: id * 100 + k, project_id: id, name: `Regression ${k}`, config_id: null, milestone_id: id * 10, state_id: 4, is_closed: k === 1, closed_at: k === 1 ? iso(T0 + H) : null, elapsed: 3600, untested_count: k === 1 ? 0 : 5, success_count: 20, failure_count: 1, completed_count: 21, total_count: k === 1 ? 21 : 26, created_by: 7, created_at: iso(T0), updated_at: iso(T0) })),
      'automation/runs': auto,
      milestones: [{ id: id * 10, project_id: id, name: 'v1.0', note: null, is_started: true, is_completed: false, started_at: iso(T0), due_at: iso(T0 + 30 * 24 * H), completed_at: null, created_at: iso(T0), updated_at: iso(T0) }],
    };
  }
  const page = (rows, q) => {
    const per_page = Math.min(Number(q.get('per_page') || 100), 100);
    const p = Number(q.get('page') || 1);
    const last = Math.max(1, Math.ceil(rows.length / per_page));
    return { json: { page: p, prev_page: p > 1 ? p - 1 : null, next_page: p < last ? p + 1 : null, last_page: last, per_page, total: rows.length, result: rows.slice((p - 1) * per_page, p * per_page) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'Unauthenticated.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    if (req.path === '/api/v1/user') return { json: { result: { id: 7, name: 'Kim Tester', email: 'kim@co.example' } } };
    if (req.path === '/api/v1/projects') return page(projects, req.query);
    const m = req.path.match(/^\/api\/v1\/projects\/(\d+)\/(runs|automation\/runs|milestones)$/);
    if (!m || !per[m[1]]) return { status: 404, json: { message: 'Not found.' } };
    return page(per[m[1]][m[2]], req.query);
  };
  const advance = () => {
    per[2].runs[1].name = 'Regression renamed';
  };
  return { token: TOKEN, handler, advance };
};

module.exports = { createTestmoApi, ORIGIN };
