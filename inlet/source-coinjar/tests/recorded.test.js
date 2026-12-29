'use strict';
// End to end against a recorded CoinJar Exchange API
// (tests/recorded/coinjarApi.js, sample data written by hand in the shape of
// the documented API, not captured from the real service): check, discover, a
// first sync into a DuckDB warehouse, then a new trade and candle and a second
// sync that keeps only what came from the saved times on.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCoinjarApi } = require('./recorded/coinjarApi');
const connector = require('../main');

const api = createCoinjarApi();

runRecordedApiSuite({
  name: 'CoinJar',
  type: 'source-coinjar',
  connector,
  api: { origins: api.origins, advance: api.advance },
  config: { products: 'btcaud' },
  streams: ['products', 'tickers', 'trades', 'candles'],
  first: { products: 2, tickers: 1, trades: 2, candles: 2 },
  second: { products: 2, tickers: 1, trades: 2, candles: 2 },
  after: async ({ warehouse }) => {
    const c = await warehouse("SELECT time::DATE::VARCHAR AS d, close FROM raw.candles ORDER BY d");
    assert.deepEqual(c.at(-1), { d: '2026-12-27', close: 152100 });
    const p = await warehouse("SELECT base_currency, counter_currency FROM raw.products WHERE id = 'BTCAUD'");
    assert.deepEqual(p[0], { base_currency: 'BTC', counter_currency: 'AUD' });
    const rows = await warehouse('SELECT count(*)::INTEGER AS n FROM raw.trades');
    assert.equal(rows[0].n, 3);
  },
});
