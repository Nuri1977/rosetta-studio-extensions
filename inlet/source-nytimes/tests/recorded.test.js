'use strict';
// End to end against recorded New York Times answers
// (tests/recorded/nytApi.js, sample data written by hand in the shape of the
// developer.nytimes.com documentation, not captured from the real APIs):
// check, discover, a first sync of every stream into a DuckDB warehouse over
// two search pages (with one rate limit answer on the way), then two new
// articles and a second sync that searches from the saved day and keeps only
// what is newer than the saved article.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNytApi, ORIGIN, KEY } = require('./recorded/nytApi');
const connector = require('../main');

const api = createNytApi();

runRecordedApiSuite({
  name: 'New York Times',
  type: 'source-nytimes',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${KEY} `, search_query: 'climate', start_date: '2026-12-20', window_days: 7, sections: 'home, World', popular_days: '7' },
  badConfig: { api_key: 'wrong' },
  badMessage: /The New York Times refused the API key/,
  streams: ['articles', 'top_stories', 'most_viewed', 'best_sellers'],
  first: { articles: 12, top_stories: 4, most_viewed: 2, best_sellers: 3 },
  second: { articles: 3, top_stories: 4, most_viewed: 2, best_sellers: 3 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/svc/search/v2/articlesearch.json' && r.query.get('page') === '1' && r.query.get('begin_date') === '20261220'), 'reads the second page');
    assert.ok(requests.some((r) => r.path === '/svc/search/v2/articlesearch.json' && r.query.get('begin_date') === '20261222'), 'searches from the saved day');
    const [a] = await warehouse('SELECT count(*)::INT AS n, max(pub_date)::VARCHAR AS t FROM raw.articles');
    assert.deepEqual({ ...a }, { n: 14, t: '2026-12-24 06:00:00+00' });
    const [b] = await warehouse("SELECT list_name, published_date::VARCHAR AS d, price FROM raw.best_sellers WHERE primary_isbn13 = '9780000000002'");
    assert.deepEqual({ ...b }, { list_name: 'Combined Print and E-Book Fiction', d: '2027-01-04', price: 28.99 });
  },
});
