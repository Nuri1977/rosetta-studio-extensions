'use strict';
// End to end against recorded Upbit answers (tests/recorded/upbitApi.js,
// sample data written by hand in the shape of the Upbit Open API
// documentation, not captured from the real service): check, discover, a
// first sync of the market list, two tickers and 450 days of daily candles
// read newest first (three requests a market) into a DuckDB warehouse, then
// two new days and a second sync that stops a day before the last candle.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createUpbitApi, ORIGIN } = require('./recorded/upbitApi');
const connector = require('../main');

const D = 86400000;
const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`) - 2 * D;
const api = createUpbitApi(today);

runRecordedApiSuite({
  name: 'Upbit',
  type: 'source-upbit',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { markets: 'krw-btc, KRW_ETH', start_date: new Date(today - 449 * D).toISOString().slice(0, 10) },
  badConfig: { markets: 'KRW-NOPE' },
  badMessage: /Code not found/,
  streams: ['markets', 'tickers', 'candles_daily'],
  first: { markets: 3, tickers: 2, candles_daily: 2 * 450 },
  second: { markets: 3, tickers: 2, candles_daily: 2 * 4 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.filter((r) => r.path === '/v1/candles/days' && r.query.get('market') === 'KRW-BTC').length >= 3, 'reads candles in pages');
    const [c] = await warehouse("SELECT count(*)::INT AS n, strftime(min(candle_time) AT TIME ZONE 'UTC', '%H:%M') AS h FROM raw.candles_daily WHERE market = 'KRW-BTC'");
    assert.deepEqual({ ...c }, { n: 452, h: '00:00' });
    const [m] = await warehouse("SELECT english_name, market_warning FROM raw.markets WHERE market = 'BTC-XRP'");
    assert.deepEqual({ ...m }, { english_name: 'XRP', market_warning: 'CAUTION' });
    const [t] = await warehouse("SELECT change, highest_52_week_date::TEXT AS d FROM raw.tickers WHERE market = 'KRW-ETH'");
    assert.deepEqual({ ...t }, { change: 'RISE', d: '2026-10-06' });
  },
});
