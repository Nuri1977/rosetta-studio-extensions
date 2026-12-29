'use strict';
// End to end against a recorded YoBit API (tests/recorded/yobitApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse, then a new trade and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createYobitApi, ORIGIN } = require('./recorded/yobitApi');
const connector = require('../main');

const api = createYobitApi();

runRecordedApiSuite({
  name: 'YoBit',
  type: 'source-yobit',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { pairs: 'BTC_USD, eth_btc' },
  streams: ['pairs', 'tickers', 'trades'],
  first: { pairs: 3, tickers: 2, trades: 3 },
  second: { pairs: 3, tickers: 2, trades: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT count(*)::INTEGER AS n, max(tid)::INTEGER AS top FROM raw.trades");
    assert.deepEqual(rows[0], { n: 4, top: 9003 });
    const t = await warehouse("SELECT last FROM raw.tickers WHERE pair = 'btc_usd'");
    assert.deepEqual(t, [{ last: 95010 }]);
  },
});
