'use strict';
// End to end against a recorded Buda.com API (tests/recorded/budaApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse (two pages of trades), then a new trade and a second sync
// that stops paging back at the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBudaApi, ORIGIN } = require('./recorded/budaApi');
const connector = require('../main');

const api = createBudaApi();

runRecordedApiSuite({
  name: 'Buda.com',
  type: 'source-buda',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { markets: 'btc-clp, eth-clp', start_date: '2026-12-01' },
  streams: ['markets', 'tickers', 'trades'],
  first: { markets: 2, tickers: 2, trades: 132 },
  second: { markets: 2, tickers: 2, trades: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT market_id, count(*)::INTEGER AS n, max(traded_at)::VARCHAR AS t FROM raw.trades GROUP BY 1 ORDER BY 1");
    assert.deepEqual(rows, [{ market_id: 'BTC-CLP', n: 131, t: '2026-12-27 08:00:00+00' }, { market_id: 'ETH-CLP', n: 2, t: '2026-12-26 13:00:00+00' }]);
    const m = await warehouse("SELECT minimum_order_amount, taker_fee FROM raw.markets WHERE id = 'BTC-CLP'");
    assert.deepEqual(m[0], { minimum_order_amount: 0.00002, taker_fee: 0.8 });
  },
});
