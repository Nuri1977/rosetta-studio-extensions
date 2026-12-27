'use strict';
// End to end against recorded NetBird answers (tests/recorded/netbirdApi.js,
// sample data written by hand in the shape of NetBird's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new audit event and a second sync that keeps the events from the last
// one read on.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNetbirdApi, ORIGIN } = require('./recorded/netbirdApi');
const connector = require('../main');

const api = createNetbirdApi();

runRecordedApiSuite({
  name: 'NetBird',
  type: 'source-netbird',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/`, token: ` ${api.key} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /NetBird refused the token/,
  streams: ['peers', 'groups', 'users', 'setup_keys', 'routes', 'policies', 'audit_events'],
  first: { peers: 2, groups: 1, users: 2, setup_keys: 1, routes: 1, policies: 1, audit_events: 2 },
  second: { peers: 2, groups: 1, users: 2, setup_keys: 1, routes: 1, policies: 1, audit_events: 2 },
  after: async ({ warehouse, requests }) => {
    const [c] = await warehouse('SELECT count(*)::INTEGER AS n FROM raw.audit_events');
    assert.equal(c.n, 3);
    assert.ok(requests.every((r) => r.path.startsWith('/api/')));
    const [p] = await warehouse("SELECT connected, groups->>'$[0].name' AS g, strftime(last_seen, '%Y-%m-%dT%H:%M:%S') AS t FROM raw.peers WHERE id = 'p-1'");
    assert.deepEqual(p, { connected: true, g: 'All', t: '2026-12-20T10:00:00' });
    const [u] = await warehouse("SELECT role, is_service_user FROM raw.users WHERE id = 'u-2'");
    assert.deepEqual(u, { role: 'admin', is_service_user: true });
  },
});
