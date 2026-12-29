'use strict';
// End to end against a recorded Coinmate API (tests/recorded/coinmateApi.js, sample data
// written by hand in the shape of the documented API, not captured from the
// real service): check, discover, a first sync into a DuckDB warehouse, then
// new data and a second sync that keeps only what is new from the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCoinmateApi, ORIGIN } = require('./recorded/coinmateApi');
const connector = require('../main');

const api = createCoinmateApi();

runRecordedApiSuite({
  name: 'Coinmate',
  type: 'source-coinmate',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { pairs: 'btc_eur' },
  streams: ['trading_pairs', 'tickers', 'transactions'],
  first: { trading_pairs: 2, tickers: 2, transactions: 2 },
  second: { trading_pairs: 2, tickers: 2, transactions: 2 },
  after: async ({ warehouse }) => {
    const t = await warehouse("SELECT pair, last FROM raw.tickers ORDER BY pair");
    assert.deepEqual(t[1], { pair: 'BTC_EUR', last: 90510 });
    const rows = await warehouse('SELECT count(*)::INTEGER AS n, max(transaction_id) AS top FROM raw.transactions');
    assert.deepEqual(rows[0], { n: 3, top: '8800003' });
  },
});
