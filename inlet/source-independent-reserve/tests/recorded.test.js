'use strict';
// End to end against a recorded Independent Reserve API
// (tests/recorded/independentReserveApi.js, sample data written by hand in
// the shape of the documented API, not captured from the real service):
// check, discover, a first sync into a DuckDB warehouse, then a new trade and
// hour and a second sync that keeps only what came after the saved times.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createIndependentReserveApi, ORIGIN } = require('./recorded/independentReserveApi');
const connector = require('../main');

const api = createIndependentReserveApi();

runRecordedApiSuite({
  name: 'Independent Reserve',
  type: 'source-independent-reserve',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { markets: 'XBT/AUD' },
  streams: ['currencies', 'fx_rates', 'market_summaries', 'recent_trades', 'trade_history_hourly'],
  first: { currencies: 7, fx_rates: 2, market_summaries: 1, recent_trades: 2, trade_history_hourly: 2 },
  second: { currencies: 7, fx_rates: 2, market_summaries: 1, recent_trades: 2, trade_history_hourly: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT market, trade_timestamp_utc::VARCHAR AS t, secondary_currency_trade_price AS p FROM raw.recent_trades ORDER BY t");
    assert.equal(rows.length, 3);
    assert.deepEqual(rows.at(-1), { market: 'xbt/aud', t: '2026-12-27 09:20:00+00', p: 152100 });
    assert.match(rows[1].t, /^2026-12-27 09:10:11\.303/);
    const h = await warehouse('SELECT count(*)::INTEGER AS n FROM raw.trade_history_hourly');
    assert.equal(h[0].n, 3);
  },
});
