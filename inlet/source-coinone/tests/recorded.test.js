'use strict';
// End to end against recorded Coinone answers (tests/recorded/coinoneApi.js,
// sample data written by hand in the shape of the Coinone public API v2
// documentation, not captured from the real service): check, discover, a
// first sync of the currencies, the KRW markets and tickers and the latest
// 200 trades of two coins into a DuckDB warehouse, then 15 new trades a coin
// and a second sync that keeps only trades from the last saved time on.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCoinoneApi, ORIGIN } = require('./recorded/coinoneApi');
const connector = require('../main');

const api = createCoinoneApi(Date.parse(`${new Date().toISOString().slice(0, 16)}:00Z`));

runRecordedApiSuite({
  name: 'Coinone',
  type: 'source-coinone',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { quote: 'krw', targets: 'btc, ETH' },
  badConfig: { quote: 'KRW', targets: 'NOPE' },
  badMessage: /unknown target_currency NOPE/,
  streams: ['currencies', 'markets', 'tickers', 'trades'],
  first: { currencies: 4, markets: 3, tickers: 3, trades: 400 },
  second: { currencies: 4, markets: 3, tickers: 3, trades: 32 },
  after: async ({ warehouse }) => {
    const [c] = await warehouse("SELECT count(*)::INT AS n FROM raw.trades WHERE target_currency = 'ETH'");
    assert.equal(c.n, 215);
    const [t] = await warehouse("SELECT best_asks->>'$[0].qty' AS q FROM raw.tickers WHERE target_currency = 'XRP'");
    assert.equal(t.q, '0.5');
  },
});
