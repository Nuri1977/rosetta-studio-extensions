'use strict';
// End to end against recorded Ghost Inspector answers
// (tests/recorded/ghostInspectorApi.js, sample data written by hand in the
// shape of Ghost Inspector's API documentation, not captured from a real
// account): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one rate limit answer on the way), then new results and a new
// test, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGhostInspectorApi, ORIGIN } = require('./recorded/ghostInspectorApi');
const connector = require('../main');

const api = createGhostInspectorApi();

runRecordedApiSuite({
  name: 'Ghost Inspector',
  type: 'source-ghost-inspector',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Ghost Inspector refused the API key \(Invalid API key\)/,
  streams: ['folders', 'suites', 'tests', 'test_results', 'suite_results'],
  first: { folders: 1, suites: 2, tests: 3, test_results: 63, suite_results: 3 },
  // No changed-since filter, so every stream is read whole again.
  second: { folders: 1, suites: 2, tests: 4, test_results: 64, suite_results: 4 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/tests/t1/results/' && r.query.get('offset') === '50' && r.query.get('count') === '50'));
    const [t] = await warehouse("SELECT suite_id, passing FROM raw.tests WHERE id = 't2'");
    assert.deepEqual(t, { suite_id: 's1', passing: false });
    assert.equal(await n("SELECT count(*) AS n FROM raw.test_results WHERE test_id = 't1' AND passing = false"), 8);
  },
});
