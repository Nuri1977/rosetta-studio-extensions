'use strict';
// End to end against a recorded BTC Markets API (tests/recorded/btcMarketsApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse that pages back through 250 trades, then a new trade and a
// second sync that pages back only to the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBtcMarketsApi, ORIGIN } = require('./recorded/btcMarketsApi');
const connector = require('../main');

const api = createBtcMarketsApi();

runRecordedApiSuite({
  name: 'BTC Markets',
  type: 'source-btc-markets',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { markets: 'btc-aud', start_date: '2026-12-27' },
  streams: ['markets', 'tickers', 'trades'],
  first: { markets: 2, tickers: 1, trades: 250 },
  second: { markets: 2, tickers: 1, trades: 2 },
  after: async ({ warehouse, requests }) => {
    const rows = await warehouse("SELECT count(*)::INTEGER AS n, max(price) AS top FROM raw.trades");
    assert.deepEqual(rows[0], { n: 251, top: 152500 });
    assert.ok(requests.some((r) => r.path === '/v3/markets/BTC-AUD/trades' && r.query.get('before') === '7100000051'));
    assert.ok(requests.some((r) => r.path === '/v3/markets/tickers' && r.query.getAll('marketId').join() === 'BTC-AUD'));
  },
});
