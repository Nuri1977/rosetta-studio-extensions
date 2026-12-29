'use strict';
// End to end against a recorded Paymium API (tests/recorded/paymiumApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse, then a new trade and a second sync that asks only from
// the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPaymiumApi, ORIGIN } = require('./recorded/paymiumApi');
const connector = require('../main');

const api = createPaymiumApi();

runRecordedApiSuite({
  name: 'Paymium',
  type: 'source-paymium',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { currency: 'EUR', start_date: '2026-12-01' },
  streams: ['ticker', 'order_book', 'trades'],
  first: { ticker: 1, order_book: 3, trades: 3 },
  second: { ticker: 1, order_book: 3, trades: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT count(*)::INTEGER AS n, max(created_at)::VARCHAR AS t FROM raw.trades");
    assert.deepEqual(rows[0], { n: 4, t: '2026-12-27 10:00:00+00' });
    const b = await warehouse("SELECT side, count(*)::INTEGER AS n FROM raw.order_book GROUP BY 1 ORDER BY 1");
    assert.deepEqual(b, [{ side: 'ask', n: 1 }, { side: 'bid', n: 2 }]);
  },
});
