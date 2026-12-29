'use strict';
// End to end against a recorded Hyperliquid info API (tests/recorded/hyperliquidApi.js,
// sample data written by hand in the shape of the documented API, not captured
// from the real service): check, discover, a first sync into a DuckDB
// warehouse, then a new funding entry and a changed candle, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHyperliquidApi, ORIGIN } = require('./recorded/hyperliquidApi');
const connector = require('../main');

const api = createHyperliquidApi();

runRecordedApiSuite({
  name: 'Hyperliquid',
  type: 'source-hyperliquid',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { coins: 'BTC, ETH', start_date: '2026-12-20' },
  streams: ['perp_markets', 'spot_tokens', 'spot_pairs', 'funding_history', 'candles_daily'],
  first: { perp_markets: 3, spot_tokens: 2, spot_pairs: 2, funding_history: 3, candles_daily: 3 },
  second: { perp_markets: 3, spot_tokens: 2, spot_pairs: 2, funding_history: 3, candles_daily: 3 },
  after: async ({ warehouse }) => {
    const p = await warehouse("SELECT name, mark_price, max_leverage::INTEGER AS max_leverage, only_isolated FROM raw.perp_markets ORDER BY name");
    assert.deepEqual(p[0], { name: 'BTC', mark_price: 95005, max_leverage: 40, only_isolated: null });
    const s = await warehouse("SELECT name, base_token::INTEGER AS base_token, quote_token::INTEGER AS quote_token FROM raw.spot_pairs ORDER BY index");
    assert.deepEqual(s[1], { name: '@107', base_token: 150, quote_token: 0 });
    const f = await warehouse("SELECT coin, count(*)::INTEGER AS n, max(time)::VARCHAR AS t FROM raw.funding_history GROUP BY 1 ORDER BY 1");
    assert.deepEqual(f, [{ coin: 'BTC', n: 3, t: '2026-12-27 10:00:00+00' }, { coin: 'ETH', n: 1, t: '2026-12-27 09:00:00+00' }]);
    const c = await warehouse("SELECT close FROM raw.candles_daily WHERE coin = 'BTC' AND open_time = '2026-12-27'");
    assert.deepEqual(c, [{ close: 94500 }]);
  },
});
