'use strict';
// Recorded BugHerd API v2 for the tests, written by hand in the shape of
// BugHerd's API documentation (www.bugherd.com/api_v2); NOT captured from a
// real account. Every name and address in it is made up.
//
// Basic sign-in with the key and the password x. Lists are { <name>: [...],
// meta: { count } } paged by page, 100 a page. Tasks take updated_since.
// Errors are { error }; one 429.

const ORIGIN = 'https://www.bugherd.com';
const KEY = 'bugherd_recorded';
const HOUR = 3600 * 1000;

const createBugherdApi = () => {
  let calls = 0;
  const T0 = Date.now() - 20 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const projects = [{ id: 11, name: 'Website', devurl: 'https://www.example.com', is_active: true, is_public: false, guests_see_guests: false, has_custom_columns: true, created_at: iso(T0), updated_at: iso(T0 + HOUR) }, { id: 12, name: 'Shop', devurl: 'https://shop.example.com', is_active: false, is_public: false, guests_see_guests: true, has_custom_columns: false, created_at: iso(T0), updated_at: iso(T0) }];
  const task = (p, k, t) => ({ id: p * 1000 + k, local_task_id: k, project_id: p, priority_id: 2, priority: 'normal', status_id: k % 3 ? 1 : 5, status: k % 3 ? 'todo' : 'closed', column_id: k % 3 ? 101 : 105, description: `Button ${k} is misaligned`, tag_names: k % 2 ? ['ui'] : [], external_id: null, requester_id: 7, requester_email: 'client@example.com', assigned_to_id: k % 4 ? 3 : null, admin_link: `https://www.bugherd.com/projects/${p}/tasks/${k}`, screenshot_url: null, site: 'www.example.com', url: '/pricing', created_at: iso(t), updated_at: iso(t), deleted_at: null, closed_at: k % 3 ? null : iso(t) });
  const tasks = { 11: Array.from({ length: 140 }, (_, k) => task(11, k + 1, T0 + (k + 1) * HOUR)), 12: [task(12, 1, T0 + HOUR)] };
  const columns = { 11: [{ id: 101, name: 'To do', position: 1 }, { id: 105, name: 'Done', position: 2 }], 12: [] };
  const users = [{ id: 3, email: 'dev@example.com', display_name: 'Dev', avatar_url: '' }, { id: 7, email: 'client@example.com', display_name: 'Client', avatar_url: '' }];
  const page = (name, all, req) => { const p = Number(req.query.get('page') || 1); return { json: { [name]: all.slice((p - 1) * 100, p * 100), meta: { count: all.length } } }; };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${KEY}:x`).toString('base64')}`) return { status: 401, json: { error: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limit exceeded' } };
    if (req.path === '/api_v2/organization.json') return { json: { organization: { id: 1, name: 'Example Agency', timezone: 'Europe/Skopje' } } };
    if (req.path === '/api_v2/projects.json') return page('projects', projects, req);
    if (req.path === '/api_v2/users.json') return { json: { users } };
    let m = req.path.match(/^\/api_v2\/projects\/(\d+)\/tasks\.json$/);
    if (m && tasks[m[1]]) { const since = req.query.get('updated_since'); return page('tasks', tasks[m[1]].filter((t) => !since || t.updated_at >= new Date(since).toISOString()), req); }
    m = req.path.match(/^\/api_v2\/projects\/(\d+)\/columns\.json$/);
    if (m && columns[m[1]]) return { json: { columns: columns[m[1]] } };
    return { status: 404, json: { error: 'Not found' } };
  };
  const advance = () => {
    const t = tasks[11][4]; t.status = 'closed'; t.updated_at = new Date().toISOString();
    tasks[12].push(task(12, 2, Date.now()));
  };
  return { handler, token: KEY, advance };
};

module.exports = { createBugherdApi, ORIGIN };
