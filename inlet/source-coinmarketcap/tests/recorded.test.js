'use strict';
// End to end against recorded CoinMarketCap answers
// (tests/recorded/coinmarketcapApi.js, sample data written by hand in the shape
// of the CoinMarketCap API documentation, not captured from the real API):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one rate limit answer on the way, and a map read in two pages), then changed
// prices and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCoinmarketcapApi, ORIGIN } = require('./recorded/coinmarketcapApi');
const connector = require('../main');

const api = createCoinmarketcapApi();

runRecordedApiSuite({
  name: 'CoinMarketCap',
  type: 'source-coinmarketcap',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ' cmc-key ', convert: 'eur', max_listings: 3 },
  badConfig: { api_key: 'wrong' },
  badMessage: /CoinMarketCap refused the API key/,
  streams: ['listings', 'cryptocurrency_map', 'exchange_map', 'fiat_map', 'global_metrics'],
  first: { listings: 3, cryptocurrency_map: 5002, exchange_map: 1, fiat_map: 2, global_metrics: 1 },
  second: { listings: 3, cryptocurrency_map: 5004, exchange_map: 1, fiat_map: 2, global_metrics: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/cryptocurrency/map' && r.query.get('start') === '5001'), 'reads the second page of the map');
    const [l] = await warehouse('SELECT currency, price, tags::VARCHAR AS t FROM raw.listings WHERE id = 1');
    assert.deepEqual({ ...l }, { currency: 'EUR', price: 1002, t: '["mineable"]' });
    const [g] = await warehouse('SELECT active_cryptocurrencies::INT AS n, total_market_cap AS m FROM raw.global_metrics');
    assert.deepEqual({ ...g }, { n: 9002, m: 3.1e12 });
    const [p] = await warehouse("SELECT count(*)::INT AS n FROM raw.cryptocurrency_map WHERE platform_name = 'Ethereum'");
    assert.deepEqual({ ...p }, { n: 2502 });
  },
});
