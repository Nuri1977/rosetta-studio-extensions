'use strict';
// End to end against recorded CoinGecko answers (tests/recorded/coingeckoApi.js,
// sample data written by hand in the shape of the CoinGecko API documentation,
// not captured from the real API): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// more coins and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCoingeckoApi, ORIGIN } = require('./recorded/coingeckoApi');
const connector = require('../main');

const api = createCoingeckoApi();

runRecordedApiSuite({
  name: 'CoinGecko',
  type: 'source-coingecko',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ' cg-demo ', vs_currency: 'EUR', max_pages: 2 },
  badConfig: { api_key: 'wrong' },
  badMessage: /CoinGecko refused the API key/,
  streams: ['coin_markets', 'coins', 'categories', 'exchanges', 'global'],
  first: { coin_markets: 260, coins: 4, categories: 2, exchanges: 2, global: 1 },
  second: { coin_markets: 262, coins: 6, categories: 2, exchanges: 2, global: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.every((r) => r.headers['x-cg-pro-api-key'] === undefined), 'sends no Pro header on the Demo plan');
    const [c] = await warehouse("SELECT vs_currency, market_cap_rank::INT AS r, ath_date IS NOT NULL AS a FROM raw.coin_markets WHERE id = 'coin-0'");
    assert.deepEqual({ ...c }, { vs_currency: 'eur', r: 1, a: true });
    const [g] = await warehouse('SELECT active_cryptocurrencies::INT AS n, max(btc_dominance) OVER () AS b FROM raw.global');
    assert.deepEqual({ ...g }, { n: 17002, b: 57.2 });
  },
});
