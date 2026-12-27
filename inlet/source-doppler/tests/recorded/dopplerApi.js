'use strict';
// Recorded Doppler API v3 for the tests, written by hand in the shape of
// Doppler's API documentation (docs.doppler.com/reference); NOT captured from a
// real workplace. Every name in it is made up, and it holds no secrets.
//
// Authorization: Bearer <token>. Lists are { <name>: [...], page, success } and
// take page and per_page. Errors are { messages: [...], success: false }.

const ORIGIN = 'https://api.doppler.com';
const TOKEN = 'dp.pt.Example0000000000000000000000000000';
const HOUR = 3600 * 1000;

const createDopplerApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const projects = [{ id: 'backend', slug: 'backend', name: 'backend', description: 'API', created_at: iso(T0) }, { id: 'web', slug: 'web', name: 'web', description: '', created_at: iso(T0 + HOUR) }];
  const envs = (p) => ['dev', 'stg', 'prd'].map((e, k) => ({ id: e, slug: e, name: e, project: p, created_at: iso(T0 + k * HOUR), initial_fetch_at: k === 2 ? null : iso(T0 + 2 * HOUR) }));
  const configs = (p) => envs(p).flatMap((e) => [e.slug, `${e.slug}_personal`].map((name) => ({ name, project: p, environment: e.slug, root: name === e.slug, locked: name === 'prd', inheritable: false, created_at: e.created_at, initial_fetch_at: null, last_fetch_at: iso(T0 + 3 * HOUR) })));
  let logs = Array.from({ length: 45 }, (_, k) => ({ id: `log${k}`, text: `Amelie updated config ${k % 2 ? 'dev' : 'prd'}`, html: '<b>Amelie</b> updated', created_at: iso(T0 + (45 - k) * HOUR), enclave_project: 'backend', enclave_environment: 'dev', enclave_config: 'dev', user: { email: 'amelie@example.com', name: 'Amelie', username: 'amelie', profile_image_url: '' } }));
  const data = {
    projects,
    workplace_users: Array.from({ length: 22 }, (_, k) => ({ id: `wu${k}`, access: k === 0 ? 'owner' : 'collaborator', created_at: iso(T0), user: { email: `u${k}@example.com`, name: `User ${k}`, username: `u${k}`, profile_image_url: '' } })),
    groups: [{ slug: 'eng', name: 'Engineering', created_at: iso(T0), default_project_role: { identifier: 'viewer' } }],
  };
  const page = (req, key, all, max = 100) => {
    const per = Math.min(Number(req.query.get('per_page') || 20), max);
    const p = Number(req.query.get('page') || 1);
    return { json: { [key]: all.slice((p - 1) * per, p * per), page: p, success: true } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { messages: ['Invalid Auth token'], success: false } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { messages: ['Rate limit exceeded'], success: false } };
    const project = req.query.get('project');
    switch (req.path) {
      case '/v3/workplace': return { json: { workplace: { id: 'wp1', name: 'Acme', billing_email: 'billing@example.com' }, success: true } };
      case '/v3/projects': return page(req, 'projects', data.projects);
      case '/v3/environments': return projects.some((p) => p.slug === project) ? { json: { environments: envs(project), page: 1, success: true } } : { status: 404, json: { messages: ['Could not find project'], success: false } };
      case '/v3/configs': return page(req, 'configs', configs(project));
      case '/v3/workplace/users': return page(req, 'workplace_users', data.workplace_users, 20);
      case '/v3/workplace/groups': return page(req, 'groups', data.groups);
      case '/v3/logs': return page(req, 'logs', logs, 20);
      default: return { status: 404, json: { messages: ['Not found'], success: false } };
    }
  };
  const advance = () => {
    logs = [{ ...logs[0], id: 'logNew', text: 'Bo created config stg_ci', created_at: iso(Date.now()) }, ...logs];
    data.groups.push({ slug: 'ops', name: 'Ops', created_at: iso(Date.now()), default_project_role: { identifier: 'admin' } });
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createDopplerApi, ORIGIN };
