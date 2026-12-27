'use strict';
// Recorded authentik API for the tests, written by hand in the shape of the
// authentik API reference (api.goauthentik.io, /api/v3); NOT captured from a
// real server. Every name and address in it is made up.
//
// Bearer token. Lists page with ?page and ?page_size and answer
// { pagination: { next, count, ... }, results }; events honour
// ?ordering=-created. Times are ISO text. Errors are { detail }; one 429.

const ORIGIN = 'https://auth.example.com';
const TOKEN = 'ak_recorded';
const MIN = 60 * 1000;

const createAuthentikApi = () => {
  let calls = 0;
  const T0 = Date.now() - 10 * 24 * 60 * MIN;
  const iso = (t) => new Date(t).toISOString();
  const users = [
    { pk: 1, uuid: 'u-uuid-1', username: 'akadmin', name: 'authentik Default Admin', email: 'admin@example.com', is_active: true, is_superuser: true, type: 'internal', path: 'users', groups: ['g-1'], last_login: iso(T0), date_joined: iso(T0), attributes: { secret: 'not-read' } },
    { pk: 7, uuid: 'u-uuid-7', username: 'mira', name: 'Mira Doe', email: 'mira@example.com', is_active: false, is_superuser: false, type: 'internal', path: 'users', groups: [], last_login: null, date_joined: iso(T0 + MIN) },
  ];
  const groups = [{ pk: 'g-1', num_pk: 1001, name: 'authentik Admins', is_superuser: true, parent: null, parent_name: null, users: [1] }];
  const applications = [{ pk: 'app-1', name: 'Grafana', slug: 'grafana', provider: 3, group: 'Monitoring', launch_url: 'https://grafana.example.com', meta_publisher: '', meta_description: '', policy_engine_mode: 'any', open_in_new_tab: false }];
  const providers = [{ pk: 3, name: 'Grafana OAuth', component: 'ak-provider-oauth2-form', verbose_name: 'OAuth2/OpenID Provider', assigned_application_slug: 'grafana', assigned_application_name: 'Grafana', authorization_flow: 'flow-1' }];
  const event = (k) => ({ pk: `ev-${String(k).padStart(4, '0')}`, user: { pk: 7, email: 'mira@example.com', username: 'mira' }, action: k % 3 ? 'login' : 'authorize_application', app: 'authentik.events.signals', context: { http_request: { path: '/' } }, client_ip: '203.0.113.5', created: iso(T0 + k * 60 * MIN), expires: iso(T0 + 365 * 24 * 60 * MIN) });
  const events = Array.from({ length: 150 }, (_, k) => event(k + 1));
  const page = (all, req) => {
    const n = Number(req.query.get('page') || 1);
    const size = Number(req.query.get('page_size') || 20);
    const results = all.slice((n - 1) * size, n * size);
    const pages = Math.max(1, Math.ceil(all.length / size));
    return { json: { pagination: { next: n < pages ? n + 1 : 0, previous: n > 1 ? n - 1 : 0, count: all.length, current: n, total_pages: pages, start_index: (n - 1) * size + 1, end_index: (n - 1) * size + results.length }, results } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 403, json: { detail: 'Token invalid/expired' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    const p = req.path.replace('/api/v3', '');
    if (p === '/core/users/me/') return { json: { user: { pk: 1, username: 'akadmin', name: 'authentik Default Admin' } } };
    if (p === '/core/users/') return page(users, req);
    if (p === '/core/groups/') return page(groups, req);
    if (p === '/core/applications/') return page(applications, req);
    if (p === '/providers/all/') return page(providers, req);
    if (p === '/events/events/') {
      const sorted = [...events].sort((a, b) => (req.query.get('ordering') === '-created' ? b.created.localeCompare(a.created) : a.created.localeCompare(b.created)));
      return page(sorted, req);
    }
    return { status: 404, json: { detail: 'Not found.' } };
  };
  const advance = () => {
    const now = Date.now();
    events.push({ ...event(151), created: iso(now - 2 * MIN) }, { ...event(152), action: 'logout', created: iso(now - MIN) });
    users[1] = { ...users[1], is_active: true };
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createAuthentikApi, ORIGIN };
