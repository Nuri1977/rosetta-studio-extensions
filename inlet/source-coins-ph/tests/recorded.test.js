'use strict';
// End to end against a recorded Coins.ph API (tests/recorded/coinsPhApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse, then a new trade and candle and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCoinsPhApi, ORIGIN } = require('./recorded/coinsPhApi');
const connector = require('../main');

const api = createCoinsPhApi();

runRecordedApiSuite({
  name: 'Coins.ph',
  type: 'source-coins-ph',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'btcphp, ethphp', start_date: '2026-12-01' },
  streams: ['symbols', 'tickers', 'trades', 'candles'],
  first: { symbols: 2, tickers: 1, trades: 2, candles: 3 },
  second: { symbols: 2, tickers: 1, trades: 2, candles: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT count(*)::INTEGER AS n, max(id)::INTEGER AS top FROM raw.trades");
    assert.deepEqual(rows[0], { n: 3, top: 503 });
    const c = await warehouse("SELECT max(open_time)::VARCHAR AS t, count(*)::INTEGER AS n FROM raw.candles");
    assert.deepEqual(c[0], { t: '2026-12-28 00:00:00+00', n: 4 });
  },
});
