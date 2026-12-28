'use strict';
// End to end against recorded Poloniex answers (tests/recorded/poloniexApi.js,
// sample data written by hand in the shape of the Poloniex spot API
// documentation, not captured from the real service): check, discover, a
// first sync of two markets, their tickers and 700 days of daily candles
// (two requests a market) into a DuckDB warehouse, then two new days and a
// second sync that reads from a day before the last candle.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPoloniexApi, ORIGIN } = require('./recorded/poloniexApi');
const connector = require('../main');

const D = 86400000;
const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`) - 2 * D;
const api = createPoloniexApi(today);

runRecordedApiSuite({
  name: 'Poloniex',
  type: 'source-poloniex',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'btc/usdt, ETH-USDT', start_date: new Date(today - 699 * D).toISOString().slice(0, 10) },
  badConfig: { symbols: 'NOPE_USDT' },
  badMessage: /Invalid symbol/,
  streams: ['markets', 'tickers', 'candles_daily'],
  first: { markets: 2, tickers: 2, candles_daily: 2 * 700 },
  second: { markets: 2, tickers: 2, candles_daily: 2 * 4 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.filter((r) => r.path === '/markets/BTC_USDT/candles').length >= 3, 'reads candles in more than one request');
    const [h] = await warehouse("SELECT count(*)::INT AS n, min(trade_count)::INT AS t FROM raw.candles_daily WHERE symbol = 'BTC_USDT'");
    assert.deepEqual({ ...h }, { n: 702, t: 50 });
    const [m] = await warehouse("SELECT display_name, min_amount, max_leverage, cross_margin_supported FROM raw.markets WHERE symbol = 'ETH_USDT'");
    assert.deepEqual({ ...m }, { display_name: 'ETH/USDT', min_amount: 1, max_leverage: 3, cross_margin_supported: true });
  },
});
