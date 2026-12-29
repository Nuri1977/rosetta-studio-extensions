'use strict';
// End to end against recorded BtcTurk answers (tests/recorded/btcturkApi.js,
// sample data written by hand in the shape of the BtcTurk public API
// documentation, not captured from the real service): check, discover, a
// first sync of the pairs, currencies, every ticker and the latest 50 trades
// of two pairs into a DuckDB warehouse, then 20 new trades a pair and a second
// sync that keeps only trades from the last saved time on.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBtcturkApi, ORIGIN } = require('./recorded/btcturkApi');
const connector = require('../main');

const api = createBtcturkApi(Date.parse(`${new Date().toISOString().slice(0, 16)}:00Z`));

runRecordedApiSuite({
  name: 'BtcTurk',
  type: 'source-btcturk',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { pairs: 'btc_try, ETHTRY' },
  badConfig: { pairs: 'NOPETRY' },
  badMessage: /Invalid pair symbol/,
  streams: ['pairs', 'currencies', 'tickers', 'trades'],
  first: { pairs: 3, currencies: 4, tickers: 3, trades: 100 },
  second: { pairs: 3, currencies: 4, tickers: 3, trades: 42 },
  after: async ({ warehouse }) => {
    const [c] = await warehouse("SELECT count(*)::INT AS n, count(DISTINCT tid)::INT AS d FROM raw.trades WHERE pair = 'BTCTRY'");
    assert.deepEqual({ ...c }, { n: 70, d: 70 });
    const [p] = await warehouse("SELECT name_normalized, filters->>'$[0].filterType' AS f FROM raw.pairs WHERE name = 'USDTTRY'");
    assert.deepEqual({ ...p }, { name_normalized: 'USDT_TRY', f: 'PRICE_FILTER' });
  },
});
