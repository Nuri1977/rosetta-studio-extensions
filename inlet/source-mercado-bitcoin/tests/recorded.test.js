'use strict';
// End to end against a recorded Mercado Bitcoin API (tests/recorded/mercadoBitcoinApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse, then a new trade and day and a second sync from the saved times.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMercadoBitcoinApi, ORIGIN } = require('./recorded/mercadoBitcoinApi');
const connector = require('../main');

const api = createMercadoBitcoinApi();

runRecordedApiSuite({
  name: 'Mercado Bitcoin',
  type: 'source-mercado-bitcoin',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'btc-brl, ETH-BRL', start_date: '2026-12-01' },
  streams: ['symbols', 'tickers', 'trades', 'candles'],
  first: { symbols: 2, tickers: 2, trades: 3, candles: 4 },
  second: { symbols: 2, tickers: 2, trades: 2, candles: 4 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT symbol, count(*)::INTEGER AS n, max(time)::VARCHAR AS t FROM raw.candles GROUP BY 1 ORDER BY 1");
    assert.deepEqual(rows, [{ symbol: 'BTC-BRL', n: 3, t: '2026-12-22 00:00:00+00' }, { symbol: 'ETH-BRL', n: 3, t: '2026-12-22 00:00:00+00' }]);
    const t = await warehouse("SELECT count(*)::INTEGER AS n, max(date)::VARCHAR AS t FROM raw.trades");
    assert.deepEqual(t[0], { n: 4, t: '2026-12-28 12:00:00+00' });
  },
});
