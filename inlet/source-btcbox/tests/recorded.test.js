'use strict';
// End to end against a recorded BtcBox API (tests/recorded/btcboxApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse, then a new trade and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBtcboxApi, ORIGIN } = require('./recorded/btcboxApi');
const connector = require('../main');

const api = createBtcboxApi();

runRecordedApiSuite({
  name: 'BtcBox',
  type: 'source-btcbox',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { coins: 'BTC, eth' },
  streams: ['tickers', 'order_book', 'trades'],
  first: { tickers: 2, order_book: 6, trades: 3 },
  second: { tickers: 2, order_book: 6, trades: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT coin, count(*)::INTEGER AS n, max(traded_at)::VARCHAR AS t FROM raw.trades GROUP BY 1 ORDER BY 1");
    assert.deepEqual(rows, [{ coin: 'btc', n: 3, t: '2026-12-27 08:10:00+00' }, { coin: 'eth', n: 1, t: '2026-12-27 08:01:00+00' }]);
  },
});
