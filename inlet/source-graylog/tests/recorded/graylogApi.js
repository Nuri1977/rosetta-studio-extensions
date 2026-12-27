'use strict';
// Recorded Graylog REST API for the tests, written by hand in the shape of
// Graylog's API documentation (the API browser at /api/api-browser and
// go2docs.graylog.org); NOT captured from a real server. Every name and ID
// in it is made up.
//
// Basic auth with the token as username and "token" as password. Views and
// event definitions page with page and per_page; events come from
// POST /api/events/search with a JSON body, which needs X-Requested-By.

const ORIGIN = 'https://graylog.example.com';
const TOKEN = 'graylog_recorded';
const AUTH = `Basic ${Buffer.from(`${TOKEN}:token`).toString('base64')}`;

const createGraylogApi = () => {
  let calls = 0;
  const oid = (p, k) => `${p}${String(k).padStart(23, '0')}`;
  const t = (k) => new Date(Date.UTC(2026, 9, 1, 8, 0, 0) + k * 60000).toISOString();
  const streams = [{ id: oid('a', 1), title: 'All messages', description: 'Stream containing all messages', disabled: false, is_default: true, index_set_id: oid('b', 1), matching_type: 'AND', remove_matches_from_default_stream: false, rules: [], creator_user_id: 'local:admin', created_at: '2026-01-01T00:00:00.000Z' }];
  const indexSets = [{ id: oid('b', 1), title: 'Default index set', description: '', index_prefix: 'graylog', shards: 1, replicas: 0, writable: true, default: true, rotation_strategy_class: 'org.graylog2.indexer.rotation.strategies.TimeBasedSizeOptimizingStrategy', retention_strategy_class: 'org.graylog2.indexer.retention.strategies.DeletionRetentionStrategy', index_analyzer: 'standard', creation_date: '2026-01-01T00:00:00.000Z' }];
  const inputs = [{ id: oid('c', 1), title: 'Syslog UDP', type: 'org.graylog2.inputs.syslog.udp.SyslogUDPInput', name: 'Syslog UDP', global: true, node: null, creator_user_id: 'admin', created_at: '2026-01-02T00:00:00.000Z', attributes: { port: 1514 } }];
  const users = [{ id: 'local:admin', username: 'admin', full_name: 'Administrator', email: '', roles: ['Admin'], read_only: true, external: false, service_account: false, account_status: 'enabled', session_active: true, last_activity: '2026-10-01T08:00:00.000Z' }];
  const view = (k) => ({ id: oid('d', k), type: k === 1 ? 'DASHBOARD' : 'SEARCH', title: `View ${k}`, summary: '', description: '', search_id: oid('e', k), owner: 'admin', favorite: false, created_at: t(k), last_updated_at: t(k) });
  const views = Array.from({ length: 101 }, (_, k) => view(k + 1));
  const defs = [{ id: oid('f', 1), title: 'Failed logins', description: '', priority: 2, alert: true, state: 'ENABLED', config: { type: 'aggregation-v1', query: 'event:login_failed' }, field_spec: {}, key_spec: [], notifications: [{ notification_id: oid('g', 1) }], updated_at: '2026-09-01T00:00:00.000Z' }];
  const ev = (k) => ({ event: { id: `01J${String(k).padStart(23, '0')}`, event_definition_type: 'aggregation-v1', event_definition_id: oid('f', 1), origin_context: null, timestamp: t(k), timestamp_processing: t(k), message: `Failed logins: ${k}`, source: 'graylog-1', key_tuple: ['admin'], key: 'admin', priority: 2, alert: true, fields: { user: 'admin' }, source_streams: [oid('a', 1)] }, index_name: 'gl-events_0', index_type: 'message' });
  const events = Array.from({ length: 101 }, (_, k) => ev(k + 1));
  const pageOf = (list, page, per) => list.slice((page - 1) * per, page * per);
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, text: '' };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { type: 'ApiError', message: 'Too many requests' } };
    if (req.path === '/api/system') return { json: { version: '6.1.4+abc', hostname: 'graylog-1', cluster_id: 'x', lifecycle: 'running' } };
    if (req.path === '/api/streams') return { json: { total: streams.length, streams } };
    if (req.path === '/api/system/indices/index_sets') return { json: { total: 1, index_sets: indexSets, stats: {} } };
    if (req.path === '/api/system/inputs') return { json: { total: 1, inputs } };
    if (req.path === '/api/users') return { json: { users } };
    const page = Number(req.query.get('page') || 1); const per = Number(req.query.get('per_page') || 50);
    if (req.path === '/api/views') return { json: { total: views.length, page, per_page: per, count: pageOf(views, page, per).length, views: pageOf(views, page, per) } };
    if (req.path === '/api/events/definitions') return { json: { total: 1, page, per_page: per, count: 1, event_definitions: pageOf(defs, page, per) } };
    if (req.path === '/api/events/search' && req.method === 'POST') {
      if (!req.headers['x-requested-by']) return { status: 400, json: { type: 'ApiError', message: 'CSRF protection header is missing.' } };
      const b = req.body || {};
      const from = Date.parse(b.timerange && b.timerange.from); const to = Date.parse(b.timerange && b.timerange.to);
      const rows = events.filter((e) => Date.parse(e.event.timestamp) >= from && Date.parse(e.event.timestamp) <= to);
      return { json: { events: pageOf(rows, b.page || 1, b.per_page || 10), used_indices: ['gl-events_0'], parameters: b, total_events: rows.length, duration: 3 } };
    }
    return { status: 404, json: { type: 'ApiError', message: 'HTTP 404 Not Found' } };
  };
  const advance = () => { events.push(ev(102)); users.push({ ...users[0], id: 'u2', username: 'reader', roles: ['Reader'], read_only: false }); };
  return { handler, key: TOKEN, advance };
};

module.exports = { createGraylogApi, ORIGIN };
