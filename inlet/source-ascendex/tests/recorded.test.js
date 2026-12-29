'use strict';
// End to end against a recorded AscendEX API (tests/recorded/ascendexApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse, then a new trade and day bar and a second sync from the saved times.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAscendexApi, ORIGIN } = require('./recorded/ascendexApi');
const connector = require('../main');

const api = createAscendexApi();

runRecordedApiSuite({
  name: 'AscendEX',
  type: 'source-ascendex',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'btc/usdt, ETH/USDT', start_date: '2026-12-01' },
  streams: ['products', 'assets', 'tickers', 'trades', 'bars'],
  first: { products: 1, assets: 1, tickers: 2, trades: 3, bars: 4 },
  second: { products: 1, assets: 1, tickers: 2, trades: 2, bars: 4 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT symbol, count(*)::INTEGER AS n, max(ts)::VARCHAR AS t FROM raw.bars GROUP BY 1 ORDER BY 1");
    assert.deepEqual(rows, [{ symbol: 'BTC/USDT', n: 3, t: '2026-12-22 00:00:00+00' }, { symbol: 'ETH/USDT', n: 3, t: '2026-12-22 00:00:00+00' }]);
    const t = await warehouse("SELECT count(*)::INTEGER AS n, max(ts)::VARCHAR AS t FROM raw.trades");
    assert.deepEqual(t[0], { n: 4, t: '2026-12-28 12:00:00+00' });
  },
});
