'use strict';
// End to end against a recorded dYdX indexer API (tests/recorded/dydxApi.js,
// sample data written by hand in the shape of the documented API, not captured
// from the real service): check, discover, a first sync into a DuckDB
// warehouse, then a new trade, funding entry and changed candle, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDydxApi, ORIGIN } = require('./recorded/dydxApi');
const connector = require('../main');

const api = createDydxApi();

runRecordedApiSuite({
  name: 'dYdX',
  type: 'source-dydx',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { markets: 'btc-usd, ETH-USD', start_date: '2026-12-20', indexer_url: 'https://indexer.dydx.trade/v4/' },
  streams: ['perpetual_markets', 'trades', 'candles_daily', 'historical_funding'],
  first: { perpetual_markets: 3, trades: 3, candles_daily: 3, historical_funding: 3 },
  second: { perpetual_markets: 3, trades: 2, candles_daily: 3, historical_funding: 3 },
  after: async ({ warehouse }) => {
    const p = await warehouse("SELECT ticker, oracle_price, atomic_resolution::INTEGER AS r FROM raw.perpetual_markets ORDER BY ticker");
    assert.deepEqual(p[0], { ticker: 'BTC-USD', oracle_price: 95000, r: -10 });
    const t = await warehouse("SELECT market, count(*)::INTEGER AS n, max(created_at)::VARCHAR AS t FROM raw.trades GROUP BY 1 ORDER BY 1");
    assert.deepEqual(t, [{ market: 'BTC-USD', n: 3, t: '2026-12-27 09:05:00+00' }, { market: 'ETH-USD', n: 1, t: '2026-12-27 08:59:00+00' }]);
    const c = await warehouse("SELECT close FROM raw.candles_daily WHERE market = 'BTC-USD' AND started_at = '2026-12-27'");
    assert.deepEqual(c, [{ close: 94600 }]);
    const f = await warehouse("SELECT count(*)::INTEGER AS n FROM raw.historical_funding");
    assert.deepEqual(f, [{ n: 4 }]);
  },
});
