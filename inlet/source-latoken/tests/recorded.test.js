'use strict';
// End to end against a recorded LATOKEN API (tests/recorded/latokenApi.js, sample
// data written by hand in the shape of the documented API, not captured from
// the real service): check, discover, a first sync into a DuckDB warehouse,
// then a new trade and a second sync from the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLatokenApi, ORIGIN } = require('./recorded/latokenApi');
const connector = require('../main');

const api = createLatokenApi();

runRecordedApiSuite({
  name: 'LATOKEN',
  type: 'source-latoken',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { pairs: 'btc/usdt, ETH/USDT' },
  streams: ['currencies', 'pairs', 'tickers', 'trades'],
  first: { currencies: 3, pairs: 1, tickers: 1, trades: 4 },
  second: { currencies: 3, pairs: 1, tickers: 1, trades: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT pair, count(*)::INTEGER AS n, max(timestamp)::VARCHAR AS t FROM raw.trades GROUP BY 1 ORDER BY 1");
    assert.deepEqual(rows, [{ pair: 'BTC/USDT', n: 4, t: '2026-12-21 10:00:00+00' }, { pair: 'ETH/USDT', n: 1, t: '2026-12-20 11:00:00+00' }]);
  },
});
