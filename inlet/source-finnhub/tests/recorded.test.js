'use strict';
// End to end against recorded Finnhub answers (tests/recorded/finnhubApi.js,
// sample data written by hand in the shape of the Finnhub API documentation,
// not captured from the real API): check, discover, a first sync of every
// stream for three symbols (one unknown) into a DuckDB warehouse (with one rate
// limit answer on the way), then new prices and news and a second sync that
// asks for news from the saved day only.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFinnhubApi, ORIGIN } = require('./recorded/finnhubApi');
const connector = require('../main');

const api = createFinnhubApi();
const start = new Date(Date.now() - 20 * 86400000).toISOString().slice(0, 10);

runRecordedApiSuite({
  name: 'Finnhub',
  type: 'source-finnhub',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ' fh-key ', symbols: 'acme, GLOBX, NOPE', start_date: start },
  badConfig: { api_key: 'wrong', symbols: 'ACME' },
  badMessage: /Finnhub refused the API key/,
  streams: ['company_profiles', 'quotes', 'company_news', 'market_news'],
  first: { company_profiles: 2, quotes: 2, company_news: 4, market_news: 3 },
  second: { company_profiles: 2, quotes: 2, company_news: 3, market_news: 3 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/company-news' && r.query.get('from') === start), 'asks for news from the start date');
    const [q] = await warehouse("SELECT count(*)::INT AS n, max(price) AS p FROM raw.quotes WHERE symbol = 'ACME'");
    assert.deepEqual({ ...q }, { n: 1, p: 102.5 });
    const [n] = await warehouse("SELECT count(*)::INT AS n FROM raw.company_news WHERE symbol = 'ACME'");
    assert.deepEqual({ ...n }, { n: 3 });
    const [p] = await warehouse("SELECT ipo::VARCHAR AS i, market_capitalization AS m FROM raw.company_profiles WHERE ticker = 'GLOBX'");
    assert.deepEqual({ ...p }, { i: '1999-05-01', m: 120345.6 });
  },
});
