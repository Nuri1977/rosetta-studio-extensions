'use strict';
// End to end against recorded Marketstack answers (tests/recorded/marketstackApi.js,
// sample data written by hand in the shape of the Marketstack API v2
// documentation, not captured from the real API): check, discover, a first sync
// of every stream for two symbols into a DuckDB warehouse (with one rate limit
// answer on the way), then two new trading days and a second sync that starts
// from the saved day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMarketstackApi, ORIGIN, KEY } = require('./recorded/marketstackApi');
const connector = require('../main');

const api = createMarketstackApi();

runRecordedApiSuite({
  name: 'Marketstack',
  type: 'source-marketstack',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_key: ` ${KEY} `, symbols: 'aapl, MSFT', start_date: '2026-11-01', lookback_days: 0 },
  badConfig: { access_key: 'wrong', symbols: 'AAPL' },
  badMessage: /Marketstack refused the access key/,
  streams: ['eod', 'dividends', 'splits', 'tickers', 'exchanges', 'currencies', 'timezones'],
  first: { eod: 6, dividends: 2, splits: 1, tickers: 2, exchanges: 2, currencies: 3, timezones: 2 },
  second: { eod: 6, dividends: 1, splits: 1, tickers: 2, exchanges: 2, currencies: 3, timezones: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/eod' && r.query.get('date_from') === '2026-11-01'), 'starts at the start date');
    assert.ok(requests.some((r) => r.path === '/v2/eod' && r.query.get('date_from') === '2026-12-20'), 'goes on from the saved day');
    const [e] = await warehouse("SELECT count(*)::INT AS n, max(date)::VARCHAR AS d, max(close) AS c FROM raw.eod WHERE symbol = 'AAPL'");
    assert.deepEqual({ ...e }, { n: 5, d: '2026-12-22', c: 195 });
    const [t] = await warehouse("SELECT name, exchange_mic FROM raw.tickers WHERE symbol = 'MSFT'");
    assert.deepEqual({ ...t }, { name: 'Microsoft Corporation', exchange_mic: 'XNAS' });
  },
});
