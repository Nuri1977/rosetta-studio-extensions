'use strict';
// Recorded Tallyfy answers for the tests, written by hand in the shape of
// Tallyfy's REST API documentation (go.tallyfy.com/api); NOT captured from a
// real organization. Every name in it is made up.
//
// Bearer token with an X-Tallyfy-Client header, under
// /api/organizations/{org}. Lists answer { data: [...], meta: { pagination:
// { total, count, per_page, current_page, total_pages } } } and page with
// page and per_page. Errors are { message }; one 429 on the way.

const ORIGIN = 'https://go.tallyfy.com';
const ORG = 'org123abc';
const TOKEN = 'tallyfy_recorded_token';
const T0 = Date.UTC(2026, 7, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');

const createTallyfyApi = () => {
  let calls = 0;
  const templates = ['Client onboarding', 'Invoice approval', 'New hire'].map((title, i) => ({ id: `tpl${i + 1}`, title, summary: null, type: 'procedure', owner_id: 1, is_public: false, created_at: iso(T0), last_updated: iso(T0), archived_at: null }));
  const run = (k) => ({ id: `run${k}`, name: `Onboard client ${k}`, checklist_id: 'tpl1', checklist_title: 'Client onboarding', status: k % 3 ? 'active' : 'complete', progress: { complete: k % 4, total: 4, percent: (k % 4) * 25 }, started_by: 1, owner_id: 2, due_date: iso(T0 + 14 * 24 * H), created_at: iso(T0 + k * H), last_updated: iso(T0 + k * H), completed_at: null, archived_at: null });
  const runs = [];
  for (let k = 1; k <= 105; k += 1) runs.push(run(k));
  const tasksOf = (id) => [1, 2].map((s) => ({ id: `${id}-t${s}`, run_id: id, step_id: `step${s}`, title: s === 1 ? 'Kickoff call' : 'Send welcome pack', task_type: 'task', status: s === 1 ? 'completed' : 'not-started', position: s, owners: { users: [2], guests: [], groups: [] }, deadline: iso(T0 + s * 24 * H), started_at: null, completed_at: s === 1 ? iso(T0 + 2 * H) : null, completer_id: s === 1 ? 2 : null, created_at: iso(T0), last_updated: iso(T0) }));
  const users = [1, 2, 3].map((k) => ({ id: k, email: `m${k}@co.example`, first_name: 'Ola', last_name: `N${k}`, job_title: 'Ops', role: k === 1 ? 'admin' : 'standard', status: 'active', timezone: 'Europe/Skopje', last_login_at: iso(T0), created_at: iso(T0) }));
  const page = (rows, q) => {
    const per = Number(q.get('per_page') || 10);
    const n = Number(q.get('page') || 1);
    const chunk = rows.slice((n - 1) * per, n * per);
    return { json: { data: chunk, meta: { pagination: { total: rows.length, count: chunk.length, per_page: per, current_page: n, total_pages: Math.max(1, Math.ceil(rows.length / per)) } } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'Unauthenticated.' } };
    if (req.headers['x-tallyfy-client'] !== 'APIClient') return { status: 400, json: { message: 'Missing X-Tallyfy-Client header' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    const base = `/api/organizations/${ORG}`;
    if (!req.path.startsWith(`${base}/`)) return { status: 404, json: { message: 'Organization not found' } };
    const p = req.path.slice(base.length);
    if (p === '/checklists') return page(templates, req.query);
    if (p === '/runs') return page(runs, req.query);
    if (p === '/users') return page(users, req.query);
    const m = p.match(/^\/runs\/(run\d+)\/tasks$/);
    if (m && runs.some((r) => r.id === m[1])) return page(tasksOf(m[1]), req.query);
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => {
    runs.push(run(106));
    runs[0].status = 'complete';
  };
  return { org: ORG, token: TOKEN, handler, advance };
};

module.exports = { createTallyfyApi, ORIGIN };
