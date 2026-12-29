'use strict';
// End to end against a recorded NDAX API (tests/recorded/ndaxApi.js, sample data
// written by hand in the shape of the documented API, not captured from the
// real service): check, discover, a first sync into a DuckDB warehouse, then
// new data and a second sync that keeps only what is new from the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNdaxApi, ORIGIN, CORE_ORIGIN } = require('./recorded/ndaxApi');
const connector = require('../main');

const api = createNdaxApi();

runRecordedApiSuite({
  name: 'NDAX',
  type: 'source-ndax',
  connector,
  api: { origins: { [ORIGIN]: api.ap, [CORE_ORIGIN]: api.core }, advance: api.advance },
  config: { markets: 'btc_cad' },
  streams: ['products', 'instruments', 'tickers', 'trades'],
  first: { products: 2, instruments: 1, tickers: 2, trades: 2 },
  second: { products: 2, instruments: 1, tickers: 2, trades: 2 },
  after: async ({ warehouse }) => {
    const t = await warehouse("SELECT market, last_price FROM raw.tickers ORDER BY market");
    assert.deepEqual(t[0], { market: 'BTC_CAD', last_price: 130010 });
    const rows = await warehouse('SELECT count(*)::INTEGER AS n, max(trade_id)::INTEGER AS top FROM raw.trades');
    assert.deepEqual(rows[0], { n: 3, top: 7700003 });
  },
});
