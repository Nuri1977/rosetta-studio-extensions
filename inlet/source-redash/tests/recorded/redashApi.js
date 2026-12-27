'use strict';
// Recorded Redash REST API for the tests, written by hand in the shape of
// Redash's API documentation (redash.io/help/user-guide/integrations-and-api/api)
// and its open source handlers; NOT captured from a real server. Every name
// and address in it is made up.
//
// Authorization: Key header. Queries, dashboards and users are { count, page,
// page_size, results }; alerts, data sources and groups are plain arrays.
// Errors carry { message }; one 429.

const ORIGIN = 'https://redash.example.com';
const KEY = 'rd_recorded';
const DAY = 24 * 3600 * 1000;

const createRedashApi = () => {
  let calls = 0;
  const T0 = Date.now() - 90 * DAY;
  const iso = (t) => new Date(t).toISOString();
  const user = (id) => ({ id, name: `User ${id}`, email: `user${id}@example.com`, profile_image_url: '', groups: [1, 2], auth_type: 'password', is_disabled: id === 3, is_invitation_pending: false, is_email_verified: true, active_at: iso(T0 + id * DAY), created_at: iso(T0), updated_at: iso(T0) });
  const users = Array.from({ length: 12 }, (_, k) => user(k + 1));
  const query = (id, k) => ({ id, name: `Query ${id}`, description: null, query: `SELECT ${id}`, query_hash: 'h', data_source_id: (id % 2) + 1, user: users[id % 12], last_modified_by_id: 1, is_archived: false, is_draft: id % 9 === 0, is_favorite: false, is_safe: true, tags: id % 4 ? [] : ['finance'], schedule: id % 5 ? null : { interval: 3600, until: null, day_of_week: null, time: null }, version: 1, runtime: 0.42, latest_query_data_id: id * 10, api_key: 'never-read', options: { parameters: [] }, retrieved_at: iso(T0 + k * DAY), created_at: iso(T0 + k * DAY), updated_at: iso(T0 + k * DAY) });
  const queries = Array.from({ length: 300 }, (_, k) => query(k + 1, k / 10));
  const dashboards = Array.from({ length: 7 }, (_, k) => ({ id: k + 1, slug: `dash-${k + 1}`, name: `Dash ${k + 1}`, user_id: 1, user: users[0], layout: [], is_archived: false, is_draft: false, is_favorite: k === 0, dashboard_filters_enabled: false, tags: [], version: 2, created_at: iso(T0), updated_at: iso(T0) }));
  const alerts = [{ id: 1, name: 'Revenue dropped', query: queries[0], user: users[0], options: { column: 'total', op: '<', value: 100 }, state: 'ok', rearm: null, last_triggered_at: null, created_at: iso(T0), updated_at: iso(T0) }];
  const sources = [{ id: 1, name: 'Warehouse', type: 'pg', syntax: 'sql', paused: 0, pause_reason: null, view_only: false, queue_name: 'queries', scheduled_queue_name: 'scheduled_queries', groups: { 2: false } }, { id: 2, name: 'Sheets', type: 'google_spreadsheets', syntax: 'json', paused: 0, pause_reason: null, view_only: true, queue_name: 'queries', scheduled_queue_name: 'scheduled_queries', groups: { 2: true } }];
  const groups = [{ id: 1, name: 'admin', type: 'builtin', permissions: ['admin', 'super_admin'], created_at: iso(T0) }, { id: 2, name: 'default', type: 'builtin', permissions: ['view_query', 'execute_query'], created_at: iso(T0) }];
  const page = (all, req) => { const p = Number(req.query.get('page') || 1); const s = Number(req.query.get('page_size') || 25); return { json: { count: all.length, page: p, page_size: s, results: all.slice((p - 1) * s, p * s) } }; };
  const handler = (req) => {
    if (req.headers.authorization !== `Key ${KEY}`) return { status: 404, json: { message: "Couldn't find resource. Please login and try again." } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (req.path === '/api/session') return { json: { user: users[0], org_slug: 'default', client_config: {} } };
    if (req.path === '/api/queries') return page(queries, req);
    if (req.path === '/api/dashboards') return page(dashboards, req);
    if (req.path === '/api/users') return page(users, req);
    if (req.path === '/api/alerts') return { json: alerts };
    if (req.path === '/api/data_sources') return { json: sources };
    if (req.path === '/api/groups') return { json: groups };
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => {
    queries.push(query(301, 90));
    queries[0] = { ...queries[0], is_archived: true };
    alerts[0] = { ...alerts[0], state: 'triggered', last_triggered_at: iso(Date.now()) };
  };
  return { handler, key: KEY, advance };
};

module.exports = { createRedashApi, ORIGIN };
