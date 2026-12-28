'use strict';
// End to end against recorded Sorry answers (tests/recorded/sorryApi.js,
// sample data written by hand in the shape of Sorry's API documentation, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new notice, a degraded component and a new subscriber, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSorryApi, ORIGIN } = require('./recorded/sorryApi');
const connector = require('../main');

const api = createSorryApi();

runRecordedApiSuite({
  name: 'Sorry',
  type: 'source-sorry',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.key} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Sorry refused the API token \(Invalid API token\)/,
  streams: ['pages', 'notices', 'components', 'subscribers'],
  first: { pages: 2, notices: 131, components: 7, subscribers: 210 },
  second: { pages: 2, notices: 132, components: 7, subscribers: 211 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/pages/a1b2c3/subscribers' && r.query.get('page') === '3' && r.query.get('per_page') === '100'), 'pages with page and per_page');
    const [c] = await warehouse("SELECT state, page_id FROM raw.components WHERE id = 'c1'");
    assert.deepEqual({ ...c }, { state: 'degraded', page_id: 'a1b2c3' });
    const [x] = await warehouse("SELECT state, ended_at FROM raw.notices WHERE id = 'nnew'");
    assert.deepEqual({ ...x }, { state: 'investigating', ended_at: null });
    assert.equal(await n("SELECT count(*) AS n FROM raw.notices WHERE page_id = 'd4e5f6'"), 1);
  },
});
