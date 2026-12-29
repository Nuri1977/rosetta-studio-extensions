'use strict';
// End to end against a recorded BloFin API (tests/recorded/blofinApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse, then a new trade and candle and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBlofinApi, ORIGIN } = require('./recorded/blofinApi');
const connector = require('../main');

const api = createBlofinApi();

runRecordedApiSuite({
  name: 'BloFin',
  type: 'source-blofin',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { instruments: 'btc-usdt, eth-usdt', start_date: '2026-12-01' },
  streams: ['instruments', 'tickers', 'trades', 'candles'],
  first: { instruments: 2, tickers: 1, trades: 2, candles: 3 },
  second: { instruments: 2, tickers: 1, trades: 2, candles: 2 },
  after: async ({ warehouse }) => {
    const t = await warehouse("SELECT count(*)::INTEGER AS n, max(trade_id) AS top FROM raw.trades");
    assert.deepEqual(t[0], { n: 3, top: '8002' });
    const c = await warehouse("SELECT time::VARCHAR AS t, close, confirmed FROM raw.candles ORDER BY time DESC LIMIT 2");
    assert.deepEqual(c, [{ t: '2026-12-28 00:00:00+00', close: 95020, confirmed: false }, { t: '2026-12-27 00:00:00+00', close: 95010, confirmed: true }]);
  },
});
