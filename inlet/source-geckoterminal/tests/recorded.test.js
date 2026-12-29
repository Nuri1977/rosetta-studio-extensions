'use strict';
// End to end against a recorded GeckoTerminal API (tests/recorded/geckoterminalApi.js,
// sample data written by hand in the shape of the documented API, not captured
// from the real service): check, discover, a first sync into a DuckDB
// warehouse, then a changed candle and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGeckoterminalApi, ORIGIN } = require('./recorded/geckoterminalApi');
const connector = require('../main');

const api = createGeckoterminalApi();

runRecordedApiSuite({
  name: 'GeckoTerminal',
  type: 'source-geckoterminal',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { networks: 'ETH, solana', pools: 'eth:0x88e6a0c2ddd26feeb64f039a2c41296fcb3f5640', start_date: '2026-12-20' },
  streams: ['networks', 'trending_pools', 'top_pools', 'pool_ohlcv_daily'],
  first: { networks: 3, trending_pools: 2, top_pools: 3, pool_ohlcv_daily: 2 },
  second: { networks: 3, trending_pools: 2, top_pools: 3, pool_ohlcv_daily: 2 },
  after: async ({ warehouse }) => {
    const p = await warehouse("SELECT network, dex, reserve_usd, buys_24h::INTEGER AS b, market_cap_usd FROM raw.top_pools WHERE network = 'eth'");
    assert.deepEqual(p, [{ network: 'eth', dex: 'uniswap_v3', reserve_usd: 150000000.25, b: 1500, market_cap_usd: null }]);
    const c = await warehouse("SELECT time::VARCHAR AS t, close FROM raw.pool_ohlcv_daily ORDER BY time");
    assert.deepEqual(c, [{ t: '2026-12-26 00:00:00+00', close: 3390 }, { t: '2026-12-27 00:00:00+00', close: 3410 }]);
  },
});
