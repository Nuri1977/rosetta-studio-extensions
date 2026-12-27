'use strict';
// End to end against recorded Helpjuice answers (tests/recorded/helpjuiceApi.js,
// sample data written by hand in the shape of Helpjuice's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new and an edited article and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHelpjuiceApi, ORIGIN } = require('./recorded/helpjuiceApi');
const connector = require('../main');

const api = createHelpjuiceApi();

runRecordedApiSuite({
  name: 'Helpjuice',
  type: 'source-helpjuice',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { account: ' https://ACME.helpjuice.com/ ', api_key: ` ${api.key} ` },
  badConfig: { account: 'acme', api_key: 'wrong' },
  badMessage: /Helpjuice refused the API key for acme \(Invalid API key\)/,
  streams: ['articles', 'categories', 'users'],
  first: { articles: 210, categories: 3, users: 2 },
  second: { articles: 3, categories: 3, users: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v3/articles' && r.query.get('page') === '3'), 'pages through the articles');
    const [a] = await warehouse('SELECT name AS n, body_text AS b, published AS p FROM raw.articles WHERE id = 409');
    assert.deepEqual({ ...a }, { n: 'How to 9, edited', b: 'Do 9', p: true });
    assert.equal(await n('SELECT count(*) AS n FROM raw.articles'), 211);
    assert.equal(await n('SELECT count(*) AS n FROM raw.categories WHERE parent_id = 10'), 2);
  },
});
