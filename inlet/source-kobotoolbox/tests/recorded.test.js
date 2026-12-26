'use strict';
// End to end against recorded KoboToolbox answers (tests/recorded/koboApi.js,
// sample data written by hand in the shape of KoboToolbox's API
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new submission and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKoboApi, ORIGIN } = require('./recorded/koboApi');
const connector = require('../main');

const api = createKoboApi();

runRecordedApiSuite({
  name: 'KoboToolbox',
  type: 'source-kobotoolbox',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} `, server_url: `${ORIGIN}/` },
  badConfig: { api_token: 'wrong', server_url: ORIGIN },
  badMessage: /KoboToolbox refused the API key \(Invalid token\.\)/,
  streams: ['assets', 'submissions'],
  first: { assets: 103, submissions: 130 },
  // No changed-since filter, so every stream is read whole again.
  second: { assets: 103, submissions: 131 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/assets/' && r.query.get('start') === '100'));
    assert.ok(requests.some((r) => r.path === '/api/v2/assets/aForm1/data/' && r.query.get('start') === '100'));
    assert.ok(!requests.some((r) => r.path === '/api/v2/assets/aBlock3/data/'));
    const [s] = await warehouse("SELECT submitted_by AS b, data->>'age' AS age FROM raw.submissions WHERE asset_uid = 'aForm1' AND id = 3");
    assert.deepEqual(s, { b: 'enumerator1', age: '23' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.assets WHERE has_deployment'), 2);
  },
});
