'use strict';
// End to end against a recorded BitoPro API (tests/recorded/bitoproApi.js, sample
// data written by hand in the shape of the documented API, not captured from
// the real service): check, discover, a first sync into a DuckDB warehouse,
// then a new trade and candle and a second sync from the saved times.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBitoproApi, ORIGIN } = require('./recorded/bitoproApi');
const connector = require('../main');

const api = createBitoproApi();

runRecordedApiSuite({
  name: 'BitoPro',
  type: 'source-bitopro',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { pairs: 'BTC_TWD, eth_twd', start_date: '2026-12-20' },
  streams: ['currencies', 'trading_pairs', 'tickers', 'trades', 'candles'],
  first: { currencies: 2, trading_pairs: 1, tickers: 2, trades: 4, candles: 9 },
  second: { currencies: 2, trading_pairs: 1, tickers: 2, trades: 2, candles: 3 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT pair, count(*)::INTEGER AS n, min(timestamp)::VARCHAR AS a, max(timestamp)::VARCHAR AS b FROM raw.candles GROUP BY 1 ORDER BY 1");
    assert.deepEqual(rows, [{ pair: 'btc_twd', n: 9, a: '2026-12-20 00:00:00+00', b: '2026-12-28 00:00:00+00' }, { pair: 'eth_twd', n: 1, a: '2026-12-27 00:00:00+00', b: '2026-12-27 00:00:00+00' }]);
  },
});
