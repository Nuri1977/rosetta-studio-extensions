'use strict';
// End to end against recorded Neon answers (tests/recorded/neonApi.js, sample
// data written by hand in the shape of Neon's API documentation, not captured
// from a real account): check, discover, a first sync of every stream into a
// DuckDB warehouse (with one rate limit answer on the way), then a new project
// and operation, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNeonApi, ORIGIN } = require('./recorded/neonApi');
const connector = require('../main');

const api = createNeonApi();

runRecordedApiSuite({
  name: 'Neon',
  type: 'source-neon',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Neon refused the API key \(authorization failed\)/,
  streams: ['projects', 'branches', 'endpoints', 'databases', 'operations'],
  first: { projects: 101, branches: 102, endpoints: 101, databases: 102, operations: 102 },
  // No changed-since filter, so every stream is read whole again.
  second: { projects: 102, branches: 103, endpoints: 102, databases: 103, operations: 104 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/projects' && r.query.get('cursor') === 'p-0100'));
    const [b] = await warehouse("SELECT parent_id, CAST(logical_size AS BIGINT) AS s FROM raw.branches WHERE id = 'br-dev'");
    assert.deepEqual(b, { parent_id: 'br-p-0001', s: 30425088n });
    assert.equal(await n("SELECT count(*) AS n FROM raw.databases WHERE project_id = 'p-0001'"), 2);
  },
});
