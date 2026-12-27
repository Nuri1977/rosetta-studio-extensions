'use strict';
// End to end against recorded Flodesk answers (tests/recorded/flodeskApi.js,
// sample data written by hand in the shape of the Flodesk API v1
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new and a bounced subscriber and a second full sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFlodeskApi, ORIGIN } = require('./recorded/flodeskApi');
const connector = require('../main');

const api = createFlodeskApi();

runRecordedApiSuite({
  name: 'Flodesk',
  type: 'source-flodesk',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Flodesk refused the API key \(Invalid API key\)/,
  streams: ['subscribers', 'segments', 'webhooks'],
  first: { subscribers: 340, segments: 2, webhooks: 1 },
  second: { subscribers: 341, segments: 2, webhooks: 1 },
  after: async ({ n, requests }) => {
    assert.ok(!requests.some((r) => r.path === '/v1/subscribers' && r.query.get('page') === '5'), 'stops at the last page');
    assert.equal(await n("SELECT count(*) AS n FROM raw.subscribers WHERE status = 'bounced'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.subscribers'), 341);
  },
});
