'use strict';
// End to end against recorded Twelve Data answers (tests/recorded/twelveDataApi.js,
// sample data written by hand in the shape of the Twelve Data API documentation,
// not captured from the real API): check, discover, a first sync of every stream
// for two symbols into a DuckDB warehouse (with one rate limit answer on the
// way), then two new days and a second sync that starts from the saved bar.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTwelveDataApi, ORIGIN, KEY } = require('./recorded/twelveDataApi');
const connector = require('../main');

const api = createTwelveDataApi();

runRecordedApiSuite({
  name: 'Twelve Data',
  type: 'source-twelve-data',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${KEY} `, symbols: 'AAPL, MSFT', interval: '1day', start_date: '2026-12-01', country: 'United States' },
  badConfig: { api_key: 'wrong', symbols: 'AAPL' },
  badMessage: /Twelve Data refused the API key/,
  streams: ['time_series', 'stocks', 'forex_pairs', 'cryptocurrencies', 'exchanges'],
  first: { time_series: 8, stocks: 3, forex_pairs: 2, cryptocurrencies: 1, exchanges: 2 },
  second: { time_series: 6, stocks: 3, forex_pairs: 2, cryptocurrencies: 1, exchanges: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/time_series' && r.query.get('start_date') === '2026-12-01'), 'starts at the start date');
    assert.ok(requests.some((r) => r.path === '/time_series' && r.query.get('start_date') === '2026-12-21'), 'goes on from the saved bar');
    const [t] = await warehouse("SELECT count(*)::INT AS n, max(datetime) AS d, sum(volume)::BIGINT AS v FROM raw.time_series WHERE symbol = 'AAPL'");
    assert.deepEqual({ ...t }, { n: 6, d: '2026-12-23', v: 6000015n });
    const [c] = await warehouse("SELECT close FROM raw.time_series WHERE symbol = 'MSFT' AND datetime = '2026-12-18'");
    assert.equal(c.close, 410.75);
  },
});
