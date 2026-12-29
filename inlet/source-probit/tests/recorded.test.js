'use strict';
// End to end against a recorded ProBit API (tests/recorded/probitApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse, then a new trade and day and a second sync from the saved times.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createProbitApi, ORIGIN } = require('./recorded/probitApi');
const connector = require('../main');

const api = createProbitApi();

runRecordedApiSuite({
  name: 'ProBit',
  type: 'source-probit',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { markets: 'btc-usdt, ETH-USDT', start_date: '2026-12-01' },
  streams: ['markets', 'currencies', 'tickers', 'trades', 'candles'],
  first: { markets: 1, currencies: 1, tickers: 2, trades: 3, candles: 4 },
  second: { markets: 1, currencies: 1, tickers: 2, trades: 2, candles: 4 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT market_id, count(*)::INTEGER AS n, max(start_time)::VARCHAR AS t FROM raw.candles GROUP BY 1 ORDER BY 1");
    assert.deepEqual(rows, [{ market_id: 'BTC-USDT', n: 3, t: '2026-12-22 00:00:00+00' }, { market_id: 'ETH-USDT', n: 3, t: '2026-12-22 00:00:00+00' }]);
    const t = await warehouse("SELECT count(*)::INTEGER AS n, max(time)::VARCHAR AS t FROM raw.trades");
    assert.deepEqual(t[0], { n: 4, t: '2026-12-28 12:00:00+00' });
  },
});
