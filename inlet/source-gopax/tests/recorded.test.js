'use strict';
// End to end against a recorded GOPAX API (tests/recorded/gopaxApi.js, sample
// data written by hand in the shape of the documented API, not captured from
// the real service): check, discover, a first sync into a DuckDB warehouse,
// then a new trade and a changed candle, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGopaxApi, ORIGIN } = require('./recorded/gopaxApi');
const connector = require('../main');

const api = createGopaxApi();

runRecordedApiSuite({
  name: 'GOPAX',
  type: 'source-gopax',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { pairs: 'btc-krw, ETH-KRW', start_date: '2026-12-20' },
  streams: ['assets', 'trading_pairs', 'pair_stats', 'trades', 'candles_daily'],
  first: { assets: 2, trading_pairs: 2, pair_stats: 1, trades: 3, candles_daily: 3 },
  second: { assets: 2, trading_pairs: 2, pair_stats: 1, trades: 2, candles_daily: 3 },
  after: async ({ warehouse }) => {
    const p = await warehouse("SELECT name, base_asset, taker_fee_percent, order_amount_min FROM raw.trading_pairs ORDER BY id");
    assert.deepEqual(p[1], { name: 'ETH-KRW', base_asset: 'ETH', taker_fee_percent: 0.2, order_amount_min: null });
    const t = await warehouse("SELECT pair, count(*)::INTEGER AS n, max(traded_at)::VARCHAR AS t FROM raw.trades GROUP BY 1 ORDER BY 1");
    assert.deepEqual(t, [{ pair: 'BTC-KRW', n: 3, t: '2026-12-27 09:05:00+00' }, { pair: 'ETH-KRW', n: 1, t: '2026-12-27 08:59:00+00' }]);
    const c = await warehouse("SELECT close FROM raw.candles_daily WHERE pair = 'BTC-KRW' AND time = '2026-12-27'");
    assert.deepEqual(c, [{ close: 140900000 }]);
  },
});
