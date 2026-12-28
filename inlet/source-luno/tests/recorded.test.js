'use strict';
// End to end against a recorded Luno API (tests/recorded/lunoApi.js, sample
// data written by hand in the shape of the documented API, not captured from
// the real service): check, discover, a first sync into a DuckDB warehouse
// with an API key, then a new trade and candle and a second sync that asks
// only from the saved times.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLunoApi, ORIGIN } = require('./recorded/lunoApi');
const connector = require('../main');

const api = createLunoApi();

runRecordedApiSuite({
  name: 'Luno',
  type: 'source-luno',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { pairs: 'xbtzar', api_key_id: 'key-id', api_key_secret: 'key-secret', start_date: '2026-12-01' },
  streams: ['markets', 'tickers', 'trades', 'balances', 'candles'],
  first: { markets: 1, tickers: 1, trades: 2, balances: 2, candles: 2 },
  second: { markets: 1, tickers: 1, trades: 1, balances: 2, candles: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT sequence, price, is_buy FROM raw.trades ORDER BY sequence");
    assert.deepEqual(rows.at(-1), { sequence: 9002n, price: 1821000, is_buy: true });
    const c = await warehouse("SELECT timestamp::DATE::VARCHAR AS d, close FROM raw.candles ORDER BY d");
    assert.deepEqual(c.at(-1), { d: '2026-12-22', close: 1819000 });
  },
});
