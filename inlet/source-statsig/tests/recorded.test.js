'use strict';
// End to end against recorded Statsig answers (tests/recorded/statsigApi.js,
// sample data written by hand in the shape of Statsig's Console API
// reference, not captured from a real project): check, discover, a first sync
// of every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then a new gate and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createStatsigApi, ORIGIN } = require('./recorded/statsigApi');
const connector = require('../main');

const api = createStatsigApi();

runRecordedApiSuite({
  name: 'Statsig',
  type: 'source-statsig',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { console_key: ' console-recorded ' },
  badConfig: { console_key: 'console-wrong' },
  badMessage: /Statsig refused the Console API key \(Invalid API key provided\)/,
  streams: ['gates', 'experiments', 'dynamic_configs', 'segments', 'layers'],
  first: { gates: 230, experiments: 1, dynamic_configs: 1, segments: 1, layers: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { gates: 231, experiments: 1, dynamic_configs: 1, segments: 1, layers: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/console/v1/gates' && r.query.get('page') === '3'));
    assert.ok(requests.every((r) => r.headers['statsig-api-version'] === '20240601'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.gates'), 231);
    assert.equal(await n('SELECT count(*) AS n FROM raw.gates WHERE NOT is_enabled'), 26);
    const [e] = await warehouse("SELECT allocation AS a, layer_id AS l, json_extract_string(groups, '$[1].name') AS g, created_time IS NOT NULL AS t FROM raw.experiments");
    assert.deepEqual({ ...e, a: Number(e.a) }, { a: 50, l: 'layer_main', g: 'Blue', t: true });
  },
});
