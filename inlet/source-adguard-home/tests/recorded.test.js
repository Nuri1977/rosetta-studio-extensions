'use strict';
// End to end against recorded AdGuard Home answers (tests/recorded/adguardHomeApi.js,
// sample data written by hand in the shape of AdGuard Home's OpenAPI
// description, not captured from a real server): check, discover, a first sync
// of every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then a new query and rewrite, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAdguardHomeApi, ORIGIN } = require('./recorded/adguardHomeApi');
const connector = require('../main');

const api = createAdguardHomeApi();

runRecordedApiSuite({
  name: 'AdGuard Home',
  type: 'source-adguard-home',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/control/`, username: ' admin ', password: 'p@ss word' },
  badConfig: { url: ORIGIN, username: 'admin', password: 'wrong' },
  badMessage: /AdGuard Home refused the username or password/,
  streams: ['query_log', 'clients', 'auto_clients', 'filter_lists', 'rewrites', 'stats'],
  first: { query_log: 501, clients: 1, auto_clients: 1, filter_lists: 1, rewrites: 1, stats: 1 },
  // The query log reads newest first back to the saved time (that entry again, plus the new one).
  second: { query_log: 2, clients: 1, auto_clients: 1, filter_lists: 1, rewrites: 2, stats: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/control/querylog' && r.query.get('older_than')));
    const [q] = await warehouse("SELECT client_name, reason, question_type, cached FROM raw.query_log WHERE question_name = 'site5.example.com'");
    assert.deepEqual(q, { client_name: 'host-2', reason: 'FilteredBlackList', question_type: 'A', cached: false });
    const [n] = await warehouse('SELECT COUNT(*)::INTEGER AS n FROM raw.query_log');
    assert.equal(n.n, 502);
    const [s] = await warehouse('SELECT COUNT(*)::INTEGER AS n, MAX(num_dns_queries)::INTEGER AS q FROM raw.stats');
    assert.deepEqual(s, { n: 1, q: 12000 });
  },
});
