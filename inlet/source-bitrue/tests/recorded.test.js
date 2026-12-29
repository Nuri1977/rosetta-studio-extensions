'use strict';
// End to end against a recorded Bitrue API (tests/recorded/bitrueApi.js, sample data
// written by hand in the shape of the documented API, not captured from the
// real service): check, discover, a first sync into a DuckDB warehouse, then
// new data and a second sync that keeps only what is new from the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBitrueApi, ORIGIN } = require('./recorded/bitrueApi');
const connector = require('../main');

const api = createBitrueApi();

runRecordedApiSuite({
  name: 'Bitrue',
  type: 'source-bitrue',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'btcusdt' },
  streams: ['symbols', 'tickers', 'trades'],
  first: { symbols: 1, tickers: 2, trades: 2 },
  second: { symbols: 1, tickers: 2, trades: 2 },
  after: async ({ warehouse }) => {
    const t = await warehouse("SELECT symbol, last_price FROM raw.tickers ORDER BY symbol");
    assert.deepEqual(t[0], { symbol: 'BTCUSDT', last_price: 95010.1 });
    const rows = await warehouse('SELECT count(*)::INTEGER AS n, max(id)::INTEGER AS top FROM raw.trades');
    assert.deepEqual(rows[0], { n: 3, top: 40500003 });
  },
});
