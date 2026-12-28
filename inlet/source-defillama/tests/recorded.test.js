'use strict';
// End to end against recorded DefiLlama answers (tests/recorded/defillamaApi.js,
// sample data written by hand in the shape of the DefiLlama API
// documentation, not captured from the real service): check, discover, a
// first sync of protocols, chains, the TVL history of two chains,
// stablecoins and yield pools from three hosts into a DuckDB warehouse, then
// two more days of history and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDefiLlamaApi, API, STABLE, YIELDS } = require('./recorded/defillamaApi');
const connector = require('../main');

const today = Math.floor(Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`) / 1000);
const api = createDefiLlamaApi(today);

runRecordedApiSuite({
  name: 'DefiLlama',
  type: 'source-defillama',
  connector,
  api: { origins: { [API]: api.api, [STABLE]: api.stable, [YIELDS]: api.yields }, advance: api.advance },
  config: { chains: 'Ethereum, Solana' },
  streams: ['protocols', 'chains', 'chain_tvl_history', 'stablecoins', 'yield_pools'],
  first: { protocols: 2, chains: 3, chain_tvl_history: 600, stablecoins: 2, yield_pools: 25 },
  second: { protocols: 2, chains: 3, chain_tvl_history: 604, stablecoins: 2, yield_pools: 25 },
  after: async ({ warehouse }) => {
    const [h] = await warehouse("SELECT count(*)::INT AS n, max(date)::TEXT AS d FROM raw.chain_tvl_history WHERE chain = 'Solana'");
    assert.equal(h.n, 302);
    const [p] = await warehouse("SELECT chain_tvls->>'Arbitrum' AS arb, listed_at IS NOT NULL AS listed, parent_protocol FROM raw.protocols WHERE slug = 'aave-v3'");
    assert.deepEqual({ ...p }, { arb: '3000000000', listed: true, parent_protocol: 'parent#aave' });
    const [s] = await warehouse("SELECT circulating_usd, circulating_prev_week_usd FROM raw.stablecoins WHERE symbol = 'USDC'");
    assert.deepEqual({ ...s }, { circulating_usd: 60000000000, circulating_prev_week_usd: null });
    const [y] = await warehouse("SELECT count(*)::INT AS n FROM raw.yield_pools WHERE reward_tokens IS NULL");
    assert.equal(y.n, 16);
  },
});
