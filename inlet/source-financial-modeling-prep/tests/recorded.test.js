'use strict';
// End to end against recorded Financial Modeling Prep answers
// (tests/recorded/fmpApi.js, sample data written by hand in the shape of the
// API documentation, not captured from the real API): check, discover, a
// first sync of every stream into a DuckDB warehouse (with one rate limit
// answer on the way), then two new days and a second sync that starts a day
// before the saved price. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFmpApi, ORIGIN, KEY } = require('./recorded/fmpApi');
const connector = require('../main');

const api = createFmpApi();

runRecordedApiSuite({
  name: 'Financial Modeling Prep',
  type: 'source-financial-modeling-prep',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: KEY, symbols: 'aapl, MSFT', start_date: '2026-12-01' },
  badConfig: { api_key: 'wrong', symbols: 'AAPL' },
  badMessage: /Invalid API KEY/,
  streams: ['profiles', 'quotes', 'prices_daily', 'income_statements'],
  first: { profiles: 2, quotes: 2, prices_daily: 6, income_statements: 4 },
  second: { profiles: 2, quotes: 2, prices_daily: 8, income_statements: 4 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/stable/historical-price-eod/full' && r.query.get('symbol') === 'AAPL' && r.query.get('from') === '2026-12-21'), 'goes on a day before the saved price');
    const [h] = await warehouse("SELECT count(*)::INT AS n, max(date)::VARCHAR AS d, max(close) AS c FROM raw.prices_daily WHERE symbol = 'AAPL'");
    assert.deepEqual({ ...h }, { n: 5, d: '2026-12-24', c: 255 });
    const [p] = await warehouse("SELECT company_name, ipo_date::VARCHAR AS ipo, is_etf FROM raw.profiles WHERE symbol = 'MSFT'");
    assert.deepEqual({ ...p }, { company_name: 'Microsoft Corporation', ipo: '1980-12-12', is_etf: false });
  },
});
