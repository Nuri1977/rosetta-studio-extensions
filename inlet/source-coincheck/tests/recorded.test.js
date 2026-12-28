'use strict';
// End to end against a recorded Coincheck API (tests/recorded/coincheckApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse that pages back through 150 trades, then a new trade and a
// second sync that asks only for trades after the saved one.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCoincheckApi, ORIGIN } = require('./recorded/coincheckApi');
const connector = require('../main');

const api = createCoincheckApi();

runRecordedApiSuite({
  name: 'Coincheck',
  type: 'source-coincheck',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { pairs: 'BTC_JPY' },
  streams: ['exchange_status', 'tickers', 'rates', 'trades'],
  first: { exchange_status: 2, tickers: 1, rates: 1, trades: 150 },
  second: { exchange_status: 2, tickers: 1, rates: 1, trades: 1 },
  after: async ({ warehouse, requests }) => {
    const rows = await warehouse("SELECT count(*)::INTEGER AS n, max(id)::INTEGER AS top FROM raw.trades");
    assert.deepEqual(rows[0], { n: 151, top: 270000200 });
    const r = await warehouse('SELECT rate FROM raw.rates');
    assert.deepEqual(r[0], { rate: 15001500 });
    assert.ok(requests.some((q) => q.path === '/api/trades' && q.query.get('ending_before') === '270000150'));
  },
});
