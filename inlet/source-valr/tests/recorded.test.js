'use strict';
// End to end against a recorded VALR API (tests/recorded/valrApi.js, sample
// data written by hand in the shape of the documented API, not captured from
// the real service): check, discover, a first sync into a DuckDB warehouse
// (two pages of trades), then a new trade and a second sync from the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createValrApi, ORIGIN } = require('./recorded/valrApi');
const connector = require('../main');

const api = createValrApi();

runRecordedApiSuite({
  name: 'VALR',
  type: 'source-valr',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { pairs: 'btczar, ethzar', start_date: '2026-12-01' },
  streams: ['currencies', 'pairs', 'market_summaries', 'trades'],
  first: { currencies: 2, pairs: 1, market_summaries: 1, trades: 121 },
  second: { currencies: 2, pairs: 1, market_summaries: 1, trades: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT currency_pair, count(*)::INTEGER AS n, max(traded_at)::VARCHAR AS t FROM raw.trades GROUP BY 1 ORDER BY 1");
    assert.deepEqual(rows, [{ currency_pair: 'BTCZAR', n: 121, t: '2026-12-21 08:00:00+00' }, { currency_pair: 'ETHZAR', n: 1, t: '2026-12-20 11:00:00+00' }]);
  },
});
