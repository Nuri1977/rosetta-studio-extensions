'use strict';
// End to end against recorded CoinCap answers (tests/recorded/coinCapApi.js,
// sample data written by hand in the shape of the CoinCap API v3
// documentation, not captured from the real API): check, discover, a first sync
// of every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then two new days and a second sync that starts from the saved day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCoinCapApi, ORIGIN, KEY } = require('./recorded/coinCapApi');
const connector = require('../main');

const api = createCoinCapApi();

runRecordedApiSuite({
  name: 'CoinCap',
  type: 'source-coincap',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${KEY} `, asset_ids: 'Bitcoin, ethereum', start_date: '2026-12-01', exchange_id: 'binance' },
  badConfig: { api_key: 'wrong' },
  badMessage: /CoinCap refused the API key/,
  streams: ['assets', 'asset_history', 'exchanges', 'markets', 'rates'],
  first: { assets: 3, asset_history: 6, exchanges: 2, markets: 1, rates: 2 },
  second: { assets: 3, asset_history: 6, exchanges: 2, markets: 1, rates: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v3/assets/bitcoin/history' && r.query.get('start') === String(Date.UTC(2026, 11, 22))), 'goes on from the saved day');
    const [h] = await warehouse("SELECT count(*)::INT AS n, max(date)::VARCHAR AS d, max(price_usd) AS p FROM raw.asset_history WHERE asset_id = 'bitcoin'");
    assert.deepEqual({ ...h }, { n: 5, d: '2026-12-24', p: 95040 });
    const [a] = await warehouse("SELECT rank, price_usd, max_supply FROM raw.assets WHERE id = 'ethereum'");
    assert.deepEqual({ ...a }, { rank: 2n, price_usd: 3400.5, max_supply: null });
  },
});
