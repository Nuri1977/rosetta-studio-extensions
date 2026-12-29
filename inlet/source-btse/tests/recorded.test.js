'use strict';
// End to end against a recorded BTSE API (tests/recorded/btseApi.js, sample data
// written by hand in the shape of the documented API, not captured from the
// real service): check, discover, a first sync into a DuckDB warehouse, then
// new data and a second sync that keeps only what is new from the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBtseApi, ORIGIN } = require('./recorded/btseApi');
const connector = require('../main');

const api = createBtseApi();

runRecordedApiSuite({
  name: 'BTSE',
  type: 'source-btse',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'btc-usd' },
  streams: ['markets', 'trades'],
  first: { markets: 2, trades: 2 },
  second: { markets: 2, trades: 2 },
  after: async ({ warehouse }) => {
    const m = await warehouse("SELECT symbol, last, lowest_ask FROM raw.markets ORDER BY symbol");
    assert.deepEqual(m[0], { symbol: 'BTC-USD', last: 95010.5, lowest_ask: 95011.5 });
    const rows = await warehouse('SELECT count(*)::INTEGER AS n, max(serial_id)::INTEGER AS top FROM raw.trades');
    assert.deepEqual(rows[0], { n: 3, top: 220000003 });
  },
});
