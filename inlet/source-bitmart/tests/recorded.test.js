'use strict';
// End to end against a recorded BitMart API (tests/recorded/bitmartApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse, then a new trade and day and a second sync from the saved times.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBitmartApi, ORIGIN } = require('./recorded/bitmartApi');
const connector = require('../main');

const api = createBitmartApi();

runRecordedApiSuite({
  name: 'BitMart',
  type: 'source-bitmart',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'btc_usdt, eth_usdt', start_date: '2026-12-01' },
  streams: ['symbols', 'currencies', 'tickers', 'trades', 'candles'],
  first: { symbols: 1, currencies: 1, tickers: 1, trades: 3, candles: 4 },
  second: { symbols: 1, currencies: 1, tickers: 1, trades: 2, candles: 4 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT symbol, count(*)::INTEGER AS n, max(time)::VARCHAR AS t FROM raw.candles GROUP BY 1 ORDER BY 1");
    assert.deepEqual(rows, [{ symbol: 'BTC_USDT', n: 3, t: '2026-12-22 00:00:00+00' }, { symbol: 'ETH_USDT', n: 3, t: '2026-12-22 00:00:00+00' }]);
    const t = await warehouse("SELECT count(*)::INTEGER AS n, max(ts)::VARCHAR AS t FROM raw.trades");
    assert.deepEqual(t[0], { n: 4, t: '2026-12-28 12:00:00+00' });
  },
});
