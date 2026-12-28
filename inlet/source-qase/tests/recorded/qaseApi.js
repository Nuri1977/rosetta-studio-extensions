'use strict';
// Recorded Qase API (v1) for the tests, written by hand in the shape of
// Qase's API documentation (developers.qase.io); NOT captured from a real
// workspace. Every name in it is made up.
//
// Token header on api.qase.io/v1. Lists take limit (at most 100) and offset,
// and answer { status: true, result: { total, filtered, count, entities } };
// results take filters[from_end_time] (Unix seconds). Errors are
// { status: false, errorMessage }; one 429 on the way.

const ORIGIN = 'https://api.qase.io';
const TOKEN = 'qase_recorded_token';
const iso = (t) => new Date(t).toISOString().replace('.000Z', '+00:00');
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;

const createQaseApi = () => {
  let calls = 0;
  const projects = ['DEMO', 'WEB'].map((code) => ({ title: `${code} app`, code, counts: { cases: 3, suites: 1, milestones: 1, runs: { total: 2, active: 0 }, defects: { total: 1, open: 1 } } }));
  const per = {};
  for (const { code } of projects) {
    const results = [];
    const n = code === 'DEMO' ? 150 : 5;
    for (let k = 0; k < n; k += 1) results.push({ hash: `${code}-h${k}`, run_id: 1, case_id: 1 + (k % 3), steps: [{ position: 1, status: 1 }], status: k % 5 ? 'passed' : 'failed', is_api_result: false, time_spent_ms: 1200, end_time: iso(T0 + k * H), comment: null, stacktrace: null });
    per[code] = {
      case: [1, 2, 3].map((id) => ({ id, title: `Case ${id}`, description: 'Checks it', preconditions: null, postconditions: null, severity: 2, priority: 1, type: 1, layer: 1, is_flaky: 0, behavior: 2, automation: 0, status: 0, milestone_id: 1, suite_id: 1, author_id: 7, tags: [{ title: 'smoke' }], created_at: iso(T0), updated_at: iso(T0) })),
      suite: [{ id: 1, title: 'Login', description: null, preconditions: null, position: 1, cases_count: 3, parent_id: null, created_at: iso(T0), updated_at: iso(T0) }],
      run: [1, 2].map((id) => ({ id, title: `Run ${id}`, description: null, status: 1, status_text: 'complete', start_time: iso(T0), end_time: iso(T0 + H), public: false, stats: { total: 3, passed: 2, failed: 1, blocked: 0, skipped: 0 }, time_spent: 3600, user_id: 7, plan_id: null, environment: { title: 'staging' }, milestone: { title: 'v1' }, tags: [] })),
      result: results,
      defect: [{ id: 1, title: 'Login fails', actual_result: 'Error 500', severity: 'major', status: 'open', milestone_id: 1, user_id: 7, created_at: iso(T0), updated_at: iso(T0), resolved_at: null }],
      milestone: [{ id: 1, title: 'v1', description: null, status: 'active', due_date: iso(T0 + 30 * 24 * H), created_at: iso(T0), updated_at: iso(T0) }],
    };
  }
  const page = (rows, q) => {
    const limit = Math.min(Number(q.get('limit') || 10), 100);
    const offset = Number(q.get('offset') || 0);
    const entities = rows.slice(offset, offset + limit);
    return { json: { status: true, result: { total: rows.length, filtered: rows.length, count: entities.length, entities } } };
  };
  const handler = (req) => {
    if (req.headers.token !== TOKEN) return { status: 401, json: { status: false, errorMessage: 'Unauthenticated' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: false, errorMessage: 'Too Many Attempts.' } };
    if (req.path === '/v1/project') return page(projects, req.query);
    const m = req.path.match(/^\/v1\/(case|suite|run|result|defect|milestone)\/([A-Z]+)$/);
    if (!m || !per[m[2]]) return { status: 404, json: { status: false, errorMessage: 'Project not found' } };
    let rows = per[m[2]][m[1]];
    const from = req.query.get('filters[from_end_time]');
    if (m[1] === 'result' && from) rows = rows.filter((r) => Date.parse(r.end_time) >= Number(from) * 1000);
    return page(rows, req.query);
  };
  const advance = () => {
    const r = per.DEMO.result;
    r.push({ ...r[0], hash: 'DEMO-new', end_time: iso(T0 + 400 * H) });
    per.WEB.case[0].title = 'Case renamed';
  };
  return { token: TOKEN, handler, advance };
};

module.exports = { createQaseApi, ORIGIN };
