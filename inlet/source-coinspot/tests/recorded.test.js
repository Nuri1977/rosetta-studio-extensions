'use strict';
// End to end against a recorded CoinSpot API (tests/recorded/coinspotApi.js, sample data
// written by hand in the shape of the documented API, not captured from the
// real service): check, discover, a first sync into a DuckDB warehouse, then
// new data and a second sync that keeps only what is new from the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCoinspotApi, ORIGIN } = require('./recorded/coinspotApi');
const connector = require('../main');

const api = createCoinspotApi();

runRecordedApiSuite({
  name: 'CoinSpot',
  type: 'source-coinspot',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { coins: 'btc' },
  streams: ['prices', 'completed_orders'],
  first: { prices: 2, completed_orders: 2 },
  second: { prices: 2, completed_orders: 2 },
  after: async ({ warehouse }) => {
    const p = await warehouse("SELECT coin, last FROM raw.prices ORDER BY coin");
    assert.deepEqual(p[0], { coin: 'btc', last: 145010 });
    const rows = await warehouse("SELECT side, count(*)::INTEGER AS n FROM raw.completed_orders GROUP BY side ORDER BY side");
    assert.deepEqual(rows, [{ side: 'buy', n: 1 }, { side: 'sell', n: 2 }]);
  },
});
