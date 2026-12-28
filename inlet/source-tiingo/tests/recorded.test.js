'use strict';
// End to end against recorded Tiingo answers (tests/recorded/tiingoApi.js,
// sample data written by hand in the shape of the Tiingo API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new day of prices and a second, incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTiingoApi, ORIGIN } = require('./recorded/tiingoApi');
const connector = require('../main');

const api = createTiingoApi();

runRecordedApiSuite({
  name: 'Tiingo',
  type: 'source-tiingo',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.token} `, tickers: 'RECO, smpl', crypto_tickers: 'BTCUSD, ethusd', fx_tickers: 'eurusd', start_date: '2025-10-01' },
  badConfig: { api_key: 'wrong', tickers: 'RECO' },
  badMessage: /Tiingo refused the API token \(Invalid token\.\)/,
  streams: ['daily_prices', 'tickers', 'crypto_prices', 'fx_prices'],
  first: { daily_prices: 120, tickers: 2, crypto_prices: 120, fx_prices: 60 },
  second: { daily_prices: 4, tickers: 2, crypto_prices: 4, fx_prices: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/tiingo/crypto/prices' && r.query.get('tickers') === 'btcusd,ethusd'), 'asks for both crypto pairs at once');
    assert.equal(await n("SELECT count(*) AS n FROM raw.daily_prices WHERE ticker = 'SMPL'"), 61);
    const [p] = await warehouse("SELECT adj_close, volume FROM raw.daily_prices WHERE ticker = 'RECO' AND date = DATE '2025-10-03'");
    assert.deepEqual({ ...p }, { adj_close: 52.25, volume: 1002n });
    const [c] = await warehouse("SELECT base_currency, trades_done FROM raw.crypto_prices WHERE ticker = 'ethusd' LIMIT 1");
    assert.deepEqual({ ...c }, { base_currency: 'eth', trades_done: 431n });
  },
});
