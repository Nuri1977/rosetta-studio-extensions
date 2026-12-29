'use strict';
// End to end against a recorded GMO Coin API (tests/recorded/gmoCoinApi.js, sample data
// written by hand in the shape of the documented API, not captured from the
// real service): check, discover, a first sync into a DuckDB warehouse, then
// new data and a second sync that keeps only what is new from the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGmoCoinApi, ORIGIN } = require('./recorded/gmoCoinApi');
const connector = require('../main');

const api = createGmoCoinApi();

runRecordedApiSuite({
  name: 'GMO Coin',
  type: 'source-gmo-coin',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'btc', start_date: '2026-12-01' },
  streams: ['symbols', 'tickers', 'trades'],
  first: { symbols: 2, tickers: 2, trades: 3 },
  second: { symbols: 2, tickers: 2, trades: 2 },
  after: async ({ warehouse }) => {
    const t = await warehouse("SELECT symbol, last FROM raw.tickers ORDER BY symbol");
    assert.deepEqual(t[0], { symbol: 'BTC', last: 14960000 });
    const rows = await warehouse("SELECT count(*)::INTEGER AS n, min(timestamp)::VARCHAR AS first FROM raw.trades");
    assert.equal(rows[0].n, 4);
    assert.match(rows[0].first, /^2026-12-27/);
  },
});
