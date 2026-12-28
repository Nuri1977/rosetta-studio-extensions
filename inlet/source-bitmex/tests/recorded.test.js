'use strict';
// End to end against recorded BitMEX answers (tests/recorded/bitmexApi.js,
// sample data written by hand in the shape of the BitMEX REST API
// documentation, not captured from the real service): check, discover, a
// first sync of two contracts, 600 days of daily buckets and 8-hourly funding
// (several pages a contract) into a DuckDB warehouse, then two new days and a
// second sync that reads from a day before the last saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBitmexApi, ORIGIN } = require('./recorded/bitmexApi');
const connector = require('../main');

const D = 86400000;
const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`) - 2 * D;
const api = createBitmexApi(today);

runRecordedApiSuite({
  name: 'BitMEX',
  type: 'source-bitmex',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'xbtusd, ETHUSD', start_date: new Date(today - 599 * D).toISOString().slice(0, 10) },
  badConfig: { symbols: 'NOPEUSD' },
  badMessage: /no contract NOPEUSD/,
  streams: ['instruments', 'funding', 'trade_buckets_daily'],
  first: { instruments: 2, funding: 2 * (599 * 3 + 1), trade_buckets_daily: 2 * 600 },
  second: { instruments: 2, funding: 2 * (3 * 3 + 1), trade_buckets_daily: 2 * 4 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.filter((r) => r.path === '/api/v1/funding' && r.query.get('symbol') === 'XBTUSD').length >= 4, 'reads funding in pages');
    const [b] = await warehouse("SELECT count(*)::INT AS n, max(trades)::INT AS t FROM raw.trade_buckets_daily WHERE symbol = 'XBTUSD'");
    assert.deepEqual({ ...b }, { n: 602, t: 1000 });
    const [i] = await warehouse("SELECT settl_currency, maker_fee, last_price, expiry FROM raw.instruments WHERE symbol = 'ETHUSD'");
    assert.deepEqual({ ...i }, { settl_currency: 'XBt', maker_fee: 0.0005, last_price: 3410, expiry: null });
  },
});
