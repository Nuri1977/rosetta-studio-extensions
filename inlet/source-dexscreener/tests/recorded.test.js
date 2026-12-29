'use strict';
// End to end against a recorded DEX Screener API (tests/recorded/dexscreenerApi.js,
// sample data written by hand in the shape of the documented API, not captured
// from the real service): check, discover, a first sync into a DuckDB
// warehouse, then a changed price and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDexscreenerApi, ORIGIN } = require('./recorded/dexscreenerApi');
const connector = require('../main');

const api = createDexscreenerApi();

runRecordedApiSuite({
  name: 'DEX Screener',
  type: 'source-dexscreener',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { searches: 'SOL/USDC , SOL' },
  streams: ['token_profiles', 'token_boosts', 'top_token_boosts', 'pairs'],
  first: { token_profiles: 2, token_boosts: 1, top_token_boosts: 2, pairs: 2 },
  second: { token_profiles: 2, token_boosts: 1, top_token_boosts: 2, pairs: 2 },
  after: async ({ warehouse }) => {
    const p = await warehouse("SELECT dex_id, base_token_symbol, price_usd, buys_24h::INTEGER AS b, pair_created_at::VARCHAR AS c, search FROM raw.pairs ORDER BY dex_id");
    assert.deepEqual(p, [{ dex_id: 'orca', base_token_symbol: 'SOL', price_usd: 190.4, b: 1200, c: '2024-01-15 00:00:00+00', search: 'SOL/USDC' }, { dex_id: 'raydium', base_token_symbol: 'SOL', price_usd: 191.2, b: 1200, c: '2024-01-15 00:00:00+00', search: 'SOL/USDC' }]);
    const t = await warehouse("SELECT chain_id, total_amount FROM raw.top_token_boosts ORDER BY 1");
    assert.deepEqual(t, [{ chain_id: 'ethereum', total_amount: 1000 }, { chain_id: 'solana', total_amount: 500 }]);
  },
});
