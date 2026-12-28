'use strict';
// End to end against recorded Gate answers (tests/recorded/gate-ioApi.js,
// sample data written by hand in the shape of the Gate API v4
// documentation, not captured from the real service): check, discover, a
// first sync of two pairs, their tickers and more than 1000 days of daily
// candles (two requests a pair) into a DuckDB warehouse, then two new days
// and a second sync that reads from a day before the last candle.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGateApi, ORIGIN } = require('./recorded/gate-ioApi');
const connector = require('../main');

const today = Math.floor(Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`) / 1000) - 2 * 86400; // two days before today
const api = createGateApi(today);
const startMs = (today - 1199 * 86400) * 1000;

runRecordedApiSuite({
  name: 'Gate',
  type: 'source-gate-io',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { pairs: 'btc/usdt, ETH_USDT', start_date: new Date(startMs).toISOString().slice(0, 10) },
  badConfig: { pairs: 'NOPE_USDT' },
  badMessage: /Invalid currency pair/,
  streams: ['currency_pairs', 'tickers', 'candles_daily'],
  first: { currency_pairs: 2, tickers: 2, candles_daily: 2 * 1200 },
  second: { currency_pairs: 2, tickers: 2, candles_daily: 2 * 4 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.filter((r) => r.path.endsWith('/candlesticks') && r.query.get('currency_pair') === 'BTC_USDT').length >= 3, 'reads candles in more than one request');
    const [h] = await warehouse("SELECT count(*)::INT AS n, count(*) FILTER (WHERE NOT closed)::INT AS open FROM raw.candles_daily WHERE currency_pair = 'BTC_USDT'");
    assert.deepEqual({ ...h }, { n: 1202, open: 1 });
    const [p] = await warehouse("SELECT base_name, fee_percent, min_quote_amount, max_base_amount, trade_status FROM raw.currency_pairs WHERE id = 'ETH_USDT'");
    assert.deepEqual({ ...p }, { base_name: 'Ethereum', fee_percent: 0.2, min_quote_amount: 3, max_base_amount: null, trade_status: 'tradable' });
  },
});
