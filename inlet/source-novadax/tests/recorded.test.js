'use strict';
// End to end against a recorded NovaDAX API (tests/recorded/novadaxApi.js, sample
// data written by hand in the shape of the documented API, not captured from
// the real service): check, discover, a first sync into a DuckDB warehouse,
// then a new trade and candle and a second sync from the saved times.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNovadaxApi, ORIGIN } = require('./recorded/novadaxApi');
const connector = require('../main');

const api = createNovadaxApi();

runRecordedApiSuite({
  name: 'NovaDAX',
  type: 'source-novadax',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'btc_brl, ETH_BRL', start_date: '2026-12-20' },
  streams: ['symbols', 'tickers', 'trades', 'candles'],
  first: { symbols: 2, tickers: 1, trades: 4, candles: 9 },
  second: { symbols: 2, tickers: 1, trades: 2, candles: 3 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT symbol, count(*)::INTEGER AS n, min(score)::VARCHAR AS a, max(score)::VARCHAR AS b FROM raw.candles GROUP BY 1 ORDER BY 1");
    assert.deepEqual(rows, [{ symbol: 'BTC_BRL', n: 9, a: '2026-12-20 00:00:00+00', b: '2026-12-28 00:00:00+00' }, { symbol: 'ETH_BRL', n: 1, a: '2026-12-27 00:00:00+00', b: '2026-12-27 00:00:00+00' }]);
  },
});
