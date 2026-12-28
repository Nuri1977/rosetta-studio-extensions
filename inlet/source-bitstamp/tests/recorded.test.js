'use strict';
// End to end against recorded Bitstamp answers (tests/recorded/bitstampApi.js,
// sample data written by hand in the shape of the Bitstamp API v2
// documentation, not captured from the real API): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then two new days and a second sync that starts a day before the
// saved candle. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBitstampApi, ORIGIN } = require('./recorded/bitstampApi');
const connector = require('../main');

const api = createBitstampApi();

runRecordedApiSuite({
  name: 'Bitstamp',
  type: 'source-bitstamp',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { pairs: 'BTC/USD, ethusd', start_date: '2026-12-01' },
  badConfig: { pairs: 'nope' },
  badMessage: /Bitstamp does not know the pair nope/,
  streams: ['trading_pairs', 'currencies', 'tickers', 'ohlc_daily'],
  first: { trading_pairs: 2, currencies: 3, tickers: 2, ohlc_daily: 6 },
  second: { trading_pairs: 2, currencies: 3, tickers: 2, ohlc_daily: 8 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/ohlc/btcusd/' && r.query.get('start') === String(Date.UTC(2026, 11, 21) / 1000)), 'goes on a day before the saved candle');
    const [h] = await warehouse("SELECT count(*)::INT AS n, max(time)::VARCHAR AS t, max(close) AS c FROM raw.ohlc_daily WHERE pair = 'btcusd'");
    assert.deepEqual({ ...h }, { n: 5, t: '2026-12-24 00:00:00+00', c: 95045 });
    const [c] = await warehouse("SELECT available_supply, withdrawal, json_array_length(networks)::INT AS nets FROM raw.currencies WHERE currency = 'BTC'");
    assert.deepEqual({ ...c }, { available_supply: 19800000, withdrawal: 'Enabled', nets: 1 });
  },
});
