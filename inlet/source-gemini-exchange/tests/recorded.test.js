'use strict';
// End to end against recorded Gemini answers (tests/recorded/geminiApi.js,
// sample data written by hand in the shape of the Gemini market data API
// documentation, not captured from the real API): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then two new days and a second sync that keeps candles from a day
// before the saved one. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGeminiApi, ORIGIN } = require('./recorded/geminiApi');
const connector = require('../main');

const api = createGeminiApi();

runRecordedApiSuite({
  name: 'Gemini Exchange',
  type: 'source-gemini-exchange',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'BTCUSD, ethusd', start_date: '2026-12-01' },
  badConfig: { symbols: 'nopeusd' },
  badMessage: /not a valid symbol/,
  streams: ['symbols', 'symbol_details', 'tickers', 'candles_daily'],
  first: { symbols: 3, symbol_details: 2, tickers: 2, candles_daily: 6 },
  second: { symbols: 3, symbol_details: 2, tickers: 2, candles_daily: 8 },
  after: async ({ warehouse }) => {
    const [h] = await warehouse("SELECT count(*)::INT AS n, max(time)::VARCHAR AS t, max(close) AS c FROM raw.candles_daily WHERE symbol = 'BTCUSD'");
    assert.deepEqual({ ...h }, { n: 5, t: '2026-12-24 00:00:00+00', c: 95045 });
    const [s] = await warehouse("SELECT base_currency, tick_size, min_order_size FROM raw.symbol_details WHERE symbol = 'ETHUSD'");
    assert.deepEqual({ ...s }, { base_currency: 'ETH', tick_size: 1e-8, min_order_size: 0.00001 });
  },
});
