'use strict';
// End to end against recorded Kong Admin API answers (tests/recorded/kongApi.js,
// sample data written by hand in the shape of Kong's Admin API documentation,
// not captured from a real gateway): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new route and consumer and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKongApi, ORIGIN } = require('./recorded/kongApi');
const connector = require('../main');

const api = createKongApi();

runRecordedApiSuite({
  name: 'Kong Gateway',
  type: 'source-kong',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, admin_token: api.token, workspace: ' default ' },
  badConfig: { url: ORIGIN, admin_token: 'wrong', workspace: 'default' },
  badMessage: /Kong refused the request/,
  streams: ['services', 'routes', 'consumers', 'plugins', 'upstreams', 'targets', 'certificates'],
  first: { services: 2, routes: 3, consumers: 1, plugins: 2, upstreams: 1, targets: 2, certificates: 1 },
  // Every stream is read whole each time.
  second: { services: 2, routes: 4, consumers: 2, plugins: 2, upstreams: 1, targets: 2, certificates: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT r.name FROM raw.routes r JOIN raw.services s ON s.id = r.service_id WHERE s.name = 'orders' ORDER BY r.name");
    assert.deepEqual(rows.map((r) => r.name), ['orders-route', 'orders-v2']);
    const [c] = await warehouse('SELECT snis, created_at FROM raw.certificates');
    assert.match(String(c.snis), /api\.example\.com/);
    assert.match(new Date(c.created_at).toISOString(), /^2025-12-20T10:00:00/);
  },
});
