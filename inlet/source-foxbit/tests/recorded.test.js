'use strict';
// End to end against a recorded Foxbit API (tests/recorded/foxbitApi.js, sample
// data written by hand in the shape of the documented API, not captured from
// the real service): check, discover, a first sync into a DuckDB warehouse (two pages of trades),
// then a new trade and a second sync from the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFoxbitApi, ORIGIN } = require('./recorded/foxbitApi');
const connector = require('../main');

const api = createFoxbitApi();

runRecordedApiSuite({
  name: 'Foxbit',
  type: 'source-foxbit',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { markets: 'BTCBRL, ethbrl', start_date: '2026-12-01' },
  streams: ['currencies', 'markets', 'tickers', 'trades'],
  first: { currencies: 2, markets: 2, tickers: 1, trades: 211 },
  second: { currencies: 2, markets: 2, tickers: 1, trades: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT market_symbol, count(*)::INTEGER AS n, max(created_at)::VARCHAR AS t FROM raw.trades GROUP BY 1 ORDER BY 1");
    assert.deepEqual(rows, [{ market_symbol: 'btcbrl', n: 211, t: '2026-12-21 10:00:00+00' }, { market_symbol: 'ethbrl', n: 1, t: '2026-12-20 11:00:00+00' }]);
  },
});
