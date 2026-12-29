'use strict';
// End to end against a recorded bitbank API (tests/recorded/bitbankApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse, then a new trade and day and a second sync that keeps only
// what is new since the saved times.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBitbankApi, ORIGIN, API } = require('./recorded/bitbankApi');
const connector = require('../main');

const api = createBitbankApi();

runRecordedApiSuite({
  name: 'bitbank',
  type: 'source-bitbank',
  connector,
  api: { origins: { [ORIGIN]: api.handler, [API]: api.pairsApi }, advance: api.advance },
  config: { pairs: 'BTC_JPY, eth_jpy' },
  streams: ['pairs', 'tickers', 'transactions', 'candles'],
  first: { pairs: 1, tickers: 1, transactions: 3, candles: 4 },
  second: { pairs: 1, tickers: 1, transactions: 2, candles: 4 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT pair, count(*)::INTEGER AS n FROM raw.candles GROUP BY 1 ORDER BY 1");
    assert.deepEqual(rows, [{ pair: 'btc_jpy', n: 3 }, { pair: 'eth_jpy', n: 3 }]);
    const t = await warehouse("SELECT max(executed_at)::VARCHAR AS t FROM raw.transactions WHERE pair = 'btc_jpy'");
    assert.equal(t[0].t, '2026-12-28 01:46:40+00');
  },
});
