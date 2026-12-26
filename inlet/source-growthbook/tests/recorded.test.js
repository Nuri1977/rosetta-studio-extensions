'use strict';
// End to end against recorded GrowthBook answers
// (tests/recorded/growthbookApi.js, sample data written by hand in the shape
// of GrowthBook's REST API reference, not captured from a real organization):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one rate limit answer on the way), then a new feature and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGrowthbookApi, ORIGIN } = require('./recorded/growthbookApi');
const connector = require('../main');

const api = createGrowthbookApi();

runRecordedApiSuite({
  name: 'GrowthBook',
  type: 'source-growthbook',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { secret_key: ' secret_recorded_key ', api_host: 'https://gb.example.com/api/v1/' },
  badConfig: { secret_key: 'secret_wrong', api_host: 'https://gb.example.com' },
  badMessage: /GrowthBook refused the secret key \(Invalid API key\)/,
  streams: ['features', 'experiments', 'metrics', 'projects', 'environments'],
  first: { features: 230, experiments: 3, metrics: 1, projects: 1, environments: 2 },
  // No changed-since filter, so every stream is read whole again.
  second: { features: 231, experiments: 3, metrics: 1, projects: 1, environments: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/features' && r.query.get('offset') === '200'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.features'), 231);
    assert.equal(await n('SELECT count(*) AS n FROM raw.features WHERE archived'), 8);
    const [f] = await warehouse("SELECT value_type AS t, default_value AS d, json_extract(environments, '$.production.enabled') AS e FROM raw.features WHERE id = 'flag-5'");
    assert.deepEqual({ t: f.t, d: f.d, e: String(f.e) }, { t: 'string', d: 'blue', e: 'true' });
    const [x] = await warehouse("SELECT json_extract_string(result_summary, '$.winner') AS w, json_array_length(variations)::INTEGER AS v FROM raw.experiments WHERE id = 'exp_1'");
    assert.deepEqual({ ...x }, { w: 'v1', v: 2 });
  },
});
