'use strict';
// End to end against a recorded LBank API (tests/recorded/lbankApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse, then a new trade and day and a second sync from the saved times.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLbankApi, ORIGIN } = require('./recorded/lbankApi');
const connector = require('../main');

const api = createLbankApi();

runRecordedApiSuite({
  name: 'LBank',
  type: 'source-lbank',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'BTC_USDT, eth_usdt', start_date: '2026-12-01' },
  streams: ['pairs', 'tickers', 'trades', 'candles'],
  first: { pairs: 2, tickers: 1, trades: 3, candles: 4 },
  second: { pairs: 2, tickers: 1, trades: 2, candles: 4 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT symbol, count(*)::INTEGER AS n, max(time)::VARCHAR AS t FROM raw.candles GROUP BY 1 ORDER BY 1");
    assert.deepEqual(rows, [{ symbol: 'btc_usdt', n: 3, t: '2026-12-22 00:00:00+00' }, { symbol: 'eth_usdt', n: 3, t: '2026-12-22 00:00:00+00' }]);
    const t = await warehouse("SELECT count(*)::INTEGER AS n, max(time)::VARCHAR AS t FROM raw.trades");
    assert.deepEqual(t[0], { n: 4, t: '2026-12-28 12:00:00+00' });
  },
});
