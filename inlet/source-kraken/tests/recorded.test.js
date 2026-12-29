'use strict';
// End to end against recorded Kraken answers (tests/recorded/krakenApi.js,
// sample data written by hand in the shape of the Kraken REST API
// documentation, not captured from the real API): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then two new days and a second sync that starts a day before the
// saved candle. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKrakenApi, ORIGIN } = require('./recorded/krakenApi');
const connector = require('../main');

const api = createKrakenApi();

runRecordedApiSuite({
  name: 'Kraken',
  type: 'source-kraken',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { pairs: 'xbtusd, ETHUSD', start_date: '2026-12-01' },
  badConfig: { pairs: 'NOPE' },
  badMessage: /Unknown asset pair/,
  streams: ['assets', 'asset_pairs', 'ticker', 'ohlc_daily'],
  first: { assets: 3, asset_pairs: 2, ticker: 2, ohlc_daily: 6 },
  second: { assets: 3, asset_pairs: 2, ticker: 2, ohlc_daily: 6 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/0/public/OHLC' && r.query.get('pair') === 'XBTUSD' && r.query.get('since') === String(Date.UTC(2026, 11, 21) / 1000)), 'goes on a day before the saved candle');
    const [h] = await warehouse("SELECT count(*)::INT AS n, max(time)::VARCHAR AS t, max(close) AS c FROM raw.ohlc_daily WHERE pair = 'XBTUSD'");
    assert.deepEqual({ ...h }, { n: 5, t: '2026-12-24 00:00:00+00', c: 95045 });
    const [p] = await warehouse("SELECT altname, ordermin, pair_decimals FROM raw.asset_pairs WHERE pair = 'XETHZUSD'");
    assert.deepEqual({ ...p }, { altname: 'ETHUSD', ordermin: 0.0001, pair_decimals: 1n });
  },
});
