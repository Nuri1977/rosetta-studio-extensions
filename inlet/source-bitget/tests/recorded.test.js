'use strict';
// End to end against a recorded Bitget public spot API
// (tests/recorded/bitgetApi.js, sample data written by hand in the shape of
// the documented API, not captured from the real service): check, discover, a
// first sync into a DuckDB warehouse that reads candles window by window from
// the start date, then a new candle and a second sync from the saved open
// time. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBitgetApi, ORIGIN } = require('./recorded/bitgetApi');
const connector = require('../main');

const api = createBitgetApi();

runRecordedApiSuite({
  name: 'Bitget',
  type: 'source-bitget',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'btcusdt, ETHUSDT', granularity: '1h', start_date: '2026-10-01' },
  streams: ['symbols', 'coins', 'tickers', 'candles'],
  first: { symbols: 2, coins: 1, tickers: 1, candles: 4 },
  second: { symbols: 2, coins: 1, tickers: 1, candles: 3 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT open_time::VARCHAR AS t, close FROM raw.candles WHERE symbol = 'BTCUSDT' ORDER BY t");
    assert.deepEqual(rows.map((r) => r.close), [91000, 97000, 97150, 97200]);
    assert.equal(rows[1].t, '2026-12-27 10:00:00+00');
    const [s] = await warehouse("SELECT taker_fee_rate, price_precision::INTEGER AS price_precision FROM raw.symbols WHERE symbol = 'BTCUSDT'");
    assert.deepEqual({ ...s }, { taker_fee_rate: 0.001, price_precision: 2 });
  },
});
