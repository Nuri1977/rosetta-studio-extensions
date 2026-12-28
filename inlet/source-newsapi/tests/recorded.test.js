'use strict';
// End to end against recorded NewsAPI answers (tests/recorded/newsapiApi.js,
// sample data written by hand in the shape of the NewsAPI documentation, not
// captured from the real API): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// article and a second sync that searches from the saved time only.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNewsapiApi, ORIGIN } = require('./recorded/newsapiApi');
const connector = require('../main');

const api = createNewsapiApi();
const start = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);

runRecordedApiSuite({
  name: 'NewsAPI',
  type: 'source-newsapi',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ' news-key ', query: ' solar AND storage ', language: 'en', country: 'GB', start_date: start },
  badConfig: { api_key: 'wrong', query: 'x' },
  badMessage: /NewsAPI refused the API key/,
  streams: ['articles', 'top_headlines', 'sources'],
  first: { articles: 3, top_headlines: 2, sources: 1 },
  second: { articles: 2, top_headlines: 2, sources: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/everything' && r.query.get('from').startsWith(start)), 'searches from the start date');
    const [n] = await warehouse('SELECT count(*)::INT AS n, count(source_id)::INT AS s FROM raw.articles');
    assert.deepEqual({ ...n }, { n: 4, s: 2 });
  },
});
