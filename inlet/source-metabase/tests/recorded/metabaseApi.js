'use strict';
// Recorded Metabase REST API for the tests, written by hand in the shape of
// Metabase's API documentation (metabase.com/docs/latest/api); NOT captured
// from a real server. Every name and address in it is made up.
//
// x-api-key header. Cards, dashboards, collections and tables are plain
// arrays; databases are { data, total }; users are { data, total, limit,
// offset }. Errors are plain text or { message }; one 429.

const ORIGIN = 'https://metabase.example.com';
const KEY = 'mb_recorded';
const DAY = 24 * 3600 * 1000;

const createMetabaseApi = () => {
  let calls = 0;
  const T0 = Date.now() - 90 * DAY;
  const iso = (t) => new Date(t).toISOString();
  const collections = [{ id: 'root', name: 'Our analytics', can_write: true }, ...[1, 2, 3].map((id) => ({ id, name: `Team ${id}`, description: null, slug: `team_${id}`, location: '/', namespace: null, type: null, authority_level: id === 1 ? 'official' : null, personal_owner_id: null, archived: false, created_at: iso(T0) }))];
  const databases = { data: [{ id: 1, name: 'Sample Database', engine: 'h2', description: null, is_sample: true, is_full_sync: true, is_on_demand: false, auto_run_queries: true, timezone: 'UTC', initial_sync_status: 'complete', cache_ttl: null, created_at: iso(T0), updated_at: iso(T0), details: { db: 'never-read' } }, { id: 2, name: 'Warehouse', engine: 'postgres', description: null, is_sample: false, is_full_sync: true, is_on_demand: false, auto_run_queries: true, timezone: 'Europe/Skopje', initial_sync_status: 'complete', cache_ttl: null, created_at: iso(T0), updated_at: iso(T0) }], total: 2 };
  const tables = Array.from({ length: 9 }, (_, k) => ({ id: k + 1, db_id: k < 4 ? 1 : 2, schema: 'public', name: `t${k}`, display_name: `T${k}`, description: null, entity_type: 'entity/GenericTable', visibility_type: null, active: true, initial_sync_status: 'complete', created_at: iso(T0), updated_at: iso(T0) }));
  const card = (id, k) => ({ id, name: `Question ${id}`, description: null, type: id % 10 ? 'question' : 'model', display: id % 2 ? 'table' : 'line', query_type: 'query', collection_id: (id % 3) + 1, database_id: 2, table_id: (id % 5) + 5, creator_id: 1, archived: id === 3, view_count: id * 2, dataset_query: { database: 2, type: 'query', query: { 'source-table': (id % 5) + 5 } }, created_at: iso(T0 + k * DAY), updated_at: iso(T0 + k * DAY), last_used_at: iso(T0 + k * DAY) });
  const cards = Array.from({ length: 40 }, (_, k) => card(k + 1, k));
  const dashboards = Array.from({ length: 6 }, (_, k) => ({ id: k + 1, name: `Dashboard ${k + 1}`, description: null, collection_id: 1, creator_id: 1, archived: false, view_count: 10, position: null, made_public_by_id: null, created_at: iso(T0), updated_at: iso(T0) }));
  const users = Array.from({ length: 130 }, (_, k) => ({ id: k + 1, email: `user${k + 1}@example.com`, first_name: 'User', last_name: `${k + 1}`, common_name: `User ${k + 1}`, is_superuser: k === 0, is_active: k !== 5, sso_source: null, date_joined: iso(T0), last_login: iso(T0 + k * DAY), updated_at: iso(T0) }));
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, text: 'Unauthenticated' };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (req.path === '/api/user/current') return { json: users[0] };
    if (req.path === '/api/card') return { json: cards };
    if (req.path === '/api/dashboard') return { json: dashboards };
    if (req.path === '/api/collection') return { json: collections };
    if (req.path === '/api/database') return { json: databases };
    if (req.path === '/api/table') return { json: tables };
    if (req.path === '/api/user') {
      const off = Number(req.query.get('offset') || 0); const lim = Number(req.query.get('limit') || 50);
      return { json: { data: users.slice(off, off + lim), total: users.length, limit: lim, offset: off } };
    }
    return { status: 404, text: 'API endpoint does not exist.' };
  };
  const advance = () => {
    cards.push(card(41, 90));
    cards[0] = { ...cards[0], view_count: 77, archived: true };
  };
  return { handler, key: KEY, advance };
};

module.exports = { createMetabaseApi, ORIGIN };
