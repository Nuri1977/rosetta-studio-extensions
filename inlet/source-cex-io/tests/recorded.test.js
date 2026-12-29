'use strict';
// End to end against a recorded CEX.IO API (tests/recorded/cexIoApi.js, sample data
// written by hand in the shape of the documented API, not captured from the
// real service): check, discover, a first sync into a DuckDB warehouse, then
// new data and a second sync that keeps only what is new from the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCexIoApi, ORIGIN } = require('./recorded/cexIoApi');
const connector = require('../main');

const api = createCexIoApi();

runRecordedApiSuite({
  name: 'CEX.IO',
  type: 'source-cex-io',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { quotes: 'usd,eur', pairs: 'btc:usd' },
  streams: ['pair_limits', 'tickers', 'trades'],
  first: { pair_limits: 2, tickers: 2, trades: 2 },
  second: { pair_limits: 2, tickers: 2, trades: 2 },
  after: async ({ warehouse }) => {
    const t = await warehouse("SELECT pair, last, bid FROM raw.tickers ORDER BY pair");
    assert.deepEqual(t[1], { pair: 'BTC:USD', last: 95010.1, bid: 95010 });
    const rows = await warehouse('SELECT count(*)::INTEGER AS n, max(tid)::INTEGER AS top FROM raw.trades');
    assert.deepEqual(rows[0], { n: 3, top: 50120003 });
  },
});
