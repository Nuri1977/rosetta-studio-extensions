'use strict';
// End to end against a recorded Coinlore API (tests/recorded/coinloreApi.js, sample
// data written by hand in the shape of the documented API, not captured from
// the real service): check, discover, a first sync into a DuckDB warehouse (two pages of tickers),
// then a new market and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCoinloreApi, ORIGIN } = require('./recorded/coinloreApi');
const connector = require('../main');

const api = createCoinloreApi();

runRecordedApiSuite({
  name: 'Coinlore',
  type: 'source-coinlore',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { coin_ids: '90, 80', max_coins: 500 },
  streams: ['tickers', 'global', 'exchanges', 'coin_markets'],
  first: { tickers: 150, global: 1, exchanges: 2, coin_markets: 3 },
  second: { tickers: 150, global: 1, exchanges: 2, coin_markets: 4 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT coin_id, count(*)::INTEGER AS n FROM raw.coin_markets GROUP BY 1 ORDER BY 1");
    assert.deepEqual(rows, [{ coin_id: '80', n: 1 }, { coin_id: '90', n: 3 }]);
  },
});
