'use strict';
// End to end against a recorded Indodax public API
// (tests/recorded/indodaxApi.js, sample data written by hand in the shape of
// the documented API, not captured from the real service): check, discover,
// a first sync into a DuckDB warehouse, then a new trade and a second sync
// that keeps only trades from the saved trade id on.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createIndodaxApi, ORIGIN } = require('./recorded/indodaxApi');
const connector = require('../main');

const api = createIndodaxApi();

runRecordedApiSuite({
  name: 'Indodax',
  type: 'source-indodax',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { pairs: 'BTC_IDR' },
  streams: ['pairs', 'tickers', 'price_increments', 'trades'],
  first: { pairs: 2, tickers: 2, price_increments: 2, trades: 2 },
  second: { pairs: 2, tickers: 2, price_increments: 2, trades: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT tid, price, type FROM raw.trades ORDER BY tid");
    assert.deepEqual(rows.at(-1), { tid: 50003n, price: 1651000000, type: 'buy' });
    const t = await warehouse("SELECT traded_volume, base_volume FROM raw.tickers WHERE pair = 'eth_idr'");
    assert.deepEqual(t[0], { traded_volume: 300.1, base_volume: 18300000000 });
  },
});
