'use strict';
// Recorded Buddy.Works REST API for the tests, written by hand in the shape of
// Buddy's API documentation; NOT captured from a real workspace. Every member
// in it is made up.
//
// Authorization: Bearer <token>. Lists take page (from 1) and per_page and
// answer { url, html_url, <things>: [...] }, an empty list past the end;
// executions come newest first; errors are { errors: [{ message }] }.

const ORIGIN = 'https://api.buddy.example';
const TOKEN = 'buddy_recorded_token';
const T0 = Date.parse('2026-11-01T00:00:00Z');
const at = (m) => new Date(T0 + m * 60000).toISOString();

const createBuddyApi = () => {
  let calls = 0;
  const projects = ['web-app', 'api'].map((name) => ({ url: `${ORIGIN}/workspaces/acme/projects/${name}`, html_url: `https://app.buddy.works/acme/${name}`, name, display_name: name === 'api' ? 'API' : 'Web App', status: 'ACTIVE', create_date: at(0), created_by: { id: 1, name: 'Ada' }, integration: { type: 'GITHUB' }, external_project_id: null }));
  const pipelines = { 'web-app': [11, 12], api: [21] };
  const pipe = (project, id) => ({ url: 'x', html_url: 'y', id, name: `Pipeline ${id}`, on: id === 12 ? 'CLICK' : 'EVENT', refs: ['refs/heads/main'], events: [{ type: 'PUSH', refs: ['refs/heads/main'] }], priority: 'NORMAL', disabled: false, last_execution_status: 'SUCCESSFUL', last_execution_revision: 'abc123', create_date: at(1), creator: { name: 'Ada' } });
  const exe = (pid, k, status = 'SUCCESSFUL') => ({ url: 'x', html_url: 'y', id: pid * 10000 + k, start_date: at(k * 60), finish_date: status === 'INPROGRESS' ? null : at(k * 60 + 5), mode: 'DEFAULT', refresh: false, clear_cache: false, status, comment: `Run ${k}`, branch: { name: 'main' }, to_revision: { revision: `rev${k}` }, creator: { name: 'Ada' } });
  const executions = { 11: Array.from({ length: 150 }, (_, i) => exe(11, i + 1)), 12: [exe(12, 1)], 21: Array.from({ length: 20 }, (_, i) => exe(21, i + 1)) };
  const members = [1, 2].map((k) => ({ url: 'x', html_url: 'y', id: k, name: `Member ${k}`, avatar_url: null, email: `member${k}@example.com`, admin: k === 1, workspace_owner: k === 1 }));
  const groups = [{ url: 'x', html_url: 'y', id: 5, name: 'Developers', description: 'All devs' }];
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { errors: [{ message: 'Bad credentials' }] } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { errors: [{ message: 'Service unavailable' }] } };
    const per = Number(req.query.get('per_page') || 20);
    const page = Number(req.query.get('page') || 1);
    const list = (rows, field) => ({ json: { url: `${ORIGIN}${req.path}`, html_url: 'h', [field]: rows.slice((page - 1) * per, page * per) } });
    let m = req.path.match(/^\/workspaces\/acme\/projects\/([^/]+)\/pipelines\/(\d+)\/executions$/);
    if (m) return list([...(executions[m[2]] || [])].reverse(), 'executions');
    m = req.path.match(/^\/workspaces\/acme\/projects\/([^/]+)\/pipelines$/);
    if (m) return list((pipelines[m[1]] || []).map((id) => pipe(m[1], id)), 'pipelines');
    switch (req.path) {
      case '/workspaces/acme': return { json: { url: 'x', html_url: 'y', id: 1, name: 'Acme', domain: 'acme', owner_id: 1, frozen: false, create_date: at(0) } };
      case '/workspaces/acme/projects': return list(projects, 'projects');
      case '/workspaces/acme/members': return list(members, 'members');
      case '/workspaces/acme/groups': return list(groups, 'groups');
      default: return { status: 404, json: { errors: [{ message: 'Not found' }] } };
    }
  };
  const advance = () => { executions[11].push(exe(11, 151, 'FAILED')); executions[21].push(exe(21, 152, 'INPROGRESS')); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createBuddyApi, ORIGIN };
