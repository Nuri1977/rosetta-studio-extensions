'use strict';
// End to end against a recorded Delta Exchange API (tests/recorded/deltaExchangeApi.js,
// sample data written by hand in the shape of the documented API, not captured
// from the real service): check, discover, a first sync into a DuckDB
// warehouse, then a new trade and a changed candle, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDeltaExchangeApi, ORIGIN } = require('./recorded/deltaExchangeApi');
const connector = require('../main');

const api = createDeltaExchangeApi();

runRecordedApiSuite({
  name: 'Delta Exchange',
  type: 'source-delta-exchange',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { region: 'global', symbols: 'btcusd, ETHUSD', start_date: '2026-12-20' },
  streams: ['products', 'assets', 'tickers', 'trades', 'candles_daily'],
  first: { products: 3, assets: 2, tickers: 1, trades: 3, candles_daily: 3 },
  second: { products: 3, assets: 2, tickers: 1, trades: 2, candles_daily: 3 },
  after: async ({ warehouse }) => {
    const p = await warehouse("SELECT symbol, contract_type, underlying_asset, strike_price, settlement_time::VARCHAR AS s FROM raw.products ORDER BY id");
    assert.deepEqual(p[2], { symbol: 'C-BTC-95000-271226', contract_type: 'call_options', underlying_asset: 'BTC', strike_price: 95000, s: '2026-12-27 12:00:00+00' });
    const tk = await warehouse("SELECT timestamp::VARCHAR AS t, open_interest FROM raw.tickers");
    assert.deepEqual(tk, [{ t: '2026-12-27 09:02:00+00', open_interest: 1200.5 }]);
    const t = await warehouse("SELECT symbol, count(*)::INTEGER AS n, max(traded_at)::VARCHAR AS t FROM raw.trades GROUP BY 1 ORDER BY 1");
    assert.deepEqual(t, [{ symbol: 'BTCUSD', n: 3, t: '2026-12-27 09:05:00+00' }, { symbol: 'ETHUSD', n: 1, t: '2026-12-27 08:59:00+00' }]);
    const c = await warehouse("SELECT close FROM raw.candles_daily WHERE symbol = 'BTCUSD' AND time = '2026-12-27'");
    assert.deepEqual(c, [{ close: 94600 }]);
  },
});
