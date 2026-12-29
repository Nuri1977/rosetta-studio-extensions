'use strict';
// End to end against a recorded Pionex API (tests/recorded/pionexApi.js, sample
// data written by hand in the shape of the documented API, not captured from
// the real service): check, discover, a first sync into a DuckDB warehouse,
// then a new trade and candle and a second sync from the saved times.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPionexApi, ORIGIN } = require('./recorded/pionexApi');
const connector = require('../main');

const api = createPionexApi();

runRecordedApiSuite({
  name: 'Pionex',
  type: 'source-pionex',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'btc_usdt, ETH_USDT', start_date: '2026-12-22' },
  streams: ['symbols', 'tickers', 'trades', 'candles'],
  first: { symbols: 2, tickers: 1, trades: 4, candles: 8 },
  second: { symbols: 2, tickers: 1, trades: 2, candles: 3 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT symbol, count(*)::INTEGER AS n, max(time)::VARCHAR AS t FROM raw.candles GROUP BY 1 ORDER BY 1");
    assert.deepEqual(rows, [{ symbol: 'BTC_USDT', n: 8, t: '2026-12-28 00:00:00+00' }, { symbol: 'ETH_USDT', n: 1, t: '2026-12-27 00:00:00+00' }]);
  },
});
