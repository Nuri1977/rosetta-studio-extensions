'use strict';
// End to end against a recorded XT.com API (tests/recorded/xtApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse, then a new trade and candle and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createXtApi, ORIGIN } = require('./recorded/xtApi');
const connector = require('../main');

const api = createXtApi();

runRecordedApiSuite({
  name: 'XT.com',
  type: 'source-xt',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'BTC_USDT, eth_usdt', start_date: '2026-12-01' },
  streams: ['symbols', 'currencies', 'tickers', 'trades', 'candles'],
  first: { symbols: 1, currencies: 2, tickers: 1, trades: 2, candles: 3 },
  second: { symbols: 1, currencies: 2, tickers: 1, trades: 2, candles: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT count(*)::INTEGER AS n, max(id)::INTEGER AS top FROM raw.trades");
    assert.deepEqual(rows[0], { n: 3, top: 7002 });
    const c = await warehouse("SELECT max(time)::VARCHAR AS t, count(*)::INTEGER AS n FROM raw.candles");
    assert.deepEqual(c[0], { t: '2026-12-28 00:00:00+00', n: 4 });
  },
});
