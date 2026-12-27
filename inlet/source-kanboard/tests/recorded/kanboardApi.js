'use strict';
// Recorded Kanboard JSON-RPC API for the tests, written by hand in the shape
// of the Kanboard API documentation (docs.kanboard.org, API reference); NOT
// captured from a real server. Every name and ID in it is made up.
//
// POST /jsonrpc.php with Basic sign-in (jsonrpc and the application token).
// Answers are { jsonrpc, id, result }; numbers and times (Unix seconds, 0 for
// none) come as text.

const ORIGIN = 'https://kanboard.example.com';
const TOKEN = 'kb_recorded';

const createKanboardApi = () => {
  let calls = 0;
  const base = Date.parse('2026-10-01T08:00:00Z') / 1000;
  const projects = [{ id: '1', name: 'Website', identifier: 'WEB', description: null, is_active: '1', is_public: '0', is_private: '0', owner_id: '1', email: null, start_date: '', end_date: '', last_modified: String(base), url: { board: 'https://kanboard.example.com/board/1' } }, { id: '2', name: 'Ops', identifier: 'OPS', description: 'Made up.', is_active: '1', is_public: '0', is_private: '0', owner_id: '1', email: null, start_date: '', end_date: '', last_modified: String(base), url: {} }];
  const task = (k, p, active) => ({ id: String(k), title: `Task ${k}`, description: '', reference: '', project_id: String(p), column_id: '1', swimlane_id: '1', category_id: '0', owner_id: '1', creator_id: '1', color_id: 'yellow', position: String(k), priority: '0', score: '3', is_active: active ? '1' : '0', time_estimated: '2', time_spent: '0.5', date_creation: String(base + k * 60), date_modification: String(base + k * 60), date_started: '0', date_due: k === 1 ? String(base + 86400) : '0', date_completed: active ? null : String(base + 7200), date_moved: String(base + k * 60) });
  const tasks = { 1: Array.from({ length: 30 }, (_, k) => task(k + 1, 1, true)), 2: [task(100, 2, true)] };
  const closed = { 1: [task(50, 1, false)], 2: [] };
  const columnsOf = (p) => [{ id: String(p * 10 + 1), project_id: String(p), title: 'Backlog', position: '1', task_limit: '0', description: '', hide_in_dashboard: '0' }, { id: String(p * 10 + 2), project_id: String(p), title: 'Done', position: '2', task_limit: '5', description: '', hide_in_dashboard: '1' }];
  const categories = { 1: [{ id: '1', project_id: '1', name: 'Bug', description: null, color_id: 'red' }], 2: [] };
  const users = [{ id: '1', username: 'admin', name: 'Admin', email: 'admin@example.com', role: 'app-admin', is_active: '1', is_ldap_user: '0', notifications_enabled: '0', timezone: '', language: '', twofactor_activated: '0' }];
  const handler = (req) => {
    if (req.path !== '/jsonrpc.php') return { status: 404, text: 'Not found' };
    if (req.headers.authorization !== `Basic ${Buffer.from(`jsonrpc:${TOKEN}`).toString('base64')}`) return { status: 401, text: 'Not Authorized' };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    const body = typeof req.body === 'object' && req.body ? req.body : JSON.parse(req.text || '{}');
    const p = body.params && Number(body.params.project_id);
    const ok = (result) => ({ json: { jsonrpc: '2.0', id: body.id, result } });
    switch (body.method) {
      case 'getVersion': return ok('1.2.42');
      case 'getAllProjects': return ok(projects);
      case 'getAllTasks': return ok((Number(body.params.status_id) === 1 ? tasks : closed)[p] || []);
      case 'getColumns': return ok(columnsOf(p));
      case 'getAllCategories': return ok(categories[p] || []);
      case 'getAllUsers': return ok(users);
      default: return { json: { jsonrpc: '2.0', id: body.id, error: { code: -32601, message: 'Method not found' } } };
    }
  };
  const advance = () => { tasks[1].push(task(31, 1, true)); closed[2].push(task(101, 2, false)); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createKanboardApi, ORIGIN };
