'use strict';
// End to end against recorded OKX answers (tests/recorded/okxApi.js, sample
// data written by hand in the shape of the OKX v5 API documentation, not
// captured from the real API): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then two
// new days and a second sync that starts a day before the saved candle.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOkxApi, ORIGIN } = require('./recorded/okxApi');
const connector = require('../main');

const api = createOkxApi();

runRecordedApiSuite({
  name: 'OKX',
  type: 'source-okx',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { instruments: 'btc-usdt, ETH-USDT', start_date: '2026-12-01' },
  badConfig: { instruments: 'NOPE-USDT' },
  badMessage: /doesn't exist/,
  streams: ['instruments', 'tickers', 'candles_daily'],
  first: { instruments: 3, tickers: 2, candles_daily: 6 },
  second: { instruments: 3, tickers: 2, candles_daily: 8 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v5/market/history-candles' && r.query.get('instId') === 'BTC-USDT' && r.query.get('before') === String(Date.UTC(2026, 11, 21) - 1)), 'goes on a day before the saved candle');
    const [h] = await warehouse("SELECT count(*)::INT AS n, max(ts)::VARCHAR AS t, max(close) AS c, count(*) FILTER (WHERE NOT confirmed)::INT AS open FROM raw.candles_daily WHERE inst_id = 'BTC-USDT'");
    assert.deepEqual({ ...h }, { n: 5, t: '2026-12-24 00:00:00+00', c: 95045, open: 1 });
    const [i] = await warehouse("SELECT base_ccy, tick_size, list_time::VARCHAR AS l FROM raw.instruments WHERE inst_id = 'ETH-USDT'");
    assert.deepEqual({ ...i }, { base_ccy: 'ETH', tick_size: 0.01, l: '2019-01-22 05:03:33+00' });
  },
});
