'use strict';
// End to end against recorded DEV answers (tests/recorded/devtoApi.js, sample
// data written by hand in the shape of the Forem API documentation, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// article and new view counts and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDevtoApi, ORIGIN } = require('./recorded/devtoApi');
const connector = require('../main');

const api = createDevtoApi();

runRecordedApiSuite({
  name: 'DEV Community',
  type: 'source-devto',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, base_url: 'https://dev.to/' },
  badConfig: { api_key: 'wrong' },
  badMessage: /DEV refused the API key \(unauthorized\)/,
  streams: ['user', 'articles', 'followers', 'reading_list'],
  first: { user: 1, articles: 130, followers: 12, reading_list: 2 },
  second: { user: 1, articles: 131, followers: 12, reading_list: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/articles/me/all' && r.query.get('page') === '2'), 'pages through the articles');
    const [a] = await warehouse('SELECT page_views_count::INT AS v, published AS p, organization_username AS o FROM raw.articles WHERE id = 1500003');
    assert.deepEqual({ ...a }, { v: 5000, p: true, o: null });
    assert.equal(await n('SELECT count(*) AS n FROM raw.articles WHERE NOT published'), 9);
    assert.equal(await n("SELECT count(*) AS n FROM raw.reading_list WHERE article_author = 'eva'"), 1);
  },
});
