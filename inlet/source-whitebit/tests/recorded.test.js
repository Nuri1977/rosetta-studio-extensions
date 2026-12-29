'use strict';
// End to end against a recorded WhiteBIT API (tests/recorded/whitebitApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse, then a new trade and a second sync that keeps only the
// trades from the saved time on.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createWhitebitApi, ORIGIN } = require('./recorded/whitebitApi');
const connector = require('../main');

const api = createWhitebitApi();

runRecordedApiSuite({
  name: 'WhiteBIT',
  type: 'source-whitebit',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { markets: 'btc_usdt' },
  streams: ['markets', 'assets', 'tickers', 'trades'],
  first: { markets: 1, assets: 2, tickers: 2, trades: 2 },
  second: { markets: 1, assets: 2, tickers: 2, trades: 2 },
  after: async ({ warehouse }) => {
    const t = await warehouse("SELECT market, last_price FROM raw.tickers ORDER BY market");
    assert.deepEqual(t[0], { market: 'BTC_USDT', last_price: 95000.1 });
    const a = await warehouse("SELECT asset, networks FROM raw.assets WHERE asset = 'USDT'");
    assert.match(String(a[0].networks), /TRC20/);
    const rows = await warehouse('SELECT count(*)::INTEGER AS n, max(trade_id)::INTEGER AS top FROM raw.trades');
    assert.deepEqual(rows[0], { n: 3, top: 158056420 });
  },
});
