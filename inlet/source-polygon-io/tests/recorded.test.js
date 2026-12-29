'use strict';
// End to end against a recorded Polygon.io API (tests/recorded/polygonIoApi.js,
// sample data written by hand in the shape of the documented API, not captured
// from the real service): check (and a refused key), discover, a first sync
// into a DuckDB warehouse, then a changed bar and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPolygonIoApi, ORIGIN, KEY } = require('./recorded/polygonIoApi');
const connector = require('../main');

const api = createPolygonIoApi();

runRecordedApiSuite({
  name: 'Polygon.io',
  type: 'source-polygon-io',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: KEY, market: 'stocks', tickers: 'aapl, MSFT', start_date: '2026-11-01' },
  badConfig: { api_key: 'wrong', tickers: 'AAPL' },
  badMessage: /Polygon.io refused the API key \(Unknown API Key\)/,
  streams: ['tickers', 'exchanges', 'daily_bars', 'dividends'],
  first: { tickers: 2, exchanges: 2, daily_bars: 3, dividends: 1 },
  second: { tickers: 2, exchanges: 2, daily_bars: 3, dividends: 1 },
  after: async ({ warehouse }) => {
    const t = await warehouse("SELECT ticker, primary_exchange, cik FROM raw.tickers ORDER BY 1");
    assert.deepEqual(t, [{ ticker: 'AAPL', primary_exchange: 'XNAS', cik: '0000320193' }, { ticker: 'MSFT', primary_exchange: 'XNAS', cik: '0000789019' }]);
    const b = await warehouse("SELECT ticker, count(*)::INTEGER AS n, max(day)::VARCHAR AS d FROM raw.daily_bars GROUP BY 1 ORDER BY 1");
    assert.deepEqual(b, [{ ticker: 'AAPL', n: 2, d: '2026-12-24 05:00:00+00' }, { ticker: 'MSFT', n: 1, d: '2026-12-24 05:00:00+00' }]);
    const c = await warehouse("SELECT close FROM raw.daily_bars WHERE ticker = 'AAPL' ORDER BY day DESC LIMIT 1");
    assert.deepEqual(c, [{ close: 253.5 }]);
  },
});
