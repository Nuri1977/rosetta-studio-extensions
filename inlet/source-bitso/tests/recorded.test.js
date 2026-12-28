'use strict';
// End to end against recorded Bitso answers (tests/recorded/bitsoApi.js,
// sample data written by hand in the shape of the Bitso public API
// documentation, not captured from the real service): check, discover, a
// first sync of the book list, two tickers and three days of trades read
// newest first in pages of 100 into a DuckDB warehouse, then 30 new trades a
// book and a second sync that stops at the last saved trade.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBitsoApi, ORIGIN } = require('./recorded/bitsoApi');
const connector = require('../main');

const D = 86400000;
const start = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`) - 4 * D;
const api = createBitsoApi(start);

runRecordedApiSuite({
  name: 'Bitso',
  type: 'source-bitso',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { books: 'BTC-MXN, eth_mxn', start_date: new Date(start).toISOString().slice(0, 10) },
  badConfig: { books: 'nope_mxn' },
  badMessage: /Unknown OrderBook/,
  streams: ['books', 'tickers', 'trades'],
  first: { books: 3, tickers: 2, trades: 2 * 432 },
  second: { books: 3, tickers: 2, trades: 2 * 31 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.filter((r) => r.path === '/v3/trades' && r.query.get('book') === 'btc_mxn').length >= 5, 'reads trades in pages');
    const [c] = await warehouse("SELECT count(*)::INT AS n, count(DISTINCT tid)::INT AS d FROM raw.trades WHERE book = 'btc_mxn'");
    assert.equal(c.d, 462);
    const [b] = await warehouse("SELECT tick_size, fees->>'$.flat_rate.maker' AS maker FROM raw.books WHERE book = 'usd_mxn'");
    assert.deepEqual({ ...b }, { tick_size: 0.01, maker: '0.500' });
  },
});
