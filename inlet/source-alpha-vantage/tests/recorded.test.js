'use strict';
// End to end against recorded Alpha Vantage answers
// (tests/recorded/alpha-vantageApi.js, sample data written by hand in the
// shape of the Alpha Vantage API documentation, not captured from a real
// account): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one rate limit answer on the way), then a new trading day
// and a second, incremental sync; and a refused call stops the read.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAlphaVantageApi, ORIGIN } = require('./recorded/alpha-vantageApi');
const connector = require('../main');
const hooks = require('../hooks');

const api = createAlphaVantageApi();

runRecordedApiSuite({
  name: 'Alpha Vantage',
  type: 'source-alpha-vantage',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, symbols: 'reco, SMPL', start_date: '2025-09-01' },
  badConfig: { api_key: 'wrong', symbols: 'RECO' },
  badMessage: /Alpha Vantage refused the request \(the parameter apikey is invalid/,
  streams: ['daily_prices', 'company_overview', 'quarterly_earnings', 'annual_earnings', 'dividends'],
  first: { daily_prices: 200, company_overview: 2, quarterly_earnings: 16, annual_earnings: 6, dividends: 12 },
  second: { daily_prices: 4, company_overview: 2, quarterly_earnings: 16, annual_earnings: 6, dividends: 12 },
  after: async ({ n, warehouse }) => {
    assert.equal(await n("SELECT count(*) AS n FROM raw.daily_prices WHERE symbol = 'RECO'"), 101);
    const [p] = await warehouse("SELECT close, volume FROM raw.daily_prices WHERE symbol = 'SMPL' AND date = DATE '2025-12-18'");
    assert.deepEqual({ ...p }, { close: 159.5, volume: 100139n });
    const [o] = await warehouse("SELECT pe_ratio, market_capitalization FROM raw.company_overview WHERE symbol = 'SMPL'");
    assert.deepEqual({ ...o }, { pe_ratio: null, market_capitalization: 123456789000n });
  },
});

test('a refused Alpha Vantage call stops the read with its message', () => {
  assert.throws(() => hooks.series({ Information: 'The daily limit is 25 requests.' }), /Alpha Vantage: The daily limit/);
  assert.deepEqual(hooks.series({ 'Time Series (Daily)': { '2026-01-02': { '1. open': '1.0', '5. volume': '7' } } }), [{ date: '2026-01-02', open: '1.0', volume: '7' }]);
});
