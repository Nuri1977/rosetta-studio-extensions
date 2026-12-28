'use strict';
// End to end against recorded MEXC answers (tests/recorded/mexcApi.js,
// sample data written by hand in the shape of the MEXC spot API (v3)
// documentation, not captured from the real API): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then two new days and a second sync that starts a day before the
// saved candle. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMexcApi, ORIGIN } = require('./recorded/mexcApi');
const connector = require('../main');

const api = createMexcApi();

runRecordedApiSuite({
  name: 'MEXC',
  type: 'source-mexc',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'btcusdt, ETHUSDT', start_date: '2026-12-01' },
  badConfig: { symbols: 'NOPE' },
  badMessage: /Invalid symbol/,
  streams: ['symbols', 'ticker_24h', 'klines_daily'],
  first: { symbols: 2, ticker_24h: 2, klines_daily: 6 },
  second: { symbols: 2, ticker_24h: 2, klines_daily: 8 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v3/klines' && r.query.get('symbol') === 'BTCUSDT' && r.query.get('startTime') === String(Date.UTC(2026, 11, 21))), 'goes on a day before the saved candle');
    const [h] = await warehouse("SELECT count(*)::INT AS n, max(open_time)::VARCHAR AS t, max(close) AS c FROM raw.klines_daily WHERE symbol = 'BTCUSDT'");
    assert.deepEqual({ ...h }, { n: 5, t: '2026-12-24 00:00:00+00', c: 95045 });
    const [s] = await warehouse("SELECT base_asset, base_asset_precision, taker_commission, full_name FROM raw.symbols WHERE symbol = 'ETHUSDT'");
    assert.deepEqual({ ...s }, { base_asset: 'ETH', base_asset_precision: 6n, taker_commission: 0.0005, full_name: 'Ethereum' });
  },
});
